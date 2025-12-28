// developer-skills-manager.component.ts
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSliderModule } from '@angular/material/slider';
import { MatChipsModule } from '@angular/material/chips';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDividerModule } from '@angular/material/divider';
import pptxgen from 'pptxgenjs';

interface Skill {
  name: string;
  level: number;
}

interface Developer {
  id: number;
  name: string;
  role: string;
  email: string;
  skills: Skill[];
}

@Component({
  selector: 'app-developer-skills-manager',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatSliderModule,
    MatChipsModule,
    MatExpansionModule,
    MatProgressBarModule,
    MatSnackBarModule,
    MatDividerModule
  ],
  template: `
    <div class="container">
      <mat-card class="header-card">
        <mat-card-header>
          <mat-card-title>
            <mat-icon>groups</mat-icon>
            Gestion des Compétences de l'Équipe
          </mat-card-title>
        </mat-card-header>
        <mat-card-actions>
          <button mat-raised-button color="primary" (click)="importFromJson()">
            <mat-icon>upload</mat-icon>
            Importer JSON
          </button>
          <button mat-raised-button color="accent" (click)="exportToJson()">
            <mat-icon>save</mat-icon>
            Exporter JSON
          </button>
          <button mat-raised-button (click)="exportAllToPowerPoint()">
            <mat-icon>slideshow</mat-icon>
            Exporter tout en PPT
          </button>
        </mat-card-actions>
      </mat-card>

      <!-- Formulaire d'ajout -->
      <mat-card class="form-card">
        <mat-card-content>
          <h3>Ajouter un développeur</h3>
          <div class="form-grid">
            <mat-form-field appearance="outline">
              <mat-label>Nom</mat-label>
              <input matInput [(ngModel)]="newDev.name" placeholder="Jean Dupont">
            </mat-form-field>
            
            <mat-form-field appearance="outline">
              <mat-label>Rôle</mat-label>
              <input matInput [(ngModel)]="newDev.role" placeholder="Développeur Full Stack">
            </mat-form-field>
            
            <mat-form-field appearance="outline">
              <mat-label>Email</mat-label>
              <input matInput type="email" [(ngModel)]="newDev.email" placeholder="jean.dupont@example.com">
            </mat-form-field>
          </div>
          
          <button mat-raised-button color="primary" (click)="addDeveloper()">
            <mat-icon>person_add</mat-icon>
            Ajouter
          </button>
        </mat-card-content>
      </mat-card>

      <!-- Liste des développeurs -->
      <mat-accordion class="developers-accordion">
        <mat-expansion-panel *ngFor="let dev of developers" class="dev-panel">
          <mat-expansion-panel-header>
            <mat-panel-title>
              <mat-icon class="panel-icon">person</mat-icon>
              <strong>{{ dev.name }}</strong>
            </mat-panel-title>
            <mat-panel-description>
              {{ dev.role }} - {{ dev.skills.length }} compétences
            </mat-panel-description>
          </mat-expansion-panel-header>

          <div class="dev-details">
            <div class="dev-info">
              <div *ngIf="!editingDev[dev.id]" class="info-display">
                <p><strong>Nom:</strong> {{ dev.name }}</p>
                <p><strong>Rôle:</strong> {{ dev.role }}</p>
                <p><strong>Email:</strong> {{ dev.email }}</p>
                <button mat-raised-button color="primary" (click)="startEdit(dev)">
                  <mat-icon>edit</mat-icon>
                  Modifier les infos
                </button>
              </div>

              <div *ngIf="editingDev[dev.id]" class="info-edit">
                <mat-form-field appearance="outline" class="full-width">
                  <mat-label>Nom</mat-label>
                  <input matInput [(ngModel)]="editData[dev.id].name">
                </mat-form-field>
                
                <mat-form-field appearance="outline" class="full-width">
                  <mat-label>Rôle</mat-label>
                  <input matInput [(ngModel)]="editData[dev.id].role">
                </mat-form-field>
                
                <mat-form-field appearance="outline" class="full-width">
                  <mat-label>Email</mat-label>
                  <input matInput type="email" [(ngModel)]="editData[dev.id].email">
                </mat-form-field>

                <div class="edit-actions">
                  <button mat-raised-button color="primary" (click)="saveEdit(dev.id)">
                    <mat-icon>save</mat-icon>
                    Enregistrer
                  </button>
                  <button mat-raised-button (click)="cancelEdit(dev.id)">
                    <mat-icon>cancel</mat-icon>
                    Annuler
                  </button>
                </div>
              </div>

              <div class="actions" *ngIf="!editingDev[dev.id]">
                <button mat-raised-button color="accent" (click)="exportToPowerPoint(dev)">
                  <mat-icon>slideshow</mat-icon>
                  Exporter en PPT
                </button>
                <button mat-raised-button color="warn" (click)="deleteDeveloper(dev.id)">
                  <mat-icon>delete</mat-icon>
                  Supprimer
                </button>
              </div>
            </div>

            <mat-divider></mat-divider>

            <h4>Compétences</h4>
            <div class="skills-list">
              <div *ngFor="let skill of dev.skills" class="skill-item">
                <div class="skill-header">
                  <span class="skill-name">{{ skill.name }}</span>
                  <button mat-icon-button color="warn" 
                          (click)="removeSkill(dev.id, skill.name)">
                    <mat-icon>close</mat-icon>
                  </button>
                </div>
                <div class="skill-level">
                  <mat-slider min="1" max="5" step="1" discrete [displayWith]="formatLabel">
                    <input matSliderThumb 
                           [value]="skill.level"
                           (valueChange)="updateSkillLevel(skill, $event)">
                  </mat-slider>
                  <span class="level-indicator">{{ getLevelText(skill.level) }}</span>
                </div>
                <mat-progress-bar mode="determinate" 
                                  [value]="skill.level * 20"
                                  [color]="getProgressColor(skill.level)">
                </mat-progress-bar>
              </div>
            </div>

            <div class="add-skill-section">
              <h4>Ajouter une compétence</h4>
              <div class="add-skill-form">
                <mat-form-field appearance="outline">
                  <mat-label>Nom de la compétence</mat-label>
                  <input matInput [(ngModel)]="newSkillName[dev.id]" 
                         placeholder="Angular, TypeScript...">
                </mat-form-field>
                <div class="slider-container">
                  <label>Niveau: {{ newSkillLevel[dev.id] || 3 }}</label>
                  <mat-slider min="1" max="5" step="1" discrete [displayWith]="formatLabel">
                    <input matSliderThumb 
                           [value]="newSkillLevel[dev.id] || 3"
                           (valueChange)="newSkillLevel[dev.id] = $event">
                  </mat-slider>
                </div>
                <button mat-mini-fab color="primary" (click)="addSkill(dev.id)">
                  <mat-icon>add</mat-icon>
                </button>
              </div>
            </div>
          </div>
        </mat-expansion-panel>
      </mat-accordion>

      <div *ngIf="developers.length === 0" class="empty-state">
        <mat-icon>people_outline</mat-icon>
        <h3>Aucun développeur enregistré</h3>
        <p>Commencez par ajouter un développeur à votre équipe</p>
      </div>
    </div>
  `,
  styles: [`
    .container {
      max-width: 1400px;
      margin: 0 auto;
      padding: 24px;
    }

    .header-card {
      margin-bottom: 24px;
    }

    .header-card mat-card-title {
      display: flex;
      align-items: center;
      gap: 12px;
      font-size: 24px;
    }

    .header-card mat-card-actions {
      display: flex;
      gap: 12px;
      padding: 16px;
      flex-wrap: wrap;
    }

    .form-card {
      margin-bottom: 24px;
    }

    .form-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 16px;
      margin-bottom: 16px;
    }

    .developers-accordion {
      margin-bottom: 24px;
    }

    .dev-panel {
      margin-bottom: 16px;
    }

    .panel-icon {
      margin-right: 8px;
    }

    .dev-details {
      padding: 16px 0;
    }

    .dev-info {
      margin-bottom: 16px;
    }

    .info-display p {
      margin: 8px 0;
      font-size: 14px;
    }

    .info-display button {
      margin-top: 12px;
    }

    .info-edit {
      background: #fafafa;
      padding: 16px;
      border-radius: 8px;
      margin-bottom: 16px;
    }

    .full-width {
      width: 100%;
      margin-bottom: 12px;
    }

    .edit-actions {
      display: flex;
      gap: 12px;
      margin-top: 8px;
    }

    .actions {
      margin-top: 12px;
      display: flex;
      gap: 12px;
      flex-wrap: wrap;
    }

    .skills-list {
      margin: 16px 0;
    }

    .skill-item {
      background: #f5f5f5;
      padding: 16px;
      border-radius: 8px;
      margin-bottom: 12px;
    }

    .skill-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 8px;
    }

    .skill-name {
      font-weight: 500;
      font-size: 16px;
      color: #3f51b5;
    }

    .skill-level {
      display: flex;
      align-items: center;
      gap: 16px;
      margin-bottom: 8px;
    }

    .skill-level mat-slider {
      flex: 1;
    }

    .level-indicator {
      min-width: 80px;
      font-weight: 500;
      color: #666;
    }

    .add-skill-section {
      margin-top: 24px;
      padding: 16px;
      background: #fafafa;
      border-radius: 8px;
    }

    .add-skill-form {
      display: grid;
      grid-template-columns: 2fr 1fr auto;
      gap: 16px;
      align-items: start;
    }

    .slider-container {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .slider-container label {
      font-size: 12px;
      color: #666;
      font-weight: 500;
    }

    .empty-state {
      text-align: center;
      padding: 64px 24px;
      color: #999;
    }

    .empty-state mat-icon {
      font-size: 72px;
      width: 72px;
      height: 72px;
      margin-bottom: 16px;
    }

    @media (max-width: 768px) {
      .add-skill-form {
        grid-template-columns: 1fr;
      }
      
      .header-card mat-card-actions {
        flex-direction: column;
      }
      
      .header-card mat-card-actions button {
        width: 100%;
      }
    }
  `]
})
export class DeveloperSkillsManagerComponent {
  developers: Developer[] = [];
  newDev = { name: '', role: '', email: '', skills: [] };
  newSkillName: { [key: number]: string } = {};
  newSkillLevel: { [key: number]: number } = {};
  editingDev: { [key: number]: boolean } = {};
  editData: { [key: number]: { name: string, role: string, email: string } } = {};
  nextId = 3;

