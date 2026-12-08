export type ViewId = 'client' | 'team' | 'backstage'
export type SecteurId = 'services' | 'ecommerce' | 'btp' | 'restauration'
export type RegimeTva = 'franchise' | 'reel_simplifie' | 'reel_normal'
export type DocKey = 'identite' | 'rib' | 'domicile'

/** Ce que le client saisit au fil du parcours. Jamais persisté. */
export interface ClientValues {
  prenom: string
  nom: string
  email: string
  societe: string
  siren: string
  formeJuridique: string
  secteur: SecteurId
  activite: string
  regimeTva: RegimeTva
  nbSalaries: number
  paie: boolean
  activiteARisque: boolean
  investissements: boolean
  identiteExpireLe: string // yyyy-mm-dd
  signataire: string
  creneau: string | null // yyyy-mm-ddTHH:MM
  banqueConnectee: boolean
  videoVue: boolean
}

export interface DemoState {
  /** Page du parcours client en cours (0 = bienvenue … dernière = terminé). */
  step: number
  view: ViewId
  /** Cabinet affiché (identité, charte, équipe) : voir src/cabinets. */
  cabinetId: string
  notesOpen: boolean
  today: string // yyyy-mm-dd, fixé au démarrage de la démo
  values: ClientValues
  docs: Record<DocKey, boolean>
  signed: boolean
}

export type Action =
  | { type: 'goto'; step: number }
  | { type: 'next' }
  | { type: 'prev' }
  | { type: 'view'; view: ViewId }
  | { type: 'cabinet'; id: string }
  | { type: 'toggleNotes' }
  | { type: 'patch'; patch: Partial<ClientValues> }
  | { type: 'upload'; doc: DocKey }
  | { type: 'sign' }
  | { type: 'reset'; today: string }
