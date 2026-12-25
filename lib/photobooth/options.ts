import type {
    CaptionColor,
    CaptionFont,
    CaptionSize,
    DateStyle,
    FilterEffect,
    FilterOption,
    FilterValue,
    FrameOption,
    FrameValue,
    PaperOption,
    PaperValue,
    PresetOption,
} from "./types";

export const FILTER_OPTIONS: FilterOption[] = [
    { value: "none", label: "Original", emoji: "📷", hint: "Warna asli kamera" },
    { value: "korea", label: "Korea Clean", emoji: "🇰🇷", hint: "Bersih, cerah, glowing" },
    { value: "y2k", label: "Y2K CCD", emoji: "💿", hint: "Saturasi tinggi ala digicam" },
    { value: "film35", label: "35mm Film", emoji: "🎞️", hint: "Grain hangat + vignette" },
    { value: "instax", label: "Instax", emoji: "🖼️", hint: "Pastel lembut ala polaroid" },
    { value: "vhs", label: "VHS", emoji: "📼", hint: "Scanline retro 90-an" },
    { value: "koran", label: "Koran B&W", emoji: "📰", hint: "Hitam putih kontras koran" },
    { value: "flash", label: "Flash Studio", emoji: "📸", hint: "Flash keras + vignette" },
    { value: "soft", label: "Soft Glow", emoji: "🌸", hint: "Dreamy glow lembut" },
    { value: "bw", label: "B&W", emoji: "⚫", hint: "Hitam putih klasik" },
    { value: "sepia", label: "Sepia", emoji: "🟤", hint: "Cokelat vintage" },
];

export const FILTER_EFFECTS: Record<FilterValue, FilterEffect> = {
    none: { css: "none" },
    korea: {
        css: "brightness(1.12) contrast(0.95) saturate(1.1) sepia(0.05)",
        grain: 0.04,
        glow: 0.14,
    },
    y2k: {
        css: "brightness(1.08) contrast(1.16) saturate(1.55) hue-rotate(-8deg)",
        grain: 0.14,
        vignette: 0.28,
    },
    film35: {
        css: "sepia(0.22) contrast(1.08) saturate(0.9) brightness(1.03)",
        grain: 0.24,
        vignette: 0.36,
    },
    instax: {
        css: "brightness(1.14) contrast(0.9) saturate(0.86) sepia(0.1)",
        grain: 0.07,
        glow: 0.2,
    },
    vhs: {
        css: "contrast(1.12) saturate(1.35) brightness(0.98) hue-rotate(4deg)",
        grain: 0.2,
        scanlines: 0.16,
        vignette: 0.32,
    },
    koran: {
        css: "grayscale(1) contrast(1.4) brightness(1.05)",
        grain: 0.28,
        vignette: 0.12,
    },
    flash: {
        css: "brightness(1.14) contrast(1.16) saturate(1.18)",
        vignette: 0.42,
        grain: 0.06,
    },
    soft: {
        css: "brightness(1.1) contrast(0.92) saturate(1.12)",
        glow: 0.36,
        grain: 0.05,
    },
    bw: {
        css: "grayscale(1) contrast(1.18) brightness(1.02)",
        grain: 0.12,
        vignette: 0.25,
    },
    sepia: {
        css: "sepia(0.85) contrast(1.05) brightness(1.04)",
        grain: 0.15,
        vignette: 0.3,
    },
};