  constructor(private snackBar: MatSnackBar) {
    // Charger automatiquement les données au démarrage
    this.loadData();
  }

  private loadData() {
    if (typeof window !== 'undefined' && typeof localStorage !== 'undefined') {
      const savedData = localStorage.getItem('developers-data');
      if (savedData) {
        try {
          this.developers = JSON.parse(savedData);
          if (this.developers.length > 0) {
            this.nextId = Math.max(...this.developers.map(d => d.id)) + 1;
          }
          this.developers.forEach(dev => {
            this.newSkillLevel[dev.id] = 3;
          });
          return;
        } catch (error) {
          console.error('Erreur de chargement:', error);
        }
      }
    }
    
    // Si pas de données sauvegardées, charger les données d'exemple
    this.developers = this.getDefaultData();
    this.developers.forEach(dev => {
      this.newSkillLevel[dev.id] = 3;
    });
  }

  private saveData() {
    if (typeof window !== 'undefined' && typeof localStorage !== 'undefined') {
      try {
        localStorage.setItem('developers-data', JSON.stringify(this.developers));
      } catch (error) {
        console.error('Erreur de sauvegarde:', error);
      }
    }
  }

  private getDefaultData(): Developer[] {
    return [
      {
        id: 1,
        name: 'Marie Durand',
        role: 'Développeuse Senior Full Stack',
        email: 'marie.durand@example.com',
        skills: [
          { name: 'Angular', level: 5 },
          { name: 'TypeScript', level: 5 },
          { name: 'Node.js', level: 4 },
          { name: 'MongoDB', level: 3 },
          { name: 'Docker', level: 4 }
        ]
      },
      {
        id: 2,
        name: 'Thomas Bernard',
        role: 'Développeur Frontend',
        email: 'thomas.bernard@example.com',
        skills: [
          { name: 'React', level: 5 },
          { name: 'JavaScript', level: 4 },
          { name: 'CSS/SASS', level: 5 },
          { name: 'Vue.js', level: 3 }
        ]
      }
    ];
  }

