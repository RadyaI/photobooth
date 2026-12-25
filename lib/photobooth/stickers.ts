import type { StickerOption } from "./types";

const toUri = (svg: string) =>
    `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;

const BOW = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
  <g stroke="#7a2e4d" stroke-width="3" stroke-linejoin="round">
    <path d="M48 48 C 30 20, 8 18, 10 42 C 12 62, 34 62, 48 52 Z" fill="#f9a8c4"/>
    <path d="M52 48 C 70 20, 92 18, 90 42 C 88 62, 66 62, 52 52 Z" fill="#f9a8c4"/>
    <path d="M46 54 C 36 72, 28 88, 22 94 C 34 92, 44 78, 50 60 Z" fill="#f472a6"/>
    <path d="M54 54 C 64 72, 72 88, 78 94 C 66 92, 56 78, 50 60 Z" fill="#f472a6"/>
    <circle cx="50" cy="50" r="9" fill="#fbcfe2"/>
    <path d="M22 38 C 28 30, 38 30, 44 38" fill="none" stroke="#fff" stroke-width="2.5" opacity="0.7"/>
    <path d="M78 38 C 72 30, 62 30, 56 38" fill="none" stroke="#fff" stroke-width="2.5" opacity="0.7"/>
  </g>
</svg>`;

const SPARKLE = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
  <defs>
    <linearGradient id="s" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#fff7ae"/>
      <stop offset="0.5" stop-color="#ffd93d"/>
      <stop offset="1" stop-color="#ff9f43"/>
    </linearGradient>
  </defs>
  <g fill="url(#s)" stroke="#6b4a12" stroke-width="2.5" stroke-linejoin="round">
    <path d="M42 10 Q46 38 74 42 Q46 46 42 74 Q38 46 10 42 Q38 38 42 10 Z"/>
    <path d="M78 56 Q80 70 94 72 Q80 74 78 88 Q76 74 62 72 Q76 70 78 56 Z"/>
  </g>
  <circle cx="76" cy="26" r="5" fill="#fff"/>
  <circle cx="24" cy="80" r="4" fill="#fff7ae"/>
</svg>`;

const CHROME_HEART = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
  <defs>
    <linearGradient id="h" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#ffffff"/>
      <stop offset="0.3" stop-color="#ffd6e8"/>
      <stop offset="0.55" stop-color="#e6e7ff"/>
      <stop offset="0.8" stop-color="#b8c0ff"/>
      <stop offset="1" stop-color="#f4b6d2"/>
    </linearGradient>
    <linearGradient id="sh" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#ffffff" stop-opacity="0.95"/>
      <stop offset="1" stop-color="#ffffff" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <path d="M50 88 C 20 66, 6 46, 12 28 C 18 10, 42 8, 50 28 C 58 8, 82 10, 88 28 C 94 46, 80 66, 50 88 Z" fill="url(#h)" stroke="#5b5f8a" stroke-width="3.5" stroke-linejoin="round"/>
  <path d="M26 30 C 30 21, 39 19, 45 24" fill="none" stroke="url(#sh)" stroke-width="7" stroke-linecap="round"/>
  <circle cx="70" cy="34" r="4" fill="#fff" opacity="0.9"/>
</svg>`;

const DAISY = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
  <g stroke="#6b5b2a" stroke-width="2.5" stroke-linejoin="round">
    <g fill="#fffdf5">
      <ellipse cx="50" cy="20" rx="11" ry="17"/>
      <ellipse cx="50" cy="80" rx="11" ry="17"/>
      <ellipse cx="20" cy="50" rx="17" ry="11"/>
      <ellipse cx="80" cy="50" rx="17" ry="11"/>
      <ellipse cx="29" cy="29" rx="11" ry="17" transform="rotate(-45 29 29)"/>
      <ellipse cx="71" cy="29" rx="11" ry="17" transform="rotate(45 71 29)"/>
      <ellipse cx="29" cy="71" rx="11" ry="17" transform="rotate(45 29 71)"/>
      <ellipse cx="71" cy="71" rx="11" ry="17" transform="rotate(-45 71 71)"/>
    </g>
    <circle cx="50" cy="50" r="16" fill="#ffd166"/>
    <circle cx="45" cy="46" r="2.5" fill="#6b5b2a" stroke="none"/>
    <circle cx="55" cy="46" r="2.5" fill="#6b5b2a" stroke="none"/>
    <path d="M44 55 Q50 60 56 55" fill="none" stroke="#6b5b2a" stroke-width="2.5" stroke-linecap="round"/>
  </g>
