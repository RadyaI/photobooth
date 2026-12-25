import type { Layout, LayoutVariant, Placement, Rect, TemplateId } from "./types";

export interface TemplateOption {
    id: TemplateId;
    label: string;
    emoji: string;
    shots: number;
    hint: string;
}

export const TEMPLATE_OPTIONS: TemplateOption[] = [
    { id: "strip3", label: "Strip 3", emoji: "🎞️", shots: 3, hint: "3 foto vertikal klasik" },
    { id: "strip4", label: "Strip 4", emoji: "📽️", shots: 4, hint: "4 foto vertikal" },
    { id: "grid2x2", label: "Grid 2×2", emoji: "🖼️", shots: 4, hint: "4 foto grid" },
    { id: "single", label: "Single", emoji: "📸", shots: 1, hint: "1 foto besar" },
    { id: "korea4cut", label: "Korea 4-Cut", emoji: "🇰🇷", shots: 4, hint: "Strip booth Korea" },
    { id: "polaroid", label: "Polaroid", emoji: "🩵", shots: 1, hint: "Foto + ruang tulisan" },
    { id: "koran", label: "Koran", emoji: "📰", shots: 4, hint: "Headline koran" },
    { id: "magazine", label: "Magazine", emoji: "🗞️", shots: 1, hint: "Cover majalah" },
    { id: "photodump", label: "Photo Dump", emoji: "📸", shots: 5, hint: "Kolase scrapbook" },
];

interface TemplateConfig {
    variant: LayoutVariant;
    shots: number;
    columns?: number;
    photoW?: number;
    photoH?: number;
    gap?: number;
    margin?: number;
    topPad?: number;
    bottomSpace: number;
    canvasW?: number;
    canvasH?: number;
    slots?: Rect[];
}

const TEMPLATE_CONFIG: Record<TemplateId, TemplateConfig> = {
    strip3: {
        variant: "classic",
        columns: 1,
        shots: 3,
        photoW: 720,
        photoH: 540,
        gap: 20,
        margin: 40,
        topPad: 40,
        bottomSpace: 110,
    },
    strip4: {
        variant: "classic",
        columns: 1,
        shots: 4,
        photoW: 600,
        photoH: 450,
        gap: 16,
        margin: 40,
        topPad: 32,
        bottomSpace: 100,
    },
    grid2x2: {
        variant: "classic",
        columns: 2,
        shots: 4,
        photoW: 460,
        photoH: 345,
        gap: 20,
        margin: 40,
        topPad: 40,
        bottomSpace: 110,
    },
    single: {
        variant: "classic",
        columns: 1,
        shots: 1,
        photoW: 960,
        photoH: 720,
        gap: 20,
        margin: 40,
        topPad: 40,
        bottomSpace: 120,
    },
    korea4cut: {
        variant: "korea",
        columns: 1,
        shots: 4,
        photoW: 640,
        photoH: 520,
        gap: 20,
        margin: 40,
        topPad: 80,
        bottomSpace: 150,
    },
    polaroid: {
        variant: "polaroid",
        columns: 1,
        shots: 1,
        photoW: 780,
        photoH: 780,
        gap: 0,
        margin: 60,
        topPad: 60,
        bottomSpace: 240,
    },
    koran: {
        variant: "koran",
        columns: 2,
        shots: 4,
        photoW: 480,
        photoH: 360,
        gap: 24,
        margin: 48,
        topPad: 180,
        bottomSpace: 180,
    },
    magazine: {
        variant: "magazine",
        columns: 1,
        shots: 1,
        photoW: 780,
        photoH: 930,
        gap: 0,
        margin: 60,
        topPad: 150,
        bottomSpace: 120,
    },
    photodump: {
        variant: "photodump",
        shots: 5,
        bottomSpace: 100,
        canvasW: 1080,
        canvasH: 1350,
        slots: [
            { x: 60, y: 70, w: 470, h: 360, rotate: -2.5 },
            { x: 550, y: 60, w: 470, h: 360, rotate: 2.5 },
            { x: 290, y: 470, w: 500, h: 400, rotate: -1.5 },
            { x: 60, y: 900, w: 460, h: 350, rotate: 2.5 },
            { x: 560, y: 885, w: 460, h: 365, rotate: -2 },
        ],
    },
};

const layoutCache = new Map<TemplateId, Layout>();

export function computeLayout(template: TemplateId): Layout {
    const cached = layoutCache.get(template);
    if (cached) return cached;

    const config = TEMPLATE_CONFIG[template];
    let canvasW: number;
    let canvasH: number;
    let slots: Rect[];

    if (config.slots && config.canvasW && config.canvasH) {
        slots = config.slots;
        canvasW = config.canvasW;
        canvasH = config.canvasH;
    } else {
        const columns = config.columns ?? 1;
        const photoW = config.photoW ?? 600;
        const photoH = config.photoH ?? 450;
        const gap = config.gap ?? 16;
        const margin = config.margin ?? 40;
        const topPad = config.topPad ?? 40;
        const rows = Math.ceil(config.shots / columns);
        const gridW = columns * photoW + (columns - 1) * gap;
        const gridH = rows * photoH + (rows - 1) * gap;
        canvasW = gridW + margin * 2;
        canvasH = topPad + gridH + config.bottomSpace;
        slots = Array.from({ length: config.shots }, (_, index) => {
            const col = index % columns;
            const row = Math.floor(index / columns);
            return {
                x: margin + col * (photoW + gap),
                y: topPad + row * (photoH + gap),
                w: photoW,
                h: photoH,
            };
        });
    }

    const layout: Layout = {
        template,
        canvasW,
        canvasH,
        slots,
        bottomCenter: canvasH - config.bottomSpace / 2,
        bottomSpace: config.bottomSpace,
        variant: config.variant,
    };
    layoutCache.set(template, layout);
    return layout;
}

export function getDecorationPlacements(layout: Layout): Placement[] {
    const size = Math.round(Math.min(layout.canvasW, layout.canvasH) * 0.22);
    return [
        { x: 2, y: 2, size },
        { x: layout.canvasW - size - 2, y: layout.canvasH - size - 2, size },
    ];
}
