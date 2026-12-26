"use client"

// Services Panel: the services as a turntable on one pinned white panel. The section is one screen tall per service;
// while it scrolls, the panel stays on screen. Its left half is a grainy tile in the current service's colours, with
// that service's 3D object (pen nib, box, browser, phone or flag) printed in dots on the page's halftone grid; at each
// new service the object spins and turns into the next one while edge-on, and the tile's colours cross-fade. The right
// half shows the number, name, text, lead time and the sub-services as a ruled list, with one step bar per service
// along the bottom (click one to jump there). The objects are clouds of a few thousand glowing 3D particles: each
// service holds for most of its screen, then the same particles fly apart and settle into the next service's object
// (scroll back to undo). The pointer pushes the dots aside and tilts the cloud; far dots soften like a lens.
// Place it as the only content of its section, width 100%, height Fit.
import { useEffect, useRef, useState } from "react"

type Service = {
    name?: string
    text?: string
    lead?: string
    subs?: string
    icon?: string
    colour1?: string
    colour2?: string
    colour3?: string
}
type Props = {
    services: Service[]
    label: string
    screens: number
    layout: string
    included: string
    font?: React.CSSProperties
    textColor: string
    panelColor: string
    iconColor: string
    style?: React.CSSProperties
}
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const TAU = Math.PI * 2
const SHAPE: Record<string, string> = {
    "Pen nib": "nib",
    Box: "box",
    Browser: "web",
    Phone: "phone",
    Flag: "flag",
    Camera: "camera",
    Play: "play",
    Bulb: "bulb",
    Chat: "chat",
    Chart: "chart",
    Globe: "globe",
    Search: "search",
    Cube: "cube",
    Megaphone: "mega",
    Mic: "mic",
    Swatches: "swatch",
    Stamp: "stamp",
}
const ICONS = Object.keys(SHAPE)
const DEFAULTS: Service[] = [
    {
        name: "Brand identity",
        text: "Names, marks, type and colour, and the rules that keep them together when we're not in the room.",
        lead: "6 to 10 weeks",
        subs: "Naming\nLogo and mark\nType and colour\nBrand guidelines",
        icon: "Swatches",
        colour1: "#3B9FDC",
        colour2: "#F0893B",
        colour3: "#F3A7B4",
    },
    {
        name: "Packaging",
        text: "Boxes, labels and bags that sell from a shelf two metres away and still read close up.",
        lead: "8 to 12 weeks",
        subs: "Structure\nLabels\nRange design\nPrint production",
        icon: "Box",
        colour1: "#2F6FD6",
        colour2: "#F5C84A",
        colour3: "#E2603A",
    },
    {
        name: "Websites",
        text: "Sites built in Framer that the client's own team updates the week after launch.",
        lead: "5 to 8 weeks",
        subs: "Web design\nFramer build\nCMS setup\nLaunch",
        icon: "Browser",
        colour1: "#E9A33D",
        colour2: "#3F7A4C",
        colour3: "#F2E7D0",
    },
    {
        name: "Apps",
        text: "Product design for apps people open every day, from first flows to the screens in the store.",
        lead: "10 to 16 weeks",
        subs: "User flows\nInterface design\nPrototypes\nStore screens",
        icon: "Phone",
        colour1: "#2A2D33",
        colour2: "#F05A2A",
        colour3: "#C9D3DA",
    },
    {
        name: "Campaigns",
        text: "Launches, posters and films with one idea that still works on a bus shelter.",
        lead: "4 to 8 weeks",
        subs: "Concept\nPosters\nFilm\nSocial",
        icon: "Megaphone",
        colour1: "#2FA76C",
        colour2: "#F06BA3",
        colour3: "#F3D24A",
    },
]
const subsOf = (s?: Service) =>
    String((s && s.subs) || "")
        .split(String.fromCharCode(0x2028))
        .join(String.fromCharCode(10))
        .split(/\r?\n/)
        .map((x) => x.trim())
        .filter(Boolean)
const meshCss = (s?: Service) => {
    const a = (s && s.colour1) || "#3B9FDC",
        b = (s && s.colour2) || "#F0893B",
        c = (s && s.colour3) || "#F3A7B4"
    // the colour layer is 170% of the tile (35% past each edge) so it can turn and drift with the scroll; positions and
    // sizes are given in tile percent and mapped onto the bigger layer
    const P = (p: number) => ((p + 35) / 1.7).toFixed(1) + "%"
    const R = (r: number) => (r / 1.7).toFixed(1) + "%"
    return `radial-gradient(${R(70)} ${R(90)} at ${P(15)} ${P(15)}, ${a}, transparent 70%), radial-gradient(${R(60)} ${R(80)} at ${P(90)} ${P(30)}, ${b}, transparent 70%), radial-gradient(${R(80)} ${R(80)} at ${P(50)} ${P(110)}, ${c}, transparent 70%), #2a2a2c`
}

// ---------- 3D objects: flat-shaded triangles with a tone per part (w = flag cloth wave weight) ----------
type Mesh = { p: number[]; n: number[]; t: number[]; w: number[] }
// true once the element has come within a screen of the view (and stays true); work that only matters
// on screen waits for it, so it doesn't run while the page loads
function useNear(ref: { current: HTMLElement | null }, margin = "100% 0px") {
    const [near, setNear] = useState(false)
    useEffect(() => {
        if (near) return
        const el = ref.current
        if (!el) return
        if (typeof IntersectionObserver === "undefined") {
            setNear(true)
            return
        }
        const io = new IntersectionObserver(
            (es) => {
                // a copy hidden on another breakpoint has no size and counts as 'intersecting' at the top: ignore it
                if (
                    es.some(
                        (e) =>
                            e.isIntersecting &&
                            e.boundingClientRect.height > 0 &&
                            e.boundingClientRect.width > 0
                    )
                ) {
                    setNear(true)
                    io.disconnect()
                }
            },
            { rootMargin: margin }
        )
        io.observe(el)
        return () => io.disconnect()
    }, [near])
    return near
}

