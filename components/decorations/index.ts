import type { DecorationOption } from "@/lib/photobooth/types";
import { sparklesSvg } from "./sparkles";
import { heartsSvg } from "./hearts";
import { starsSvg } from "./stars";
import { cloudsSvg } from "./clouds";
import { washiTapeSvg } from "./washiTape";
import { flowersSvg } from "./flowers";
import { confettiSvg } from "./confetti";
import { bubblesSvg } from "./bubbles";
import { sunSvg } from "./sun";
import { moonSvg } from "./moon";
import { rainbowSvg } from "./rainbow";
import { leavesSvg } from "./leaves";

const toUri = (svg: string) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;

const entries: Array<Omit<DecorationOption, "dataUri">> = [
  { id: "sparkles", label: "Sparkles", svg: sparklesSvg },
  { id: "hearts", label: "Hearts", svg: heartsSvg },
  { id: "stars", label: "Stars", svg: starsSvg },
  { id: "clouds", label: "Clouds", svg: cloudsSvg },
  { id: "washi", label: "Washi Tape", svg: washiTapeSvg },
  { id: "flowers", label: "Flowers", svg: flowersSvg },
  { id: "confetti", label: "Confetti", svg: confettiSvg },
  { id: "bubbles", label: "Bubbles", svg: bubblesSvg },
  { id: "sun", label: "Sun", svg: sunSvg },
  { id: "moon", label: "Moon", svg: moonSvg },
  { id: "rainbow", label: "Rainbow", svg: rainbowSvg },
  { id: "leaves", label: "Leaves", svg: leavesSvg },
];

export const DECORATIONS: DecorationOption[] = entries.map((entry) => ({
  ...entry,
  dataUri: toUri(entry.svg),
}));
