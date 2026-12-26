"use client"

// Testimonials: a list of clients beside one client's picture and quote. The list on the left shows each client's
// face, name and role; the current one sits on a dark slab that glides to it, with an accent ring closing round the face while its quote is up, then the next
// one takes over. The picture in the middle comes in through a wave of halftone dots on each change: down from the top for a client lower in the list (and Next), up from the bottom for one higher up (and Previous); on the right the quote's rows
// rise out of a mask (the Grey Part in grey, orange quote marks) and, under it, the client's logo, name and role.
// Arrows and a counter sit under the list. Below 1000 px wide the list becomes a strip of faces with a timer ring.
// Type follows the site's text styles: Quote Style, Name Style and Small Style pick one of the Type styles (Display,
// H2, H3, Statement, Body, Label) and the text takes its font, spacing, line height and colour; Quote Size and Phone
// Quote Size set the quote's size (0 keeps the style's size). Custom shows a font picker instead. The section holds a
// small hidden frame "Type Samples (Don’t change layer name)" with one text per style; the code reads how each is drawn.
// Every quote is laid out in the same place, so the section keeps the height of the longest and nothing below moves.
// With Tint Page on, the page's Work Colours background takes the quote's Colour 1-3 while the quotes are on screen
// (the section's Tone must have Follow Showreel on). Reduced motion: no rise, no print, no automatic change.
import { useEffect, useLayoutEffect, useRef, useState } from "react"

type Img = { src?: string; alt?: string } | string | undefined
type Item = {
    quote?: string
    grey?: string
    name?: string
    role?: string
    detail?: string
    picture?: Img
    logo?: Img
    colour1?: string
    colour2?: string
    colour3?: string
}
type TS = {
    family: string
    weight: string
    style: string
    size: number
    lead: number
    track: number
    color: string
    transform: string
}
type Types = { q: TS | null; n: TS | null; s: TS | null }
type Props = {
    quotes: Item[]
    accent: string
    mark: boolean
    seconds: number
    tint: boolean
    quoteStyle: string
    quoteSize: number
    phoneQuoteSize: number
    quoteFont: any
    nameStyle: string
    nameFont: any
    smallStyle: string
    smallFont: any
    cardFill: string
    arrowBar: string
    arrowText: string
    radius: number
    parallax: number
    slab: string
    slabText: string
    slabWidth: string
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

const DEFAULTS: Item[] = [
    {
        quote: "They took eleven product lines and made them look like one company.",
        grey: "Our wholesale orders doubled the next season.",
        name: "Tiago Rebelo",
        role: "Founder, Rumo",
        detail: "Rumo · Packaging range, 2025",
        colour1: "#F2B33A",
        colour2: "#E8662F",
        colour3: "#2D4FB5",
    },
    {
        quote: "We asked for a takeaway cup and got the thing people photograph on the way out.",
        grey: "Takeaway went from a third of sales to half.",
        name: "Joris de Wit",
        role: "Owner, Kopje",
        detail: "Kopje · Brand and takeaway, 2024",
        colour1: "#3AA0D8",
        colour2: "#F08A3C",
        colour3: "#F2A9B8",
    },
    {
        quote: "They drew the boxes before the logo, and that is why the window works.",
        grey: "We stopped explaining what we sell.",
        name: "Daan Visser",
        role: "Co-founder, Bolo",
        detail: "Bolo · Boxes and shop window, 2024",
        colour1: "#2F5AD8",
        colour2: "#F4DC5A",
        colour3: "#F08FB0",
    },
]

// how a sample text in the section is drawn (its text style at the current width)
const MARK = " (Don’t change layer name)"
function readSample(root: HTMLElement, name: string): TS | null {
    let e: HTMLElement | null = root
    for (let i = 0; e && i < 12; i++, e = (e as HTMLElement).parentElement as HTMLElement | null) {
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
            transform: c.textTransform,
        }
    }
    return null
}
function fromFont(f: any, base: TS | null): TS | null {
    if (!f || typeof f !== "object") return base
    const size = parseFloat(f.fontSize) || (base ? base.size : 16)
    const unit = (v: any, rel: number, d: number) => {
        if (typeof v === "number") return v
        const x = parseFloat(v)
        if (!isFinite(x)) return d
        if (/em$/.test(v)) return x
        if (/%$/.test(v)) return x / 100
        if (/px$/.test(v)) return x / rel
        return x
    }
    return {
        family: f.fontFamily || (base ? base.family : "sans-serif"),
        weight: String(f.fontWeight || (base ? base.weight : "500")),
        style: f.fontStyle || "normal",
        size,
        lead: unit(f.lineHeight, size, base ? base.lead : 1.1),
        track: unit(f.letterSpacing, size, 0),
        color: base ? base.color : "#121212",
        transform: base ? base.transform : "none",
    }
}
const cssOf = (t: TS | null): React.CSSProperties =>
    t
        ? {
              fontFamily: t.family,
              fontWeight: t.weight as any,
              fontStyle: t.style,
              fontSize: t.size,
              lineHeight: t.lead,
              letterSpacing: t.track + "em",
              textTransform: t.transform as any,
              color: t.color,
          }
        : {}

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const sized = (s: string, px: number) =>
    /framerusercontent\.com\/images\//.test(s) && !/scale-down-to=/.test(s)
        ? s + (s.includes("?") ? "&" : "?") + "scale-down-to=" + px
        : s
const srcOf = (p: Img) => (!p ? "" : typeof p === "string" ? p : p.src || "")
const altOf = (p: Img, d: string) => (p && typeof p === "object" && p.alt) || d
// the focus point set on the picture in Framer (Position X / Y), as 0-1; without one, centred across and 30% down
const focusOf = (p: Img): [number, number] => {
    const o: any = p && typeof p === "object" ? p : null
    const n = (v: any, d: number) => {
        const x = parseFloat(v)
        return isFinite(x) ? Math.min(100, Math.max(0, x)) / 100 : d
    }
    return [n(o?.positionX, 0.5), n(o?.positionY, 0.3)]
}
const posOf = (p: Img) => {
    const [x, y] = focusOf(p)
    return (x * 100).toFixed(1) + "% " + (y * 100).toFixed(1) + "%"
}
const initials = (s?: string) =>
    (s || "")
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((w) => w[0])
        .join("")
        .toUpperCase()
