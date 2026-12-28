'use client'
import type { CSSProperties } from 'react'
import { useTall } from '@/lib/motion'
import { PHOTOS } from '@/lib/photos'
import { useLight } from './Light'
import { Scene } from './Scene'

function LightButton({ id }: { id: string }) {
  const { lit, toggle } = useLight()
  const f = PHOTOS[id].flames[0]
  return (
    <button className="strike" aria-pressed={lit} onClick={toggle} style={{ left: `${f.x}%`, top: `${f.y}%` } as CSSProperties}>
      <span className="strike-ring" />
      <span className="strike-label">{lit ? 'Put it out' : 'Light the candle'}</span>
    </button>
  )
}

export function Hero() {
  const { lit } = useLight()
  // Two different photographs, not one crop: a landscape set and a portrait set.
  const tall = useTall()
  const id = tall ? 'heroP' : 'hero'
  return (
    <section className="hero" id="top" data-lit={lit}>
      {tall !== null && (
        <Scene key={id} id={id} mode="leaves" exposure={0.82} fx={tall ? 0.55 : 0.6} fy={1} eager alt="The Mellorow Clay Pot Candle on travertine beside folded linen, in leaf-shadowed sunlight">
          <LightButton id={id} />
        </Scene>
      )}
      <div className="hero-type">
        <h1 aria-label="The day can wait.">
          <span className="hero-day" aria-hidden={lit}>
            <span>The day</span>
            <span>
              <em>can wait.</em>
            </span>
          </span>
          <span className="hero-eve" aria-hidden={!lit}>
            <span>Stay</span>
            <span>
              <em>a while.</em>
            </span>
          </span>
        </h1>
      </div>
      <div className="hero-foot">
        <p>Hand-poured candles and handmade craft, made slowly, in small batches.</p>
        <a className="link" href="#collections">
          Enter the four collections
        </a>
      </div>
    </section>
  )
}
