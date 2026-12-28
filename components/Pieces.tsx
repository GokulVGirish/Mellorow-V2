'use client'
import { useEffect, useMemo, useState } from 'react'
import { COLLECTIONS, PIECES, collectionById, pieceById, rupees, type CollectionId, type Piece } from '@/lib/content'
import { waCustom } from '@/lib/whatsapp'
import { useLight } from './Light'
import { Lines } from './Lines'
import { Photo } from './Photo'
import { PieceView } from './PieceView'

type Filter = 'all' | 'available' | CollectionId
const EVT = 'mellorow:filter'
const OPEN = 'mellorow:open'
export const filterTo = (f: Filter) => window.dispatchEvent(new CustomEvent(EVT, { detail: f }))
export const openPiece = (id: string) => window.dispatchEvent(new CustomEvent(OPEN, { detail: id }))

function Card({ p, onOpen }: { p: Piece; onOpen: (p: Piece) => void }) {
  const { lit: room } = useLight()
  const [touched, setTouched] = useState<boolean | null>(null)
  const [hover, setHover] = useState(false)
  useEffect(() => setTouched(null), [room])
  const lit = touched ?? (room || hover)
  return (
    <article className={`piece piece-${p.id}`} data-lead={p.available}>
      <div className="piece-photo" onPointerEnter={(e) => e.pointerType === 'mouse' && setHover(true)} onPointerLeave={() => setHover(false)}>
        <button className="piece-open" onClick={() => onOpen(p)} aria-label={`Look closer at ${p.name}`}>
          <Photo id={p.shots[0].photo} alt={p.shots[0].alt} lit={lit} sizes={p.available ? '(max-width: 800px) 100vw, 56vw' : '(max-width: 800px) 90vw, 40vw'} />
        </button>
        <button className="piece-light" aria-pressed={lit} onClick={() => setTouched(!lit)} aria-label={lit ? `Put out ${p.name}` : `Light ${p.name}`}>
          <i />
        </button>
      </div>
      <div className="piece-text">
        <h3>
          <button onClick={() => onOpen(p)}>{p.name}</button>
        </h3>
        <p className="piece-tag">{p.tagline}</p>
        <p className="piece-meta">
          <span className="deco">{collectionById(p.collection).name}</span>
          {p.price ? <span className="price">{rupees(p.price)}</span> : <span className="concept">Studio concept</span>}
        </p>
        {p.available && (
          <>
            <p className="piece-desc">{p.description.split('. ')[0]}.</p>
            <button className="btn" onClick={() => onOpen(p)}>
              Look closer
            </button>
          </>
        )}
      </div>
    </article>
  )
}

export function Pieces() {
  const [f, setF] = useState<Filter>('all')
  const [open, setOpen] = useState<Piece | null>(null)

  useEffect(() => {
    const onF = (e: Event) => setF((e as CustomEvent<Filter>).detail)
    const onO = (e: Event) => setOpen(pieceById((e as CustomEvent<string>).detail) ?? null)
    window.addEventListener(EVT, onF)
    window.addEventListener(OPEN, onO)
    // A shared link such as #piece-clay-pot-candle opens that piece.
    const h = window.location.hash
    if (h.startsWith('#piece-')) setOpen(pieceById(h.slice(7)) ?? null)
    return () => {
      window.removeEventListener(EVT, onF)
      window.removeEventListener(OPEN, onO)
    }
  }, [])

  const shown = useMemo(() => PIECES.filter((p) => f === 'all' || (f === 'available' ? p.available : p.collection === f)), [f])
  const real = shown.filter((p) => p.available)
  const ideas = shown.filter((p) => !p.available)
  const opts: [Filter, string][] = [['all', 'All'], ['available', 'Ready to order'], ...COLLECTIONS.map((c) => [c.id, c.name] as [Filter, string])]

  return (
    <section className="pieces" id="pieces">
      <header className="pieces-head">
        <Lines lines={['Made slowly,', <em key="e">made by hand</em>]} />
        <p>Every piece is hand-made in small batches, so no two are ever quite alike.</p>
      </header>
      <div className="filters" role="group" aria-label="Filter pieces">
        {opts.map(([k, l]) => (
          <button key={k} aria-pressed={f === k} onClick={() => setF(k)}>
            {l}
          </button>
        ))}
      </div>
      <div className="pieces-body" key={f} aria-live="polite">
        {real.map((p) => (
          <Card key={p.id} p={p} onOpen={setOpen} />
        ))}
        {ideas.length > 0 && (
          <div className="sketch">
            <div className="sketch-head">
              <h3>
                From the <em>sketchbook</em>
              </h3>
              <p>Ideas we would love to make, shown as studio visualisations. They are not for sale yet. If one stays with you, tell us and we will let you know if we can make it.</p>
            </div>
            <div className="sketch-wall" data-count={ideas.length}>
              {ideas.map((p) => (
                <Card key={p.id} p={p} onOpen={setOpen} />
              ))}
              {f === 'all' && (
                <a className="yours" href={waCustom()} target="_blank" rel="noopener noreferrer">
                  <span>
                    Have something in mind? <em>Let’s make it.</em>
                  </span>
                  <span className="link">Start a custom order</span>
                </a>
              )}
            </div>
          </div>
        )}
      </div>
      <PieceView piece={open} onClose={() => setOpen(null)} />
    </section>
  )
}
