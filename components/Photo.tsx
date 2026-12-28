import type { CSSProperties } from 'react'
import { media } from '@/lib/asset'
import { PHOTOS, type FlameAt } from '@/lib/photos'

export const Flame = ({ at, i = 0 }: { at: FlameAt; i?: number }) => (
  <span
    className="flame"
    aria-hidden="true"
    style={{ left: `${at.x}%`, top: `${at.y}%`, height: `${at.h}%`, '--flame': `url(${media('flame.webp')})`, '--d': `${-0.37 * (i + 1)}s` } as CSSProperties}
  />
)

interface Props {
  id: string
  alt: string
  lit?: boolean
  sizes?: string
  eager?: boolean
  className?: string
}

/** A photograph with two exposures: daylight, and lit by its own flame. */
export function Photo({ id, alt, lit = false, sizes = '100vw', eager, className = '' }: Props) {
  const m = PHOTOS[id]
  const set = (k: string) => `${media(`${id}-${k}-s.webp`)} 720w, ${media(`${id}-${k}.webp`)} ${m.w}w`
  const load = eager ? 'eager' : 'lazy'
  return (
    <span className={`photo ${className}`} data-lit={lit && m.flames.length > 0} style={{ aspectRatio: `${m.w} / ${m.h}` }}>
      <img src={media(`${id}-day.webp`)} srcSet={set('day')} sizes={sizes} width={m.w} height={m.h} alt={alt} loading={load} decoding="async" draggable={false} />
      {m.flames.length > 0 && (
        <span className="photo-lit" aria-hidden="true">
          <img src={media(`${id}-lit.webp`)} srcSet={set('lit')} sizes={sizes} width={m.w} height={m.h} alt="" loading={load} decoding="async" draggable={false} />
          {m.flames.map((f, i) => (
            <Flame key={i} at={f} i={i} />
          ))}
        </span>
      )}
    </span>
  )
}

/** Fills its container like object-fit: cover, while keeping flames pinned to their wicks. */
export const cover = (id: string, fx: number, fy: number): CSSProperties =>
  ({ '--ar': PHOTOS[id].w / PHOTOS[id].h, '--fx': fx, '--fy': fy }) as CSSProperties
