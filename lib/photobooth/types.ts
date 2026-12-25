export type FilterValue =
    | "none"
    | "korea"
    | "y2k"
    | "film35"
    | "instax"
    | "vhs"
    | "koran"
    | "flash"
    | "soft"
    | "bw"
    | "sepia";

export type FrameValue =
    | "none"
    | "gold"
    | "black"
    | "silver"
    | "blue"
    | "red"
    | "green"
    | "purple"
    | "white"
    | "brown"
    | "orange"
    | "pink"
    | "teal"
    | "rainbow"
    | "diamond"
    | "galaxy";

export type PaperValue =
    | "white"
    | "cream"
    | "blush"
    | "sky"
    | "mint"
    | "lavender"
    | "charcoal";

export type TemplateId =
    | "strip3"
    | "strip4"
    | "grid2x2"
    | "single"
    | "korea4cut"
    | "polaroid"
    | "koran"
    | "magazine"
    | "photodump";

export type LayoutVariant = "classic" | "korea" | "polaroid" | "koran" | "magazine" | "photodump";

export type CaptionFont = "bold" | "serif" | "handwriting" | "pixel" | "condensed";

export type CaptionSize = "sm" | "md" | "lg";

export type CaptionColor = "auto" | "ink" | "white" | "coral" | "plum" | "sage" | "gold";

export type DateStyle = "classic" | "digital" | "film" | "handwritten";

export interface Rect {
    x: number;
    y: number;
    w: number;
    h: number;
    rotate?: number;
}

export interface Placement {
    x: number;
    y: number;
    size: number;
}

export interface StickerPlacement extends Placement {
    id: string;
    src: string;
}

export interface Layout {
    template: TemplateId;
    canvasW: number;
    canvasH: number;
    slots: Rect[];
    bottomCenter: number;
    bottomSpace: number;
    variant: LayoutVariant;
}

export interface FilterOption {
    label: string;
    value: FilterValue;
    emoji: string;
    hint: string;
}

export interface FilterEffect {
    css: string;
    grain?: number;
    vignette?: number;
    scanlines?: number;
    glow?: number;
}

export interface FrameOption {
    label: string;
    value: FrameValue;
    active: string;
    inactive: string;
}

export interface PaperOption {
    label: string;
    value: PaperValue;
    hex: string;
    text: string;
}

export interface StickerOption {
    id: string;
    label: string;
    src: string;
}

export interface DecorationOption {
    id: string;
    label: string;
    svg: string;
    dataUri: string;
}

export interface PresetOption {
    id: string;
    label: string;
    emoji: string;
    hint: string;
    template: TemplateId;
    filter: FilterValue;
    frame: FrameValue;
    paper: PaperValue;
    captionFont: CaptionFont;
    captionColor: CaptionColor;
    captionSize: CaptionSize;
    dateStyle: DateStyle;
    decorationId: string;
}

export interface RenderParams {
    shots: (string | null)[];
    filter: FilterValue;
    frame: FrameValue;
    paper: PaperValue;
    layout: Layout;
    decorationSvg: string | null;
    decorationPlacements: Placement[];
    stickers: StickerPlacement[];
    caption: string;
    captionFont: CaptionFont;
    captionColor: CaptionColor;
    captionSize: CaptionSize;
    dateStyle: DateStyle;
    showDate: boolean;
}
