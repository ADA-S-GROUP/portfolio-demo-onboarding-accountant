import { useState } from 'react'
import { columnAppearsAt, toSql, visibleColumns, visibleTables } from '../data/schema'
import { useDemo } from '../demo/context'
import { deriveEvents, deriveRows, type Cell } from '../demo/derive'
import { STEPS } from '../demo/steps'

type Tab = 'data' | 'sql' | 'rls'

const TABS: { id: Tab; label: string }[] = [
  { id: 'data', label: 'Données' },
  { id: 'sql', label: 'Structure SQL' },
  { id: 'rls', label: 'Règles d’accès' },
]

function renderCell(value: Cell, column: string): string {
  if (value === null) return 'null'
  if (typeof value === 'boolean') return value ? 'true' : 'false'
  const s = String(value)
  if (column === 'id' || column.endsWith('_id')) return `…${s.slice(-4)}`
  return s
}

export function BackstageView() {
  const { state } = useDemo()
  const { step } = state
  const [selected, setSelected] = useState('clients')
  const [tab, setTab] = useState<Tab>('data')

  const tables = visibleTables(step)
  const table = tables.find((t) => t.name === selected) ?? tables[0]
  const rows = deriveRows(state)
  const columns = visibleColumns(table, step)
  const tableRows = rows[table.name] ?? []
  const justNow = deriveEvents(state).filter((e) => e.at === step)
  const totalColumns = tables.reduce((n, t) => n + visibleColumns(t, step).length, 0)

  return (
    <div className="backstage">
      <aside className="bs-side" aria-label="Tables">
        <p className="bs-side-title">Base de données</p>
        <p className="bs-side-sub">
          {tables.length} tables · {totalColumns} colonnes
        </p>
        <ul>
          {tables.map((t) => (
            <li key={t.name}>
              <button type="button" className={t.name === table.name ? 'bs-table is-on' : 'bs-table'} onClick={() => setSelected(t.name)}>
                <span>{t.name}</span>
                <span className="bs-count">{(rows[t.name] ?? []).length}</span>
                {t.appearsAtStep === step && step > 0 && <span className="bs-new">nouvelle</span>}
              </button>
            </li>
          ))}
        </ul>
      </aside>

      <section className="bs-main">
        <div className="bs-banner">
          <p>
            <strong>Étape {step + 1} — {STEPS[step].title}</strong>
          </p>
          <ul>
            {justNow.map((e) => (
              <li key={e.type}>
                <code>{e.type}</code> {e.detail}
              </li>
            ))}
          </ul>
        </div>

        <div className="bs-head">
          <h1>{table.name}</h1>
          <div className="bs-tabs" role="tablist">
            {TABS.map((t) => (
              <button key={t.id} type="button" role="tab" aria-selected={tab === t.id} className={tab === t.id ? 'bs-tab is-on' : 'bs-tab'} onClick={() => setTab(t.id)}>
                {t.label}
              </button>
            ))}
          </div>
        </div>
        <p className="bs-desc">{table.description}</p>

        {tab === 'data' && (
          <div className="bs-scroll">
            <table className="bs-grid">
              <thead>
                <tr>
                  {columns.map((c) => (
                    <th key={c.name} scope="col" className={columnAppearsAt(table, c) === step && step > 0 ? 'is-new' : undefined}>
                      <span className="bs-col-name">
                        {c.pk && <span title="Clé primaire">🔑 </span>}
                        {c.name}
                      </span>
                      <span className="bs-col-type">{c.type}</span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {tableRows.length === 0 && (
                  <tr>
                    <td colSpan={columns.length} className="bs-empty">
                      Aucune ligne pour l'instant.
                    </td>
                  </tr>
                )}
                {tableRows.map((r, i) => (
                  <tr key={String(r.cells.id) + i} className={r.demo && r.touched === step && step > 0 ? 'is-touched' : r.demo ? 'is-demo' : undefined}>
                    {columns.map((c) => {
                      const v = r.cells[c.name] ?? null
                      return (
                        <td key={c.name} className={v === null ? 'is-null' : undefined} title={typeof v === 'string' ? v : undefined}>
                          {renderCell(v, c.name)}
                        </td>
                      )
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="bs-foot">Lignes surlignées : créées ou modifiées à cette étape. Seul le dossier de la démo est détaillé, les autres clients sont du décor.</p>
          </div>
        )}

        {tab === 'sql' && (
          <pre className="bs-sql">
            <code>{toSql(table, step)}</code>
          </pre>
        )}

        {tab === 'rls' && (
          <div className="bs-rls">
            <p>Chaque table est protégée au niveau de la base : même si une page se trompe, un client ne peut lire que ses propres lignes.</p>
            <ul>
              {table.rls.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
          </div>
        )}
      </section>
    </div>
  )
}
