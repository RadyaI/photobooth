import type { Layout, Placement, Rect, TemplateId } from "./types";

export interface TemplateOption {
    id: TemplateId;
    label: string;
    emoji: string;
    shots: number;
    hint: string;
}

export const TEMPLATE_OPTIONS: TemplateOption[] = [
    { id: "strip3", label: "Strip 3", emoji: "🎞️", shots: 3, hint: "3 foto vertikal" },
    { id: "strip4", label: "Strip 4", emoji: "📽️", shots: 4, hint: "4 foto vertikal" },
    { id: "grid2x2", label: "Grid 2×2", emoji: "🖼️", shots: 4, hint: "4 foto grid" },
    { id: "single", label: "Single", emoji: "📸", shots: 1, hint: "1 foto besar" },
];

interface TemplateConfig {
    columns: number;
    shots: number;
    photoW: number;
    photoH: number;
    gap: number;
    margin: number;
    topPad: number;
    bottomSpace: number;
}

const TEMPLATE_CONFIG: Record<TemplateId, TemplateConfig> = {
    strip3: {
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
        columns: 1,
        shots: 1,
        photoW: 960,
        photoH: 720,
        gap: 20,
        margin: 40,
        topPad: 40,
        bottomSpace: 120,
    },
};

const layoutCache = new Map<TemplateId, Layout>();

export function computeLayout(template: TemplateId): Layout {
    const cached = layoutCache.get(template);
    if (cached) return cached;

    const config = TEMPLATE_CONFIG[template];
    const rows = Math.ceil(config.shots / config.columns);
    const gridW = config.columns * config.photoW + (config.columns - 1) * config.gap;
    const gridH = rows * config.photoH + (rows - 1) * config.gap;
    const canvasW = gridW + config.margin * 2;
    const canvasH = config.topPad + gridH + config.bottomSpace;

    const slots: Rect[] = Array.from({ length: config.shots }, (_, index) => {
        const col = index % config.columns;
        const row = Math.floor(index / config.columns);
        return {
            x: config.margin + col * (config.photoW + config.gap),
            y: config.topPad + row * (config.photoH + config.gap),
            w: config.photoW,
            h: config.photoH,
        };
    });

    const layout: Layout = {
        template,
        canvasW,
        canvasH,
        slots,
        bottomCenter: canvasH - config.bottomSpace / 2,
        bottomSpace: config.bottomSpace,
    };
    layoutCache.set(template, layout);
    return layout;
}

export function getStickerPlacements(layout: Layout): Placement[] {
    const size = Math.round(layout.canvasW * 0.105);
    return [
        { x: layout.canvasW - size - 20, y: 20, size },
        { x: 10, y: layout.canvasH - size - 70, size },
    ];
}

export function getDecorationPlacements(layout: Layout): Placement[] {
    const size = Math.round(Math.min(layout.canvasW, layout.canvasH) * 0.22);
    return [
        { x: 2, y: 2, size },
        { x: layout.canvasW - size - 2, y: layout.canvasH - size - 2, size },
    ];
}
