import type { FilterValue, FrameValue, Layout, PaperValue, Rect, RenderParams } from "./types";
import { FILTER_CSS, FRAME_STROKE, PAPER_COLORS } from "./options";

export const svgToDataUri = (svg: string) =>
    `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;

export const loadImage = (src: string): Promise<HTMLImageElement> =>
    new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = () => reject(new Error(`Gagal memuat gambar: ${src}`));
        img.src = src;
    });

const escapeXml = (text: string) =>
    text
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&apos;");

export function getDateText(): string {
    const today = new Date();
    return today.toLocaleDateString("id-ID", {
        weekday: "long",
        day: "2-digit",
        month: "long",
        year: "numeric",
    });
}

export function previewFilterCss(filter: FilterValue): string {
    if (filter === "shadow") return "drop-shadow(5px 5px 10px rgba(0, 0, 0, 0.5))";
    return FILTER_CSS[filter];
}

interface OverlayOptions {
    layout: Layout;
    frame: FrameValue;
    paper: PaperValue;
    caption: string;
    dateText: string;
    showDate: boolean;
}

export function getCanvasRadius(layout: Layout): number {
    return Math.max(14, Math.round(Math.min(layout.canvasW, layout.canvasH) * 0.035));
}

export function buildOverlaySvg({
    layout,
    frame,
    paper,
    caption,
    dateText,
    showDate,
}: OverlayOptions): string | null {
    const { canvasW: w, canvasH: h, bottomCenter } = layout;
    const parts: string[] = [];
    const canvasRadius = getCanvasRadius(layout);

    const frameRect = (strokeWidth: number, stroke: string) => {
        const inset = strokeWidth / 2 + 2;
        const radius = Math.max(canvasRadius - inset, 0);
        return `<rect x="${inset}" y="${inset}" width="${w - inset * 2}" height="${h - inset * 2}" rx="${radius}" ry="${radius}" fill="none" stroke="${stroke}" stroke-width="${strokeWidth}"/>`;
    };

    if (frame === "rainbow") {
        parts.push(
            `<defs><linearGradient id="rainbow" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ef4444"/><stop offset="0.2" stop-color="#f97316"/><stop offset="0.4" stop-color="#eab308"/><stop offset="0.6" stop-color="#22c55e"/><stop offset="0.8" stop-color="#3b82f6"/><stop offset="1" stop-color="#a855f7"/></linearGradient></defs>`
        );
        parts.push(frameRect(12, "url(#rainbow)"));
    } else if (frame !== "none") {
        const { color, width } = FRAME_STROKE[frame];
        parts.push(frameRect(width, color));
    }

    const textColor = PAPER_COLORS[paper].text;
    const trimmedCaption = caption.trim();

    if (trimmedCaption) {
        parts.push(
            `<text x="${w / 2}" y="${bottomCenter - 6}" text-anchor="middle" font-family="'Trebuchet MS', 'Segoe UI', Arial, sans-serif" font-size="24" font-weight="700" fill="${textColor}">${escapeXml(trimmedCaption)}</text>`
        );
    }

    if (showDate) {
        const dateY = trimmedCaption ? bottomCenter + 22 : bottomCenter + 5;
        parts.push(
            `<text x="${w / 2}" y="${dateY}" text-anchor="middle" font-family="'Courier New', monospace" font-size="15" fill="${textColor}">${escapeXml(dateText)}</text>`
        );
    }

    if (parts.length === 0) return null;

    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${parts.join("")}</svg>`;
}

function drawImageCover(
    ctx: CanvasRenderingContext2D,
    img: HTMLImageElement,
    rect: Rect
): void {
    const imgRatio = img.width / img.height;
    const boxRatio = rect.w / rect.h;
    let sx = 0;
    let sy = 0;
    let sw = img.width;
    let sh = img.height;

    if (imgRatio > boxRatio) {
        sw = img.height * boxRatio;
        sx = (img.width - sw) / 2;
    } else {
        sh = img.width / boxRatio;
        sy = (img.height - sh) / 2;
    }

    ctx.drawImage(img, sx, sy, sw, sh, rect.x, rect.y, rect.w, rect.h);
}

export async function renderPhotoStrip(params: RenderParams): Promise<string> {
    const { layout, filter } = params;
    const { canvasW: w, canvasH: h } = layout;

    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas tidak tersedia");

    ctx.fillStyle = PAPER_COLORS[params.paper].hex;
    ctx.fillRect(0, 0, w, h);

    const [photoImgs, stickerImg, decorationImg] = await Promise.all([
        Promise.all(params.shots.map((shot) => (shot ? loadImage(shot) : Promise.resolve(null)))),
        params.stickerSrc ? loadImage(params.stickerSrc) : Promise.resolve(null),
        params.decorationSvg ? loadImage(svgToDataUri(params.decorationSvg)) : Promise.resolve(null),
    ]);

    photoImgs.forEach((img, index) => {
        if (!img) return;
        const rect = layout.slots[index];
        if (!rect) return;

        if (filter === "shadow") {
            ctx.shadowColor = "rgba(0, 0, 0, 0.5)";
            ctx.shadowBlur = 10;
            ctx.shadowOffsetX = 5;
            ctx.shadowOffsetY = 5;
        } else {
            ctx.filter = FILTER_CSS[filter];
        }

        drawImageCover(ctx, img, rect);

        ctx.filter = "none";
        ctx.shadowColor = "transparent";
        ctx.shadowBlur = 0;
        ctx.shadowOffsetX = 0;
        ctx.shadowOffsetY = 0;
    });

    const overlaySvg = buildOverlaySvg({
        layout,
        frame: params.frame,
        paper: params.paper,
        caption: params.caption,
        dateText: getDateText(),
        showDate: params.showDate,
    });
    if (overlaySvg) {
        const overlayImg = await loadImage(svgToDataUri(overlaySvg));
        ctx.drawImage(overlayImg, 0, 0, w, h);
    }

    if (stickerImg) {
        for (const placement of params.stickerPlacements) {
            ctx.drawImage(stickerImg, placement.x, placement.y, placement.size, placement.size);
        }
    }

    if (decorationImg) {
        for (const placement of params.decorationPlacements) {
            ctx.drawImage(
                decorationImg,
                placement.x,
                placement.y,
                placement.size,
                placement.size
            );
        }
    }

    return canvas.toDataURL("image/png");
}
