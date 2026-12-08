import type { ClientValues, SecteurId } from './types'

/** Tarifs fictifs, uniquement pour la démo. */
export const BASE_FEE = 90
export const FEE_PER_PAYSLIP = 25
export const EXPIRY_ALERT_DAYS = 60

export const SECTEURS: { id: SecteurId; label: string; coef: number }[] = [
  { id: 'services', label: 'Prestation de services / conseil', coef: 1 },
  { id: 'ecommerce', label: 'E-commerce', coef: 2 },
  { id: 'btp', label: 'BTP / artisanat', coef: 2 },
  { id: 'restauration', label: 'Restauration', coef: 3 },
]

export function secteurLabel(id: SecteurId): string {
  return SECTEURS.find((s) => s.id === id)?.label ?? id
}

/** Honoraires mensuels HT : le secteur multiplie la base, la paie s'ajoute par salarié. */
export function monthlyFee(v: Pick<ClientValues, 'secteur' | 'nbSalaries' | 'paie'>): number {
  const coef = SECTEURS.find((s) => s.id === v.secteur)?.coef ?? 1
  const paie = v.paie ? Math.max(0, v.nbSalaries) * FEE_PER_PAYSLIP : 0
  return BASE_FEE * coef + paie
}

export type RiskLevel = 'faible' | 'moyen' | 'eleve'

/** Niveau de risque LAB (lutte anti-blanchiment) calculé depuis les réponses du CRM. */
export function riskLevel(v: Pick<ClientValues, 'secteur' | 'activiteARisque' | 'investissements'>): RiskLevel {
  if (v.activiteARisque) return 'eleve'
  if (v.investissements || v.secteur === 'restauration') return 'moyen'
  return 'faible'
}

const DAY_MS = 86_400_000

export function parseIsoDate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export function toIsoDate(d: Date): string {
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const dd = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${mm}-${dd}`
}

export function addDays(iso: string, n: number): string {
  const d = parseIsoDate(iso)
  d.setDate(d.getDate() + n)
  return toIsoDate(d)
}

export function daysUntil(iso: string, today: string): number {
  return Math.round((parseIsoDate(iso).getTime() - parseIsoDate(today).getTime()) / DAY_MS)
}

export function expiresSoon(expireLe: string, today: string): boolean {
  return daysUntil(expireLe, today) < EXPIRY_ALERT_DAYS
}

export function firstOfNextMonth(today: string): string {
  const d = parseIsoDate(today)
  return toIsoDate(new Date(d.getFullYear(), d.getMonth() + 1, 1))
}

/** Créneaux proposés : trois prochains jours ouvrés, deux créneaux par jour. */
export function nextSlots(today: string): string[] {
  const slots: string[] = []
  let day = today
  while (slots.length < 6) {
    day = addDays(day, 1)
    const dow = parseIsoDate(day).getDay()
    if (dow === 0 || dow === 6) continue
    slots.push(`${day}T10:00`, `${day}T14:30`)
  }
  return slots
}

export function formatDateFr(iso: string): string {
  return parseIsoDate(iso.slice(0, 10)).toLocaleDateString('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  })
}

export function formatShortDateFr(iso: string): string {
  return parseIsoDate(iso.slice(0, 10)).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' })
}

export function formatSlotFr(slot: string): string {
  const [date, time] = slot.split('T')
  return `${formatDateFr(date)} à ${time.replace(':', 'h')}`
}

export function formatEuro(n: number): string {
  return `${n.toLocaleString('fr-FR')} €`
}
