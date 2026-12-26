"use client"

// Mesh Tile: a rounded tile of three soft colour fields on charcoal with fine grain, a label at the top left and an
// icon printed in white halftone dots at the bottom right. Fills its frame.
import { useEffect, useMemo, useRef } from "react"

type Props = {
    colour1: string
    colour2: string
    colour3: string
    icon: "Pen" | "Box" | "Browser" | "Phone" | "Flag" | "None"
    label: string
    radius: number
    iconSize: number
    font?: React.CSSProperties
    style?: React.CSSProperties
}

let grainUrl = ""
function grain() {
    if (grainUrl || typeof document === "undefined") return grainUrl
    const g = document.createElement("canvas")
    g.width = g.height = 128
    const c = g.getContext("2d")!
    const d = c.createImageData(128, 128)
    for (let i = 0; i < d.data.length; i += 4) {
        const v = Math.random() * 255
        d.data[i] = d.data[i + 1] = d.data[i + 2] = v
        d.data[i + 3] = 255
    }
    c.putImageData(d, 0, 0)
    grainUrl = "url(" + g.toDataURL("image/png") + ")"
    return grainUrl
}

function drawIcon(cv: HTMLCanvasElement, k: string) {
    const S = 264,
        m = document.createElement("canvas")
    m.width = m.height = S
    const g = m.getContext("2d")!
    g.fillStyle = "#fff"
    g.strokeStyle = "#fff"
    g.lineWidth = 26
    g.lineCap = "round"
    g.lineJoin = "round"
    const rr = (x: number, y: number, w: number, h: number, r: number) => {
        g.beginPath()
        g.moveTo(x + r, y)
        g.arcTo(x + w, y, x + w, y + h, r)
        g.arcTo(x + w, y + h, x, y + h, r)
        g.arcTo(x, y + h, x, y, r)
        g.arcTo(x, y, x + w, y, r)
        g.closePath()
    }
    if (k === "Pen") {
        g.beginPath()
        g.moveTo(132, 22)
        g.lineTo(210, 150)
        g.lineTo(132, 242)
        g.lineTo(54, 150)
        g.closePath()
        g.fill()
        g.globalCompositeOperation = "destination-out"
        g.beginPath()
        g.arc(132, 150, 18, 0, 7)
        g.fill()
        g.fillRect(126, 40, 12, 100)
    }
    if (k === "Box") {
        g.beginPath()
        g.moveTo(132, 30)
        g.lineTo(234, 82)
        g.lineTo(234, 192)
        g.lineTo(132, 244)
        g.lineTo(30, 192)
        g.lineTo(30, 82)
        g.closePath()
        g.globalAlpha = 0.55
        g.fill()
        g.globalAlpha = 1
        g.beginPath()
        g.moveTo(132, 30)
        g.lineTo(234, 82)
        g.lineTo(132, 134)
        g.lineTo(30, 82)
        g.closePath()
        g.fill()
    }
    if (k === "Browser") {
        rr(24, 46, 216, 172, 26)
        g.globalAlpha = 0.55
        g.fill()
        g.globalAlpha = 1
        g.fillRect(24, 46, 216, 40)
        g.fillRect(52, 118, 90, 18)
        g.fillRect(52, 152, 150, 14)
    }
    if (k === "Phone") {
        rr(70, 18, 124, 228, 30)
        g.globalAlpha = 0.55
        g.fill()
        g.globalAlpha = 1
        g.beginPath()
        g.arc(132, 212, 14, 0, 7)
        g.fill()
        g.fillRect(92, 50, 80, 120)
    }
    if (k === "Flag") {
        g.fillRect(48, 26, 18, 220)
        g.beginPath()
        g.moveTo(66, 30)
        g.quadraticCurveTo(140, 0, 226, 40)
        g.lineTo(226, 140)
        g.quadraticCurveTo(140, 110, 66, 140)
        g.closePath()
        g.fill()
    }
    const d = g.getImageData(0, 0, S, S).data,
        c = cv.getContext("2d")!,
        cell = 11
    c.clearRect(0, 0, S, S)
    c.fillStyle = "rgba(255,255,255,.92)"
    for (let y = cell / 2; y < S; y += cell)
        for (let x = cell / 2; x < S; x += cell) {
            const v = d[((y | 0) * S + (x | 0)) * 4 + 3] / 255
            if (v > 0.02) {
                c.beginPath()
                c.arc(x, y, cell * 0.52 * Math.sqrt(v), 0, 7)
                c.fill()
            }
        }
}

