'use client'
import type { CSSProperties, ReactNode } from 'react'
import { useReveal } from '@/lib/motion'

/** A headline set line by line; each line rises out of its own edge. */
export function Lines({ as: Tag = 'h2', lines, className = '', id }: { as?: 'h1' | 'h2' | 'h3'; lines: ReactNode[]; className?: string; id?: string }) {
  const ref = useReveal<HTMLHeadingElement>(0.35)
  return (
    <Tag ref={ref} id={id} className={`lines ${className}`}>
      {lines.map((l, i) => (
        <span className="line" key={i} style={{ '--i': i } as CSSProperties}>
          <span>
            {l}
            {i < lines.length - 1 ? ' ' : ''}
          </span>
        </span>
      ))}
    </Tag>
  )
}
