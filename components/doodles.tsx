import type { CSSProperties, ReactNode, SVGProps } from "react";

type DoodleProps = Omit<SVGProps<SVGSVGElement>, "children"> & {
    children?: ReactNode;
};

function Doodle({ children, className = "", ...rest }: DoodleProps) {
    return (
        <svg
            viewBox="0 0 200 80"
            fill="none"
            stroke="currentColor"
            strokeWidth={3}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden
            className={`pointer-events-none select-none ${className}`}
            {...rest}
        >
            {children}
        </svg>
    );
}

export function Squiggle(props: DoodleProps) {
    return (
        <Doodle {...props}>
            <path d="M8 44 C 26 18, 44 64, 64 40 S 100 16, 120 42 S 156 62, 192 34" />
            <path d="M22 60 C 46 46, 66 70, 92 52" opacity="0.55" />
        </Doodle>
    );
}

export function PencilUnderline(props: DoodleProps) {
    return (
        <Doodle {...props}>
            <path d="M6 30 C 48 22, 112 20, 190 26" />
            <path d="M18 46 C 68 38, 122 36, 178 42" opacity="0.6" />
            <path d="M140 58 C 154 54, 170 52, 192 54" opacity="0.35" />
        </Doodle>
    );
}

export function MarkerSwash(props: DoodleProps) {
    return (
        <Doodle {...props}>
            <path d="M10 42 C 40 30, 74 34, 102 28 C 136 22, 164 26, 190 22" strokeWidth={8} opacity="0.6" />
            <path d="M24 54 C 62 44, 104 46, 150 40" strokeWidth={4} opacity="0.45" />
        </Doodle>
    );
}

export function Sparkle(props: DoodleProps) {
    return (
        <Doodle viewBox="0 0 120 120" {...props}>
            <path d="M60 10 C 63 42, 76 55, 110 60 C 76 64, 63 78, 60 110 C 57 78, 44 64, 10 60 C 44 55, 57 42, 60 10 Z" />
            <path d="M96 12 C 97 22, 101 26, 112 28 C 101 29, 97 34, 96 44 C 95 34, 91 29, 80 28 C 91 26, 95 22, 96 12 Z" strokeWidth={2.4} opacity="0.7" />
        </Doodle>
    );
}

export function StarDoodle(props: DoodleProps) {
    return (
        <Doodle viewBox="0 0 120 120" {...props}>
            <path d="M60 12 L 74 44 L 108 48 L 82 71 L 90 106 L 60 88 L 30 106 L 38 71 L 12 48 L 46 44 Z" />
        </Doodle>
    );
}

export function ArrowDoodle(props: DoodleProps) {
    return (
        <Doodle {...props}>
            <path d="M10 30 C 50 8, 110 14, 166 50" />
            <path d="M140 12 C 152 26, 160 40, 166 52" />
            <path d="M166 50 C 150 50, 136 56, 124 70" />
        </Doodle>
    );
}

export function Swirl(props: DoodleProps) {
    return (
        <Doodle viewBox="0 0 120 120" {...props}>
            <path d="M60 60 C 60 48, 74 44, 82 54 C 92 66, 82 86, 64 88 C 38 92, 20 70, 26 44 C 32 18, 66 8, 92 22 C 112 34, 116 62, 106 84" />
        </Doodle>
    );
}

export function Zigzag(props: DoodleProps) {
    return (
        <Doodle {...props}>
            <path d="M8 50 L 28 24 L 46 52 L 66 24 L 84 52 L 104 24 L 122 52 L 142 24 L 160 52 L 180 26 L 194 48" />
        </Doodle>
    );
}

export function HeartDoodle(props: DoodleProps) {
    return (
        <Doodle viewBox="0 0 120 120" {...props}>
            <path d="M60 100 C 28 78, 12 58, 16 38 C 20 20, 44 14, 60 34 C 76 14, 100 20, 104 38 C 108 58, 92 78, 60 100 Z" />
            <path d="M40 40 C 46 33, 54 34, 58 40" opacity="0.5" strokeWidth={2.4} />
        </Doodle>
    );
}

export function DotsCluster(props: DoodleProps) {
    return (
        <Doodle viewBox="0 0 120 120" {...props}>
            <circle cx="24" cy="30" r="4" fill="currentColor" stroke="none" />
            <circle cx="48" cy="18" r="3" fill="currentColor" stroke="none" />
            <circle cx="70" cy="34" r="5" fill="currentColor" stroke="none" />
            <circle cx="38" cy="56" r="3" fill="currentColor" stroke="none" />
            <circle cx="88" cy="58" r="4" fill="currentColor" stroke="none" />
            <circle cx="60" cy="80" r="3" fill="currentColor" stroke="none" />
            <circle cx="26" cy="88" r="4" fill="currentColor" stroke="none" opacity="0.6" />
        </Doodle>
    );
}

export function TapeStrip({
    className = "",
    color = "#f8d9e2",
}: {
    className?: string;
    color?: string;
}) {
    return (
        <span
            aria-hidden
            className={`washi-tape pointer-events-none absolute block h-6 w-20 opacity-90 ${className}`}
            style={{ "--tape-color": color } as CSSProperties}
        />
    );
}
