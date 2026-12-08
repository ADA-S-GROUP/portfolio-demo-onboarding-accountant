import type { CSSProperties } from 'react'
import { meridian } from './meridian'
import { sysco } from './sysco'
import type { Cabinet } from './types'

/** Pour ajouter un cabinet : créer son fichier, puis l'ajouter ici. */
export const CABINETS: Cabinet[] = [meridian, sysco]
export const DEFAULT_CABINET_ID = meridian.id

export function getCabinet(id: string): Cabinet {
  return CABINETS.find((c) => c.id === id) ?? CABINETS[0]
}

export const logoUrl = (c: Cabinet): string | null => (c.logo ? `${import.meta.env.BASE_URL}${c.logo}` : null)

/** Variables CSS du thème ; les valeurs absentes retombent sur les défauts de styles.css. */
export function themeStyle(c: Cabinet): CSSProperties {
  const t = c.theme
  const vars: Record<string, string | undefined> = {
    '--brand': t.brand,
    '--brand-ink': t.brandInk,
    '--ink': t.ink,
    '--muted': t.muted,
    '--bg': t.bg,
    '--surface': t.surface,
    '--line': t.line,
    '--font': t.font,
    '--radius': t.radius,
    '--btn-radius': t.buttonRadius,
  }
  return Object.fromEntries(Object.entries(vars).filter(([, v]) => v !== undefined)) as CSSProperties
}

export type { Cabinet, Member } from './types'
