'use client'
import { BRAND } from '@/lib/content'
import { waGeneral } from '@/lib/whatsapp'
import { Mark, Wordmark } from './Brand'
import { useLight } from './Light'

export function Footer() {
  const { lit, toggle } = useLight()
  return (
    <footer className="foot">
      <div className="foot-top">
        <p className="foot-line">
          A reminder to breathe, create, <em>and find beauty in quiet moments.</em>
        </p>
        <button className="foot-light" onClick={toggle} aria-pressed={lit}>
          <Mark />
          <span>{lit ? 'Put the candle out before you go' : 'Leave a light on'}</span>
        </button>
      </div>
      <div className="foot-links">
        <div>
          <a href="#collections">Collections</a>
          <a href="#pieces">Pieces</a>
          <a href="#moments">Find your moment</a>
        </div>
        <div>
          <a href="#making">The making</a>
          <a href="#gifts">Gifts and custom orders</a>
          <a href="#story">Our story</a>
        </div>
        <div>
          <a href={waGeneral()} target="_blank" rel="noopener noreferrer">
            WhatsApp +91 70348 77958
          </a>
          <a href={`mailto:${BRAND.email}`}>{BRAND.email}</a>
          <a href={`https://instagram.com/${BRAND.instagram}`} target="_blank" rel="noopener noreferrer" className="deco">
            @{BRAND.instagram}
          </a>
        </div>
      </div>
      <Wordmark className="foot-word" />
      <p className="foot-end">
        <span>{BRAND.origin}</span>
        <span>© {BRAND.name}</span>
      </p>
    </footer>
  )
}
