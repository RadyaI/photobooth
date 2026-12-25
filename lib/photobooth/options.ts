import type {
    FilterOption,
    FilterValue,
    FrameOption,
    FrameValue,
    PaperOption,
    PaperValue,
    StickerOption,
} from "./types";

export const FILTER_OPTIONS: FilterOption[] = [
    { label: "Normal", value: "none" },
    { label: "Grayscale", value: "grayscale" },
    { label: "Sepia", value: "sepia" },
    { label: "Blur", value: "blur" },
    { label: "Bright", value: "brightness" },
    { label: "Contrast", value: "contrast" },
    { label: "Invert", value: "invert" },
    { label: "Saturate", value: "saturate" },
    { label: "Hue Rotate", value: "hue-rotate" },
    { label: "Shadow", value: "shadow" },
    { label: "Warm", value: "warm" },
    { label: "Cool", value: "cool" },
    { label: "Fade", value: "fade" },
    { label: "Vintage", value: "vintage" },
    { label: "Noir", value: "noir" },
    { label: "Dreamy", value: "dreamy" },
];

export const FILTER_CSS: Record<FilterValue, string> = {
    none: "none",
    grayscale: "grayscale(100%)",
    sepia: "sepia(100%)",
    blur: "blur(5px)",
    brightness: "brightness(1.5)",
    contrast: "contrast(1.8)",
    invert: "invert(100%)",
    saturate: "saturate(2)",
    "hue-rotate": "hue-rotate(90deg)",
    shadow: "none",
    warm: "sepia(30%) saturate(140%)",
    cool: "saturate(110%) brightness(1.05) hue-rotate(-10deg)",
    fade: "contrast(0.85) brightness(1.1) saturate(0.8)",
    vintage: "sepia(50%) contrast(1.15) brightness(1.05)",
    noir: "grayscale(100%) contrast(1.4) brightness(0.95)",
    dreamy: "blur(1px) brightness(1.15) saturate(1.2)",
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

export const STICKER_OPTIONS: StickerOption[] = [
    {
        label: "Tanpa Sticker",
        value: null,
        active: "border-gray-300 bg-gray-700 text-white",
        inactive: "bg-gray-600 text-white hover:bg-gray-500",
    },
    {
        label: "❤️ Love",
        value: "/heart.png",
        active: "border-red-300 bg-red-700 text-white",
        inactive: "bg-red-500 text-white hover:bg-red-600",
    },
    {
        label: "⭐ Star",
        value: "/star.png",
        active: "border-yellow-300 bg-yellow-700 text-white",
        inactive: "bg-yellow-500 text-white hover:bg-yellow-600",
    },
    {
        label: "🔥 Fire",
        value: "/fire.png",
        active: "border-orange-300 bg-orange-700 text-white",
        inactive: "bg-orange-500 text-white hover:bg-orange-600",
    },
    {
        label: "🎉 Party",
        value: "/party.png",
        active: "border-purple-300 bg-purple-700 text-white",
        inactive: "bg-purple-500 text-white hover:bg-purple-600",
    },
    {
        label: "😂 Laugh",
        value: "/laugh.png",
        active: "border-yellow-300 bg-yellow-700 text-white",
        inactive: "bg-yellow-500 text-white hover:bg-yellow-600",
    },
    {
        label: "💀 Skull",
        value: "/skull.png",
        active: "border-gray-300 bg-neutral-900 text-white",
        inactive: "bg-neutral-800 text-white hover:bg-neutral-700",
    },
    {
        label: "👑 King",
        value: "/crown.png",
        active: "border-yellow-300 bg-yellow-700 text-white",
        inactive: "bg-yellow-500 text-white hover:bg-yellow-600",
    },
    {
        label: "💎 Diamond",
        value: "/diamond.png",
        active: "border-blue-300 bg-blue-700 text-white",
        inactive: "bg-blue-500 text-white hover:bg-blue-600",
    },
    {
        label: "🎯 Target",
        value: "/target.png",
        active: "border-red-300 bg-red-700 text-white",
        inactive: "bg-red-500 text-white hover:bg-red-600",
    },
    {
        label: "💡 Idea",
        value: "/idea.png",
        active: "border-yellow-300 bg-yellow-700 text-white",
        inactive: "bg-yellow-500 text-white hover:bg-yellow-600",
    },
    {
        label: "🍀 Lucky",
        value: "/clover.png",
        active: "border-green-300 bg-green-700 text-white",
        inactive: "bg-green-500 text-white hover:bg-green-600",
    },
    {
        label: "☕ Coffee",
        value: "/coffee.png",
        active: "border-amber-400 bg-amber-800 text-white",
        inactive: "bg-amber-700 text-white hover:bg-amber-800",
    },
    {
        label: "🚀 Rocket",
        value: "/rocket.png",
        active: "border-gray-300 bg-gray-700 text-white",
        inactive: "bg-gray-600 text-white hover:bg-gray-500",
    },
    {
        label: "🎵 Music",
        value: "/music.png",
        active: "border-pink-300 bg-pink-700 text-white",
        inactive: "bg-pink-500 text-white hover:bg-pink-600",
    },
];
