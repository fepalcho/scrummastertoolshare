import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatCardModule } from '@angular/material/card';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';

interface Developer {
  id: number;
  name: string;
  skills: string[];
}

@Component({
  selector: 'app-developer-manager',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatFormFieldModule,
    MatInputModule,
    MatCardModule,
    MatDialogModule
  ],
  template: `
    <mat-card class="container">
      <mat-card-header>
        <mat-card-title>Gestion des Développeurs</mat-card-title>
      </mat-card-header>
      
      <mat-card-content>
        <!-- Formulaire d'ajout -->
        <div class="form-section">
          <mat-form-field appearance="outline">
            <mat-label>Nom du développeur</mat-label>
            <input matInput [(ngModel)]="newDeveloper.name" placeholder="Jean Dupont">
          </mat-form-field>
          
          <mat-form-field appearance="outline">
            <mat-label>Compétences (séparées par des virgules)</mat-label>
            <input matInput [(ngModel)]="skillsInput" placeholder="Angular, TypeScript, RxJS">
          </mat-form-field>
          
          <button mat-raised-button color="primary" (click)="addDeveloper()">
            <mat-icon>add</mat-icon>
            Ajouter
          </button>
        </div>

        <!-- Liste des développeurs -->
        <div class="developers-list">
          <mat-card *ngFor="let dev of developers" class="developer-card">
            <mat-card-content>
              <div class="developer-header">
                <h3>{{ dev.name }}</h3>
                <button mat-icon-button color="warn" (click)="removeDeveloper(dev.id)">
                  <mat-icon>delete</mat-icon>
                </button>
              </div>
              
              <div class="skills-section">
                <mat-chip-listbox>
                  <mat-chip *ngFor="let skill of dev.skills" 
                            (removed)="removeSkill(dev.id, skill)">
                    {{ skill }}
                    <button matChipRemove>
                      <mat-icon>cancel</mat-icon>
                    </button>
                  </mat-chip>
                </mat-chip-listbox>
                
                <div class="add-skill">
                  <mat-form-field appearance="outline" class="skill-input">
                    <mat-label>Nouvelle compétence</mat-label>
                    <input matInput [(ngModel)]="newSkills[dev.id]" 
                           (keyup.enter)="addSkill(dev.id)">
                  </mat-form-field>
                  <button mat-mini-fab color="primary" (click)="addSkill(dev.id)">
                    <mat-icon>add</mat-icon>
                  </button>
                </div>
              </div>
            </mat-card-content>
          </mat-card>
        </div>

        <div *ngIf="developers.length === 0" class="empty-state">
          <mat-icon>people_outline</mat-icon>
          <p>Aucun développeur enregistré</p>
        </div>
      </mat-card-content>

      <mat-card-actions align="end">
        <button mat-raised-button color="accent" (click)="exportToJson()">
          <mat-icon>download</mat-icon>
          Exporter en JSON
        </button>
        <button mat-raised-button (click)="fileInput.click()">
          <mat-icon>upload</mat-icon>
          Importer JSON
        </button>
        <input #fileInput type="file" accept=".json" (change)="importFromJson($event)" style="display: none;">
      </mat-card-actions>
    </mat-card>
  `,
  styles: [`
    .container {
      max-width: 1200px;
      margin: 20px auto;
      padding: 20px;
    }

    .form-section {
      display: flex;
      gap: 16px;
      align-items: center;
      margin-bottom: 32px;
      flex-wrap: wrap;
    }

    mat-form-field {
      flex: 1;
      min-width: 200px;
    }

    .developers-list {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(400px, 1fr));
      gap: 16px;
      margin-top: 24px;
    }

    .developer-card {
      transition: transform 0.2s;
    }

    .developer-card:hover {
      transform: translateY(-4px);
      box-shadow: 0 4px 12px rgba(0,0,0,0.15);
    }

    .developer-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 16px;
    }

    .developer-header h3 {
      margin: 0;
      color: #3f51b5;
    }

    .skills-section {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    mat-chip-listbox {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }

    .add-skill {
      display: flex;
      gap: 8px;
      align-items: flex-start;
    }

    .skill-input {
      flex: 1;
    }

    .empty-state {
      text-align: center;
      padding: 48px;
      color: #999;
    }

    .empty-state mat-icon {
      font-size: 64px;
      width: 64px;
      height: 64px;
      margin-bottom: 16px;
    }

    mat-card-actions {
      padding: 16px;
      display: flex;
      gap: 12px;
      border-top: 1px solid #e0e0e0;
      margin-top: 24px;
    }
  `]
})
export class DeveloperManagerComponent {
  developers: Developer[] = [
    { id: 1, name: 'Marie Laurent', skills: ['Angular', 'TypeScript', 'RxJS', 'NgRx'] },
    { id: 2, name: 'Thomas Bernard', skills: ['React', 'JavaScript', 'Node.js'] }
  ];

  newDeveloper = { name: '', skills: [] as string[] };
  skillsInput = '';
  newSkills: { [key: number]: string } = {};
  nextId = 3;

  addDeveloper() {
    if (this.newDeveloper.name.trim()) {
      const skills = this.skillsInput
        .split(',')
        .map(s => s.trim())
        .filter(s => s.length > 0);

      this.developers.push({
        id: this.nextId++,
        name: this.newDeveloper.name,
        skills: skills
      });

      this.newDeveloper.name = '';
      this.skillsInput = '';
    }
  }

  removeDeveloper(id: number) {
    this.developers = this.developers.filter(d => d.id !== id);
  }

  addSkill(devId: number) {
    const skill = this.newSkills[devId]?.trim();
    if (skill) {
      const dev = this.developers.find(d => d.id === devId);
      if (dev && !dev.skills.includes(skill)) {
        dev.skills.push(skill);
      }
      this.newSkills[devId] = '';
    }
  }

  removeSkill(devId: number, skill: string) {
    const dev = this.developers.find(d => d.id === devId);
    if (dev) {
      dev.skills = dev.skills.filter(s => s !== skill);
    }
  }

  exportToJson() {
    const dataStr = JSON.stringify(this.developers, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    
    const date = new Date().toISOString().split('T')[0];
    link.download = `equipe-developpeurs-${date}.json`;
    
    link.click();
    window.URL.revokeObjectURL(url);
  }

  importFromJson(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      const file = input.files[0];
      const reader = new FileReader();
      
      reader.onload = (e) => {
        try {
          const content = e.target?.result as string;
          const importedData = JSON.parse(content) as Developer[];
          
          // Validation basique
          if (Array.isArray(importedData)) {
            this.developers = importedData;
            // Mettre à jour nextId pour éviter les conflits
            const maxId = Math.max(...this.developers.map(d => d.id), 0);
            this.nextId = maxId + 1;
            alert('Import réussi !');
          } else {
            alert('Format JSON invalide');
          }
        } catch (error) {
          alert('Erreur lors de l\'import du fichier JSON');
          console.error('Import error:', error);
        }
      };
      
      reader.readAsText(file);
    }
  }
}