function meshUrl(a: string, b: string, c3: string) {
    const W = 240,
        H = 360,
        cv = document.createElement("canvas")
    cv.width = W
    cv.height = H
    const g = cv.getContext("2d")!
    g.fillStyle = "#2a2a2c"
    g.fillRect(0, 0, W, H)
    const probe = (col: string) => {
        g.fillStyle = "#000"
        g.fillStyle = col
        return g.fillStyle as string
    }
    const blob = (
        x: number,
        y: number,
        rx: number,
        ry: number,
        col: string
    ) => {
        g.save()
        g.translate(x, y)
        g.scale(rx, ry)
        const r = g.createRadialGradient(0, 0, 0, 0, 0, 1)
        r.addColorStop(0, col)
        r.addColorStop(0.7, "rgba(0,0,0,0)")
        g.fillStyle = r
        g.globalCompositeOperation = "source-over"
        g.fillRect(-1, -1, 2, 2)
        g.restore()
    }
    blob(W * 0.15, H * 0.15, W * 0.7, H * 0.9, probe(a))
    blob(W * 0.9, H * 0.3, W * 0.6, H * 0.8, probe(b))
    blob(W * 0.5, H * 1.1, W * 0.8, H * 0.8, probe(c3))
    return "url(" + cv.toDataURL("image/jpeg", 0.9) + ")"
}

// colour controls may be colour styles; resolve them to plain colours first
function resolve(col: string) {
    if (!col || col.indexOf("var(") < 0 || typeof document === "undefined")
        return col
    const s = document.createElement("span")
    s.style.color = col
    document.body.appendChild(s)
    const out = getComputedStyle(s).color
    s.remove()
    return out
}

/**
 * @framerSupportedLayoutWidth fixed
 * @framerSupportedLayoutHeight fixed
 */
export default function MeshTile(props: Partial<Props>) {
    const {
        colour1 = "#3B9FDC",
        colour2 = "#F0893B",
        colour3 = "#F3A7B4",
        icon = "Pen",
        label = "",
        radius = 30,
        iconSize = 132,
        font,
        style,
    } = props
    const meshRef = useRef<HTMLDivElement>(null)
    const grainRef = useRef<HTMLDivElement>(null)
    const iconRef = useRef<HTMLCanvasElement>(null)
    useEffect(() => {
        if (meshRef.current) {
            meshRef.current.style.backgroundImage = meshUrl(
                resolve(colour1),
                resolve(colour2),
                resolve(colour3)
            )
            meshRef.current.style.backgroundSize = "100% 100%"
        }
        if (grainRef.current) grainRef.current.style.backgroundImage = grain()
    }, [colour1, colour2, colour3])
    useEffect(() => {
        if (iconRef.current && icon !== "None") drawIcon(iconRef.current, icon)
    }, [icon])
    // first paint (server and before the canvas): the same three fields as CSS gradients
    const fallback = useMemo(
        () =>
            `radial-gradient(70% 90% at 15% 15%, ${colour1}, transparent 70%), radial-gradient(60% 80% at 90% 30%, ${colour2}, transparent 70%), radial-gradient(80% 80% at 50% 110%, ${colour3}, transparent 70%), #2a2a2c`,
        [colour1, colour2, colour3]
    )
    const ff: React.CSSProperties = {
        fontFamily: '"Inter", "Inter Placeholder", sans-serif',
        fontWeight: 600,
        ...(font || {}),
    }
    return (
        <div
            style={{
                ...style,
                position: "relative",
                overflow: "hidden",
                isolation: "isolate",
                borderRadius: radius,
                background: fallback,
            }}
        >
            <div ref={meshRef} style={{ position: "absolute", inset: 0 }} />
            <div
                ref={grainRef}
                style={{
                    position: "absolute",
                    inset: 0,
                    opacity: 0.22,
                    backgroundSize: "128px 128px",
                }}
            />
            {label ? (
                <span
                    style={{
                        position: "absolute",
                        left: 22,
                        top: 20,
                        color: "#fff",
                        fontSize: 17,
                        lineHeight: 1.2,
                        letterSpacing: "-0.02em",
                        ...ff,
                    }}
                >
                    {label}
                </span>
            ) : null}
            {icon !== "None" && (
                <canvas
                    ref={iconRef}
                    width={264}
                    height={264}
                    aria-hidden="true"
                    style={{
                        position: "absolute",
                        right: 22,
                        bottom: 22,
                        width: iconSize,
                        height: iconSize,
                    }}
                />
            )}
        </div>
    )
}