function buildShapes(): Record<string, Mesh> {
    const M = (): Mesh => ({ p: [], n: [], t: [], w: [] })
    const tri = (
        m: Mesh,
        a: number[],
        b: number[],
        c: number[],
        tone: number,
        wv = [0, 0, 0]
    ) => {
        const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]],
            v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]]
        let n = [
            u[1] * v[2] - u[2] * v[1],
            u[2] * v[0] - u[0] * v[2],
            u[0] * v[1] - u[1] * v[0],
        ]
        const l = Math.hypot(n[0], n[1], n[2]) || 1
        n = n.map((x) => x / l)
        const pts: [number[], number][] = [
            [a, wv[0]],
            [b, wv[1]],
            [c, wv[2]],
        ]
        for (const [q, w] of pts) {
            m.p.push(q[0], q[1], q[2])
            m.n.push(n[0], n[1], n[2])
            m.t.push(tone)
            m.w.push(w)
        }
    }
    const quad = (
        m: Mesh,
        a: number[],
        b: number[],
        c: number[],
        d: number[],
        tone: number,
        wv?: number[]
    ) => {
        tri(m, a, b, c, tone, wv && [wv[0], wv[1], wv[2]])
        tri(m, a, c, d, tone, wv && [wv[0], wv[2], wv[3]])
    }
    const triangulate = (pts: number[][]) => {
        const idx = pts.map((_, i) => i),
            out: number[][] = []
        const area = (a: number[], b: number[], c: number[]) =>
            (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
        const inside = (p: number[], a: number[], b: number[], c: number[]) =>
            area(a, b, p) >= 0 && area(b, c, p) >= 0 && area(c, a, p) >= 0
        let guard = 0
        while (idx.length > 3 && guard++ < 5000) {
            let cut = false
            for (let i = 0; i < idx.length; i++) {
                const i0 = idx[(i + idx.length - 1) % idx.length],
                    i1 = idx[i],
                    i2 = idx[(i + 1) % idx.length]
                const a = pts[i0],
                    b = pts[i1],
                    c = pts[i2]
                if (area(a, b, c) <= 1e-9) continue
                let ok = true
                for (const j of idx)
                    if (
                        j !== i0 &&
                        j !== i1 &&
                        j !== i2 &&
                        inside(pts[j], a, b, c)
                    ) {
                        ok = false
                        break
                    }
                if (!ok) continue
                out.push([i0, i1, i2])
                idx.splice(i, 1)
                cut = true
                break
            }
            if (!cut) break
        }
        if (idx.length === 3) out.push([idx[0], idx[1], idx[2]])
        return out
    }
    const extrude = (
        m: Mesh,
        pts: number[][],
        z0: number,
        z1: number,
        tone: number
    ) => {
        for (const [a, b, c] of triangulate(pts)) {
            tri(
                m,
                [pts[a][0], pts[a][1], z1],
                [pts[b][0], pts[b][1], z1],
                [pts[c][0], pts[c][1], z1],
                tone
            )
            tri(
                m,
                [pts[c][0], pts[c][1], z0],
                [pts[b][0], pts[b][1], z0],
                [pts[a][0], pts[a][1], z0],
                tone * 0.9
            )
        }
        for (let i = 0; i < pts.length; i++) {
            const a = pts[i],
                b = pts[(i + 1) % pts.length]
            quad(
                m,
                [a[0], a[1], z0],
                [b[0], b[1], z0],
                [b[0], b[1], z1],
                [a[0], a[1], z1],
                tone * 0.85
            )
        }
    }
    const rrect = (w: number, h: number, r: number, seg = 5) => {
        const out: number[][] = []
        const cs = [
            [w / 2 - r, h / 2 - r, 0],
            [-w / 2 + r, h / 2 - r, 1],
            [-w / 2 + r, -h / 2 + r, 2],
            [w / 2 - r, -h / 2 + r, 3],
        ]
        for (const [cx, cy, k] of cs)
            for (let i = 0; i <= seg; i++) {
                const a = ((k + i / seg) * Math.PI) / 2
                out.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r])
            }
        return out
    }
    const circle = (r: number, seg = 16, cx = 0, cy = 0) => {
        const o: number[][] = []
        for (let i = 0; i < seg; i++) {
            const a = (i / seg) * TAU
            o.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r])
        }
        return o
    }
    const box = (
        m: Mesh,
        x0: number,
        y0: number,
        z0: number,
        x1: number,
        y1: number,
        z1: number,
        tone: number
    ) =>
        extrude(
            m,
            [
                [x0, y0],
                [x1, y0],
                [x1, y1],
                [x0, y1],
            ],
            z0,
            z1,
            tone
        )
    const cylY = (
        m: Mesh,
        r: number,
        y0: number,
        y1: number,
        tone: number,
        seg = 12,
        cx = 0,
        cz = 0
    ) => {
        for (let i = 0; i < seg; i++) {
            const a = (i / seg) * TAU,
                b = ((i + 1) / seg) * TAU
            const A = [cx + Math.cos(a) * r, cz + Math.sin(a) * r],
                Bp = [cx + Math.cos(b) * r, cz + Math.sin(b) * r]
            quad(
                m,
                [A[0], y0, A[1]],
                [A[0], y1, A[1]],
                [Bp[0], y1, Bp[1]],
                [Bp[0], y0, Bp[1]],
                tone
            )
            tri(m, [cx, y1, cz], [Bp[0], y1, Bp[1]], [A[0], y1, A[1]], tone)
        }
    }
    const nib = M()
    extrude(
        nib,
        [
            [0, -1.05],
            [0.2, -0.62],
            [0.5, -0.05],
            [0.54, 0.35],
            [0.44, 0.72],
            [0.22, 0.95],
            [-0.22, 0.95],
            [-0.44, 0.72],
            [-0.54, 0.35],
            [-0.5, -0.05],
            [-0.2, -0.62],
        ],
        -0.09,
        0.09,
        0.95
    )
    extrude(nib, circle(0.13, 18, 0, 0.18), 0.09, 0.15, 0.25)
    box(nib, -0.022, -0.98, 0.09, 0.022, 0.06, 0.12, 0.2)
    extrude(
        nib,
        rrect(0.92, 0.2, 0.08).map(([x, y]) => [x, y + 0.84]),
        -0.13,
        0.13,
        0.55
    )
    for (let i = 0; i < nib.p.length; i += 3) {
        const y = nib.p[i + 1]
        nib.p[i + 2] += 0.12 * (1 - (y + 1) * 0.5) ** 2
    }
    const bx = M()
    box(bx, -0.62, -0.5, -0.5, 0.62, 0.36, 0.5, 0.9)
    box(bx, -0.66, 0.3, -0.54, 0.66, 0.52, 0.54, 0.75)
    box(bx, -0.1, 0.3, 0.54, 0.1, 0.52, 0.56, 0.3)
    box(bx, -0.1, -0.5, 0.5, 0.1, 0.3, 0.52, 0.3)
    // website: a browser window (bar with three dots and an address pill), a hero block and three raised cards,
    // and a cursor arrow floating in front of the middle card
    // a line drawn as a thin tube through 2D points at depth z (closed: back to the first point), like a line icon
    const tube = (
        m: Mesh,
        pts: number[][],
        z: number,
        r: number,
        tone: number,
        closed = true,
        seg = 6
    ) => {
        const n = closed ? pts.length : pts.length - 1
        for (let k = 0; k < n; k++) {
            const a = pts[k],
                b = pts[(k + 1) % pts.length]
            const dx = b[0] - a[0],
                dy = b[1] - a[1],
                L = Math.hypot(dx, dy) || 1
            const ux = -dy / L,
                uy = dx / L
            const R = (q: number[], i: number) => {
                const t = (i / seg) * TAU,
                    c = Math.cos(t) * r,
                    s = Math.sin(t) * r
                return [q[0] + ux * c, q[1] + uy * c, z + s]
            }
            for (let i = 0; i < seg; i++)
                quad(m, R(a, i), R(b, i), R(b, i + 1), R(a, i + 1), tone)
        }
    }
    const at = (pts: number[][], x: number, y: number) =>
        pts.map(([px, py]) => [px + x, py + y])
    const web = M()
    for (const z of [-0.05, 0.05])
        tube(web, rrect(1.72, 1.2, 0.14, 6), z, 0.022, 0.3)
    tube(
        web,
        [
            [-0.86, 0.34],
            [0.86, 0.34],
        ],
        0.05,
        0.018,
        0.3,
        false
    )
    for (const x of [-0.7, -0.6, -0.5])
        extrude(web, circle(0.04, 12, x, 0.47), 0.03, 0.09, 0.05)
    tube(web, at(rrect(0.7, 0.1, 0.05, 4), 0.12, 0.47), 0.05, 0.014, 0.35)
    tube(web, at(rrect(1.44, 0.26, 0.05, 4), 0, 0.12), 0.07, 0.016, 0.3)
    for (const x of [-0.49, 0, 0.49])
        tube(web, at(rrect(0.42, 0.36, 0.05, 4), x, -0.27), 0.09, 0.016, 0.3)
    const arrow = [
        [0, 0],
        [0, -0.42],
        [0.1, -0.32],
        [0.17, -0.47],
        [0.23, -0.44],
        [0.16, -0.29],
        [0.3, -0.29],
    ].map(([x, y]) => [x + 0.08, y - 0.02])
    extrude(web, arrow, 0.2, 0.28, 0.05)
    tube(web, arrow, 0.2, 0.014, 0.1)
    // phone, as a line icon: body outline front and back, the screen edge, the camera pill, a grid of small app
    // squares, a dock and the side buttons
    const phone = M()
    for (const z of [-0.07, 0.07])
        tube(phone, rrect(0.8, 1.56, 0.17, 6), z, 0.022, 0.3)
    tube(phone, rrect(0.66, 1.42, 0.1, 5), 0.08, 0.012, 0.45)
    extrude(phone, at(rrect(0.2, 0.06, 0.03), 0, 0.62), 0.07, 0.11, 0.05)
    for (const y of [0.38, 0.17, -0.04, -0.25])
        for (const x of [-0.19, 0, 0.19])
            extrude(phone, at(rrect(0.12, 0.12, 0.035), x, y), 0.07, 0.11, 0.1)
    tube(phone, at(rrect(0.54, 0.17, 0.07, 4), 0, -0.53), 0.08, 0.014, 0.3)
    for (const x of [-0.16, 0, 0.16])
        extrude(phone, at(rrect(0.1, 0.1, 0.03), x, -0.53), 0.07, 0.11, 0.1)
    box(phone, 0.4, 0.18, -0.03, 0.43, 0.42, 0.03, 0.2)
    box(phone, -0.43, 0.3, -0.03, -0.4, 0.42, 0.03, 0.2)
    box(phone, -0.43, 0.12, -0.03, -0.4, 0.24, 0.03, 0.2)
    const flag = M()
    cylY(flag, 0.045, -1.05, 1.0, 0.6, 12, -0.6, 0)
    cylY(flag, 0.08, 1.0, 1.08, 0.4, 12, -0.6, 0)
    const X = 14,
        Y = 6,
        x0 = -0.56,
        x1 = 0.78,
        y0 = 0.1,
        y1 = 0.95
    const P = (i: number, j: number) => [
        x0 + (x1 - x0) * (i / X),
        y0 + (y1 - y0) * (j / Y),
        0,
    ]
    for (let i = 0; i < X; i++)
        for (let j = 0; j < Y; j++) {
            const a = P(i, j),
                b = P(i + 1, j),
                c = P(i + 1, j + 1),
                d = P(i, j + 1)
            const wv = [i / X, (i + 1) / X, (i + 1) / X, i / X]
            quad(flag, a, b, c, d, 0.9, wv)
            quad(flag, d, c, b, a, 0.75, wv)
        }
    // ---- more objects: spheres, rings and turned parts ----
    // move everything added since `from`: rotate about an axis, then shift (normals turn with it)
    const xf = (
        m: Mesh,
        from: number,
        axis: "x" | "y" | "z",
        ang: number,
        tx = 0,
        ty = 0,
        tz = 0
    ) => {
        const c = Math.cos(ang),
            s = Math.sin(ang)
        const R = (x: number, y: number, z: number) =>
            axis === "x"
                ? [x, c * y - s * z, s * y + c * z]
                : axis === "y"
                  ? [c * x + s * z, y, -s * x + c * z]
                  : [c * x - s * y, s * x + c * y, z]
        for (let i = from; i < m.p.length; i += 3) {
            const p = R(m.p[i], m.p[i + 1], m.p[i + 2]),
                n = R(m.n[i], m.n[i + 1], m.n[i + 2])
            m.p[i] = p[0] + tx
            m.p[i + 1] = p[1] + ty
            m.p[i + 2] = p[2] + tz
            m.n[i] = n[0]
            m.n[i + 1] = n[1]
            m.n[i + 2] = n[2]
        }
    }
    const sphere = (
        m: Mesh,
        r: number,
        cx: number,
        cy: number,
        cz: number,
        tone: number,
        la = 14,
        lo = 22,
        sy = 1
    ) => {
        const P = (i: number, j: number) => {
            const th = (i / la) * Math.PI,
                ph = (j / lo) * TAU
            return [
                cx + r * Math.sin(th) * Math.cos(ph),
                cy + r * sy * Math.cos(th),
                cz + r * Math.sin(th) * Math.sin(ph),
            ]
        }
        for (let i = 0; i < la; i++)
            for (let j = 0; j < lo; j++)
                quad(
                    m,
                    P(i, j),
                    P(i + 1, j),
                    P(i + 1, j + 1),
                    P(i, j + 1),
                    tone
                )
    }
    // a ring round the z axis (in the x-y plane)
    const torus = (
        m: Mesh,
        R0: number,
        r: number,
        tone: number,
        seg = 40,
        tube = 8
    ) => {
        const P = (i: number, j: number) => {
            const a = (i / seg) * TAU,
                b = (j / tube) * TAU
            const rr = R0 + r * Math.cos(b)
            return [rr * Math.cos(a), rr * Math.sin(a), r * Math.sin(b)]
        }
        for (let i = 0; i < seg; i++)
            for (let j = 0; j < tube; j++)
                quad(
                    m,
                    P(i, j),
                    P(i + 1, j),
                    P(i + 1, j + 1),
                    P(i, j + 1),
                    tone
                )
    }
    // a cylinder along z from z0 to z1, capped
    const cylZ = (
        m: Mesh,
        r: number,
        z0: number,
        z1: number,
        tone: number,
        cx = 0,
        cy = 0,
        seg = 24
    ) => extrude(m, circle(r, seg, cx, cy), z0, z1, tone)

    const camera = M()
    extrude(camera, rrect(1.5, 0.95, 0.16), -0.28, 0.28, 0.8)
    box(camera, -0.62, 0.47, -0.16, -0.2, 0.62, 0.16, 0.6)
    cylZ(camera, 0.36, 0.28, 0.5, 0.35, 0.08, -0.04)
    cylZ(camera, 0.27, 0.5, 0.58, 0.15, 0.08, -0.04)
    box(camera, 0.38, 0.47, -0.1, 0.6, 0.56, 0.1, 0.5)
    box(camera, 0.42, 0.24, 0.28, 0.6, 0.36, 0.32, 0.95)

    const play = M()
    extrude(play, rrect(1.6, 1.05, 0.22), -0.08, 0.08, 0.85)
    extrude(
        play,
        [
            [-0.18, -0.3],
            [0.36, 0],
            [-0.18, 0.3],
        ],
        0.08,
        0.2,
        0.2
    )
    box(play, -0.62, -0.42, 0.08, 0.62, -0.38, 0.11, 0.4)
    box(play, -0.62, -0.42, 0.08, -0.1, -0.38, 0.12, 0.95)

    const bulb = M()
    sphere(bulb, 0.55, 0, 0.3, 0, 0.92)
    let st0 = bulb.p.length
    torus(bulb, 0.24, 0.05, 0.4, 24, 6)
    xf(bulb, st0, "x", Math.PI / 2, 0, -0.36, 0)
    st0 = bulb.p.length
    torus(bulb, 0.22, 0.05, 0.4, 24, 6)
    xf(bulb, st0, "x", Math.PI / 2, 0, -0.5, 0)
    st0 = bulb.p.length
    torus(bulb, 0.2, 0.05, 0.4, 24, 6)
    xf(bulb, st0, "x", Math.PI / 2, 0, -0.64, 0)
    cylY(bulb, 0.1, -0.86, -0.7, 0.2, 14)
    cylY(bulb, 0.02, 0.05, 0.42, 0.25, 6, -0.08, 0)
    cylY(bulb, 0.02, 0.05, 0.42, 0.25, 6, 0.08, 0)

    const chat = M()
    extrude(
        chat,
        rrect(1.5, 0.95, 0.3).map(([x, y]) => [x, y + 0.12]),
        -0.1,
        0.1,
        0.85
    )
    extrude(
        chat,
        [
            [-0.5, -0.32],
            [-0.18, -0.32],
            [-0.62, -0.72],
        ],
        -0.1,
        0.1,
        0.85
    )
    for (const x of [-0.36, 0, 0.36])
        extrude(chat, circle(0.1, 14, x, 0.12), 0.1, 0.18, 0.2)

    const chart = M()
    box(chart, -0.82, -0.62, -0.3, 0.82, -0.5, 0.3, 0.6)
    const bars = [0.35, 0.6, 0.45, 0.95]
    bars.forEach((hh, i) =>
        box(
            chart,
            -0.68 + i * 0.36,
            -0.5,
            -0.12,
            -0.42 + i * 0.36,
            -0.5 + hh * 1.2,
            0.12,
            0.7 + i * 0.07
        )
    )
    st0 = chart.p.length
    cylY(chart, 0.035, 0, 1.25, 0.95, 8)
    xf(chart, st0, "z", -1.1, -0.62, -0.1, 0.2)

    const globe = M()
    sphere(globe, 0.78, 0, 0, 0, 0.55, 12, 20)
    st0 = globe.p.length
    torus(globe, 0.8, 0.03, 0.95, 48, 6)
    xf(globe, st0, "x", Math.PI / 2)
    st0 = globe.p.length
    torus(globe, 0.8, 0.03, 0.95, 48, 6)
    st0 = globe.p.length
    torus(globe, 0.8, 0.03, 0.95, 48, 6)
    xf(globe, st0, "y", Math.PI / 2)
    for (const yy of [-0.42, 0.42]) {
        st0 = globe.p.length
        torus(globe, Math.sqrt(0.8 * 0.8 - yy * yy), 0.025, 0.85, 40, 6)
        xf(globe, st0, "x", Math.PI / 2, 0, yy, 0)
    }

    const search = M()
    torus(search, 0.48, 0.1, 0.9, 40, 10)
    xf(search, 0, "z", 0, -0.18, 0.2, 0)
    cylZ(search, 0.4, -0.02, 0.02, 0.35, -0.18, 0.2)
    st0 = search.p.length
    cylY(search, 0.1, -0.62, 0, 0.7, 12)
    xf(search, st0, "z", 0.75, 0.2, -0.16, 0)

    const cube = M()
    box(cube, -0.55, -0.55, -0.55, 0.55, 0.55, 0.55, 0.7)
    for (const a of [-0.55, 0.55])
        for (const b2 of [-0.55, 0.55]) {
            box(cube, -0.58, a - 0.03, b2 - 0.03, 0.58, a + 0.03, b2 + 0.03, 1)
            box(cube, a - 0.03, -0.58, b2 - 0.03, a + 0.03, 0.58, b2 + 0.03, 1)
            box(cube, a - 0.03, b2 - 0.03, -0.58, a + 0.03, b2 + 0.03, 0.58, 1)
        }
    xf(cube, 0, "x", 0.5)
    xf(cube, 0, "z", 0.4)

    // a turned part: a profile of [radius, y] points spun round the y axis
    const lathe = (m: Mesh, prof: number[][], tone: number, seg = 24) => {
        const P = (q: number[], i: number) => {
            const a = (i / seg) * TAU
            return [q[0] * Math.cos(a), q[1], q[0] * Math.sin(a)]
        }
        for (let i = 0; i < seg; i++)
            for (let k = 0; k < prof.length - 1; k++)
                quad(
                    m,
                    P(prof[k], i),
                    P(prof[k + 1], i),
                    P(prof[k + 1], i + 1),
                    P(prof[k], i + 1),
                    tone
                )
    }

    // handheld mic: a grille ball with rings, a collar, a tapered handle with a switch, held at a slant
    const mic = M()
    sphere(mic, 0.36, 0, 0.6, 0, 0.55, 14, 24)
    for (const yy of [0.4, 0.5, 0.6, 0.7, 0.8]) {
        st0 = mic.p.length
        torus(
            mic,
            Math.sqrt(
                Math.max(0.0001, 0.372 * 0.372 - (yy - 0.6) * (yy - 0.6))
            ),
            0.016,
            0.2,
            36,
            5
        )
        xf(mic, st0, "x", Math.PI / 2, 0, yy, 0)
    }
    st0 = mic.p.length
    torus(mic, 0.27, 0.05, 0.35, 30, 8)
    xf(mic, st0, "x", Math.PI / 2, 0, 0.28, 0)
    lathe(
        mic,
        [
            [0.26, 0.3],
            [0.23, 0.18],
            [0.19, -0.3],
            [0.14, -0.95],
            [0.1, -1.0],
            [0, -1.0],
        ],
        0.85
    )
    box(mic, -0.05, -0.22, 0.165, 0.05, 0.0, 0.225, 0.15)
    xf(mic, 0, "z", -0.32)
    xf(mic, 0, "x", 0.12)

    // swatch book: five cards fanned from one pin, each with a colour block (denser dots) between pale ends
    const swatch = M()
    ;[-0.76, -0.38, 0, 0.38, 0.76].forEach((a, i) => {
        const s0 = swatch.p.length,
            z = (i - 2) * 0.06,
            hw = 0.15
        // pale card, a raised colour block near the top, and fine edges so each card reads on its own
        box(swatch, -hw, -0.12, z - 0.012, hw, 1.34, z + 0.012, 0.95)
        box(
            swatch,
            -hw + 0.03,
            0.62,
            z + 0.012,
            hw - 0.03,
            1.2,
            z + 0.04,
            [0.15, 0.35, 0.2, 0.4, 0.25][i]
        )
        box(swatch, -hw, -0.12, z - 0.02, -hw + 0.022, 1.34, z + 0.02, 0.1)
        box(swatch, hw - 0.022, -0.12, z - 0.02, hw, 1.34, z + 0.02, 0.1)
        box(swatch, -hw, 1.31, z - 0.02, hw, 1.34, z + 0.02, 0.1)
        xf(swatch, s0, "z", a)
    })
    cylZ(swatch, 0.07, -0.16, 0.16, 0.15, 0, 0, 16)
    xf(swatch, 0, "y", 0, 0, -0.72, 0)

    // rubber stamp: a round knob, a turned neck, a block and its rubber pad
    const stamp = M()
    sphere(stamp, 0.27, 0, 0.72, 0, 0.8, 12, 20)
    lathe(
        stamp,
        [
            [0.12, 0.5],
            [0.1, 0.3],
            [0.16, 0.12],
            [0.3, 0.02],
        ],
        0.6
    )
    box(stamp, -0.6, -0.3, -0.42, 0.6, 0.02, 0.42, 0.85)
    box(stamp, -0.56, -0.42, -0.38, 0.56, -0.3, 0.38, 0.25)
    xf(stamp, 0, "x", 0.32)

    // part of a ring round the z axis, from angle a0 to a1
    const arc = (
        m: Mesh,
        R0: number,
        r: number,
        a0: number,
        a1: number,
        tone: number,
        seg = 20,
        tube = 8
    ) => {
        const P = (i: number, j: number) => {
            const a = a0 + (a1 - a0) * (i / seg),
                b = (j / tube) * TAU
            const rr = R0 + r * Math.cos(b)
            return [rr * Math.cos(a), rr * Math.sin(a), r * Math.sin(b)]
        }
        for (let i = 0; i < seg; i++)
            for (let j = 0; j < tube; j++)
                quad(
                    m,
                    P(i, j),
                    P(i + 1, j),
                    P(i + 1, j + 1),
                    P(i, j + 1),
                    tone
                )
    }

    // megaphone: a flared horn with a rim and a flat mouth, the body with two slots, a loop at the back, a grip
    // below, and three short sound lines in front
    const mega = M()
    st0 = mega.p.length
    const horn: number[][] = []
    for (let k = 0; k <= 10; k++) {
        const t = k / 10
        horn.push([0.19 + 0.43 * Math.pow(t, 1.7), -0.12 + 0.86 * t])
    }
    lathe(mega, horn, 0.8, 28)
    cylY(mega, 0.6, 0.72, 0.76, 0.45, 28)
    st0 = mega.p.length
    torus(mega, 0.62, 0.05, 0.3, 40, 8)
    xf(mega, st0, "x", Math.PI / 2, 0, 0.75, 0)
    xf(mega, 0, "z", -Math.PI / 2)
    box(mega, -0.62, -0.25, -0.25, -0.1, 0.25, 0.25, 0.85)
    for (const x of [-0.47, -0.32]) {
        box(mega, x - 0.025, -0.13, 0.25, x + 0.025, 0.13, 0.28, 0.12)
        box(mega, x - 0.025, -0.13, -0.28, x + 0.025, 0.13, -0.25, 0.12)
    }
    st0 = mega.p.length
    arc(mega, 0.17, 0.045, Math.PI / 2, (Math.PI * 3) / 2, 0.4, 18, 8)
    xf(mega, st0, "z", 0, -0.62, 0, 0)
    st0 = mega.p.length
    box(mega, -0.09, -0.55, -0.09, 0.09, 0, 0.09, 0.6)
    xf(mega, st0, "z", 0.32, -0.3, -0.22, 0)
    for (const [yy, ang] of [
        [0.36, -0.5],
        [0, 0],
        [-0.36, 0.5],
    ]) {
        st0 = mega.p.length
        cylY(mega, 0.05, -0.14, 0.14, 0.05, 12)
        xf(mega, st0, "z", Math.PI / 2 + ang, 0.98, yy, 0)
    }
    xf(mega, 0, "z", 0, -0.18, 0.05, 0)

    return {
        nib,
        box: bx,
        web,
        phone,
        flag,
        camera,
        play,
        bulb,
        chat,
        chart,
        globe,
        search,
        cube,
        mic,
        swatch,
        stamp,
        mega,
    }
}

