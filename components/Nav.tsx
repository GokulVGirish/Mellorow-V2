'use client'
import { useEffect, useRef, useState } from 'react'
import { BRAND } from '@/lib/content'
import { onTick } from '@/lib/motion'
import { waGeneral } from '@/lib/whatsapp'
import { Mark, Wordmark } from './Brand'
import { useLight } from './Light'

const LINKS = [
  ['Collections', '#collections'],
  ['Pieces', '#pieces'],
  ['The making', '#making'],
  ['Gifts', '#gifts'],
  ['Our story', '#story'],
] as const

export function Nav() {
  const { lit, toggle } = useLight()
  const [open, setOpen] = useState(false)
  const bar = useRef<HTMLElement>(null)
  const dlg = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    let y = window.scrollY
    const f = () => {
      const n = window.scrollY
      if (!bar.current) return
      if (Math.abs(n - y) > 6) {
        bar.current.dataset.hide = String(n > y && n > window.innerHeight * 0.6)
        y = n
      }
    }
    window.addEventListener('scroll', f, { passive: true })
    return () => window.removeEventListener('scroll', f)
  }, [])

  useEffect(() => {
    const d = dlg.current
    if (!d) return
    if (open && !d.open) d.showModal()
    if (!open && d.open) d.close()
  }, [open])

  return (
    <>
      <header className="nav" ref={bar}>
        <a href="#top" className="nav-brand" aria-label="Mellorow, back to top">
          <Mark />
          <Wordmark />
        </a>
        <nav aria-label="Main">
          {LINKS.map(([l, h]) => (
            <a key={h} href={h}>
              {l}
            </a>
          ))}
        </nav>
        <div className="nav-end">
          <button className="wick" aria-pressed={lit} onClick={toggle} aria-label={lit ? 'Put the candle out' : 'Light the candle'}>
            <i />
          </button>
          <a className="nav-enquire" href={waGeneral()} target="_blank" rel="noopener noreferrer">
            Enquire
          </a>
          <button className="nav-menu" onClick={() => setOpen(true)} aria-haspopup="dialog">
            Menu
          </button>
        </div>
      </header>
      <dialog ref={dlg} className="menu" onClose={() => setOpen(false)} aria-label="Menu">
        <div className="menu-top">
          <Wordmark />
          <button onClick={() => setOpen(false)}>Close</button>
        </div>
        <ul>
          {LINKS.map(([l, h], i) => (
            <li key={h} style={{ animationDelay: `${80 + i * 60}ms` }}>
              <a href={h} onClick={() => setOpen(false)}>
                {l}
              </a>
            </li>
          ))}
        </ul>
        <div className="menu-end">
          <button onClick={toggle}>{lit ? 'Put the candle out' : 'Light the candle'}</button>
          <a href={waGeneral()} target="_blank" rel="noopener noreferrer">
            WhatsApp us
          </a>
          <a href={`https://instagram.com/${BRAND.instagram}`} target="_blank" rel="noopener noreferrer" className="deco">
            @{BRAND.instagram}
          </a>
        </div>
      </dialog>
    </>
  )
}

/** The scroll indicator: a taper that burns down as you read. */
export function Taper() {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    let cur = 1
    return onTick((_, dt) => {
      const d = document.documentElement
      const p = 1 - window.scrollY / Math.max(1, d.scrollHeight - window.innerHeight)
      const n = cur + (p - cur) * (1 - Math.exp(-dt / 160))
      if (Math.abs(n - cur) < 0.0002) return
      cur = n
      ref.current?.style.setProperty('--left', cur.toFixed(4))
    })
  }, [])
  return (
    <div className="taper" ref={ref} aria-hidden="true">
      <i className="taper-flame" />
      <i className="taper-wax" />
      <i className="taper-foot" />
    </div>
  )
}
