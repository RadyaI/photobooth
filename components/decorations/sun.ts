export const sunSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">
  <defs>
    <linearGradient id="sunG" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#fde047"/>
      <stop offset="1" stop-color="#fb923c"/>
    </linearGradient>
  </defs>
  <g stroke="#fbbf24" stroke-width="8" stroke-linecap="round">
    <line x1="100" y1="12" x2="100" y2="30"/>
    <line x1="100" y1="170" x2="100" y2="188"/>
    <line x1="12" y1="100" x2="30" y2="100"/>
    <line x1="170" y1="100" x2="188" y2="100"/>
    <line x1="38" y1="38" x2="51" y2="51"/>
    <line x1="149" y1="149" x2="162" y2="162"/>
    <line x1="162" y1="38" x2="149" y2="51"/>
    <line x1="51" y1="149" x2="38" y2="162"/>
  </g>
  <circle cx="100" cy="100" r="52" fill="url(#sunG)" stroke="#f97316" stroke-width="5"/>
  <g fill="#7c2d12">
    <circle cx="82" cy="92" r="6"/>
    <circle cx="118" cy="92" r="6"/>
    <path d="M76 116q24 20 48 0" fill="none" stroke="#7c2d12" stroke-width="5" stroke-linecap="round"/>
  </g>
  <g fill="#fca5a5" opacity="0.75">
    <circle cx="70" cy="110" r="7"/>
    <circle cx="130" cy="110" r="7"/>
  </g>
</svg>`;
