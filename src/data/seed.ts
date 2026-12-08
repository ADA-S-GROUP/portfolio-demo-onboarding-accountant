/** Données fictives de la démo : aucune ne correspond à une vraie personne ou société. */

export const CABINET = {
  nom: 'Cabinet Meridian',
  expert: { nom: 'Inès Marchand', role: 'Expert-comptable', email: 'ines@meridian.example' },
  collaborateur: { nom: 'Thomas Girard', role: 'Collaborateur', email: 'thomas@meridian.example' },
  assistante: { nom: 'Léa Perrin', role: 'Assistante', email: 'lea@meridian.example' },
}

export const MEMBERS = [
  { id: 'm1', ...CABINET.expert, key: 'expert_comptable' },
  { id: 'm2', ...CABINET.collaborateur, key: 'collaborateur' },
  { id: 'm3', ...CABINET.assistante, key: 'assistante' },
]

export interface OtherClient {
  id: string
  raison_sociale: string
  statut: 'contrat_a_signer' | 'onboarding' | 'actif'
  responsable: string
  siren: string
  forme_juridique: string
  secteur: string
  regime_tva: string
  nb_salaries: number
  investissements: boolean
  etape: string
  jours: number
  avancement: number
}

export const OTHER_CLIENTS: OtherClient[] = [
  { id: 'c1', raison_sociale: 'Atelier Noor', statut: 'actif', responsable: 'm2', siren: '812 345 670', forme_juridique: 'SARL', secteur: 'btp', regime_tva: 'reel_normal', nb_salaries: 4, investissements: false, etape: 'Suivi courant', jours: 0, avancement: 100 },
  { id: 'c2', raison_sociale: 'Studio Hélène', statut: 'onboarding', responsable: 'm2', siren: '823 456 781', forme_juridique: 'SASU', secteur: 'services', regime_tva: 'franchise', nb_salaries: 0, investissements: true, etape: 'Rendez-vous planifié', jours: 6, avancement: 71 },
  { id: 'c3', raison_sociale: 'Lopez Rénovation', statut: 'contrat_a_signer', responsable: 'm2', siren: '834 567 892', forme_juridique: 'EURL', secteur: 'btp', regime_tva: 'reel_simplifie', nb_salaries: 1, investissements: false, etape: 'Lettre de mission non signée', jours: 6, avancement: 43 },
  { id: 'c4', raison_sociale: 'Maison Verdier', statut: 'onboarding', responsable: 'm3', siren: '845 678 903', forme_juridique: 'SAS', secteur: 'restauration', regime_tva: 'reel_normal', nb_salaries: 7, investissements: false, etape: 'Accès Pennylane', jours: 9, avancement: 86 },
]

/** Nouveaux clients par mois sur 12 mois, du plus ancien au mois courant (hors dossier de la démo). */
export const MONTHLY_NEW_CLIENTS = [2, 3, 2, 4, 3, 5, 4, 6, 5, 7, 4, 4]

export const BASE_KPIS = {
  clientsActifs: 47,
  prospectsEnCours: 12,
  nouveauxClientsMois: 4,
  honorairesMensuels: 6850,
  conversion: 38,
  delaiOnboardingJours: 11,
}
