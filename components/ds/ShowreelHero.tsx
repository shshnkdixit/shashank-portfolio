"use client"

// Showreel Hero ("Printed"): a big headline of any number of lines (Heading: one text area, each Enter a new line;
// Dim: every other line, all but the last, or none; optionally every other line indented), sized so its longest line fits the content box (never above the display size; below a floor
// the lines wrap instead), with a straight 16:9 reel card centred below it. At rest the
// card is printed: the film is screened as halftone dots in the Work Colours background's own grid (same cell, same
// origin). On phones (760 px and under) the card stays put with the film playing and the play button on it; elsewhere,
// as the page scrolls the card grows to the full screen on springs, the dots swell and melt into the
// continuous film by about 70% of the growth, and the words and the foot are pushed out of its way and fade, so the
// film never lies over a letter. Scrolling on, the full-screen film is screened into dots again, which shrink and melt
// into the page's dot screen, so the reel dissolves with no edge (scroll back to undo). The dissolve travels as a
// front from one edge (Dissolve From: Bottom or Top): row by row the film breaks into dots, dot by dot they shrink away.
// The card plays one showreel film (Showreel Loop), muted and looping; its colours go to the Work Colours background
// (the hero's Tone set to Follow Showreel). Play showreel opens an overlay with the full film: an uploaded video
// (Full Video File, or the loop if empty) or a YouTube link, with sound.
// Make the instance sticky (top 0, 100vh) as the first layer of its section, followed by a spacer, so the next
// panels slide over it once the reel has dissolved. The text sits in a 1720 px content box like the rest of the page.
import { useEffect, useRef, useState } from "react"

type Props = {
    heading: string
    dimLines: string
    indent: string
    align: string
    headingStyle: string
    textStyle: string
    lead: string
    leadGrey: string
    font?: React.CSSProperties
    textColor: string
    accent: string
    primaryLabel: string
    primaryLink: string
    secondaryLabel: string
    secondaryLink: string
    video?: string
    webm?: string
    poster?: { src?: string; alt?: string } | string
    colour1: string
    colour2: string
    colour3: string
    fullSource: string
    fullVideo?: string
    youtube: string
    speed: number
    grow: number
    dissolve: number
    dissolveFrom: string
    playLabel: string
    closeLabel: string
    style?: React.CSSProperties
}

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const ease = (t: number) =>
    t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
const sm = (a: number, b: number, x: number) => {
    const t = clamp((x - a) / (b - a))
    return t * t * (3 - 2 * t)
}
const num = (v: any) =>
    typeof v === "number" && isFinite(v) ? v : parseFloat(v)
const posterOf = (p?: { src?: string; alt?: string } | string) =>
    !p ? "" : typeof p === "string" ? p : p.src || ""
