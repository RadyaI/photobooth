export const moonSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">
  <defs>
    <linearGradient id="moonG" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#fef9c3"/>
      <stop offset="1" stop-color="#fbbf24"/>
    </linearGradient>
    <mask id="moonMask">
      <rect width="200" height="200" fill="#000000"/>
      <circle cx="96" cy="100" r="72" fill="#ffffff"/>
      <circle cx="128" cy="84" r="58" fill="#000000"/>
    </mask>
  </defs>
  <circle cx="96" cy="100" r="72" fill="url(#moonG)" mask="url(#moonMask)"/>
  <g fill="#fde68a">
    <path d="M150 36 Q152 50 166 52 Q152 54 150 68 Q148 54 134 52 Q148 50 150 36Z"/>
    <path d="M168 112 Q170 124 182 126 Q170 128 168 140 Q166 128 154 126 Q166 124 168 112Z"/>
    <circle cx="154" cy="88" r="4"/>
    <circle cx="178" cy="160" r="3"/>
    <circle cx="140" cy="156" r="3"/>
  </g>
</svg>`;
