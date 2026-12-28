'use client'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { media } from '@/lib/asset'
import { onTick, prefersStill } from '@/lib/motion'
import { PHOTOS } from '@/lib/photos'
import { Relight } from '@/lib/relight'
import { useLight } from './Light'
import { Flame, cover } from './Photo'

interface Props {
  id: string
  alt: string
  mode: 'leaves' | 'water'
  exposure: number
  fx: number
  fy: number
  eager?: boolean
  children?: ReactNode
}

/** A full-bleed photograph that is relit live. Falls back to two still exposures without WebGL. */
export function Scene({ id, alt, mode, exposure, fx, fy, eager, children }: Props) {
  const { lit } = useLight()
  const litRef = useRef(lit)
  litRef.current = lit
  const box = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const [live, setLive] = useState(false)
  const m = PHOTOS[id]

  useEffect(() => {
    const el = box.current
    const cv = canvas.current
    if (!el || !cv) return
    const still = prefersStill()
    let r: Relight | null = null
    let stop: (() => void) | null = null
    let gone = false
    let near = false
    const size = () => {
      const w = Math.min(m.w, Math.round(el.offsetWidth * Math.min(devicePixelRatio || 1, 1.75)))
      r?.resize(w, Math.round((w * m.h) / m.w))
    }
    const start = () => {
      if (!r || stop || !near) return
      stop = onTick((t, dt) => {
        r!.draw(t, dt, litRef.current, still)
        el.style.setProperty('--lean', `${(r!.lean * 16).toFixed(2)}deg`)
      })
    }
    const io = new IntersectionObserver(([e]) => {
      near = e.isIntersecting
      if (near) {
        if (!r) void boot()
        start()
      } else {
        stop?.()
        stop = null
      }
    }, { rootMargin: eager ? '0px' : '60% 0px' })
    let booting = false
    const boot = async () => {
      if (booting) return
      booting = true
      try {
        r = await Relight.create(cv, {
          sun: media(`${id}-sun.webp`), sky: media(`${id}-sky.webp`), candleA: media(`${id}-ca.webp`), candleB: media(`${id}-cb.webp`),
          aux: media(mode === 'water' ? `${id}-mask.webp` : `${id}-uv.webp`), gobo: mode === 'leaves' ? media('leaves.webp') : undefined,
          scale: m.scale as [number, number, number, number], gobo4: m.gobo4 as [number, number, number, number] | undefined, mode, aspect: m.w / m.h,
        }, exposure)
      } catch {
        r = null
      }
      if (!r || gone) return r?.dispose()
      size()
      start()
      setLive(true)
    }
    io.observe(el)
    const ro = new ResizeObserver(size)
    ro.observe(el)
    const host = el.parentElement!
    let lastRipple = 0
    const move = (e: PointerEvent) => {
      if (!r) return
      const b = el.getBoundingClientRect()
      const x = (e.clientX - b.left) / b.width
      const y = (e.clientY - b.top) / b.height
      r.pointer(x * 2 - 1, y * 2 - 1)
      if (mode === 'water' && y > 0.55 && e.timeStamp - lastRipple > 260) {
        lastRipple = e.timeStamp
        r.ripple(x, y)
      }
    }
    host.addEventListener('pointermove', move, { passive: true })
    host.addEventListener('pointerdown', move, { passive: true })
    return () => {
      gone = true
      io.disconnect()
      ro.disconnect()
      stop?.()
      host.removeEventListener('pointermove', move)
      host.removeEventListener('pointerdown', move)
      setLive(false)
    }
    // The scene never changes identity once mounted.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div className="cover scene" ref={box} style={cover(id, fx, fy)} data-live={live} data-lit={lit}>
      <img className="scene-still" src={media(`${id}-day.webp`)} alt={alt} width={m.w} height={m.h} fetchPriority={eager ? 'high' : 'auto'} loading={eager ? 'eager' : 'lazy'} decoding="async" />
      <img className="scene-still scene-still-lit" src={media(`${id}-lit.webp`)} alt="" width={m.w} height={m.h} loading="lazy" decoding="async" />
      <canvas ref={canvas} aria-hidden="true" />
      <span className="scene-flames" aria-hidden="true">
        {m.flames.map((f, i) => (
          <Flame key={i} at={f} i={i} />
        ))}
      </span>
      {children}
    </div>
  )
}
