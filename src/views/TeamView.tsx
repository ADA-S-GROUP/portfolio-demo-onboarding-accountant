import { useDemo } from '../demo/context'
import { deriveTeam, type ChartBar } from '../demo/derive'
import { CABINET } from '../data/seed'
import { formatDateFr } from '../demo/rules'

function GrowthChart({ bars }: { bars: ChartBar[] }) {
  const W = 480
  const H = 170
  const pad = { top: 22, bottom: 24, left: 8, right: 8 }
  const max = Math.max(...bars.map((b) => b.value), 1)
  const slot = (W - pad.left - pad.right) / bars.length
  const barW = slot * 0.62
  const innerH = H - pad.top - pad.bottom
  const summary = bars.map((b) => `${b.label} : ${b.value}`).join(', ')

  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Nouveaux clients par mois. ${summary}`} className="chart">
      {bars.map((b, i) => {
        const h = (b.value / max) * innerH
        const x = pad.left + i * slot + (slot - barW) / 2
        const y = pad.top + innerH - h
        return (
          <g key={`${b.label}-${i}`}>
            <rect x={x} y={y} width={barW} height={h} rx={3} className={b.current ? 'bar is-current' : 'bar'} />
            <text x={x + barW / 2} y={y - 6} textAnchor="middle" className="bar-value">
              {b.value}
            </text>
            <text x={x + barW / 2} y={H - 8} textAnchor="middle" className="bar-label">
              {b.label}
            </text>
          </g>
        )
      })}
    </svg>
  )
}

export function TeamView() {
  const { state } = useDemo()
  const { kpis, chart, todos, dossiers } = deriveTeam(state)

  return (
    <div className="team">
      <header className="team-head">
        <div>
          <h1>Tableau de bord</h1>
          <p className="muted">{CABINET.nom} · {formatDateFr(state.today)}</p>
        </div>
        <p className="team-user">{CABINET.expert.nom} · {CABINET.expert.role}</p>
      </header>

      <section aria-label="Indicateurs clés" className="kpis">
        {kpis.map((k) => (
          <article key={k.id} className={k.changed ? 'kpi is-changed' : 'kpi'}>
            <p className="kpi-label">{k.label}</p>
            <p className="kpi-value">{k.value}</p>
            <p className="kpi-hint">{k.hint}</p>
          </article>
        ))}
      </section>

      <div className="team-cols">
        <section className="panel" aria-labelledby="todo-title">
          <h2 id="todo-title">
            À traiter <span className="count">{todos.length}</span>
          </h2>
          <ul className="todos">
            {todos.map((t) => (
              <li key={t.id} className={`todo${t.live ? ' is-live' : ''}${t.fresh ? ' is-fresh' : ''}`}>
                <span className={t.priorite === 'haute' ? 'pill pill-high' : 'pill'}>{t.priorite === 'haute' ? 'Haute' : 'Normale'}</span>
                <div className="todo-body">
                  <p className="todo-title">
                    {t.titre}
                    {t.fresh && <span className="badge-new">Nouveau</span>}
                  </p>
                  <p className="todo-detail">{t.detail}</p>
                </div>
                <div className="todo-meta">
                  <span>{t.echeance}</span>
                  <span>{t.assigne}</span>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section className="panel" aria-labelledby="growth-title">
          <h2 id="growth-title">Nouveaux clients par mois</h2>
          <GrowthChart bars={chart} />
        </section>
      </div>

      <section className="panel" aria-labelledby="dossiers-title">
        <h2 id="dossiers-title">Dossiers en cours d'onboarding</h2>
        <table className="dossiers">
          <thead>
            <tr>
              <th scope="col">Client</th>
              <th scope="col">Étape</th>
              <th scope="col">Responsable</th>
              <th scope="col">Ancienneté</th>
              <th scope="col">Avancement</th>
            </tr>
          </thead>
          <tbody>
            {dossiers.map((d) => (
              <tr key={d.id} className={d.live ? 'is-live' : undefined}>
                <th scope="row">{d.client}</th>
                <td>{d.etape}</td>
                <td>{d.responsable}</td>
                <td>{d.jours} j</td>
                <td>
                  <div className="progress" role="progressbar" aria-valuenow={d.avancement} aria-valuemin={0} aria-valuemax={100} aria-label={`Avancement ${d.client}`}>
                    <span style={{ width: `${d.avancement}%` }} />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  )
}
