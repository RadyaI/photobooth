import type {
    CaptionColor,
    CaptionFont,
    CaptionSize,
    DateStyle,
    FilterEffect,
    FilterValue,
    FrameValue,
    Layout,
    PaperValue,
    Rect,
    RenderParams,
} from "./types";
import {
    CAPTION_COLOR_OPTIONS,
    CAPTION_FONT_FAMILY,
    CAPTION_SIZE_SCALE,
    FILTER_EFFECTS,
    FRAME_STROKE,
    PAPER_COLORS,
} from "./options";

export const svgToDataUri = (svg: string) =>
    `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;

const NOISE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency="0.86" numOctaves="2" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter><rect width="100%" height="100%" filter="url(#n)"/></svg>`;

export const GRAIN_BACKGROUND = `url("data:image/svg+xml,${encodeURIComponent(NOISE_SVG)}")`;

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

const round = (value: number) => Math.round(value * 100) / 100;

export function getDateText(style: DateStyle = "classic"): string {
    const today = new Date();
    const pad = (value: number) => String(value).padStart(2, "0");

    if (style === "digital") {
        return `${today.getFullYear()}.${pad(today.getMonth() + 1)}.${pad(today.getDate())}  ${pad(today.getHours())}:${pad(today.getMinutes())}`;
    }
    if (style === "film") {
        return `'${String(today.getFullYear()).slice(-2)} ${pad(today.getMonth() + 1)} ${pad(today.getDate())}`;
    }
    if (style === "handwritten") {
        return today.toLocaleDateString("id-ID", {
            day: "2-digit",
            month: "short",
            year: "numeric",
        });
    }
    return today.toLocaleDateString("id-ID", {
        weekday: "long",
        day: "2-digit",
        month: "long",
        year: "numeric",
    });
}

export function previewFilterCss(filter: FilterValue): string {
    return FILTER_EFFECTS[filter].css;
}

interface OverlayOptions {
    layout: Layout;
    frame: FrameValue;
    paper: PaperValue;
    caption: string;
    captionFont: CaptionFont;
    captionColor: CaptionColor;
    captionSize: CaptionSize;
    dateStyle: DateStyle;
    dateText: string;
    showDate: boolean;
}

export function getCanvasRadius(layout: Layout): number {
    return Math.max(14, Math.round(Math.min(layout.canvasW, layout.canvasH) * 0.035));
}

function tapeMarkup(
    cx: number,
    cy: number,
    angle: number,
    color: string,
    width = 118,
    height = 32
): string {
    const dots: string[] = [];
    for (let row = 0; row < 2; row++) {
        for (let col = 0; col < 6; col++) {
            dots.push(
                `<circle cx="${round(-width / 2 + 12 + col * ((width - 24) / 5) + (row ? 5 : 0))}" cy="${row === 0 ? -height / 4 : height / 4}" r="1.8"/>`
            );
        }
    }
    return `<g transform="translate(${round(cx)} ${round(cy)}) rotate(${angle})" opacity="0.93"><rect x="${-width / 2}" y="${-height / 2}" width="${width}" height="${height}" rx="2" fill="${color}" stroke="rgba(50,43,63,0.10)" stroke-width="1.2"/><g fill="#ffffff" opacity="0.68">${dots.join("")}</g></g>`;
}

