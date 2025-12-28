export interface Competence {
  nom: string;
  niveau: number; // 1-5
}

export interface Member {
  id: number;
  nom: string;
  prenom: string;
  poste: string;
  email: string;
  niveau: 'Junior' | 'Intermédiaire' | 'Senior' | 'Expert';
  competences: Competence[];
  projets: string;
}