export const FRAME_OPTIONS: FrameOption[] = [
    {
        label: "Tanpa Frame",
        value: "none",
        active: "border-gray-300 bg-gray-700 text-white",
        inactive: "bg-gray-600 text-white hover:bg-gray-500",
    },
    {
        label: "Emas 🏆",
        value: "gold",
        active: "border-yellow-300 bg-yellow-700 text-white",
        inactive: "bg-yellow-500 text-white hover:bg-yellow-600",
    },
    {
        label: "Hitam 🖤",
        value: "black",
        active: "border-gray-300 bg-black text-white",
        inactive: "bg-neutral-900 text-white hover:bg-neutral-800",
    },
    {
        label: "Perak 🥈",
        value: "silver",
        active: "border-gray-200 bg-gray-500 text-white",
        inactive: "bg-gray-400 text-white hover:bg-gray-500",
    },
    {
        label: "Biru 💙",
        value: "blue",
        active: "border-blue-300 bg-blue-700 text-white",
        inactive: "bg-blue-500 text-white hover:bg-blue-600",
    },
    {
        label: "Merah ❤️",
        value: "red",
        active: "border-red-300 bg-red-700 text-white",
        inactive: "bg-red-500 text-white hover:bg-red-600",
    },
    {
        label: "Hijau 🍀",
        value: "green",
        active: "border-green-300 bg-green-700 text-white",
        inactive: "bg-green-500 text-white hover:bg-green-600",
    },
    {
        label: "Ungu 💜",
        value: "purple",
        active: "border-purple-300 bg-purple-700 text-white",
        inactive: "bg-purple-500 text-white hover:bg-purple-600",
    },
    {
        label: "Pink 🌸",
        value: "pink",
        active: "border-pink-300 bg-pink-700 text-white",
        inactive: "bg-pink-500 text-white hover:bg-pink-600",
    },
    {
        label: "Teal 🩵",
        value: "teal",
        active: "border-teal-300 bg-teal-700 text-white",
        inactive: "bg-teal-500 text-white hover:bg-teal-600",
    },
    {
        label: "Putih ⚪",
        value: "white",
        active: "border-gray-400 bg-white text-gray-900",
        inactive: "bg-gray-100 text-gray-900 hover:bg-white",
    },
    {
        label: "Coklat 🍫",
        value: "brown",
        active: "border-amber-400 bg-amber-800 text-white",
        inactive: "bg-amber-700 text-white hover:bg-amber-800",
    },
    {
        label: "Oranye 🍊",
        value: "orange",
        active: "border-orange-300 bg-orange-700 text-white",
        inactive: "bg-orange-500 text-white hover:bg-orange-600",
    },
    {
        label: "Pelangi 🌈",
        value: "rainbow",
        active: "border-white bg-gradient-to-r from-red-500 via-yellow-500 to-purple-500 text-white",
        inactive: "bg-gradient-to-r from-red-400 via-yellow-400 to-purple-400 text-white hover:opacity-90",
    },
    {
        label: "Berlian 💎",
        value: "diamond",
        active: "border-cyan-200 bg-cyan-600 text-white",
        inactive: "bg-cyan-400 text-white hover:bg-cyan-500",
    },
    {
        label: "Galaxy ✨",
        value: "galaxy",
        active: "border-indigo-300 bg-indigo-900 text-white",
        inactive: "bg-indigo-700 text-white hover:bg-indigo-800",
    },
];

export const FRAME_STROKE: Record<
    Exclude<FrameValue, "none" | "rainbow">,
    { color: string; width: number }
> = {
    gold: { color: "gold", width: 10 },
    black: { color: "black", width: 15 },
    silver: { color: "silver", width: 10 },
    blue: { color: "blue", width: 15 },
    red: { color: "red", width: 15 },
    green: { color: "green", width: 15 },
    purple: { color: "purple", width: 15 },
    white: { color: "white", width: 15 },
    brown: { color: "brown", width: 10 },
    orange: { color: "orange", width: 10 },
    pink: { color: "#ec4899", width: 12 },
    teal: { color: "#14b8a6", width: 12 },
    diamond: { color: "lightblue", width: 12 },
    galaxy: { color: "darkblue", width: 12 },
};

export const PAPER_COLORS: Record<PaperValue, { label: string; hex: string; text: string }> = {
    white: { label: "Putih", hex: "#ffffff", text: "#171717" },
    cream: { label: "Krem", hex: "#fdf6e3", text: "#3f2d1d" },
    blush: { label: "Pink", hex: "#fce7f3", text: "#831843" },
    sky: { label: "Biru Langit", hex: "#e0f2fe", text: "#0c4a6e" },
    mint: { label: "Mint", hex: "#dcfce7", text: "#14532d" },
    lavender: { label: "Lavender", hex: "#ede9fe", text: "#4c1d95" },
    charcoal: { label: "Arang", hex: "#1f2937", text: "#f8fafc" },
};

export const PAPER_OPTIONS: PaperOption[] = (Object.keys(PAPER_COLORS) as PaperValue[]).map(
    (value) => ({
        value,
        hex: PAPER_COLORS[value].hex,
        text: PAPER_COLORS[value].text,
        label: PAPER_COLORS[value].label,
    })
);

export const CAPTION_FONT_FAMILY: Record<CaptionFont, string> = {
    bold: "'Trebuchet MS', 'Segoe UI', Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    handwriting: "'Segoe Print', 'Comic Sans MS', cursive",
    pixel: "'Lucida Console', 'Courier New', monospace",
    condensed: "Impact, 'Arial Narrow', sans-serif",
};

export const CAPTION_FONT_OPTIONS: { value: CaptionFont; label: string; preview: string }[] = [
    { value: "bold", label: "Bold Sans", preview: "font-sans font-black" },
    { value: "serif", label: "Editorial Serif", preview: "font-serif font-bold" },
    { value: "handwriting", label: "Handwriting", preview: "font-serif italic font-semibold" },
    { value: "pixel", label: "Retro Pixel", preview: "font-mono font-bold" },
    { value: "condensed", label: "Condensed", preview: "font-sans font-black uppercase tracking-tight" },
];

