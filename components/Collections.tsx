'use client'
import { Fragment, useRef, useState, type CSSProperties } from 'react'
import { COLLECTIONS } from '@/lib/content'
import { clamp, smooth, useTrack } from '@/lib/motion'
import { useLight } from './Light'
import { Photo, cover } from './Photo'
import { filterTo } from './Pieces'

// Where the picture is held on wide screens, and the slow pan it makes on tall ones.
const FRAME = [
  { fx: 0.5, fy: 0.62, from: 0.62, to: 0.2 },
  { fx: 0.5, fy: 0.7, from: 0.2, to: 0.78 },
  { fx: 0.5, fy: 0.35, from: 0.15, to: 0.7 },
  { fx: 0.5, fy: 0.72, from: 0.1, to: 0.62 },
]
const N = COLLECTIONS.length

export function Collections() {
  const track = useRef<HTMLElement>(null)
  const worlds = useRef<(HTMLDivElement | null)[]>([])
  const { lit } = useLight()
  const [on, setOn] = useState(0)

  useTrack(track, (p) => {
    const x = p * N
    worlds.current.forEach((w, i) => {
      if (!w) return
      // Each world opens over the last one like a page being turned.
      const open = i === 0 ? 1 : smooth(i - 0.3, i + 0.12, x)
      const life = clamp((x - i + 0.3) / 1.3)
      w.style.setProperty('--open', open.toFixed(4))
      w.style.setProperty('--life', life.toFixed(4))
      w.style.setProperty('--fx-tall', (FRAME[i].from + (FRAME[i].to - FRAME[i].from) * life).toFixed(4))
      w.style.setProperty('--name', smooth(i - 0.12, i + 0.3, i === 0 ? x + 0.3 : x).toFixed(4))
      w.style.visibility = open <= 0 || (i < N - 1 && x > i + 1.13) ? 'hidden' : 'visible'
    })
    setOn(Math.min(N - 1, Math.max(0, Math.floor(x + 0.1))))
  })

  const jump = (i: number) => {
    const el = track.current!
    const top = el.getBoundingClientRect().top + window.scrollY
    window.scrollTo({ top: top + ((i + 0.35) / N) * (el.offsetHeight - window.innerHeight), behavior: 'smooth' })
  }

  return (
    <section className="collections" id="collections" ref={track} aria-label="The four collections">
      <div className="stage">
        {COLLECTIONS.map((c, i) => (
          <div key={c.id} className={`world world-${c.id}`} ref={(el) => { worlds.current[i] = el }} style={{ '--open': i ? 0 : 1, zIndex: i + 1 } as CSSProperties} inert={on !== i}>
            <div className="world-photo">
              <div className="cover" style={cover(c.photo, FRAME[i].fx, FRAME[i].fy)}>
                <Photo id={c.photo} alt={`${c.name}: ${c.mood}`} lit={lit} sizes="(max-aspect-ratio: 1/1) 200vh, 100vw" />
              </div>
            </div>
            <div className="world-type">
              <h2 className="deco" aria-label={c.name}>
                {[...c.name].map((ch, k) => (
                  <Fragment key={k}>
                    {c.id === 'aurorow' && k === 4 && <br />}
                    <span aria-hidden="true" style={{ '--k': k } as CSSProperties}>
                      {ch}
                    </span>
                  </Fragment>
                ))}
              </h2>
              {c.id === 'indiore' && (
                <span className="deco mirror" aria-hidden="true">
                  {c.name}
                </span>
              )}
              <div className="world-note">
                <p className="mood">{c.mood}</p>
                <p>{c.description}</p>
                <a className="link" href="#pieces" onClick={() => filterTo(c.id)}>
                  See {c.name} pieces
                </a>
              </div>
            </div>
          </div>
        ))}
        <ol className="world-index" data-on={on} aria-label="Choose a collection">
          {COLLECTIONS.map((c, i) => (
            <li key={c.id}>
              <button onClick={() => jump(i)} aria-current={on === i}>
                {c.name}
              </button>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
