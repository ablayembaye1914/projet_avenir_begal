// ============ MODELS ============

export interface AuthResponse {
  token: string;
  type: string;
  id: number;
  username: string;
  nom: string;
  prenom: string;
  role: 'ROLE_ADMIN' | 'ROLE_MEMBRE';
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface Utilisateur {
  id: number;
  nom: string;
  prenom: string;
  telephone: string;
  village: string;
  username: string;
  role: 'ROLE_ADMIN' | 'ROLE_MEMBRE';
  dateCreation: string;
  actif: boolean;
}

export interface CreateUtilisateurRequest {
  nom: string;
  prenom: string;
  telephone: string;
  village?: string;
  username: string;
  password: string;
  role?: string;
}

export interface Cotisation {
  id: number;
  utilisateurId: number;
  nomMembre: string;
  prenomMembre: string;
  montant: number;
  mois: number;
  annee: number;
  datePaiement: string;
  transactionWave: string;
  statut: 'EN_ATTENTE' | 'PAYE' | 'ECHOUE' | 'ANNULE';
  numeroPayeur: string;
}

export interface SuiviCotisation {
  mois: number;
  annee: number;
  membresAyantPaye: Utilisateur[];
  membresNAyantPasPaye: Utilisateur[];
  totalCollecte: number;
  nombrePaye: number;
  nombreNonPaye: number;
}

export interface Depense {
  id: number;
  montant: number;
  description: string;
  categorie: string;
  dateDepense: string;
  dateCreation: string;
  createurNom: string;
}

export interface CreateDepenseRequest {
  montant: number;
  description: string;
  categorie: string;
  dateDepense: string;
}

export interface Tresorerie {
  totalRecettes: number;
  totalDepenses: number;
  soldeActuel: number;
}

export interface MoisMontant {
  moisLabel: string;
  montant: number;
}

export interface Dashboard {
  nombreMembres: number;
  cotisationsDuMois: number;
  depensesDuMois: number;
  soldeActuel: number;
  evolutionCotisations: MoisMontant[];
  evolutionDepenses: MoisMontant[];
  evolutionSolde: MoisMontant[];
}

export interface ConfigCotisation {
  id?: number;
  montantMensuel: number;
  dateModification?: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export const CATEGORIES_DEPENSE = [
  { value: 'FORAGE',         label: 'Forage' },
  { value: 'ELECTRICITE',    label: 'Électricité' },
  { value: 'REPARATION',     label: 'Réparation' },
  { value: 'CONSTRUCTION',   label: 'Construction' },
  { value: 'ACHAT_MATERIEL', label: 'Achat matériel' },
  { value: 'TRANSPORT',      label: 'Transport' },
  { value: 'AUTRES',         label: 'Autres' },
];

export const MOIS_LABELS = [
  '', 'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
  'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'
];
