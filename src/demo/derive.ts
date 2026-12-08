import { getCabinet } from '../cabinets'
import { BASE_KPIS, MONTHLY_NEW_CLIENTS, OTHER_CLIENTS, membersOf } from '../data/seed'
import {
  daysUntil,
  expiresSoon,
  firstOfNextMonth,
  formatEuro,
  formatSlotFr,
  monthlyFee,
  nextSlots,
  parseIsoDate,
  riskLevel,
  secteurLabel,
} from './rules'
import { LAST_STEP, STEPS } from './steps'
import type { DemoState } from './types'

export type Cell = string | number | boolean | null
export interface Row {
  cells: Record<string, Cell>
  /** Dernière étape à laquelle cette ligne a été créée ou modifiée. */
  touched: number
  /** Ligne du dossier de la démo (par opposition aux clients de décor). */
  demo: boolean
}

/** Ce qui est considéré comme fait, que le présentateur ait cliqué ou simplement avancé. */
export function effective(state: DemoState) {
  const { step, today, values } = state
  return {
    docs: step > 2 ? { identite: true, rib: true, domicile: true } : state.docs,
    signed: step > 3 || state.signed,
    creneau: step > 4 ? (values.creneau ?? nextSlots(today)[0]) : values.creneau,
  }
}

const uid = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`
const MEMBER_ID: Record<string, string> = { m1: uid(1), m2: uid(2), m3: uid(3) }
const DEMO_CLIENT_ID = uid(100)
const OTHER_CLIENT_ID: Record<string, string> = { c1: uid(101), c2: uid(102), c3: uid(103), c4: uid(104) }

/** Plus grande étape-seuil atteinte : sert à repérer ce qui vient de changer. */
const touchedAt = (thresholds: number[], step: number) => Math.max(...thresholds.filter((t) => t <= step), thresholds[0])

export interface EventDef {
  at: number
  type: string
  source: 'client' | 'automatisation' | 'equipe'
  detail: string
}

export function deriveEvents(state: DemoState): EventDef[] {
  const { values, today } = state
  const fee = monthlyFee(values)
  const risk = riskLevel(values)
  const days = daysUntil(values.identiteExpireLe, today)
  const all: EventDef[] = [
    { at: 0, type: 'invitation_envoyee', source: 'automatisation', detail: `Lien d'onboarding envoyé à ${values.email} (statut « contrat à signer »)` },
    { at: 1, type: 'parcours_demarre', source: 'client', detail: `${values.prenom} ${values.nom} a ouvert son espace` },
    { at: 2, type: 'societe_enregistree', source: 'client', detail: `${values.societe} · ${secteurLabel(values.secteur)} · ${values.nbSalaries} salarié(s)` },
    { at: 2, type: 'questionnaires_prerempli', source: 'automatisation', detail: `Questionnaires d'acceptation et LAB préremplis · risque ${risk}` },
    { at: 3, type: 'documents_deposes', source: 'client', detail: '3 pièces déposées dans le dossier du client' },
    { at: 3, type: 'alerte_expiration_programmee', source: 'automatisation', detail: `Pièce d'identité valable ${days} jours : alerte programmée` },
    { at: 3, type: 'lettre_generee', source: 'automatisation', detail: `Lettre de mission générée · ${formatEuro(fee)} / mois HT` },
    { at: 4, type: 'lettre_signee', source: 'client', detail: `Signée par ${values.signataire}` },
    { at: 4, type: 'mail_bienvenue_envoye', source: 'automatisation', detail: 'Mail de bienvenue : client, collaborateur et expert-comptable' },
    { at: 4, type: 'acces_a_creer', source: 'automatisation', detail: 'Tâche créée pour le collaborateur : accès Pennylane et impots.gouv' },
    { at: 5, type: 'rdv_pris', source: 'client', detail: 'Rendez-vous d\'onboarding réservé' },
    { at: 5, type: 'rdv_invitation', source: 'automatisation', detail: "Invitation envoyée au collaborateur et à l'expert-comptable" },
    { at: 6, type: 'acces_crees', source: 'equipe', detail: 'Invitation Pennylane envoyée · compte impots.gouv créé' },
    { at: 6, type: 'onboarding_termine', source: 'automatisation', detail: 'Statut → actif · dossier passé en suivi courant' },
  ]
  return all.filter((e) => e.at <= state.step)
}