</svg>`;

const SMILEY = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
  <circle cx="50" cy="50" r="40" fill="#ffe066" stroke="#5c4a12" stroke-width="4"/>
  <ellipse cx="36" cy="40" rx="5" ry="8" fill="#40351a"/>
  <ellipse cx="64" cy="40" rx="5" ry="8" fill="#40351a"/>
  <path d="M32 58 Q50 76 68 58" fill="none" stroke="#40351a" stroke-width="4.5" stroke-linecap="round"/>
  <circle cx="28" cy="54" r="5" fill="#ffb3c1" opacity="0.8"/>
  <circle cx="72" cy="54" r="5" fill="#ffb3c1" opacity="0.8"/>
</svg>`;

const BUTTERFLY = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
  <defs>
    <linearGradient id="w" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#c4b5fd"/>
      <stop offset="0.5" stop-color="#93c5fd"/>
      <stop offset="1" stop-color="#f9a8d4"/>
    </linearGradient>
  </defs>
  <g stroke="#4c3a75" stroke-width="3" stroke-linejoin="round">
    <path d="M48 46 C 34 14, 8 12, 10 34 C 12 52, 34 56, 48 52 Z" fill="url(#w)"/>
    <path d="M52 46 C 66 14, 92 12, 90 34 C 88 52, 66 56, 52 52 Z" fill="url(#w)"/>
    <path d="M48 54 C 34 68, 22 84, 30 90 C 40 92, 46 74, 49 60 Z" fill="#f9a8d4"/>
    <path d="M52 54 C 66 68, 78 84, 70 90 C 60 92, 54 74, 51 60 Z" fill="#f9a8d4"/>
    <ellipse cx="50" cy="52" rx="4.5" ry="18" fill="#4c3a75"/>
    <path d="M48 36 C 42 26, 38 22, 34 20" fill="none" stroke-linecap="round"/>
    <path d="M52 36 C 58 26, 62 22, 66 20" fill="none" stroke-linecap="round"/>
  </g>
  <circle cx="24" cy="34" r="5" fill="#fff" opacity="0.75"/>
  <circle cx="76" cy="34" r="5" fill="#fff" opacity="0.75"/>
</svg>`;

const CHERRY = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
  <g stroke="#5b2a1a" stroke-width="3" stroke-linejoin="round">
    <path d="M50 42 C 48 26, 56 16, 66 12" fill="none" stroke="#4d7c3a" stroke-width="4" stroke-linecap="round"/>
    <path d="M50 42 C 52 28, 46 18, 38 14" fill="none" stroke="#4d7c3a" stroke-width="4" stroke-linecap="round"/>
    <path d="M62 18 C 76 10, 86 14, 84 24 C 74 26, 66 24, 62 18 Z" fill="#86efac" stroke="#2f6b3f"/>
    <circle cx="36" cy="64" r="20" fill="#ef4444"/>
    <circle cx="66" cy="68" r="18" fill="#dc2626"/>
    <path d="M26 56 C 30 50, 38 48, 44 52" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity="0.65"/>
    <path d="M58 60 C 62 56, 68 56, 72 60" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" opacity="0.55"/>
  </g>
</svg>`;

const STAR = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
  <defs>
    <linearGradient id="st" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#fbcfe8"/>
      <stop offset="0.5" stop-color="#c4b5fd"/>
      <stop offset="1" stop-color="#93c5fd"/>
    </linearGradient>
  </defs>
  <path d="M50 8 L61 36 L91 39 L68 58 L76 88 L50 71 L24 88 L32 58 L9 39 L39 36 Z" fill="url(#st)" stroke="#4c3a75" stroke-width="3.5" stroke-linejoin="round"/>
  <circle cx="42" cy="44" r="3.5" fill="#fff"/>
  <circle cx="62" cy="52" r="2.5" fill="#fff" opacity="0.8"/>
