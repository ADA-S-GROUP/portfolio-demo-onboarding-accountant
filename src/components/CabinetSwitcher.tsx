import { useEffect, useRef, useState } from 'react'
import { CABINETS, getCabinet, logoUrl } from '../cabinets'
import { useDemo } from '../demo/context'

/** Sélecteur de cabinet du présentateur : change d'habillage comme on change de workspace. */
export function CabinetSwitcher() {
  const { state, dispatch } = useDemo()
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const current = getCabinet(state.cabinetId)

  useEffect(() => {
    if (!open) return
    function onPointer(e: PointerEvent) {
      if (root.current && !root.current.contains(e.target as Node)) setOpen(false)
    }
    function onKey(e: KeyboardEvent) {
      if (e.key !== 'Escape') return
      e.stopPropagation()
      setOpen(false)
      trigger.current?.focus()
    }
    document.addEventListener('pointerdown', onPointer)
    document.addEventListener('keydown', onKey, true)
    return () => {
      document.removeEventListener('pointerdown', onPointer)
      document.removeEventListener('keydown', onKey, true)
    }
  }, [open])

  function choose(id: string) {
    dispatch({ type: 'cabinet', id })
    setOpen(false)
    trigger.current?.focus()
  }

  return (
    <div className="ws" ref={root}>
      <button ref={trigger} type="button" className="ws-trigger" aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen(!open)}>
        <span className="ws-swatch" style={{ background: current.theme.brand }} aria-hidden="true" />
        <span className="ws-name">{current.nom}</span>
        <span aria-hidden="true">▾</span>
      </button>
      {open && (
        <div className="ws-menu" role="menu" aria-label="Changer de cabinet">
          {CABINETS.map((c) => (
            <button key={c.id} type="button" role="menuitemradio" aria-checked={c.id === current.id} className="ws-item" onClick={() => choose(c.id)}>
              <span className="ws-swatch" style={{ background: c.theme.brand }} aria-hidden="true" />
              <span className="ws-item-text">
                <span className="ws-item-name">{c.nom}</span>
                <span className="ws-item-desc">{c.description}</span>
              </span>
              {logoUrl(c) && <img className="ws-item-logo" src={logoUrl(c) ?? ''} alt="" />}
              {c.id === current.id && <span aria-hidden="true">✓</span>}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