function clock(today: string, at: number, i: number): string {
  const minutes = 10 + at * 7 + i
  const [, m, d] = today.split('-')
  return `${d}/${m} 09:${String(minutes).padStart(2, '0')}`
}

export function deriveRows(state: DemoState): Record<string, Row[]> {
  const cab = getCabinet(state.cabinetId)
  const members = membersOf(cab)
  const { step, today, values } = state
  const eff = effective(state)
  const fee = monthlyFee(values)
  const risk = riskLevel(values)
  const demoStatut = step >= 6 ? 'actif' : step >= 4 ? 'onboarding' : 'contrat_a_signer'
  const rows: Record<string, Row[]> = {}

  rows.cabinet_members = members.map((m) => ({
    demo: false,
    touched: 0,
    cells: { id: MEMBER_ID[m.id], nom: m.nom, role: m.key, email: m.email },
  }))

  rows.clients = [
    {
      demo: true,
      touched: touchedAt([0, 2, 4, 6], step),
      cells: {
        id: DEMO_CLIENT_ID,
        created_at: `${today} 09:10`,
        raison_sociale: values.societe,
        statut: demoStatut,
        responsable_id: MEMBER_ID.m2,
        siren: values.siren,
        forme_juridique: values.formeJuridique,
        secteur: values.secteur,
        regime_tva: values.regimeTva,
        nb_salaries: values.nbSalaries,
        investissements: values.investissements,
        onboarding_termine_le: step >= 6 ? today : null,
      },
    },
    ...OTHER_CLIENTS.map((c) => ({
      demo: false,
      touched: 0,
      cells: {
        id: OTHER_CLIENT_ID[c.id],
        created_at: '2026-11-20 10:00',
        raison_sociale: c.raison_sociale,
        statut: c.statut,
        responsable_id: MEMBER_ID[c.responsable],
        siren: c.siren,
        forme_juridique: c.forme_juridique,
        secteur: c.secteur,
        regime_tva: c.regime_tva,
        nb_salaries: c.nb_salaries,
        investissements: c.investissements,
        onboarding_termine_le: c.statut === 'actif' ? '2026-11-25' : null,
      } as Record<string, Cell>,
    })),
  ]

  rows.contacts = [
    {
      demo: true,
      touched: 0,
      cells: { id: uid(200), client_id: DEMO_CLIENT_ID, prenom: values.prenom, nom: values.nom, email: values.email, role: 'dirigeant' },
    },
  ]

  rows.evenements = deriveEvents(state).map((e, i, all) => {
    const sameStep = all.filter((x) => x.at === e.at)
    return {
      demo: true,
      touched: e.at,
      cells: {
        id: uid(900 + i),
        client_id: DEMO_CLIENT_ID,
        type: e.type,
        detail: e.detail,
        source: e.source,
        cree_le: clock(today, e.at, sameStep.indexOf(e)),
      },
    }
  })

  const validated = step >= 3
  rows.questionnaires = step < 2 ? [] : (['acceptation_mission', 'lcb_ft'] as const).map((type, i) => ({
    demo: true,
    touched: touchedAt([2, 3], step),
    cells: {
      id: uid(300 + i),
      client_id: DEMO_CLIENT_ID,
      type,
      niveau_risque: risk,
      reponses: JSON.stringify({ secteur: values.secteur, investissements: values.investissements, flux_especes: values.activiteARisque }),
      valide_par: validated ? MEMBER_ID.m1 : null,
      valide_le: validated ? today : null,
    },
  }))

  const folder = `Clients/${values.societe}`
  rows.documents = step < 3 ? [] : [
    { type: 'identite', fichier: `${folder}/Identité/carte-identite.pdf`, expire_le: values.identiteExpireLe },
    { type: 'rib', fichier: `${folder}/Banque/rib.pdf`, expire_le: null },
    { type: 'justificatif_domicile', fichier: `${folder}/Identité/justificatif-domicile.pdf`, expire_le: null },
  ].map((d, i) => ({
    demo: true,
    touched: touchedAt([3, 4], step),
    cells: { id: uid(400 + i), client_id: DEMO_CLIENT_ID, ...d, verifie: step >= 4 },
  }))

  rows.lettres_mission = step < 3 ? [] : [
    {
      demo: true,
      touched: touchedAt([3, 4], step),
      cells: {
        id: uid(500),
        client_id: DEMO_CLIENT_ID,
        modele: 'LM-2026-v3',
        type_mission: 'Mission de présentation des comptes',
        date_debut: firstOfNextMonth(today),
        honoraires_mensuels: fee,
        statut: eff.signed ? 'signee' : 'envoyee',
        signee_le: eff.signed ? `${today} 09:${String(10 + 4 * 7).padStart(2, '0')}` : null,
        fournisseur_signature: eff.signed ? 'je_signe_expert' : null,
      },
    },
  ]

  rows.acces_outils = step < 4 ? [] : (['pennylane', 'impots_gouv'] as const).map((outil, i) => ({
    demo: true,
    touched: touchedAt([4, 6], step),
    cells: {
      id: uid(600 + i),
      client_id: DEMO_CLIENT_ID,
      outil,
      statut: step >= 6 ? (outil === 'pennylane' ? 'invite' : 'cree') : 'a_creer',
      mis_a_jour_le: step >= 6 ? `${today} 09:52` : `${today} 09:38`,
    },
  }))

  rows.rendez_vous = step < 5 || !eff.creneau ? [] : [
    {
      demo: true,
      touched: 5,
      cells: {
        id: uid(700),
        client_id: DEMO_CLIENT_ID,
        type: 'onboarding',
        debut: eff.creneau.replace('T', ' '),
        participants: `${cab.expert.nom}, ${cab.collaborateur.nom}`,
      },
    },
  ]

  return rows
}

