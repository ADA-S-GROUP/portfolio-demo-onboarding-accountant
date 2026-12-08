import { useEffect, useState } from 'react'
import { CabinetSwitcher } from './CabinetSwitcher'
import { useDemo } from '../demo/context'
import { toIsoDate } from '../demo/rules'
import { LAST_STEP, STEPS } from '../demo/steps'
import type { ViewId } from '../demo/types'

const VIEWS: { id: ViewId; label: string; key: string }[] = [
  { id: 'client', label: 'Client', key: '1' },
  { id: 'team', label: 'Équipe', key: '2' },
  { id: 'backstage', label: 'Coulisses', key: '3' },
]

export function PresenterBar() {
  const { state, dispatch } = useDemo()
  const [confirmReset, setConfirmReset] = useState(false)

  useEffect(() => {
    if (!confirmReset) return
    const t = window.setTimeout(() => setConfirmReset(false), 3000)
    return () => window.clearTimeout(t)
  }, [confirmReset])

  function reset() {
    if (!confirmReset) return setConfirmReset(true)
    setConfirmReset(false)
    dispatch({ type: 'reset', today: toIsoDate(new Date()) })
  }

  return (
    <header className="presenter">
      <div className="presenter-brand">
        <span className="presenter-dot" aria-hidden="true" />
        <span>Démo · onboarding client</span>
      </div>

      <CabinetSwitcher />

      <div className="seg" role="radiogroup" aria-label="Vue affichée">
        {VIEWS.map((v) => (
          <button
            key={v.id}
            type="button"
            role="radio"
            aria-checked={state.view === v.id}
            className={state.view === v.id ? 'seg-btn is-on' : 'seg-btn'}
            onClick={() => dispatch({ type: 'view', view: v.id })}
            title={`Touche ${v.key}`}
          >
            {v.label}
          </button>
        ))}
      </div>

      <div className="steps-nav">
        <button type="button" className="icon-btn" aria-label="Étape précédente" disabled={state.step === 0} onClick={() => dispatch({ type: 'prev' })}>
          ◀
        </button>
        <div className="steps-nav-label" aria-live="polite">
          <span className="steps-nav-count">
            Étape {state.step + 1} / {STEPS.length}
          </span>
          <span className="steps-nav-title">{STEPS[state.step].title}</span>
          <span className="steps-dots">
            {STEPS.map((s, i) => (
              <button
                key={s.id}
                type="button"
                className={i === state.step ? 'dot is-current' : i < state.step ? 'dot is-done' : 'dot'}
                aria-label={`Aller à l'étape ${i + 1} : ${s.title}`}
                aria-current={i === state.step ? 'step' : undefined}
                onClick={() => dispatch({ type: 'goto', step: i })}
              />
            ))}
          </span>
        </div>
        <button type="button" className="icon-btn" aria-label="Étape suivante" disabled={state.step === LAST_STEP} onClick={() => dispatch({ type: 'next' })}>
          ▶
        </button>
      </div>

      <div className="presenter-tools">
        <button type="button" className="tool-btn" aria-pressed={state.notesOpen} onClick={() => dispatch({ type: 'toggleNotes' })} title="Touche N">
          Notes
        </button>
        <button type="button" className={confirmReset ? 'tool-btn is-warn' : 'tool-btn'} onClick={reset}>
          {confirmReset ? 'Confirmer ?' : 'Recommencer'}
        </button>
      </div>
    </header>
  )
}
