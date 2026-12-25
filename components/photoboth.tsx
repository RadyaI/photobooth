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
    FilterValue,
    FrameValue,
    PaperValue,
    Placement,
    TemplateId,
} from "@/lib/photobooth/types";
import {
    FILTER_OPTIONS,
    FRAME_OPTIONS,
    PAPER_COLORS,
    PAPER_OPTIONS,
    STICKER_OPTIONS,
} from "@/lib/photobooth/options";
import {
    TEMPLATE_OPTIONS,
    computeLayout,
    getDecorationPlacements,
    getStickerPlacements,
} from "@/lib/photobooth/layouts";
import {
    buildOverlaySvg,
    getCanvasRadius,
    getDateText,
    previewFilterCss,
    renderPhotoStrip,
    svgToDataUri,
} from "@/lib/photobooth/render";
import { playBeep, playShutter } from "@/lib/photobooth/sound";

type TabId = "layout" | "filter" | "frame" | "sticker" | "dekorasi" | "teks";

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

const dataUrlToFile = async (dataUrl: string, fileName: string): Promise<File> => {
    const response = await fetch(dataUrl);
    const blob = await response.blob();
    return new File([blob], fileName, { type: blob.type || "image/png" });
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

function SectionTitle({ children }: { children: ReactNode }) {
    return (
        <h2 className="mb-3 flex items-center gap-2 text-[11px] font-black uppercase tracking-[0.18em] text-ink/70">
            <span className="inline-block h-2.5 w-2.5 rounded-[3px] border-2 border-ink bg-coral" />
            {children}
        </h2>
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

export default function PhotoBooth() {
    const webcamRef = useRef<Webcam | null>(null);
    const timersRef = useRef<number[]>([]);
    const fileInputRef = useRef<HTMLInputElement | null>(null);
    const previewRef = useRef<HTMLDivElement | null>(null);
    const dragRef = useRef<DragState | null>(null);
    const sessionIdRef = useRef(0);
    const capturingRef = useRef(false);

    const [template, setTemplate] = useState<TemplateId>("strip3");
    const layout = useMemo(() => computeLayout(template), [template]);
    const [shots, setShots] = useState<(string | null)[]>(() =>
        Array(computeLayout("strip3").slots.length).fill(null)
    );
    const [stickerPlacements, setStickerPlacements] = useState<Placement[]>(() =>
        getStickerPlacements(computeLayout("strip3"))
    );
    const [decorationPlacements, setDecorationPlacements] = useState<Placement[]>(() =>
        getDecorationPlacements(computeLayout("strip3"))
    );
    const [activeDrag, setActiveDrag] = useState<ActiveDrag | null>(null);
    const [filter, setFilter] = useState<FilterValue>("none");
    const [frame, setFrame] = useState<FrameValue>("none");
    const [paper, setPaper] = useState<PaperValue>("white");
    const [decorationId, setDecorationId] = useState("none");
    const [stickerSrc, setStickerSrc] = useState<string | null>(null);
    const [customSticker, setCustomSticker] = useState<string | null>(null);
    const [caption, setCaption] = useState("");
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

    const selectedDecoration = useMemo(
        () => DECORATIONS.find((decoration) => decoration.id === decorationId) ?? null,
        [decorationId]
    );
    const videoConstraints = useMemo(
        () => ({
            facingMode,
            width: { ideal: 1280 },
            height: { ideal: 720 },
        }),
        [facingMode]
    );

    const filterCss = previewFilterCss(filter);
    const activeSlotIndex = shots.findIndex((shot) => shot === null);
    const filledCount = shots.filter((shot) => shot !== null).length;
    const allFilled = filledCount === shots.length && shots.length > 0;
    const webcamSlot = layout.slots[activeSlotIndex === -1 ? 0 : activeSlotIndex];

    useEffect(() => {
        setDateText(getDateText());
    }, []);

    useEffect(() => {
        const timers = timersRef.current;
        return () => {
            sessionIdRef.current += 1;
            capturingRef.current = false;
            timers.forEach((id) => clearTimeout(id));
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
                stickerSrc,
                stickerPlacements,
                decorationPlacements,
                caption,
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
        stickerSrc,
        stickerPlacements,
        decorationPlacements,
        caption,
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
                setStickerPlacements((prev) =>
                    prev.map((placement, index) => (index === drag.index ? apply(placement) : placement))
                );
            } else {
                setDecorationPlacements((prev) =>
                    prev.map((placement, index) => (index === drag.index ? apply(placement) : placement))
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

            const placements = kind === "sticker" ? stickerPlacements : decorationPlacements;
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
        setStickerPlacements(getStickerPlacements(layout));
        setDecorationPlacements(getDecorationPlacements(layout));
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
    };

    const changeTemplate = (nextTemplate: TemplateId) => {
        if (isCapturing) return;
        const nextLayout = computeLayout(nextTemplate);
        dragRef.current = null;
        setActiveDrag(null);
        setTemplate(nextTemplate);
        setShots((prev) =>
            Array.from({ length: nextLayout.slots.length }, (_, index) => prev[index] ?? null)
        );
        setStickerPlacements(getStickerPlacements(nextLayout));
        setDecorationPlacements(getDecorationPlacements(nextLayout));
        setResult(null);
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
                setStickerSrc(reader.result);
            }
        };
        reader.readAsDataURL(file);
        event.target.value = "";
    };

    const getResultFileName = () => `photobooth-${Date.now()}.png`;

    const downloadImage = () => {
        if (!result) return;
        saveAs(result, getResultFileName());
    };

    const shareResult = async () => {
        if (!result) return;
        const fileName = getResultFileName();

        try {
            const file = await dataUrlToFile(result, fileName);
            if (
                typeof navigator !== "undefined" &&
                typeof navigator.share === "function" &&
                typeof navigator.canShare === "function" &&
                navigator.canShare({ files: [file] })
            ) {
                await navigator.share({
                    files: [file],
                    title: "PhotoBooth",
                    text: "Hasil photobooth 📸",
                });
                return;
            }
        } catch (error) {
            if ((error as DOMException | undefined)?.name === "AbortError") return;
            console.error(error);
        }

        saveAs(result, fileName);
    };

    const retakeSession = () => {
        if (isCapturing) return;
        setShots((prev) => prev.map(() => null));
        setResult(null);
        setResultDismissed(false);
    };

    const overlaySvg = useMemo(
        () =>
            buildOverlaySvg({
                layout,
                frame,
                paper,
                caption,
                dateText,
                showDate,
            }),
        [layout, frame, paper, caption, dateText, showDate]
    );

    const previewAspect = layout.canvasW / layout.canvasH;
    const canvasRadius = getCanvasRadius(layout);
    const previewRadius = `${pct(canvasRadius, layout.canvasW)} / ${pct(canvasRadius, layout.canvasH)}`;
    const showResultModal =
        allFilled && !!result && !rendering && !isCapturing && !resultDismissed;

    const renderOverlayItem = (
        kind: DragKind,
        index: number,
        placement: Placement,
        src: string,
        keyPrefix: string
    ) => {
        const isActive = activeDrag?.kind === kind && activeDrag.index === index;
        return (
            <div
                key={`${keyPrefix}-${index}`}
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
                    className="pointer-events-none h-full w-full"
                />
                <button
                    type="button"
                    aria-label="Ubah ukuran"
                    onPointerDown={startDrag(kind, index, "resize")}
                    className={`absolute -bottom-2 -right-2 flex h-7 w-7 cursor-nwse-resize touch-none items-center justify-center rounded-full transition-opacity duration-150 ${
                        isActive ? "opacity-100" : "opacity-0 group-hover:opacity-100"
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
                        Pose, jepret, filter, dekor — hasilnya langsung siap di-share ✨
                    </p>
                    <div className="mt-1 flex flex-wrap justify-center gap-2 text-[11px] font-bold text-ink">
                        <span className="brutal-card-sm -rotate-2 rounded-lg bg-butter px-2.5 py-1.5">
                            ⚡ Auto sesi
                        </span>
                        <span className="brutal-card-sm rotate-1 rounded-lg bg-babyblue px-2.5 py-1.5">
                            🎨 16 filter
                        </span>
                        <span className="brutal-card-sm -rotate-1 rounded-lg bg-mint px-2.5 py-1.5">
                            ✨ Dekorasi SVG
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
                        return (
                            <div
                                key={index}
                                className="absolute"
                                style={{
                                    left: pct(slot.x, layout.canvasW),
                                    top: pct(slot.y, layout.canvasH),
                                    width: pct(slot.w, layout.canvasW),
                                    height: pct(slot.h, layout.canvasH),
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
                            visibility: activeSlotIndex === -1 ? "hidden" : "visible",
                            filter: filterCss,
                        }}
                    >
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

                    {overlaySvg && (
                        <img
                            src={svgToDataUri(overlaySvg)}
                            alt=""
                            aria-hidden
                            className="pointer-events-none absolute inset-0 z-10 h-full w-full"
                        />
                    )}

                    {stickerSrc &&
                        stickerPlacements.map((placement, index) =>
                            renderOverlayItem("sticker", index, placement, stickerSrc, "sticker")
                        )}

                    {selectedDecoration &&
                        decorationPlacements.map((placement, index) =>
                            renderOverlayItem(
                                "decoration",
                                index,
                                placement,
                                selectedDecoration.dataUri,
                                "deco"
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
                                onClick={downloadImage}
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
                                    title="Lihat hasil"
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
            <div className="brutal-card relative w-full rounded-[1.75rem] bg-card p-4 sm:p-5 lg:flex-1">
                <ArrowDoodle className="absolute -right-9 -top-7 hidden h-12 w-24 rotate-[18deg] text-plum/50 xl:block" />
                <div className="customScrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-3 pt-2">
                    {TABS.map((tab) => (
                        <button
                            key={tab.id}
                            type="button"
                            onClick={() => setActiveTab(tab.id)}
                            className={`shrink-0 rounded-xl border-2 px-3.5 py-2 text-sm font-bold transition-all duration-150 ${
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
                                <div className="grid grid-cols-2 gap-2.5">
                                    {TEMPLATE_OPTIONS.map((option) => (
                                        <button
                                            key={option.id}
                                            type="button"
                                            onClick={() => changeTemplate(option.id)}
                                            disabled={isCapturing}
                                            className={`flex flex-col items-start gap-0.5 rounded-xl border-2 p-3.5 text-left transition-all duration-150 hover:-translate-x-0.5 hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:translate-x-0 disabled:hover:translate-y-0 ${
                                                template === option.id
                                                    ? "border-ink bg-butter shadow-[4px_4px_0_0_var(--color-ink)]"
                                                    : "border-ink/20 bg-card shadow-[2px_2px_0_0_rgba(50,43,63,0.14)] hover:border-ink"
                                            }`}
                                        >
                                            <span className="text-sm font-black text-ink">
                                                {option.emoji} {option.label}
                                            </span>
                                            <span className="text-xs font-medium text-ink/50">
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
                                    Geser sticker/dekorasi di preview untuk memindahkan posisi.
                                    Arahkan kursor ke objek, lalu tarik titik pink di pojoknya untuk
                                    mengubah ukuran.
                                </p>
                                <button
                                    type="button"
                                    onClick={resetPlacements}
                                    className="brutal-btn rounded-xl bg-card px-4 py-2 text-sm font-bold text-ink"
                                >
                                    ↺ Reset Posisi
                                </button>
                            </BentoCard>
                        </>
                    )}

                    {activeTab === "filter" && (
                        <BentoCard fill="bg-babyblue/55">
                            <SectionTitle>Filter Foto</SectionTitle>
                            <div className="flex flex-wrap gap-2.5">
                                {FILTER_OPTIONS.map((option) => (
                                    <OptionButton
                                        key={option.value}
                                        active={filter === option.value}
                                        onClick={() => setFilter(option.value)}
                                        activeClass="bg-coral"
                                        inactiveClass=""
                                    >
                                        {option.label}
                                    </OptionButton>
                                ))}
                            </div>
                            <p className="mt-3 text-xs font-medium text-ink/55">
                                Filter langsung terlihat di preview dan otomatis masuk ke hasil.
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
                            <SectionTitle>Sticker</SectionTitle>
                            <div className="flex flex-wrap gap-2.5">
                                {STICKER_OPTIONS.map((option) => (
                                    <OptionButton
                                        key={option.label}
                                        active={stickerSrc === option.value}
                                        onClick={() => setStickerSrc(option.value)}
                                        activeClass="bg-butter"
                                        inactiveClass=""
                                    >
                                        {option.label}
                                    </OptionButton>
                                ))}

                                {customSticker && (
                                    <OptionButton
                                        active={stickerSrc === customSticker}
                                        onClick={() => setStickerSrc(customSticker)}
                                        activeClass="bg-mint"
                                        inactiveClass=""
                                    >
                                        <span className="flex items-center gap-2">
                                            <img
                                                src={customSticker}
                                                alt=""
                                                className="h-5 w-5 rounded object-contain"
                                            />
                                            Sticker Kamu
                                        </span>
                                    </OptionButton>
                                )}

                                <button
                                    type="button"
                                    onClick={() => fileInputRef.current?.click()}
                                    className="brutal-btn inline-flex items-center gap-1.5 rounded-xl border-dashed bg-card px-3.5 py-2 text-[13px] font-bold text-ink"
                                >
                                    📤 Upload Sticker
                                </button>
                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    accept="image/*"
                                    onChange={handleStickerUpload}
                                    className="hidden"
                                />
                            </div>
                            <p className="mt-3 text-xs font-medium leading-relaxed text-ink/55">
                                Sticker muncul 2× dan bisa digeser / di-resize langsung di preview.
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
                        <BentoCard fill="bg-butter/45" className="space-y-4">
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

                            <label className="flex w-fit cursor-pointer items-center gap-2.5 rounded-xl border-2 border-ink/25 bg-card px-4 py-2.5 text-sm font-bold text-ink transition-colors hover:border-ink">
                                <input
                                    type="checkbox"
                                    checked={showDate}
                                    onChange={(event) => setShowDate(event.target.checked)}
                                    className="h-4 w-4 cursor-pointer accent-coral"
                                />
                                Tampilkan tanggal
                            </label>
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
                            className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full border-2 border-ink bg-paper text-sm font-black text-ink shadow-[2px_2px_0_0_var(--color-ink)] transition-transform hover:-translate-y-0.5 hover:bg-blush"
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
                        <img
                            src={result}
                            alt="Hasil photobooth"
                            className="mt-2 max-h-[55vh] w-auto max-w-full rounded-xl border-2 border-ink shadow-[4px_4px_0_0_var(--color-ink)]"
                        />

                        <div className="grid w-full grid-cols-2 gap-2.5 pt-1">
                            <button
                                type="button"
                                onClick={() => void shareResult()}
                                className="brutal-btn rounded-xl bg-coral px-4 py-3 text-sm font-black text-ink"
                            >
                                📤 Share
                            </button>
                            <button
                                type="button"
                                onClick={downloadImage}
                                className="brutal-btn rounded-xl bg-sage px-4 py-3 text-sm font-black text-ink"
                            >
                                ⬇️ Download
                            </button>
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
