"use client"

// Tone: tells the page's Work Colours background which colours to take while the frame it sits in is in the middle
// of the screen. Place one inside each section (absolute, anywhere). Strength is how far the three colours stand out
// from the ground; Dark prints light dots on a dark ground. Follow Showreel takes the colours of the film playing.
// In the editor it shows as a small swatch chip; on the site it is invisible.

type Props = {
    ground: string
    colour1: string
    colour2: string
    colour3: string
    strength: number
    dark: boolean
    follow: boolean
    style?: React.CSSProperties
}

/**
 * @framerSupportedLayoutWidth auto
 * @framerSupportedLayoutHeight auto
 */
export default function Tone(props: Partial<Props>) {
    const {
        ground = "#DBDAD7",
        colour1 = "#3B9FDC",
        colour2 = "#F0893B",
        colour3 = "#F3A7B4",
        strength = 0.42,
        dark = false,
        follow = false,
        style,
    } = props
    const isStatic = false
    const data = {
        "data-ds-tone": "1",
        "data-g": ground,
        "data-c1": colour1,
        "data-c2": colour2,
        "data-c3": colour3,
        "data-k": String(strength),
        "data-dark": dark ? "1" : "0",
        "data-follow": follow ? "1" : "0",
    }
    if (!isStatic)
        return (
            <div
                {...data}
                aria-hidden="true"
                style={{
                    ...style,
                    width: 1,
                    height: 1,
                    opacity: 0,
                    pointerEvents: "none",
                }}
            />
        )
    const dot = (c: string) => (
        <span
            style={{
                width: 14,
                height: 14,
                borderRadius: 7,
                background: c,
                boxShadow: "inset 0 0 0 1px rgba(0,0,0,.12)",
            }}
        />
    )
    return (
        <div
            {...data}
            style={{
                ...style,
                display: "inline-flex",
                alignItems: "center",
                gap: 4,
                padding: "5px 10px 5px 6px",
                borderRadius: 999,
                background: dark ? "rgba(30,30,32,.9)" : "rgba(255,255,255,.9)",
                font: "500 12px/1 system-ui, sans-serif",
                color: dark ? "#fff" : "#121212",
                whiteSpace: "nowrap",
            }}
        >
            {dot(ground)}
            {follow ? (
                <span style={{ padding: "0 4px" }}>Showreel colours</span>
            ) : (
                [dot(colour1), dot(colour2), dot(colour3)]
            )}
            <span style={{ marginLeft: 4, opacity: 0.6 }}>Tone</span>
        </div>
    )
}
