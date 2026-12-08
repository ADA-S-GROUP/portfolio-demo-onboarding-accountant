import { existsSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { CABINETS, getCabinet, themeStyle } from '../cabinets'
import { TABLES, toSql, visibleColumns, visibleTables } from '../data/schema'
import { deriveRows, deriveTeam, effective } from './derive'
import { addDays, daysUntil, expiresSoon, monthlyFee, nextSlots, riskLevel } from './rules'
import { initialState, reducer } from './state'
import { LAST_STEP } from './steps'
import type { DemoState } from './types'

const TODAY = '2026-12-08' // un mardi

const norm = (s: string) => s.replace(/[\u202f\u00a0]/g, ' ')

const at = (step: number): DemoState => ({ ...initialState(TODAY), step })

describe('honoraires', () => {
  it('multiplient la base selon le secteur', () => {
    expect(monthlyFee({ secteur: 'services', nbSalaries: 0, paie: false })).toBe(90)
    expect(monthlyFee({ secteur: 'ecommerce', nbSalaries: 0, paie: false })).toBe(180)
    expect(monthlyFee({ secteur: 'restauration', nbSalaries: 0, paie: false })).toBe(270)
  })
  it('ajoutent la paie par salarié seulement si elle est confiée au cabinet', () => {
    expect(monthlyFee({ secteur: 'ecommerce', nbSalaries: 2, paie: true })).toBe(230)
    expect(monthlyFee({ secteur: 'ecommerce', nbSalaries: 2, paie: false })).toBe(180)
  })
  it('ignorent un nombre de salariés négatif', () => {
    expect(monthlyFee({ secteur: 'services', nbSalaries: -3, paie: true })).toBe(90)
  })
})

describe('niveau de risque LAB', () => {
  it('est faible par défaut, moyen avec investissements ou restauration, élevé avec flux à risque', () => {
    expect(riskLevel({ secteur: 'services', activiteARisque: false, investissements: false })).toBe('faible')
    expect(riskLevel({ secteur: 'services', activiteARisque: false, investissements: true })).toBe('moyen')
    expect(riskLevel({ secteur: 'restauration', activiteARisque: false, investissements: false })).toBe('moyen')
    expect(riskLevel({ secteur: 'services', activiteARisque: true, investissements: true })).toBe('eleve')
  })
})

describe('dates', () => {
  it("calcule les jours restants et l'alerte d'expiration à 60 jours", () => {
    expect(daysUntil('2026-12-18', TODAY)).toBe(10)
    expect(expiresSoon(addDays(TODAY, 59), TODAY)).toBe(true)
    expect(expiresSoon(addDays(TODAY, 60), TODAY)).toBe(false)
  })
  it('propose des créneaux uniquement en semaine, jamais le jour même', () => {
    const friday = '2026-12-11'
    const slots = nextSlots(friday)
    expect(slots).toHaveLength(6)
    expect(slots[0].startsWith('2026-12-14')).toBe(true) // lundi
    expect(slots.every((s) => s > friday)).toBe(true)
  })
})

describe('navigation', () => {
  it('reste dans les bornes du parcours', () => {
    let s = initialState(TODAY)
    s = reducer(s, { type: 'prev' })
    expect(s.step).toBe(0)
    s = reducer(s, { type: 'goto', step: 99 })
    expect(s.step).toBe(LAST_STEP)
    s = reducer(s, { type: 'next' })
    expect(s.step).toBe(LAST_STEP)
  })
  it('la réinitialisation efface les saisies mais garde la vue', () => {
    let s = initialState(TODAY)
    s = reducer(s, { type: 'view', view: 'team' })
    s = reducer(s, { type: 'patch', patch: { societe: 'Autre' } })
    s = reducer(s, { type: 'sign' })
    s = reducer(s, { type: 'goto', step: 4 })
    s = reducer(s, { type: 'reset', today: TODAY })
    expect(s.step).toBe(0)
    expect(s.signed).toBe(false)
    expect(s.values.societe).toBe('Durand Boutique')
    expect(s.view).toBe('team')
  })
  it('revenir en arrière retire ce qui était apparu', () => {
    const forward = deriveRows(at(4))
    const back = deriveRows(reducer(at(4), { type: 'goto', step: 2 }))
    expect(forward.documents).toHaveLength(3)
    expect(back.documents).toHaveLength(0)
  })
})

describe('état effectif', () => {
  it('considère faites les pages déjà dépassées, même sans clic', () => {
    expect(effective(at(2)).docs.identite).toBe(false)
    expect(effective(at(3)).docs.identite).toBe(true)
    expect(effective(at(3)).signed).toBe(false)
    expect(effective(at(4)).signed).toBe(true)
    expect(effective(at(5)).creneau).toBe(nextSlots(TODAY)[0])
  })
})

describe('base de démonstration', () => {
  it('fait apparaître les tables et les colonnes au fil des étapes', () => {
    expect(visibleTables(0).map((t) => t.name)).toEqual(['cabinet_members', 'clients', 'contacts', 'evenements'])
    expect(visibleTables(LAST_STEP)).toHaveLength(TABLES.length)
    const clients = TABLES.find((t) => t.name === 'clients')!
    expect(visibleColumns(clients, 0).some((c) => c.name === 'siren')).toBe(false)
    expect(visibleColumns(clients, 2).some((c) => c.name === 'siren')).toBe(true)
  })
  it('produit un SQL de création valide à chaque étape', () => {
    const clients = TABLES.find((t) => t.name === 'clients')!
    const sql = toSql(clients, 0)
    expect(sql).toContain('create table clients (')
    expect(sql).toContain('id uuid primary key default gen_random_uuid()')
    expect(sql).toContain("check (statut in ('prospect', 'contrat_a_signer', 'onboarding', 'actif'))")
    expect(sql).toContain('alter table clients enable row level security;')
    expect(sql).not.toContain('siren')
  })
  it("ne remplit que les tables visibles à l'étape", () => {
    for (let step = 0; step <= LAST_STEP; step++) {
      const rows = deriveRows(at(step))
      const visible = new Set(visibleTables(step).map((t) => t.name))
      for (const [table, list] of Object.entries(rows)) {
        if (!visible.has(table)) expect(list, `${table} à l'étape ${step}`).toHaveLength(0)
      }
    }
  })
  it('passe le client à actif à la dernière étape', () => {
    const demo = (step: number) => deriveRows(at(step)).clients.find((r) => r.demo)!.cells.statut
    expect(demo(0)).toBe('contrat_a_signer')
    expect(demo(4)).toBe('onboarding')
    expect(demo(LAST_STEP)).toBe('actif')
  })
})

describe('tableau de bord équipe', () => {
  it('fait bouger les indicateurs à la signature puis à la fin du parcours', () => {
    const val = (step: number, id: string) => deriveTeam(at(step)).kpis.find((k) => k.id === id)!.value
    expect(val(3, 'actifs')).toBe('47')
    expect(val(LAST_STEP, 'actifs')).toBe('48')
    expect(norm(val(3, 'honoraires'))).toBe('6 850 €')
    expect(norm(val(4, 'honoraires'))).toBe('7 080 €')
  })
  it('affiche au plus une action en cours pour le dossier de la démo', () => {
    for (let step = 0; step <= LAST_STEP; step++) {
      const live = deriveTeam(at(step)).todos.filter((t) => t.live)
      expect(live.length).toBeLessThanOrEqual(1)
      if (step >= 1 && step <= 5) expect(live).toHaveLength(1)
    }
    expect(deriveTeam(at(LAST_STEP)).todos.some((t) => t.live)).toBe(false)
  })
})

describe('cabinets (branding modulaire)', () => {
  it('chaque cabinet a un id unique, une couleur de marque valide et des membres complets', () => {
    expect(new Set(CABINETS.map((c) => c.id)).size).toBe(CABINETS.length)
    for (const c of CABINETS) {
      expect(c.theme.brand).toMatch(/^#[0-9a-f]{6}$/i)
      for (const m of [c.expert, c.collaborateur, c.assistante]) expect(m.nom && m.role && m.email).toBeTruthy()
    }
  })

  it('les logos déclarés existent dans public/', () => {
    for (const c of CABINETS.filter((c) => c.logo)) expect(existsSync(`public/${c.logo}`)).toBe(true)
  })

  it('un id inconnu retombe sur le premier cabinet ; le thème ne produit que des variables définies', () => {
    expect(getCabinet('nimporte-quoi').id).toBe(CABINETS[0].id)
    const vars = themeStyle(CABINETS[0]) as Record<string, string>
    expect(vars['--brand']).toBe(CABINETS[0].theme.brand)
    expect(Object.values(vars).every((v) => typeof v === 'string' && v.length > 0)).toBe(true)
  })

  it('changer de cabinet garde l’étape et les valeurs ; recommencer garde le cabinet', () => {
    const other = CABINETS[CABINETS.length - 1].id
    let s = reducer({ ...at(3), signed: true }, { type: 'cabinet', id: other })
    expect(s.cabinetId).toBe(other)
    expect(s.step).toBe(3)
    expect(s.signed).toBe(true)
    s = reducer(s, { type: 'reset', today: TODAY })
    expect(s.cabinetId).toBe(other)
    expect(s.step).toBe(0)
  })

  it('les noms de l’équipe suivent le cabinet dans les tableaux et les tâches', () => {
    const c = CABINETS[CABINETS.length - 1]
    const s = { ...at(5), cabinetId: c.id }
    const members = deriveRows(s).cabinet_members.map((r) => r.cells.email)
    expect(members).toContain(c.expert.email)
    expect(deriveTeam(s).todos.some((t) => t.assigne === c.collaborateur.nom)).toBe(true)
  })
})