const num = (i: number) => String(i + 1).padStart(2, "0")
function hexOf(el: HTMLElement, c?: string) {
    if (!c) return "#cccccc"
    const pr = document.createElement("span")
    pr.style.color = c
    pr.style.display = "none"
    el.appendChild(pr)
    const m = getComputedStyle(pr).color.match(/[\d.]+/g)
    pr.remove()
    if (!m || m.length < 3) return "#cccccc"
    return (
        "#" +
        [0, 1, 2]
            .map((i) => Math.round(+m[i]).toString(16).padStart(2, "0"))
            .join("")
    )
}
// Dot caret for the arrows, the same as the project slider's: five dots in a chevron on a 5 × 5 grid. While the
// button is hovered or focused its dots dip small one after another, from the two tails to the tip, and grow back.
const DS_SHAPE: [number, number][] = [
    [0, 0],
    [1, 1],
    [2, 2],
    [1, 3],
    [0, 4],
]
const dsOn = (off: number) => {
    const s = new Set<number>()
    for (const [c, r] of DS_SHAPE) {
        const x = c + off
        if (x >= 0 && x < 5) s.add(r * 5 + x)
    }
    return s
}
const DS_REST = dsOn(1)
const REEL = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"]
const DS_LAG = [2, 1, 0, 1, 2]
const DS_PULSE = 1.4
function DotSteps({ cell = 4, dot = 3 }: { cell?: number; dot?: number }) {
    const ref = useRef<HTMLSpanElement>(null)
    useEffect(() => {
        const root = ref.current
        if (!root) return
        const host = root.closest("a, button") as HTMLElement | null
        if (!host) return
        const kids = Array.from(root.children) as HTMLElement[]
        const lit = DS_SHAPE.map(([c, r]) => kids[r * 5 + c + 1])
        const snap = () => {
            root.style.translate = ""
            const r = root.getBoundingClientRect(),
                d = window.devicePixelRatio || 1
            root.style.translate =
                (Math.round(r.left * d) / d - r.left).toFixed(3) + "px 0px"
        }
        const snapLater = () => window.setTimeout(snap, 700)
        requestAnimationFrame(snap)
        window.addEventListener("resize", snap)
        host.addEventListener("pointerleave", snapLater)
        host.addEventListener("focusout", snapLater)
        const still =
            window.matchMedia &&
            window.matchMedia("(prefers-reduced-motion: reduce)").matches
        let raf = 0,
            t0 = 0,
            want = false,
            stopAt = Infinity
        const tick = (now: number) => {
            const t = (now - t0) / 1000
            let done = true
            for (let k = 0; k < 5; k++) {
                let ph = Math.max(
                    0,
                    (t - (2 - DS_LAG[k]) * 0.12 * DS_PULSE) / DS_PULSE
                )
                if (ph >= stopAt) ph = stopAt
                else done = false
                const f = ph - Math.floor(ph),
                    w = Math.sin(Math.PI * Math.min(1, f / 0.6))
                lit[k] &&
                    lit[k].style.setProperty(
                        "--s",
                        (1 - 0.7 * w * w).toFixed(3)
                    )
            }
            if (done && !want) {
                raf = 0
                root.removeAttribute("data-dip")
                lit.forEach((e) => e && e.style.removeProperty("--s"))
                return
            }
            raf = requestAnimationFrame(tick)
        }
        const start = () => {
            want = true
            if (still) return
            stopAt = Infinity
            if (!raf) {
                t0 = performance.now()
                root.setAttribute("data-dip", "")
                raf = requestAnimationFrame(tick)
            }
        }
        const stop = () => {
            want = false
            if (raf)
                stopAt = Math.max(
                    1,
                    Math.ceil((performance.now() - t0) / 1000 / DS_PULSE)
                )
        }
        host.addEventListener("pointerenter", start)
        host.addEventListener("pointerleave", stop)
        host.addEventListener("focusin", start)
        host.addEventListener("focusout", stop)
        return () => {
            window.removeEventListener("resize", snap)
            host.removeEventListener("pointerleave", snapLater)
            host.removeEventListener("focusout", snapLater)
            host.removeEventListener("pointerenter", start)
            host.removeEventListener("pointerleave", stop)
            host.removeEventListener("focusin", start)
            host.removeEventListener("focusout", stop)
            if (raf) cancelAnimationFrame(raf)
        }
    }, [])
    return (
        <span
            ref={ref}
            className="ds"
            aria-hidden="true"
            style={{
                display: "grid",
                gridTemplateColumns: `repeat(5, ${cell}px)`,
                gridTemplateRows: `repeat(5, ${cell}px)`,
                ["--d" as any]: dot + "px",
            }}
        >
            {Array.from({ length: 25 }, (_, k) => (
                <i key={k} data-on={DS_REST.has(k) ? "1" : "0"} />
            ))}
        </span>
    )
}

/**
 * @framerSupportedLayoutWidth fixed
 * @framerSupportedLayoutHeight auto
 */
