"use client"

import * as React from "react"
import { useEffect, useRef, useState } from "react"

// Card Row: runs the Work section's row of project cards. The cards are an ordinary CMS list of Work Card components
// (style them in the component), placed in "Card Row (Don’t change layer name)" (the clipped window) as
// "Card Track (Don’t change layer name)" (the list, a horizontal stack). This part slides the track so one card sits in
// the middle, on a spring: drag or swipe it, use the arrows or the arrow keys, or click a card at the side to bring it
// to the middle (the middle card opens its own link). It shows the arrows and the count, and hands the middle card's
// colours to the page's Work Colours background. Put it in the same section, under the row.

const ROW = "Card Row (Don’t change layer name)"
const TRACK = "Card Track (Don’t change layer name)"

type Props = {
    arrows: boolean
    arrowBar: string
    arrowText: string
    count: boolean
    panel: string
    textColor: string
    ground: string
    strength: number
    desktopCards: number
    tabletCards: number
    phoneCards: number
    bend: number
    font?: React.CSSProperties
    style?: React.CSSProperties
}
// Framer's breakpoints: phone below 810, tablet below 1200
const cardsFor = (w: number, d: number, t: number, p: number) =>
    Math.max(1, Number(w >= 1200 ? d : w >= 810 ? t : p) || 1)

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))

// three colours from a cover: the top left, the top right and the bottom, a little more saturated
function paletteOf(im: HTMLImageElement): string[] | null {
    try {
        const c = document.createElement("canvas")
        c.width = 24
        c.height = 16
        const g = c.getContext("2d", { willReadFrequently: true })
        if (!g) return null
        g.drawImage(im, 0, 0, 24, 16)
        const d = g.getImageData(0, 0, 24, 16).data
        const avg = (x0: number, x1: number, y0: number, y1: number) => {
            let r = 0,
                gg = 0,
                b = 0,
                n = 0
            for (let y = y0; y < y1; y++)
                for (let x = x0; x < x1; x++) {
                    const k = (y * 24 + x) * 4
                    r += d[k]
                    gg += d[k + 1]
                    b += d[k + 2]
                    n++
                }
            r /= n
            gg /= n
            b /= n
            const m = (r + gg + b) / 3,
                s = 1.35
            const f = (v: number) =>
                Math.round(clamp(m + (v - m) * s, 0, 255))
                    .toString(16)
                    .padStart(2, "0")
            return "#" + f(r) + f(gg) + f(b)
        }
        return [avg(0, 12, 0, 10), avg(12, 24, 0, 10), avg(0, 24, 10, 16)]
    } catch (e) {
        return null
    }
}

// a Framer picture address asking for a small copy: the colours need only a few pixels, and decoding each full-size
// cover again on every card change cost phones their graphics memory
function smaller(src: string, n: number) {
    try {
        const u = new URL(src, location.href)
        if (!/framerusercontent\.com$/.test(u.hostname)) return src
        const cur = Number(u.searchParams.get("scale-down-to")) || 0
        if (!cur || cur > n) u.searchParams.set("scale-down-to", String(n))
        return u.toString()
    } catch (e) {
        return src
    }
}
const palettes = new Map<string, string[]>()

// the boxes of an element's children, walking through Framer's display: contents wrappers
function boxesOf(el: Element): HTMLElement[] {
    const out: HTMLElement[] = []
    for (const c of Array.from(el.children) as HTMLElement[]) {
        const cs = getComputedStyle(c)
        if (cs.display === "contents") out.push(...boxesOf(c))
        else if (
            cs.display !== "none" &&
            c.getClientRects().length &&
            c.tagName !== "STYLE"
        )
            out.push(c)
    }
    return out
}
const shown = (e: Element) => (e as HTMLElement).getClientRects().length > 0

/**
 * @framerSupportedLayoutWidth any
 * @framerSupportedLayoutHeight auto
 */
