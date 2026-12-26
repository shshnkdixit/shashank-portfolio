"use client"

import { useEffect, useRef } from "react"

const SHAPE: [number, number][] = [
  [0, 0],
  [1, 1],
  [2, 2],
  [1, 3],
  [0, 4],
]
const LAG = [2, 1, 0, 1, 2]
const PULSE = 1.4

const onAt = (off: number) => {
  const s = new Set<number>()
  for (const [c, r] of SHAPE) {
    const x = c + off
    if (x >= 0 && x < 5) s.add(r * 5 + x)
  }
  return s
}
const REST = onAt(1)

function dots(cell: number, dot: number) {
  return Array.from({ length: 25 }, (_, k) => (
    <i key={k} data-on={REST.has(k) ? "1" : "0"} />
  ))
}

// The site's dot caret: five dots in a chevron on a 5 x 5 dot grid. While the
// button or link around it is hovered or focused, the dots dip small one after
// another from the tails to the tip and grow back, looping.
export default function DotSteps({
  cell = 4,
  dot = 3,
  flip = false,
}: {
  cell?: number
  dot?: number
  flip?: boolean
}) {
  const ref = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const root = ref.current
    if (!root) return
    const host = root.closest("a, button") as HTMLElement | null
    if (!host) return
    const kids = Array.from(root.children) as HTMLElement[]
    const lit = SHAPE.map(([c, r]) => kids[r * 5 + c + 1])
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches
    let raf = 0
    let t0 = 0
    let want = false
    let stopAt = Infinity

    const tick = (now: number) => {
      const t = (now - t0) / 1000
      let done = true
      for (let k = 0; k < 5; k++) {
        let ph = Math.max(0, (t - (2 - LAG[k]) * 0.12 * PULSE) / PULSE)
        if (ph >= stopAt) ph = stopAt
        else done = false
        const f = ph - Math.floor(ph)
        const w = Math.sin(Math.PI * Math.min(1, f / 0.6))
        lit[k] && lit[k].style.setProperty("--s", (1 - 0.7 * w * w).toFixed(3))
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
        stopAt = Math.max(1, Math.ceil((performance.now() - t0) / 1000 / PULSE))
    }
    host.addEventListener("pointerenter", start)
    host.addEventListener("pointerleave", stop)
    host.addEventListener("focusin", start)
    host.addEventListener("focusout", stop)
    return () => {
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
      className="dot-steps"
      aria-hidden="true"
      style={
        {
          gridTemplateColumns: `repeat(5, ${cell}px)`,
          gridTemplateRows: `repeat(5, ${cell}px)`,
          "--d": dot + "px",
          transform: flip ? "scaleX(-1)" : undefined,
        } as React.CSSProperties
      }
    >
      {dots(cell, dot)}
    </span>
  )
}