export const CAPTION_SIZE_SCALE: Record<CaptionSize, number> = {
    sm: 0.022,
    md: 0.028,
    lg: 0.036,
};

export const CAPTION_SIZE_OPTIONS: { value: CaptionSize; label: string }[] = [
    { value: "sm", label: "Kecil" },
    { value: "md", label: "Sedang" },
    { value: "lg", label: "Besar" },
];

export const CAPTION_COLOR_OPTIONS: {
    value: CaptionColor;
    label: string;
    hex: string | null;
}[] = [
    { value: "auto", label: "Auto", hex: null },
    { value: "ink", label: "Ink", hex: "#322b3f" },
    { value: "white", label: "Putih", hex: "#ffffff" },
    { value: "coral", label: "Coral", hex: "#e98e9e" },
    { value: "plum", label: "Plum", hex: "#8b5cf6" },
    { value: "sage", label: "Sage", hex: "#5f9c70" },
    { value: "gold", label: "Gold", hex: "#d99a1e" },
];

export const DATE_STYLE_OPTIONS: { value: DateStyle; label: string; hint: string }[] = [
    { value: "classic", label: "Klasik", hint: "Tanggal rapi di bawah caption" },
    { value: "digital", label: "Timestamp Digital", hint: "Oranye ala kamera digital 2000-an" },
    { value: "film", label: "Film Date", hint: "Tanggal kecil format film" },
    { value: "handwritten", label: "Tulisan Tangan", hint: "Miring ala catatan scrapbook" },
];

export const PRESET_OPTIONS: PresetOption[] = [
    {
        id: "korea4cut",
        label: "Korea 4-Cut",
        emoji: "🇰🇷",
        hint: "Bersih, cerah, ala booth Korea",
        template: "korea4cut",
        filter: "korea",
        frame: "none",
        paper: "white",
        captionFont: "bold",
        captionColor: "auto",
        captionSize: "md",
        dateStyle: "classic",
        decorationId: "none",
    },
    {
        id: "y2k",
        label: "Y2K CCD",
        emoji: "💿",
        hint: "Digicam 2000-an + timestamp oranye",
        template: "strip4",
        filter: "y2k",
        frame: "none",
        paper: "lavender",
        captionFont: "pixel",
        captionColor: "ink",
        captionSize: "md",
        dateStyle: "digital",
        decorationId: "sparkles",
    },
    {
        id: "film35",
        label: "35mm Film",
        emoji: "🎞️",
        hint: "Grain hangat + tanggal film",
        template: "strip3",
        filter: "film35",
        frame: "none",
        paper: "cream",
        captionFont: "serif",
        captionColor: "ink",
        captionSize: "md",
        dateStyle: "film",
        decorationId: "none",
    },
    {
        id: "instax",
        label: "Instax Polaroid",
        emoji: "🖼️",
        hint: "Polaroid pastel + tulisan tangan",
        template: "polaroid",
        filter: "instax",
        frame: "none",
        paper: "cream",
        captionFont: "handwriting",
        captionColor: "ink",
        captionSize: "md",
        dateStyle: "handwritten",
        decorationId: "none",
    },
    {
        id: "koran",
        label: "Koran",
        emoji: "📰",
        hint: "Headline koran hitam putih",
        template: "koran",
        filter: "koran",
        frame: "none",
        paper: "cream",
        captionFont: "serif",
        captionColor: "ink",
        captionSize: "md",
        dateStyle: "classic",
        decorationId: "none",
    },
    {
        id: "magazine",
        label: "Editorial Magazine",
        emoji: "🗞️",
        hint: "Cover majalah elegan ala flash",
        template: "magazine",
        filter: "flash",
        frame: "none",
        paper: "white",
        captionFont: "serif",
        captionColor: "ink",
        captionSize: "md",
        dateStyle: "classic",
        decorationId: "none",
    },
    {
        id: "photodump",
        label: "Photo Dump",
        emoji: "📸",
        hint: "Kolase scrapbook 5 foto",
        template: "photodump",
        filter: "soft",
        frame: "none",
        paper: "cream",
        captionFont: "handwriting",
        captionColor: "ink",
        captionSize: "sm",
        dateStyle: "handwritten",
        decorationId: "none",
    },
    {
        id: "vhs",
        label: "VHS 90s",
        emoji: "📼",
        hint: "Scanline retro + grid 2×2",
        template: "grid2x2",
        filter: "vhs",
        frame: "none",
        paper: "charcoal",
        captionFont: "pixel",
        captionColor: "white",
        captionSize: "sm",
        dateStyle: "digital",
        decorationId: "none",
    },
];
