import { useState } from 'react'

/** Velvet halves that close over the screen and open each time the scene changes. */
export default function Curtain({ scene }: { scene: string | number }) {
  const [last, setLast] = useState({ scene, changes: 0 })
  if (last.scene !== scene) setLast({ scene, changes: last.changes + 1 })
  if (!last.changes) return null
  return (
    // A new key restarts the animation.
    <div key={last.changes} aria-hidden="true">
      <div className="velvet curtain right-0 origin-right" />
      <div className="velvet curtain left-0 origin-left" />
    </div>
  )
}
