'use client'
import { useEffect, useRef, useState } from 'react'
import { media } from '@/lib/asset'
import { OCCASIONS, PAPERS, PIECES, RIBBONS } from '@/lib/content'
import { createGiftbox, toLinear, type Rgb } from '@/lib/giftbox'
import { onTick, prefersStill } from '@/lib/motion'
import { PHOTOS } from '@/lib/photos'
import { waGift } from '@/lib/whatsapp'
import { Lines } from './Lines'

const CLAYS = PIECES[0].variants!

function Swatches({ legend, name, items, value, onPick }: { legend: string; name: string; items: { name: string; hex: string }[]; value: string; onPick: (n: string) => void }) {
  return (
    <fieldset className="swatches">
      <legend>
        {legend} <span>{value}</span>
      </legend>
      {items.map((s) => (
        <label key={s.name} title={s.name}>
          <input type="radio" name={name} checked={value === s.name} onChange={() => onPick(s.name)} aria-label={s.name} />
          <i style={{ background: s.hex }} />
        </label>
      ))}
    </fieldset>
  )
}

export function Gifts() {
  const [o, setO] = useState({ occasion: 'Birthday' as string, clay: CLAYS[0].name, quantity: 1, paper: PAPERS[1].name, ribbon: RIBBONS[0].name, message: '', from: '' })
  const set = <K extends keyof typeof o>(k: K, v: (typeof o)[K]) => setO((s) => ({ ...s, [k]: v }))
  const cv = useRef<HTMLCanvasElement>(null)
  const paint = useRef<((a: Rgb, b: Rgb, c: Rgb) => void) | null>(null)
  const now = useRef<[Rgb, Rgb, Rgb] | null>(null)
  const [live, setLive] = useState(false)
  const m = PHOTOS.gift
  const goal: [Rgb, Rgb, Rgb] = [
    toLinear(PAPERS.find((p) => p.name === o.paper)!.hex),
    toLinear(RIBBONS.find((p) => p.name === o.ribbon)!.hex),
    toLinear(CLAYS.find((p) => p.name === o.clay)!.swatch),
  ]
  const goalRef = useRef(goal)
  goalRef.current = goal

  useEffect(() => {
    const el = cv.current
    if (!el) return
    let off = false
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        io.disconnect()
        createGiftbox(el, media('gift-light.webp'), media('gift-mask.webp'), m.scale![0], m.w, m.h)
          .then((p) => {
            if (!p || off) return
            paint.current = p
            now.current = goalRef.current.map((c) => [...c]) as [Rgb, Rgb, Rgb]
            p(...now.current)
            setLive(true)
          })
          .catch(() => {})
      },
      { rootMargin: '60% 0px' },
    )
    io.observe(el)
    return () => {
      off = true
      io.disconnect()
    }
  }, [m])

  // Colours change the way paper is laid over paper: slowly.
  useEffect(() => {
    if (!paint.current || !now.current) return
    const still = prefersStill()
    let left = 1500
    const stop = onTick((_, dt) => {
      left -= dt
      const k = still || left <= 0 ? 1 : 1 - Math.exp(-dt / 220)
      now.current!.forEach((c, i) => c.forEach((v, j) => (c[j] = v + (goalRef.current[i][j] - v) * k)))
      paint.current!(...now.current!)
      if (k === 1) stop()
    })
    return stop
  }, [o.paper, o.ribbon, o.clay])

  return (
    <section className="gifts" id="gifts">
      <header>
        <Lines lines={['Something made', <em key="e">just for you.</em>]} />
        <p>Compose a gift on the table below. We will confirm papers, ribbons, price and timing with you on WhatsApp before anything is made.</p>
      </header>
      <div className="gift-desk">
        <div className="gift-table" data-live={live}>
          <img src={media('gift-day.webp')} width={m.w} height={m.h} loading="lazy" alt="A wrapped gift box with a satin bow, a clay pot candle and a card, seen from above" />
          <canvas ref={cv} aria-hidden="true" />
          <div className="gift-card" aria-hidden="true">
            <p data-empty={!o.message}>{o.message || 'Your words, in our hand.'}</p>
            {o.from && <p className="gift-from">{o.from}</p>}
          </div>
        </div>
        <form className="gift-form" onSubmit={(e) => e.preventDefault()}>
          <fieldset className="occasions">
            <legend>The occasion</legend>
            {OCCASIONS.map((x) => (
              <label key={x}>
                <input type="radio" name="occasion" checked={o.occasion === x} onChange={() => set('occasion', x)} />
                <span>{x}</span>
              </label>
            ))}
          </fieldset>
          <div className="gift-row">
            <Swatches legend="Clay" name="gclay" items={CLAYS.map((c) => ({ name: c.name, hex: c.swatch }))} value={o.clay} onPick={(v) => set('clay', v)} />
            <div className="qty">
              <span id="qty-l">How many</span>
              <div role="group" aria-labelledby="qty-l">
                <button type="button" onClick={() => set('quantity', Math.max(1, o.quantity - 1))} aria-label="One fewer">
                  −
                </button>
                <input id="gift-qty" inputMode="numeric" aria-labelledby="qty-l" value={o.quantity} onChange={(e) => set('quantity', Math.min(999, Math.max(1, parseInt(e.target.value.replace(/\D/g, '') || '1', 10))))} />
                <button type="button" onClick={() => set('quantity', Math.min(999, o.quantity + 1))} aria-label="One more">
                  +
                </button>
              </div>
            </div>
          </div>
          <div className="gift-row">
            <Swatches legend="Box paper" name="paper" items={PAPERS} value={o.paper} onPick={(v) => set('paper', v)} />
            <Swatches legend="Ribbon" name="ribbon" items={RIBBONS} value={o.ribbon} onPick={(v) => set('ribbon', v)} />
          </div>
          <label className="field">
            <span>
              Your message <small>{110 - o.message.length} left</small>
            </span>
            <textarea id="gift-message" rows={2} maxLength={110} value={o.message} onChange={(e) => set('message', e.target.value)} placeholder="For slower days, with love" />
          </label>
          <label className="field">
            <span>Signed</span>
            <input id="gift-from" maxLength={30} value={o.from} onChange={(e) => set('from', e.target.value)} />
          </label>
          <a className="btn" href={waGift(o)} target="_blank" rel="noopener noreferrer">
            Send this to us on WhatsApp
          </a>
        </form>
      </div>
      <ol className="gift-steps">
        <li>
          <h3>Share your idea</h3>
          <p>Tell us the colours, scent, size or occasion you have in mind: a birthday, a wedding favour, a gift for yourself.</p>
        </li>
        <li>
          <h3>We shape it by hand</h3>
          <p>Each piece is poured, sculpted and finished slowly in small batches. We’ll share progress along the way.</p>
        </li>
        <li>
          <h3>Wrapped with care</h3>
          <p>Packed thoughtfully and sent to your door, ready to light, gift, or simply sit and look lovely.</p>
        </li>
      </ol>
    </section>
  )
}
