'use client'
import { useRef, useState } from 'react'
import { MOMENTS, PIECES, collectionById, pieceById, rupees, type Moment } from '@/lib/content'
import { waPiece } from '@/lib/whatsapp'
import { useLight } from './Light'
import { Lines } from './Lines'
import { Photo, cover } from './Photo'
import { openPiece } from './Pieces'

export function Moments() {
  const { lit } = useLight()
  const [near, setNear] = useState(0)
  const [seen, setSeen] = useState<number[]>([0])
  const [pick, setPick] = useState<Moment | null>(null)
  const answer = useRef<HTMLDivElement>(null)
  const list = useRef<HTMLUListElement>(null)
  const pot = PIECES[0]

  const look = (i: number) => {
    setNear(i)
    setSeen((s) => (s.includes(i) ? s : [...s, i]))
  }
  const choose = (m: Moment, i: number) => {
    look(i)
    setPick(m)
    requestAnimationFrame(() => answer.current?.focus({ preventScroll: true }))
  }
  const back = () => {
    const i = pick ? MOMENTS.indexOf(pick) : 0
    setPick(null)
    requestAnimationFrame(() => list.current?.querySelectorAll('button')[i]?.focus({ preventScroll: true }))
  }
  const concept = pick?.concept ? pieceById(pick.concept) : undefined

  return (
    <section className="moments" id="moments" data-pick={!!pick}>
      <div className="moments-photos">
        {MOMENTS.map((m, i) =>
          seen.includes(i) ? (
            <div key={m.id} className="moments-photo" data-on={near === i} aria-hidden={near !== i}>
              <div className="cover" style={cover(m.photo, 0.5, 0.55)}>
                <Photo id={m.photo} alt="" lit={m.lit || lit} sizes="(max-width: 800px) 180vw, 100vw" />
              </div>
            </div>
          ) : null,
        )}
      </div>
      <div className="moments-ask" inert={!!pick}>
        <Lines lines={['What does this', <em key="e">moment need?</em>]} />
        <ul ref={list}>
          {MOMENTS.map((m, i) => (
            <li key={m.id}>
              <button data-near={near === i} onPointerEnter={(e) => e.pointerType === 'mouse' && look(i)} onFocus={() => look(i)} onClick={() => choose(m, i)}>
                {m.label}
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div className="moments-answer" ref={answer} tabIndex={-1} inert={!pick} aria-live="polite">
        {pick && (
          <div key={pick.id}>
            <p className="asked">{pick.label}</p>
            <h3>{pick.title}</h3>
            <p className="note">{pick.note}</p>
            <div className="rx">
              <div>
                <p className="rx-name">Clay Pot Candle</p>
                <p>
                  in {pick.clay.toLowerCase()}, {rupees(pot.price!)}
                </p>
              </div>
              <div>
                <a className="btn" href={waPiece('Clay Pot Candle', pick.clay)} target="_blank" rel="noopener noreferrer">
                  Ask for this one
                </a>
                <button className="link" onClick={() => openPiece(pot.id)}>
                  Look closer
                </button>
              </div>
            </div>
            <p className="also">
              Its world is <span className="deco">{collectionById(pick.collection).name}</span>
              {concept && (
                <>
                  . In our sketchbook:{' '}
                  <button className="link" onClick={() => openPiece(concept.id)}>
                    {concept.name}
                  </button>
                </>
              )}
              {pick.studio && (
                <>
                  .{' '}
                  <a className="link" href="#gifts">
                    Make it a gift
                  </a>
                </>
              )}
            </p>
            <button className="btn-quiet" onClick={back}>
              Another moment
            </button>
          </div>
        )}
      </div>
    </section>
  )
}
