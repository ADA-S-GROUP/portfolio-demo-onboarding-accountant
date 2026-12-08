import { addDays, toIsoDate } from './rules'
import { LAST_STEP } from './steps'
import type { Action, ClientValues, DemoState } from './types'

export function initialValues(today: string): ClientValues {
  return {
    prenom: 'Camille',
    nom: 'Durand',
    email: 'camille@durand-boutique.example',
    societe: 'Durand Boutique',
    siren: '901 234 567',
    formeJuridique: 'SASU',
    secteur: 'ecommerce',
    activite: 'Vente en ligne de papeterie',
    regimeTva: 'reel_simplifie',
    nbSalaries: 2,
    paie: true,
    activiteARisque: false,
    investissements: false,
    identiteExpireLe: addDays(today, 45),
    signataire: 'Camille Durand',
    creneau: null,
    banqueConnectee: false,
    videoVue: false,
  }
}

export function initialState(today: string = toIsoDate(new Date())): DemoState {
  return {
    step: 0,
    view: 'client',
    notesOpen: false,
    today,
    values: initialValues(today),
    docs: { identite: false, rib: false, domicile: false },
    signed: false,
  }
}

const clamp = (n: number) => Math.max(0, Math.min(LAST_STEP, n))

export function reducer(state: DemoState, action: Action): DemoState {
  switch (action.type) {
    case 'goto':
      return { ...state, step: clamp(action.step) }
    case 'next':
      return { ...state, step: clamp(state.step + 1) }
    case 'prev':
      return { ...state, step: clamp(state.step - 1) }
    case 'view':
      return { ...state, view: action.view }
    case 'toggleNotes':
      return { ...state, notesOpen: !state.notesOpen }
    case 'patch':
      return { ...state, values: { ...state.values, ...action.patch } }
    case 'upload':
      return { ...state, docs: { ...state.docs, [action.doc]: true } }
    case 'sign':
      return { ...state, signed: true }
    case 'reset':
      // La vue et le panneau de notes restent : le présentateur recommence sans changer d'écran.
      return { ...initialState(action.today), view: state.view, notesOpen: state.notesOpen }
  }
}
