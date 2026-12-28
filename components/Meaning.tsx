'use client'
import { useRef } from 'react'
import { smooth, useTall, useTrack } from '@/lib/motion'
import { Scene } from './Scene'

/** “mellow” and “row” drift together on still water until they become the name. */
export function Meaning() {
  const track = useRef<HTMLElement>(null)
  const tall = useTall()
  useTrack(track, (p) => {
    const s = track.current!.style
    s.setProperty('--join', smooth(0.08, 0.52, p).toFixed(4))
    s.setProperty('--def', smooth(0.5, 0.72, p).toFixed(4))
  })
  return (
    <section className="meaning" ref={track} aria-labelledby="meaning-h">
      <div className="stage">
        {tall !== null && <Scene key={String(tall)} id={tall ? 'w1P' : 'w1'} mode="water" exposure={1.15} fx={tall ? 0.5 : 0.6} fy={0.62} alt="A small wooden rowing boat carrying one candle over completely still water" />}
        <div className="meaning-type">
          <h2 id="meaning-h" className="sr">
            Mellorow: mellow and row
          </h2>
          <p className="join" aria-hidden="true">
            <span className="join-a">Mello</span>
            <span className="join-w">w</span>
            <span className="join-gap">+</span>
            <span className="join-b">row</span>
          </p>
          <div className="meaning-def">
            <p className="say">/ˈmelərəʊ/ noun</p>
            <p>
              From “mellow” + “row”, like quietly rowing through still waters. A state of gentle living; moving through life slowly, with warmth, softness, and ease.
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