// ─────────────────────────────── Vue équipe ───────────────────────────────

export interface Kpi {
  id: string
  label: string
  value: string
  hint: string
  changed: boolean
}

export interface ChartBar {
  label: string
  value: number
  current: boolean
}

export interface Todo {
  id: string
  titre: string
  detail: string
  priorite: 'haute' | 'normale'
  echeance: string
  assigne: string
  live: boolean
  fresh: boolean
}

export interface Dossier {
  id: string
  client: string
  etape: string
  responsable: string
  jours: number
  avancement: number
  live: boolean
}

export interface TeamData {
  kpis: Kpi[]
  chart: ChartBar[]
  todos: Todo[]
  dossiers: Dossier[]
}

export function deriveTeam(state: DemoState): TeamData {
  const cab = getCabinet(state.cabinetId)
  const members = membersOf(cab)
  const { step, today, values } = state
  const eff = effective(state)
  const fee = monthlyFee(values)
  const done = step >= LAST_STEP
  const signed = eff.signed
  const risk = riskLevel(values)

  const kpis: Kpi[] = [
    { id: 'actifs', label: 'Clients actifs', value: String(BASE_KPIS.clientsActifs + (done ? 1 : 0)), hint: done ? '+1 grâce à ce dossier' : 'Suivi courant', changed: done },
    { id: 'prospects', label: 'Prospects en cours', value: String(BASE_KPIS.prospectsEnCours - (done ? 1 : 0)), hint: 'Pipeline commercial', changed: done },
    { id: 'nouveaux', label: 'Nouveaux clients ce mois', value: String(BASE_KPIS.nouveauxClientsMois + (done ? 1 : 0)), hint: 'Objectif : 6', changed: done },
    {
      id: 'honoraires',
      label: 'Honoraires mensuels récurrents',
      value: formatEuro(BASE_KPIS.honorairesMensuels + (signed ? fee : 0)),
      hint: signed ? `+${formatEuro(fee)} signés` : 'Hors lettres en attente',
      changed: signed,
    },
    { id: 'conversion', label: 'Conversion prospect → client', value: `${BASE_KPIS.conversion} %`, hint: 'Sur 90 jours', changed: false },
    { id: 'delai', label: "Délai moyen d'onboarding", value: `${BASE_KPIS.delaiOnboardingJours} jours`, hint: 'De la signature au suivi courant', changed: false },
  ]

  const monthFmt = new Intl.DateTimeFormat('fr-FR', { month: 'short' })
  const now = parseIsoDate(today)
  const chart: ChartBar[] = MONTHLY_NEW_CLIENTS.map((v, i) => {
    const offset = MONTHLY_NEW_CLIENTS.length - 1 - i
    const month = new Date(now.getFullYear(), now.getMonth() - offset, 1)
    const current = offset === 0
    return { label: monthFmt.format(month).replace('.', ''), value: v + (current && done ? 1 : 0), current }
  })

  const staticTodos: Todo[] = [
    { id: 's1', titre: 'Relancer Lopez Rénovation', detail: 'Lettre de mission non signée depuis 6 jours', priorite: 'haute', echeance: "Aujourd'hui", assigne: cab.collaborateur.nom, live: false, fresh: false },
    { id: 's2', titre: 'TVA à déposer', detail: '5 déclarations à envoyer avant le 21', priorite: 'haute', echeance: 'Avant le 21', assigne: cab.collaborateur.nom, live: false, fresh: false },
    { id: 's3', titre: "Pièces d'identité à renouveler", detail: '2 pièces expirent sous 60 jours', priorite: 'normale', echeance: 'Cette semaine', assigne: cab.assistante.nom, live: false, fresh: false },
    { id: 's4', titre: 'Banques non connectées', detail: "4 clients n'ont pas encore connecté leur banque à Pennylane", priorite: 'normale', echeance: 'Cette semaine', assigne: cab.collaborateur.nom, live: false, fresh: false },
  ]

  const who = `${values.prenom} ${values.nom}`
  const days = daysUntil(values.identiteExpireLe, today)
  const liveDefs: { open: number; close: number; todo: Omit<Todo, 'live' | 'fresh'> }[] = [
    { open: 0, close: 2, todo: { id: 'l0', titre: `Suivre le parcours de ${who}`, detail: 'Lien envoyé, en attente de saisie', priorite: 'normale', echeance: '—', assigne: cab.collaborateur.nom } },
    { open: 2, close: 3, todo: { id: 'l2', titre: `Valider les questionnaires — ${values.societe}`, detail: `Acceptation et LAB préremplis · risque ${risk}`, priorite: risk === 'faible' ? 'normale' : 'haute', echeance: "Aujourd'hui", assigne: cab.expert.nom } },
    { open: 3, close: 4, todo: { id: 'l3', titre: `Contrôler les pièces et la lettre — ${values.societe}`, detail: `Pièce d'identité valable ${days} j${expiresSoon(values.identiteExpireLe, today) ? ' (alerte programmée)' : ''} · ${formatEuro(fee)} / mois`, priorite: 'haute', echeance: "Aujourd'hui", assigne: cab.collaborateur.nom } },
    { open: 4, close: 5, todo: { id: 'l4', titre: `Créer les accès Pennylane et impots.gouv — ${values.societe}`, detail: 'Lettre signée · à faire sous 3 jours', priorite: 'haute', echeance: 'Sous 3 jours', assigne: cab.collaborateur.nom } },
    { open: 5, close: 6, todo: { id: 'l5', titre: `Préparer le rendez-vous — ${values.societe}`, detail: eff.creneau ? `${formatSlotFr(eff.creneau)} avec ${cab.expert.nom} et ${cab.collaborateur.nom}` : 'Créneau à confirmer', priorite: 'normale', echeance: 'Avant le rendez-vous', assigne: cab.collaborateur.nom } },
  ]
  const liveTodos: Todo[] = liveDefs
    .filter((d) => d.open <= step && step < d.close)
    .map((d) => ({ ...d.todo, live: true, fresh: d.open === step }))

  const memberName = (id: string) => members.find((m) => m.id === id)?.nom ?? ''
  const dossiers: Dossier[] = [
    {
      id: 'demo',
      client: values.societe,
      etape: done ? 'Terminé' : STEPS[step].title,
      responsable: cab.collaborateur.nom,
      jours: step,
      avancement: Math.round((step / LAST_STEP) * 100),
      live: true,
    },
    ...OTHER_CLIENTS.filter((c) => c.statut !== 'actif').map((c) => ({
      id: c.id,
      client: c.raison_sociale,
      etape: c.etape,
      responsable: memberName(c.responsable),
      jours: c.jours,
      avancement: c.avancement,
      live: false,
    })),
  ]

  return { kpis, chart, todos: [...liveTodos, ...staticTodos], dossiers }
}

