"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { ChangeEvent, PointerEvent as ReactPointerEvent, ReactNode } from "react";
import Webcam from "react-webcam";
import { saveAs } from "file-saver";
import { DECORATIONS } from "@/components/decorations";
import {
    ArrowDoodle,
    DotsCluster,
    HeartDoodle,
    MarkerSwash,
    PencilUnderline,
    Sparkle,
    Squiggle,
    StarDoodle,
    TapeStrip,
} from "@/components/doodles";
import type {
    CaptionColor,
    CaptionFont,
    CaptionSize,
    DateStyle,
    FilterValue,
    FrameValue,
    Layout,
    PaperValue,
    Placement,
    PresetOption,
    StickerPlacement,
    TemplateId,
} from "@/lib/photobooth/types";
import {
    CAPTION_COLOR_OPTIONS,
    CAPTION_FONT_OPTIONS,
    CAPTION_SIZE_OPTIONS,
    DATE_STYLE_OPTIONS,
    FILTER_EFFECTS,
    FILTER_OPTIONS,
    FRAME_OPTIONS,
    PAPER_COLORS,
    PAPER_OPTIONS,
    PRESET_OPTIONS,
} from "@/lib/photobooth/options";
import { STICKER_OPTIONS } from "@/lib/photobooth/stickers";
import {
    TEMPLATE_OPTIONS,
    computeLayout,
    getDecorationPlacements,
} from "@/lib/photobooth/layouts";
import {
    GRAIN_BACKGROUND,
    buildOverlaySvg,
    getCanvasRadius,
    getDateText,
    previewFilterCss,
    renderPhotoStrip,
    renderStoryImage,
    svgToDataUri,
} from "@/lib/photobooth/render";
import { playBeep, playShutter } from "@/lib/photobooth/sound";

type TabId = "layout" | "filter" | "frame" | "sticker" | "dekorasi" | "teks";
type ExportFormat = "standard" | "story";

const TABS: { id: TabId; label: string; icon: string }[] = [
    { id: "layout", label: "Layout", icon: "🧩" },
    { id: "filter", label: "Filter", icon: "🎨" },
    { id: "frame", label: "Frame", icon: "🖼️" },
    { id: "sticker", label: "Sticker", icon: "😎" },
    { id: "dekorasi", label: "Dekorasi", icon: "✨" },
    { id: "teks", label: "Teks", icon: "✍️" },
];

const COUNTDOWN_OPTIONS = [
    { label: "Langsung", value: 0 },
    { label: "3 detik", value: 3 },
    { label: "5 detik", value: 5 },
    { label: "10 detik", value: 10 },
];

const pct = (value: number, total: number) => `${(value / total) * 100}%`;

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

const wait = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms));

const dataUrlToBlob = async (dataUrl: string): Promise<Blob> => {
    const response = await fetch(dataUrl);
    return response.blob();
};

const fitStickerToLayout = (
    sticker: StickerPlacement,
    from: Layout,
    to: Layout
): StickerPlacement => {
    const scale = Math.min(to.canvasW / from.canvasW, to.canvasH / from.canvasH);
    const size = clamp(sticker.size * scale, 32, Math.min(to.canvasW, to.canvasH) * 0.9);
    return {
        ...sticker,
        size,
        x: clamp(sticker.x * (to.canvasW / from.canvasW), 0, Math.max(0, to.canvasW - size)),
        y: clamp(sticker.y * (to.canvasH / from.canvasH), 0, Math.max(0, to.canvasH - size)),
    };
};

type DragKind = "sticker" | "decoration";
type DragMode = "move" | "resize";

interface DragState {
    kind: DragKind;
    index: number;
    mode: DragMode;
    pointerStartX: number;
    pointerStartY: number;
    origin: Placement;
    scale: number;
}

interface ActiveDrag {
    kind: DragKind;
    index: number;
    mode: DragMode;
}

interface OptionButtonProps {
    active: boolean;
    onClick: () => void;
    activeClass: string;
    inactiveClass: string;
    children: ReactNode;
    disabled?: boolean;
    title?: string;
}

function OptionButton({
    active,
    onClick,
    activeClass,
    inactiveClass,
    children,
    disabled,
    title,
}: OptionButtonProps) {
    return (
        <button
            type="button"
            title={title}
            onClick={onClick}
            disabled={disabled}
            className={`inline-flex items-center rounded-xl border-2 px-3.5 py-2 text-[13px] font-bold transition-all duration-150 hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-0.5 active:translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:translate-x-0 disabled:hover:translate-y-0 ${
                active
                    ? `border-ink text-ink shadow-[3px_3px_0_0_var(--color-ink)] ${activeClass}`
                    : `border-ink/25 bg-card/80 text-ink/60 shadow-[2px_2px_0_0_rgba(50,43,63,0.16)] hover:border-ink hover:text-ink ${inactiveClass}`
            }`}
        >
            {children}
        </button>
    );
}

function SectionTitle({ children, right }: { children: ReactNode; right?: ReactNode }) {
    return (
        <div className="mb-3 flex items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 text-[11px] font-black uppercase tracking-[0.18em] text-ink/70">
                <span className="inline-block h-2.5 w-2.5 rounded-[3px] border-2 border-ink bg-coral" />
                {children}
            </h2>
            {right}
        </div>
    );
}

function BentoCard({
    children,
    className = "",
    fill = "bg-card",
}: {
    children: ReactNode;
    className?: string;
    fill?: string;
}) {
    return (
        <div className={`rounded-2xl border-2 border-ink ${fill} p-3.5 shadow-[4px_4px_0_0_var(--color-ink)] ${className}`}>
            {children}
        </div>
    );
}

function FilterOverlay({ value }: { value: FilterValue }) {
    const effect = FILTER_EFFECTS[value];
    if (!effect.grain && !effect.vignette && !effect.scanlines && !effect.glow) return null;

    return (
        <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
            {effect.glow ? (
                <div
                    className="absolute inset-0"
                    style={{
                        opacity: Math.min(0.7, effect.glow * 1.4),
                        background:
                            "radial-gradient(ellipse at 50% 38%, rgba(255,244,214,0.85) 0%, rgba(255,244,214,0) 62%)",
                        mixBlendMode: "screen",
                    }}
                />
            ) : null}
            {effect.vignette ? (
                <div
                    className="absolute inset-0"
                    style={{
                        opacity: effect.vignette,
                        background:
                            "radial-gradient(ellipse at center, rgba(0,0,0,0) 46%, rgba(0,0,0,0.88) 100%)",
                    }}
                />
            ) : null}
            {effect.scanlines ? (
                <div
                    className="absolute inset-0"
                    style={{
                        opacity: Math.min(0.6, effect.scanlines * 2.25),
                        background:
                            "repeating-linear-gradient(to bottom, rgba(0,0,0,0.55) 0px, rgba(0,0,0,0.55) 1.5px, rgba(0,0,0,0) 1.5px, rgba(0,0,0,0) 4px)",
                    }}
                />
            ) : null}
            {effect.grain ? (
                <div
                    className="absolute inset-0"
                    style={{
                        opacity: Math.min(0.62, effect.grain * 1.9),
                        backgroundImage: GRAIN_BACKGROUND,
                        backgroundSize: "150px 150px",
                        backgroundRepeat: "repeat",
                        mixBlendMode: "overlay",
                    }}
                />
            ) : null}
        </div>
    );
}

