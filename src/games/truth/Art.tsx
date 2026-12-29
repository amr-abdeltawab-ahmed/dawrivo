/** The home card picture, ported from the prototype. */
export default function Art() {
  return (
    <svg viewBox="0 0 280 320" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <g transform="rotate(-10 78 110)">
        <path d="M70 140h16v80H70z" fill="#ffd261" />
        <circle cx="78" cy="98" r="56" fill="#fff3e2" />
        <path
          d="M52 98l20 21 34-40"
          fill="none"
          stroke="#0b6560"
          strokeWidth="15"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
      <g transform="rotate(12 200 120)">
        <path d="M194 150h16v80h-16z" fill="#ffd261" />
        <circle cx="202" cy="112" r="56" fill="#33100a" />
        <path d="M181 91l42 42M223 91l-42 42" stroke="#ff6b78" strokeWidth="15" strokeLinecap="round" />
      </g>
    </svg>
  )
}
