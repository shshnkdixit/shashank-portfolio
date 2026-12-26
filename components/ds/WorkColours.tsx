"use client"

// Work Colours: the page's moving halftone background (WebGL2). Soft colour shapes drift under a fine live dot
// screen; the dots swell near the pointer and shimmer with grain. Each section says its colours with a Tone part
// placed inside it, and the background blends between them as the page scrolls (light dots on dark tones).
// The hero's Tone can follow the showreel, and the Process Road part asks it to draw the road of weeks.
// Cursor Trail: the mouse leaves ink on its own coarse grid (Ring Grid): grey specks at the edge of the stroke, then
// dots, then rings at the head, each cell a little different so it reads printed; it fades over Trail Length and
// stays on the page when it scrolls. Off on touch screens and with reduced motion.
// Put one instance as the page's first layer: fixed, full screen, behind Main, pointer events none.
import { useEffect, useRef, useState } from "react"

type Props = {
    ground: string
    colour1: string
    colour2: string
    colour3: string
    accent: string
    cell: number
    phoneCell: number
    pointer: boolean
    motion: number
    trail: boolean
    trailLength: number
    trailSize: number
    ringGrid: number
    ringColour: string
    startDark: boolean
    darkGround: string
    style?: React.CSSProperties
}

type V3 = [number, number, number]
type Tone = { g: V3; a: V3; b: V3; c: V3; s: V3; dark: number }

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

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const sm = (a: number, b: number, x: number) => {
    const t = clamp((x - a) / (b - a))
    return t * t * (3 - 2 * t)
}
const mixc = (a: V3, b: V3, t: number): V3 => [
    a[0] + (b[0] - a[0]) * t,
    a[1] + (b[1] - a[1]) * t,
    a[2] + (b[2] - a[2]) * t,
]

// colours from Framer controls can be colour styles (var(--token-…)); resolve them through a probe element
const cache = new Map<string, V3>()
let probe: HTMLElement | null = null
function toV3(value: string | undefined, fallback: V3): V3 {
    if (!value) return fallback
    const hit = cache.get(value)
    if (hit) return hit
    if (typeof document === "undefined") return fallback
    if (!probe) {
        probe = document.createElement("span")
        probe.style.cssText =
            "position:absolute;width:0;height:0;overflow:hidden;pointer-events:none"
        document.body.appendChild(probe)
    }
    probe.style.color = ""
    probe.style.color = value
    const m = getComputedStyle(probe).color.match(/[\d.]+/g)
    const out: V3 =
        m && m.length >= 3 ? [+m[0] / 255, +m[1] / 255, +m[2] / 255] : fallback
    cache.set(value, out)
    return out
}

function makeTone(
    g: V3,
    c1: V3,
    c2: V3,
    c3: V3,
    k: number,
    dark: boolean
): Tone {
    const s: V3 = dark
        ? [g[0] * 0.38, g[1] * 0.38, g[2] * 0.4]
        : mixc(g, [0.42, 0.42, 0.41], 0.55)
    return {
        g,
        a: mixc(g, c1, k),
        b: mixc(g, c2, k),
        c: mixc(g, c3, k),
        s,
        dark: dark ? 1 : 0,
    }
}

