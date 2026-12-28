'use client'
import { useEffect, useRef } from 'react'
import { Collections } from './Collections'
import { Footer } from './Footer'
import { Gifts } from './Gifts'
import { Hero } from './Hero'
import { LightProvider } from './Light'
import { Making } from './Making'
import { Meaning } from './Meaning'
import { Moments } from './Moments'
import { Nav, Taper } from './Nav'
import { Pieces } from './Pieces'
import { Story } from './Story'

/** After dark, the pointer carries a little warmth with it. Mouse only. */
function Halo() {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return
    const f = (e: PointerEvent) => {
      if (ref.current) ref.current.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`
    }
    window.addEventListener('pointermove', f, { passive: true })
    return () => window.removeEventListener('pointermove', f)
  }, [])
  return <div className="halo" ref={ref} aria-hidden="true" />
}

export function Site() {
  return (
    <LightProvider>
      <a className="skip" href="#collections">
        Skip to the collections
      </a>
      <Nav />
      <Taper />
      <main>
        <Hero />
        <Meaning />
        <Collections />
        <Pieces />
        <Moments />
        <Making />
        <Gifts />
        <Story />
      </main>
      <Footer />
      <Halo />
    </LightProvider>
  )
}
