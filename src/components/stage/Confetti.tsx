const paint = ['var(--color-gold)', 'var(--color-team-red)', 'var(--color-team-teal)', 'var(--color-ink)']

/* The same "random" scatter every time: two thin side bands, so the middle stays readable. */
const pieces = Array.from({ length: 54 }, (_, i) => {
  const random = (k: number) => {
    const v = Math.sin((i + 1) * k) * 43758.5453
    return v - Math.floor(v)
  }
  const side = random(12.9) * 26
  return {
    left: `${i % 2 ? side : 100 - side}%`,
    top: `${random(78.2) * 96}%`,
    width: `${0.4 + (i % 3) * 0.16}rem`,
    height: `${0.5 + (i % 4) * 0.22}rem`,
    background: paint[i % 4],
    borderRadius: i % 5 ? '.1rem' : '50%',
    rotate: `${(i * 47) % 360}deg`,
    animation: `fall ${1.8 + (i % 7) * 0.35}s ${(i % 9) * 0.16}s cubic-bezier(.2,.5,.5,1) backwards`,
  }
})

/** Fills its nearest positioned ancestor. */
export default function Confetti() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {pieces.map((style, i) => (
        <span key={i} className="absolute" style={style} />
      ))}
    </div>
  )
}