const VS_Q = `#version 300 es
in vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }`
const FS_FIELD = `#version 300 es
precision highp float;
uniform vec2 u_res; uniform float u_t; uniform float u_asp;
uniform vec3 u_g, u_a, u_b, u_c, u_s; uniform vec2 u_ptr; uniform float u_pon;
out vec4 o;
float blob(vec2 p, vec2 c, vec2 r){ vec2 d = (p - c) / r; return exp(-dot(d, d)); }
void main(){
  vec2 uv = gl_FragCoord.xy / u_res; vec2 p = vec2(uv.x * u_asp, 1. - uv.y);
  float t = u_t;
  vec3 col = u_g;
  col = mix(col, u_a, .92 * blob(p, vec2(u_asp * (.2 + .1 * sin(t * .07)), .28 + .12 * cos(t * .09)), vec2(.62, .52)));
  col = mix(col, u_b, .86 * blob(p, vec2(u_asp * (.78 + .09 * cos(t * .06)), .2 + .1 * sin(t * .11 + 1.)), vec2(.55, .48)));
  col = mix(col, u_c, .82 * blob(p, vec2(u_asp * (.6 + .14 * sin(t * .05 + 2.)), .86 + .08 * cos(t * .08)), vec2(.7, .46)));
  col = mix(col, u_s, .62 * blob(p, vec2(u_asp * (.42 + .2 * sin(t * .045 + 4.)), .6 + .16 * sin(t * .07 + 3.)), vec2(.42, .5)));
  col = mix(col, u_s, .38 * blob(p, vec2(u_asp * (.95 + .08 * sin(t * .05)), .78), vec2(.36, .42)));
  col += (vec3(1.) - col) * .07 * u_pon * blob(p, vec2(u_ptr.x * u_asp, u_ptr.y), vec2(.22));
  o = vec4(col, 1.);
}`
const FS_HT = `#version 300 es
precision highp float;
uniform sampler2D u_field; uniform vec2 u_view; uniform float u_dpr, u_cell, u_t, u_dark, u_str;
uniform vec2 u_ptr; uniform float u_lens; uniform vec4 u_road; uniform vec3 u_acc;
uniform float u_keys[6]; uniform float u_total;
uniform sampler2D u_trail; uniform vec2 u_tsz; uniform float u_tg, u_ton, u_tmono;
out vec4 o;
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float smin(float a, float b, float k){ float h = clamp(.5 + .5 * (b - a) / k, 0., 1.); return mix(b, a, h) - k * h * (1. - h); }
vec3 fieldAt(vec2 c){ return texture(u_field, vec2(c.x / u_view.x, 1. - c.y / u_view.y)).rgb; }
float roadAt(vec2 c, out float acc){
  acc = 0.;
  if (u_road.x <= .001) return 0.;
  float hy = u_view.y * (u_view.x < 761. ? .44 : .36), vx = u_view.x * u_road.w;
  float dy = c.y - hy; if (dy < 1.) return 0.;
  float z = u_view.y * .5 / dy;
  float wx = (c.x - vx) * z / u_view.y;
  float halfW = .42;
  float inRoad = 1. - smoothstep(halfW - .02, halfW + .02, abs(wx));
  float s = z * 3.2 + u_road.y;
  float n = floor(s + .5); float fr = abs(s - n);
  float key = 0.;
  for (int i = 0; i < 6; i++) key += step(abs(n - u_keys[i]), .5);
  key = min(key, 1.);
  float w = .1 + .12 * key;
  float rule = (1. - smoothstep(w * .7, w, fr)) * step(-.5, n) * step(n, u_total + .5);
  float rail = (1. - smoothstep(.006, .016, abs(abs(wx) - halfW))) * .7;
  float fog = 1. - smoothstep(.9, 3.2, z);
  float near = smoothstep(.04, .16, z);
  acc = step(abs(n - u_road.z), .5) * key;
  return max(rule * inRoad, rail * step(s, u_total + 1.)) * fog * near * u_road.x;
}
void main(){
  vec2 c = vec2(gl_FragCoord.x, u_view.y * u_dpr - gl_FragCoord.y) / u_dpr;
  vec3 base = fieldAt(c);
  vec2 q = c / u_cell; vec2 k = floor(q);
  float d = 1e9, best = 1e9, accSel = 0., roadSel = 0.;
  float tick = floor(u_t * 7.);
  for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
    vec2 id = k + vec2(float(i), float(j));
    vec2 cc = (id + .5) * u_cell;
    vec3 f = fieldAt(cc);
    float lum = dot(f, vec3(.299, .587, .114));
    float ink = u_dark > .5 ? smoothstep(.05, .45, lum) : 1. - smoothstep(.35, .95, lum);
    float ra; float rd = roadAt(cc, ra);
    vec2 dp = cc - u_ptr; float lens = exp(-dot(dp, dp) / (u_lens * u_lens));
    float r = mix(.07, .14, ink) * u_cell;
    r *= 1. + .9 * lens * step(.5, u_lens);
    r *= 1. + (hash(id + tick) - .5) * .18;
    r = max(r, rd * .58 * u_cell);
    float dd = length(c - cc) - r;
    if (dd < best) { best = dd; accSel = ra; roadSel = rd; }
    d = smin(d, dd, .08 * u_cell);
  }
  float aa = .65;
  float cov = 1. - smoothstep(-aa, aa, d);
  vec3 dotCol = u_dark > .5 ? mix(base, vec3(1.), .26) : base * .84;
  dotCol = mix(dotCol, vec3(.95), roadSel);
  dotCol = mix(dotCol, u_acc, accSel * roadSel);
  vec3 col = mix(base, dotCol, cov * mix(u_str, 1., roadSel));
  // the cursor trail: specks, dots and rings on its own grid over the calmed field
  if (u_ton > .5) {
    vec2 tk = floor(c / u_tg); vec2 tc = (tk + .5) * u_tg;
    float tv = texture(u_trail, (tk + .5) / u_tsz).a;
    tv *= .62 + .7 * hash(tk * 1.37 + 3.1);
    if (tv > .025) {
      float dist = length(c - tc), g;
      if (tv > .5) { float R = .29 * u_tg, w = .09 * u_tg; g = 1. - smoothstep(w * .5 - .55, w * .5 + .55, abs(dist - R)); }
      else { float R = mix(.05, .19, smoothstep(.025, .5, tv)) * u_tg; g = 1. - smoothstep(R - .55, R + .55, dist); }
      vec3 grey = u_dark > .5 ? vec3(.62, .6, .57) : vec3(.36, .35, .33);
      vec3 head = u_tmono > .5 ? (u_dark > .5 ? vec3(.95) : vec3(.08)) : u_acc;
      vec3 gc = mix(grey, head, smoothstep(.3, .55, tv));
      col = mix(col, base, smoothstep(.025, .35, tv) * .88);
      col = mix(col, gc, g * mix(.4, 1., smoothstep(.025, .45, tv)));
    }
  }
  col += (hash(gl_FragCoord.xy + fract(u_t * 3.1) * 91.) - .5) * .022;
  o = vec4(col, 1.);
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

const NAV = "Nav Pill (Don’t change layer name)"
const MARK = "Logo Mark (Don’t change layer name)"
const CSS = `html.ds-dark [data-framer-name="${NAV}"]{background-color:rgba(30,30,32,.72)!important}
html.ds-dark [data-framer-name="${NAV}"] [data-framer-component-type="RichTextContainer"],html.ds-dark [data-framer-name="${NAV}"] [data-framer-component-type="RichTextContainer"] .framer-text{--framer-text-color:#fff!important}
html.ds-dark [data-framer-name="${MARK}"]{filter:invert(1)}
[data-framer-name="${NAV}"],[data-framer-name="${MARK}"]{transition:background-color .5s,filter .5s}`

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

/**
 * @framerSupportedLayoutWidth fixed
 * @framerSupportedLayoutHeight fixed
 */
export default function WorkColours(props: Partial<Props>) {
    const {
        ground = "#DBDAD7",
        colour1 = "#3B9FDC",
        colour2 = "#F0893B",
        colour3 = "#F3A7B4",
        accent = "#FF5B14",
        cell = 6.5,
        phoneCell = 7,
        pointer = true,
        motion = 1,
        trail = true,
        trailLength = 1.4,
        trailSize = 78,
        ringGrid = 12,
        ringColour = "Accent",
        startDark = false,
        darkGround = "#0B0B0B",
        style,
    } = props
    const isStatic = false
    const cvRef = useRef<HTMLCanvasElement>(null)
    const awake = useAwake(isStatic)

    useEffect(() => {
        if (isStatic || !awake) return
        const cv = cvRef.current
        if (!cv) return
        const gl = cv.getContext("webgl2", {
            antialias: false,
            alpha: false,
            powerPreference: "high-performance",
            premultipliedAlpha: false,
        }) as WebGL2RenderingContext | null
        if (!gl) return
        let field: any,
            ht: any,
            tex: WebGLTexture | null,
            fbo: WebGLFramebuffer | null,
            ttex: WebGLTexture | null
        // the programs and textures; built again if the browser takes the context away and gives it back (phones drop
        // a page's oldest WebGL context when too many are open, or under memory pressure)
        const initGL = () => {
            try {
                field = prog(gl, VS_Q, FS_FIELD)
                ht = prog(gl, VS_Q, FS_HT)
                const buf = gl.createBuffer()
                gl.bindBuffer(gl.ARRAY_BUFFER, buf)
                gl.bufferData(
                    gl.ARRAY_BUFFER,
                    new Float32Array([-1, -1, 3, -1, -1, 3]),
                    gl.STATIC_DRAW
                )
                const vao = gl.createVertexArray()
                gl.bindVertexArray(vao)
                gl.enableVertexAttribArray(0)
                gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
                tex = gl.createTexture()
                gl.bindTexture(gl.TEXTURE_2D, tex)
                gl.texParameteri(
                    gl.TEXTURE_2D,
                    gl.TEXTURE_MIN_FILTER,
                    gl.LINEAR
                )
                gl.texParameteri(
                    gl.TEXTURE_2D,
                    gl.TEXTURE_MAG_FILTER,
                    gl.LINEAR
                )
                gl.texParameteri(
                    gl.TEXTURE_2D,
                    gl.TEXTURE_WRAP_S,
                    gl.CLAMP_TO_EDGE
                )
                gl.texParameteri(
                    gl.TEXTURE_2D,
                    gl.TEXTURE_WRAP_T,
                    gl.CLAMP_TO_EDGE
                )
                fbo = gl.createFramebuffer()
                ttex = gl.createTexture()
                gl.bindTexture(gl.TEXTURE_2D, ttex)
                gl.texParameteri(
                    gl.TEXTURE_2D,
                    gl.TEXTURE_MIN_FILTER,
                    gl.LINEAR
                )
                gl.texParameteri(
                    gl.TEXTURE_2D,
                    gl.TEXTURE_MAG_FILTER,
                    gl.LINEAR
                )
                gl.texParameteri(
                    gl.TEXTURE_2D,
                    gl.TEXTURE_WRAP_S,
                    gl.CLAMP_TO_EDGE
                )
                gl.texParameteri(
                    gl.TEXTURE_2D,
                    gl.TEXTURE_WRAP_T,
                    gl.CLAMP_TO_EDGE
                )
                gl.texImage2D(
                    gl.TEXTURE_2D,
                    0,
                    gl.RGBA,
                    1,
                    1,
                    0,
                    gl.RGBA,
                    gl.UNSIGNED_BYTE,
                    new Uint8Array(4)
                )
            } catch (e) {
                console.warn(e)
                return false
            }
            return true
        }
        if (!initGL()) return
        const S = fieldStore()
        const still = matchMedia("(prefers-reduced-motion: reduce)").matches
        const isPhone = () => innerWidth <= 760
        let vw = 0,
            vh = 0,
            dpr = 1,
            fw = 0,
            fh = 0
        const size = () => {
            vw = innerWidth
            vh = innerHeight
            dpr = Math.min(devicePixelRatio || 1, isPhone() ? 2 : 1.5)
            cv.width = Math.round(vw * dpr)
            cv.height = Math.round(vh * dpr)
            fw = Math.max(64, Math.round(vw / 8))
            fh = Math.max(40, Math.round(vh / 8))
            gl.bindTexture(gl.TEXTURE_2D, tex)
            gl.texImage2D(
                gl.TEXTURE_2D,
                0,
                gl.RGBA8,
                fw,
                fh,
                0,
                gl.RGBA,
                gl.UNSIGNED_BYTE,
                null
            )
            gl.bindFramebuffer(gl.FRAMEBUFFER, fbo)
            gl.framebufferTexture2D(
                gl.FRAMEBUFFER,
                gl.COLOR_ATTACHMENT0,
                gl.TEXTURE_2D,
                tex,
                0
            )
            gl.bindFramebuffer(gl.FRAMEBUFFER, null)
            S.cell = isPhone() ? phoneCell : cell
        }
        size()
        addEventListener("resize", size)

        const def = makeTone(
            toV3(ground, [0.86, 0.855, 0.845]),
            toV3(colour1, [0.5, 0.6, 0.7]),
            toV3(colour2, [0.9, 0.6, 0.4]),
            toV3(colour3, [0.9, 0.7, 0.7]),
            0.42,
            false
        )
        const cur: Tone = JSON.parse(JSON.stringify(def))

        // the Tone parts on the page; each one speaks for the frame it sits in
        type Marker = {
            el: HTMLElement
            area: HTMLElement | null
            fixed: Tone
            follow: boolean
            d: DOMStringMap
        }
        let markers: Marker[] = []
        const areaOf = (el: HTMLElement) => {
            let e: HTMLElement | null = el.parentElement
            while (e && e !== document.body) {
                const cls = String(e.className || "")
                if (
                    !/-container/.test(cls) &&
                    getComputedStyle(e).display !== "contents" &&
                    e.offsetHeight > 4
                )
                    return e
                e = e.parentElement
            }
            return null
        }
        const scan = () => {
            markers = [
                ...document.querySelectorAll<HTMLElement>("[data-ds-tone]"),
            ].map((el) => {
                const d = el.dataset
                const dark = d.dark === "1"
                const fixed = makeTone(
                    toV3(d.g, def.g),
                    toV3(d.c1, def.a),
                    toV3(d.c2, def.b),
                    toV3(d.c3, def.c),
                    parseFloat(d.k || "0.42"),
                    dark
                )
                return {
                    el,
                    area: areaOf(el),
                    fixed,
                    follow: d.follow === "1",
                    d,
                }
            })
        }
        scan()
        let scanT = 0
        const mo = new MutationObserver((recs) => {
            if (
                recs.every(
                    (r) =>
                        r.target === cv ||
                        (r.target as HTMLElement).id === "__ds_none"
                )
            )
                return
            clearTimeout(scanT)
            scanT = window.setTimeout(scan, 200)
        })
        mo.observe(document.body, { childList: true, subtree: true })

        const toneOf = (m: Marker): Tone => {
            if (!m.follow || !S.live) return m.fixed
            const d = m.d
            return makeTone(
                m.fixed.g,
                toV3(S.live.c1, def.a),
                toV3(S.live.c2, def.b),
                toV3(S.live.c3, def.c),
                parseFloat(d.k || "0.42"),
                m.fixed.dark > 0.5
            )
        }
        const target = (): Tone | null => {
            const mid = vh * 0.5,
                band = vh * 0.35
            const acc = {
                g: [0, 0, 0],
                a: [0, 0, 0],
                b: [0, 0, 0],
                c: [0, 0, 0],
                s: [0, 0, 0],
                dark: 0,
            } as any
            let sum = 0
            for (const m of markers) {
                if (!m.el.isConnected) continue
                if (!m.area || !m.area.isConnected) m.area = areaOf(m.el)
                if (!m.area) continue
                const r = m.area.getBoundingClientRect()
                if (!r.height) continue
                const top = r.top,
                    end = r.bottom
                if (mid < top - band || mid >= end + band) continue
                const w =
                    sm(top - band, top + band, mid) *
                    (1 - sm(end - band, end + band, mid))
                if (w <= 0) continue
                const T = toneOf(m)
                for (const k of ["g", "a", "b", "c", "s"])
                    for (let j = 0; j < 3; j++)
                        acc[k][j] += (T as any)[k][j] * w
                acc.dark += T.dark * w
                sum += w
            }
            if (sum < 1e-4) return null
            for (const k of ["g", "a", "b", "c", "s"])
                acc[k] = acc[k].map((v: number) => v / sum)
            acc.dark /= sum
            return acc
        }

        const ptr = {
            x: -9999,
            y: -9999,
            sx: -9999,
            sy: -9999,
            on: 0,
            son: 0,
            last: 0,
        }
        const onMove = (e: PointerEvent) => {
            if (e.pointerType === "touch") return
            ptr.x = e.clientX
            ptr.y = e.clientY
            ptr.on = 1
            ptr.last = performance.now()
        }
        const onLeave = () => (ptr.on = 0)
        addEventListener("pointermove", onMove, { passive: true })
        document.documentElement.addEventListener("pointerleave", onLeave)

        // ---------- cursor trail: a small 2D canvas, one texel per trail cell; faded each frame, stamped along the
        // pointer's path, shifted with the page's scroll, read by the halftone pass as a texture ----------
        const G = Math.max(6, Math.min(24, Number(ringGrid) || 12))
        const decay = Math.max(0.3, Number(trailLength) || 1.4)
        const tSize = Math.max(20, Number(trailSize) || 78)
        const TR = {
            cv: document.createElement("canvas"),
            lx: null as number | null,
            ly: null as number | null,
            lastStamp: -1e9,
            carry: 0,
            lastY: null as number | null,
            on: false,
        }
        const tctx = TR.cv.getContext("2d")
        const trailStep = (now: number, dt: number) => {
            if (!tctx || !trail || still || isPhone()) return false
            const tw = Math.ceil(vw / G) + 1,
                th = Math.ceil(vh / G) + 1
            if (TR.cv.width !== tw || TR.cv.height !== th) {
                TR.cv.width = tw
                TR.cv.height = th
                TR.lx = null
            }
            const y = window.scrollY
            const active = now - TR.lastStamp < decay * 3000
            if (TR.lastY === null) TR.lastY = y
            if (active) {
                // the ink stays on the page: shift it with the scroll, keeping the remainder below a cell
                TR.carry += (y - TR.lastY) / G
                const sh = Math.trunc(TR.carry)
                if (sh) {
                    TR.carry -= sh
                    tctx.globalCompositeOperation = "copy"
                    tctx.drawImage(TR.cv, 0, -sh)
                }
                tctx.globalCompositeOperation = "destination-out"
                tctx.fillStyle =
                    "rgba(0,0,0," +
                    (1 - Math.exp((-dt * 3) / decay)).toFixed(4) +
                    ")"
                tctx.fillRect(0, 0, tw, th)
                tctx.globalCompositeOperation = "source-over"
            }
            TR.lastY = y
            const live = ptr.on && now - ptr.last < 120
            if (live) {
                const x = ptr.x,
                    yy = ptr.y
                if (TR.lx === null || TR.ly === null) {
                    TR.lx = x
                    TR.ly = yy
                }
                const dx = x - TR.lx,
                    dy = yy - TR.ly,
                    dist = Math.hypot(dx, dy)
                if (dist > 0.5) {
                    const speed = dist / Math.max(dt, 1 / 240)
                    const k = Math.min(1, 0.35 + speed / 2400)
                    const n = Math.max(1, Math.ceil(dist / (G * 0.5)))
                    const R =
                        (tSize / G) * (0.75 + 0.35 * Math.min(1, speed / 1800))
                    // per stamp strength scaled by the step against the radius, so a stroke peaks near k at any speed
                    const a0 = Math.min(
                        0.5,
                        ((k * 0.42) / Math.max(1, R)) * (dist / n / (G * 0.5))
                    )
                    tctx.globalCompositeOperation = "lighter"
                    for (let i = 1; i <= n; i++) {
                        const px = (TR.lx + (dx * i) / n) / G,
                            py = (TR.ly + (dy * i) / n) / G
                        const gr = tctx.createRadialGradient(
                            px,
                            py,
                            0,
                            px,
                            py,
                            R
                        )
                        gr.addColorStop(
                            0,
                            "rgba(255,255,255," + a0.toFixed(3) + ")"
                        )
                        gr.addColorStop(
                            0.45,
                            "rgba(255,255,255," + (a0 * 0.42).toFixed(3) + ")"
                        )
                        gr.addColorStop(1, "rgba(255,255,255,0)")
                        tctx.fillStyle = gr
                        tctx.fillRect(px - R, py - R, R * 2, R * 2)
                    }
                    tctx.globalCompositeOperation = "source-over"
                    TR.lastStamp = now
                }
                TR.lx = x
                TR.ly = yy
            } else TR.lx = null
            return active || live
        }

        const acc = toV3(accent, [1, 0.3, 0.07])
        const t0 = performance.now()
        let last = t0,
            raf = 0,
            first = true,
            tt = 0,
            isDark = false,
            lastDraw = -1e9,
            lastSY = -1e9,
            tgLast: ReturnType<typeof target> = null,
            tgY = -1,
            tgW = 0,
            tgH = 0,
            tgAt = -1e9
        let lost = false
        const frame = (now: number) => {
            if (lost) {
                raf = 0
                return
            }
            raf = requestAnimationFrame(frame)
            const dt = Math.min(0.05, (now - last) / 1000)
            last = now
            if (!still) tt += dt * motion
            const time = tt
            let toneMoving = false
            const sy0 = window.scrollY
            if (
                first ||
                sy0 !== tgY ||
                innerWidth !== tgW ||
                innerHeight !== tgH ||
                now - tgAt > 250
            ) {
                tgLast = target()
                tgY = sy0
                tgW = innerWidth
                tgH = innerHeight
                tgAt = now
            }
            const tg = tgLast
            if (tg) {
                const kk = first ? 1 : 1 - Math.exp(-dt * 3.2)
                for (const k of ["g", "a", "b", "c", "s"])
                    (cur as any)[k] = (cur as any)[k].map(
                        (v: number, j: number) => {
                            const d = (tg as any)[k][j] - v
                            if (Math.abs(d) > 0.002) toneMoving = true
                            return v + d * kk
                        }
                    )
                cur.dark += (tg.dark - cur.dark) * kk
            }
            const dk = cur.dark > 0.5
            if (dk !== isDark) {
                isDark = dk
                document.documentElement.classList.toggle("ds-dark", dk)
            }
            const live =
                pointer && !isPhone() && ptr.on && now - ptr.last < 2600
            ptr.son += ((live ? 1 : 0) - ptr.son) * (1 - Math.exp(-dt * 4))
            if (ptr.sx < -5000) {
                ptr.sx = ptr.x
                ptr.sy = ptr.y
            }
            ptr.sx += (ptr.x - ptr.sx) * (1 - Math.exp(-dt * 9))
            ptr.sy += (ptr.y - ptr.sy) * (1 - Math.exp(-dt * 9))
            const ton = trailStep(now, dt)
            // calm: when nothing moves (no scroll, no pointer, no trail, the colours settled) draw 15 times a second;
            // the dots only re-jitter 7 times a second and the drift is slow, so it looks the same and costs a quarter
            const sy = window.scrollY
            const busy =
                first ||
                ton ||
                toneMoving ||
                Math.abs(sy - lastSY) > 0.5 ||
                ptr.son > 0.01 ||
                ((S.road && S.road.on) || 0) > 0.001
            lastSY = sy
            if (!busy && now - lastDraw < 66) return
            lastDraw = now

            gl.bindFramebuffer(gl.FRAMEBUFFER, fbo)
            gl.viewport(0, 0, fw, fh)
            gl.useProgram(field.p)
            const fu = field.u
            gl.uniform2f(fu.u_res, fw, fh)
            gl.uniform1f(fu.u_t, time)
            gl.uniform1f(fu.u_asp, vw / vh)
            gl.uniform3fv(fu.u_g, cur.g)
            gl.uniform3fv(fu.u_a, cur.a)
            gl.uniform3fv(fu.u_b, cur.b)
            gl.uniform3fv(fu.u_c, cur.c)
            gl.uniform3fv(fu.u_s, cur.s)
            gl.uniform2f(fu.u_ptr, ptr.sx / vw, ptr.sy / vh)
            gl.uniform1f(fu.u_pon, ptr.son)
            gl.drawArrays(gl.TRIANGLES, 0, 3)
            gl.bindFramebuffer(gl.FRAMEBUFFER, null)
            gl.viewport(0, 0, cv.width, cv.height)
            gl.useProgram(ht.p)
            const hu = ht.u
            gl.activeTexture(gl.TEXTURE0)
            gl.bindTexture(gl.TEXTURE_2D, tex)
            gl.uniform1i(hu.u_field, 0)
            gl.uniform2f(hu.u_view, vw, vh)
            gl.uniform1f(hu.u_dpr, dpr)
            gl.uniform1f(hu.u_cell, S.cell)
            gl.uniform1f(hu.u_t, time)
            gl.uniform1f(hu.u_dark, dk ? 1 : 0)
            gl.uniform1f(hu.u_str, dk ? 0.55 : 0.42)
            gl.uniform2f(hu.u_ptr, ptr.sx, ptr.sy)
            gl.uniform1f(hu.u_lens, 170 * ptr.son + 0.001)
            const R = S.road || { on: 0 }
            const keys = (R.keys || []).slice(0, 6)
            while (keys.length < 6) keys.push(-99)
            gl.uniform4f(
                hu.u_road,
                still ? 0 : R.on || 0,
                R.off || 0,
                R.key == null ? -9 : R.key,
                isPhone() ? 0.5 : 0.32
            )
            gl.uniform1fv(hu.u_keys, new Float32Array(keys))
            gl.uniform1f(hu.u_total, R.total || 12)
            gl.uniform3fv(hu.u_acc, acc)
            gl.activeTexture(gl.TEXTURE1)
            gl.bindTexture(gl.TEXTURE_2D, ttex)
            if (ton)
                gl.texImage2D(
                    gl.TEXTURE_2D,
                    0,
                    gl.RGBA,
                    gl.RGBA,
                    gl.UNSIGNED_BYTE,
                    TR.cv
                )
            gl.uniform1i(hu.u_trail, 1)
            gl.uniform2f(
                hu.u_tsz,
                Math.max(1, TR.cv.width),
                Math.max(1, TR.cv.height)
            )
            gl.uniform1f(hu.u_tg, G)
            gl.uniform1f(hu.u_ton, ton ? 1 : 0)
            gl.uniform1f(hu.u_tmono, ringColour === "Mono" ? 1 : 0)
            gl.activeTexture(gl.TEXTURE0)
            gl.drawArrays(gl.TRIANGLES, 0, 3)
            if (first) {
                first = false
                cv.style.opacity = "1"
                document.documentElement.classList.add("ds-live")
            }
        }
        const onVis = () => {
            cancelAnimationFrame(raf)
            raf = 0
            if (!document.hidden && !lost) {
                last = performance.now()
                raf = requestAnimationFrame(frame)
            }
        }
        document.addEventListener("visibilitychange", onVis)
        // context lost: hide the canvas (the still drawn under it shows instead of a blank page) and ask for it back;
        // restored: build everything again and fade the live background back in
        const onLost = (e: Event) => {
            e.preventDefault()
            lost = true
            cv.style.opacity = "0"
            cancelAnimationFrame(raf)
            raf = 0
        }
        const onRestored = () => {
            lost = false
            if (!initGL()) return
            size()
            first = true
            last = performance.now()
            if (!raf && !document.hidden) raf = requestAnimationFrame(frame)
        }
        cv.addEventListener("webglcontextlost", onLost)
        cv.addEventListener("webglcontextrestored", onRestored)
        raf = requestAnimationFrame(frame)
        return () => {
            cancelAnimationFrame(raf)
            cv.removeEventListener("webglcontextlost", onLost)
            cv.removeEventListener("webglcontextrestored", onRestored)
            clearTimeout(scanT)
            removeEventListener("resize", size)
            removeEventListener("pointermove", onMove)
            document.documentElement.removeEventListener(
                "pointerleave",
                onLeave
            )
            document.removeEventListener("visibilitychange", onVis)
            document.documentElement.classList.remove("ds-dark")
            document.documentElement.classList.remove("ds-live")
            mo.disconnect()
        }
    }, [
        isStatic,
        awake,
        ground,
        colour1,
        colour2,
        colour3,
        accent,
        cell,
        phoneCell,
        pointer,
        motion,
        trail,
        trailLength,
        trailSize,
        ringGrid,
        ringColour,
    ])

    // the server render and the editor show a soft still of the first tone with a printed dot screen. With Start Dark
    // (a page whose first section is dark) the still is dark with light dots and the nav takes its dark look at once,
    // until the live background takes over.
    const g0 = startDark ? darkGround : ground
    const dots = startDark
        ? `radial-gradient(circle at 50% 50%, rgba(255,255,255,.16) 0 13%, transparent 17%)`
        : `radial-gradient(circle at 50% 50%, rgba(0,0,0,.12) 0 13%, transparent 17%)`
    const darkNav =
        startDark && !isStatic
            ? CSS.split("\n")
                  .filter((l) => l.startsWith("html.ds-dark"))
                  .map((l) => l.replace(/html\.ds-dark/g, "html:not(.ds-live)"))
                  .join("\n")
            : ""
    return (
        <div
            aria-hidden="true"
            style={{
                ...style,
                position: "relative",
                overflow: "hidden",
                pointerEvents: "none",
                backgroundColor: g0,
                backgroundImage: startDark
                    ? `radial-gradient(58% 50% at 22% 30%, rgba(255,255,255,.07), transparent 75%), radial-gradient(50% 44% at 76% 22%, rgba(255,255,255,.05), transparent 75%)`
                    : `radial-gradient(62% 52% at 20% 28%, ${colour1}, transparent 75%), radial-gradient(55% 48% at 78% 20%, ${colour2}, transparent 75%), radial-gradient(70% 46% at 60% 86%, ${colour3}, transparent 75%)`,
            }}
        >
            <style
                dangerouslySetInnerHTML={{
                    __html: CSS + (darkNav ? "\n" + darkNav : ""),
                }}
            />
            <div
                style={{
                    position: "absolute",
                    inset: 0,
                    backgroundColor: g0,
                    opacity: startDark ? 0.82 : 0.55,
                }}
            />
            <div
                style={{
                    position: "absolute",
                    inset: 0,
                    backgroundImage: dots,
                    backgroundSize: `${cell}px ${cell}px`,
                    opacity: 0.6,
                }}
            />
            {!isStatic && (
                <canvas
                    ref={cvRef}
                    style={{
                        position: "absolute",
                        inset: 0,
                        width: "100%",
                        height: "100%",
                        display: "block",
                        opacity: 0,
                        transition: "opacity .5s",
                    }}
                />
            )}
        </div>
    )
}