export default function Testimonials(props: Partial<Props>) {
    const {
        quotes: qIn,
        accent = "#FF5B14",
        mark = true,
        seconds = 7,
        tint = true,
        quoteStyle = "Body",
        quoteSize = 30,
        phoneQuoteSize = 21,
        quoteFont,
        nameStyle = "Body",
        nameFont,
        smallStyle = "Label",
        smallFont,
        cardFill = "#FFFFFF",
        radius = 34,
        parallax = 8,
        slab = "#121212",
        slabText = "#FFFFFF",
        slabWidth = "Fit",
        arrowBar = "#FD4701",
        arrowText = "#FFFFFF",
        style,
    } = props
    const quotes = (Array.isArray(qIn) && qIn.length ? qIn : DEFAULTS).filter(
        (q) => q && (q.quote || q.grey)
    )
    const n = quotes.length
    const isStatic = false
    const par = Math.max(0, Math.min(20, Number(parallax) || 0))
    const [cur, setCur] = useState(0)
    const [prev, setPrev] = useState(-1)
    const [moved, setMoved] = useState(false)
    const [near, setNear] = useState(false)
    const [ty, setTy] = useState<Types>({ q: null, n: null, s: null })
    const rootRef = useRef<HTMLDivElement>(null)
    // fromTop: the next picture's dot wave comes down from the top (a client lower in the list, Next, the timer);
    // otherwise it rises from the bottom (a client higher up, Previous)
    const st = useRef({
        t: 0,
        hover: false,
        cur: 0,
        still: false,
        fromTop: true,
    })
    st.current.cur = cur
    const fontKey = JSON.stringify([
        quoteStyle,
        quoteStyle === "Custom" ? quoteFont : 0,
        nameStyle,
        nameStyle === "Custom" ? nameFont : 0,
        smallStyle,
        smallStyle === "Custom" ? smallFont : 0,
    ])

    useEffect(() => {
        const root = rootRef.current
        if (!root) return
        let last = ""
        const run = () => {
            const pick = (sel: string, font: any, def: string) =>
                sel === "Custom"
                    ? fromFont(font, readSample(root, "Type - " + styleOf(def)))
                    : readSample(
                          root,
                          "Type - " +
                              (STYLES.includes(styleOf(sel))
                                  ? styleOf(sel)
                                  : styleOf(def))
                      )
            const next: Types = {
                q: pick(quoteStyle, quoteFont, "Body"),
                n: pick(nameStyle, nameFont, "Body"),
                s: pick(smallStyle, smallFont, "Label"),
            }
            const k = JSON.stringify(next)
            if (k !== last) {
                last = k
                setTy(next)
            }
        }
        run()
        let raf = 0
        const later = () => {
            cancelAnimationFrame(raf)
            raf = requestAnimationFrame(run)
        }
        const timers = [300, 1200, 3000].map((ms) => window.setTimeout(run, ms))
        try {
            ;(document as any).fonts?.ready?.then(run)
        } catch (e) {}
        window.addEventListener("resize", later)
        let mo: MutationObserver | null = null
        if (isStatic && typeof MutationObserver !== "undefined") {
            mo = new MutationObserver(later)
            mo.observe(document.head, {
                childList: true,
                subtree: true,
                characterData: true,
            })
        }
        return () => {
            cancelAnimationFrame(raf)
            timers.forEach((t) => window.clearTimeout(t))
            window.removeEventListener("resize", later)
            mo?.disconnect()
        }
    }, [isStatic, fontKey])

    const go = (i: number, forward?: boolean) => {
        const next = ((i % n) + n) % n
        if (next === st.current.cur) return
        st.current.fromTop =
            forward === undefined ? next > st.current.cur : forward
        st.current.t = 0
        setMoved(true)
        setPrev(st.current.cur)
        setCur(next)
    }

    // auto-advance while the section is mid-screen (paused while the pointer is on it), the timer fill, the tint.
    // The loop runs only while the section is within a screen of the view.
    useEffect(() => {
        if (isStatic || !n) return
        const root = rootRef.current
        if (!root) return
        st.current.still = matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches
        const S: any = ((window as any).__dsField = (window as any)
            .__dsField || { live: null, road: { on: 0 }, cell: 5.2 })
        let took = false,
            saved: any = null,
            raf = 0,
            last = 0,
            shown = -1,
            cols: any = null,
            running = false,
            lastY = ""
        const release = () => {
            if (took) {
                S.live = saved
                took = false
            }
        }
        const frame = (now: number) => {
            raf = requestAnimationFrame(frame)
            const dt = Math.min(0.05, (now - last) / 1000)
            last = now
            const r = root.getBoundingClientRect(),
                vh = innerHeight
            const mid = r.top < vh * 0.7 && r.bottom > vh * 0.3
            // parallax: the photo drifts inside its frame with the scroll position alone (no easing of its own, so it
            // never lags the page's Smooth Scroll): up to Parallax % of the frame's height either way
            if (par > 0 && !st.current.still) {
                const ph = root.querySelector<HTMLElement>(".tl-ph")
                if (ph) {
                    const b = ph.getBoundingClientRect()
                    if (b.height) {
                        const k = clamp(
                            (b.top + b.height / 2 - vh / 2) /
                                (vh / 2 + b.height / 2),
                            -1,
                            1
                        )
                        const y = (-k * par).toFixed(2) + "%"
                        if (y !== lastY) {
                            lastY = y
                            ph.style.setProperty("--tl-py", y)
                        }
                    }
                }
            }
            const i = st.current.cur
            if (tint) {
                if (shown !== i) {
                    const q = quotes[i] || {}
                    cols = {
                        c1: hexOf(root, q.colour1),
                        c2: hexOf(root, q.colour2),
                        c3: hexOf(root, q.colour3),
                    }
                    shown = i
                }
                if (mid) {
                    if (!took) {
                        saved = S.live
                        took = true
                    }
                    S.live = cols
                } else release()
            }
            if (
                !mid ||
                st.current.hover ||
                seconds <= 0 ||
                n < 2 ||
                st.current.still
            )
                return
            st.current.t += dt
            const p = clamp(st.current.t / seconds).toFixed(4)
            root.querySelectorAll<HTMLElement>(
                '[data-tl-i][aria-current="true"]'
            ).forEach((b) => b.style.setProperty("--p", p))
            if (st.current.t > seconds) go(i + 1, true)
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
            release()
        }
        let io: IntersectionObserver | null = null
        if (typeof IntersectionObserver !== "undefined") {
            io = new IntersectionObserver(
                (es) => {
                    const e = es[es.length - 1]
                    if (e.isIntersecting && e.boundingClientRect.height > 0) {
                        start()
                        setNear(true)
                    } else stop()
                },
                { rootMargin: "100% 0px" }
            )
            io.observe(root)
        } else start()
        return () => {
            io?.disconnect()
            stop()
        }
    }, [
        isStatic,
        n,
        seconds,
        tint,
        par,
        JSON.stringify(quotes.map((q) => [q.colour1, q.colour2, q.colour3])),
    ])

    // a new quote's words rise a row at a time: every word in a row shares its row's delay
    useLayoutEffect(() => {
        const root = rootRef.current
        if (!root || !moved) return
        root.querySelectorAll<HTMLElement>("[data-tl-i]").forEach((b) =>
            b.style.setProperty("--p", "0")
        )
        const ws = Array.from(root.querySelectorAll<HTMLElement>(".tl-q.on .w"))
        const tops: number[] = []
        for (const w of ws) {
            const t = (w.parentElement as HTMLElement).offsetTop
            let k = tops.findIndex((x) => Math.abs(x - t) < 6)
            if (k < 0) k = tops.push(t) - 1
            w.style.animationDelay = (0.2 + k * 0.09).toFixed(3) + "s"
        }
    }, [cur, moved])

    // the new picture comes up through a wave of halftone dots that rises from the bottom: each dot clips the real
    // photo and grows until the dots join, then the picture itself takes over. Parallax in the change: the new photo
    // rises into place inside the dots while the old one drifts up, closer and darker.
    useLayoutEffect(() => {
        const root = rootRef.current
        if (!root || !moved || isStatic) return
        if (matchMedia("(prefers-reduced-motion: reduce)").matches) return
        const ph = root.querySelector<HTMLElement>(".tl-ph")
        const img = ph?.querySelector<HTMLImageElement>("img.on")
        if (!ph || !img) return
        img.style.visibility = "hidden"
        let raf = 0,
            cv: HTMLCanvasElement | null = null,
            dead = false,
            wait = 0
        const done = () => {
            cancelAnimationFrame(raf)
            window.clearTimeout(wait)
            cv?.remove()
            img.style.visibility = ""
        }
        // both photos are drawn from plain copies of their files: an img with a srcset reports its size scaled to its
        // slot, not the file's pixels
        const pic = new Image(),
            opic = new Image()
        const oldImg = ph.querySelector<HTMLImageElement>("img.pr")
        // a photo's cover crop (centred across, 30% down, as the img is drawn), grown by a and held at the top
        // (anchor 0) or the bottom (anchor 1) of the frame, so it can move without ever showing an edge
        const cover = (
            g: CanvasRenderingContext2D,
            im: HTMLImageElement,
            W: number,
            H: number,
            a: number,
            anchor: number,
            f: [number, number]
        ) => {
            const iw = im.naturalWidth,
                ih = im.naturalHeight,
                ia = iw / ih,
                ca = W / H
            let sw = iw,
                sh = ih,
                sx = 0,
                sy = 0
            if (ia > ca) {
                sw = ih * ca
                sx = (iw - sw) * f[0]
            } else {
                sh = iw / ca
                sy = (ih - sh) * f[1]
            }
            const dw = W * (1 + a),
                dh = H * (1 + a)
            g.drawImage(
                im,
                sx,
                sy,
                sw,
                sh,
                -(dw - W) / 2,
                -(dh - H) * anchor,
                dw,
                dh
            )
        }
        const run = () => {
            if (dead) return
            window.clearTimeout(wait)
            if (!pic.naturalWidth) return done()
            const W = ph.clientWidth,
                H = ph.clientHeight
            if (!W || !H || !img.naturalWidth) return done()
            const dpr = Math.min(window.devicePixelRatio || 1, 2)
            cv = document.createElement("canvas")
            cv.width = Math.round(W * dpr)
            cv.height = Math.round(H * dpr)
            cv.setAttribute("aria-hidden", "true")
            ph.appendChild(cv)
            const g = cv.getContext("2d")
            if (!g) return done()
            g.scale(dpr, dpr)
            const hasOld = !!opic.naturalWidth
            const fromTop = st.current.fromTop
            const fN = focusOf(quotes[cur]?.picture),
                fO = focusOf(quotes[prev]?.picture)
            cv.style.transformOrigin = posOf(quotes[cur]?.picture)
            const cell = W < 420 ? 8 : 10,
                band = 0.32,
                dur = 1250,
                f0 = -0.12,
                f1 = 1.06 + band + 0.02,
                A = 0.18
            const cols = Math.ceil(W / cell) + 1,
                rows = Math.ceil(H / cell) + 1
            const t0 = performance.now()
            const step = (now: number) => {
                const p = Math.min(1, (now - t0) / dur)
                const e = 1 - Math.pow(1 - p, 2.6)
                const f = f0 + e * (f1 - f0)
                g.clearRect(0, 0, W, H)
                // the old photo drifts up and closer as it darkens (held at the bottom, so its content rises)
                if (hasOld) {
                    cover(g, opic, W, H, A * e, fromTop ? 0 : 1, fO)
                    g.fillStyle = "rgba(0,0,0," + (0.32 * e).toFixed(3) + ")"
                    g.fillRect(0, 0, W, H)
                }
                // the new photo comes through a band of dots rising from the bottom, and rises into place inside it
                g.save()
                g.beginPath()
                for (let x = 0; x < cols; x++) {
                    const cx = x * cell + cell / 2
                    const wave = Math.sin((cx / W) * Math.PI * 1.4 + 0.8) * 0.06
                    for (let s = 0; s < rows; s++) {
                        const y = fromTop ? s : rows - 1 - s
                        const cy = y * cell + cell / 2
                        const k = clamp(
                            (f - (fromTop ? cy / H : 1 - cy / H) + wave) / band
                        )
                        if (k <= 0) break
                        const r = cell * 0.74 * k
                        g.moveTo(cx + r, cy)
                        g.arc(cx, cy, r, 0, Math.PI * 2)
                    }
                }
                g.clip()
                cover(g, pic, W, H, A * (1 - e), fromTop ? 1 : 0, fN)
                g.restore()
                if (p < 1) raf = requestAnimationFrame(step)
                else done()
            }
            raf = requestAnimationFrame(step)
        }
        const load = () => {
            pic.decoding = "async"
            pic.src = img.currentSrc || img.src
            const both = [pic.decode()]
            if (oldImg && (oldImg.currentSrc || oldImg.src)) {
                opic.decoding = "async"
                opic.src = oldImg.currentSrc || oldImg.src
                both.push(opic.decode().catch(() => {}))
            }
            Promise.all(both).then(run, () => {
                dead = true
                done()
            })
        }
        wait = window.setTimeout(() => {
            dead = true
            done()
        }, 2500)
        if (img.complete && img.naturalWidth) load()
        else img.addEventListener("load", load, { once: true })
        return () => {
            dead = true
            img.removeEventListener("load", load)
            done()
        }
    }, [cur, moved, isStatic])

    // the slab glides behind the current client; a pale one follows the pointer between rows
    const slabFit = slabWidth !== "Full"
    const placeOn = (li: HTMLElement | null, el: HTMLElement | null) => {
        if (!li || !el) return
        el.style.transform = "translateY(" + li.offsetTop + "px)"
        el.style.height = li.offsetHeight + "px"
        // Fit: as wide as the row's face and name (its right padding included), so the slab hugs each client
        const row = li.querySelector<HTMLElement>(".tl-row"),
            rn = li.querySelector<HTMLElement>(".tl-rn")
        if (slabFit && row && rn) {
            const pr = parseFloat(getComputedStyle(row).paddingRight) || 0
            el.style.width =
                Math.ceil(rn.offsetLeft + rn.offsetWidth + pr) + "px"
        } else el.style.width = ""
    }
    const rowLi = (list: Element, i: number) =>
        list.querySelector<HTMLElement>(`[data-tl-i="${i}"]`)?.parentElement ||
        null
    useLayoutEffect(() => {
        const root = rootRef.current
        if (!root) return
        const place = () =>
            root
                .querySelectorAll<HTMLElement>(".tl-list")
                .forEach((list) =>
                    placeOn(
                        rowLi(list, cur),
                        list.querySelector<HTMLElement>(".tl-slab")
                    )
                )
        place()
        let roRaf = 0
        const ro =
            typeof ResizeObserver !== "undefined"
                ? new ResizeObserver(() => {
                      if (roRaf) return
                      roRaf = requestAnimationFrame(() => {
                          roRaf = 0
                          place()
                      })
                  })
                : null
        root.querySelectorAll(".tl-list").forEach((l) => ro?.observe(l))
        return () => {
            if (roRaf) cancelAnimationFrame(roRaf)
            ro?.disconnect()
        }
    }, [cur, n, slabFit])
    const onListOver = (e: React.PointerEvent<HTMLUListElement>) => {
        if (e.pointerType === "touch") return
        const row = (e.target as HTMLElement).closest(".tl-row")
        if (!row) return
        const list = e.currentTarget
        list.classList.add("hov")
        placeOn(
            row.parentElement as HTMLElement,
            list.querySelector<HTMLElement>(".tl-ghost")
        )
    }
    const onListLeave = (e: React.PointerEvent<HTMLUListElement>) =>
        e.currentTarget.classList.remove("hov")

    // The list's window: the left column is as tall as the picture and the quote (it doesn't push the section taller),
    // so a long list scrolls inside it. Its ends fade while there is more to see, and as the quotes change the current
    // client glides into view. The wheel scrolls the list while it can, then the
    // page takes over (the page's Smooth Scroll skips a box marked data-lenis-prevent).
    const winRef = useRef<HTMLDivElement>(null)
    useEffect(() => {
        const win = winRef.current
        if (!win || isStatic) return
        const edges = () => {
            const max = win.scrollHeight - win.clientHeight
            const sc = max > 2
            win.toggleAttribute("data-t", sc && win.scrollTop > 2)
            win.toggleAttribute("data-b", sc && win.scrollTop < max - 2)
        }
        const onWheel = (e: WheelEvent) => {
            const max = win.scrollHeight - win.clientHeight
            const can =
                max > 2 &&
                ((e.deltaY < 0 && win.scrollTop > 0) ||
                    (e.deltaY > 0 && win.scrollTop < max - 1))
            win.toggleAttribute("data-lenis-prevent", can)
        }
        edges()
        win.addEventListener("scroll", edges, { passive: true })
        win.addEventListener("wheel", onWheel, { passive: true })
        let roRaf = 0
        const ro =
            typeof ResizeObserver !== "undefined"
                ? new ResizeObserver(() => {
                      if (roRaf) return
                      roRaf = requestAnimationFrame(() => {
                          roRaf = 0
                          edges()
                      })
                  })
                : null
        ro?.observe(win)
        const ul = win.querySelector(".tl-list")
        if (ul) ro?.observe(ul)
        return () => {
            win.removeEventListener("scroll", edges)
            win.removeEventListener("wheel", onWheel)
            if (roRaf) cancelAnimationFrame(roRaf)
            ro?.disconnect()
        }
    }, [isStatic, n])
    useEffect(() => {
        const win = winRef.current
        if (!win || isStatic) return
        const ul = win.querySelector(".tl-list")
        const li = ul ? rowLi(ul, cur) : null
        if (!li || win.scrollHeight - win.clientHeight <= 2) return
        const w = win.getBoundingClientRect(),
            r = li.getBoundingClientRect()
        const top = r.top - w.top + win.scrollTop,
            h = r.height
        // already well inside the window (a click on a row in view): leave it
        if (
            top >= win.scrollTop + h * 0.6 &&
            top + h <= win.scrollTop + win.clientHeight - h * 0.6
        )
            return
        // otherwise bring it to about a third of the way down, one row above it still showing
        const max = win.scrollHeight - win.clientHeight
        const to = Math.max(0, Math.min(max, top - h - 8))
        const from = win.scrollTop
        if (Math.abs(to - from) < 1) return
        if (
            window.matchMedia &&
            window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ) {
            win.scrollTop = to
            return
        }
        const t0 = performance.now(),
            dur = 650
        let raf = 0
        const tick = (now: number) => {
            const t = Math.min(1, (now - t0) / dur),
                e = 1 - Math.pow(1 - t, 3)
            win.scrollTop = from + (to - from) * e
            if (t < 1) raf = requestAnimationFrame(tick)
        }
        raf = requestAnimationFrame(tick)
        return () => cancelAnimationFrame(raf)
    }, [cur, n, isStatic])

    const tq = ty.q
    const sQ: React.CSSProperties = tq
        ? cssOf(tq)
        : {
              fontFamily: '"Inter", "Inter Placeholder", sans-serif',
              fontWeight: 500,
              lineHeight: 1.28,
              letterSpacing: "-0.035em",
              color: "#121212",
          }
    const qPx = quoteStyle === "Custom" ? 0 : quoteSize
    const vars: any = {
        "--tl-acc": accent,
        "--tl-card": cardFill,
        "--tl-r": radius + "px",
        "--tl-bar": arrowBar,
        "--tl-bar-t": arrowText,
        "--tl-slab": slab,
        "--tl-slab-t": slabText,
        "--tl-ps": (1 + (2 * par) / 100).toFixed(3),
    }
    if (qPx) {
        vars["--tl-qs"] = qPx + "px"
        vars["--tl-qs-ph"] = (phoneQuoteSize || qPx * 0.7) + "px"
    }
    if (qPx) delete (sQ as any).fontSize
    const sN = cssOf(ty.n),
        sS = cssOf(ty.s)
    if (sN.color) {
        vars["--tl-ink"] = sN.color
    }

    const css = `
.tl{position:relative;width:100%;container-type:inline-size;color:var(--tl-ink,#121212)}
.tl *{box-sizing:border-box}
.tl-grid{display:grid;grid-template-columns:minmax(240px,300px) minmax(0,.9fr) minmax(0,1.1fr);gap:clamp(28px,3.4cqw,60px);align-items:stretch;margin-top:clamp(18px,2.6cqw,44px)}
.tl-side{display:flex;flex-direction:column;justify-content:space-between;gap:30px;min-width:0;contain:size}
.tl-wrap{position:relative;flex:1 1 0;min-height:0;display:flex}
.tl-win{position:relative;flex:1 1 auto;min-height:0;overflow-x:hidden;overflow-y:auto;scrollbar-width:none;margin:-8px -10px;padding:8px 10px;--ft:0px;--fb:0px;-webkit-mask:linear-gradient(transparent,#000 var(--ft),#000 calc(100% - var(--fb)),transparent);mask:linear-gradient(transparent,#000 var(--ft),#000 calc(100% - var(--fb)),transparent)}
.tl-win::-webkit-scrollbar{display:none}
.tl-win[data-t]{--ft:56px}.tl-win[data-b]{--fb:56px}
.tl-list{position:relative;display:flex;flex-direction:column;gap:6px;margin:0;padding:0;list-style:none}
.tl-list>li{position:relative;z-index:1}
.tl-list>li.tl-slab,.tl-list>li.tl-ghost{position:absolute;left:0;right:0;top:0;height:60px;border-radius:999px;pointer-events:none;z-index:0;transition:transform .75s cubic-bezier(.3,1.3,.4,1),height .45s,width .75s cubic-bezier(.3,1.3,.4,1)}
.tl-list[data-fit]>li.tl-slab,.tl-list[data-fit]>li.tl-ghost{right:auto}
.tl-list>li.tl-slab{background:var(--tl-slab)}
.tl-list>li.tl-ghost{background:color-mix(in srgb,var(--tl-card) 55%,transparent);opacity:0;transition:transform .45s cubic-bezier(.3,1.3,.4,1),opacity .3s,height .45s,width .45s cubic-bezier(.3,1.3,.4,1)}
.tl-list.hov>li.tl-ghost{opacity:1}
.tl-row{all:unset;box-sizing:border-box;cursor:pointer;position:relative;display:flex;align-items:center;gap:14px;width:100%;padding:8px 18px 8px 8px;border-radius:999px;-webkit-tap-highlight-color:transparent}
.tl-row:focus-visible{outline:2px solid currentColor;outline-offset:2px}
.tl-row .tl-rn{transition:opacity .4s,color .3s}
.tl-row:not([aria-current="true"]) .tl-rn{opacity:.55}
.tl-row[aria-current="true"] .tl-rn{color:var(--tl-slab-t)!important;transition:opacity .4s,color .3s .12s}
.tl-rn span{transition:color .3s}
.tl-row[aria-current="true"] .tl-rn span{color:var(--tl-slab-t)!important;transition:color .3s .12s}
.tl-face{position:relative;width:44px;height:44px;flex:none;border-radius:50%;background:rgba(127,127,127,.2) 50% 28%/cover no-repeat;display:grid;place-items:center;font-size:14px;filter:grayscale(1);opacity:.75;transition:filter .4s,opacity .4s,transform .6s cubic-bezier(.3,1.3,.4,1)}
.tl-row[aria-current="true"] .tl-face,.tl-row:hover .tl-face{filter:none;opacity:1}
.tl-row[aria-current="true"] .tl-face{transform:scale(1.06)}
.tl-ring{position:absolute;left:-5px;top:-5px;width:calc(100% + 10px);height:calc(100% + 10px);transform:rotate(-90deg);opacity:0;transition:opacity .3s;pointer-events:none;overflow:visible}
.tl-row[aria-current="true"] .tl-ring{opacity:1}
.tl-ring circle{fill:none;stroke:var(--tl-acc);stroke-width:2;stroke-dasharray:1;stroke-dashoffset:calc(1 - var(--p,0));stroke-linecap:round}
.tl-rn{display:grid;gap:2px;min-width:0}
.tl-rn span{opacity:.5}
.tl-ctl{display:inline-flex;align-self:flex-start;align-items:center;gap:6px;padding:5px;border-radius:999px;background:var(--tl-bar);color:var(--tl-bar-t)}
.tl-ar{all:unset;box-sizing:border-box;cursor:pointer;width:54px;height:40px;border-radius:999px;background:var(--tl-card);color:var(--tl-bar);display:grid;place-items:center;transition:opacity .3s;-webkit-tap-highlight-color:transparent}
.tl-ar .flip{display:grid;place-items:center;transform:scaleX(-1)}
.tl-ar:focus-visible{outline:2px solid currentColor;outline-offset:2px}
.tl .ds>i{display:grid;place-items:start;font-style:normal}
.tl .ds>i::after{content:"";width:var(--d);height:var(--d);border-radius:50%;background:currentColor;opacity:0;transform:scale(.4);transition:opacity .09s,transform .12s}
.tl .ds>i[data-on="1"]::after{opacity:1;transform:scale(var(--s,1))}
.tl .ds[data-dip]>i::after{transition:none}
.tl-ct{font-size:15px;font-variant-numeric:tabular-nums;white-space:nowrap;min-width:64px;display:inline-flex;justify-content:center;gap:.3em;letter-spacing:-.031em}
.tl-ct .rl{display:inline-flex}
.tl-ct .dg{display:inline-block;height:1.3em;line-height:1.3em;overflow:hidden;-webkit-mask:linear-gradient(transparent,#000 16%,#000 84%,transparent);mask:linear-gradient(transparent,#000 16%,#000 84%,transparent)}
.tl-ct .st{display:block;transition:transform .75s cubic-bezier(.3,1.35,.5,1)}
.tl-ct .st>span{display:block;height:1.3em;text-align:center}
.tl-ct .of{opacity:.45}
@keyframes tl-roll{from{transform:translateY(100%)}to{transform:none}}
.tl-ph{position:relative;border-radius:var(--tl-r);overflow:hidden;aspect-ratio:1/1;align-self:start;background:rgba(127,127,127,.15);isolation:isolate}
.tl-ph img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 30%;display:block;opacity:0;transform:translate3d(0,var(--tl-py,0%),0) scale(var(--tl-ps,1))}
.tl-ph img.on{opacity:1;z-index:2}
.tl-ph img.pr{opacity:1;z-index:1}
.tl-ph canvas{position:absolute;inset:0;width:100%;height:100%;z-index:3;pointer-events:none;display:block;transform:translate3d(0,var(--tl-py,0%),0) scale(var(--tl-ps,1))}
.tl-main{display:flex;flex-direction:column;justify-content:space-between;gap:40px;min-width:0}
.tl-stack{display:grid}
.tl-q{grid-area:1/1;margin:0;opacity:0;visibility:hidden;transition:opacity .3s,visibility 0s .3s}
.tl-q.on{opacity:1;visibility:visible;transition:opacity .3s .05s}
.tl-q p{margin:0;text-wrap:pretty}
.tl-q p,.tl-q p *{font-size:var(--tl-qs,inherit)}
.tl-q .g{color:color-mix(in srgb,currentColor 42%,transparent)}
.tl-q .mk{color:var(--tl-acc)}
.tl-q .wm{display:inline-block;clip-path:inset(-0.2em -0.4em -0.22em -0.4em)}
.tl-q .w{display:inline-block}
.tl.moved .tl-q.on .w{animation:tl-rise .85s cubic-bezier(.2,1,.25,1) both}
@keyframes tl-rise{from{transform:translateY(120%)}to{transform:none}}
.tl-who{display:flex;align-items:center;gap:18px 24px;flex-wrap:wrap}
.tl-who .tl-logo{height:26px;width:auto;max-width:140px;object-fit:contain;display:block}
.tl-who .tl-nm{display:grid;gap:3px}
.tl-who .tl-nm span{opacity:.5}
.tl-whos{display:grid}
.tl-whos>div{grid-area:1/1;opacity:0;visibility:hidden;transition:opacity .3s,visibility 0s .3s}
.tl-whos>div.on{opacity:1;visibility:visible;transition:opacity .45s .15s}
.tl-strip{display:none}
.tl-sf{all:unset;box-sizing:border-box;cursor:pointer;position:relative;width:52px;height:52px;flex:none;border-radius:50%;display:grid;place-items:center;-webkit-tap-highlight-color:transparent}
.tl-sf .tl-face{width:42px;height:42px}
.tl-sf[aria-current="true"] .tl-face{filter:none;opacity:1}
.tl-sf:before{content:"";position:absolute;inset:0;border-radius:50%;background:conic-gradient(var(--tl-acc) calc(var(--p,0) * 1turn),rgba(127,127,127,.22) 0);-webkit-mask:radial-gradient(circle,transparent 23px,#000 23.5px);mask:radial-gradient(circle,transparent 23px,#000 23.5px);opacity:0;transition:opacity .3s}
.tl-sf[aria-current="true"]:before{opacity:1}
.tl-sf:focus-visible{outline:2px solid currentColor;outline-offset:3px}
.tl.still .tl-q .w{animation:none!important}.tl.still .tl-ct .st{transition:none}
@media (prefers-reduced-motion:reduce){.tl-q .w{animation:none!important}.tl-ct .st{transition:none}}
@container (max-width:999px){
.tl-grid{grid-template-columns:minmax(0,.9fr) minmax(0,1.1fr)}
.tl-side{grid-column:1/-1;order:3;flex-direction:row;align-items:center;justify-content:space-between;contain:none}
.tl-list,.tl-wrap{display:none}
.tl-strip{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;padding:2px}
}
@container (max-width:699px){
.tl-grid{grid-template-columns:minmax(0,1fr);gap:26px}
.tl-q p,.tl-q p *{font-size:var(--tl-qs-ph,inherit)}
.tl-side{flex-direction:column;align-items:center;gap:18px}
.tl-ctl{padding:4px;align-self:center}.tl-ar{width:48px;height:36px}
.tl-main{gap:26px;text-align:center}
.tl-q p{text-wrap:balance}
.tl-who{justify-content:center;align-items:center;flex-direction:column;gap:14px}
.tl-strip{align-self:stretch}
.tl-strip>:first-child{margin-left:auto}.tl-strip>:last-child{margin-right:auto}
}`

    const words = (
        s: string | undefined,
        cls: string,
        lead?: boolean,
        tail?: boolean
    ) => {
        const list = String(s || "")
            .split(/\s+/)
            .filter(Boolean)
        return list.map((w, k) => (
            <span key={cls + k}>
                <span className="wm">
                    <span className={"w" + (cls ? " " + cls : "")}>
                        {lead && k === 0 && mark ? (
                            <span className="mk">{"“"}</span>
                        ) : null}
                        {w}
                        {tail && k === list.length - 1 && mark ? (
                            <span className="mk">{"”"}</span>
                        ) : null}
                    </span>
                </span>{" "}
            </span>
        ))
    }
    const facesBg = (q: Item) => {
        const s = srcOf(q.picture)
        return s ? { backgroundImage: `url(${sized(s, 256)})` } : undefined
    }
    // role, then the detail without the company again ("Founder, Rumo" + "Rumo · Packaging range" → "Founder, Rumo · Packaging range")
    const whoLine = (q: Item) => {
        const co = String(q.role || "")
            .split(",")
            .pop()!
            .trim()
        let d = String(q.detail || "").trim()
        if (co && d.toLowerCase().startsWith(co.toLowerCase()))
            d = d.slice(co.length).replace(/^\s*[·,\-–]\s*/, "")
        return [q.role, d].filter(Boolean).join(" · ")
    }
    const rowLabel = (q: Item, i: number) =>
        `${q.name || "Client"}${q.role ? ", " + q.role : ""} (${num(i)} of ${num(n - 1)})`

    return (
        <div
            ref={rootRef}
            className={
                "tl" + (moved ? " moved" : "") + (isStatic ? " still" : "")
            }
            style={{ ...style, ...vars }}
            onPointerEnter={(e) => {
                if (e.pointerType !== "touch") st.current.hover = true
            }}
            onPointerLeave={() => (st.current.hover = false)}
        >
            <style dangerouslySetInnerHTML={{ __html: css }} />
            <div className="tl-grid">
                <div className="tl-side">
                    <div className="tl-wrap">
                        <div className="tl-win" ref={winRef}>
                            <ul
                                className="tl-list"
                                aria-label="Clients"
                                data-fit={slabFit ? "" : undefined}
                                onPointerOver={onListOver}
                                onPointerLeave={onListLeave}
                            >
                                <li
                                    className="tl-ghost"
                                    role="none"
                                    aria-hidden="true"
                                />
                                <li
                                    className="tl-slab"
                                    role="none"
                                    aria-hidden="true"
                                />
                                {quotes.map((q, i) => (
                                    <li key={i}>
                                        <button
                                            type="button"
                                            className="tl-row"
                                            data-tl-i={i}
                                            aria-current={
                                                i === cur ? "true" : "false"
                                            }
                                            aria-label={rowLabel(q, i)}
                                            onClick={() => go(i)}
                                        >
                                            <span
                                                className="tl-face"
                                                style={facesBg(q)}
                                            >
                                                {srcOf(q.picture) ? null : (
                                                    <span aria-hidden="true">
                                                        {initials(q.name)}
                                                    </span>
                                                )}
                                                <svg
                                                    className="tl-ring"
                                                    viewBox="0 0 54 54"
                                                    aria-hidden="true"
                                                >
                                                    <circle
                                                        cx="27"
                                                        cy="27"
                                                        r="26"
                                                        pathLength={1}
                                                    />
                                                </svg>
                                            </span>
                                            <span
                                                className="tl-rn"
                                                style={sN}
                                                aria-hidden="true"
                                            >
                                                {q.name}
                                                <span
                                                    style={{
                                                        ...sS,
                                                        opacity: undefined,
                                                    }}
                                                >
                                                    {q.role}
                                                </span>
                                            </span>
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                    <div className="tl-strip" role="group" aria-label="Clients">
                        {quotes.map((q, i) => (
                            <button
                                key={i}
                                type="button"
                                className="tl-sf"
                                data-tl-i={i}
                                aria-current={i === cur ? "true" : "false"}
                                aria-label={rowLabel(q, i)}
                                onClick={() => go(i)}
                            >
                                <span className="tl-face" style={facesBg(q)}>
                                    {srcOf(q.picture) ? null : (
                                        <span aria-hidden="true">
                                            {initials(q.name)}
                                        </span>
                                    )}
                                </span>
                            </button>
                        ))}
                    </div>
                    {n > 1 ? (
                        <div className="tl-ctl">
                            <button
                                type="button"
                                className="tl-ar"
                                aria-label="Previous client"
                                onClick={() => go(cur - 1, false)}
                            >
                                <span className="flip" aria-hidden="true">
                                    <DotSteps />
                                </span>
                            </button>
                            <span
                                className="tl-ct"
                                style={{
                                    fontFamily: sN.fontFamily,
                                    fontWeight: 600,
                                }}
                                aria-hidden="true"
                            >
                                <span className="rl">
                                    {num(cur)
                                        .split("")
                                        .map((c, k, all) => (
                                            <span className="dg" key={k}>
                                                <span
                                                    className="st"
                                                    style={{
                                                        transform: `translateY(${-Number(c) * 1.3}em)`,
                                                        transitionDelay:
                                                            k < all.length - 1
                                                                ? "0.06s"
                                                                : "0s",
                                                    }}
                                                >
                                                    {REEL.map((d) => (
                                                        <span key={d}>{d}</span>
                                                    ))}
                                                </span>
                                            </span>
                                        ))}
                                </span>
                                <span className="of">/ {num(n - 1)}</span>
                            </span>
                            <button
                                type="button"
                                className="tl-ar"
                                aria-label="Next client"
                                onClick={() => go(cur + 1, true)}
                            >
                                <span aria-hidden="true">
                                    <DotSteps />
                                </span>
                            </button>
                        </div>
                    ) : null}
                </div>
                <div className="tl-ph">
                    {quotes.map((q, i) => {
                        const s = srcOf(q.picture)
                        if (!s) return null
                        const show = i === cur || i === prev
                        if (!show && !near) return null
                        return (
                            <img
                                key={i}
                                className={
                                    i === cur ? "on" : i === prev ? "pr" : ""
                                }
                                style={{
                                    objectPosition: posOf(q.picture),
                                    transformOrigin: posOf(q.picture),
                                }}
                                src={sized(s, 1024)}
                                srcSet={`${sized(s, 512)} 512w, ${sized(s, 1024)} 1024w, ${sized(s, 2048)} 2048w`}
                                sizes="min(92vw, 560px)"
                                loading={i === 0 ? "eager" : "lazy"}
                                decoding="async"
                                alt={
                                    i === cur
                                        ? altOf(q.picture, q.name || "")
                                        : ""
                                }
                                aria-hidden={i === cur ? undefined : true}
                            />
                        )
                    })}
                </div>
                <div className="tl-main">
                    <div className="tl-stack">
                        {quotes.map((q, i) => (
                            <blockquote
                                key={i}
                                className={"tl-q" + (i === cur ? " on" : "")}
                                aria-hidden={i === cur ? undefined : true}
                            >
                                <p style={sQ}>
                                    {words(q.quote, "", true, !q.grey)}
                                    {q.grey ? (
                                        <span className="g">
                                            {words(q.grey, "", false, true)}
                                        </span>
                                    ) : null}
                                </p>
                            </blockquote>
                        ))}
                    </div>
                    <div className="tl-whos" aria-live="polite">
                        {quotes.map((q, i) => {
                            const lg = srcOf(q.logo)
                            return (
                                <div
                                    key={i}
                                    className={i === cur ? "on" : ""}
                                    aria-hidden={i === cur ? undefined : true}
                                >
                                    <div className="tl-who">
                                        {lg ? (
                                            <img
                                                className="tl-logo"
                                                src={sized(lg, 512)}
                                                alt={altOf(q.logo, "")}
                                                loading="lazy"
                                            />
                                        ) : null}
                                        <span className="tl-nm" style={sN}>
                                            {q.name}
                                            <span
                                                style={{
                                                    ...sS,
                                                    opacity: undefined,
                                                }}
                                            >
                                                {whoLine(q)}
                                            </span>
                                        </span>
                                    </div>
                                </div>
                            )
                        })}
                    </div>
                </div>
            </div>
        </div>
    )
}