// how the dots travel between objects: the change starts early in each service's scroll (hold) and the shown
// position trails the scroll softly (k), so the dots drift apart and settle over about two seconds; sc is how
// far they scatter on the way, stg how far the top-to-bottom wave spreads them in time
const MK = { k: 1.3, hold: 0.15, sc: 1.4, stg: 0.34 }

// particles: each point carries its place on the current object (0) and the next (1); the morph glides between them
const VS = `#version 300 es
in vec3 a_p0; in vec3 a_p1; in vec3 a_n0; in vec3 a_n1; in float a_t0; in float a_t1; in float a_w0; in float a_w1; in vec3 a_r;
uniform float u_m, u_s, u_asp, u_time, u_dpr, u_size, u_wave, u_sc, u_stg, u_hov;
uniform mat3 u_rot; uniform vec3 u_tr[16]; uniform vec4 u_rip;
out float v_a; out float v_b;
vec3 wave(vec3 q, float w){ float ph = q.x * 4.2 - u_time * 3.4; q.z += sin(ph) * .13 * w * u_wave; return q; }
void main(){
  // a wave from top to bottom (with a little randomness), each dot on a smootherstep curve
  float del = clamp((1.1 - a_p0.y) / 2.2, 0., 1.) * u_stg + a_r.x * .12;
  float st = clamp((u_m - del) / (.88 - u_stg), 0., 1.);
  st = st * st * st * (st * (st * 6. - 15.) + 10.);
  vec3 p = mix(wave(a_p0, a_w0), wave(a_p1, a_w1), st);
  // on the way: a gentle swirl round the vertical axis and a soft outward breath
  float arc = sin(st * 3.14159);
  float ang = arc * (.9 + a_r.y * .5);
  float ca = cos(ang), sa = sin(ang);
  p.xz = vec2(ca * p.x - sa * p.z, sa * p.x + ca * p.z);
  p += normalize(p + 1e-4) * arc * .14 * u_sc + (a_r - .5) * arc * .16 * u_sc;
  p += (a_r.zxy - .5) * .02 * sin(u_time * 1.3 + a_r.y * 40.);
  // hover: the object loosens. Most dots drift a short way off the surface in random directions, so the shape
  // still reads clearly; about one in seven floats further out as sparks round it (the far and near ones
  // fall out of focus). They all fly back into the shape when the pointer leaves
  float hs = clamp(u_hov * 1.4 - a_r.y * .4, 0., 1.);
  hs = hs * hs * (3. - 2. * hs);
  vec3 dir = normalize(a_r - .5 + vec3(1e-3, 2e-3, 3e-3));
  vec3 drift = vec3(sin(u_time * .31 + a_r.x * 21.), cos(u_time * .27 + a_r.y * 17.), sin(u_time * .23 + a_r.z * 23.)) * .035;
  float sa2 = hs * (a_r.x - .5) * .3;
  float cs = cos(sa2), sn = sin(sa2);
  p.xz = vec2(cs * p.x - sn * p.z, sn * p.x + cs * p.z);
  float far = step(.85, a_r.z);
  p += (dir * mix(.012 + a_r.z * .045, .16 + (a_r.z - .85) * 2., far) + drift * .5) * hs;
  vec3 n = normalize(mix(a_n0, a_n1, st) + 1e-4);
  float tone = mix(a_t0, a_t1, st);
  vec3 v = u_rot * (p * u_s); vec3 nn = normalize(u_rot * n);
  float zc = 4.2 - v.z;
  vec2 ndc = vec2(v.x * 3.2 / u_asp, v.y * 3.2) / zc;
  // the pointer's wake: recent pointer places part the dots softly and let them close again; near dots brighten
  vec2 disp = vec2(0.); float glow = 0.;
  for (int k = 0; k < 16; k++) {
    vec3 tp = u_tr[k];
    if (tp.z <= .001) continue;
    vec2 d = (ndc - tp.xy) * vec2(u_asp, 1.);
    float dl = length(d);
    float f = exp(-dl * dl / .02) * tp.z;
    disp += d / max(dl, 1e-4) * f * .085;
    glow = max(glow, exp(-dl * dl / .03) * tp.z);
  }
  // overlapping wake points never push further than one: no bump where they meet
  float dm = length(disp);
  disp *= .085 / max(.085, dm);
  // while scattered the wake rests
  disp *= 1. - hs;
  glow *= 1. - hs;
  // a click or tap sends a ring of motion out through the dots
  if (u_rip.w > .5) {
    vec2 d = (ndc - u_rip.xy) * vec2(u_asp, 1.);
    float dl = length(d);
    float band = exp(-pow((dl - u_rip.z * 1.1) / .09, 2.)) * exp(-u_rip.z * 1.5);
    disp += d / max(dl, 1e-4) * band * .12;
    glow = max(glow, band * 1.2);
  }
  ndc += disp / vec2(u_asp, 1.);
  gl_Position = vec4(ndc, 0., 1.);
  float lit = .3 + .7 * abs(dot(nn, normalize(vec3(-.5, .6, .7)))) + pow(1. - abs(nn.z), 2.) * .6;
  float blur = clamp(abs(v.z - .15) * 1.3, 0., 1.);
  gl_PointSize = u_size * u_dpr * (1. + blur * 2.4 + glow * .7) * (4.2 / zc);
  v_a = clamp((.5 + .7 * lit * (.5 + .5 * tone)) * (1. - blur * .55) + glow * .45, 0., 1.);
  v_a *= mix(1., .6 + .4 * sin(u_time * 2.3 + a_r.x * 31.), hs);
  v_b = blur;
}`
const FS = `#version 300 es
precision highp float;
uniform vec3 u_ink; in float v_a; in float v_b; out vec4 o;
void main(){
  float r = length(gl_PointCoord - .5) * 2.;
  float a = (1. - smoothstep(mix(.45, 0., v_b), 1., r)) * v_a;
  o = vec4(u_ink * a, a);
}`
// a few thousand points spread over an object's surface by area (same seed every time, so it looks the same)
function sampleMesh(m: Mesh, N: number, rnd: () => number) {
    const T = m.p.length / 9
    const area = new Float32Array(T)
    let tot = 0
    for (let t = 0; t < T; t++) {
        const b = t * 9
        const ax = m.p[b + 3] - m.p[b],
            ay = m.p[b + 4] - m.p[b + 1],
            az = m.p[b + 5] - m.p[b + 2]
        const bx = m.p[b + 6] - m.p[b],
            by = m.p[b + 7] - m.p[b + 1],
            bz = m.p[b + 8] - m.p[b + 2]
        // small detail parts (low tone: a lens, a slit, a play mark) get more dots per area, so they read
        tot +=
            (Math.hypot(
                ay * bz - az * by,
                az * bx - ax * bz,
                ax * by - ay * bx
            ) /
                2) *
            (1 + 2.2 * (1 - m.t[t * 3]))
        area[t] = tot
    }
    const P = new Float32Array(N * 3),
        Nn = new Float32Array(N * 3),
        Tn = new Float32Array(N),
        W = new Float32Array(N)
    for (let i = 0; i < N; i++) {
        const x = rnd() * tot
        let lo = 0,
            hi = T - 1
        while (lo < hi) {
            const mid = (lo + hi) >> 1
            if (area[mid] < x) lo = mid + 1
            else hi = mid
        }
        let u = rnd(),
            v = rnd()
        if (u + v > 1) {
            u = 1 - u
            v = 1 - v
        }
        const b = lo * 9,
            vb = lo * 3
        for (let c = 0; c < 3; c++) {
            P[i * 3 + c] =
                m.p[b + c] +
                (m.p[b + 3 + c] - m.p[b + c]) * u +
                (m.p[b + 6 + c] - m.p[b + c]) * v
            Nn[i * 3 + c] = m.n[b + c]
        }
        Tn[i] = m.t[vb]
        W[i] = m.w[vb] * (1 - u - v) + m.w[vb + 1] * u + m.w[vb + 2] * v
    }
    // order the points by height band, then by angle round the vertical axis, so point k of one object and point k
    // of the next sit in about the same place: every dot travels a short way during the morph
    const keyOf = (i: number) =>
        Math.floor((P[i * 3 + 1] + 1.2) * 11) +
        ((Math.atan2(P[i * 3 + 2], P[i * 3]) + Math.PI) / (2 * Math.PI)) * 0.999
    const order = Array.from({ length: N }, (_, i) => i).sort(
        (a, b) => keyOf(a) - keyOf(b)
    )
    const P2 = new Float32Array(N * 3),
        N2 = new Float32Array(N * 3),
        T2 = new Float32Array(N),
        W2 = new Float32Array(N)
    order.forEach((s, d) => {
        for (let c = 0; c < 3; c++) {
            P2[d * 3 + c] = P[s * 3 + c]
            N2[d * 3 + c] = Nn[s * 3 + c]
        }
        T2[d] = Tn[s]
        W2[d] = W[s]
    })
    return { P: P2, Nn: N2, Tn: T2, W: W2 }
}

