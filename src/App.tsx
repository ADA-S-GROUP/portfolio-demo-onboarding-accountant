import { useEffect, useReducer } from 'react'
import { NotesDrawer } from './components/NotesDrawer'
import { PresenterBar } from './components/PresenterBar'
import { getCabinet, themeStyle } from './cabinets'
import { DemoContext } from './demo/context'
import { initialState, reducer } from './demo/state'
import type { ViewId } from './demo/types'
import { BackstageView } from './views/BackstageView'
import { ClientView } from './views/ClientView'
import { TeamView } from './views/TeamView'

const VIEW_KEYS: Record<string, ViewId> = { '1': 'client', '2': 'team', '3': 'backstage' }

function isTyping(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false
  return target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)
}

export default function App() {
  const [state, dispatch] = useReducer(reducer, undefined, () => initialState())

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.ctrlKey || e.metaKey || e.altKey || isTyping(e.target)) return
      if (e.key === 'ArrowRight') dispatch({ type: 'next' })
      else if (e.key === 'ArrowLeft') dispatch({ type: 'prev' })
      else if (e.key in VIEW_KEYS) dispatch({ type: 'view', view: VIEW_KEYS[e.key] })
      else if (e.key.toLowerCase() === 'n') dispatch({ type: 'toggleNotes' })
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const cabinet = getCabinet(state.cabinetId)
  useEffect(() => {
    document.title = `Démo — onboarding client · ${cabinet.nom}`
  }, [cabinet.nom])

  return (
    <DemoContext.Provider value={{ state, dispatch }}>
      <div className={`app view-${state.view}${state.notesOpen ? ' notes-open' : ''}`} style={themeStyle(cabinet)}>
        <PresenterBar />
        <main className="stage">
          {state.view === 'client' && <ClientView />}
          {state.view === 'team' && <TeamView />}
          {state.view === 'backstage' && <BackstageView />}
        </main>
        <NotesDrawer />
      </div>
    </DemoContext.Provider>
  )
}
