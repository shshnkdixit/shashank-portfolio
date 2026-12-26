"use client"

import { useEffect, useRef } from "react"

// Heading Motion: put one on a page (any size, anywhere). Every text inside a layer named
// "Heading Wrapper (Don’t change layer name)" animates the first time it scrolls into view:
//   - a heading of two parts (a dark first sentence and a lighter second one, as one text):
//     the first part rises line by line, then a band of colour travels across the second part
//     and its words appear behind it, settling in the second part's own colour;
//   - a heading of one part gets the colour sweep only.
// The animation runs on a hidden copy laid over the real text; the real text stays for screen readers
// and comes back as soon as the copy is done. Nothing changes in the editor.

const WRAP = "Heading Wrapper (Don’t change layer name)"

type Props = {
    accent: string
    band: number
    speed: number
    rise: boolean
    wordDelay: number
}

function rgbaOf(c: string): [number, number, number, number] | null {
    const m = c.match(/rgba?\(([^)]+)\)/)
    if (!m) return null
    const p = m[1]
        .split(/[ ,/]+/)
        .filter(Boolean)
        .map(parseFloat)
    return [p[0], p[1], p[2], p.length > 3 ? p[3] : 1]
}

/**
 * @framerSupportedLayoutWidth any
 * @framerSupportedLayoutHeight any
 */
