'use client'
import { useRef, type CSSProperties } from 'react'
import { media } from '@/lib/asset'
import { STORY } from '@/lib/content'
import { useTrack } from '@/lib/motion'
import { Lines } from './Lines'

export function Story() {
  const ref = useRef<HTMLElement>(null)
  useTrack(ref, (p) => ref.current!.style.setProperty('--p', p.toFixed(4)))
  return (
    <section className="story" id="story" ref={ref} style={{ '--leaves': `url(${media('leaves.webp')})` } as CSSProperties}>
      <div className="story-sun" aria-hidden="true" />
      <Lines lines={[<em key="e">Where it begins…</em>]} />
      <div className="story-text">
        {STORY.map((t, i) => (
          <p key={i}>{t}</p>
        ))}
      </div>
    </section>
  )
}
