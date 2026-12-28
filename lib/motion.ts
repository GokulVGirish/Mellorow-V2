'use client'
import { useEffect, useRef, useState, type RefObject } from 'react'

export const prefersStill = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
export const smooth = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a))
  return t * t * (3 - 2 * t)
}

type Tick = (t: number, dt: number) => void
const ticks = new Set<Tick>()
let raf = 0
let last = 0
const loop = (t: number) => {
  const dt = Math.min(64, t - last)
  last = t
  ticks.forEach((f) => f(t, dt))
  raf = ticks.size ? requestAnimationFrame(loop) : 0
}
/** One shared animation frame loop for the whole page. */
export const onTick = (f: Tick) => {
  ticks.add(f)
  if (!raf) {
    last = performance.now()
    raf = requestAnimationFrame(loop)
  }
  return () => {
    ticks.delete(f)
  }
}

/**
 * Scroll progress through a tall track that holds a sticky stage.
 * Native scrolling is never touched; only the value is eased.
 */
export function useTrack(ref: RefObject<HTMLElement | null>, cb: (p: number) => void) {
  const fn = useRef(cb)
  fn.current = cb
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const still = prefersStill()
    let cur = -1
    let stop: (() => void) | null = null
    const tick: Tick = (_, dt) => {
      const r = el.getBoundingClientRect()
      const span = r.height - window.innerHeight
      const target = clamp(-r.top / Math.max(1, span))
      const next = cur < 0 || still ? target : cur + (target - cur) * (1 - Math.exp(-dt / 110))
      const val = Math.abs(next - target) < 0.0004 ? target : next
      if (val !== cur) {
        cur = val
        fn.current(cur)
      }
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && !stop) stop = onTick(tick)
        else if (!e.isIntersecting && stop) {
          stop()
          stop = null
          tick(0, 1e4)
        }
      },
      { rootMargin: '20% 0px' },
    )
    io.observe(el)
    return () => {
      io.disconnect()
      stop?.()
    }
  }, [ref])
}

/** Adds data-in once an element enters the viewport. */
export function useReveal<T extends HTMLElement>(threshold = 0.25) {
  const ref = useRef<T>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          el.dataset.in = ''
          io.disconnect()
        }
      },
      { threshold, rootMargin: '0px 0px -8% 0px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [threshold])
  return ref
}

/** True on portrait screens, null until known, so only the right photograph is ever downloaded. */
export function useTall() {
  const [tall, setTall] = useState<boolean | null>(null)
  useEffect(() => {
    const q = window.matchMedia('(max-aspect-ratio: 4/5)')
    const f = () => setTall(q.matches)
    f()
    q.addEventListener('change', f)
    return () => q.removeEventListener('change', f)
  }, [])
  return tall
}
