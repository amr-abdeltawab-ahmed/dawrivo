/** Two swaying spotlights, mirrored, this far in from the sides. */
export default function Beams({ inset }: { inset: string }) {
  return (
    <div aria-hidden="true">
      <div className="beam" style={{ left: inset }} />
      <div className="beam" style={{ right: inset, animationDelay: '-4s' }} />
    </div>
  )
}
