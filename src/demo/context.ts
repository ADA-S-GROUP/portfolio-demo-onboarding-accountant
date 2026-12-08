import { createContext, useContext, type Dispatch } from 'react'
import { getCabinet, type Cabinet } from '../cabinets'
import type { Action, DemoState } from './types'

interface DemoContextValue {
  state: DemoState
  dispatch: Dispatch<Action>
}

export const DemoContext = createContext<DemoContextValue | null>(null)

export function useDemo(): DemoContextValue {
  const ctx = useContext(DemoContext)
  if (!ctx) throw new Error('useDemo doit être utilisé sous <DemoContext.Provider>')
  return ctx
}

export function useCabinet(): Cabinet {
  return getCabinet(useDemo().state.cabinetId)
}