export default function HeadingMotion(props: Partial<Props>) {
    const isStatic = false
    const cfg = useRef(props)
    cfg.current = props

    useEffect(() => {
        if (isStatic) return
        if (matchMedia("(prefers-reduced-motion: reduce)").matches) return
        const done = new WeakSet<HTMLElement>()
        const active = new Set<() => void>()
        const shown = (e: Element) =>
            (e as HTMLElement).getClientRects().length > 0

        const play = (wrap: HTMLElement, box: HTMLElement) => {
            const head = (box.firstElementChild as HTMLElement) || box
            const c = box.cloneNode(true) as HTMLElement
            c.setAttribute("aria-hidden", "true")
            // the copy is only for the motion: its headings become plain blocks, so search engines count each heading once
            c.querySelectorAll("h1, h2, h3, h4, h5, h6").forEach((h) => {
                const d = document.createElement("div")
                for (const at of Array.from(h.attributes))
                    d.setAttribute(at.name, at.value)
                while (h.firstChild) d.appendChild(h.firstChild)
                h.replaceWith(d)
            })
            if (getComputedStyle(wrap).position === "static")
                wrap.style.position = "relative"
            const wr = wrap.getBoundingClientRect(),
                br = box.getBoundingClientRect()
            Object.assign(c.style, {
                position: "absolute",
                left: br.left - wr.left - wrap.clientLeft + "px",
                top: br.top - wr.top - wrap.clientTop + "px",
                width: br.width + "px",
                margin: "0",
                opacity: "1",
                pointerEvents: "none",
                transform: "none",
                zIndex: "1",
            })
            const ch = (c.firstElementChild as HTMLElement) || c
            const parts = Array.from(ch.childNodes).filter(
                (n) => (n.textContent || "").length > 0
            )
            const p = cfg.current as Required<Props>
            const riseParts = parts.length > 1 ? parts.slice(0, -1) : []
            const sweepPart = parts.length > 1 ? parts[parts.length - 1] : ch

            // text nodes inside a part
            const textsIn = (n: Node) => {
                const out: Text[] = []
                if (n.nodeType === 3) return [n as Text]
                const w = document.createTreeWalker(n, NodeFilter.SHOW_TEXT)
                while (w.nextNode()) out.push(w.currentNode as Text)
                return out
            }
            // 1. the first part: each word in its own clipped box, rising from below
            const words: HTMLElement[] = []
            if (p.rise) {
                for (const part of riseParts) {
                    for (const tn of textsIn(part)) {
                        const frag = document.createDocumentFragment()
                        for (const bit of tn.data.split(/(\s+)/)) {
                            if (!bit) continue
                            if (/^\s+$/.test(bit)) {
                                frag.appendChild(document.createTextNode(bit))
                                continue
                            }
                            const outer = document.createElement("span")
                            outer.style.cssText =
                                "display:inline-block;clip-path:inset(-0.14em -0.3em -0.18em -0.3em)"
                            const inner = document.createElement("span")
                            inner.style.cssText = "display:inline-block"
                            inner.textContent = bit
                            outer.appendChild(inner)
                            frag.appendChild(outer)
                            words.push(inner)
                        }
                        tn.parentNode!.replaceChild(frag, tn)
                    }
                }
            }
            // 2. the second part as one span: a single gradient travels across it, its rows laid end to end
            //    (box-decoration-break: slice), so the letters keep their kerning and come in as a line
            let sw: HTMLElement
            if (sweepPart.nodeType === 1 && sweepPart !== ch)
                sw = sweepPart as HTMLElement
            else {
                sw = document.createElement("span")
                const kids =
                    sweepPart === ch ? Array.from(ch.childNodes) : [sweepPart]
                kids[0].parentNode!.insertBefore(sw, kids[0])
                for (const k of kids) sw.appendChild(k)
            }
            box.style.opacity = "0"
            wrap.appendChild(c)
            // if the word boxes changed the line breaks, drop the word rise and fade the first part in
            if (
                Math.abs(c.getBoundingClientRect().height - br.height) > 2 &&
                words.length
            ) {
                for (const w of words) {
                    const o = w.parentElement!
                    o.replaceWith(document.createTextNode(w.textContent || ""))
                }
                words.length = 0
            }
            const fs = parseFloat(getComputedStyle(sw).fontSize) || 48
            const ink = getComputedStyle(sw).color
            const rgba = rgbaOf(ink)
            const edge = rgba
                ? `rgba(${rgba[0]},${rgba[1]},${rgba[2]},${(rgba[3] * 0.45).toFixed(3)})`
                : "rgba(0,0,0,.14)"
            const lw = Array.from(sw.getClientRects()).reduce(
                (s, r) => s + r.width,
                0
            )
            const ss = sw.style
            ss.setProperty("-webkit-text-fill-color", "transparent")
            ss.setProperty("-webkit-background-clip", "text")
            ss.setProperty("background-clip", "text")
            ss.setProperty("-webkit-box-decoration-break", "slice")
            ss.setProperty("box-decoration-break", "slice")
            ss.backgroundRepeat = "no-repeat"
            ss.backgroundSize = Math.max(1, lw) + "px 100%"
            ss.backgroundPosition = "0 0"
            const band = Math.max(1, p.band) * fs
            const paint = (F: number) => {
                ss.backgroundImage = `linear-gradient(90deg in srgb, ${ink} 0px, ${ink} ${F - band * 0.74}px, ${p.accent} ${F - band * 0.6}px, ${p.accent} ${F - band * 0.4}px, ${edge} ${F - band * 0.2}px, transparent ${F}px)`
            }
            paint(-band)
            // first part: each row of words rises as one line (rows a moment apart); if the words couldn't be boxed,
            // the part fades in
            const ease = "cubic-bezier(.2,1,.25,1)"
            const rowTops: number[] = []
            const rowOf = words.map((w) => {
                const t = w.getBoundingClientRect().top
                let i = rowTops.findIndex((x) => Math.abs(x - t) < fs * 0.5)
                if (i < 0) i = rowTops.push(t) - 1
                return i
            })
            words.forEach((w, i) =>
                w.animate(
                    [
                        { transform: "translate3d(0,125%,0)" },
                        { transform: "translate3d(0,0,0)" },
                    ],
                    {
                        duration: 850,
                        delay: rowOf[i] * p.wordDelay,
                        easing: ease,
                        fill: "backwards",
                    }
                )
            )
            if (!words.length && riseParts.length)
                for (const part of riseParts)
                    if (part.nodeType === 1)
                        (part as HTMLElement).animate(
                            [{ opacity: 0 }, { opacity: 1 }],
                            { duration: 500, fill: "backwards" }
                        )
            const sweepAt =
                performance.now() +
                (words.length
                    ? 320 + rowTops.length * p.wordDelay
                    : riseParts.length
                      ? 300
                      : 0)
            // long headings travel faster, so no sweep takes longer than 2.4 s
            const dur = Math.min(
                2400,
                ((lw + band * 1.1) / (Math.max(0.5, p.speed) * fs)) * 1000
            )
            let raf = 0
            const finish = () => {
                cancelAnimationFrame(raf)
                c.remove()
                box.style.opacity = ""
                active.delete(finish)
            }
            active.add(finish)
            const step = (now: number) => {
                const k = Math.max(0, Math.min(1, (now - sweepAt) / dur))
                paint(
                    -band * 0.1 + (1 - Math.pow(1 - k, 1.6)) * (lw + band * 1.1)
                )
                if (k < 1) raf = requestAnimationFrame(step)
                else window.setTimeout(finish, 200)
            }
            raf = requestAnimationFrame(step)
        }

        const io = new IntersectionObserver(
            (es) => {
                for (const e of es) {
                    if (!e.isIntersecting || e.intersectionRatio < 0.35)
                        continue
                    const wrap = e.target as HTMLElement
                    io.unobserve(wrap)
                    const box = wrap.querySelector(
                        '[data-framer-component-type="RichTextContainer"]'
                    ) as HTMLElement | null
                    if (box && shown(box)) play(wrap, box)
                    else if (box) box.style.opacity = ""
                }
            },
            { threshold: [0, 0.35, 0.6], rootMargin: "0px 0px -12% 0px" }
        )

        const scan = () => {
            const wraps = Array.from(
                document.querySelectorAll<HTMLElement>(
                    `[data-framer-name="${WRAP}"]`
                )
            )
            for (const wrap of wraps) {
                if (done.has(wrap) || !shown(wrap)) continue
                const box = wrap.querySelector(
                    '[data-framer-component-type="RichTextContainer"]'
                ) as HTMLElement | null
                if (!box) continue
                done.add(wrap)
                const r = wrap.getBoundingClientRect()
                if (r.top < window.innerHeight * 0.85 && r.bottom > 0) continue // already on screen: leave it
                box.style.opacity = "0" // wait for its turn
                io.observe(wrap)
            }
        }
        scan()
        const timers = [400, 1500, 3500].map((ms) =>
            window.setTimeout(scan, ms)
        )
        window.addEventListener("resize", scan)
        return () => {
            timers.forEach(clearTimeout)
            window.removeEventListener("resize", scan)
            io.disconnect()
            active.forEach((f) => f())
            document
                .querySelectorAll<HTMLElement>(
                    `[data-framer-name="${WRAP}"] [data-framer-component-type="RichTextContainer"]`
                )
                .forEach((b) => (b.style.opacity = ""))
        }
    }, [isStatic])

    return (
        <div style={{ width: "100%", height: "100%", pointerEvents: "none" }} />
    )
}

HeadingMotion.displayName = "Heading Motion"
