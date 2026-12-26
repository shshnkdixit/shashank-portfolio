"use client"

// Footer Board: the footer's dark board (place it in a frame with the board's fill and corners; it fills the frame).
// It prints a line in big lit dots on a dim grid of dots, and every few seconds flies the dots over to the next line
// (Lines: a bright part and a grey part). Pointing at, or tabbing to, a link in the same section that holds a layer
// named "Hint (Don’t change layer name)" prints that hint instead (the footer's page and social chips have one), and
// the board goes back to its lines when the pointer leaves. The label in the corner can show the studio's own time:
// write {time} in it. The font follows a Type text style (Board Style), read from the hidden "Type - <Style> (Don’t
// change layer name)" samples on the page; Custom picks a font here. Before the page's scripts run (and in the
// editor) the first line shows as dotted text. The dots only run while the board is within a screen of the view.
import { useEffect, useRef, useState } from "react"

type Line = { line?: string; grey?: string }
type TS = {
    family: string
    weight: string
    style: string
    size: number
    lead: number
    track: number
    color: string
}
type Props = {
    lines: Line[]
    label: string
    timeZone: string
    boardStyle: string
    boardFont: any
    labelStyle: string
    ink: string
    accent: string
    dim: number
    dot: number
    phoneDot: number
    seconds: number
    hints: boolean
    style?: React.CSSProperties
}
const STYLES = [
    "Display L",
    "Display M",
    "Heading 1",
    "Heading 2",
    "Heading 3",
    "Heading 4",
    "Heading 5",
    "Heading 6",
    "Body L",
    "Body M",
    "Body S",
    "Body XS",
]
// older names of the text styles, still accepted
const STYLE_ALIAS: Record<string, string> = {
    Display: "Display L",
    H2: "Heading 1",
    H3: "Heading 5",
    Statement: "Heading 1",
    Body: "Body M",
    Label: "Body XS",
}
const styleOf = (s: string) => STYLE_ALIAS[s] || s
const DEFAULTS: Line[] = [
    { line: "Something to put on a shelf?", grey: "Tell us what you make." },
    { line: "hello@dotstudio.com", grey: "" },
    { line: "Fifteen minutes.", grey: "The first call is free." },
]
const MARK = " (Don’t change layer name)"
const HINT = `[data-framer-name="Hint${MARK}"]`

function readSample(root: HTMLElement, name: string): TS | null {
    let e: HTMLElement | null = root
    for (let i = 0; e && i < 14; i++, e = (e as HTMLElement).parentElement as HTMLElement | null) {
        const list = Array.from(
            (e as HTMLElement).querySelectorAll<HTMLElement>(
                `[data-framer-name="${name}${MARK}"]`
            )
        )
        if (!list.length) continue
        const h = list.find((x) => x.getClientRects().length) || list[0]
        const t = (h.querySelector(".framer-text") as HTMLElement) || h
        const c = getComputedStyle(t)
        const size = parseFloat(c.fontSize) || 16
        const ls =
            c.letterSpacing === "normal" ? 0 : parseFloat(c.letterSpacing) || 0
        const lead =
            c.lineHeight === "normal"
                ? 1.2
                : (parseFloat(c.lineHeight) || size) / size
        return {
            family: c.fontFamily,
            weight: c.fontWeight,
            style: c.fontStyle,
            size,
            lead,
            track: ls / size,
            color: c.color,
        }
    }
    return null
}
function fromFont(f: any, base: TS | null): TS | null {
    if (!f || typeof f !== "object") return base
    const size = parseFloat(f.fontSize) || (base ? base.size : 16)
    const ls =
        typeof f.letterSpacing === "string" && /em$/.test(f.letterSpacing)
            ? parseFloat(f.letterSpacing)
            : typeof f.letterSpacing === "string" && /px$/.test(f.letterSpacing)
              ? parseFloat(f.letterSpacing) / size
              : base
                ? base.track
                : 0
    return {
        family: f.fontFamily || (base ? base.family : "sans-serif"),
        weight: String(f.fontWeight || (base ? base.weight : "500")),
        style: f.fontStyle || "normal",
        size,
        lead: base ? base.lead : 1.1,
        track: isFinite(ls) ? ls : 0,
        color: base ? base.color : "#fff",
    }
}
// a colour (also var(--token-…)) as [r, g, b] 0..255, read through a probe element
function rgbOf(el: HTMLElement, c: string, fb: number[]) {
    const pr = document.createElement("span")
    pr.style.color = c
    pr.style.display = "none"
    el.appendChild(pr)
    const m = getComputedStyle(pr).color.match(/[\d.]+/g)
    pr.remove()
    return m && m.length >= 3 ? [+m[0], +m[1], +m[2]] : fb
}
const ease = (t: number) =>
    t < 0 ? 0 : t > 1 ? 1 : t * t * t * (t * (t * 6 - 15) + 10)
