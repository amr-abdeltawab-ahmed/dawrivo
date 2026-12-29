/** The home card picture, ported from the prototype. */
export default function Art() {
  return (
    <svg viewBox="0 0 280 320" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <g transform="rotate(5 140 110)">
        <rect x="24" y="40" width="232" height="146" rx="14" fill="#4f0813" />
        <rect x="40" y="54" width="200" height="84" rx="6" fill="#fff3e2" />
        <path d="M40 72h200M40 82h200" stroke="#e01f39" strokeWidth="5" />
        <rect x="72" y="92" width="136" height="38" rx="19" fill="#33100a" />
        <g fill="#fff3e2">
          <circle cx="93" cy="111" r="13" />
          <circle cx="187" cy="111" r="13" />
        </g>
        <g stroke="#33100a" strokeWidth="4">
          <path d="M93 98v26M80 111h26M187 98v26M174 111h26" />
        </g>
        <path d="M78 186l12-34h100l12 34z" fill="#7a1020" />
      </g>
      <path
        d="M92 186c0 40 56 14 52 40s-60 10-70 34"
        fill="none"
        stroke="#4f0813"
        strokeWidth="6"
        strokeLinecap="round"
      />
    </svg>
  )
}
