'use client'
import { useRef, useState } from 'react'
import { MAKING } from '@/lib/content'
import { smooth, useTrack } from '@/lib/motion'
import { Lines } from './Lines'
import { Photo, cover } from './Photo'

const N = MAKING.length

/** One camera, one pot, one day. Scrolling lets the afternoon pass. */
export function Making() {
  const track = useRef<HTMLDivElement>(null)
  const shots = useRef<(HTMLDivElement | null)[]>([])
  const [on, setOn] = useState(0)
  const [night, setNight] = useState(false)
  useTrack(track, (p) => {
    const x = p * (N + 0.6)
    shots.current.forEach((s, i) => {
      if (!s) return
      s.style.opacity = i === 0 ? '1' : smooth(i - 0.22, i + 0.22, x).toFixed(3)
      s.style.visibility = (i > 0 && x < i - 0.25) || (i < N - 1 && x > i + 1.3) ? 'hidden' : 'visible'
    })
    track.current!.style.setProperty('--p', p.toFixed(4))
    setOn(Math.min(N - 1, Math.floor(x)))
    setNight(x > N - 0.7)
  })
  return (
    <section className="making" id="making">
      <header>
        <Lines lines={['From our hands,', <em key="e">to your quiet moments.</em>]} />
        <p>One pot, one table, one day. Scroll slowly and watch the light move while it is made.</p>
      </header>
      <div className="making-track" ref={track}>
        <div className="stage">
          {MAKING.map((s, i) => (
            <div className="making-shot" key={s.photo} ref={(el) => { shots.current[i] = el }} style={{ zIndex: i, opacity: i ? 0 : 1 }}>
              <div className="cover" style={cover(s.photo, 0.5, 0.62)}>
                <Photo id={s.photo} alt={`${s.title}. ${s.text}`} lit={i === N - 1 && night} sizes="(max-aspect-ratio: 1/1) 160vh, 100vw" />
              </div>
            </div>
          ))}
          <div className="making-text" data-night={night}>
            <ol>
              {MAKING.map((s, i) => (
                <li key={s.photo} data-on={on === i} aria-hidden={on !== i}>
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                </li>
              ))}
            </ol>
            <div className="sundial" aria-hidden="true">
              <i />
              <span>Morning</span>
              <span>Evening</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