// Dot caret for the buttons: five dots in a chevron on a 5 × 5 dot grid. While the button around it is hovered or
// focused its dots dip small one after another, from the two tails to the tip, and grow back, looping (the same Dip
// as the site's Step Caret); when the pointer leaves, the round finishes and the caret stops whole.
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
const DS_LAG = [2, 1, 0, 1, 2] // each dot's place behind the tip
const DS_PULSE = 1.4 // seconds for one round
function DotSteps({ cell = 6, dot = 4.4 }: { cell?: number; dot?: number }) {
    const ref = useRef<HTMLSpanElement>(null)
    useEffect(() => {
        const root = ref.current
        if (!root) return
        const host = root.closest("a, button") as HTMLElement | null
        if (!host) return
        const kids = Array.from(root.children) as HTMLElement[]
        const lit = DS_SHAPE.map(([c, r]) => kids[r * 5 + c + 1])
        // keep the grid on whole device pixels sideways (buttons can sit at fractions of a pixel, which blurs 2 px dots)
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

export default function CardRow(props: Partial<Props>) {
    const {
        arrows = true,
        count = true,
        arrowBar = "#FD4701",
        arrowText = "#FFFFFF",
        panel = "#FFFFFF",
        textColor = "#121212",
        ground = "#E6E4E2",
        strength = 0.46,
        bend = 1,
        desktopCards = 2.8,
        tabletCards = 2.2,
        phoneCards = 1.25,
        font,
        style,
    } = props
    const isStatic = false
    const rootRef = useRef<HTMLDivElement>(null)
    const api = useRef<{ go: (d: number) => void }>({ go: () => {} })
    const [front, setFront] = useState(0)
    const [n, setN] = useState(isStatic ? 10 : 0)
    const [pal, setPal] = useState<string[]>(["#d9d6d2", "#cfd3d6", "#e6ddd2"])
    const [label, setLabel] = useState("")
    // the count rolls: only digits that change move, the old one out and the new one in, upwards going forward
    const roll = useRef({ prev: 0, dir: 1, t: 0 })
    const lastFront = useRef(0)
    if (front !== lastFront.current) {
        roll.current = {
            prev: lastFront.current,
            dir: front > lastFront.current ? 1 : -1,
            t: roll.current.t + 1,
        }
        lastFront.current = front
    }
    // each digit is a strip of 0-9 twice; it spins to its digit with a little overshoot, runs on through 0 going
    // forward (09 to 10) and back through 9 going back, then quietly resets to the first copy
    const strips = useRef<(HTMLSpanElement | null)[]>([])
    const reelPos = useRef<number[] | null>(null)
    useEffect(() => {
        const to = String(front + 1)
            .padStart(2, "0")
            .split("")
            .map(Number)
        const els = strips.current
        const still =
            typeof matchMedia !== "undefined" &&
            matchMedia("(prefers-reduced-motion: reduce)").matches
        const put = (s: HTMLSpanElement, p: number, anim: string) => {
            s.style.transition = anim
            s.style.transform = "translateY(-" + (p * 1.3).toFixed(2) + "em)"
        }
        if (!reelPos.current) {
            reelPos.current = to.slice()
            els.forEach((s, i) => s && put(s, to[i], "none"))
            return
        }
        const from = reelPos.current
        const dir = roll.current.dir
        to.forEach((b, i) => {
            const s = els[i]
            const a = from[i]
            if (!s || a === b) return
            if (still) return put(s, b, "none")
            let target = b
            if (dir > 0 && b < a) target = b + 10
            if (dir < 0 && b > a) {
                put(s, a + 10, "none")
                void s.offsetHeight
            }
            s.dataset.target = String(target)
            put(
                s,
                target,
                "transform .75s cubic-bezier(.3,1.35,.5,1) " +
                    (i === 0 && to.length > 1 ? "60ms" : "0ms")
            )
            if (target > 9) {
                const done = () => {
                    s.removeEventListener("transitionend", done)
                    if (s.dataset.target === String(target)) put(s, b, "none")
                }
                s.addEventListener("transitionend", done)
            }
        })
        reelPos.current = to
    }, [front])

    useEffect(() => {
        if (isStatic) return
        const root = rootRef.current
        if (!root) return
        let scope: HTMLElement | null = root.parentElement
        while (
            scope &&
            !/^Section/.test(scope.getAttribute("data-framer-name") || "")
        )
            scope = scope.parentElement
        if (!scope) return
        const still = matchMedia("(prefers-reduced-motion: reduce)").matches
        let row: HTMLElement | null = null,
            track: HTMLElement | null = null,
            items: HTMLElement[] = [],
            centres: number[] = [],
            W = 0
        const st = { pos: 0, vel: 0, target: 0 }
        // the visible copy of the row (Framer keeps one per breakpoint), its track and its cards
        const find = () => {
            const rows = Array.from(
                scope!.querySelectorAll<HTMLElement>(
                    `[data-framer-name="${ROW}"]`
                )
            ).filter(shown)
            const r = rows[0] || null
            const t = r
                ? (r.querySelector(
                      `[data-framer-name="${TRACK}"]`
                  ) as HTMLElement | null)
                : null
            if (r !== row) {
                if (row) row.removeAttribute("data-card-row")
                row = r
                if (row) {
                    row.setAttribute("data-card-row", "")
                    row.tabIndex = 0
                }
            }
            track = t
            items = track ? boxesOf(track) : []
            setN(items.length)
        }
        // each card's width follows the window: the row shows this many cards across (2.8 = two whole and a part of
        // the ones beside), so cards grow on big screens; the gap is the track's own
        const size = () => {
            if (!row || !track) return
            const k = cardsFor(
                window.innerWidth,
                desktopCards,
                tabletCards,
                phoneCards
            )
            const cs = getComputedStyle(track)
            const gap = parseFloat(cs.columnGap || cs.gap) || 0
            const w = Math.max(120, (row.clientWidth - gap * (k - 1)) / k)
            for (const it of items) {
                const box =
                    (it.querySelector(
                        '[class*="-container"]'
                    ) as HTMLElement | null) || it
                if (box.style.getPropertyValue("width") !== w.toFixed(2) + "px")
                    box.style.setProperty(
                        "width",
                        w.toFixed(2) + "px",
                        "important"
                    )
            }
        }
        const measure = () => {
            find()
            size()
            if (!row || !track) return
            W = row.clientWidth
            // measure the cards unbent
            items.forEach((it) => (it.style.transform = ""))
            const tr = track.getBoundingClientRect()
            centres = items.map((it) => {
                const r = it.getBoundingClientRect()
                return r.left - tr.left + r.width / 2
            })
            st.target = clamp(
                Math.round(st.target),
                0,
                Math.max(0, items.length - 1)
            )
        }
        const centreAt = (p: number) => {
            if (!centres.length) return 0
            const a = clamp(Math.floor(p), 0, centres.length - 1),
                b = clamp(a + 1, 0, centres.length - 1),
                f = p - Math.floor(p)
            if (p < 0) return centres[0] + p * (centres[1] - centres[0] || 400)
            if (p > centres.length - 1)
                return (
                    centres[centres.length - 1] +
                    (p - centres.length + 1) * (centres[1] - centres[0] || 400)
                )
            return centres[a] + (centres[b] - centres[a]) * f
        }
        const stepPx = () =>
            centres.length > 1
                ? (centres[centres.length - 1] - centres[0]) /
                  (centres.length - 1)
                : 400
        let shownFront = -1
        const place = () => {
            if (!track) return
            track.style.translate = `${(W / 2 - centreAt(st.pos)).toFixed(1)}px 0px`
            // the wheel: flat on the first and last project and curved most through the middle of the list; each card
            // rides the rim of a big wheel turning below the row, dropping and tilting with its distance from the middle
            const bnd =
                items.length > 1
                    ? Math.sin(Math.PI * clamp(st.pos / (items.length - 1))) *
                      Math.max(0, Number(bend) || 0)
                    : 0
            const x0 = W / 2 - centreAt(st.pos)
            items.forEach((it, i) => {
                if (bnd < 0.002 || centres[i] === undefined) {
                    if (it.style.transform) it.style.transform = ""
                    return
                }
                // the wheel's size follows the row (at least as wide as a 1000 px row, so phones curve as gently); a
                // card never turns past 1.2 rad, so ones far off to the side can't come round the wheel into view
                const Re = (Math.max(W, 1000) * 1.7) / bnd,
                    x = x0 + centres[i] - W / 2,
                    th = clamp(x / Re, -1.2, 1.2)
                it.style.transform = `translate(${(Re * Math.sin(th) - x).toFixed(1)}px,${(Re * (1 - Math.cos(th))).toFixed(1)}px) rotate(${th.toFixed(4)}rad)`
            })
            const fi = clamp(
                Math.round(st.pos),
                0,
                Math.max(0, items.length - 1)
            )
            if (fi !== shownFront) {
                shownFront = fi
                setFront(fi)
                items.forEach((it, i) =>
                    it.setAttribute("data-card-front", i === fi ? "1" : "0")
                )
                const it = items[fi]
                if (it) {
                    setLabel(
                        (it.innerText || "")
                            .split("\n")
                            .filter(Boolean)
                            .slice(0, 3)
                            .join(" · ")
                    )
                    const img = it.querySelector(
                        "img"
                    ) as HTMLImageElement | null
                    if (img && img.currentSrc) {
                        const src = smaller(img.currentSrc, 512)
                        const known = palettes.get(src)
                        if (known) setPal(known)
                        else {
                            const im = new Image()
                            im.crossOrigin = "anonymous"
                            im.onload = () => {
                                const p = paletteOf(im)
                                if (p) palettes.set(src, p)
                                if (p && shownFront === fi) setPal(p)
                            }
                            im.src = src
                        }
                    }
                }
            }
        }
        const go = (i: number) => {
            st.target = clamp(Math.round(i), 0, Math.max(0, items.length - 1))
            if (still) st.pos = st.target
            kick()
        }
        api.current.go = (d: number) => go(Math.round(st.target) + d)

        // the spring runs only while something moves
        let raf = 0,
            last = 0,
            drag: any = null
        const frame = (now: number) => {
            const dt = Math.min(0.05, (now - last) / 1000 || 0.016)
            last = now
            if (!drag) {
                const k = 110,
                    c = 2 * Math.sqrt(k)
                st.vel += ((st.target - st.pos) * k - st.vel * c) * dt
                st.pos += st.vel * dt
                if (
                    Math.abs(st.target - st.pos) < 1e-4 &&
                    Math.abs(st.vel) < 1e-3
                ) {
                    st.pos = st.target
                    st.vel = 0
                }
            }
            place()
            // the row's speed (cards a second), for parts that react to it (Codes/ChromaticLens.tsx)
            ;(window as any).__cardRowVel = drag ? drag.v : st.vel
            window.dispatchEvent(new Event("cardrow-move"))
            raf =
                drag || st.pos !== st.target || st.vel
                    ? requestAnimationFrame(frame)
                    : 0
        }
        const kick = () => {
            if (!raf) {
                last = performance.now()
                raf = requestAnimationFrame(frame)
            }
        }

        // drag or swipe; a short press is a click
        let dragged = false
        const pd = (e: PointerEvent) => {
            if (!row || e.button > 0) return
            dragged = false
            drag = {
                x: e.clientX,
                y: e.clientY,
                p: st.pos,
                t: performance.now(),
                v: 0,
                id: e.pointerId,
                h: e.pointerType !== "touch",
            }
            kick()
        }
        const pm = (e: PointerEvent) => {
            if (!drag || e.pointerId !== drag.id) return
            const dx = e.clientX - drag.x,
                dy = e.clientY - drag.y
            if (!drag.h) {
                if (Math.abs(dy) > 8 && Math.abs(dy) > Math.abs(dx)) {
                    drag = null
                    return
                }
                if (Math.abs(dx) > 8) drag.h = true
                else return
            }
            if (Math.abs(dx) > 6) dragged = true
            const now = performance.now()
            let np = drag.p - dx / stepPx()
            const max = Math.max(0, items.length - 1)
            if (np < 0) np = np * 0.35
            if (np > max) np = max + (np - max) * 0.35
            drag.v =
                drag.v * 0.5 +
                ((np - st.pos) / Math.max(1, now - drag.t)) * 1000 * 0.5
            drag.t = now
            st.pos = np
            st.vel = 0
            if (row) row.style.cursor = "grabbing"
        }
        const pu = (e: PointerEvent) => {
            if (!drag || e.pointerId !== drag.id) return
            if (row) row.style.cursor = ""
            if (dragged) go(st.pos + clamp(drag.v * 0.2, -2.5, 2.5))
            drag = null
            kick()
        }
        // a click after a drag does nothing; a click on a side card brings it to the middle instead of opening it
        const click = (e: MouseEvent) => {
            if (dragged) {
                e.preventDefault()
                e.stopPropagation()
                dragged = false
                return
            }
            const i = items.findIndex((it) => it.contains(e.target as Node))
            if (i >= 0 && i !== Math.round(st.target)) {
                e.preventDefault()
                e.stopPropagation()
                go(i)
            }
        }
        const key = (e: KeyboardEvent) => {
            if (!row || !row.contains(document.activeElement)) return
            if (e.key === "ArrowRight") {
                go(Math.round(st.target) + 1)
                e.preventDefault()
            }
            if (e.key === "ArrowLeft") {
                go(Math.round(st.target) - 1)
                e.preventDefault()
            }
        }
        let bound: HTMLElement | null = null
        const bind = () => {
            if (bound === row) return
            if (bound) {
                bound.removeEventListener("pointerdown", pd)
                bound.removeEventListener("click", click, true)
            }
            bound = row
            if (bound) {
                bound.addEventListener("pointerdown", pd)
                bound.addEventListener("click", click, true)
            }
        }
        const refresh = () => {
            measure()
            bind()
            shownFront = -1
            place()
        }
        refresh()
        const t1 = setTimeout(refresh, 400),
            t2 = setTimeout(refresh, 1500)
        // refresh() resizes the cards, so run it on the next frame rather than inside the
        // observer callback (which would trigger another resize in the same frame and the
        // browser reports "ResizeObserver loop completed with undelivered notifications")
        let roRaf = 0
        const ro = new ResizeObserver(() => {
            if (roRaf) return
            roRaf = requestAnimationFrame(() => {
                roRaf = 0
                refresh()
            })
        })
        ro.observe(scope)
        addEventListener("pointermove", pm, { passive: true })
        addEventListener("pointerup", pu)
        addEventListener("pointercancel", pu)
        addEventListener("keydown", key)
        // the cards' pictures load lazily and Framer can re-render the list: measure again when it changes
        const mo = new MutationObserver(() => {
            clearTimeout((mo as any).t)
            ;(mo as any).t = setTimeout(refresh, 120)
        })
        mo.observe(scope, { childList: true, subtree: true })
        return () => {
            clearTimeout(t1)
            clearTimeout(t2)
            if (roRaf) cancelAnimationFrame(roRaf)
            ro.disconnect()
            mo.disconnect()
            if (raf) cancelAnimationFrame(raf)
            removeEventListener("pointermove", pm)
            removeEventListener("pointerup", pu)
            removeEventListener("pointercancel", pu)
            removeEventListener("keydown", key)
            if (bound) {
                bound.removeEventListener("pointerdown", pd)
                bound.removeEventListener("click", click, true)
            }
            if (track) track.style.translate = ""
            items.forEach((it) => (it.style.transform = ""))
        }
    }, [isStatic, desktopCards, tabletCards, phoneCards, bend])

    const ff: React.CSSProperties = {
        fontFamily: '"Inter", "Inter Placeholder", sans-serif',
        fontWeight: 600,
        ...(font || {}),
    }
    const css = `[data-card-row]{overflow-x:clip!important;overflow-y:visible!important;touch-action:pan-y;cursor:grab;user-select:none;-webkit-user-select:none;outline:none}
[data-card-row]:focus-visible{outline:2px solid currentColor;outline-offset:4px;border-radius:20px}
[data-card-row] img,[data-card-row] a{-webkit-user-drag:none}
[data-card-row] img{pointer-events:none}
.crw .ctl{display:flex;align-items:center;gap:6px;padding:5px;border-radius:999px}
.crw button{width:54px;height:40px;border-radius:999px;border:0;padding:0;cursor:pointer;display:grid;place-items:center;font:inherit;transition:opacity .3s}
.crw button .flip{display:grid;place-items:center;transform:scaleX(-1)}
.crw button:disabled{opacity:.4;cursor:default}
.crw button:focus-visible{outline:2px solid currentColor;outline-offset:2px}
.crw .ds>i{display:grid;place-items:start;font-style:normal}
.crw .ds>i::after{content:"";width:var(--d);height:var(--d);border-radius:50%;background:currentColor;opacity:0;transform:scale(.4);transition:opacity .09s,transform .12s}
.crw .ds>i[data-on="1"]::after{opacity:1;transform:scale(var(--s,1))}
.crw .ds[data-dip]>i::after{transition:none}
.crw .cn{font-size:15px;font-variant-numeric:tabular-nums;min-width:64px;text-align:center;letter-spacing:-.031em}
@media (max-width:809.98px){.crw .ctl{padding:4px}.crw button{width:48px;height:36px}}
.crw .cn{display:flex;align-items:center;justify-content:center;gap:.3em}
.crw .cn .tot{opacity:.45}
.crw .rl{display:inline-flex}
.crw .dg{display:inline-block;height:1.3em;line-height:1.3em;overflow:hidden;-webkit-mask:linear-gradient(transparent,#000 16%,#000 84%,transparent);mask:linear-gradient(transparent,#000 16%,#000 84%,transparent)}
.crw .st{display:block;will-change:transform}
.crw .st>span{display:block;height:1.3em;text-align:center}
.crw .st[data-init="0"]{transform:translateY(-0.0em)}
.crw .st[data-init="1"]{transform:translateY(-1.3em)}
.crw .st[data-init="2"]{transform:translateY(-2.6em)}
.crw .st[data-init="3"]{transform:translateY(-3.9em)}
.crw .st[data-init="4"]{transform:translateY(-5.2em)}
.crw .st[data-init="5"]{transform:translateY(-6.5em)}
.crw .st[data-init="6"]{transform:translateY(-7.8em)}
.crw .st[data-init="7"]{transform:translateY(-9.1em)}
.crw .st[data-init="8"]{transform:translateY(-10.4em)}
.crw .st[data-init="9"]{transform:translateY(-11.7em)}
.crw .sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}`
    // the same card widths before the page's scripts run (gaps as set on the track: 50 / 32 / 14 px), so nothing jumps
    const T = `[data-framer-name="${TRACK}"] [class*="-container"]`
    const wOf = (k: number, g: number) =>
        `calc((100vw - ${((Math.max(1, Number(k) || 1) - 1) * g).toFixed(1)}px) / ${Math.max(1, Number(k) || 1)})`
    const sizeCss = isStatic
        ? ""
        : `@media (min-width:1200px){${T}{width:${wOf(desktopCards, 50)}!important}}
@media (min-width:810px) and (max-width:1199.98px){${T}{width:${wOf(tabletCards, 32)}!important}}
@media (max-width:809.98px){${T}{width:${wOf(phoneCards, 14)}!important}}`
    const pad2 = (v: number) => String(v).padStart(2, "0")
    const REEL = Array.from({ length: 20 }, (_, k) => String(k % 10))
    return (
        <div
            ref={rootRef}
            className="crw"
            style={{
                ...style,
                position: "relative",
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                gap: 14,
                color: textColor,
                ...ff,
            }}
        >
            <style dangerouslySetInnerHTML={{ __html: css + "\n" + sizeCss }} />
            <div
                key={"tone-" + front + "-" + pal.join("")}
                data-ds-tone="1"
                data-g={ground}
                data-c1={pal[0]}
                data-c2={pal[1]}
                data-c3={pal[2]}
                data-k={String(strength)}
                data-dark="0"
                data-follow="0"
                aria-hidden="true"
                style={{
                    position: "absolute",
                    left: 0,
                    top: 0,
                    width: 1,
                    height: 1,
                    opacity: 0,
                    pointerEvents: "none",
                }}
            />
            {arrows || count ? (
                <div
                    className="ctl"
                    style={{
                        background: arrows ? arrowBar : "transparent",
                        color: arrows ? arrowText : textColor,
                    }}
                >
                    {arrows ? (
                        <button
                            type="button"
                            aria-label="Previous project"
                            disabled={!isStatic && front <= 0}
                            style={{ background: panel, color: arrowBar }}
                            onClick={() => api.current.go(-1)}
                        >
                            <span className="flip" aria-hidden="true">
                                <DotSteps cell={4} dot={3} />
                            </span>
                        </button>
                    ) : null}
                    {count ? (
                        <div className="cn" aria-hidden="true">
                            <span className="rl">
                                {pad2(front + 1)
                                    .split("")
                                    .map((c, i) => (
                                        <span className="dg" key={i}>
                                            <span
                                                className="st"
                                                data-init={c}
                                                ref={(el) => {
                                                    strips.current[i] = el
                                                }}
                                            >
                                                {REEL.map((d, k) => (
                                                    <span key={k}>{d}</span>
                                                ))}
                                            </span>
                                        </span>
                                    ))}
                            </span>
                            <span className="tot">/ {pad2(n || 1)}</span>
                        </div>
                    ) : null}
                    {arrows ? (
                        <button
                            type="button"
                            aria-label="Next project"
                            disabled={!isStatic && front >= n - 1}
                            style={{ background: panel, color: arrowBar }}
                            onClick={() => api.current.go(1)}
                        >
                            <span aria-hidden="true">
                                <DotSteps cell={4} dot={3} />
                            </span>
                        </button>
                    ) : null}
                </div>
            ) : null}
            <span className="sr" aria-live="polite">
                {label}
            </span>
        </div>
    )
}