export function buildOverlaySvg({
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
}: OverlayOptions): string | null {
    const { canvasW: w, canvasH: h, bottomCenter, variant, slots } = layout;
    const parts: string[] = [];
    const canvasRadius = getCanvasRadius(layout);
    const textColor = PAPER_COLORS[paper].text;
    const firstSlot = slots[0];
    const lastSlot = slots[slots.length - 1];
    const trimmedCaption = caption.trim();
    const displayCaption =
        variant === "koran" || variant === "magazine"
            ? trimmedCaption.toLocaleUpperCase("id-ID")
            : trimmedCaption;
    const captionFill =
        captionColor === "auto"
            ? textColor
            : CAPTION_COLOR_OPTIONS.find((option) => option.value === captionColor)?.hex ?? textColor;

    const margin = Math.round(w * (variant === "koran" ? 0.044 : 0.056));

    const tape = tapeMarkup;

    // ---------- Variant decorations ----------
    if (variant === "korea") {
        const headerY = Math.max(32, (firstSlot?.y ?? 80) * 0.56);
        parts.push(
            `<text x="${w / 2}" y="${round(headerY)}" text-anchor="middle" font-family="'Trebuchet MS', Arial, sans-serif" font-size="${Math.round(w * 0.022)}" font-weight="800" letter-spacing="${Math.round(w * 0.0085)}" fill="${textColor}" opacity="0.72">PHOTO BOOTH · 4 CUT</text>`
        );
        parts.push(
            `<text x="${margin}" y="${h - 20}" text-anchor="start" font-family="'Trebuchet MS', Arial, sans-serif" font-size="${Math.round(w * 0.016)}" font-weight="700" letter-spacing="${Math.round(w * 0.005)}" fill="${textColor}" opacity="0.42">SNAP &amp; EDIT</text>`
        );
        parts.push(
            `<text x="${w - margin}" y="${h - 20}" text-anchor="end" font-family="'Trebuchet MS', Arial, sans-serif" font-size="${Math.round(w * 0.016)}" font-weight="700" letter-spacing="${Math.round(w * 0.005)}" fill="${textColor}" opacity="0.42">NO. 04</text>`
        );
    }

    if (variant === "polaroid" && firstSlot) {
        parts.push(
            `<rect x="${firstSlot.x}" y="${firstSlot.y}" width="${firstSlot.w}" height="${firstSlot.h}" fill="none" stroke="rgba(50,43,63,0.12)" stroke-width="2"/>`
        );
        parts.push(tape(w / 2 + 38, firstSlot.y + 2, -5, "#f8d9e2", Math.round(w * 0.17), Math.round(w * 0.043)));
        parts.push(
            `<text x="${w - margin}" y="${h - 44}" text-anchor="end" font-family="Georgia, 'Times New Roman', serif" font-size="${Math.round(w * 0.036)}" fill="#e98e9e" opacity="0.85" transform="rotate(-8 ${w - margin} ${h - 44})">✦</text>`
        );
    }

    if (variant === "koran") {
        const ruleX = margin;
        parts.push(
            `<line x1="${ruleX}" y1="22" x2="${w - margin}" y2="22" stroke="${textColor}" stroke-width="3"/><line x1="${ruleX}" y1="29" x2="${w - margin}" y2="29" stroke="${textColor}" stroke-width="1.5"/>`
        );
        parts.push(
            `<text x="${w / 2}" y="${Math.round(w * 0.088)}" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="${Math.round(w * 0.064)}" font-weight="900" letter-spacing="${Math.round(w * 0.0035)}" fill="${textColor}">THE DAILY SNAP</text>`
        );
        parts.push(
            `<line x1="${ruleX}" y1="104" x2="${w - margin}" y2="104" stroke="${textColor}" stroke-width="1.5"/><line x1="${ruleX}" y1="110" x2="${w - margin}" y2="110" stroke="${textColor}" stroke-width="3"/>`
        );
        const datelineSize = Math.round(w * 0.014);
        const datelineY = Math.round(w * 0.13);
        const datelineCenter = showDate
            ? dateText.toLocaleUpperCase("id-ID")
            : "EDISI KHUSUS";
        parts.push(
            `<text x="${ruleX}" y="${datelineY}" text-anchor="start" font-family="'Trebuchet MS', Arial, sans-serif" font-size="${datelineSize}" font-weight="700" letter-spacing="1.5" fill="${textColor}" opacity="0.75">EDISI DIGITAL</text>`
        );
        parts.push(
            `<text x="${w / 2}" y="${datelineY}" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="${datelineSize}" font-weight="600" letter-spacing="0.6" fill="${textColor}" opacity="0.85">${escapeXml(datelineCenter)}</text>`
        );
        parts.push(
            `<text x="${w - margin}" y="${datelineY}" text-anchor="end" font-family="'Trebuchet MS', Arial, sans-serif" font-size="${datelineSize}" font-weight="700" letter-spacing="1.5" fill="${textColor}" opacity="0.75">GRATIS · VOL. 01</text>`
        );
        parts.push(
            `<line x1="${ruleX}" y1="152" x2="${w - margin}" y2="152" stroke="${textColor}" stroke-width="1.5" opacity="0.7"/>`
        );
        if (lastSlot) {
            const footTop = lastSlot.y + lastSlot.h + 20;
            parts.push(
                `<line x1="${ruleX}" y1="${footTop}" x2="${w - margin}" y2="${footTop}" stroke="${textColor}" stroke-width="2.5"/><line x1="${ruleX}" y1="${footTop + 6}" x2="${w - margin}" y2="${footTop + 6}" stroke="${textColor}" stroke-width="1"/>`
            );
        }
    }

    if (variant === "magazine") {
        parts.push(
            `<text x="54" y="${Math.round(w * 0.114)}" font-family="Georgia, 'Times New Roman', serif" font-size="${Math.round(w * 0.12)}" font-weight="900" letter-spacing="-2" fill="${textColor}">SNAP</text>`
        );
        parts.push(
            `<text x="60" y="${Math.round(w * 0.145)}" font-family="'Trebuchet MS', Arial, sans-serif" font-size="${Math.round(w * 0.017)}" font-weight="800" letter-spacing="${Math.round(w * 0.008)}" fill="${textColor}" opacity="0.65">MAGAZINE</text>`
        );

        const barcodeX = w - 156;
        const barcodeY = 34;
        const barWidths = [3, 1, 2, 1, 3, 2, 1, 4, 1, 2, 3, 1, 1, 3, 2, 1, 2, 1, 4, 1, 2, 3, 1, 2];
        let cursor = barcodeX;
        const bars: string[] = [];
        barWidths.forEach((barWidth) => {
            bars.push(
                `<rect x="${cursor}" y="${barcodeY}" width="${barWidth}" height="46" fill="${textColor}"/>`
            );
            cursor += barWidth + 1.6;
        });
        parts.push(`<g opacity="0.85">${bars.join("")}</g>`);
        parts.push(
            `<text x="${w - 54}" y="98" text-anchor="end" font-family="'Courier New', monospace" font-size="${Math.round(w * 0.0135)}" font-weight="700" letter-spacing="1.2" fill="${textColor}" opacity="0.65">ISSUE 01 · 2026</text>`
        );

        if (firstSlot) {
            const coverX = firstSlot.x + 24;
            const coverY = firstSlot.y + 48;
            parts.push(
                `<text x="${coverX}" y="${coverY}" font-family="Impact, 'Arial Narrow', sans-serif" font-size="${Math.round(w * 0.032)}" letter-spacing="1" fill="#ffffff" stroke="rgba(24,18,34,0.55)" stroke-width="5" paint-order="stroke">THE GEN Z ISSUE</text>`
            );
            parts.push(
                `<text x="${coverX}" y="${coverY + 28}" font-family="'Trebuchet MS', Arial, sans-serif" font-size="${Math.round(w * 0.018)}" font-weight="700" letter-spacing="2" fill="#ffffff" stroke="rgba(24,18,34,0.5)" stroke-width="4" paint-order="stroke">PHOTOBOOTH EDITION · 2026</text>`
            );
        }
    }

    if (variant === "photodump") {
        const tapeStyles: Array<{ color: string; angle: number; corner?: boolean }> = [
            { color: "#f8ebb8", angle: -7 },
            { color: "#f9a8c4", angle: 6 },
            { color: "#d7ebdd", angle: -34, corner: true },
            { color: "#e7dff8", angle: 5 },
            { color: "#fbdcc8", angle: -5 },
        ];
        slots.forEach((slot, index) => {
            const style = tapeStyles[index];
            if (!style) return;
            const cx = style.corner ? slot.x + 32 : slot.x + slot.w * 0.5;
            const cy = style.corner ? slot.y + 8 : slot.y - 2;
            parts.push(tape(cx, cy, style.angle, style.color, 116, 32));
        });

        const sparkleX = w - 54;
        const sparkleY = 482;
        parts.push(
            `<path d="M ${sparkleX} ${sparkleY - 24} Q ${sparkleX + 4} ${sparkleY - 4} ${sparkleX + 24} ${sparkleY} Q ${sparkleX + 4} ${sparkleY + 4} ${sparkleX} ${sparkleY + 24} Q ${sparkleX - 4} ${sparkleY + 4} ${sparkleX - 24} ${sparkleY} Q ${sparkleX - 4} ${sparkleY - 4} ${sparkleX} ${sparkleY - 24} Z" fill="#ffd166" stroke="#6b4a12" stroke-width="3" stroke-linejoin="round"/>`
        );
        const heartX = 38;
        const heartY = 498;
        parts.push(
            `<path d="M ${heartX} ${heartY + 12} C ${heartX - 20} ${heartY - 2}, ${heartX - 10} ${heartY - 20}, ${heartX} ${heartY - 8} C ${heartX + 10} ${heartY - 20}, ${heartX + 20} ${heartY - 2}, ${heartX} ${heartY + 12} Z" fill="none" stroke="#e98e9e" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" transform="rotate(-10 ${heartX} ${heartY})"/>`
        );
    }

    // ---------- Frame ----------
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

    // ---------- Caption & date ----------
    const baseCaptionSize = Math.max(16, w * CAPTION_SIZE_SCALE[captionSize]);
    const maxCaptionWidth = w * (variant === "polaroid" ? 0.74 : 0.82);
    const estimatedCaptionWidth = displayCaption.length * baseCaptionSize * 0.62;
    const captionFontSize =
        estimatedCaptionWidth > maxCaptionWidth
            ? baseCaptionSize * (maxCaptionWidth / estimatedCaptionWidth)
            : baseCaptionSize;
    const dateFontSize = Math.max(12, w * 0.0175);
    const dateInPhoto = dateStyle === "digital" || dateStyle === "film";
    const footerHasDate = showDate && !dateInPhoto;

    let captionY = bottomCenter + captionFontSize * 0.32;
    let dateY = bottomCenter + dateFontSize * 0.35;
    if (displayCaption && footerHasDate) {
        const gap = Math.max(6, Math.round(w * 0.008));
        const blockHeight = captionFontSize + gap + dateFontSize;
        const blockTop = bottomCenter - blockHeight / 2;
        captionY = blockTop + captionFontSize * 0.8;
        dateY = blockTop + captionFontSize + gap + dateFontSize * 0.8;
    }

    if (displayCaption) {
        parts.push(
            `<text x="${w / 2}" y="${round(captionY)}" text-anchor="middle" font-family="${CAPTION_FONT_FAMILY[captionFont]}" font-size="${round(captionFontSize)}" font-weight="700"${captionFont === "condensed" || captionFont === "pixel" ? ' letter-spacing="0.5"' : ""} fill="${captionFill}">${escapeXml(displayCaption)}</text>`
        );
    }

    if (showDate && dateStyle === "classic") {
        parts.push(
            `<text x="${w / 2}" y="${round(dateY)}" text-anchor="middle" font-family="'Courier New', monospace" font-size="${round(dateFontSize)}" font-weight="700" letter-spacing="${round(dateFontSize * 0.05)}" fill="${captionFill}" opacity="0.72">${escapeXml(dateText)}</text>`
        );
    }

    if (showDate && dateStyle === "handwritten") {
        parts.push(
            `<text x="${w / 2}" y="${round(dateY)}" text-anchor="middle" font-family="'Segoe Print', 'Comic Sans MS', cursive" font-size="${round(dateFontSize * 1.05)}" font-weight="600" fill="${captionFill}" opacity="0.8" transform="rotate(-2 ${w / 2} ${round(dateY)})">— ${escapeXml(dateText)} —</text>`
        );
    }

    if (showDate && dateInPhoto && lastSlot) {
        const isDigital = dateStyle === "digital";
        const stampSize = isDigital ? Math.max(15, w * 0.022) : Math.max(12, w * 0.018);
        const stampX = lastSlot.x + lastSlot.w - Math.max(14, lastSlot.w * 0.03);
        const stampY = lastSlot.y + lastSlot.h - Math.max(12, lastSlot.h * 0.05);
        const angle = lastSlot.rotate ?? 0;
        const cx = lastSlot.x + lastSlot.w / 2;
        const cy = lastSlot.y + lastSlot.h / 2;
        const stamp = `<text x="${round(stampX)}" y="${round(stampY)}" text-anchor="end" font-family="'Courier New', monospace" font-size="${round(stampSize)}" font-weight="700" letter-spacing="${isDigital ? round(stampSize * 0.05) : round(stampSize * 0.1)}" fill="#ffb057" stroke="rgba(38,18,6,0.7)" stroke-width="${round(stampSize * 0.17)}" paint-order="stroke" opacity="0.95">${escapeXml(dateText)}</text>`;
        parts.push(
            angle
                ? `<g transform="rotate(${angle} ${round(cx)} ${round(cy)})">${stamp}</g>`
                : stamp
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

function createNoisePattern(ctx: CanvasRenderingContext2D): CanvasPattern | null {
    const tile = document.createElement("canvas");
    tile.width = 128;
    tile.height = 128;
    const tileCtx = tile.getContext("2d");
    if (!tileCtx) return null;
    const imageData = tileCtx.createImageData(tile.width, tile.height);
    for (let i = 0; i < imageData.data.length; i += 4) {
        const value = Math.floor(Math.random() * 256);
        imageData.data[i] = value;
        imageData.data[i + 1] = value;
        imageData.data[i + 2] = value;
        imageData.data[i + 3] = 255;
    }
    tileCtx.putImageData(imageData, 0, 0);
    return ctx.createPattern(tile, "repeat");
}

function drawEffectOverlays(
    ctx: CanvasRenderingContext2D,
    rect: Rect,
    effect: FilterEffect,
    noisePattern: CanvasPattern | null
): void {
    const { x, y, w, h } = rect;
    const cx = x + w / 2;
    const cy = y + h / 2;
    const farCorner = Math.hypot(w / 2, h / 2);

    ctx.save();

    if (effect.glow) {
        const glowRadius = Math.max(w, h) * 0.62;
        const alpha = Math.min(0.7, effect.glow * 1.4);
        const gradient = ctx.createRadialGradient(
            cx,
            y + h * 0.38,
            0,
            cx,
            y + h * 0.38,
            glowRadius
        );
        gradient.addColorStop(0, `rgba(255,244,214,${alpha})`);
        gradient.addColorStop(1, "rgba(255,244,214,0)");
        ctx.globalCompositeOperation = "screen";
        ctx.fillStyle = gradient;
        ctx.fillRect(x, y, w, h);
    }

    if (effect.vignette) {
        const gradient = ctx.createRadialGradient(
            cx,
            cy,
            farCorner * 0.46,
            cx,
            cy,
            farCorner * 1.02
        );
        gradient.addColorStop(0, "rgba(0,0,0,0)");
        gradient.addColorStop(1, `rgba(0,0,0,${0.88 * effect.vignette})`);
        ctx.globalCompositeOperation = "source-over";
        ctx.fillStyle = gradient;
        ctx.fillRect(x, y, w, h);
    }

    if (effect.scanlines) {
        const lineHeight = Math.max(2, Math.round(w / 220));
        const gap = Math.max(2, Math.round(w / 150));
        ctx.globalCompositeOperation = "source-over";
        ctx.fillStyle = `rgba(0,0,0,${Math.min(0.5, effect.scanlines * 1.25)})`;
        for (let lineY = y; lineY < y + h; lineY += lineHeight + gap) {
            ctx.fillRect(x, lineY, w, lineHeight);
        }
    }

    if (effect.grain && noisePattern) {
        ctx.globalCompositeOperation = "overlay";
        ctx.globalAlpha = Math.min(0.62, effect.grain * 1.9);
        ctx.fillStyle = noisePattern;
        ctx.fillRect(x, y, w, h);
    }

    ctx.restore();
}

function drawPhotoSlot(
    ctx: CanvasRenderingContext2D,
    img: HTMLImageElement,
    rect: Rect,
    effect: FilterEffect,
    noisePattern: CanvasPattern | null,
    withShadow: boolean
): void {
    const cx = rect.x + rect.w / 2;
    const cy = rect.y + rect.h / 2;
    const angle = rect.rotate ?? 0;

    ctx.save();
    if (angle) {
        ctx.translate(cx, cy);
        ctx.rotate((angle * Math.PI) / 180);
        ctx.translate(-cx, -cy);
    }

    if (withShadow) {
        ctx.save();
        ctx.shadowColor = "rgba(40,28,55,0.22)";
        ctx.shadowBlur = 18;
        ctx.shadowOffsetY = 10;
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
        ctx.restore();
    }

    ctx.beginPath();
    ctx.rect(rect.x, rect.y, rect.w, rect.h);
    ctx.clip();

    ctx.filter = effect.css;
    drawImageCover(ctx, img, rect);
    ctx.filter = "none";

    drawEffectOverlays(ctx, rect, effect, noisePattern);
    ctx.restore();
}

function roundedRectPath(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    radius: number
): void {
    const r = Math.min(radius, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
}

export async function renderPhotoStrip(params: RenderParams): Promise<string> {
    const { layout, filter } = params;
    const { canvasW: w, canvasH: h } = layout;
    const effect = FILTER_EFFECTS[filter];
    const shadowedLayout = layout.variant === "photodump" || layout.variant === "polaroid";

    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas tidak tersedia");

    ctx.fillStyle = PAPER_COLORS[params.paper].hex;
    ctx.fillRect(0, 0, w, h);

    const [photoImgs, overlayImg, decorationImg, stickerImgs] = await Promise.all([
        Promise.all(params.shots.map((shot) => (shot ? loadImage(shot) : Promise.resolve(null)))),
        (async () => {
            const overlaySvg = buildOverlaySvg({
                layout,
                frame: params.frame,
                paper: params.paper,
                caption: params.caption,
                captionFont: params.captionFont,
                captionColor: params.captionColor,
                captionSize: params.captionSize,
                dateStyle: params.dateStyle,
                dateText: getDateText(params.dateStyle),
                showDate: params.showDate,
            });
            return overlaySvg ? loadImage(svgToDataUri(overlaySvg)) : null;
        })(),
        params.decorationSvg ? loadImage(svgToDataUri(params.decorationSvg)) : Promise.resolve(null),
        Promise.all(
            params.stickers.map((sticker) =>
                loadImage(sticker.src).catch(() => null)
            )
        ),
    ]);

    const noisePattern = createNoisePattern(ctx);

    photoImgs.forEach((img, index) => {
        if (!img) return;
        const rect = layout.slots[index];
        if (!rect) return;
        drawPhotoSlot(ctx, img, rect, effect, noisePattern, shadowedLayout);
    });

    if (overlayImg) {
        ctx.drawImage(overlayImg, 0, 0, w, h);
    }

    params.stickers.forEach((sticker, index) => {
        const img = stickerImgs[index];
        if (!img) return;
        ctx.drawImage(img, sticker.x, sticker.y, sticker.size, sticker.size);
    });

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

export async function renderStoryImage(sourceDataUrl: string): Promise<string> {
    const W = 1080;
    const H = 1920;
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas tidak tersedia");

    const img = await loadImage(sourceDataUrl);

    // Blurred background from the generated result.
    ctx.save();
    ctx.filter = "blur(38px) brightness(0.6) saturate(1.15)";
    drawImageCover(ctx, img, { x: -90, y: -90, w: W + 180, h: H + 180 });
    ctx.restore();

    const shade = ctx.createLinearGradient(0, 0, 0, H);
    shade.addColorStop(0, "rgba(24,16,38,0.32)");
    shade.addColorStop(0.5, "rgba(24,16,38,0.16)");
    shade.addColorStop(1, "rgba(24,16,38,0.62)");
    ctx.fillStyle = shade;
    ctx.fillRect(0, 0, W, H);

    // Fit the finished photobooth result inside the story safe area.
    const maxW = 920;
    const maxH = 1520;
    const scale = Math.min(maxW / img.width, maxH / img.height);
    const drawW = Math.round(img.width * scale);
    const drawH = Math.round(img.height * scale);
    const drawX = Math.round((W - drawW) / 2);
    const drawY = Math.round((H - 120 - drawH) / 2);

    ctx.save();
    ctx.shadowColor = "rgba(0,0,0,0.48)";
    ctx.shadowBlur = 54;
    ctx.shadowOffsetY = 26;
    ctx.fillStyle = "#ffffff";
    roundedRectPath(ctx, drawX, drawY, drawW, drawH, 34);
    ctx.fill();
    ctx.restore();

    ctx.save();
    roundedRectPath(ctx, drawX, drawY, drawW, drawH, 34);
    ctx.clip();
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, drawX, drawY, drawW, drawH);
    ctx.restore();

    ctx.save();
    roundedRectPath(ctx, drawX, drawY, drawW, drawH, 34);
    ctx.strokeStyle = "rgba(255,255,255,0.75)";
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.restore();

    // Footer branding.
    ctx.save();
    ctx.textAlign = "center";
    ctx.fillStyle = "rgba(255,255,255,0.94)";
    ctx.font = "800 34px 'Trebuchet MS', 'Segoe UI', Arial, sans-serif";
    ctx.fillText("Snap & Edit", W / 2, H - 94);
    ctx.fillStyle = "rgba(255,255,255,0.68)";
    ctx.font = "600 22px 'Courier New', monospace";
    ctx.fillText("PHOTOBOOTH ONLINE · 9:16 STORY", W / 2, H - 56);
    ctx.restore();

    return canvas.toDataURL("image/png");
}