function rot(ay: number, ax: number, az: number) {
    const cy = Math.cos(ay),
        sy = Math.sin(ay),
        cx = Math.cos(ax),
        sx = Math.sin(ax),
        cz = Math.cos(az),
        sz = Math.sin(az)
    const Ry = [cy, 0, -sy, 0, 1, 0, sy, 0, cy],
        Rx = [1, 0, 0, 0, cx, sx, 0, -sx, cx],
        Rz = [cz, sz, 0, -sz, cz, 0, 0, 0, 1]
    const mul = (A: number[], B: number[]) => {
        const o = new Array(9)
        for (let c = 0; c < 3; c++)
            for (let r = 0; r < 3; r++)
                o[c * 3 + r] =
                    A[r] * B[c * 3] +
                    A[3 + r] * B[c * 3 + 1] +
                    A[6 + r] * B[c * 3 + 2]
        return o
    }
    return mul(Rz, mul(Rx, Ry))
}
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
        u[a.name] = g.getUniformLocation(p, a.name)
    }
    return { p, u }
}
function rgbOf(el: HTMLElement, c: string): [number, number, number] {
    const probe = document.createElement("span")
    probe.style.color = c
    probe.style.display = "none"
    el.appendChild(probe)
    const m = getComputedStyle(probe).color.match(/[\d.]+/g) || [
        "255",
        "255",
        "255",
    ]
    probe.remove()
    return [+m[0] / 255, +m[1] / 255, +m[2] / 255]
}

