import { createContext, useContext, type Dispatch } from 'react'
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
