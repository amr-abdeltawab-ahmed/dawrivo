/** The home card picture, ported from the prototype. */
export default function Art() {
  return (
    <svg viewBox="0 0 280 320" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <path
        d="M52 36h176a24 24 0 0 1 24 24v84a24 24 0 0 1-24 24H120l-42 38 6-38H52a24 24 0 0 1-24-24V60a24 24 0 0 1 24-24z"
        fill="#fff3e2"
      />
      <g stroke="#33100a" strokeWidth="13" strokeLinecap="round">
        <path d="M60 74h70M152 74h64M60 104h110M60 134h50M132 134h70" />
      </g>
      <g transform="rotate(-9 140 104)">
        <path d="M10 84h260v42H10z" fill="#e01f39" />
        <path d="M10 84h260M10 126h260" stroke="#ffd261" strokeWidth="3" />
        <path d="M126 91l28 28M154 91l-28 28" stroke="#fff" strokeWidth="8" strokeLinecap="round" />
      </g>
    </svg>
  )
}
