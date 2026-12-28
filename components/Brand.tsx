import { MARK_ARCH, MARK_PATH, MARK_VIEWBOX, WORDMARK_PATH, WORDMARK_VIEWBOX } from '@/lib/brand'

export const Wordmark = ({ className }: { className?: string }) => (
  <svg viewBox={WORDMARK_VIEWBOX} className={className} role="img" aria-label="Mellorow" fill="currentColor">
    <path fillRule="evenodd" d={WORDMARK_PATH} />
  </svg>
)

export const Mark = ({ className }: { className?: string }) => (
  <svg viewBox={MARK_VIEWBOX} className={className} aria-hidden="true">
    <path className="mark-arch" d={MARK_ARCH} />
    <path className="mark-line" d={MARK_PATH} />
  </svg>
)