</svg>`;

const XOXO = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
  <rect x="6" y="30" width="88" height="40" rx="12" fill="#fff0f5" stroke="#7a2e4d" stroke-width="4"/>
  <text x="50" y="59" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-style="italic" font-weight="700" font-size="30" fill="#e8618c">xoxo</text>
  <path d="M22 22 C 26 16, 34 18, 36 24" fill="none" stroke="#e8618c" stroke-width="3" stroke-linecap="round"/>
  <path d="M72 78 C 76 84, 66 88, 62 82" fill="none" stroke="#e8618c" stroke-width="3" stroke-linecap="round"/>
</svg>`;

const LUV = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
  <text x="50" y="64" text-anchor="middle" font-family="'Trebuchet MS', Arial, sans-serif" font-weight="900" font-style="italic" font-size="44" fill="#ff5c7a" stroke="#4a1d2b" stroke-width="4" paint-order="stroke" stroke-linejoin="round">luv</text>
  <path d="M74 20 C 78 14, 86 16, 88 22 C 84 26, 78 24, 74 20 Z" fill="#ff5c7a"/>
  <circle cx="18" cy="30" r="4" fill="#ffd166"/>
</svg>`;

const SLAY = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
  <text x="50" y="64" text-anchor="middle" font-family="Impact, 'Arial Narrow', sans-serif" font-size="46" letter-spacing="1" fill="#322b3f" stroke="#fff" stroke-width="5" paint-order="stroke" stroke-linejoin="round">slay</text>
  <path d="M16 22 L20 30 L28 34 L20 38 L16 46 L12 38 L4 34 L12 30 Z" fill="#ffd93d" transform="translate(4 0)"/>
  <path d="M80 68 L84 76 L92 80 L84 84 L80 92 L76 84 L68 80 L76 76 Z" fill="#c4b5fd"/>
</svg>`;

const NOTE = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
  <g stroke="#3c2f5c" stroke-width="3.5" stroke-linejoin="round">
    <path d="M40 72 L40 26 L74 18 L74 64" fill="none" stroke="#3c2f5c" stroke-width="5" stroke-linecap="round"/>
    <path d="M40 34 L74 26 L74 42 L40 50 Z" fill="#a5b4fc"/>
    <ellipse cx="30" cy="74" rx="13" ry="10" fill="#a5b4fc"/>
    <ellipse cx="64" cy="66" rx="13" ry="10" fill="#a5b4fc"/>
  </g>
  <path d="M78 64 L82 74 L92 78 L82 82 L78 92 L74 82 L64 78 L74 74 Z" fill="#f9a8d4"/>
</svg>`;

const RAW_STICKERS: Array<{ id: string; label: string; svg: string }> = [
    { id: "bow", label: "Coquette Bow", svg: BOW },
    { id: "sparkle", label: "Sparkle", svg: SPARKLE },
    { id: "chrome-heart", label: "Chrome Heart", svg: CHROME_HEART },
    { id: "daisy", label: "Daisy", svg: DAISY },
    { id: "smiley", label: "Smiley", svg: SMILEY },
    { id: "butterfly", label: "Butterfly", svg: BUTTERFLY },
    { id: "cherry", label: "Cherry", svg: CHERRY },
    { id: "star", label: "Star", svg: STAR },
    { id: "xoxo", label: "xoxo", svg: XOXO },
    { id: "luv", label: "luv", svg: LUV },
    { id: "slay", label: "slay", svg: SLAY },
    { id: "note", label: "Music Note", svg: NOTE },
];

export const STICKER_OPTIONS: StickerOption[] = RAW_STICKERS.map(({ id, label, svg }) => ({
    id,
    label,
    src: toUri(svg),
}));
