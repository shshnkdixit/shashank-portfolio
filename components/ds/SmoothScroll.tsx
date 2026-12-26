"use client"

// Smooth Scroll: eases the page's scrolling with Lenis (pinned version), and glides to in-page links such as
// "#services" instead of jumping. Place one instance anywhere on the page; it draws nothing on the site.
// Visitors who ask for reduced motion keep the browser's own scrolling.
import { useEffect } from "react"

import Lenis from "lenis"

type Props = {
    smoothness: number
    wheel: number
    linkDuration: number
    style?: React.CSSProperties
}

const CSS = `html.lenis,html.lenis body{height:auto}.lenis.lenis-smooth{scroll-behavior:auto!important}.lenis.lenis-smooth [data-lenis-prevent]{overscroll-behavior:contain}.lenis.lenis-stopped{overflow:hidden}`

/**
 * @framerSupportedLayoutWidth auto
 * @framerSupportedLayoutHeight auto
 */
export default function SmoothScroll(props: Partial<Props>) {
    const { smoothness = 0.085, wheel = 0.9, linkDuration = 1.6, style } = props
    const isStatic = false
    useEffect(() => {
        if (isStatic) return
        if (matchMedia("(prefers-reduced-motion: reduce)").matches) return
        const w = window as any
        if (w.__lenis) return
        const lenis = new (Lenis as any)({
            lerp: smoothness,
            wheelMultiplier: wheel,
            smoothWheel: true,
        })
        w.__lenis = lenis
        let raf = 0
        const loop = (t: number) => {
            lenis.raf(t)
            raf = requestAnimationFrame(loop)
        }
        raf = requestAnimationFrame(loop)
        // in-page links: glide to the section instead of jumping (window capture runs before Framer's router)
        const onClick = (e: MouseEvent) => {
            if (
                e.defaultPrevented ||
                e.button !== 0 ||
                e.metaKey ||
                e.ctrlKey ||
                e.shiftKey
            )
                return
            const a = (e.target as HTMLElement | null)?.closest?.(
                "a[href]"
            ) as HTMLAnchorElement | null
            if (!a) return
            let url: URL
            try {
                url = new URL(a.href, location.href)
            } catch (err) {
                return
            }
            if (!url.hash || url.pathname !== location.pathname) return
            const el = document.getElementById(
                decodeURIComponent(url.hash.slice(1))
            )
            if (!el) return
            e.preventDefault()
            e.stopPropagation()
            lenis.scrollTo(el, { duration: linkDuration })
        }
        addEventListener("click", onClick, true)
        return () => {
            cancelAnimationFrame(raf)
            removeEventListener("click", onClick, true)
            lenis.destroy()
            w.__lenis = null
        }
    }, [isStatic, smoothness, wheel, linkDuration])
    if (!isStatic)
        return (
            <div
                aria-hidden="true"
                style={{
                    ...style,
                    width: 1,
                    height: 1,
                    opacity: 0,
                    pointerEvents: "none",
                }}
            >
                <style dangerouslySetInnerHTML={{ __html: CSS }} />
            </div>
        )
    return (
        <div
            style={{
                ...style,
                display: "inline-flex",
                padding: "5px 10px",
                borderRadius: 999,
                background: "rgba(255,255,255,.9)",
                font: "500 12px/1 system-ui, sans-serif",
                color: "#121212",
                whiteSpace: "nowrap",
            }}
        >
            Smooth scroll
        </div>
    )
}
