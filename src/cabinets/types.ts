export interface Member {
  nom: string
  role: string
  email: string
}

/** Couleurs et formes du cabinet. Seule `brand` est obligatoire : le reste a une valeur par défaut. */
export interface Theme {
  brand: string
  /** Couleur du texte posé sur la couleur de marque (boutons). */
  brandInk?: string
  ink?: string
  muted?: string
  bg?: string
  surface?: string
  line?: string
  /** Pile de polices CSS. */
  font?: string
  /** Arrondi des cartes. */
  radius?: string
  /** Arrondi des boutons (999px = pilule). */
  buttonRadius?: string
}

/**
 * Un cabinet = un fichier dans `src/cabinets/`, à ajouter à `CABINETS` (index.ts).
 * Le logo (facultatif) se dépose dans `public/logos/`.
 */
export interface Cabinet {
  id: string
  nom: string
  /** Ligne affichée dans le sélecteur de cabinet du présentateur. */
  description: string
  /** Chemin sous `public/`, ex. `logos/sysco.png`. Sans logo, l'initiale est affichée. */
  logo?: string
  initiale: string
  theme: Theme
  expert: Member
  collaborateur: Member
  assistante: Member
}
