import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

interface TeamMember {
  id: string;
  name: string;
  availableDays: number;
  solicitations: number;
  absences: number;
}

interface Sprint {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  publicHolidays: number;
  teamMembers: TeamMember[];
  totalCapacity: number;
  createdAt: string;
  updatedAt: string;
}

@Component({
  selector: 'app-sprint-capacity',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="sprint-capacity">
      <header class="app-header">
        <h1>Gestion de Capacité des Sprints</h1>
        <button
          type="button"
          (click)="createNewSprint()"
          class="btn-primary"
          [disabled]="isEditing"
        >
          + Nouveau Sprint
        </button>
      </header>

      <!-- Liste des sprints -->
      <section class="sprints-list" *ngIf="!isEditing">
        <h2>Sprints enregistrés ({{ sprints.length }})</h2>
        
        <div *ngIf="sprints.length === 0" class="empty-state">
          <p>Aucun sprint enregistré. Créez votre premier sprint !</p>
        </div>

        <div class="sprint-cards">
          <article
            *ngFor="let sprint of sprints; trackBy: trackBySprintId"
            class="sprint-card"
          >
            <div class="sprint-card-header">
              <h3>{{ sprint.name }}</h3>
              <span class="sprint-capacity-badge">
                {{ sprint.totalCapacity }} j/p
              </span>
            </div>
            
            <div class="sprint-info">
              <p><strong>Période:</strong> {{ formatDate(sprint.startDate) }} → {{ formatDate(sprint.endDate) }}</p>
              <p><strong>Équipe:</strong> {{ sprint.teamMembers.length }} membre(s)</p>
              <p><strong>Jours fériés:</strong> {{ sprint.publicHolidays }}</p>
            </div>

            <div class="sprint-card-actions">
              <button
                type="button"
                (click)="editSprint(sprint)"
                class="btn-secondary"
                aria-label="Modifier le sprint {{ sprint.name }}"
              >
                ✏️ Modifier
              </button>
              <button
                type="button"
                (click)="duplicateSprint(sprint)"
                class="btn-secondary"
                aria-label="Dupliquer le sprint {{ sprint.name }}"
              >
                📋 Dupliquer
              </button>
              <button
                type="button"
                (click)="deleteSprint(sprint.id)"
                class="btn-danger"
                aria-label="Supprimer le sprint {{ sprint.name }}"
              >
                🗑️ Supprimer
              </button>
            </div>
          </article>
        </div>
      </section>

      <!-- Formulaire d'édition -->
      <section class="sprint-form" *ngIf="isEditing && currentSprint">
        <div class="form-header">
          <h2>{{ editMode === 'create' ? 'Nouveau Sprint' : 'Modifier le Sprint' }}</h2>
          <button
            type="button"
            (click)="cancelEdit()"
            class="btn-text"
          >
            ← Retour à la liste
          </button>
        </div>

        <!-- Informations du sprint -->
        <div class="form-section">
          <h3>Informations générales</h3>
          
          <div class="form-group">
            <label for="sprint-name">
              Nom du sprint
              <span class="required" aria-label="requis">*</span>
            </label>
            <input
              type="text"
              id="sprint-name"
              [(ngModel)]="currentSprint.name"
              required
              placeholder="Ex: Sprint 24 - Q1"
            />
          </div>

          <div class="form-row">
            <div class="form-group">
              <label for="start-date">
                Date de début
                <span class="required" aria-label="requis">*</span>
              </label>
              <input
                type="date"
                id="start-date"
                [(ngModel)]="currentSprint.startDate"
                required
              />
            </div>

            <div class="form-group">
              <label for="end-date">
                Date de fin
                <span class="required" aria-label="requis">*</span>
              </label>
              <input
                type="date"
                id="end-date"
                [(ngModel)]="currentSprint.endDate"
                required
              />
            </div>
          </div>

          <div class="form-group">
            <label for="holidays">
              Jours fériés du sprint
              <span class="required" aria-label="requis">*</span>
            </label>
            <input
              type="number"
              id="holidays"
              [(ngModel)]="currentSprint.publicHolidays"
              (ngModelChange)="calculateCapacity()"
              min="0"
              step="0.5"
              required
              aria-describedby="holidays-help"
            />
            <small id="holidays-help">Nombre de jours fériés durant le sprint</small>
          </div>
        </div>

        <!-- Membres de l'équipe -->
        <div class="form-section">
          <h3>Membres de l'équipe</h3>
          
          <div 
            *ngFor="let member of currentSprint.teamMembers; let i = index; trackBy: trackByMemberId"
            class="member-card"
          >
            <div class="member-header">
              <h4>Membre {{ i + 1 }}</h4>
              <button
                type="button"
                (click)="removeMember(i)"
                [disabled]="currentSprint.teamMembers.length === 1"
                [attr.aria-label]="'Supprimer ' + (member.name || 'membre ' + (i + 1))"
                class="btn-remove"
              >
                ✕
              </button>
            </div>

            <div class="form-group">
              <label [attr.for]="'name-' + i">
                Nom
                <span class="required" aria-label="requis">*</span>
              </label>
              <input
                type="text"
                [id]="'name-' + i"
                [(ngModel)]="member.name"
                required
                placeholder="Ex: Jean Dupont"
              />
            </div>

            <div class="form-row">
              <div class="form-group">
                <label [attr.for]="'available-' + i">
                  Jours disponibles
                  <span class="required" aria-label="requis">*</span>
                </label>
                <input
                  type="number"
                  [id]="'available-' + i"
                  [(ngModel)]="member.availableDays"
                  (ngModelChange)="calculateCapacity()"
                  min="0"
                  step="0.5"
                  required
                />
              </div>

              <div class="form-group">
                <label [attr.for]="'solicitations-' + i">
                  Jours de sollicitation
                </label>
                <input
                  type="number"
                  [id]="'solicitations-' + i"
                  [(ngModel)]="member.solicitations"
                  (ngModelChange)="calculateCapacity()"
                  min="0"
                  step="0.5"
                />
              </div>

              <div class="form-group">
                <label [attr.for]="'absences-' + i">
                  Jours d'absence
                </label>
                <input
                  type="number"
                  [id]="'absences-' + i"
                  [(ngModel)]="member.absences"
                  (ngModelChange)="calculateCapacity()"
                  min="0"
                  step="0.5"
                />
              </div>
            </div>

            <div class="member-capacity">
              <strong>Capacité effective:</strong>
              {{ calculateMemberCapacity(member) }} jours
            </div>
          </div>

          <button
            type="button"
            (click)="addMember()"
            class="btn-add"
            aria-label="Ajouter un membre à l'équipe"
          >
            + Ajouter un membre
          </button>
        </div>

        <!-- Résumé -->
        <div class="summary" role="region" aria-label="Résumé de la capacité">
          <h3>Capacité totale du sprint</h3>
          <div class="total-capacity">
            <span class="capacity-value">{{ currentSprint.totalCapacity }}</span>
            <span class="capacity-unit">jours-personne</span>
          </div>
        </div>

        <!-- Actions -->
        <div class="form-actions">
          <button
            type="button"
            (click)="cancelEdit()"
            class="btn-secondary"
          >
            Annuler
          </button>
          <button
            type="button"
            (click)="saveSprint()"
            class="btn-primary"
            [disabled]="!isFormValid()"
          >
            💾 Enregistrer le sprint
          </button>
        </div>
      </section>
    </div>
  `,
  styles: [`
    .sprint-capacity {
      max-width: 1200px;
      margin: 0 auto;
      padding: 2rem;
      font-family: system-ui, -apple-system, sans-serif;
    }

    .app-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 2rem;
      padding-bottom: 1rem;
      border-bottom: 2px solid #e0e0e0;
    }

    h1 {
      color: #1a1a1a;
      margin: 0;
    }

    h2 {
      color: #333;
      font-size: 1.5rem;
      margin-bottom: 1.5rem;
    }

    h3 {
      color: #555;
      font-size: 1.25rem;
      margin-bottom: 1rem;
    }

    h4 {
      color: #555;
      font-size: 1rem;
      margin: 0;
    }

    /* Liste des sprints */
    .sprints-list {
      margin-bottom: 2rem;
    }

    .empty-state {
      text-align: center;
      padding: 3rem;
      color: #666;
      background: #f5f5f5;
      border-radius: 8px;
    }

    .sprint-cards {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
      gap: 1.5rem;
    }

    .sprint-card {
      background: white;
      border: 2px solid #e0e0e0;
      border-radius: 8px;
      padding: 1.5rem;
      transition: all 0.2s;
    }

    .sprint-card:hover {
      border-color: #2196f3;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
    }

    .sprint-card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1rem;
      padding-bottom: 1rem;
      border-bottom: 1px solid #e0e0e0;
    }

    .sprint-capacity-badge {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 0.5rem 1rem;
      border-radius: 20px;
      font-weight: bold;
      font-size: 0.875rem;
    }

    .sprint-info {
      margin-bottom: 1rem;
    }

    .sprint-info p {
      margin: 0.5rem 0;
      color: #555;
    }

    .sprint-card-actions {
      display: flex;
      gap: 0.5rem;
      flex-wrap: wrap;
    }

    /* Formulaire */
    .sprint-form {
      background: #f9f9f9;
      padding: 2rem;
      border-radius: 8px;
    }

    .form-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 2rem;
    }

    .form-section {
      background: white;
      padding: 1.5rem;
      border-radius: 8px;
      margin-bottom: 1.5rem;
    }

    .form-group {
      margin-bottom: 1.5rem;
    }

    .form-row {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 1rem;
    }

    label {
      display: block;
      font-weight: 500;
      margin-bottom: 0.5rem;
      color: #333;
    }

    .required {
      color: #d32f2f;
      margin-left: 0.25rem;
    }

    input[type="text"],
    input[type="number"],
    input[type="date"] {
      width: 100%;
      padding: 0.75rem;
      border: 2px solid #ddd;
      border-radius: 4px;
      font-size: 1rem;
      transition: border-color 0.2s;
    }

    input:focus {
      outline: none;
      border-color: #2196f3;
      box-shadow: 0 0 0 3px rgba(33, 150, 243, 0.1);
    }

    input:invalid {
      border-color: #d32f2f;
    }

    small {
      display: block;
      margin-top: 0.25rem;
      color: #666;
      font-size: 0.875rem;
    }

    .member-card {
      background: #f5f5f5;
      border: 1px solid #ddd;
      border-radius: 8px;
      padding: 1.5rem;
      margin-bottom: 1rem;
    }

    .member-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1rem;
    }

    .member-capacity {
      margin-top: 1rem;
      padding: 0.75rem;
      background: white;
      border-radius: 4px;
      border-left: 4px solid #4caf50;
    }

    /* Boutons */
    button {
      padding: 0.75rem 1.5rem;
      border: none;
      border-radius: 4px;
      font-size: 1rem;
      cursor: pointer;
      transition: all 0.2s;
      font-weight: 500;
    }

    button:focus {
      outline: 2px solid #2196f3;
      outline-offset: 2px;
    }

    button:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    .btn-primary {
      background: #2196f3;
      color: white;
    }

    .btn-primary:hover:not(:disabled) {
      background: #1976d2;
    }

    .btn-secondary {
      background: #757575;
      color: white;
      font-size: 0.875rem;
      padding: 0.5rem 1rem;
    }

    .btn-secondary:hover:not(:disabled) {
      background: #616161;
    }

    .btn-danger {
      background: #f44336;
      color: white;
      font-size: 0.875rem;
      padding: 0.5rem 1rem;
    }

    .btn-danger:hover:not(:disabled) {
      background: #d32f2f;
    }

    .btn-text {
      background: transparent;
      color: #2196f3;
      padding: 0.5rem;
    }

    .btn-text:hover {
      background: rgba(33, 150, 243, 0.1);
    }

    .btn-add {
      background: #2196f3;
      color: white;
      width: 100%;
    }

    .btn-add:hover:not(:disabled) {
      background: #1976d2;
    }

    .btn-remove {
      background: #f44336;
      color: white;
      padding: 0.5rem 0.75rem;
      font-size: 1.25rem;
      line-height: 1;
    }

    .btn-remove:hover:not(:disabled) {
      background: #d32f2f;
    }

    .summary {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 2rem;
      border-radius: 8px;
      text-align: center;
      margin-bottom: 1.5rem;
    }

    .summary h3 {
      color: white;
      margin-bottom: 1rem;
    }

    .total-capacity {
      font-size: 2.5rem;
      font-weight: bold;
    }

    .capacity-unit {
      font-size: 1rem;
      font-weight: normal;
      opacity: 0.9;
      margin-left: 0.5rem;
    }

    .form-actions {
      display: flex;
      gap: 1rem;
      justify-content: flex-end;
    }

    @media (max-width: 768px) {
      .sprint-capacity {
        padding: 1rem;
      }

      .app-header {
        flex-direction: column;
        align-items: stretch;
        gap: 1rem;
      }

      .sprint-cards {
        grid-template-columns: 1fr;
      }

      .form-row {
        grid-template-columns: 1fr;
      }

      .form-actions {
        flex-direction: column;
      }

      .sprint-card-actions {
        flex-direction: column;
      }
    }
  `]
})
export class SprintCapacityComponent implements OnInit {
  sprints: Sprint[] = [];
  currentSprint: Sprint | null = null;
  isEditing = false;
  editMode: 'create' | 'edit' = 'create';
  
  private nextMemberId = 1;
  private readonly STORAGE_KEY = 'sprint-capacity-data';

  ngOnInit(): void {
    this.loadSprints();
  }

  // Gestion du stockage
  private loadSprints(): void {
    try {
      const data = localStorage.getItem(this.STORAGE_KEY);
      if (data) {
        this.sprints = JSON.parse(data);
      }
    } catch (error) {
      console.error('Erreur lors du chargement des sprints:', error);
      this.sprints = [];
    }
  }

  private saveSprints(): void {
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.sprints));
    } catch (error) {
      console.error('Erreur lors de la sauvegarde des sprints:', error);
    }
  }

  // Gestion des sprints
  createNewSprint(): void {
    this.editMode = 'create';
    this.currentSprint = {
      id: this.generateId(),
      name: '',
      startDate: '',
      endDate: '',
      publicHolidays: 0,
      teamMembers: [this.createEmptyMember()],
      totalCapacity: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    this.isEditing = true;
  }

  editSprint(sprint: Sprint): void {
    this.editMode = 'edit';
    this.currentSprint = JSON.parse(JSON.stringify(sprint));
    this.isEditing = true;
  }

  saveSprint(): void {
    if (!this.currentSprint || !this.isFormValid()) {
      return;
    }

    this.currentSprint.updatedAt = new Date().toISOString();

    if (this.editMode === 'create') {
      this.sprints.push(this.currentSprint);
    } else {
      const index = this.sprints.findIndex(s => s.id === this.currentSprint!.id);
      if (index !== -1) {
        this.sprints[index] = this.currentSprint;
      }
    }

    this.saveSprints();
    this.cancelEdit();
  }

  deleteSprint(id: string): void {
    if (confirm('Êtes-vous sûr de vouloir supprimer ce sprint ?')) {
      this.sprints = this.sprints.filter(s => s.id !== id);
      this.saveSprints();
    }
  }

  duplicateSprint(sprint: Sprint): void {
    const duplicate: Sprint = {
      ...JSON.parse(JSON.stringify(sprint)),
      id: this.generateId(),
      name: `${sprint.name} (copie)`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    this.sprints.push(duplicate);
    this.saveSprints();
  }

  cancelEdit(): void {
    this.currentSprint = null;
    this.isEditing = false;
  }

  // Gestion des membres
  createEmptyMember(): TeamMember {
    return {
      id: `member-${this.nextMemberId++}`,
      name: '',
      availableDays: 0,
      solicitations: 0,
      absences: 0
    };
  }

  addMember(): void {
    if (this.currentSprint) {
      this.currentSprint.teamMembers.push(this.createEmptyMember());
    }
  }

  removeMember(index: number): void {
    if (this.currentSprint && this.currentSprint.teamMembers.length > 1) {
      this.currentSprint.teamMembers.splice(index, 1);
      this.calculateCapacity();
    }
  }

  // Calculs
  calculateMemberCapacity(member: TeamMember): number {
    const holidays = this.currentSprint?.publicHolidays || 0;
    const capacity = member.availableDays - member.solicitations - member.absences - holidays;
    return Math.max(0, capacity);
  }

  calculateCapacity(): void {
    if (this.currentSprint) {
      this.currentSprint.totalCapacity = this.currentSprint.teamMembers.reduce(
        (total, member) => total + this.calculateMemberCapacity(member),
        0
      );
    }
  }

  // Validation
  isFormValid(): boolean {
    if (!this.currentSprint) return false;
    
    return !!(
      this.currentSprint.name.trim() &&
      this.currentSprint.startDate &&
      this.currentSprint.endDate &&
      this.currentSprint.teamMembers.every(m => m.name.trim())
    );
  }

  // Utilitaires
  generateId(): string {
    return `sprint-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  formatDate(date: string): string {
    if (!date) return '';
    return new Date(date).toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  }

  trackBySprintId(index: number, sprint: Sprint): string {
    return sprint.id;
  }

  trackByMemberId(index: number, member: TeamMember): string {
    return member.id;
  }
}