// a YouTube id from any of its link shapes (watch?v=, youtu.be/, shorts/, embed/, live/) or a bare id
function youtubeId(s: string): string {
    const t = (s || "").trim()
    if (/^[\w-]{11}$/.test(t)) return t
    const m = t.match(/(?:v=|youtu\.be\/|shorts\/|embed\/|live\/)([\w-]{11})/)
    return m ? m[1] : ""
}
const DEFAULT_HEADING = "Brands people\npick up."
// a rough width of a line in em (Inter 600, -0.065em tracking; Inter runs 13% wider than Inter Tight): it only sizes the server
// HTML and the editor; the page measures the real width once its font is in
function estEm(s: string): number {
    let w = 0
    for (const ch of s) {
        w += /[iljI.,:;'!|]/.test(ch)
            ? 0.26
            : /[ftr]/.test(ch)
              ? 0.36
              : ch === " "
                ? 0.24
                : /[mwMW]/.test(ch)
                  ? 0.84
                  : /[A-Z]/.test(ch)
                    ? 0.66
                    : /[0-9]/.test(ch)
                      ? 0.56
                      : 0.53
        w -= 0.065
    }
    return Math.max(0.5, w * 1.12)
}
function fieldStore(): any {
    const w = window as any
    if (!w.__dsField)
        w.__dsField = {
            live: null,
            road: {
                on: 0,
                off: 0,
                key: -9,
                keys: [0, 2, 5, 10, 12],
                total: 12,
            },
            cell: 5.2,
        }
    return w.__dsField
}

const VS_SHEET = `#version 300 es
in vec2 a_uv;
uniform vec2 u_view, u_c, u_size, u_vel; uniform float u_rot, u_svel, u_rvel, u_t, u_idle, u_def;
out vec2 v_uv; out vec2 v_px; out vec3 v_n;
vec3 sheet(vec2 uv){
  vec2 l = (uv - .5) * u_size;
  vec2 cn = (uv - .5) * vec2(u_size.x / max(u_size.y, 1.), 1.);
  float sl = clamp(length(cn) / .9, 0., 1.);
  vec2 lag = -u_vel * .05 * sl * sl;
  float bow = sin(uv.x * 3.14159) * sin(uv.y * 3.14159);
  float z = bow * (length(u_vel) * .55 + u_svel * .045);
  z += sin(uv.x * 5.2 + u_t * 1.1) * sin(uv.y * 2.6 + u_t * .7) * 7. * u_idle;
  z += (uv.x - .5) * (uv.y - .5) * u_rvel * 520.;
  z += (uv.x - .5) * u_vel.x * .25 * sl;
  vec2 p = l + lag;
  float c = cos(u_rot), s = sin(u_rot);
  p = vec2(c * p.x - s * p.y, s * p.x + c * p.y);
  return vec3(p, z * u_def);
}
void main(){
  vec3 P = sheet(a_uv), Px = sheet(a_uv + vec2(.01, 0.)), Py = sheet(a_uv + vec2(0., .01));
  v_n = normalize(cross(Px - P, Py - P)); if (v_n.z < 0.) v_n = -v_n;
  float D = 1700.; float f = D / max(D - P.z, 200.);
  vec2 scr = u_c + P.xy * f;
  gl_Position = vec4(scr.x / u_view.x * 2. - 1., 1. - scr.y / u_view.y * 2., 0., 1.);
  v_uv = a_uv; v_px = (a_uv - .5) * u_size;
}`
const FS_SHEET = `#version 300 es
precision highp float;
uniform sampler2D u_tex; uniform vec2 u_tsize, u_size, u_view, u_c, u_org; uniform float u_rad, u_shine, u_sweep, u_has;
uniform float u_diss, u_dots, u_cell, u_dpr, u_from, u_band;
in vec2 v_uv; in vec2 v_px; in vec3 v_n;
out vec4 o;
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float smin(float a, float b, float k){ float h = clamp(.5 + .5 * (b - a) / k, 0., 1.); return mix(b, a, h) - k * h * (1. - h); }
// how far the dissolve front has passed a page point: 0 untouched, 1 gone. e is the point's distance from the start
// edge (0..1 of the screen); jit staggers single dots so the front breaks up dot by dot
float frontAt(float y, float jit){
  float f = clamp((y - u_org.y) / u_view.y, 0., 1.);
  float e = u_from > .5 ? f : 1. - f;
  return clamp((u_diss * (1. + u_band + .06) - e - jit) / u_band, 0., 1.);
}
vec3 vid(vec2 uv){
  float ca = u_size.x / max(u_size.y, 1.), ta = u_tsize.x / max(u_tsize.y, 1.);
  if (ca > ta) uv.y = (uv.y - .5) * ta / ca + .5; else uv.x = (uv.x - .5) * ca / ta + .5;
  return mix(vec3(.82, .81, .8), texture(u_tex, vec2(clamp(uv.x, 0., 1.), 1. - clamp(uv.y, 0., 1.))).rgb, u_has);
}
void main(){
  vec2 q = abs(v_px) - (u_size * .5 - u_rad);
  float sd = length(max(q, 0.)) + min(max(q.x, q.y), 0.) - u_rad;
  float aa = max(fwidth(sd), .6);
  float cov = 1. - smoothstep(-aa, aa, sd);
  if (cov < .003) discard;
  vec3 col = vid(v_uv);
  // this pixel in page (viewport) coordinates, so the dots sit on the background's own grid
  vec2 c = vec2(gl_FragCoord.x, u_view.y * u_dpr - gl_FragCoord.y) / u_dpr + u_org;
  if (u_dots > .001) {
    // printed: the film screened on the background's grid, dots sized by darkness, melting together and turning
    // into the continuous picture as u_dots falls to 0
    float t = 1. - u_dots;
    vec2 k = floor(c / u_cell);
    float d = 1e9, best = 1e9; vec3 dc = col;
    for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
      vec2 cc = (k + vec2(float(i), float(j)) + .5) * u_cell;
      vec3 f = vid(v_uv + (cc - c) / u_size);
      float lum = dot(f, vec3(.299, .587, .114));
      float r = mix(mix(.62, .2, smoothstep(.1, .95, lum)), .78, smoothstep(.05, .85, t)) * u_cell;
      float dd = length(c - cc) - r;
      if (dd < best) { best = dd; dc = f; }
      d = smin(d, dd, (.2 + .3 * t) * u_cell);
    }
    float dcov = 1. - smoothstep(-.65, .65, d);
    vec3 m = mix(dc, col, smoothstep(.35, .95, t));
    float a = max(dcov, smoothstep(.8, 1., t));
    o = vec4(m * cov * a, cov * a);
    return;
  }
  vec3 n = normalize(v_n);
  vec3 L = normalize(vec3(-.45, -.6, .72)); vec3 H = normalize(L + vec3(0., 0., 1.));
  float spec = pow(max(dot(n, H), 0.), 48.) * .32;
  float band = exp(-pow((v_uv.x * .75 + v_uv.y * .45) - u_sweep, 2.) * 70.) * .13;
  float rim = pow(1. - clamp(n.z, 0., 1.), 1.6) * .9;
  col += (spec + band + rim * .25) * u_shine;
  col *= 1. - .08 * u_shine * smoothstep(.2, .9, length(v_uv - .5) * 1.4);
  if (u_diss > 0.) {
    // the film screened into the background's dot grid: dot size follows the picture's darkness, then the dots
    // shrink to the background's own dots, lose their colour and fade, so the page's screen takes over
    vec2 k = floor(c / u_cell);
    float dP = frontAt(c.y, 0.);
    float a = smoothstep(0., .42, dP), b = smoothstep(.38, 1., dP);
    float d = 1e9, best = 1e9; vec3 dc = vec3(.5);
    for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
      vec2 id = k + vec2(float(i), float(j));
      vec2 cc = (id + .5) * u_cell;
      vec3 v = vid((cc - u_org - (u_c - u_size * .5)) / u_size);
      float lum = dot(v, vec3(.299, .587, .114));
      float ink = 1. - smoothstep(.06, .96, lum);
      float dD = frontAt(cc.y, (hash(id + 7.31) - .5) * .18);
      float r = mix(.24, .68, ink) * u_cell;
      r = mix(r, .3 * u_cell * (1. + (hash(id) - .5) * .18), smoothstep(.38, 1., dD));
      r *= 1. - smoothstep(.78, 1., dD);
      float dd = length(c - cc) - r;
      if (dd < best) { best = dd; dc = v; }
      d = smin(d, dd, .3 * u_cell);
    }
    float dcov = 1. - smoothstep(-.65, .65, d);
    float g = dot(dc, vec3(.299, .587, .114));
    vec3 dotc = mix(dc * .94, vec3(g * .8), b * .8);
    col = mix(col, dotc, a);
    cov *= mix(1., dcov, a) * (1. - smoothstep(.7, 1., dP));
  }
  o = vec4(col * cov, cov);
}`

function prog(g: WebGL2RenderingContext, vs: string, fs: string) {
    const mk = (t: number, s: string) => {
        const h = g.createShader(t)!
        g.shaderSource(h, s)
        g.compileShader(h)
        if (!g.getShaderParameter(h, g.COMPILE_STATUS))
            throw new Error(g.getShaderInfoLog(h) || "shader")
        return h
    }
    const p = g.createProgram()!
    g.attachShader(p, mk(g.VERTEX_SHADER, vs))
    g.attachShader(p, mk(g.FRAGMENT_SHADER, fs))
    g.linkProgram(p)
    if (!g.getProgramParameter(p, g.LINK_STATUS))
        throw new Error(g.getProgramInfoLog(p) || "link")
    const u: Record<string, WebGLUniformLocation | null> = {}
    const n = g.getProgramParameter(p, g.ACTIVE_UNIFORMS)
    for (let i = 0; i < n; i++) {
        const a = g.getActiveUniform(p, i)!
        u[a.name.replace("[0]", "")] = g.getUniformLocation(p, a.name)
    }
    return { p, u }
}

const caret = (
    <svg
        viewBox="0 0 12 12"
        width="13"
        height="13"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
    >
        <path d="M4.5 2.5 8 6l-3.5 3.5" />
    </svg>
)
const playIcon = (
    <svg
        viewBox="0 0 12 12"
        width="13"
        height="13"
        fill="currentColor"
        aria-hidden="true"
    >
        <path d="M3.5 2.2v7.6L9.8 6z" />
    </svg>
)
// The live WebGL starts at the visitor's first mouse move, scroll, tap, key or wheel (on a desktop that is almost at
// once); until then the still version shows (painted in CSS, or the server-rendered poster), so the page loads
// without it and machines that never interact (page tests) never pay for it.
function useAwake(isStatic: boolean) {
    const [awake, setAwake] = useState(false)
    useEffect(() => {
        if (isStatic) return
        const w = window as any
        if (w.__dsAwake || window.scrollY > 10) {
            w.__dsAwake = true
            setAwake(true)
            return
        }
        const ev = [
            "scroll",
            "touchstart",
            "pointerdown",
            "pointermove",
            "mousemove",
            "keydown",
            "wheel",
        ]
        const wake = () => {
            w.__dsAwake = true
            setAwake(true)
        }
        ev.forEach((e) =>
            window.addEventListener(e, wake, {
                capture: true,
                passive: true,
                once: true,
            })
        )
        return () =>
            ev.forEach((e) => window.removeEventListener(e, wake, true))
    }, [isStatic])
    return awake
}

// Dot caret for the buttons: five dots in a chevron on a 5 × 5 dot grid. While the button around it is hovered or
// focused it steps right a cell at a time, drops out at the edge and builds in again from the left (a small
// dot-matrix sign), then stops at rest when the pointer leaves.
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
function DotSteps({ cell = 6, dot = 4.4 }: { cell?: number; dot?: number }) {
    const ref = useRef<HTMLSpanElement>(null)
    useEffect(() => {
        const root = ref.current
        if (!root) return
        const host = root.closest("a, button") as HTMLElement | null
        if (!host) return
        const cells = Array.from(root.children) as HTMLElement[]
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
        let off = 1,
            timer = 0,
            want = false
        const paint = () => {
            const on = dsOn(off)
            cells.forEach((e, k) =>
                e.setAttribute("data-on", on.has(k) ? "1" : "0")
            )
        }
        const step = () => {
            off++
            if (off >= 5) off -= 8
            paint()
            if (!want && off === 1) {
                window.clearInterval(timer)
                timer = 0
            }
        }
        const start = () => {
            want = true
            if (!timer && !still) timer = window.setInterval(step, 85)
        }
        const stop = () => {
            want = false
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
            if (timer) window.clearInterval(timer)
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

// Type follows the site's text styles: hidden "Type - <Style> (Don’t change layer name)" texts (the footer carries a
// set on every page) are read for family, weight, style and letter spacing; the heading's size is still fitted here
const TYPE_STYLES = [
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
const TYPE_MARK = " (Don\u2019t change layer name)"
type TS = { family: string; weight: string; style: string; track: number }
function readSample(root: HTMLElement, name: string): TS | null {
    let e: HTMLElement | null = root
    for (let i = 0; e && i < 16; i++, e = (e as HTMLElement).parentElement as HTMLElement | null) {
        const list = Array.from(
            (e as HTMLElement).querySelectorAll<HTMLElement>(
                `[data-framer-name="${name}${TYPE_MARK}"]`
            )
        )
        if (!list.length) continue
        const h = list.find((x) => x.getClientRects().length) || list[0]
        const t = (h.querySelector(".framer-text") as HTMLElement) || h
        const c = getComputedStyle(t)
        const size = parseFloat(c.fontSize) || 16
        const ls =
            c.letterSpacing === "normal" ? 0 : parseFloat(c.letterSpacing) || 0
        return {
            family: c.fontFamily,
            weight: c.fontWeight,
            style: c.fontStyle,
            track: ls / size,
        }
    }
    return null
}

const FONT_WAIT =
    '<script>(function(){var s=document.currentScript,h=s&&s.parentNode&&s.parentNode.previousElementSibling;if(!h||!h.classList)return;h.classList.add("rsh-wait");var f=getComputedStyle(h).fontFamily.split(",")[0].replace(/["\']/g,""),w=getComputedStyle(h).fontWeight,d=0,go=function(){if(d)return;d=1;h.classList.remove("rsh-wait")};try{document.fonts.load(w+" 64px \\""+f+"\\"").then(go,go)}catch(e){go()}setTimeout(go,1200)})()<\/script>'

/**
 * @framerSupportedLayoutWidth fixed
 * @framerSupportedLayoutHeight fixed
 */
export default function ShowreelHero(props: Partial<Props>) {
    const {
        heading = DEFAULT_HEADING,
        dimLines = "Every other line",
        indent = "Every other line",
        align = "Left",
        headingStyle = "Display",
        textStyle = "Body",
        lead = "Brands, packaging and websites for companies that make real things.",
        leadGrey = "Start to shelf.",
        font,
        textColor = "#121212",
        accent = "#FF5B14",
        primaryLabel = "Start a project",
        primaryLink = "#contact",
        secondaryLabel = "See the work",
        secondaryLink = "#services",
        video = "",
        webm = "",
        poster,
        colour1 = "#3B9FDC",
        colour2 = "#F0893B",
        colour3 = "#F3A7B4",
        fullSource = "Upload",
        fullVideo = "",
        youtube = "",
        speed: speedIn = 1,
        grow = 1.2,
        dissolve = 0.7,
        dissolveFrom = "Bottom",
        playLabel = "Play showreel",
        closeLabel = "Close",
        style,
    } = props
    const speed = clamp(num(speedIn) || 1, 0.1, 4)
    // one text area: every Enter starts a new line; Dim picks which lines are drawn at 42%
    const texts = String(heading || "")
        .split(String.fromCharCode(0x2028))
        .join(String.fromCharCode(10))
        .split(/\r?\n/)
        .map((t) => t.trim())
        .filter(Boolean)
    const lines = texts.map((text, i) => ({
        text,
        dim:
            dimLines === "All but last"
                ? i < texts.length - 1
                : dimLines === "Every other line"
                  ? i % 2 === 1
                  : false,
    }))
    const indentOn = indent !== "None"
    const linesKey = JSON.stringify(lines) + indent + align
    const isStatic = false
    const rootRef = useRef<HTMLDivElement>(null)
    const cvRef = useRef<HTMLCanvasElement>(null)
    const slotRef = useRef<HTMLDivElement>(null)
    const preRef = useRef<HTMLDivElement>(null)
    const playRef = useRef<HTMLButtonElement>(null)
    const hlRef = useRef<HTMLHeadingElement>(null)
    const lineRefs = useRef<HTMLSpanElement[]>([])
    const footRef = useRef<HTMLDivElement>(null)
    const holdRef = useRef<HTMLDivElement>(null)
    const stateRef = useRef<any>({ k: 0, open: false })
    const awake = useAwake(isStatic)

    // the heading and text styles, read now, when fonts are in and a few times after (the footer mounts late)
    const [ty, setTy] = useState<{ h: TS | null; b: TS | null }>({
        h: null,
        b: null,
    })
    useEffect(() => {
        const root = rootRef.current
        if (!root) return
        let last = ""
        const run = () => {
            const pick = (sel: string, def: string) =>
                readSample(
                    root,
                    "Type - " +
                        (TYPE_STYLES.includes(styleOf(sel))
                            ? styleOf(sel)
                            : styleOf(def))
                )
            const t = {
                h:
                    headingStyle === "Custom"
                        ? null
                        : pick(headingStyle, "Display"),
                b: pick(textStyle, "Body"),
            }
            const k = JSON.stringify(t)
            if (k !== last) {
                last = k
                setTy(t)
            }
        }
        run()
        const timers = [300, 1200, 3000].map((ms) => window.setTimeout(run, ms))
        try {
            ;(document as any).fonts?.ready?.then(run)
        } catch (e) {}
        let mo: MutationObserver | null = null
        if (isStatic && typeof MutationObserver !== "undefined") {
            let queued = false
            mo = new MutationObserver(() => {
                if (queued) return
                queued = true
                requestAnimationFrame(() => {
                    queued = false
                    run()
                })
            })
            mo.observe(document.body, {
                subtree: true,
                attributes: true,
                attributeFilter: ["class", "style"],
            })
        }
        return () => {
            timers.forEach((t) => window.clearTimeout(t))
            mo?.disconnect()
        }
    }, [isStatic, headingStyle, textStyle])
    const tyKey = JSON.stringify(ty)

    useEffect(() => {
        if (isStatic || !awake) return
        const root = rootRef.current,
            cv = cvRef.current,
            slot = slotRef.current,
            pre = preRef.current,
            play = playRef.current,
            hold = holdRef.current,
            hl = hlRef.current,
            foot = footRef.current
        const lineEls = lineRefs.current.slice(0, lines.length).filter(Boolean)
        if (!root || !cv || !slot || !pre || !play || !hold || !hl || !foot)
            return
        const dimOf = new Map<HTMLElement, number>()
        lineEls.forEach((el) => dimOf.set(el, 1)) // dim lines carry their 42% in their own colour (the sweep CSS)
        const still = matchMedia("(prefers-reduced-motion: reduce)").matches
        const st = stateRef.current
        const S = fieldStore()
        S.live = { c1: colour1, c2: colour2, c3: colour3 }

        // ---------- rest geometry: the card sits between the headline's ink and the foot, centred, 16:9 ----------
        let W = 0,
            H = 0,
            dprFx = 1,
            pw = 184,
            phh = 48,
            padX = 16
        type Box = { l: number; t: number; r: number; b: number }
        let rest = { cx: 0, cy: 0, w: 0, h: 0, rad: 16 }
        let items: [HTMLElement, "up" | "down", Box][] = []
        let snap = true
        const phone = () => W <= 760
        const measure = () => {
            const rr = root.getBoundingClientRect()
            W = rr.width
            H = rr.height
            pw = play.offsetWidth || pw
            phh = play.offsetHeight || phh
            dprFx = Math.min(devicePixelRatio || 1, 2)
            cv.width = Math.max(1, Math.round(W * dprFx))
            cv.height = Math.max(1, Math.round(H * dprFx))
            ;[...lineEls, foot].forEach((e) => (e.style.transform = ""))
            const R = (el: Element): Box => {
                const q = el.getBoundingClientRect()
                return {
                    l: q.left - rr.left,
                    t: q.top - rr.top,
                    r: q.right - rr.left,
                    b: q.bottom - rr.top,
                }
            }
            const ph = phone()
            padX = parseFloat(getComputedStyle(hl).left) || 16
            const boxW = W - 2 * padX
            // fit: each line's natural width at 100 px (one row, indent read as drawn), then the size at which the
            // widest fits the content box; never above the display size, and below a floor the lines wrap instead
            if (lineEls.length) {
                hl.classList.add("fit")
                hl.style.fontSize = "100px"
                const nat = lineEls.map((el) => {
                    const t = el.firstElementChild as HTMLElement | null
                    return (
                        (t ? t.getBoundingClientRect().width : el.scrollWidth) /
                        100
                    )
                })
                const ind = lineEls.map(
                    (el) => parseFloat(getComputedStyle(el).marginLeft) || 0
                )
                hl.style.fontSize = ""
                hl.classList.remove("fit")
                const box = Math.min(W, 1816)
                const maxFs = ph ? W * 0.13 : box * 0.134
                const floor = ph ? W * 0.095 : box * 0.045
                let fit = maxFs
                nat.forEach((w, i) => {
                    if (w > 0)
                        fit = Math.min(fit, ((boxW - ind[i]) / w) * 0.995)
                })
                const size = Math.max(floor, fit).toFixed(2) + "px"
                hl.style.setProperty("--fs", size)
                slot.style.setProperty("--fs", size)
                const wraps = fit < floor
                hl.style.lineHeight = wraps || lineEls.length > 2 ? ".94" : ""
            }
            const fs = parseFloat(getComputedStyle(hl).fontSize) || 100
            // ink of a line: descenders hang below the tight .84 line box
            const ink = (el: Element): Box => {
                const q = R(el)
                return { l: q.l, r: q.r, t: q.t + fs * 0.08, b: q.b + fs * 0.1 }
            }
            const inks = lineEls.map(ink)
            const lastB = inks.length ? inks[inks.length - 1].b : R(hl).b
            // phones: the lead and the buttons follow the headline, so nothing sits under the browser's bars
            foot.style.top = ph ? (lastB + 16).toFixed(1) + "px" : ""
            const kids = [...foot.children].map(R)
            const fr = kids.length
                ? kids.reduce((a, c) => ({
                      l: Math.min(a.l, c.l),
                      t: Math.min(a.t, c.t),
                      r: Math.max(a.r, c.r),
                      b: Math.max(a.b, c.b),
                  }))
                : R(foot)
            if (ph) {
                // the card fills the screen below the buttons (the visible height, so the browser's bars don't cut it)
                const top = fr.b + 32,
                    bot = Math.min(H, window.innerHeight || H) - 16
                if (bot - top >= 150)
                    rest = {
                        cx: W / 2,
                        cy: top + (bot - top) / 2,
                        w: boxW,
                        h: bot - top,
                        rad: 14,
                    }
                else {
                    const hh = Math.min(boxW * 1.1, H * 0.6)
                    rest = {
                        cx: W / 2,
                        cy: H + hh / 2 + 24,
                        w: boxW,
                        h: hh,
                        rad: 14,
                    }
                }
            } else {
                const top = lastB + 34,
                    bot = fr.t - 30
                const maxW = Math.min(boxW * 0.44, 760)
                let h = Math.max(0, bot - top),
                    w = (h * 16) / 9
                if (w > maxW) {
                    w = maxW
                    h = (w * 9) / 16
                }
                if (bot - top >= Math.min(200, (maxW * 9) / 16))
                    rest = {
                        cx: W / 2,
                        cy: top + (bot - top) / 2,
                        w,
                        h,
                        rad: 16,
                    }
                else {
                    // a heading this tall leaves no room: the card waits just below the screen and rises in on scroll
                    w = maxW
                    h = (w * 9) / 16
                    rest = { cx: W / 2, cy: H + h / 2 + 24, w, h, rad: 16 }
                }
            }
            // the words nearest the card clear it first (on phones the foot, which sits just above it)
            items = lineEls
                .map(
                    (el, i) =>
                        [el, "up", inks[i]] as [HTMLElement, "up" | "down", Box]
                )
                .reverse()
            if (ph) items.unshift([foot, "up", fr])
            else items.push([foot, "down", fr])
            // the poster (shown until the first film frame) sits exactly where the sheet rests
            slot.style.top = (rest.cy - rest.h / 2).toFixed(1) + "px"
            slot.style.bottom = (H - (rest.cy + rest.h / 2)).toFixed(1) + "px"
            snap = true
        }

        if (still) {
            root.classList.add("still")
            measure()
            play.tabIndex = 0
            play.style.transform = `translate3d(${(rest.cx - pw / 2).toFixed(1)}px,${(rest.cy - phh / 2).toFixed(1)}px,0)`
            return () => {
                S.live = null
            }
        }

        // the section that drives the scroll (the stage's nearest "Section - …" ancestor)
        let section: HTMLElement | null = root.parentElement
        while (
            section &&
            !(section.getAttribute("data-framer-name") || "").startsWith(
                "Section"
            )
        )
            section = section.parentElement
        if (!section) section = root.parentElement

        // ---------- the film: one muted video, looping; a frame is uploaded only when the video has a new one ----------
        const rvfc = "requestVideoFrameCallback" in HTMLVideoElement.prototype
        const v = document.createElement("video")
        v.muted = true
        v.playsInline = true
        v.loop = true
        v.preload = "auto"
        v.crossOrigin = "anonymous"
        v.defaultPlaybackRate = speed
        v.setAttribute("aria-hidden", "true")
        hold.appendChild(v)
        // the film starts downloading only once the page has loaded and the browser is idle, so it doesn't compete
        // with the first screen; until then the card shows its poster
        const startFilm = () => {
            if (!video || !v.isConnected || v.getAttribute("src")) return
            // browsers without H.264 (some Linux/Chromium builds) take the WebM copy
            const mp4Ok = !!v.canPlayType('video/mp4; codecs="avc1.42E01E"')
            v.src = !mp4Ok && webm ? webm : video
        }
        const idleStart = () => {
            const w = window as any
            if (typeof w.requestIdleCallback === "function")
                w.requestIdleCallback(startFilm, { timeout: 2500 })
            else window.setTimeout(startFilm, 600)
        }
        if (document.readyState === "complete") idleStart()
        else window.addEventListener("load", idleStart, { once: true })
        let frameReady = false,
            fresh = true
        if (rvfc) {
            const vv: any = v
            const cb = () => {
                frameReady = true
                vv.requestVideoFrameCallback(cb)
            }
            vv.requestVideoFrameCallback(cb)
        }
        const playV = () => {
            v.playbackRate = speed
            const p = v.play()
            if (p) p.catch(() => {})
        }
        // ---------- WebGL sheet ----------
        const gx = cv.getContext("webgl2", {
            antialias: true,
            alpha: true,
            premultipliedAlpha: true,
        }) as WebGL2RenderingContext | null
        let sh: any = null,
            vao: WebGLVertexArrayObject | null = null,
            tex: WebGLTexture | null = null,
            nIdx = 0
        // the sheet's program and buffers; built again if the browser takes the context away and gives it back
        const initSheet = () => {
            sh = null
            if (gx) {
                try {
                    sh = prog(gx, VS_SHEET, FS_SHEET)
                    const NX = 48,
                        NY = 28,
                        uvs: number[] = [],
                        idx: number[] = []
                    for (let y = 0; y <= NY; y++)
                        for (let x = 0; x <= NX; x++) uvs.push(x / NX, y / NY)
                    for (let y = 0; y < NY; y++)
                        for (let x = 0; x < NX; x++) {
                            const a = y * (NX + 1) + x,
                                b = a + 1,
                                c = a + NX + 1,
                                d = c + 1
                            idx.push(a, c, b, b, c, d)
                        }
                    vao = gx.createVertexArray()
                    gx.bindVertexArray(vao)
                    const vb = gx.createBuffer()
                    gx.bindBuffer(gx.ARRAY_BUFFER, vb)
                    gx.bufferData(
                        gx.ARRAY_BUFFER,
                        new Float32Array(uvs),
                        gx.STATIC_DRAW
                    )
                    const loc = gx.getAttribLocation(sh.p, "a_uv")
                    gx.enableVertexAttribArray(loc)
                    gx.vertexAttribPointer(loc, 2, gx.FLOAT, false, 0, 0)
                    const ib = gx.createBuffer()
                    gx.bindBuffer(gx.ELEMENT_ARRAY_BUFFER, ib)
                    gx.bufferData(
                        gx.ELEMENT_ARRAY_BUFFER,
                        new Uint16Array(idx),
                        gx.STATIC_DRAW
                    )
                    nIdx = idx.length
                    tex = gx.createTexture()
                    gx.bindTexture(gx.TEXTURE_2D, tex)
                    gx.texParameteri(
                        gx.TEXTURE_2D,
                        gx.TEXTURE_MIN_FILTER,
                        gx.LINEAR
                    )
                    gx.texParameteri(
                        gx.TEXTURE_2D,
                        gx.TEXTURE_MAG_FILTER,
                        gx.LINEAR
                    )
                    gx.texParameteri(
                        gx.TEXTURE_2D,
                        gx.TEXTURE_WRAP_S,
                        gx.CLAMP_TO_EDGE
                    )
                    gx.texParameteri(
                        gx.TEXTURE_2D,
                        gx.TEXTURE_WRAP_T,
                        gx.CLAMP_TO_EDGE
                    )
                    gx.texImage2D(
                        gx.TEXTURE_2D,
                        0,
                        gx.RGBA,
                        1,
                        1,
                        0,
                        gx.RGBA,
                        gx.UNSIGNED_BYTE,
                        new Uint8Array([210, 208, 205, 255])
                    )
                } catch (e) {
                    console.warn(e)
                    sh = null
                }
            }
            return !!sh
        }
        const gl = initSheet()
        let lost = false
        let tw = 1,
            th = 1,
            has = 0,
            shown = false
        if (!gl) {
            // no WebGL: the card is the DOM card, driven by the same springs
            root.appendChild(pre)
            pre.classList.add("dom")
            v.style.cssText =
                "position:absolute;inset:0;width:100%;height:100%;object-fit:cover"
            pre.appendChild(v)
        }

        measure()
        // measure() restyles the headline and film slot, so run it on the next frame instead
        // of inside the observer callback (which would re-trigger the observer in the same frame)
        let roRaf = 0
        const ro = new ResizeObserver(() => {
            if (roRaf) return
            roRaf = requestAnimationFrame(() => {
                roRaf = 0
                measure()
            })
        })
        ro.observe(root)
        let alive = true
        if (document.fonts && document.fonts.ready)
            document.fonts.ready.then(() => alive && measure())

        const cardRect = (p: number) => {
            const e = ease(p)
            return {
                cx: lerp(rest.cx, W / 2, e),
                cy: lerp(rest.cy, H / 2, e),
                w: lerp(rest.w, W + 4, e),
                h: lerp(rest.h, H + 4, e),
                rot: 0,
                rad: lerp(rest.rad, 0, sm(0.55, 1, p)),
            } as any
        }
        const spr: any = {
            cx: 0,
            cy: 0,
            w: 0,
            h: 0,
            rot: 0,
            vcx: 0,
            vcy: 0,
            vw: 0,
            vh: 0,
            vrot: 0,
        }
        const springStep = (t: any, dt: number) => {
            if (snap) {
                Object.assign(spr, {
                    cx: t.cx,
                    cy: t.cy,
                    w: t.w,
                    h: t.h,
                    rot: t.rot,
                    vcx: 0,
                    vcy: 0,
                    vw: 0,
                    vh: 0,
                    vrot: 0,
                })
                snap = false
                return
            }
            const om = 2 * Math.PI * 2.1,
                ze = 0.58,
                k = om * om,
                c = 2 * ze * om
            const n = Math.max(1, Math.ceil(dt / (1 / 120))),
                h = dt / n
            for (let i = 0; i < n; i++)
                for (const key of ["cx", "cy", "w", "h", "rot"]) {
                    const vk = "v" + key
                    const a = k * (t[key] - spr[key]) - c * spr[vk]
                    spr[vk] += a * h
                    spr[key] += spr[vk] * h
                }
        }
        // words and the foot are pushed out of the card's way along their own direction. Each item going up moves at
        // least as far as the one below it, so the lines travel together and never close up on each other; at rest
        // nothing moves (lines set tighter than the gap are not pushed apart). The film never lies over a letter.
        const pushItems = (
            C: { cx: number; cy: number; w: number; h: number },
            p: number
        ) => {
            const gap = phone() ? 12 : 20
            const o = {
                l: C.cx - C.w / 2,
                r: C.cx + C.w / 2,
                t: C.cy - C.h / 2,
                b: C.cy + C.h / 2,
            }
            const fade = 1 - sm(0.12, 0.62, p)
            let lastUp = 0
            for (const [el, dir, re] of items) {
                let dy = 0
                const hit =
                    re.r > o.l - gap &&
                    re.l < o.r + gap &&
                    re.b > o.t - gap &&
                    re.t < o.b + gap
                if (hit) {
                    if (dir === "up") dy = o.t - gap - re.b
                    else dy = o.b + gap - re.t
                }
                if (dir === "up") {
                    dy = Math.min(dy, lastUp)
                    lastUp = dy
                }
                el.style.transform = `translate3d(0,${dy.toFixed(2)}px,0)`
                const a =
                    el === foot
                        ? 1 - sm(0, 0.35, p)
                        : (dimOf.get(el) ?? 1) * fade
                el.style.opacity = a.toFixed(3)
                if (el === foot) el.style.visibility = a < 0.01 ? "hidden" : ""
            }
        }

        let on = true,
            raf = 0,
            last = performance.now(),
            t0 = last,
            playOn = false
        const io = new IntersectionObserver((es) => {
            on = es[0].isIntersecting
            if (!on) v.pause()
        })
        io.observe(root)

        const frame = (now: number) => {
            raf = requestAnimationFrame(frame)
            const dt = Math.min(0.05, (now - last) / 1000)
            last = now
            if (!on || !W) return
            const time = (now - t0) / 1000
            const rr = root.getBoundingClientRect()
            const scrolled = section ? -section.getBoundingClientRect().top : 0
            // phones keep the film in its card: no growth, no dissolve, the play button on the card
            const p = phone() ? 0 : clamp(scrolled / (H * grow))
            const d = phone()
                ? 0
                : clamp((scrolled - H * (grow + 0.1)) / (H * dissolve))
            const visible = d < 1

            if (
                visible &&
                !st.open &&
                v.paused &&
                v.readyState >= 2 &&
                !v.seeking &&
                video
            )
                playV()
            if ((!visible || st.open) && !v.paused) v.pause()
            const tgt = cardRect(p)
            springStep(tgt, dt)
            const ov = p > 0.985 ? 1 + 0.012 * sm(0.985, 1, p) : 1
            pushItems(spr, p)

            // the play button sits in the middle of the film from about halfway through its growth
            const cw = spr.w,
                ch = spr.h,
                ccx = spr.cx,
                ccy = spr.cy
            const po = phone() || d < 0.2
            if (po !== playOn) {
                playOn = po
                play.classList.toggle("on", po)
                play.tabIndex = po ? 0 : -1
            }
            play.style.transform = `translate3d(${(ccx - pw / 2).toFixed(1)}px,${(ccy - phh / 2).toFixed(1)}px,0)`
            // the live code now places the play button (phones show it on the poster until then)
            if (!root.classList.contains("live")) root.classList.add("live")

            if (!gl) {
                pre.style.left = "0px"
                pre.style.top = "0px"
                pre.style.width = cw + "px"
                pre.style.height = ch + "px"
                pre.style.borderRadius = tgt.rad + "px"
                pre.style.transform = `translate3d(${ccx - cw / 2}px,${ccy - ch / 2}px,0)`
                pre.style.opacity = String(1 - d)
                return
            }
            // until the film has a frame the canvas is hidden behind the poster: nothing to draw yet
            if (!has && !shown && v.readyState < 2) return
            if (lost) return
            gx!.viewport(0, 0, cv.width, cv.height)
            gx!.clearColor(0, 0, 0, 0)
            gx!.clear(gx!.COLOR_BUFFER_BIT)
            if (!visible) return
            // upload a frame only when the video has a new one
            if (v.readyState >= 2 && !v.seeking) {
                if (frameReady || fresh || !rvfc) {
                    try {
                        gx!.bindTexture(gx!.TEXTURE_2D, tex)
                        gx!.pixelStorei(gx!.UNPACK_FLIP_Y_WEBGL, true)
                        gx!.texImage2D(
                            gx!.TEXTURE_2D,
                            0,
                            gx!.RGBA,
                            gx!.RGBA,
                            gx!.UNSIGNED_BYTE,
                            v
                        )
                        tw = v.videoWidth
                        th = v.videoHeight
                        has = 1
                        frameReady = false
                        fresh = false
                    } catch (err) {
                        has = 0
                    }
                }
            }
            if (has && !shown) {
                shown = true
                pre.style.opacity = "0"
                cv.style.opacity = "1"
            }
            gx!.useProgram(sh.p)
            gx!.bindVertexArray(vao)
            const u = sh.u
            gx!.activeTexture(gx!.TEXTURE0)
            gx!.bindTexture(gx!.TEXTURE_2D, tex)
            gx!.uniform1i(u.u_tex, 0)
            const flat = 1 - sm(0.7, 1, p)
            gx!.uniform2f(u.u_view, W, H)
            gx!.uniform2f(u.u_org, rr.left, rr.top)
            gx!.uniform2f(u.u_c, spr.cx, spr.cy)
            gx!.uniform2f(u.u_size, spr.w * ov, spr.h * ov)
            const vmag = Math.hypot(spr.vcx, spr.vcy) / 60
            gx!.uniform2f(
                u.u_vel,
                clamp(spr.vcx / 60, -60, 60),
                clamp(spr.vcy / 60, -60, 60)
            )
            gx!.uniform1f(u.u_rot, 0)
            gx!.uniform1f(
                u.u_svel,
                clamp((spr.vw + spr.vh) / 2, -2400, 2400) / 60
            )
            gx!.uniform1f(u.u_rvel, 0)
            gx!.uniform1f(u.u_t, time)
            gx!.uniform1f(u.u_idle, flat)
            gx!.uniform1f(u.u_def, Math.max(flat, 0.15) * (1 - sm(0, 0.2, d)))
            gx!.uniform2f(u.u_tsize, tw, th)
            gx!.uniform1f(u.u_rad, tgt.rad)
            gx!.uniform1f(u.u_has, has)
            gx!.uniform1f(
                u.u_shine,
                Math.max(flat * 0.75, Math.min(1, vmag * 0.06)) * flat
            )
            gx!.uniform1f(u.u_sweep, ((time * 0.22) % 1.6) - 0.2)
            // phones show the film plain from the start (the printed dots read as a blurred picture that small)
            gx!.uniform1f(u.u_dots, phone() ? 0 : 1 - sm(0.06, 0.7, p))
            gx!.uniform1f(u.u_diss, d)
            gx!.uniform1f(u.u_from, dissolveFrom === "Top" ? 1 : 0)
            gx!.uniform1f(u.u_band, 0.55)
            gx!.uniform1f(u.u_cell, S.cell || (phone() ? 6.5 : 5.2))
            gx!.uniform1f(u.u_dpr, dprFx)
            gx!.enable(gx!.BLEND)
            gx!.blendFunc(gx!.ONE, gx!.ONE_MINUS_SRC_ALPHA)
            gx!.drawElements(gx!.TRIANGLES, nIdx, gx!.UNSIGNED_SHORT, 0)
        }
        // context lost: the poster takes the film's place until the context comes back and the sheet is rebuilt
        const onLost = (e: Event) => {
            e.preventDefault()
            lost = true
            shown = false
            has = 0
            cv.style.opacity = "0"
            pre.style.opacity = "1"
        }
        const onRestored = () => {
            if (!initSheet()) return
            lost = false
            fresh = true
        }
        cv.addEventListener("webglcontextlost", onLost)
        cv.addEventListener("webglcontextrestored", onRestored)
        raf = requestAnimationFrame(frame)
        st.pause = () => v.pause()
        return () => {
            alive = false
            cv.removeEventListener("webglcontextlost", onLost)
            cv.removeEventListener("webglcontextrestored", onRestored)
            cancelAnimationFrame(raf)
            if (roRaf) cancelAnimationFrame(roRaf)
            io.disconnect()
            ro.disconnect()
            v.pause()
            v.removeAttribute("src")
            v.load()
            v.remove()
            S.live = null
        }
    }, [
        isStatic,
        awake,
        video,
        speed,
        grow,
        dissolve,
        dissolveFrom,
        accent,
        colour1,
        colour2,
        colour3,
        linesKey,
        tyKey,
    ])

    // Play showreel: the full film with sound in a rounded overlay, from YouTube or an uploaded file; Escape closes
    const ytId = youtubeId(youtube)
    const useYt = fullSource === "YouTube" && !!ytId
    const fullUrl =
        fullVideo ||
        (webm &&
        typeof document !== "undefined" &&
        !document.createElement("video").canPlayType('video/mp4; codecs="avc1.42E01E"')
            ? webm
            : video)
    const openReel = () => {
        if (!useYt && !fullUrl) return
        const st = stateRef.current
        st.open = true
        if (st.pause) st.pause()
        const lenis = (window as any).__lenis
        if (lenis) lenis.stop()
        const back = document.createElement("div")
        back.setAttribute("role", "dialog")
        back.setAttribute("aria-modal", "true")
        back.setAttribute("aria-label", playLabel)
        back.style.cssText =
            "position:fixed;inset:0;z-index:2147483000;display:grid;place-items:center;padding:clamp(16px,2.975vw,48px);background:rgba(10,10,11,.7);opacity:0;transition:opacity .4s"
        const box = document.createElement("div")
        box.style.cssText =
            "position:relative;width:min(1200px,100%,(100vh - 2 * clamp(16px,2.975vw,48px)) * 16 / 9);aspect-ratio:16/9;border-radius:clamp(16px,2.2vw,32px);overflow:hidden;background:#000"
        let v: HTMLVideoElement | null = null
        let media: HTMLElement
        if (useYt) {
            const f = document.createElement("iframe")
            f.src = `https://www.youtube-nocookie.com/embed/${ytId}?autoplay=1&rel=0&playsinline=1`
            f.title = playLabel
            f.allow =
                "autoplay; encrypted-media; picture-in-picture; fullscreen"
            f.allowFullscreen = true
            f.style.cssText =
                "position:absolute;inset:0;width:100%;height:100%;border:0;display:block"
            media = f
        } else {
            v = document.createElement("video")
            v.controls = true
            v.playsInline = true
            v.src = fullUrl
            v.style.cssText =
                "position:absolute;inset:0;width:100%;height:100%;object-fit:contain;display:block;background:#000"
            media = v
        }
        const close = document.createElement("button")
        close.type = "button"
        close.innerHTML = `<span style="width:32px;height:32px;border-radius:50%;background:#121212;color:#fff;display:grid;place-items:center"><svg viewBox="0 0 12 12" width="11" height="11" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 3l6 6M9 3 3 9"/></svg></span>${closeLabel}`
        close.style.cssText = `position:absolute;right:14px;top:14px;z-index:2;display:inline-flex;align-items:center;gap:10px;height:40px;padding:0 16px 0 4px;border-radius:999px;border:0;background:#fff;color:#121212;font:inherit;font-size:17px;letter-spacing:-.02em;cursor:pointer`
        box.append(media, close)
        back.appendChild(box)
        const ff: any = font || {}
        back.style.fontFamily = ff.fontFamily || '"Inter", sans-serif'
        back.style.fontWeight = String(ff.fontWeight || 600)
        document.body.appendChild(back)
        requestAnimationFrame(() => (back.style.opacity = "1"))
        if (v) {
            const pr = v.play()
            if (pr) pr.catch(() => {})
        }
        close.focus()
        const shut = () => {
            if (v) {
                v.pause()
                v.removeAttribute("src")
                v.load()
            }
            media.remove()
            back.style.opacity = "0"
            setTimeout(() => back.remove(), 400)
            removeEventListener("keydown", onKey)
            st.open = false
            if (lenis) lenis.start()
            if (playRef.current) playRef.current.focus()
        }
        const onKey = (e: KeyboardEvent) => {
            if (e.key === "Escape") shut()
        }
        close.addEventListener("click", shut)
        back.addEventListener("click", (e) => {
            if (e.target === back) shut()
        })
        addEventListener("keydown", onKey)
    }

    const base: React.CSSProperties = {
        fontFamily: '"Inter", "Inter Placeholder", sans-serif',
        fontWeight: 600,
        ...(font || {}),
    }
    const ff: React.CSSProperties = ty.b
        ? {
              fontFamily: ty.b.family,
              fontWeight: ty.b.weight as any,
              fontStyle: ty.b.style,
              ["--bls" as any]: ty.b.track.toFixed(4) + "em",
          }
        : base
    const hf: React.CSSProperties =
        headingStyle !== "Custom" && ty.h
            ? {
                  fontFamily: ty.h.family,
                  fontWeight: ty.h.weight as any,
                  fontStyle: ty.h.style,
                  letterSpacing: ty.h.track.toFixed(4) + "em",
              }
            : base
    // content box like sybiosme.com: 1816 shell, gutter 2.975% capped at 48 px, so the content is at most 1720 px
    const css = `
.rsh{container-type:inline-size;--gut:clamp(16px,2.975cqw,48px);--pad:max(var(--gut),calc((100cqw - 1720px) / 2));--box:min(100cqw,1816px);--cw:calc(100cqw - 2 * var(--pad))}
.rsh .hl,.rsh .slot{--fs:max(calc(var(--box) * .045),min(calc(var(--box) * .134),calc(var(--cw) / var(--e0)),calc((var(--cw) - var(--box) * .09) / var(--e1))))}
.rsh .hl{position:absolute;left:var(--pad);right:var(--pad);top:13%;margin:0;font-size:var(--fs);line-height:var(--lh);letter-spacing:-.063em;font-weight:inherit}
.rsh .hl .ln{display:block;text-wrap:balance;will-change:transform,opacity}
.rsh .hl.fit .ln{white-space:nowrap}
@property --rsh-p{syntax:"<length-percentage>";inherits:false;initial-value:0%}
.rsh .hl .dim .t{--ink:color-mix(in srgb,currentColor 42%,transparent);--edge:color-mix(in srgb,currentColor 19%,transparent);-webkit-text-fill-color:transparent;-webkit-background-clip:text;background-clip:text;-webkit-box-decoration-break:slice;box-decoration-break:slice;background-repeat:no-repeat;background-size:100% 100%;background-image:linear-gradient(90deg,var(--ink) 0,var(--ink) calc(var(--rsh-p) - 2.96em),${accent} calc(var(--rsh-p) - 2.4em),${accent} calc(var(--rsh-p) - 1.6em),var(--edge) calc(var(--rsh-p) - .8em),transparent var(--rsh-p));--rsh-p:calc(100% + 4.4em)}
${isStatic ? "" : ".rsh .hl .dim .t{animation:rsh-sweep 1.7s cubic-bezier(.3,.55,.3,1) .25s both}"}
@keyframes rsh-sweep{from{--rsh-p:0%}to{--rsh-p:calc(100% + 4.4em)}}
@media (prefers-reduced-motion:reduce){.rsh .hl .dim .t{animation:none}}
.rsh .hl.rsh-wait{visibility:hidden}
.rsh .hl.rsh-wait .dim .t{animation-play-state:paused}
.rsh .hl .ind{margin-left:calc(var(--box) * .09)}
.rsh .hl.mid{text-align:center}
.rsh .hl.mid .ind{margin-left:0}
.rsh .foot{position:absolute;left:var(--pad);right:var(--pad);bottom:28px;display:flex;justify-content:space-between;align-items:flex-end;gap:20px;will-change:opacity}
.rsh .foot p{margin:0;max-width:24ch;font-size:17px;line-height:1.2;letter-spacing:var(--bls,-.02em)}
.rsh .g{opacity:.42}
.rsh .btns{display:flex;gap:10px;flex-wrap:wrap}
.rsh .pill{--kw:52px;position:relative;display:inline-flex;align-items:center;gap:12px;height:48px;padding:0 20px 0 calc(var(--kw) + 17px);transition:padding .6s cubic-bezier(.65,0,.2,1);border-radius:999px;font:inherit;font-size:17px;letter-spacing:-.02em;background:#fff;color:#121212;white-space:nowrap;cursor:pointer;border:0;text-decoration:none}
.rsh .pill .cap{position:absolute;left:5px;top:5px;width:var(--kw);height:38px;border-radius:999px;display:grid;place-items:center;background:#121212;color:#fff;transition:left .6s cubic-bezier(.65,0,.2,1)}
.rsh .ds>i{display:grid;place-items:start;font-style:normal}
.rsh .ds>i::after{content:"";width:var(--d);height:var(--d);border-radius:50%;background:currentColor;opacity:0;transform:scale(.4);transition:opacity .09s,transform .12s}
.rsh .ds>i[data-on="1"]::after{opacity:1;transform:none}
.rsh a.pill:hover,.rsh a.pill:focus-visible{padding:0 calc(var(--kw) + 17px) 0 20px}
.rsh a.pill:hover .cap,.rsh a.pill:focus-visible .cap{left:calc(100% - var(--kw) - 5px)}
.rsh .pill.acc{background:${accent};color:#fff}
.rsh .pill.acc .cap{background:#fff;color:${accent}}
.rsh .slot{position:absolute;left:var(--pad);right:var(--pad);top:calc(13% + var(--k) * var(--fs) + 34px);bottom:106px;display:flex;align-items:center;justify-content:center;pointer-events:none}
.rsh .pre{position:relative;flex:none;height:min(100%,calc(min((100cqw - 2 * var(--pad)) * .44,760px) * .5625));aspect-ratio:16/9;border-radius:16px;overflow:hidden;transition:opacity .35s}
.rsh .pre img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block;-webkit-mask-image:radial-gradient(circle,#000 1.45px,transparent 2.25px);mask-image:radial-gradient(circle,#000 1.45px,transparent 2.25px);-webkit-mask-size:5.2px 5.2px;mask-size:5.2px 5.2px}
.rsh .pre.dom{position:absolute;left:0;top:0;flex:none;aspect-ratio:auto;transition:none;transform-origin:50% 50%;background:#ccc}
.rsh .pre.dom img{-webkit-mask-image:none;mask-image:none}
.rsh canvas{position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none;opacity:0}
.rsh .play{position:absolute;left:0;top:0;opacity:0;visibility:hidden;transition:opacity .4s,visibility 0s .4s}
.rsh .play.on{opacity:1;visibility:visible;transition:opacity .4s}
.rsh .hold{position:absolute;left:0;top:0;width:2px;height:2px;overflow:hidden;opacity:0;pointer-events:none}
.rsh .hold video{width:2px;height:2px}
.rsh.still .play{opacity:1;visibility:visible}
.rsh.still .pre img{-webkit-mask-image:none;mask-image:none}
${isStatic ? "" : "@media (max-width:760px){*:has(> .rsh){position:relative!important;top:auto!important}}"}
@container (max-width:760px){
.rsh .hl,.rsh .slot,.rsh .foot,.rsh .play{--fs:max(9.5cqw,min(13cqw,calc(var(--cw) / var(--e0)),calc((var(--cw) - 6cqw) / var(--e1))))}
.rsh .hl{top:104px;line-height:var(--plh)}
.rsh .hl .ind{margin-left:6cqw}
.rsh .foot{flex-direction:column;align-items:flex-start;gap:24px;bottom:auto;top:calc(104px + var(--kp) * var(--fs) + 16px)}
.rsh .foot p{font-size:16px;line-height:1.3;letter-spacing:var(--bls,-.031em);max-width:32ch}
.rsh .btns{gap:8px}
.rsh .foot.mid{align-items:center;text-align:center}
.rsh .foot.mid p{margin:0 auto;text-wrap:balance}
.rsh .foot.mid .btns{justify-content:center}
.rsh .pill{--kw:46px;height:44px;font-size:15px;padding:0 16px 0 calc(var(--kw) + 14px);gap:10px}
.rsh .pill .cap{width:var(--kw);height:34px}
.rsh a.pill:hover,.rsh a.pill:focus-visible{padding:0 calc(var(--kw) + 14px) 0 16px}
.rsh .slot{top:calc(104px + var(--kp) * var(--fs) + 178px);bottom:16px}
.rsh:not(.live) .play{opacity:1;visibility:visible;left:50%;top:calc((104px + var(--kp) * var(--fs) + 178px + 100% - 16px) / 2);transform:translate(-50%,-50%)}
.rsh .pre{width:100%;height:100%;aspect-ratio:auto;border-radius:14px}
.rsh .pre img{-webkit-mask-image:none;mask-image:none}
}`
    const poster0 = posterOf(poster)
    const posterAlt = (poster && typeof poster === "object" && poster.alt) || ""
    // server and editor sizing from estimated widths (widest plain line, widest indented line); the page refines it
    let e0 = 0.001,
        e1 = 0.001
    lines.forEach((l, i) => {
        const e = estEm(l.text)
        if (indentOn && i % 2 === 1) e1 = Math.max(e1, e)
        else e0 = Math.max(e0, e)
    })
    const lh = lines.length > 2 ? 0.94 : 0.84
    // phones wrap long lines: count the rows a 390 px phone would draw, so the poster sits under them before the
    // page measures (and in the editor, which never does)
    const pcw = 358,
        pfit = Math.min(390 * 0.13, pcw / e0, (pcw - 23.4) / e1),
        pfs = Math.max(390 * 0.095, pfit),
        pwrap = pfit < 390 * 0.095
    let rows = 0
    lines.forEach(
        (l, i) =>
            (rows += Math.max(
                1,
                Math.ceil(
                    (estEm(l.text) * pfs) /
                        (pcw - (indentOn && i % 2 === 1 ? 23.4 : 0)) -
                        0.02
                )
            ))
    )
    const plh = pwrap || lines.length > 2 ? 0.94 : 0.84
    const vars: any = {
        "--e0": e0.toFixed(3),
        "--e1": e1.toFixed(3),
        "--lh": lh,
        "--plh": plh,
        "--k": (Math.max(0, lines.length - 1) * lh + 0.94).toFixed(3),
        "--kp": (Math.max(0, rows - 1) * plh + 0.94).toFixed(3),
    }
    return (
        <div
            ref={rootRef}
            className="rsh"
            style={{
                ...style,
                position: "relative",
                overflow: "hidden",
                color: textColor,
                ...ff,
                ...vars,
            }}
        >
            <style dangerouslySetInnerHTML={{ __html: css }} />
            <h1
                className={"hl" + (align === "Center" ? " mid" : "")}
                ref={hlRef}
                style={hf}
            >
                {lines.map((l, i) => (
                    <span
                        key={i}
                        className={
                            "ln" +
                            (l.dim ? " dim" : "") +
                            (indentOn && i % 2 === 1 ? " ind" : "")
                        }
                        ref={(el) => {
                            if (el) lineRefs.current[i] = el
                        }}
                    >
                        <span className="t">{l.text}</span>
                        {i < lines.length - 1 ? " " : null}
                    </span>
                ))}
            </h1>
            {/* holds the headline (and its sweep) until the web font is in, 1.2 s at most, so the letters never jump from the stand-in font */}
            {!isStatic ? (
                <span
                    style={{ display: "none" }}
                    dangerouslySetInnerHTML={{ __html: FONT_WAIT }}
                />
            ) : null}
            <div
                className={"foot" + (align === "Center" ? " mid" : "")}
                ref={footRef}
            >
                <p>
                    {lead}{" "}
                    {leadGrey ? <span className="g">{leadGrey}</span> : null}
                </p>
                <div className="btns">
                    {primaryLabel ? (
                        <a className="pill acc" href={primaryLink || "#"}>
                            <span className="cap">
                                <DotSteps cell={4} dot={3} />
                            </span>
                            {primaryLabel}
                        </a>
                    ) : null}
                    {secondaryLabel ? (
                        <a className="pill" href={secondaryLink || "#"}>
                            <span className="cap">
                                <DotSteps cell={4} dot={3} />
                            </span>
                            {secondaryLabel}
                        </a>
                    ) : null}
                </div>
            </div>
            <div className="slot" ref={slotRef}>
                <div className="pre" ref={preRef}>
                    {poster0 ? <img src={poster0} alt={posterAlt} /> : null}
                </div>
            </div>
            {!isStatic && <canvas ref={cvRef} aria-hidden="true" />}
            {!isStatic && (
                <button
                    className="pill play"
                    ref={playRef}
                    type="button"
                    tabIndex={-1}
                    onClick={openReel}
                >
                    <span className="cap">{playIcon}</span>
                    {playLabel}
                </button>
            )}
            {!isStatic && (
                <div className="hold" ref={holdRef} aria-hidden="true" />
            )}
        </div>
    )
}
