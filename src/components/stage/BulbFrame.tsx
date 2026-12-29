import type { ReactNode } from 'react'

/** A border of blinking bulbs. className sets the corner radius and shadow; the child is the panel. */
export default function BulbFrame({ className = '', children }: { className?: string; children: ReactNode }) {
  return <div className={`bulbs p-[1.15rem] ${className}`}>{children}</div>
}