const timeIn = (tz: string) => {
    try {
        return new Intl.DateTimeFormat("en-GB", {
            hour: "2-digit",
            minute: "2-digit",
            timeZone: tz || undefined,
        }).format(new Date())
    } catch (e) {
        return ""
    }
}

/**
 * @framerSupportedLayoutWidth fixed
 * @framerSupportedLayoutHeight fixed
 */
export default function FooterBoard(props: Partial<Props>) {
    const {
        lines: lIn,
        label = "{time} in Rotterdam · studio open",
        timeZone = "Europe/Amsterdam",
        boardStyle = "H2",
        boardFont,
        labelStyle = "Label",
        ink = "#FFFFFF",
        accent = "#FF5B14",
        dim = 0.07,
        dot = 9,
        phoneDot = 5,
        seconds = 5.5,
        hints = true,
        style,
    } = props
    const lines = (Array.isArray(lIn) && lIn.length ? lIn : DEFAULTS).filter(
        (l) => l && (l.line || l.grey)
    )
    const isStatic = false
    const rootRef = useRef<HTMLDivElement>(null)
    const cvRef = useRef<HTMLCanvasElement>(null)
    const [ready, setReady] = useState(false)
    const [clock, setClock] = useState("")
    const [ty, setTy] = useState<{ b: TS | null; l: TS | null }>({
        b: null,
        l: null,
    })
    const fontKey = JSON.stringify([
        boardStyle,
        boardStyle === "Custom" ? boardFont : 0,
        labelStyle,
    ])

    // the board's font and the label's text style, read from the page's Type samples
    useEffect(() => {
        const root = rootRef.current
        if (!root) return
        let last = ""
        const run = () => {
            const pick = (sel: string, def: string) =>
                readSample(
                    root,
                    "Type - " +
                        (STYLES.includes(styleOf(sel))
                            ? styleOf(sel)
                            : styleOf(def))
                )
            const next = {
                b:
                    boardStyle === "Custom"
                        ? fromFont(boardFont, pick("H2", "H2"))
                        : pick(boardStyle, "H2"),
                l: pick(labelStyle, "Label"),
            }
            const k = JSON.stringify(next)
            if (k !== last) {
                last = k
                setTy(next)
            }
        }
        run()
        const timers = [300, 1200, 3000].map((ms) => window.setTimeout(run, ms))
        try {
            ;(document as any).fonts?.ready?.then(run)
        } catch (e) {}
        let mo: MutationObserver | null = null
        if (isStatic && typeof MutationObserver !== "undefined") {
            mo = new MutationObserver(() => requestAnimationFrame(run))
            mo.observe(document.head, {
                childList: true,
                subtree: true,
                characterData: true,
            })
        }
        return () => {
            timers.forEach((t) => window.clearTimeout(t))
            mo?.disconnect()
        }
    }, [isStatic, fontKey])

    // the studio's time in the label (set after mount so the server HTML and the first render agree)
    useEffect(() => {
        if (!/\{time\}/.test(label)) return
        const tick = () => setClock(timeIn(timeZone))
        tick()
        const id = window.setInterval(tick, 20000)
        return () => window.clearInterval(id)
    }, [label, timeZone])

    const linesKey = JSON.stringify(lines)
    const bKey = ty.b
        ? ty.b.family + "|" + ty.b.weight + "|" + ty.b.style + "|" + ty.b.track
        : ""
    useEffect(() => {
        if (isStatic) return
        const root = rootRef.current,
            cv = cvRef.current
        if (!root || !cv) return
        const g = cv.getContext("2d")
        if (!g) return
        const still = matchMedia("(prefers-reduced-motion: reduce)").matches
        const fam = ty.b ? ty.b.family : '"Inter", sans-serif'
        const wt =
            (ty.b && ty.b.style === "italic" ? "italic " : "") +
            (ty.b ? ty.b.weight : "500")
        const track = ty.b ? ty.b.track : -0.04
        const [ir, ig, ib] = rgbOf(root, ink, [255, 255, 255])
        const [ar, ag, ab] = rgbOf(root, accent, [255, 91, 20])
        const INK = `rgb(${ir},${ig},${ib})`,
            GREY = `rgba(${ir},${ig},${ib},.42)`,
            ACC = `rgb(${ar},${ag},${ab})`
        const DIM = `rgba(${ir},${ig},${ib},${Math.max(0, Math.min(0.5, dim))})`
        const segOf = (i: number) => {
            const l = lines[i] || {}
            const s: any[] = []
            if (l.line) s.push({ t: l.line })
            if (l.grey) s.push({ t: l.grey, tone: 1 })
            return s
        }

        let W = 0,
            H = 0,
            dpr = 1,
            cell = 9,
            cols = 0,
            rows = 0,
            ox = 0,
            oy = 0,
            grid: HTMLCanvasElement | null = null
        let cur: number[][] = [],
            from: number[][] = [],
            tgt: number[][] = [],
            t0 = -9,
            now = 0,
            segs: any[] | null = null,
            dirty = true
        let raf = 0,
            running = false,
            last = 0,
            t = 0,
            m = 0,
            held = false,
            built = false,
            curA: Element | null = null

        const targets = (segments: any[]) => {
            const c = document.createElement("canvas")
            c.width = cols
            c.height = rows
            const x = c.getContext("2d", { willReadFrequently: true })!
            const words: { w: string; tone: number }[] = []
            segments.forEach((s) =>
                String(s.t)
                    .split(/\s+/)
                    .filter(Boolean)
                    .forEach((w) => words.push({ w, tone: s.tone || 0 }))
            )
            const setFont = (sz: number) => {
                x.font = `${wt} ${sz}px ${fam}`
                try {
                    ;(x as any).letterSpacing = (track * sz).toFixed(2) + "px"
                } catch (e) {}
            }
            const maxL = cols < 90 ? 5 : 3
            let size = Math.floor(rows / 2.2),
                ls: { w: string; tone: number }[][] = [[]]
            for (; size > 6; size--) {
                setFont(size)
                ls = [[]]
                let lw = 0,
                    widest = 0
                const sp = x.measureText(" ").width
                for (const wd of words) {
                    const ww = x.measureText(wd.w).width,
                        ln = ls[ls.length - 1]
                    widest = Math.max(widest, ww)
                    if (ln.length && lw + sp + ww > cols - 4) {
                        ls.push([wd])
                        lw = ww
                    } else {
                        lw += (ln.length ? sp : 0) + ww
                        ln.push(wd)
                    }
                }
                // fits when the lines fit the height and the longest word (an email address) fits the width
                if (
                    ls.length * size * 1.02 <= rows - 3 &&
                    ls.length <= maxL &&
                    widest <= cols - 4
                )
                    break
            }
            setFont(size)
            const sp = x.measureText(" ").width,
                lh = size * 1.02,
                top = rows - ls.length * lh - 1
            ls.forEach((ln, k) => {
                let px = 2
                const base = top + k * lh + size * 0.8
                ln.forEach((wd, j) => {
                    if (j) px += sp
                    // tones by colour channel, so soft letter edges never read as the grey part
                    x.fillStyle = wd.tone === 1 ? "#00f" : "#000"
                    x.fillText(wd.w, px, base)
                    px += x.measureText(wd.w).width
                })
            })
            const d = x.getImageData(0, 0, cols, rows).data,
                out: number[][] = []
            for (let y = 0; y < rows; y++)
                for (let xx = 0; xx < cols; xx++) {
                    const i = (y * cols + xx) * 4
                    if (d[i + 3] < 110) continue
                    out.push([xx, y, d[i + 2] > 150 && d[i] < 100 ? 1 : 0])
                }
            return out
        }
        const measure = () => {
            const r = root.getBoundingClientRect()
            if (!r.width || !r.height) return false
            W = r.width
            H = r.height
            dpr = Math.min(devicePixelRatio || 1, 2)
            cv.width = Math.round(W * dpr)
            cv.height = Math.round(H * dpr)
            const ph = innerWidth <= 760
            cell = Math.max(3, ph ? phoneDot || 5 : dot || 9)
            const p = ph
                ? { l: 14, r: 14, t: 46, b: 12 }
                : { l: 20, r: 20, t: 56, b: 16 }
            cols = Math.floor((W - p.l - p.r) / cell)
            rows = Math.floor((H - p.t - p.b) / cell)
            ox = p.l + (W - p.l - p.r - cols * cell) / 2
            oy = p.t
            grid = document.createElement("canvas")
            grid.width = cv.width
            grid.height = cv.height
            const gg = grid.getContext("2d")!
            gg.setTransform(dpr, 0, 0, dpr, 0, 0)
            gg.fillStyle = DIM
            for (let y = 0; y < rows; y++)
                for (let x = 0; x < cols; x++) {
                    gg.beginPath()
                    gg.arc(
                        ox + x * cell + cell / 2,
                        oy + y * cell + cell / 2,
                        cell * 0.16,
                        0,
                        6.283
                    )
                    gg.fill()
                }
            if (segs) {
                tgt = targets(segs)
                cur = tgt.map((v) => v.slice())
                from = cur
                t0 = -9
            }
            dirty = true
            return true
        }
        const print = (s: any[]) => {
            if (!cols && !measure()) return
            segs = s
            const tt = targets(s)
            from = tt.map((_, k) =>
                cur.length
                    ? cur[k % cur.length].slice()
                    : [Math.random() * cols, rows + 4, 0]
            )
            tgt = tt
            t0 = now
            dirty = true
        }
        const frame = (ts: number) => {
            raf = requestAnimationFrame(frame)
            const dt = Math.min(0.05, (ts - last) / 1000)
            last = ts
            now = ts / 1000
            if (!built) {
                if (!measure()) return
                built = true
                print(segOf(0))
                t0 = still ? -9 : now
                setReady(true)
            }
            if (!held && seconds > 0 && lines.length > 1) {
                const r = root.getBoundingClientRect(),
                    vh = innerHeight
                if (r.top < vh * 0.85 && r.bottom > vh * 0.15) {
                    t += dt
                    if (t > seconds) {
                        t = 0
                        m = (m + 1) % lines.length
                        print(segOf(m))
                    }
                }
            }
            const p = still ? 1 : Math.min(1, (now - t0) / 1.1)
            if (!dirty && p >= 1) return
            dirty = p < 1
            g.setTransform(1, 0, 0, 1, 0, 0)
            g.clearRect(0, 0, cv.width, cv.height)
            if (grid) g.drawImage(grid, 0, 0)
            g.setTransform(dpr, 0, 0, dpr, 0, 0)
            const next: number[][] = []
            for (let k = 0; k < tgt.length; k++) {
                const a = from[k] || tgt[k],
                    b = tgt[k]
                const e = ease((p - ((k % 13) / 13) * 0.3) / 0.7)
                const x = a[0] + (b[0] - a[0]) * e,
                    y = a[1] + (b[1] - a[1]) * e - Math.sin(e * Math.PI) * 3
                next.push([x, y, b[2]])
                g.fillStyle = b[2] === 1 ? GREY : INK
                g.beginPath()
                g.arc(
                    ox + x * cell + cell / 2,
                    oy + y * cell + cell / 2,
                    cell * 0.32,
                    0,
                    6.283
                )
                g.fill()
            }
            cur = p >= 1 ? tgt.map((v) => v.slice()) : next
        }
        const start = () => {
            if (running) return
            running = true
            last = performance.now()
            raf = requestAnimationFrame(frame)
        }
        const stop = () => {
            if (!running) return
            running = false
            cancelAnimationFrame(raf)
        }

        // links in the same section that carry a hint print it while pointed at or focused
        const scope =
            (root.closest('[data-framer-name^="Section - "]') as HTMLElement) ||
            document.body
        const hintOf = (el: EventTarget | null) => {
            const a =
                el && (el as Element).closest
                    ? (el as Element).closest("a")
                    : null
            if (!a || !scope.contains(a)) return null
            const h = a.querySelector(HINT)
            const txt = h ? (h.textContent || "").trim() : ""
            return txt ? { a, txt } : null
        }
        const enter = (e: Event) => {
            if (!hints || !built) return
            if ((e as PointerEvent).pointerType === "touch") return
            const h = hintOf(e.target)
            if (!h || h.a === curA) return
            curA = h.a
            held = true
            print([{ t: h.txt }])
        }
        const leave = (e: Event) => {
            if (!curA) return
            const to = (e as any).relatedTarget as Node | null
            if (to && curA.contains(to)) return
            curA = null
            held = false
            t = 0
            print(segOf(m))
        }
        window.addEventListener("pointerover", enter)
        window.addEventListener("pointerout", leave)
        window.addEventListener("focusin", enter)
        window.addEventListener("focusout", leave)
        // measure() rewrites the canvas size, so it waits for the next frame instead of running
        // inside the observer callback (keeps ResizeObserver from looping on its own output)
        let roRaf = 0
        const ro =
            typeof ResizeObserver !== "undefined"
                ? new ResizeObserver(() => {
                      if (roRaf) return
                      roRaf = requestAnimationFrame(() => {
                          roRaf = 0
                          if (built) measure()
                      })
                  })
                : null
        ro?.observe(root)
        let io: IntersectionObserver | null = null
        if (typeof IntersectionObserver !== "undefined") {
            io = new IntersectionObserver(
                (es) => {
                    const e = es[es.length - 1]
                    if (e.isIntersecting && e.boundingClientRect.height > 0)
                        start()
                    else stop()
                },
                { rootMargin: "100% 0px" }
            )
            io.observe(root)
        } else start()
        return () => {
            io?.disconnect()
            ro?.disconnect()
            if (roRaf) cancelAnimationFrame(roRaf)
            stop()
            window.removeEventListener("pointerover", enter)
            window.removeEventListener("pointerout", leave)
            window.removeEventListener("focusin", enter)
            window.removeEventListener("focusout", leave)
        }
    }, [
        isStatic,
        linesKey,
        bKey,
        ink,
        accent,
        dim,
        dot,
        phoneDot,
        seconds,
        hints,
    ])

    const first = lines[0] || {}
    const lab = label
        .replace("{time}", clock)
        .replace(/^\s*·\s*/, "")
        .trim()
    const tl = ty.l
    const labStyle: React.CSSProperties = tl
        ? {
              fontFamily: tl.family,
              fontWeight: tl.weight as any,
              fontSize: tl.size,
              letterSpacing: tl.track + "em",
          }
        : {}
    const fbStyle: React.CSSProperties = ty.b
        ? {
              fontFamily: ty.b.family,
              fontWeight: ty.b.weight as any,
              letterSpacing: ty.b.track + "em",
          }
        : {}
    const css = `
.fbd{position:relative;width:100%;height:100%;overflow:hidden;container-type:size;color:inherit}
.fbd canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
.fbd-lab{position:absolute;left:24px;top:20px;display:flex;align-items:center;gap:10px;font-size:15px;line-height:1.2;z-index:1;white-space:nowrap}
.fbd-lab i{width:7px;height:7px;border-radius:50%;flex:none}
.fbd-lab span{opacity:.6}
.fbd-fb{position:absolute;left:22px;right:22px;bottom:14px;margin:0;font-family:"Inter",sans-serif;font-weight:600;font-size:clamp(28px,min(17cqh,11cqw),170px);line-height:1.02;letter-spacing:-.04em;text-wrap:balance;-webkit-mask:radial-gradient(circle,#000 36%,transparent 46%) 0 0/8px 8px;mask:radial-gradient(circle,#000 36%,transparent 46%) 0 0/8px 8px;transition:opacity .3s}
.fbd-fb span{opacity:.42}
.fbd-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap;margin:0}
@media (max-width:760px){.fbd-lab{left:18px;top:16px;font-size:13px}.fbd-fb{left:14px;right:14px;bottom:10px;-webkit-mask-size:5px 5px;mask-size:5px 5px}}`
    return (
        <div ref={rootRef} className="fbd" style={{ ...style, color: ink }}>
            <style dangerouslySetInnerHTML={{ __html: css }} />
            {!isStatic && <canvas ref={cvRef} aria-hidden="true" />}
            <p
                className="fbd-fb"
                aria-hidden="true"
                style={{ ...fbStyle, opacity: ready && !isStatic ? 0 : 1 }}
            >
                {first.line} {first.grey ? <span>{first.grey}</span> : null}
            </p>
            {lab ? (
                <div className="fbd-lab" style={labStyle}>
                    <i style={{ background: accent }} />
                    <span>{lab}</span>
                </div>
            ) : null}
            <p className="fbd-sr">
                {lines
                    .map((l) => [l.line, l.grey].filter(Boolean).join(" "))
                    .join(" · ")}
            </p>
        </div>
    )
}
