'use client'
import { useEffect, useRef, useState } from 'react'
import { collectionById, rupees, type Piece } from '@/lib/content'
import { waConcept, waPiece } from '@/lib/whatsapp'
import { useLight } from './Light'
import { Photo } from './Photo'

export function PieceView({ piece, onClose }: { piece: Piece | null; onClose: () => void }) {
  const dlg = useRef<HTMLDialogElement>(null)
  const reel = useRef<HTMLDivElement>(null)
  const { lit: room } = useLight()
  const [lit, setLit] = useState(false)
  const [i, setI] = useState(0)
  const [full, setFull] = useState(false)
  const [variant, setVariant] = useState<string>()

  useEffect(() => {
    const d = dlg.current
    if (!d) return
    if (piece) {
      setLit(room)
      setI(0)
      setFull(false)
      setVariant(piece.variants?.[0].name)
      if (!d.open) d.showModal()
      reel.current?.scrollTo({ left: 0 })
      d.scrollTop = 0
      history.replaceState(null, '', `#piece-${piece.id}`)
    } else if (d.open) d.close()
    // Only a new piece resets the view.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [piece])

  const close = () => {
    if (location.hash.startsWith('#piece-')) history.replaceState(null, '', location.pathname + location.search)
    onClose()
  }
  const go = (n: number) => {
    const r = reel.current
    if (!r || !piece) return
    const k = (n + piece.shots.length) % piece.shots.length
    r.scrollTo({ left: k * r.clientWidth, behavior: 'smooth' })
  }
  const many = (piece?.shots.length ?? 0) > 1

  return (
    <dialog
      ref={dlg}
      className="view"
      data-full={full}
      onClose={close}
      aria-label={piece?.name}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') go(i + 1)
        if (e.key === 'ArrowLeft') go(i - 1)
      }}
    >
      {piece && (
        <div className="view-in">
          <div className="view-gallery">
            <div className="view-reel" ref={reel} onScroll={(e) => setI(Math.round(e.currentTarget.scrollLeft / Math.max(1, e.currentTarget.clientWidth)))} tabIndex={0} aria-label="Photographs">
              {piece.shots.map((s) => (
                <figure key={s.photo}>
                  <button onClick={() => setFull((v) => !v)} aria-label={full ? 'Leave full screen' : 'See full screen'}>
                    <Photo id={s.photo} alt={s.alt} lit={lit} sizes="(max-width: 800px) 100vw, 60vw" eager />
                  </button>
                </figure>
              ))}
            </div>
            <div className="view-ctl">
              <button className="btn-quiet" aria-pressed={lit} onClick={() => setLit((v) => !v)}>
                {lit ? 'Put it out' : 'Light it'}
              </button>
              {many && (
                <span className="view-step">
                  <button onClick={() => go(i - 1)} aria-label="Previous photograph">
                    ‹
                  </button>
                  <span aria-live="polite">
                    {i + 1} of {piece.shots.length}
                  </span>
                  <button onClick={() => go(i + 1)} aria-label="Next photograph">
                    ›
                  </button>
                </span>
              )}
            </div>
          </div>
          <div className="view-text">
            <p className="deco">{collectionById(piece.collection).name}</p>
            <h2>{piece.name}</h2>
            <p className="view-tag">{piece.tagline}</p>
            {piece.price ? <p className="price">{rupees(piece.price)}</p> : <p className="concept">Studio concept, not for sale yet</p>}
            <p className="view-desc">{piece.description}</p>
            {piece.variants && (
              <fieldset className="clays">
                <legend>Clay</legend>
                {piece.variants.map((v) => (
                  <label key={v.name}>
                    <input type="radio" name="clay-view" checked={variant === v.name} onChange={() => setVariant(v.name)} />
                    <i style={{ background: v.swatch }} />
                    {v.name}
                  </label>
                ))}
              </fieldset>
            )}
            <a className="btn" href={piece.available ? waPiece(piece.name, variant) : waConcept(piece.name)} target="_blank" rel="noopener noreferrer">
              {piece.available ? 'Enquire on WhatsApp' : 'Ask about this idea'}
            </a>
            {piece.details && (
              <dl>
                {piece.details.map((d) => (
                  <div key={d.label}>
                    <dt>{d.label}</dt>
                    <dd>{d.value}</dd>
                  </div>
                ))}
              </dl>
            )}
            {piece.available && <p className="fine">Made to order. Colours, scents and personal touches can be customised. Just mention it in your enquiry.</p>}
          </div>
          <button className="view-close" onClick={close}>
            Close
          </button>
        </div>
      )}
    </dialog>
  )
}