/**
 * @framerSupportedLayoutWidth fixed
 * @framerSupportedLayoutHeight auto
 */
export default function ServicesPanel(props: Partial<Props>) {
    const {
        label = "What we make",
        screens = 1,
        font,
        textColor = "#121212",
        panelColor = "#FFFFFF",
        iconColor = "#FFFFFF",
        layout = "Split",
        included = "What's included",
        style,
    } = props
    const lay = String(layout || "Split").toLowerCase()
    const pad2 = (k: number) => String(k).padStart(2, "0")
    const list =
        props.services && props.services.length ? props.services : DEFAULTS
    const n = list.length
    const isStatic = false
    const [cur, setCur] = useState(0)
    const [shown, setShown] = useState(0)
    const [fading, setFading] = useState(false)
    const rootRef = useRef<HTMLDivElement>(null)
    const tileRef = useRef<HTMLDivElement>(null)
    const cvRef = useRef<HTMLCanvasElement>(null)
    const barRefs = useRef<HTMLElement[]>([])
    const meshA = useRef<HTMLDivElement>(null)
    const meshB = useRef<HTMLDivElement>(null)
    const morphRef = useRef({ from: 0, to: 0, t: 0 })
    const iconKeys = list.map((s) => SHAPE[s.icon || ""] || "box")
    const tabsRef = useRef<HTMLDivElement>(null)
    const near = useNear(rootRef)

    // on phones the tab row scrolls sideways: keep the current tab in view
    useEffect(() => {
        const row = tabsRef.current
        if (!row || row.scrollWidth <= row.clientWidth) return
        const b = row.children[cur] as HTMLElement | undefined
        if (!b) return
        const left =
            row.scrollLeft +
            b.getBoundingClientRect().left -
            row.getBoundingClientRect().left -
            (row.clientWidth - b.offsetWidth) / 2
        row.scrollTo({ left: Math.max(0, left), behavior: "smooth" })
    }, [cur])

    // the current service follows the scroll; the text swaps after a short fade
    useEffect(() => {
        if (isStatic) return
        const root = rootRef.current
        if (!root) return
        // runs on scroll and resize (once a frame at most) while the panel is within a screen of view, not every frame
        let raf = 0,
            last = -1,
            on = false
        let dotRaf = 0
        const still =
            window.matchMedia &&
            window.matchMedia("(prefers-reduced-motion: reduce)").matches
        const tick = () => {
            raf = 0
            const r = root.getBoundingClientRect()
            const total = Math.max(1, r.height - innerHeight)
            const p = clamp(-r.top / total)
            barRefs.current.forEach(
                (b, k) =>
                    b &&
                    (b.style.transform = `scaleX(${clamp(p * n - k).toFixed(3)})`)
            )
            // each service holds for 40% of its screen, then its dots glide into the next object over the other 60%
            const seg = Math.min(n - 1e-4, p * n),
                j = Math.floor(seg),
                f = seg - j
            const t = j < n - 1 ? clamp((f - MK.hold) / (1 - MK.hold)) : 0
            morphRef.current = { from: j, to: Math.min(n - 1, j + 1), t }
            // side tabs: the current tab drains to the right while the next fills from the left, with the scroll;
            // a solid fill whose moving edge is round like the pill's ends, and the white copy of the words cut by the same shape
            const tabs = lay === "side" ? tabsRef.current : null
            if (tabs) {
                const g =
                        t < 0.5
                            ? 4 * t * t * t
                            : 1 - Math.pow(-2 * t + 2, 3) / 2,
                    k1 = Math.min(n - 1, j + 1)
                tabs.setAttribute("data-live", "")
                Array.from(tabs.children).forEach((b, k) => {
                    const fl = b.querySelector(".f") as HTMLElement | null,
                        t2 = b.querySelector(".t2") as HTMLElement | null
                    if (!fl || !t2) return
                    const w = (b as HTMLElement).offsetWidth
                    let from = 0,
                        to = 0
                    if (k === j && k1 !== j && g > 0) {
                        from = g * w
                        to = w
                    } else if (k === k1 && k1 !== j && g > 0) to = g * w
                    else if (k === j) to = w
                    const clip =
                        to - from < 0.5
                            ? "inset(0 100% 0 0)"
                            : `inset(0 ${Math.max(0, w - to).toFixed(1)}px 0 ${from.toFixed(1)}px round 999px)`
                    fl.style.clipPath = clip
                    t2.style.clipPath = clip
                })
            }
            const i = t > 0.5 ? j + 1 : j
            if (i !== last) {
                last = i
                setCur(i)
            }
        }
        const ask = () => {
            if (on && !raf) raf = requestAnimationFrame(tick)
        }
        const io = new IntersectionObserver(
            (es) => {
                on = es.some(
                    (e) => e.isIntersecting && e.boundingClientRect.height > 0
                )
                ask()
            },
            { rootMargin: "100% 0px" }
        )
        io.observe(root)
        window.addEventListener("scroll", ask, { passive: true })
        window.addEventListener("resize", ask)
        return () => {
            io.disconnect()
            window.removeEventListener("scroll", ask)
            window.removeEventListener("resize", ask)
            if (raf) cancelAnimationFrame(raf)
            if (dotRaf) cancelAnimationFrame(dotRaf)
        }
    }, [isStatic, n, lay])
    const layerRef = useRef(0)
    useEffect(() => {
        if (isStatic) return
        if (cur === shown) return
        setFading(true)
        // cross-fade the tile's colours
        const a = meshA.current,
            b = meshB.current
        if (a && b) {
            const nx = layerRef.current ? a : b,
                pv = layerRef.current ? b : a
            nx.style.background = meshCss(list[cur])
            nx.style.opacity = "1"
            pv.style.opacity = "0"
            layerRef.current = 1 - layerRef.current
        }
        const t = setTimeout(() => {
            setShown(cur)
            setFading(false)
        }, 280)
        return () => clearTimeout(t)
    }, [cur, isStatic])

    // the objects as particle clouds: one WebGL2 canvas in the tile; the scroll sets which two objects and how far.
    // Nothing is built until the panel comes within a screen, so the page loads without this work.
    useEffect(() => {
        if (isStatic || !near) return
        const tile = tileRef.current,
            cv = cvRef.current
        if (!tile || !cv) return
        const gl = cv.getContext("webgl2", {
            antialias: true,
            alpha: true,
            premultipliedAlpha: true,
        })
        if (!gl) return
        let P: any
        try {
            P = prog(gl, VS, FS)
        } catch (e) {
            console.warn(e)
            return
        }
        const N = innerWidth <= 760 ? 2600 : 4200
        let seed = 1234567
        const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647
        const seeds = new Float32Array(N * 3)
        for (let i = 0; i < N * 3; i++) seeds[i] = rnd()
        const meshes = buildShapes()
        const cache: Record<string, ReturnType<typeof sampleMesh>> = {}
        const shapes = iconKeys.map((k) => k || "box")
        const mkBuf = (arr: Float32Array) => {
            const b = gl.createBuffer()
            gl.bindBuffer(gl.ARRAY_BUFFER, b)
            gl.bufferData(gl.ARRAY_BUFFER, arr, gl.STATIC_DRAW)
            return b
        }
        const bufs = shapes.map((k) => {
            const d =
                cache[k] ||
                (cache[k] = sampleMesh(meshes[k] || meshes.box, N, rnd))
            return {
                P: mkBuf(d.P),
                N: mkBuf(d.Nn),
                T: mkBuf(d.Tn),
                W: mkBuf(d.W),
            }
        })
        // a few hundred of each object's dots, kept on the CPU to tell when the pointer is over the object itself
        const pick = shapes.map((k) => {
            const P = (
                cache[k] ||
                (cache[k] = sampleMesh(meshes[k] || meshes.box, N, rnd))
            ).P
            const step = Math.max(1, Math.floor(N / 320)),
                o: number[] = []
            for (let i = 0; i < N; i += step)
                o.push(P[i * 3], P[i * 3 + 1], P[i * 3 + 2])
            return o
        })
        const R = mkBuf(seeds)
        const vao = gl.createVertexArray()
        const bind = (b: WebGLBuffer | null, name: string, size: number) => {
            const l = gl.getAttribLocation(P.p, name)
            if (l < 0) return
            gl.bindBuffer(gl.ARRAY_BUFFER, b)
            gl.enableVertexAttribArray(l)
            gl.vertexAttribPointer(l, size, gl.FLOAT, false, 0, 0)
        }
        let bound = ""
        const bindPair = (a: number, b: number) => {
            const key = a + ":" + b
            if (key === bound) return
            bound = key
            gl.bindVertexArray(vao)
            bind(bufs[a].P, "a_p0", 3)
            bind(bufs[b].P, "a_p1", 3)
            bind(bufs[a].N, "a_n0", 3)
            bind(bufs[b].N, "a_n1", 3)
            bind(bufs[a].T, "a_t0", 1)
            bind(bufs[b].T, "a_t1", 1)
            bind(bufs[a].W, "a_w0", 1)
            bind(bufs[b].W, "a_w1", 1)
            bind(R, "a_r", 3)
        }
        let w = 0,
            h = 0,
            dpr = 1
        const measure = () => {
            const r = tile.getBoundingClientRect()
            w = r.width
            h = r.height
            dpr = Math.min(devicePixelRatio || 1, 2)
            cv.width = Math.max(1, Math.round(w * dpr))
            cv.height = Math.max(1, Math.round(h * dpr))
        }
        measure()
        // the canvas size is set in measure(), so defer it out of the observer callback
        let roRaf = 0
        const ro = new ResizeObserver(() => {
            if (roRaf) return
            roRaf = requestAnimationFrame(() => {
                roRaf = 0
                measure()
            })
        })
        ro.observe(tile)
        let on = false
        const io = new IntersectionObserver(
            (es) => (on = es[0].isIntersecting),
            { rootMargin: "100px" }
        )
        io.observe(tile)
        const ink = rgbOf(tile, iconColor)
        const still = matchMedia("(prefers-reduced-motion: reduce)").matches
        // pointer: a wake that follows a smoothed pointer and leaves fading marks behind it, drag to spin with
        // momentum, click or tap for a ripple
        let px = -9999,
            py = -9999
        const TR = 16
        const marks: { x: number; y: number; s: number }[] = []
        let head: { x: number; y: number; s: number } | null = null,
            sx = 0,
            sy = 0,
            dropX = 0,
            dropY = 0,
            speed = 0
        let dragging = false,
            dragX = 0,
            dragY = 0,
            downX = 0,
            downY = 0,
            spin = 0,
            rip = { x: 0, y: 0, age: 9, on: 0 },
            ay = 0,
            ax = -0.2,
            az = 0
        const toNdc = (cx: number, cy: number) => {
            const r = tile.getBoundingClientRect()
            return [
                ((cx - r.left) / r.width) * 2 - 1,
                -(((cy - r.top) / r.height) * 2 - 1),
            ]
        }
        const pm = (e: PointerEvent) => {
            if (e.pointerType === "touch") return
            px = e.clientX
            py = e.clientY
            if (dragging) {
                const dx = e.clientX - dragX,
                    dy = e.clientY - dragY
                dragX = e.clientX
                dragY = e.clientY
                // the object follows the hand; the speed of the last move carries on as a spin after letting go
                ay += dx * 0.012
                ax = clamp(ax + dy * 0.006, -1.1, 0.7)
                spin = spin * 0.5 + dx * 0.012 * 60 * 0.5
            }
        }
        const pd = (e: PointerEvent) => {
            if ((e.target as HTMLElement).closest("button")) return
            downX = e.clientX
            downY = e.clientY
            if (e.pointerType === "touch") return
            dragging = true
            spin = 0
            dragX = e.clientX
            dragY = e.clientY
            tile.style.cursor = "grabbing"
            try {
                tile.setPointerCapture(e.pointerId)
            } catch (err) {}
        }
        const pu = (e: PointerEvent) => {
            if ((e.target as HTMLElement).closest("button")) return
            if (dragging) {
                dragging = false
                tile.style.cursor = "grab"
            }
            if (
                Math.hypot(e.clientX - downX, e.clientY - downY) < 6 &&
                !still
            ) {
                const [x, y] = toNdc(e.clientX, e.clientY)
                rip = { x, y, age: 0, on: 1 }
            }
        }
        addEventListener("pointermove", pm)
        tile.addEventListener("pointerdown", pd)
        tile.addEventListener("pointerup", pu)
        tile.addEventListener("pointercancel", pu)
        tile.style.cursor = "grab"
        tile.style.touchAction = "pan-y"
        let raf = 0,
            last = performance.now(),
            t0 = last,
            shownPos = -1,
            hov = 0,
            lastRot: number[] | null = null,
            lastS = 1,
            lastSY = -1,
            sdir = 1,
            svel = 0,
            lastTf = ""
        const trArr = new Float32Array(TR * 3)
        const frame = (now: number) => {
            raf = requestAnimationFrame(frame)
            const dt = Math.min(0.05, (now - last) / 1000)
            last = now
            if (!on || !w) return
            const time = still ? 0 : (now - t0) / 1000
            const r = tile.getBoundingClientRect()
            const inside =
                px >= r.left && px <= r.right && py >= r.top && py <= r.bottom
            // hover: the dots drift apart over about two seconds and gather back a little slower
            // only while the pointer is over the dots of the object (with a wider reach once it has loosened)
            const overObject = () => {
                if (!lastRot || !r.width || !r.height) return false
                const ar = r.width / r.height,
                    nx = ((px - r.left) / r.width) * 2 - 1,
                    ny = -(((py - r.top) / r.height) * 2 - 1),
                    pts =
                        pick[
                            Math.max(
                                0,
                                Math.min(pick.length - 1, Math.round(shownPos))
                            )
                        ],
                    m = lastRot,
                    thr = hov > 0.3 ? 0.09 : 0.05
                for (let i = 0; i < pts.length; i += 3) {
                    const x = pts[i] * lastS,
                        y = pts[i + 1] * lastS,
                        z = pts[i + 2] * lastS
                    const vx = m[0] * x + m[3] * y + m[6] * z,
                        vy = m[1] * x + m[4] * y + m[7] * z,
                        vz = m[2] * x + m[5] * y + m[8] * z
                    const zc = 4.2 - vz
                    if (
                        Math.hypot(
                            ((vx * 3.2) / ar / zc - nx) * ar,
                            (vy * 3.2) / zc - ny
                        ) < thr
                    )
                        return true
                }
                return false
            }
            const hvT = inside && !dragging && overObject() ? 1 : 0
            hov += (hvT - hov) * (1 - Math.exp(-dt * (hvT > hov ? 1.05 : 0.85)))
            // the wake: its head glides after the pointer (eased) and grows stronger with speed; every ~0.1 of the
            // tile it leaves a mark that fades out. Nothing appears or vanishes at full strength, so nothing jumps.
            const asp = w / h
            if (inside && !still) {
                const [nx, ny] = toNdc(px, py)
                if (!head) {
                    sx = nx
                    sy = ny
                    dropX = nx
                    dropY = ny
                    speed = 0
                    head = { x: nx, y: ny, s: 0 }
                }
                const ox = sx,
                    oy = sy,
                    k = 1 - Math.exp(-dt * 14)
                sx += (nx - sx) * k
                sy += (ny - sy) * k
                const sp =
                    Math.hypot((sx - ox) * asp, sy - oy) / Math.max(dt, 1e-3)
                speed += (sp - speed) * (1 - Math.exp(-dt * 8))
                head.x = sx
                head.y = sy
                head.s +=
                    (Math.min(1, 0.3 + speed * 0.3) - head.s) *
                    (1 - Math.exp(-dt * 5))
                if (
                    Math.hypot((sx - dropX) * asp, sy - dropY) > 0.1 &&
                    marks.length < TR - 1
                ) {
                    marks.push({ x: sx, y: sy, s: head.s })
                    dropX = sx
                    dropY = sy
                }
            } else if (head) {
                head.s *= Math.exp(-dt * 3)
                if (head.s < 0.01) head = null
            }
            for (const t of marks) t.s *= Math.exp(-dt * 2.4)
            while (marks.length && marks[0].s < 0.01) marks.shift()
            for (let k = 0; k < TR; k++) {
                const t =
                    k < marks.length
                        ? marks[k]
                        : k === marks.length
                          ? head
                          : null
                trArr[k * 3] = t ? t.x : 0
                trArr[k * 3 + 1] = t ? t.y : 0
                trArr[k * 3 + 2] = t ? t.s : 0
            }
            if (rip.on) {
                rip.age += dt
                if (rip.age > 2) rip.on = 0
            }
            // turning: the object keeps turning the way the page was last scrolled, slowly at rest and faster
            // while the page moves; a thrown spin adds to it and eases off
            const scrY = window.scrollY
            if (lastSY < 0) lastSY = scrY
            const dy = scrY - lastSY
            lastSY = scrY
            if (Math.abs(dy) > 0.5) sdir = dy > 0 ? 1 : -1
            svel +=
                (Math.min(1, Math.abs(dy) / Math.max(dt, 1e-3) / 1500) - svel) *
                (1 - Math.exp(-dt * 3))
            const auto = still ? 0 : sdir * (0.35 + svel * 2.2)
            if (!dragging) {
                ay += (spin + auto) * dt
                spin *= Math.exp(-dt * 1.4)
                let tx = -0.2,
                    tz = 0
                if (inside) {
                    tx += ((py - (r.top + h / 2)) / h) * 0.35
                    tz = -((px - (r.left + w / 2)) / w) * 0.18
                }
                ax += (tx - ax) * (1 - Math.exp(-dt * 2.5))
                az += (tz - az) * (1 - Math.exp(-dt * 4))
            }
            // the morph follows the scroll with a soft lag, as one continuous position along the objects
            const m = morphRef.current
            const target = m.from + m.t
            if (shownPos < 0) shownPos = target
            shownPos += (target - shownPos) * (1 - Math.exp(-dt * MK.k))
            if (Math.abs(target - shownPos) < 1e-4) shownPos = target
            // the colours turn, drift and breathe with the scroll (they settle when the scroll stops)
            if (!still) {
                const q = shownPos
                const tf = `translate3d(${(Math.sin(q * 1.7) * 4).toFixed(2)}%, ${(Math.cos(q * 1.3) * 3.5 - 3.5).toFixed(2)}%, 0) rotate(${(q * 38).toFixed(2)}deg) scale(${(1 + Math.sin(q * 2.1) * 0.06).toFixed(3)})`
                if (tf !== lastTf) {
                    lastTf = tf
                    if (meshA.current) meshA.current.style.transform = tf
                    if (meshB.current) meshB.current.style.transform = tf
                }
            }
            const a = Math.min(bufs.length - 1, Math.floor(shownPos + 1e-6)),
                b = Math.min(bufs.length - 1, a + 1),
                mt = a >= bufs.length - 1 ? 0 : shownPos - a
            gl.viewport(0, 0, cv.width, cv.height)
            gl.clearColor(0, 0, 0, 0)
            gl.clear(gl.COLOR_BUFFER_BIT)
            gl.useProgram(P.p)
            bindPair(a, b)
            const u = P.u
            gl.uniform1f(u.u_m, mt)
            lastS = 0.85 * Math.min(1.15, (h / Math.max(1, w)) * 1.4)
            gl.uniform1f(u.u_s, lastS)
            gl.uniform1f(u.u_sc, MK.sc)
            gl.uniform1f(u.u_stg, MK.stg)
            gl.uniform1f(u.u_hov, still ? 0 : hov)
            gl.uniform1f(u.u_asp, w / h)
            gl.uniform1f(u.u_time, time)
            gl.uniform1f(u.u_dpr, dpr)
            gl.uniform1f(u.u_size, 2.1)
            gl.uniform1f(u.u_wave, still ? 0.4 : 1)
            // between two services the object makes one full turn, so it always arrives front side first
            // (the turn happens in the middle of the change, while the dots are scattered, so each object holds its
            // front for almost all of its own scroll)
            let tt = clamp((shownPos - Math.floor(shownPos) - 0.2) / 0.6)
            tt = tt * tt * tt * (tt * (tt * 6 - 15) + 10)
            const turn = tt * TAU
            lastRot = rot(ay + turn, ax + Math.sin(time * 0.6) * 0.05, az)
            gl.uniformMatrix3fv(u.u_rot, false, lastRot)
            gl.uniform3fv(u["u_tr[0]"] || u.u_tr, trArr)
            gl.uniform4f(u.u_rip, rip.x, rip.y, rip.age, rip.on)
            gl.uniform3f(u.u_ink, ink[0], ink[1], ink[2])
            gl.enable(gl.BLEND)
            gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
            gl.drawArrays(gl.POINTS, 0, N)
        }
        raf = requestAnimationFrame(frame)
        return () => {
            cancelAnimationFrame(raf)
            if (roRaf) cancelAnimationFrame(roRaf)
            ro.disconnect()
            io.disconnect()
            removeEventListener("pointermove", pm)
            tile.removeEventListener("pointerdown", pd)
            tile.removeEventListener("pointerup", pu)
            tile.removeEventListener("pointercancel", pu)
        }
    }, [isStatic, near, iconColor, iconKeys.join("|")])

    // grain: one small noise tile, made once in the browser
    const [grain, setGrain] = useState("")
    useEffect(() => {
        const g = document.createElement("canvas")
        g.width = g.height = 128
        const c = g.getContext("2d")
        if (!c) return
        const d = c.createImageData(128, 128)
        for (let i = 0; i < d.data.length; i += 4) {
            const v = Math.random() * 255
            d.data[i] = d.data[i + 1] = d.data[i + 2] = v
            d.data[i + 3] = 255
        }
        c.putImageData(d, 0, 0)
        setGrain("url(" + g.toDataURL("image/png") + ")")
    }, [])

    const jump = (i: number) => {
        const root = rootRef.current
        if (!root) return
        const top = root.getBoundingClientRect().top + scrollY
        const step = (root.offsetHeight - innerHeight) / n
        const y = top + step * (i + 0.5)
        const lenis = (window as any).__lenis
        if (lenis) lenis.scrollTo(y, { duration: 1.2 })
        else scrollTo(0, y)
    }

    const s = list[shown] || list[0]
    const subs = subsOf(s)
    const ff: React.CSSProperties = {
        fontFamily: '"Inter", "Inter Placeholder", sans-serif',
        fontWeight: 600,
        ...(font || {}),
    }
    const css = `
.svp{container-type:inline-size;--gut:clamp(16px,2.975cqw,48px);--pad:max(var(--gut),calc((100cqw - 1720px) / 2))}
.svp .stg{position:sticky;top:0;height:100vh;height:100svh;display:flex;align-items:center;padding:86px var(--pad) 20px;box-sizing:border-box}
.svp .pn{width:100%;height:min(100%,760px);border-radius:44px;padding:14px;display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);gap:14px;box-sizing:border-box}
.svp .tl{position:relative;border-radius:30px;overflow:hidden;isolation:isolate;clip-path:inset(0 round 30px);background:#2a2a2c}
.svp .ms{position:absolute;inset:-35%;transition:opacity .9s;will-change:transform}
.svp .gr{position:absolute;inset:0;opacity:.22;background-size:128px 128px;pointer-events:none}
.svp .sh{position:absolute;inset:0;background:radial-gradient(55% 55% at 50% 50%,rgba(10,10,12,.55),rgba(10,10,12,0) 75%);pointer-events:none}
.svp .tl canvas{position:absolute;inset:0;width:100%;height:100%;display:block;z-index:2;pointer-events:none}
.svp .lb{position:absolute;left:22px;top:20px;color:#fff;z-index:3;font-size:15px;opacity:.85;letter-spacing:-.02em}
.svp .tx{display:flex;flex-direction:column;padding:22px 22px 14px 14px;min-height:0}
/* the text parts leave together quickly and come back one after another in reading order */
.svp .si{transition:opacity .5s cubic-bezier(.2,.8,.2,1) calc(var(--i,0) * 60ms),transform .75s cubic-bezier(.2,.8,.2,1) calc(var(--i,0) * 60ms)}
.svp .sw.out .si{opacity:0;transform:translateY(14px);transition-duration:.18s,.18s;transition-delay:calc(min(var(--i,0),5) * 20ms)}
@media (prefers-reduced-motion:reduce){.svp .si{transition-duration:.01s!important;transition-delay:0s!important;transform:none!important}}
.svp .tg{display:inline-flex;align-items:center;height:28px;padding:0 12px;border-radius:999px;border:1px solid color-mix(in srgb,currentColor 14%,transparent);font-size:14px;letter-spacing:-.01em;opacity:.7;align-self:flex-start}
.svp .nm{font-size:36px;line-height:1.1;letter-spacing:-.03em;margin:18px 0 0;font-weight:inherit}
.svp .ds{opacity:.6;max-width:36ch;margin:12px 0 0;font-size:16px;font-weight:500;line-height:1.3;letter-spacing:-.031em}
.svp .inc{margin-top:22px;display:grid;gap:10px}
.svp .lbs{font-size:14px;opacity:.5;letter-spacing:-.01em}
.svp .cp{list-style:none;margin:0;padding:0;display:flex;flex-wrap:wrap;gap:6px}
.svp .cp li{height:32px;padding:0 13px;border-radius:999px;background:color-mix(in srgb,currentColor 6%,transparent);display:inline-flex;align-items:center;font-size:14px;letter-spacing:-.01em;white-space:nowrap}
.svp .ld{display:flex;align-items:center;gap:8px;margin:18px 0 0;font-size:14px;opacity:.55;letter-spacing:-.01em}
.svp .ld i{width:6px;height:6px;border-radius:50%;background:currentColor}
.svp .bd{display:flex;flex-direction:column}
/* Stack: everything centred in the column, a small counter pill on top */
.svp .L-stack .bd{margin:auto 0}
/* Split: counter and lead time along the top, the service at the bottom above the bars */
.svp .L-split .top{display:flex;justify-content:space-between;align-items:center;gap:10px}
.svp .L-split .pl{font-size:14px;opacity:.55;letter-spacing:-.01em}
.svp .L-split .bd{margin-top:auto}
.svp .L-split .nm{font-size:40px;margin-top:0}
.svp .L-split .inc{padding-top:18px;border-top:1px solid color-mix(in srgb,currentColor 10%,transparent)}
/* Index: the five names as a small list on top (click to go), the service at the bottom */
.svp .ix{list-style:none;margin:0;padding:0;display:grid;gap:2px}
.svp .ix button{all:unset;cursor:pointer;display:flex;gap:12px;align-items:baseline;font-size:17px;letter-spacing:-.02em;opacity:.32;transition:opacity .3s;padding:3px 0}
.svp .ix button span{font-size:13px;opacity:.7;min-width:18px}
.svp .ix li.on button{opacity:1}
.svp .ix button:focus-visible{outline:2px solid currentColor;outline-offset:3px;border-radius:4px}
.svp .L-index .bd{margin-top:auto;padding-bottom:6px}
/* Tile: the names in white over the dots, bottom left of the colour tile; the service centred in its column */
.svp .ixt{position:absolute;left:22px;bottom:20px;z-index:3;color:#fff}
.svp .ixt button{opacity:.5;font-size:16px}
.svp .ixt li.on button{opacity:1}
.svp .L-tile .bd{margin:auto 0}
/* Tabs: pill tabs across the top of the column, the current one filled; the service at the bottom */
.svp .tbs{display:flex;flex-wrap:wrap;gap:6px}
.svp .tbs button{all:unset;cursor:pointer;height:34px;padding:0 14px;border-radius:999px;font-size:14px;letter-spacing:-.01em;white-space:nowrap;background:color-mix(in srgb,currentColor 6%,transparent);transition:background .3s,color .3s;display:inline-flex;align-items:center}
.svp .tbs button.on{background:var(--svp-ink,currentColor);color:var(--svp-panel,#fff)}
.svp .tbs button:focus-visible{outline:2px solid currentColor;outline-offset:3px}
.svp .L-tabs .bd{margin-top:auto;padding-bottom:6px}
/* Side: the tabs stand in a column beside the panel, top-aligned with it, and the panel gives up that width */
.svp .stg.side{gap:clamp(24px,3cqw,48px)}
.svp .stg.side .pn{flex:1;min-width:0;width:auto}
.svp .tbv{flex:none;flex-direction:column;flex-wrap:nowrap;align-items:flex-start;height:min(100%,760px);box-sizing:border-box;padding-top:14px}
.svp .tbv button{background:var(--svp-panel,#fff);height:38px;padding:0 16px;font-size:15px}
.svp .tbv button{position:relative;overflow:hidden;isolation:isolate}
.svp .tbv button.on{background:var(--svp-panel,#fff);color:inherit}
.svp .tbv .f{position:absolute;inset:0;width:100%;height:100%;display:block;z-index:1;pointer-events:none}
.svp .tbv .t{position:relative;z-index:2}
.svp .tbv .t2{position:absolute;inset:0;display:flex;align-items:center;padding:inherit;color:var(--svp-panel,#fff);z-index:3;clip-path:inset(0 100% 0 0);pointer-events:none}
/* before the scroll code runs, the current tab shows full */
.svp .tbv .f{background:var(--svp-ink,currentColor);clip-path:inset(0 100% 0 0)}
.svp .tbv button.on .f{clip-path:inset(0)}
.svp .tbv button.on .t2{clip-path:inset(0)}
.svp .L-side .bd{margin-top:auto;padding-bottom:6px}
.svp .L-side .ds{max-width:44ch}
@container (max-width:760px){
.svp .ixt{left:14px;bottom:12px}
.svp .ixt button{font-size:13px}
.svp .tbs{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;margin:0 -10px;padding:0 10px}
.svp .tbs::-webkit-scrollbar{display:none}
.svp .tbs button{height:30px;padding:0 12px;font-size:13px;flex:none}
}
.svp .st{margin-top:auto;padding-top:20px;display:grid;gap:6px}
.svp .st button{all:unset;cursor:pointer;height:28px;display:flex;align-items:flex-end}
.svp .st button:focus-visible{outline:2px solid currentColor;outline-offset:3px;border-radius:4px}
.svp .st i{display:block;width:100%;height:3px;border-radius:2px;background:color-mix(in srgb,currentColor 14%,transparent);position:relative;overflow:hidden}
.svp .st b{position:absolute;inset:0;background:currentColor;transform-origin:0 50%;transform:scaleX(0)}
.svp .sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
@container (max-width:760px){
.svp .stg{padding:76px var(--pad) 12px}
.svp .pn{grid-template-columns:minmax(0,1fr);grid-template-rows:38% minmax(0,1fr);padding:10px;border-radius:32px;height:100%}
.svp .tl{border-radius:24px;clip-path:inset(0 round 24px)}
.svp .tx{padding:14px 10px 6px}
.svp .nm,.svp .L-split .nm{font-size:26px}
.svp .L-stack .nm{margin-top:12px}
.svp .ds{font-size:15px;margin-top:8px}
.svp .inc{margin-top:14px}
.svp .cp li{height:28px;padding:0 11px;font-size:13px}
.svp .ix{grid-template-columns:repeat(2,auto);gap:0 14px;justify-content:start}
.svp .ix button{font-size:14px;padding:2px 0}
.svp .ixt{grid-template-columns:none}
.svp .ixt button{padding:1px 0}
.svp .L-stack .bd{margin:0}
.svp .stg.side{flex-direction:column;align-items:stretch;gap:10px}
.svp .stg.side .pn{height:auto;flex:1;min-height:0}
.svp .tbv{flex-direction:row;height:auto;padding:0 var(--pad);margin:0 calc(-1 * var(--pad));scroll-padding-inline:var(--pad)}
.svp .tbv button{height:34px;padding:0 14px;font-size:14px}
}`
    const height = isStatic
        ? "860px"
        : `calc(${n * Math.max(0.5, screens || 1)} * 100svh)`
    return (
        <div
            ref={rootRef}
            className="svp"
            style={{
                ...style,
                position: "relative",
                width: "100%",
                height,
                color: textColor,
                ...ff,
                ["--svp-panel" as any]: panelColor,
                ["--svp-ink" as any]: textColor,
            }}
        >
            <style dangerouslySetInnerHTML={{ __html: css }} />
            <div
                className={"stg" + (lay === "side" ? " side" : "")}
                style={
                    isStatic
                        ? { position: "relative", height: "860px" }
                        : undefined
                }
            >
                {lay === "side" ? (
                    <div
                        className="tbs tbv"
                        ref={tabsRef}
                        role="group"
                        aria-label={label}
                    >
                        {list.map((x, i) => (
                            <button
                                key={i}
                                type="button"
                                className={i === cur ? "on" : ""}
                                aria-current={i === cur ? "true" : undefined}
                                onClick={() => jump(i)}
                            >
                                <i className="f" aria-hidden="true" />
                                <span className="t">{x.name}</span>
                                <span className="t2" aria-hidden="true">
                                    {x.name}
                                </span>
                            </button>
                        ))}
                    </div>
                ) : null}
                <div className="pn" style={{ background: panelColor }}>
                    <div className="tl" ref={tileRef}>
                        <div
                            className="ms"
                            ref={meshA}
                            style={{ background: meshCss(list[0]) }}
                        />
                        <div
                            className="ms"
                            ref={meshB}
                            style={{ opacity: 0 }}
                        />
                        <div
                            className="gr"
                            style={{ backgroundImage: grain }}
                        />
                        <div className="sh" />
                        <span className="lb">{label}</span>
                        {!isStatic && <canvas ref={cvRef} aria-hidden="true" />}
                        {lay === "tile" ? (
                            <ol className="ix ixt">
                                {list.map((x, i) => (
                                    <li
                                        key={i}
                                        className={i === cur ? "on" : ""}
                                    >
                                        <button
                                            type="button"
                                            aria-current={
                                                i === cur ? "true" : undefined
                                            }
                                            onClick={() => jump(i)}
                                        >
                                            <span aria-hidden="true">
                                                {pad2(i + 1)}
                                            </span>
                                            {x.name}
                                        </button>
                                    </li>
                                ))}
                            </ol>
                        ) : null}
                    </div>
                    <div className={"tx L-" + lay}>
                        {lay === "index" ? (
                            <ol className="ix">
                                {list.map((x, i) => (
                                    <li
                                        key={i}
                                        className={i === cur ? "on" : ""}
                                    >
                                        <button
                                            type="button"
                                            aria-current={
                                                i === cur ? "true" : undefined
                                            }
                                            onClick={() => jump(i)}
                                        >
                                            <span aria-hidden="true">
                                                {pad2(i + 1)}
                                            </span>
                                            {x.name}
                                        </button>
                                    </li>
                                ))}
                            </ol>
                        ) : null}
                        {lay === "tabs" ? (
                            <div
                                className="tbs"
                                ref={tabsRef}
                                role="group"
                                aria-label={label}
                            >
                                {list.map((x, i) => (
                                    <button
                                        key={i}
                                        type="button"
                                        className={i === cur ? "on" : ""}
                                        aria-current={
                                            i === cur ? "true" : undefined
                                        }
                                        onClick={() => jump(i)}
                                    >
                                        {x.name}
                                    </button>
                                ))}
                            </div>
                        ) : null}
                        {lay === "split" ? (
                            <div className={"top sw" + (fading ? " out" : "")}>
                                <span
                                    className="tg si"
                                    style={{ ["--i" as any]: 0 }}
                                >
                                    {pad2(shown + 1)} / {pad2(n)}
                                </span>
                                {s.lead ? (
                                    <span className="pl">{s.lead}</span>
                                ) : null}
                            </div>
                        ) : null}
                        <div
                            className={"sw bd" + (fading ? " out" : "")}
                            aria-live="polite"
                        >
                            {lay === "stack" ||
                            lay === "tile" ||
                            lay === "tabs" ||
                            lay === "side" ? (
                                <span
                                    className="tg si"
                                    style={{ ["--i" as any]: 0 }}
                                >
                                    {pad2(shown + 1)} / {pad2(n)}
                                </span>
                            ) : null}
                            <h3 className="nm si" style={{ ["--i" as any]: 1 }}>
                                {s.name}
                            </h3>
                            <p className="ds si" style={{ ["--i" as any]: 2 }}>
                                {s.text}
                            </p>
                            {subs.length ? (
                                <div className="inc">
                                    {lay === "split" ? (
                                        <span
                                            className="lbs si"
                                            style={{ ["--i" as any]: 3 }}
                                        >
                                            {included}
                                        </span>
                                    ) : null}
                                    <ul className="cp">
                                        {subs.map((x, k) => (
                                            <li
                                                key={k}
                                                className="si"
                                                style={{
                                                    ["--i" as any]: 4 + k,
                                                }}
                                            >
                                                {x}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            ) : null}
                            {s.lead && lay !== "split" ? (
                                <p
                                    className="ld si"
                                    style={{ ["--i" as any]: 4 + subs.length }}
                                >
                                    <i aria-hidden="true" />
                                    {s.lead}
                                </p>
                            ) : null}
                        </div>
                        {lay !== "index" &&
                        lay !== "tile" &&
                        lay !== "tabs" &&
                        lay !== "side" ? (
                            <div
                                className="st"
                                style={{
                                    gridTemplateColumns: `repeat(${n}, 1fr)`,
                                }}
                                role="group"
                                aria-label={label}
                            >
                                {list.map((x, i) => (
                                    <button
                                        key={i}
                                        type="button"
                                        aria-label={
                                            x.name || "Service " + (i + 1)
                                        }
                                        aria-current={
                                            i === cur ? "true" : undefined
                                        }
                                        onClick={() => jump(i)}
                                    >
                                        <i>
                                            <b
                                                ref={(el) => {
                                                    if (el)
                                                        barRefs.current[i] = el
                                                }}
                                            />
                                        </i>
                                    </button>
                                ))}
                            </div>
                        ) : null}
                    </div>
                </div>
            </div>
            <div className="sr">
                {list.map((x, i) =>
                    i === shown ? null : (
                        <div key={i}>
                            <h3>{x.name}</h3>
                            <p>{x.text}</p>
                            <ul>
                                {subsOf(x).map((y, k) => (
                                    <li key={k}>{y}</li>
                                ))}
                            </ul>
                        </div>
                    )
                )}
            </div>
        </div>
    )
}