  addDeveloper() {
    if (this.newDev.name.trim() && this.newDev.role.trim()) {
      const developer: Developer = {
        id: this.nextId++,
        name: this.newDev.name,
        role: this.newDev.role,
        email: this.newDev.email,
        skills: []
      };
      this.developers.push(developer);
      this.newSkillLevel[developer.id] = 3;
      this.newDev = { name: '', role: '', email: '', skills: [] };
      this.saveData();
      this.showMessage(`${developer.name} ajouté(e) avec succès`);
    }
  }

  deleteDeveloper(id: number) {
    const dev = this.developers.find(d => d.id === id);
    if (confirm(`Êtes-vous sûr de vouloir supprimer ${dev?.name} ?`)) {
      this.developers = this.developers.filter(d => d.id !== id);
      this.saveData();
      this.showMessage('Développeur supprimé');
    }
  }

  addSkill(devId: number) {
    const skillName = this.newSkillName[devId]?.trim();
    const level = this.newSkillLevel[devId] || 3;
    
    if (skillName) {
      const dev = this.developers.find(d => d.id === devId);
      if (dev) {
        const existingSkill = dev.skills.find(s => s.name === skillName);
        if (existingSkill) {
          this.showMessage('Cette compétence existe déjà');
          return;
        }
        dev.skills.push({ name: skillName, level });
        this.newSkillName[devId] = '';
        this.newSkillLevel[devId] = 3;
        this.saveData();
        this.showMessage('Compétence ajoutée');
      }
    }
  }

