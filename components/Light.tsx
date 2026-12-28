'use client'
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'

interface LightState {
  lit: boolean
  toggle: () => void
  setLit: (v: boolean) => void
}
const Ctx = createContext<LightState>({ lit: false, toggle: () => {}, setLit: () => {} })
export const useLight = () => useContext(Ctx)

/** One flame for the whole site. Lighting it changes every room, not just the hero. */
export function LightProvider({ children }: { children: ReactNode }) {
  const [lit, setLit] = useState(false)
  useEffect(() => {
    document.documentElement.dataset.light = lit ? 'candle' : 'day'
  }, [lit])
  const toggle = useCallback(() => setLit((v) => !v), [])
  const value = useMemo(() => ({ lit, toggle, setLit }), [lit, toggle])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}
