import { useDemo } from '../demo/context'
import { STEPS } from '../demo/steps'

export function NotesDrawer() {
  const { state, dispatch } = useDemo()
  if (!state.notesOpen) return null
  const step = STEPS[state.step]

  return (
    <aside className="notes" aria-label="Notes du présentateur">
      <div className="notes-head">
        <strong>
          Étape {state.step + 1} — {step.title}
        </strong>
        <span className="notes-keys">← → étapes · 1 2 3 vues · N notes</span>
        <button type="button" className="tool-btn" onClick={() => dispatch({ type: 'toggleNotes' })}>
          Fermer
        </button>
      </div>
      <div className="notes-cols">
        <section>
          <h2>À dire</h2>
          <ul>
            {step.notes.map((n) => (
              <li key={n}>{n}</li>
            ))}
          </ul>
        </section>
        <section>
          <h2>Se déclenche en coulisses</h2>
          <ul>
            {step.automations.map((a) => (
              <li key={a}>{a}</li>
            ))}
          </ul>
        </section>
      </div>
    </aside>
  )
}
