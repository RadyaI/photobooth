export type FilterValue =
    | "none"
    | "grayscale"
    | "sepia"
    | "blur"
    | "brightness"
    | "contrast"
    | "invert"
    | "saturate"
    | "hue-rotate"
    | "shadow"
    | "warm"
    | "cool"
    | "fade"
    | "vintage"
    | "noir"
    | "dreamy";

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

export type TemplateId = "strip3" | "strip4" | "grid2x2" | "single";

export interface Rect {
    x: number;
    y: number;
    w: number;
    h: number;
}

export interface Placement {
    x: number;
    y: number;
    size: number;
}

export interface Layout {
    template: TemplateId;
    canvasW: number;
    canvasH: number;
    slots: Rect[];
    bottomCenter: number;
    bottomSpace: number;
}

export interface FilterOption {
    label: string;
    value: FilterValue;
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
    label: string;
    value: string | null;
    active: string;
    inactive: string;
}

export interface DecorationOption {
    id: string;
    label: string;
    svg: string;
    dataUri: string;
}

export interface RenderParams {
    shots: (string | null)[];
    filter: FilterValue;
    frame: FrameValue;
    paper: PaperValue;
    layout: Layout;
    decorationSvg: string | null;
    stickerSrc: string | null;
    stickerPlacements: Placement[];
    decorationPlacements: Placement[];
    caption: string;
    showDate: boolean;
}