export default function PhotoBooth() {
    const webcamRef = useRef<Webcam | null>(null);
    const timersRef = useRef<number[]>([]);
    const messageTimerRef = useRef<number | null>(null);
    const fileInputRef = useRef<HTMLInputElement | null>(null);
    const previewRef = useRef<HTMLDivElement | null>(null);
    const dragRef = useRef<DragState | null>(null);
    const sessionIdRef = useRef(0);
    const capturingRef = useRef(false);
    const stickerIdRef = useRef(0);

    const [template, setTemplate] = useState<TemplateId>("strip3");
    const layout = useMemo(() => computeLayout(template), [template]);
    const [shots, setShots] = useState<(string | null)[]>(() =>
        Array(computeLayout("strip3").slots.length).fill(null)
    );
    const [stickers, setStickers] = useState<StickerPlacement[]>([]);
    const [decorationPlacements, setDecorationPlacements] = useState<Placement[]>(() =>
        getDecorationPlacements(computeLayout("strip3"))
    );
    const [activeDrag, setActiveDrag] = useState<ActiveDrag | null>(null);
    const [filter, setFilter] = useState<FilterValue>("none");
    const [frame, setFrame] = useState<FrameValue>("none");
    const [paper, setPaper] = useState<PaperValue>("white");
    const [decorationId, setDecorationId] = useState("none");
    const [customSticker, setCustomSticker] = useState<string | null>(null);
    const [caption, setCaption] = useState("");
    const [captionFont, setCaptionFont] = useState<CaptionFont>("bold");
    const [captionColor, setCaptionColor] = useState<CaptionColor>("auto");
    const [captionSize, setCaptionSize] = useState<CaptionSize>("md");
    const [dateStyle, setDateStyle] = useState<DateStyle>("classic");
    const [showDate, setShowDate] = useState(true);
    const [countdownSeconds, setCountdownSeconds] = useState(3);
    const [countdown, setCountdown] = useState(0);
    const [isCapturing, setIsCapturing] = useState(false);
    const [mirrored, setMirrored] = useState(true);
    const [facingMode, setFacingMode] = useState<"user" | "environment">("user");
    const [cameraReady, setCameraReady] = useState(false);
    const [cameraError, setCameraError] = useState<string | null>(null);
    const [flash, setFlash] = useState(false);
    const [activeTab, setActiveTab] = useState<TabId>("layout");
    const [dateText, setDateText] = useState("");
    const [result, setResult] = useState<string | null>(null);
    const [rendering, setRendering] = useState(false);
    const [resultDismissed, setResultDismissed] = useState(false);
    const [exportFormat, setExportFormat] = useState<ExportFormat>("standard");
    const [storyResult, setStoryResult] = useState<string | null>(null);
    const [storyRendering, setStoryRendering] = useState(false);
    const [storyError, setStoryError] = useState<string | null>(null);
    const [actionMessage, setActionMessage] = useState<string | null>(null);

    const selectedDecoration = useMemo(
        () => DECORATIONS.find((decoration) => decoration.id === decorationId) ?? null,
        [decorationId]
    );
    const activeFilterOption =
        FILTER_OPTIONS.find((option) => option.value === filter) ?? FILTER_OPTIONS[0];
    const videoConstraints = useMemo(
        () => ({
            facingMode,
            width: { ideal: 1280 },
            height: { ideal: 720 },
        }),
        [facingMode]
    );

    const activePreset = useMemo(
        () =>
            PRESET_OPTIONS.find(
                (preset) =>
                    preset.template === template &&
                    preset.filter === filter &&
                    preset.frame === frame &&
                    preset.paper === paper &&
                    preset.captionFont === captionFont &&
                    preset.captionColor === captionColor &&
                    preset.captionSize === captionSize &&
                    preset.dateStyle === dateStyle &&
                    preset.decorationId === decorationId
            ) ?? null,
        [
            template,
            filter,
            frame,
            paper,
            captionFont,
            captionColor,
            captionSize,
            dateStyle,
            decorationId,
        ]
    );

    const filterCss = previewFilterCss(filter);
    const activeSlotIndex = shots.findIndex((shot) => shot === null);
    const filledCount = shots.filter((shot) => shot !== null).length;
    const allFilled = filledCount === shots.length && shots.length > 0;
    const webcamSlot = layout.slots[activeSlotIndex === -1 ? 0 : activeSlotIndex];
    const shadowedLayout = layout.variant === "photodump" || layout.variant === "polaroid";

    useEffect(() => {
        setDateText(getDateText(dateStyle));
    }, [dateStyle]);

    useEffect(() => {
        const timers = timersRef.current;
        const messageTimer = messageTimerRef.current;
        return () => {
            sessionIdRef.current += 1;
            capturingRef.current = false;
            timers.forEach((id) => clearTimeout(id));
            if (messageTimer) clearTimeout(messageTimer);
        };
    }, []);

    useEffect(() => {
        if (!allFilled) setResultDismissed(false);
    }, [allFilled]);

    useEffect(() => {
        if (!allFilled) {
            setResult(null);
            setRendering(false);
            return;
        }

        let cancelled = false;
        const timer = window.setTimeout(() => {
            setRendering(true);
            renderPhotoStrip({
                shots,
                filter,
                frame,
                paper,
                layout,
                decorationSvg: selectedDecoration?.svg ?? null,
                decorationPlacements,
                stickers,
                caption,
                captionFont,
                captionColor,
                captionSize,
                dateStyle,
                showDate,
            })
                .then((url) => {
                    if (!cancelled) setResult(url);
                })
                .catch((error) => {
                    console.error(error);
                    if (!cancelled) setResult(null);
                })
                .finally(() => {
                    if (!cancelled) setRendering(false);
                });
        }, 150);

        return () => {
            cancelled = true;
            window.clearTimeout(timer);
        };
    }, [
        allFilled,
        shots,
        filter,
        frame,
        paper,
        layout,
        selectedDecoration,
        decorationPlacements,
        stickers,
        caption,
        captionFont,
        captionColor,
        captionSize,
        dateStyle,
        showDate,
    ]);

    useEffect(() => {
        if (!activeDrag) return;

        const handleMove = (event: PointerEvent) => {
            const drag = dragRef.current;
            if (!drag) return;

            const dx = (event.clientX - drag.pointerStartX) * drag.scale;
            const dy = (event.clientY - drag.pointerStartY) * drag.scale;
            const maxSize = Math.min(layout.canvasW, layout.canvasH) * 0.9;

            const apply = (placement: Placement): Placement => {
                if (drag.mode === "move") {
                    return {
                        ...placement,
                        x: clamp(
                            drag.origin.x + dx,
                            0,
                            Math.max(0, layout.canvasW - placement.size)
                        ),
                        y: clamp(
                            drag.origin.y + dy,
                            0,
                            Math.max(0, layout.canvasH - placement.size)
                        ),
                    };
                }
                const newSize = clamp(drag.origin.size + Math.max(dx, dy), 32, maxSize);
                return {
                    ...placement,
                    size: newSize,
                    x: clamp(drag.origin.x, 0, Math.max(0, layout.canvasW - newSize)),
                    y: clamp(drag.origin.y, 0, Math.max(0, layout.canvasH - newSize)),
                };
            };

            if (drag.kind === "sticker") {
                setStickers((prev) =>
                    prev.map((placement, index) =>
                        index === drag.index ? { ...placement, ...apply(placement) } : placement
                    )
                );
            } else {
                setDecorationPlacements((prev) =>
                    prev.map((placement, index) =>
                        index === drag.index ? apply(placement) : placement
                    )
                );
            }
        };

        const handleUp = () => {
            dragRef.current = null;
            setActiveDrag(null);
        };

        window.addEventListener("pointermove", handleMove);
        window.addEventListener("pointerup", handleUp);
        window.addEventListener("pointercancel", handleUp);

        return () => {
            window.removeEventListener("pointermove", handleMove);
            window.removeEventListener("pointerup", handleUp);
            window.removeEventListener("pointercancel", handleUp);
        };
    }, [activeDrag, layout.canvasW, layout.canvasH]);

    const startDrag =
        (kind: DragKind, index: number, mode: DragMode) =>
        (event: ReactPointerEvent<HTMLElement>) => {
            if (event.pointerType === "mouse" && event.button !== 0) return;
            const rect = previewRef.current?.getBoundingClientRect();
            if (!rect || rect.width === 0) return;

            const placements = kind === "sticker" ? stickers : decorationPlacements;
            const origin = placements[index];
            if (!origin) return;

            event.preventDefault();
            event.stopPropagation();

            dragRef.current = {
                kind,
                index,
                mode,
                pointerStartX: event.clientX,
                pointerStartY: event.clientY,
                origin,
                scale: layout.canvasW / rect.width,
            };
            setActiveDrag({ kind, index, mode });
        };

    const resetPlacements = () => {
        dragRef.current = null;
        setActiveDrag(null);
        setStickers([]);
        setDecorationPlacements(getDecorationPlacements(layout));
    };

    const addSticker = (src: string) => {
        if (isCapturing) return;
        const size = Math.round(Math.min(layout.canvasW, layout.canvasH) * 0.17);
        setStickers((prev) => {
            if (prev.length >= 16) return prev;
            const index = prev.length;
            const col = index % 3;
            const row = Math.floor(index / 3) % 4;
            const x = clamp(
                layout.canvasW * (0.27 + col * 0.23) - size * 0.5,
                0,
                Math.max(0, layout.canvasW - size)
            );
            const y = clamp(
                layout.canvasH * (0.29 + row * 0.11) - size * 0.5,
                0,
                Math.max(0, layout.canvasH - size)
            );
            return [
                ...prev,
                {
                    id: `sticker-${++stickerIdRef.current}`,
                    src,
                    x,
                    y,
                    size,
                },
            ];
        });
    };

    const removeSticker = (id: string) => {
        dragRef.current = null;
        setActiveDrag(null);
        setStickers((prev) => prev.filter((sticker) => sticker.id !== id));
    };

    const clearStickers = () => {
        dragRef.current = null;
        setActiveDrag(null);
        setStickers([]);
    };

    const capture = useCallback(async (): Promise<boolean> => {
        const imageSrc = webcamRef.current?.getScreenshot();
        if (!imageSrc) return false;

        playShutter();
        setFlash(true);
        const flashTimer = window.setTimeout(() => setFlash(false), 160);
        timersRef.current.push(flashTimer);

        setShots((prev) => {
            if (!prev.includes(null)) return prev;
            const next = [...prev];
            const emptyIndex = next.findIndex((shot) => shot === null);
            next[emptyIndex] = imageSrc;
            return next;
        });
        return true;
    }, []);

    const cancelSession = () => {
        sessionIdRef.current += 1;
        capturingRef.current = false;
        setCountdown(0);
        setIsCapturing(false);
    };

    const startSession = async () => {
        if (capturingRef.current) return;

        const pending = shots.filter((shot) => shot === null).length;
        if (pending === 0) {
            alert("Semua slot sudah terisi. Hapus salah satu foto atau ganti template.");
            return;
        }

        if (!cameraReady) {
            alert("Kamera belum siap. Tunggu sebentar atau izinkan akses kamera.");
            return;
        }

        capturingRef.current = true;
        const sessionId = ++sessionIdRef.current;
        setIsCapturing(true);
        setResultDismissed(false);

        try {
            for (let shotNumber = 0; shotNumber < pending; shotNumber++) {
                if (sessionIdRef.current !== sessionId) return;

                if (countdownSeconds > 0) {
                    for (let remaining = countdownSeconds; remaining >= 1; remaining--) {
                        if (sessionIdRef.current !== sessionId) return;
                        setCountdown(remaining);
                        playBeep(640, 0.09);
                        await wait(1000);
                    }
                    setCountdown(0);
                }

                if (sessionIdRef.current !== sessionId) return;
                const ok = await capture();
                if (!ok) {
                    alert("Gagal mengambil foto. Pastikan kamera aktif lalu coba lagi.");
                    return;
                }

                if (shotNumber < pending - 1) {
                    await wait(700);
                }
            }
        } finally {
            if (sessionIdRef.current === sessionId) {
                capturingRef.current = false;
                setCountdown(0);
                setIsCapturing(false);
            }
        }
    };

    const removeShot = (index: number) => {
        if (isCapturing) return;
        setShots((prev) => prev.map((shot, i) => (i === index ? null : shot)));
    };

    const clearShots = () => {
        if (isCapturing) return;
        setShots((prev) => prev.map(() => null));
        setResult(null);
        setStoryResult(null);
    };

    const changeTemplate = (nextTemplate: TemplateId) => {
        if (isCapturing || nextTemplate === template) return;
        const nextLayout = computeLayout(nextTemplate);
        dragRef.current = null;
        setActiveDrag(null);
        setTemplate(nextTemplate);
        setShots((prev) =>
            Array.from({ length: nextLayout.slots.length }, (_, index) => prev[index] ?? null)
        );
        setStickers((prev) =>
            prev.map((sticker) => fitStickerToLayout(sticker, layout, nextLayout))
        );
        setDecorationPlacements(getDecorationPlacements(nextLayout));
        setResult(null);
        setStoryResult(null);
    };

    const applyPreset = (preset: PresetOption) => {
        if (isCapturing) return;
        const nextLayout = computeLayout(preset.template);
        if (preset.template !== template) {
            dragRef.current = null;
            setActiveDrag(null);
            setTemplate(preset.template);
            setShots((prev) =>
                Array.from({ length: nextLayout.slots.length }, (_, index) => prev[index] ?? null)
            );
            setStickers((prev) =>
                prev.map((sticker) => fitStickerToLayout(sticker, layout, nextLayout))
            );
            setDecorationPlacements(getDecorationPlacements(nextLayout));
            setResult(null);
            setStoryResult(null);
        }
        setFilter(preset.filter);
        setFrame(preset.frame);
        setPaper(preset.paper);
        setCaptionFont(preset.captionFont);
        setCaptionColor(preset.captionColor);
        setCaptionSize(preset.captionSize);
        setDateStyle(preset.dateStyle);
        setDecorationId(preset.decorationId);
    };

    const handleUserMedia = () => {
        setCameraReady(true);
        setCameraError(null);
    };

    const handleUserMediaError = (error: string | DOMException) => {
        setCameraReady(false);
        setCameraError(
            typeof error === "string"
                ? error
                : error.message || "Kamera tidak dapat diakses."
        );
    };

    const handleStickerUpload = (event: ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;
        if (!file.type.startsWith("image/")) {
            alert("File harus berupa gambar.");
            return;
        }
        const reader = new FileReader();
        reader.onload = () => {
            if (typeof reader.result === "string") {
                setCustomSticker(reader.result);
                addSticker(reader.result);
            }
        };
        reader.readAsDataURL(file);
        event.target.value = "";
    };

    const getExportFileName = (format: ExportFormat = "standard") =>
        `photobooth-${format === "story" ? "story-" : ""}${Date.now()}.png`;

    const showActionMessage = (message: string) => {
        setActionMessage(message);
        if (messageTimerRef.current) window.clearTimeout(messageTimerRef.current);
        messageTimerRef.current = window.setTimeout(() => setActionMessage(null), 3600);
    };

    const downloadStandard = () => {
        if (!result) return;
        saveAs(result, getExportFileName("standard"));
    };

    const overlaySvg = useMemo(
        () =>
            buildOverlaySvg({
                layout,
                frame,
                paper,
                caption,
                captionFont,
                captionColor,
                captionSize,
                dateStyle,
                dateText,
                showDate,
            }),
        [
            layout,
            frame,
            paper,
            caption,
            captionFont,
            captionColor,
            captionSize,
            dateStyle,
            dateText,
            showDate,
        ]
    );

    const previewAspect = layout.canvasW / layout.canvasH;
    const canvasRadius = getCanvasRadius(layout);
    const previewRadius = `${pct(canvasRadius, layout.canvasW)} / ${pct(canvasRadius, layout.canvasH)}`;
    const showResultModal =
        allFilled && !!result && !rendering && !isCapturing && !resultDismissed;

    useEffect(() => {
        if (!result || exportFormat !== "story" || resultDismissed || isCapturing) {
            setStoryRendering(false);
            if (!result || exportFormat !== "story") {
                setStoryResult(null);
                setStoryError(null);
            }
            return;
        }

        let cancelled = false;
        setStoryRendering(true);
        setStoryError(null);
        setStoryResult(null);
        const timer = window.setTimeout(() => {
            renderStoryImage(result)
                .then((url) => {
                    if (!cancelled) setStoryResult(url);
                })
                .catch((error) => {
                    console.error(error);
                    if (!cancelled) {
                        setStoryError("Gagal menyiapkan format Story. Coba format Standar dulu ya.");
                    }
                })
                .finally(() => {
                    if (!cancelled) setStoryRendering(false);
                });
        }, 60);

        return () => {
            cancelled = true;
            window.clearTimeout(timer);
        };
    }, [result, exportFormat, resultDismissed, isCapturing]);

    const exportData = exportFormat === "story" ? storyResult : result;
    const exportBusy = rendering || (exportFormat === "story" && storyRendering);
    const exportDisabled = !exportData || exportBusy;

    const downloadExport = () => {
        if (!exportData) return;
        saveAs(exportData, getExportFileName(exportFormat));
    };

    const shareExport = async () => {
        if (!exportData) return;
        const fileName = getExportFileName(exportFormat);

        try {
            const blob = await dataUrlToBlob(exportData);
            const file = new File([blob], fileName, { type: blob.type || "image/png" });
            if (
                typeof navigator !== "undefined" &&
                typeof navigator.share === "function" &&
                typeof navigator.canShare === "function" &&
                navigator.canShare({ files: [file] })
            ) {
                try {
                    await navigator.share({
                        files: [file],
                        title: "Snap & Edit PhotoBooth",
                        text:
                            exportFormat === "story"
                                ? "Hasil photobooth — siap buat story 📸"
                                : "Hasil photobooth 📸",
                    });
                    return;
                } catch (error) {
                    if ((error as DOMException | undefined)?.name === "AbortError") return;
                    console.error(error);
                }
            }
            saveAs(exportData, fileName);
            showActionMessage("Share native belum tersedia — hasil diunduh otomatis.");
        } catch (error) {
            console.error(error);
            saveAs(exportData, fileName);
            showActionMessage("Share gagal — hasil diunduh otomatis.");
        }
    };

    const copyExport = async () => {
        if (!exportData) return;
        try {
            const blob = await dataUrlToBlob(exportData);
            if (
                typeof ClipboardItem === "undefined" ||
                typeof navigator.clipboard?.write !== "function"
            ) {
                throw new Error("Clipboard image tidak didukung browser ini");
            }
            await navigator.clipboard.write([
                new ClipboardItem({ [blob.type || "image/png"]: blob }),
            ]);
            showActionMessage("Gambar tersalin! Tinggal tempel di chat atau story ✨");
        } catch (error) {
            console.error(error);
            saveAs(exportData, getExportFileName(exportFormat));
            showActionMessage("Browser belum mendukung copy gambar — hasil diunduh otomatis.");
        }
    };

    const retakeSession = () => {
        if (isCapturing) return;
        setShots((prev) => prev.map(() => null));
        setResult(null);
        setStoryResult(null);
        setStoryError(null);
        setActionMessage(null);
        setResultDismissed(false);
    };

    const renderOverlayItem = (
        kind: DragKind,
        index: number,
        placement: Placement,
        src: string,
        key: string,
        onRemove?: () => void
    ) => {
        const isActive = activeDrag?.kind === kind && activeDrag.index === index;
        return (
            <div
                key={key}
                onPointerDown={startDrag(kind, index, "move")}
                title="Geser posisi, tarik titik pink di pojok untuk ubah ukuran"
                className={`group absolute z-20 cursor-move touch-none select-none rounded-lg ${
                    isActive ? "ring-2 ring-ink ring-offset-2" : ""
                }`}
                style={{
                    left: pct(placement.x, layout.canvasW),
                    top: pct(placement.y, layout.canvasH),
                    width: pct(placement.size, layout.canvasW),
                    height: pct(placement.size, layout.canvasH),
                }}
            >
                <img
                    src={src}
                    alt=""
                    aria-hidden
                    draggable={false}
                    className="pointer-events-none h-full w-full object-contain drop-shadow-[0_3px_3px_rgba(50,43,63,0.18)]"
                />
                {onRemove && (
                    <button
                        type="button"
                        aria-label="Hapus sticker"
                        title="Hapus sticker"
                        onPointerDown={(event) => {
                            event.preventDefault();
                            event.stopPropagation();
                        }}
                        onClick={(event) => {
                            event.stopPropagation();
                            onRemove();
                        }}
                        className={`absolute -left-2 -top-2 z-30 flex h-6 w-6 items-center justify-center rounded-full border-2 border-ink bg-card text-[10px] font-black text-ink shadow-[2px_2px_0_0_var(--color-ink)] transition-all hover:-translate-y-0.5 hover:bg-coral ${
                            isActive ? "opacity-100" : "opacity-100 sm:opacity-0 sm:group-hover:opacity-100"
                        }`}
                    >
                        ✕
                    </button>
                )}
                <button
                    type="button"
                    aria-label="Ubah ukuran"
                    onPointerDown={startDrag(kind, index, "resize")}
                    className={`absolute -bottom-2 -right-2 flex h-7 w-7 cursor-nwse-resize touch-none items-center justify-center rounded-full transition-opacity duration-150 ${
                        isActive ? "opacity-100" : "opacity-100 sm:opacity-0 sm:group-hover:opacity-100"
                    }`}
                >
                    <span className="block h-3.5 w-3.5 rounded-full border-2 border-ink bg-coral shadow-[2px_2px_0_0_rgba(50,43,63,0.35)]" />
                </button>
            </div>
        );
    };

    return (
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-9 px-4 pb-16 pt-8 sm:px-6 lg:flex-row lg:items-start lg:gap-10 lg:pt-12">
            {/* Kolom kiri: live preview + kontrol */}
            <div className="flex w-full flex-col items-center gap-6 lg:sticky lg:top-6 lg:w-[min(46%,30rem)] lg:shrink-0">
                <header className="relative flex w-full flex-col items-center gap-2.5 pt-1 text-center">
                    <StarDoodle className="absolute -left-1 top-0 h-9 w-9 rotate-[-14deg] text-butter" />
                    <Sparkle className="absolute right-1 top-14 h-7 w-7 rotate-12 text-coral/70" />
                    <DotsCluster className="absolute -left-3 top-28 h-12 w-12 text-plum/50" />

                    <span className="brutal-card-sm inline-flex -rotate-2 items-center gap-2 rounded-full bg-butter px-4 py-1.5 text-[11px] font-black uppercase tracking-[0.18em] text-ink">
                        ✦ Photobooth online
                    </span>
                    <div className="relative mt-1">
                        <h1 className="text-4xl font-black tracking-tight text-ink sm:text-5xl">
                            Snap &amp; Edit
                        </h1>
                        <MarkerSwash className="absolute -bottom-3 left-1/2 h-6 w-52 -translate-x-1/2 text-coral/70" />
                    </div>
                    <p className="mt-2 max-w-xs text-sm font-medium text-muted">
                        Pose, jepret, pilih vibe — hasilnya langsung siap di-share ✨
                    </p>
                    <div className="mt-1 flex flex-wrap justify-center gap-2 text-[11px] font-bold text-ink">
                        <span className="brutal-card-sm -rotate-2 rounded-lg bg-butter px-2.5 py-1.5">
                            ⚡ Auto sesi
                        </span>
                        <span className="brutal-card-sm rotate-1 rounded-lg bg-babyblue px-2.5 py-1.5">
                            🎨 11 filter film
                        </span>
                        <span className="brutal-card-sm -rotate-1 rounded-lg bg-mint px-2.5 py-1.5">
                            🧩 9 template
                        </span>
                        <span className="brutal-card-sm rotate-2 rounded-lg bg-blush px-2.5 py-1.5">
                            📱 Export 9:16
                        </span>
                    </div>
                </header>

                <div className="relative mt-2 flex w-full justify-center">
                    <TapeStrip className="-top-4 left-5 z-30 -rotate-[7deg]" color="#f8ebb8" />
                    <TapeStrip className="-top-4 right-5 z-30 rotate-[6deg]" color="#e7dff8" />
                    <div
                        ref={previewRef}
                        className="relative w-full overflow-hidden border-2 border-ink bg-card shadow-[6px_6px_0_0_var(--color-ink)]"
                        style={{
                            aspectRatio: `${layout.canvasW} / ${layout.canvasH}`,
                            maxWidth: `calc(68vh * ${previewAspect})`,
                            backgroundColor: PAPER_COLORS[paper].hex,
                            borderRadius: previewRadius,
                        }}
                    >
                        {layout.slots.map((slot, index) => {
                            const shot = shots[index];
                            const hasVisual = !!shot || index === activeSlotIndex;
                            return (
                                <div
                                    key={index}
                                    className="absolute overflow-hidden"
                                    style={{
                                        left: pct(slot.x, layout.canvasW),
                                        top: pct(slot.y, layout.canvasH),
                                        width: pct(slot.w, layout.canvasW),
                                        height: pct(slot.h, layout.canvasH),
                                        transform: slot.rotate
                                            ? `rotate(${slot.rotate}deg)`
                                            : undefined,
                                        boxShadow:
                                            hasVisual && shadowedLayout
                                                ? "0 8px 18px rgba(50,43,63,0.18)"
                                                : undefined,
                                    }}
                                >
                                    {shot ? (
                                        <>
                                            <img
                                                src={shot}
                                                alt={`Foto ${index + 1}`}
                                                className="h-full w-full object-cover"
                                                style={{ filter: filterCss }}
                                            />
                                            <FilterOverlay value={filter} />
                                            <button
                                                type="button"
                                                onClick={() => removeShot(index)}
                                                disabled={isCapturing}
                                                aria-label={`Hapus foto ${index + 1}`}
                                                className="absolute right-1.5 top-1.5 z-30 flex h-6 w-6 items-center justify-center rounded-full border-2 border-ink bg-card text-[10px] font-black text-ink shadow-[2px_2px_0_0_var(--color-ink)] transition-transform hover:-translate-y-0.5 hover:bg-coral disabled:opacity-50"
                                            >
                                                ✕
                                            </button>
                                        </>
                                    ) : (
                                        <div className="flex h-full w-full items-center justify-center rounded-lg border-2 border-dashed border-ink/30 bg-ink/[0.04] text-xs font-black text-ink/35">
                                            {index + 1}
                                        </div>
                                    )}
                                </div>
                            );
                        })}

                        <div
                            className="absolute overflow-hidden transition-all duration-200"
                            style={{
                                left: pct(webcamSlot.x, layout.canvasW),
                                top: pct(webcamSlot.y, layout.canvasH),
                                width: pct(webcamSlot.w, layout.canvasW),
                                height: pct(webcamSlot.h, layout.canvasH),
                                transform: webcamSlot.rotate
                                    ? `rotate(${webcamSlot.rotate}deg)`
                                    : undefined,
                                visibility: activeSlotIndex === -1 ? "hidden" : "visible",
                                boxShadow: shadowedLayout
                                    ? "0 8px 18px rgba(50,43,63,0.18)"
                                    : undefined,
                            }}
                        >
                            <div className="relative h-full w-full">
                                <div className="h-full w-full" style={{ filter: filterCss }}>
                                    <Webcam
                                        ref={webcamRef}
                                        audio={false}
                                        mirrored={mirrored}
                                        forceScreenshotSourceSize
                                        screenshotFormat="image/png"
                                        screenshotQuality={1}
                                        videoConstraints={videoConstraints}
                                        onUserMedia={handleUserMedia}
                                        onUserMediaError={handleUserMediaError}
                                        className="h-full w-full object-cover"
                                    />
                                </div>
                                <FilterOverlay value={filter} />
                            </div>
                        </div>

                        {overlaySvg && (
                            <img
                                src={svgToDataUri(overlaySvg)}
                                alt=""
                                aria-hidden
                                className="pointer-events-none absolute inset-0 z-10 h-full w-full"
                            />
                        )}

                        {stickers.map((sticker, index) =>
                            renderOverlayItem(
                                "sticker",
                                index,
                                sticker,
                                sticker.src,
                                sticker.id,
                                () => removeSticker(sticker.id)
                            )
                        )}

                        {selectedDecoration &&
                            decorationPlacements.map((placement, index) =>
                                renderOverlayItem(
                                    "decoration",
                                    index,
                                    placement,
                                    selectedDecoration.dataUri,
                                    `deco-${index}`
                                )
                            )}

                        <div
                            className={`pointer-events-none absolute inset-0 z-40 bg-white transition-opacity duration-150 ${
                                flash ? "opacity-80" : "opacity-0"
                            }`}
                        />

                        {countdown > 0 && (
                            <div className="pointer-events-none absolute inset-0 z-40 flex items-center justify-center bg-ink/25">
                                <span className="animate-pulse rotate-3 rounded-3xl border-[3px] border-ink bg-butter px-8 py-4 text-7xl font-black text-ink shadow-[6px_6px_0_0_var(--color-ink)]">
                                    {countdown}
                                </span>
                            </div>
                        )}
                    </div>
                </div>

                {cameraError && (
                    <p className="w-full rounded-xl border-2 border-ink bg-peach px-4 py-2.5 text-center text-sm font-semibold text-ink shadow-[3px_3px_0_0_var(--color-ink)]">
                        ⚠️ {cameraError} Pastikan izin kamera aktif, lalu muat ulang halaman.
                    </p>
                )}
                {!cameraReady && !cameraError && (
                    <p className="animate-pulse rounded-full border-2 border-ink bg-card px-4 py-1.5 text-center text-xs font-bold text-ink shadow-[2px_2px_0_0_var(--color-ink)]">
                        ✦ Menyiapkan kamera...
                    </p>
                )}

                <div className="relative flex w-full flex-wrap items-center justify-center gap-2.5 rounded-2xl border-2 border-ink bg-card p-3.5 shadow-[4px_4px_0_0_var(--color-ink)]">
                    <Squiggle className="absolute -right-7 -top-6 hidden h-10 w-24 rotate-12 text-coral/60 sm:block" />
                    <button
                        type="button"
                        onClick={() => void startSession()}
                        disabled={isCapturing || !!cameraError || !cameraReady || allFilled}
                        className="brutal-btn inline-flex items-center gap-2 rounded-xl bg-coral px-6 py-3 text-base font-black text-ink"
                    >
                        {isCapturing
                            ? "Mengambil..."
                            : allFilled
                              ? "Semua Slot Terisi ✓"
                              : filledCount === 0
                                ? `Mulai Sesi 📸 (${shots.length} foto)`
                                : `Lanjut Jepret 📸 (${shots.length - filledCount} foto lagi)`}
                    </button>

                    {isCapturing && (
                        <button
                            type="button"
                            onClick={cancelSession}
                            className="brutal-btn rounded-xl bg-card px-4 py-3 text-sm font-bold text-ink"
                        >
                            ⏹ Batalkan
                        </button>
                    )}

                    <select
                        value={countdownSeconds}
                        onChange={(event) => setCountdownSeconds(Number(event.target.value))}
                        disabled={isCapturing}
                        aria-label="Pilihan countdown"
                        className="rounded-xl border-2 border-ink bg-butter px-3.5 py-2.5 text-sm font-bold text-ink shadow-[3px_3px_0_0_var(--color-ink)] outline-none transition focus:bg-card disabled:opacity-45 [&>option]:bg-card"
                    >
                        {COUNTDOWN_OPTIONS.map((option) => (
                            <option key={option.value} value={option.value}>
                                ⏱️ {option.label}
                            </option>
                        ))}
                    </select>

                    <button
                        type="button"
                        onClick={() => setMirrored((prev) => !prev)}
                        className={`rounded-xl border-2 px-4 py-2.5 text-sm font-bold transition-all duration-150 hover:-translate-y-0.5 active:translate-y-0.5 ${
                            mirrored
                                ? "border-ink bg-mint text-ink shadow-[3px_3px_0_0_var(--color-ink)]"
                                : "border-ink/25 bg-card text-ink/60 shadow-[2px_2px_0_0_rgba(50,43,63,0.16)] hover:border-ink hover:text-ink"
                        }`}
                    >
                        🪞 Mirror {mirrored ? "On" : "Off"}
                    </button>

                    <button
                        type="button"
                        onClick={() =>
                            setFacingMode((prev) => (prev === "user" ? "environment" : "user"))
                        }
                        disabled={isCapturing || !!cameraError}
                        className="rounded-xl border-2 border-ink/25 bg-babyblue px-4 py-2.5 text-sm font-bold text-ink shadow-[2px_2px_0_0_rgba(50,43,63,0.16)] transition-all duration-150 hover:-translate-y-0.5 hover:border-ink active:translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-45"
                    >
                        🔄 Ganti Kamera
                    </button>

                    {filledCount > 0 && (
                        <button
                            type="button"
                            onClick={clearShots}
                            disabled={isCapturing}
                            className="rounded-xl border-2 border-ink/25 bg-card px-4 py-2.5 text-sm font-bold text-ink/70 shadow-[2px_2px_0_0_rgba(50,43,63,0.16)] transition-all duration-150 hover:-translate-y-0.5 hover:border-ink hover:bg-blush hover:text-ink active:translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-45"
                        >
                            🗑️ Hapus Semua
                        </button>
                    )}
                </div>

                {allFilled && (
                    <div className="flex w-full flex-col items-center gap-2.5">
                        <div className="flex w-full gap-2.5">
                            <button
                                type="button"
                                onClick={downloadStandard}
                                disabled={!result || rendering}
                                className="brutal-btn flex-1 rounded-xl bg-sage px-6 py-3 text-lg font-black text-ink"
                            >
                                {rendering ? "Menyiapkan hasil..." : "Download ⬇️"}
                            </button>
                            {result && resultDismissed && (
                                <button
                                    type="button"
                                    onClick={() => setResultDismissed(false)}
                                    className="brutal-btn rounded-xl bg-butter px-4 py-3 text-lg font-black text-ink"
                                    title="Lihat hasil & opsi Story 9:16"
                                >
                                    🔍
                                </button>
                            )}
                        </div>
                        {!rendering && result && (
                            <span className="inline-flex items-center gap-2 rounded-full border-2 border-ink/20 bg-mint px-3.5 py-1.5 text-[11px] font-bold text-ink">
                                <HeartDoodle className="h-4 w-4 text-coral" />
                                Hasil siap diunduh ✨ Semua perubahan otomatis masuk ke hasil.
                            </span>
                        )}
                    </div>
                )}
            </div>

            {/* Kolom kanan: panel pengaturan */}
            <div className="brutal-card relative w-full min-w-0 rounded-[1.75rem] bg-card p-4 sm:p-5 lg:flex-1">
                <ArrowDoodle className="absolute -right-9 -top-7 hidden h-12 w-24 rotate-[18deg] text-plum/50 xl:block" />

                <BentoCard fill="bg-lilac/45" className="mb-4">
                    <SectionTitle
                        right={
                            activePreset ? (
                                <span className="rounded-full border-2 border-ink/15 bg-card px-2.5 py-0.5 text-[10px] font-bold text-ink/60">
                                    {activePreset.emoji} {activePreset.label} aktif
                                </span>
                            ) : undefined
                        }
                    >
                        Preset Vibe
                    </SectionTitle>
                    <div className="-mx-1 flex flex-wrap gap-2 px-1 pb-1 pt-1">
                        {PRESET_OPTIONS.map((preset) => {
                            const active = activePreset?.id === preset.id;
                            return (
                                <button
                                    key={preset.id}
                                    type="button"
                                    onClick={() => applyPreset(preset)}
                                    disabled={isCapturing}
                                    title={preset.hint}
                                    className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl border-2 px-3 py-2 text-xs font-black transition-all duration-150 hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-45 ${
                                        active
                                            ? "-translate-y-0.5 border-ink bg-butter text-ink shadow-[3px_3px_0_0_var(--color-ink)]"
                                            : "border-ink/20 bg-card text-ink/65 shadow-[2px_2px_0_0_rgba(50,43,63,0.12)] hover:border-ink hover:text-ink"
                                    }`}
                                >
                                    <span className="text-base leading-none">{preset.emoji}</span>
                                    {preset.label}
                                </button>
                            );
                        })}
                    </div>
                    <p className="mt-1 text-[11px] font-medium leading-relaxed text-ink/55">
                        {activePreset
                            ? `✨ ${activePreset.hint}. Tinggal jepret!`
                            : "Pilih satu untuk langsung mengatur template, filter, kertas, font & tanggal sekaligus."}
                    </p>
                </BentoCard>

                <div className="-mx-1 flex flex-wrap gap-2 px-1 pb-1 pt-2">
                    {TABS.map((tab) => (
                        <button
                            key={tab.id}
                            type="button"
                            onClick={() => setActiveTab(tab.id)}
                            className={`shrink-0 rounded-xl border-2 px-3 py-2 text-[13px] font-bold transition-all duration-150 ${
                                activeTab === tab.id
                                    ? "-translate-y-0.5 border-ink bg-blush text-ink shadow-[3px_3px_0_0_var(--color-ink)]"
                                    : "border-ink/20 bg-paper text-ink/55 hover:-translate-y-0.5 hover:border-ink hover:text-ink"
                            }`}
                        >
                            {tab.icon} {tab.label}
                        </button>
                    ))}
                </div>

                <div className="mt-2 space-y-4">
                    {activeTab === "layout" && (
                        <>
                            <BentoCard fill="bg-blush/55">
                                <SectionTitle>Template</SectionTitle>
                                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                                    {TEMPLATE_OPTIONS.map((option) => (
                                        <button
                                            key={option.id}
                                            type="button"
                                            onClick={() => changeTemplate(option.id)}
                                            disabled={isCapturing}
                                            className={`flex flex-col items-start gap-0.5 rounded-xl border-2 p-3 text-left transition-all duration-150 hover:-translate-x-0.5 hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:translate-x-0 disabled:hover:translate-y-0 ${
                                                template === option.id
                                                    ? "border-ink bg-butter shadow-[4px_4px_0_0_var(--color-ink)]"
                                                    : "border-ink/20 bg-card shadow-[2px_2px_0_0_rgba(50,43,63,0.14)] hover:border-ink"
                                            }`}
                                        >
                                            <span className="text-sm font-black text-ink">
                                                {option.emoji} {option.label}
                                            </span>
                                            <span className="text-[11px] font-medium text-ink/50">
                                                {option.hint}
                                            </span>
                                        </button>
                                    ))}
                                </div>
                            </BentoCard>

                            <BentoCard fill="bg-card">
                                <SectionTitle>Warna Kertas</SectionTitle>
                                <div className="flex flex-wrap gap-2.5">
                                    {PAPER_OPTIONS.map((option) => (
                                        <OptionButton
                                            key={option.value}
                                            active={paper === option.value}
                                            onClick={() => setPaper(option.value)}
                                            activeClass="bg-butter"
                                            inactiveClass=""
                                        >
                                            <span className="flex items-center gap-2">
                                                <span
                                                    className="h-4 w-4 rounded-full border-2 border-ink"
                                                    style={{ backgroundColor: option.hex }}
                                                />
                                                {option.label}
                                            </span>
                                        </OptionButton>
                                    ))}
                                </div>
                            </BentoCard>

                            <BentoCard fill="bg-mint/45">
                                <SectionTitle>Posisi Sticker &amp; Dekorasi</SectionTitle>
                                <p className="mb-3 text-xs font-medium leading-relaxed text-ink/60">
                                    Sticker bisa dipasang berkali-kali dan digeser di preview.
                                    Tarik titik pink di pojok untuk mengubah ukuran, atau tekan ✕
                                    untuk menghapus sticker.
                                </p>
                                <button
                                    type="button"
                                    onClick={resetPlacements}
                                    className="brutal-btn rounded-xl bg-card px-4 py-2 text-sm font-bold text-ink"
                                >
                                    ↺ Reset Posisi &amp; Sticker
                                </button>
                            </BentoCard>
                        </>
                    )}

                    {activeTab === "filter" && (
                        <BentoCard fill="bg-babyblue/55">
                            <SectionTitle>Filter &amp; Look</SectionTitle>
                            <div className="flex flex-wrap gap-2.5">
                                {FILTER_OPTIONS.map((option) => (
                                    <OptionButton
                                        key={option.value}
                                        active={filter === option.value}
                                        onClick={() => setFilter(option.value)}
                                        activeClass="bg-coral"
                                        inactiveClass=""
                                        title={option.hint}
                                    >
                                        <span className="flex items-center gap-1.5">
                                            <span className="text-base leading-none">
                                                {option.emoji}
                                            </span>
                                            {option.label}
                                        </span>
                                    </OptionButton>
                                ))}
                            </div>
                            <p className="mt-3 text-xs font-medium leading-relaxed text-ink/55">
                                Aktif:{" "}
                                <span className="font-bold text-ink/80">
                                    {activeFilterOption.emoji} {activeFilterOption.label}
                                </span>{" "}
                                — {activeFilterOption.hint}. Grain, vignette, scanline &amp; glow
                                ikut masuk ke hasil.
                            </p>
                        </BentoCard>
                    )}

                    {activeTab === "frame" && (
                        <BentoCard fill="bg-lilac/55">
                            <SectionTitle>Frame</SectionTitle>
                            <div className="flex flex-wrap gap-2.5">
                                {FRAME_OPTIONS.map((option) => (
                                    <OptionButton
                                        key={option.value}
                                        active={frame === option.value}
                                        onClick={() => setFrame(option.value)}
                                        activeClass="bg-butter"
                                        inactiveClass=""
                                    >
                                        {option.label}
                                    </OptionButton>
                                ))}
                            </div>
                            <p className="mt-3 text-xs font-medium text-ink/55">
                                Pilih bingkai favorit — sudut frame dibuat membulat mengikuti
                                preview.
                            </p>
                        </BentoCard>
                    )}

                    {activeTab === "sticker" && (
                        <BentoCard fill="bg-peach/55">
                            <SectionTitle
                                right={
                                    stickers.length > 0 ? (
                                        <span className="rounded-full border-2 border-ink/15 bg-card px-2.5 py-0.5 text-[10px] font-bold text-ink/60">
                                            {stickers.length} terpasang
                                        </span>
                                    ) : undefined
                                }
                            >
                                Sticker
                            </SectionTitle>
                            <p className="mb-3 text-xs font-medium leading-relaxed text-ink/55">
                                Klik sticker buat nempel di preview — bisa pasang sebanyak yang kamu
                                mau.
                            </p>
                            <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                                {STICKER_OPTIONS.map((option) => (
                                    <button
                                        key={option.id}
                                        type="button"
                                        onClick={() => addSticker(option.src)}
                                        disabled={isCapturing}
                                        title={`Tambah ${option.label}`}
                                        className="group flex flex-col items-center gap-1.5 rounded-xl border-2 border-ink/20 bg-card px-2 py-2.5 text-center shadow-[2px_2px_0_0_rgba(50,43,63,0.14)] transition-all duration-150 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:border-ink hover:shadow-[3px_3px_0_0_var(--color-ink)] active:translate-x-0.5 active:translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-45"
                                    >
                                        <img
                                            src={option.src}
                                            alt=""
                                            draggable={false}
                                            className="h-10 w-10 object-contain transition-transform duration-150 group-hover:-rotate-6 group-hover:scale-110"
                                        />
                                        <span className="text-[10px] font-bold leading-tight text-ink/65">
                                            {option.label}
                                        </span>
                                    </button>
                                ))}

                                {customSticker && (
                                    <button
                                        type="button"
                                        onClick={() => addSticker(customSticker)}
                                        disabled={isCapturing}
                                        title="Tambah sticker upload"
                                        className="group flex flex-col items-center gap-1.5 rounded-xl border-2 border-ink/20 bg-mint/60 px-2 py-2.5 text-center shadow-[2px_2px_0_0_rgba(50,43,63,0.14)] transition-all duration-150 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:border-ink hover:shadow-[3px_3px_0_0_var(--color-ink)] active:translate-x-0.5 active:translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-45"
                                    >
                                        <img
                                            src={customSticker}
                                            alt=""
                                            draggable={false}
                                            className="h-10 w-10 rounded object-contain transition-transform duration-150 group-hover:-rotate-6 group-hover:scale-110"
                                        />
                                        <span className="text-[10px] font-bold leading-tight text-ink/65">
                                            Sticker Kamu
                                        </span>
                                    </button>
                                )}
                            </div>

                            <div className="mt-3 flex flex-wrap items-center gap-2">
                                <button
                                    type="button"
                                    onClick={() => fileInputRef.current?.click()}
                                    className="brutal-btn inline-flex items-center gap-1.5 rounded-xl border-dashed bg-card px-3.5 py-2 text-[13px] font-bold text-ink"
                                >
                                    📤 Upload Sticker
                                </button>
                                {stickers.length > 0 && (
                                    <button
                                        type="button"
                                        onClick={clearStickers}
                                        className="rounded-xl border-2 border-ink/25 bg-card px-3.5 py-2 text-[13px] font-bold text-ink/65 shadow-[2px_2px_0_0_rgba(50,43,63,0.16)] transition-all duration-150 hover:-translate-y-0.5 hover:border-ink hover:bg-blush hover:text-ink active:translate-y-0.5"
                                    >
                                        🗑️ Hapus Semua
                                    </button>
                                )}
                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    accept="image/*"
                                    onChange={handleStickerUpload}
                                    className="hidden"
                                />
                            </div>

                            <p className="mt-3 text-xs font-medium leading-relaxed text-ink/55">
                                Di preview: geser sticker untuk pindah, tarik titik pink di pojok
                                untuk resize, tekan ✕ untuk hapus. Sticker upload otomatis
                                tersimpan di daftar.
                            </p>
                        </BentoCard>
                    )}

                    {activeTab === "dekorasi" && (
                        <BentoCard fill="bg-mint/45">
                            <SectionTitle>Dekorasi</SectionTitle>
                            <div className="flex flex-wrap gap-2.5">
                                <OptionButton
                                    active={decorationId === "none"}
                                    onClick={() => setDecorationId("none")}
                                    activeClass="bg-butter"
                                    inactiveClass=""
                                >
                                    Tanpa
                                </OptionButton>
                                {DECORATIONS.map((decoration) => (
                                    <OptionButton
                                        key={decoration.id}
                                        active={decorationId === decoration.id}
                                        onClick={() => setDecorationId(decoration.id)}
                                        activeClass="bg-butter"
                                        inactiveClass=""
                                    >
                                        <span className="flex items-center gap-2">
                                            <img
                                                src={decoration.dataUri}
                                                alt=""
                                                className="h-6 w-6 object-contain"
                                            />
                                            {decoration.label}
                                        </span>
                                    </OptionButton>
                                ))}
                            </div>
                            <p className="mt-3 text-xs font-medium leading-relaxed text-ink/55">
                                Dekorasi SVG muncul 2× dan bisa digeser / di-resize langsung di
                                preview.
                            </p>
                        </BentoCard>
                    )}

                    {activeTab === "teks" && (
                        <BentoCard fill="bg-butter/45" className="space-y-5">
                            <div>
                                <SectionTitle>Caption</SectionTitle>
                                <label className="block">
                                    <input
                                        type="text"
                                        value={caption}
                                        onChange={(event) => setCaption(event.target.value)}
                                        maxLength={28}
                                        placeholder="Contoh: Best Day Ever ✨"
                                        className="w-full rounded-xl border-2 border-ink bg-card px-3.5 py-2.5 text-sm font-semibold text-ink shadow-[2px_2px_0_0_rgba(50,43,63,0.16)] outline-none transition placeholder:font-medium placeholder:text-ink/30 focus:border-coral"
                                    />
                                    <span className="mt-1 block text-right text-xs font-bold text-ink/45">
                                        {caption.length}/28
                                    </span>
                                </label>
                            </div>

                            <div>
                                <SectionTitle>Font Caption</SectionTitle>
                                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                                    {CAPTION_FONT_OPTIONS.map((option) => (
                                        <button
                                            key={option.value}
                                            type="button"
                                            onClick={() => setCaptionFont(option.value)}
                                            className={`flex flex-col items-start gap-0.5 rounded-xl border-2 px-3 py-2 text-left transition-all duration-150 hover:-translate-y-0.5 ${
                                                captionFont === option.value
                                                    ? "border-ink bg-card shadow-[3px_3px_0_0_var(--color-ink)]"
                                                    : "border-ink/20 bg-card/70 shadow-[2px_2px_0_0_rgba(50,43,63,0.12)] hover:border-ink"
                                            }`}
                                        >
                                            <span
                                                className={`text-lg leading-tight text-ink ${option.preview}`}
                                            >
                                                Aa
                                            </span>
                                            <span className="text-[10px] font-bold uppercase tracking-wide text-ink/55">
                                                {option.label}
                                            </span>
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="grid gap-4 sm:grid-cols-2">
                                <div>
                                    <SectionTitle>Ukuran</SectionTitle>
                                    <div className="flex flex-wrap gap-2">
                                        {CAPTION_SIZE_OPTIONS.map((option) => (
                                            <OptionButton
                                                key={option.value}
                                                active={captionSize === option.value}
                                                onClick={() => setCaptionSize(option.value)}
                                                activeClass="bg-coral"
                                                inactiveClass=""
                                            >
                                                {option.label}
                                            </OptionButton>
                                        ))}
                                    </div>
                                </div>
                                <div>
                                    <SectionTitle>Warna</SectionTitle>
                                    <div className="flex flex-wrap gap-2">
                                        {CAPTION_COLOR_OPTIONS.map((option) => (
                                            <button
                                                key={option.value}
                                                type="button"
                                                title={option.label}
                                                aria-label={`Warna caption ${option.label}`}
                                                onClick={() => setCaptionColor(option.value)}
                                                className={`flex h-9 w-9 items-center justify-center rounded-full border-2 transition-all duration-150 hover:-translate-y-0.5 ${
                                                    captionColor === option.value
                                                        ? "border-ink shadow-[2px_2px_0_0_var(--color-ink)] ring-2 ring-coral ring-offset-2 ring-offset-butter"
                                                        : "border-ink/30 shadow-[1px_1px_0_0_rgba(50,43,63,0.2)]"
                                                }`}
                                            >
                                                <span
                                                    className="h-5 w-5 rounded-full border border-ink/25"
                                                    style={{
                                                        background:
                                                            option.hex ??
                                                            "linear-gradient(135deg, #322b3f 0 50%, #ffffff 50% 100%)",
                                                    }}
                                                />
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            <div>
                                <SectionTitle>Gaya Tanggal</SectionTitle>
                                <div className="grid grid-cols-2 gap-2">
                                    {DATE_STYLE_OPTIONS.map((option) => (
                                        <button
                                            key={option.value}
                                            type="button"
                                            onClick={() => setDateStyle(option.value)}
                                            className={`flex flex-col items-start gap-0.5 rounded-xl border-2 px-3 py-2 text-left transition-all duration-150 hover:-translate-y-0.5 ${
                                                dateStyle === option.value
                                                    ? "border-ink bg-card shadow-[3px_3px_0_0_var(--color-ink)]"
                                                    : "border-ink/20 bg-card/70 shadow-[2px_2px_0_0_rgba(50,43,63,0.12)] hover:border-ink"
                                            }`}
                                        >
                                            <span className="text-xs font-black text-ink">
                                                {option.label}
                                            </span>
                                            <span className="text-[10px] font-medium leading-snug text-ink/50">
                                                {option.hint}
                                            </span>
                                        </button>
                                    ))}
                                </div>
                                <label className="mt-3 flex w-fit cursor-pointer items-center gap-2.5 rounded-xl border-2 border-ink/25 bg-card px-4 py-2.5 text-sm font-bold text-ink transition-colors hover:border-ink">
                                    <input
                                        type="checkbox"
                                        checked={showDate}
                                        onChange={(event) => setShowDate(event.target.checked)}
                                        className="h-4 w-4 cursor-pointer accent-coral"
                                    />
                                    Tampilkan tanggal
                                </label>
                            </div>
                        </BentoCard>
                    )}
                </div>
            </div>

            {showResultModal && result && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4 backdrop-blur-sm">
                    <div className="animate-pop customScrollbar relative flex max-h-[92vh] w-full max-w-sm flex-col items-center gap-3 overflow-y-auto rounded-[1.75rem] border-2 border-ink bg-card p-5 shadow-[8px_8px_0_0_var(--color-ink)]">
                        <TapeStrip className="-top-3 left-1/2 z-10 -translate-x-1/2 -rotate-3" color="#f8ebb8" />
                        <StarDoodle className="absolute -left-3 top-10 h-8 w-8 rotate-[-15deg] text-butter" />
                        <Sparkle className="absolute -right-2 top-16 h-7 w-7 rotate-12 text-coral/70" />

                        <button
                            type="button"
                            onClick={() => setResultDismissed(true)}
                            aria-label="Tutup hasil"
                            className="absolute right-4 top-4 z-20 flex h-8 w-8 items-center justify-center rounded-full border-2 border-ink bg-paper text-sm font-black text-ink shadow-[2px_2px_0_0_var(--color-ink)] transition-transform hover:-translate-y-0.5 hover:bg-blush"
                        >
                            ✕
                        </button>

                        <span className="mt-2 rounded-full border-2 border-ink bg-butter px-3.5 py-1 text-[10px] font-black uppercase tracking-[0.18em] text-ink shadow-[2px_2px_0_0_var(--color-ink)]">
                            ✦ Siap dibagikan
                        </span>
                        <h2 className="relative text-center text-2xl font-black tracking-tight text-ink">
                            Hasil Photobooth
                            <PencilUnderline className="absolute -bottom-3 left-1/2 h-4 w-44 -translate-x-1/2 text-coral" />
                        </h2>

                        <div className="mt-2 inline-flex rounded-xl border-2 border-ink bg-paper p-1 shadow-[2px_2px_0_0_var(--color-ink)]">
                            <button
                                type="button"
                                onClick={() => setExportFormat("standard")}
                                className={`rounded-lg px-3 py-1.5 text-xs font-black transition-colors ${
                                    exportFormat === "standard"
                                        ? "bg-butter text-ink"
                                        : "text-ink/50 hover:text-ink"
                                }`}
                            >
                                🖼️ Standar
                            </button>
                            <button
                                type="button"
                                onClick={() => setExportFormat("story")}
                                className={`rounded-lg px-3 py-1.5 text-xs font-black transition-colors ${
                                    exportFormat === "story"
                                        ? "bg-butter text-ink"
                                        : "text-ink/50 hover:text-ink"
                                }`}
                            >
                                📱 9:16 Story
                            </button>
                        </div>

                        {exportFormat === "story" && storyRendering ? (
                            <div className="mt-1 flex h-72 w-44 flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-ink/30 bg-paper text-center text-xs font-bold text-ink/50">
                                <span className="animate-pulse text-3xl">📱</span>
                                Menyiapkan Story 9:16...
                            </div>
                        ) : exportFormat === "story" && storyError ? (
                            <div className="mt-1 flex h-48 w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-ink/30 bg-paper px-4 text-center text-xs font-bold text-ink/55">
                                <span className="text-2xl">😢</span>
                                {storyError}
                            </div>
                        ) : exportData ? (
                            <img
                                src={exportData}
                                alt={
                                    exportFormat === "story"
                                        ? "Hasil photobooth format Story 9:16"
                                        : "Hasil photobooth"
                                }
                                className={`mt-1 w-auto max-w-full rounded-xl border-2 border-ink object-contain shadow-[4px_4px_0_0_var(--color-ink)] ${
                                    exportFormat === "story" ? "max-h-[48vh]" : "max-h-[52vh]"
                                }`}
                            />
                        ) : null}

                        <div className="grid w-full grid-cols-3 gap-2 pt-1">
                            <button
                                type="button"
                                onClick={() => void shareExport()}
                                disabled={exportDisabled}
                                className="brutal-btn rounded-xl bg-coral px-2 py-3 text-sm font-black text-ink"
                            >
                                📤 Share
                            </button>
                            <button
                                type="button"
                                onClick={() => void copyExport()}
                                disabled={exportDisabled}
                                className="brutal-btn rounded-xl bg-butter px-2 py-3 text-sm font-black text-ink"
                            >
                                📋 Copy
                            </button>
                            <button
                                type="button"
                                onClick={downloadExport}
                                disabled={exportDisabled}
                                className="brutal-btn rounded-xl bg-sage px-2 py-3 text-sm font-black text-ink"
                            >
                                ⬇️ Download
                            </button>
                        </div>

                        {actionMessage && (
                            <p className="w-full rounded-xl border-2 border-ink/20 bg-mint px-3 py-2 text-center text-[11px] font-bold leading-snug text-ink">
                                {actionMessage}
                            </p>
                        )}

                        <div className="grid w-full grid-cols-2 gap-2.5">
                            <button
                                type="button"
                                onClick={() => setResultDismissed(true)}
                                className="brutal-btn rounded-xl bg-paper px-4 py-3 text-sm font-bold text-ink"
                            >
                                ✏️ Edit Lagi
                            </button>
                            <button
                                type="button"
                                onClick={retakeSession}
                                className="brutal-btn rounded-xl bg-babyblue px-4 py-3 text-sm font-bold text-ink"
                            >
                                🔄 Foto Ulang
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