  removeSkill(devId: number, skillName: string) {
    const dev = this.developers.find(d => d.id === devId);
    if (dev) {
      dev.skills = dev.skills.filter(s => s.name !== skillName);
      this.saveData();
      this.showMessage('Compétence supprimée');
    }
  }

  updateSkillLevel(skill: Skill, newLevel: number) {
    skill.level = newLevel;
    this.saveData();
  }

  startEdit(dev: Developer) {
    this.editingDev[dev.id] = true;
    this.editData[dev.id] = {
      name: dev.name,
      role: dev.role,
      email: dev.email
    };
  }

  saveEdit(devId: number) {
    const dev = this.developers.find(d => d.id === devId);
    if (dev && this.editData[devId]) {
      dev.name = this.editData[devId].name;
      dev.role = this.editData[devId].role;
      dev.email = this.editData[devId].email;
      this.editingDev[devId] = false;
      this.saveData();
      this.showMessage('Informations mises à jour');
    }
  }

  cancelEdit(devId: number) {
    this.editingDev[devId] = false;
    delete this.editData[devId];
  }

  exportToJson() {
    const dataStr = JSON.stringify(this.developers, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const date = new Date().toISOString().split('T')[0];
    link.download = `developers-data-${date}.json`;
    link.click();
    window.URL.revokeObjectURL(url);
    this.showMessage('Données exportées avec succès');
  }

  importFromJson() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = (e: any) => {
      const file = e.target.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (event: any) => {
          try {
            const data = JSON.parse(event.target.result);
            if (Array.isArray(data)) {
              this.developers = data;
              if (this.developers.length > 0) {
                this.nextId = Math.max(...this.developers.map(d => d.id)) + 1;
              }
              // Initialiser les niveaux pour les nouveaux devs
              this.developers.forEach(dev => {
                if (!this.newSkillLevel[dev.id]) {
                  this.newSkillLevel[dev.id] = 3;
                }
              });
              this.saveData();
              this.showMessage('Données importées avec succès');
            } else {
              this.showMessage('Format JSON invalide');
            }
          } catch (error) {
            this.showMessage('Erreur lors de la lecture du fichier');
          }
        };
        reader.readAsText(file);
      }
    };
    input.click();
  }

  formatLabel(value: number): string {
    return `${value}`;
  }

  getLevelText(level: number): string {
    const levels = ['', 'Débutant', 'Intermédiaire', 'Confirmé', 'Avancé', 'Expert'];
    return levels[level] || '';
  }

  getProgressColor(level: number): 'primary' | 'accent' | 'warn' {
    if (level >= 4) return 'primary';
    if (level >= 3) return 'accent';
    return 'warn';
  }

  exportToPowerPoint(dev: Developer) {
    const pptx = new pptxgen();
    const slide = pptx.addSlide();

    slide.addText(dev.name, {
      x: 0.5,
      y: 0.5,
      w: 9,
      h: 0.7,
      fontSize: 32,
      bold: true,
      color: '3f51b5'
    });

    slide.addText(dev.role, {
      x: 0.5,
      y: 1.3,
      w: 9,
      h: 0.4,
      fontSize: 18,
      color: '666666'
    });

    slide.addText(`📧 ${dev.email}`, {
      x: 0.5,
      y: 1.8,
      w: 9,
      h: 0.3,
      fontSize: 14,
      color: '888888'
    });

    slide.addText('Compétences', {
      x: 0.5,
      y: 2.5,
      w: 9,
      h: 0.4,
      fontSize: 20,
      bold: true,
      color: '333333'
    });

    const rows: any[] = [
      [
        { text: 'Compétence', options: { bold: true, color: 'FFFFFF', fill: { color: '3f51b5' } } },
        { text: 'Niveau', options: { bold: true, color: 'FFFFFF', fill: { color: '3f51b5' }, align: 'center' } },
        { text: 'Expertise', options: { bold: true, color: 'FFFFFF', fill: { color: '3f51b5' } } }
      ]
    ];

    dev.skills.forEach(skill => {
      rows.push([
        { text: skill.name, options: { fill: { color: 'F5F5F5' } } },
        { text: `${skill.level}/5`, options: { align: 'center', bold: true, fill: { color: 'F5F5F5' } } },
        { text: this.getLevelText(skill.level), options: { fill: { color: 'F5F5F5' } } }
      ]);
    });

    slide.addTable(rows, {
      x: 0.5,
      y: 3.1,
      w: 9,
      colW: [4.5, 1.5, 3],
      fontSize: 14,
      border: { pt: 1, color: 'CCCCCC' }
    });

    const avgLevel = dev.skills.length > 0 
      ? (dev.skills.reduce((sum, s) => sum + s.level, 0) / dev.skills.length).toFixed(1)
      : '0';

    slide.addText(`📊 ${dev.skills.length} compétences | Niveau moyen: ${avgLevel}/5`, {
      x: 0.5,
      y: 6,
      w: 9,
      h: 0.3,
      fontSize: 12,
      color: '666666',
      italic: true
    });

    pptx.writeFile({ fileName: `${dev.name.replace(/\s+/g, '_')}_Competences.pptx` });
    this.showMessage(`Présentation exportée pour ${dev.name}`);
  }

  exportAllToPowerPoint() {
    const pptx = new pptxgen();

    this.developers.forEach((dev) => {
      const slide = pptx.addSlide();

      slide.addText(dev.name, {
        x: 0.5,
        y: 0.5,
        w: 9,
        h: 0.7,
        fontSize: 32,
        bold: true,
        color: '3f51b5'
      });

      slide.addText(dev.role, {
        x: 0.5,
        y: 1.3,
        w: 9,
        h: 0.4,
        fontSize: 18,
        color: '666666'
      });

      slide.addText(`📧 ${dev.email}`, {
        x: 0.5,
        y: 1.8,
        w: 9,
        h: 0.3,
        fontSize: 14,
        color: '888888'
      });

      slide.addText('Compétences', {
        x: 0.5,
        y: 2.5,
        w: 9,
        h: 0.4,
        fontSize: 20,
        bold: true,
        color: '333333'
      });

      const rows: any[] = [
        [
          { text: 'Compétence', options: { bold: true, color: 'FFFFFF', fill: { color: '3f51b5' } } },
          { text: 'Niveau', options: { bold: true, color: 'FFFFFF', fill: { color: '3f51b5' }, align: 'center' } },
          { text: 'Expertise', options: { bold: true, color: 'FFFFFF', fill: { color: '3f51b5' } } }
        ]
      ];

      dev.skills.forEach(skill => {
        rows.push([
          { text: skill.name, options: { fill: { color: 'F5F5F5' } } },
          { text: `${skill.level}/5`, options: { align: 'center', bold: true, fill: { color: 'F5F5F5' } } },
          { text: this.getLevelText(skill.level), options: { fill: { color: 'F5F5F5' } } }
        ]);
      });

      slide.addTable(rows, {
        x: 0.5,
        y: 3.1,
        w: 9,
        colW: [4.5, 1.5, 3],
        fontSize: 14,
        border: { pt: 1, color: 'CCCCCC' }
      });

      const avgLevel = dev.skills.length > 0 
        ? (dev.skills.reduce((sum, s) => sum + s.level, 0) / dev.skills.length).toFixed(1)
        : '0';

      slide.addText(`📊 ${dev.skills.length} compétences | Niveau moyen: ${avgLevel}/5`, {
        x: 0.5,
        y: 6,
        w: 9,
        h: 0.3,
        fontSize: 12,
        color: '666666',
        italic: true
      });
    });

    const date = new Date().toISOString().split('T')[0];
    pptx.writeFile({ fileName: `Equipe_Competences_${date}.pptx` });
    this.showMessage('Présentation complète exportée');
  }

  showMessage(message: string) {
    this.snackBar.open(message, 'Fermer', {
      duration: 3000,
      horizontalPosition: 'right',
      verticalPosition: 'top'
    });
  }
}

/*
INSTALLATION:
npm install pptxgenjs
npm install @types/pptxgenjs --save-dev

FONCTIONNALITÉS:
✅ Sauvegarde AUTOMATIQUE dans le navigateur (localStorage)
✅ Chargement AUTOMATIQUE au démarrage
✅ Toutes les modifications sont sauvegardées instantanément
✅ Ajout/suppression de développeurs
✅ Modification des infos (nom, rôle, email)
✅ Gestion des compétences avec niveaux 1-5
✅ Export individuel ou complet en PowerPoint
✅ Export/Import JSON pour backup

SAUVEGARDE AUTOMATIQUE:
- Chaque ajout de développeur → sauvegarde
- Chaque suppression → sauvegarde
- Chaque ajout de compétence → sauvegarde
- Chaque suppression de compétence → sauvegarde
- Chaque modification de niveau → sauvegarde
- Chaque modification d'info → sauvegarde

Les données persistent entre les sessions du navigateur !

PROTECTION SSR:
✅ Vérifie que window et localStorage existent avant utilisation
✅ Compatible avec les environnements sans localStorage
✅ Charge les données d'exemple si localStorage indisponible
*/