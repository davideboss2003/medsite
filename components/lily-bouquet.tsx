"use client"

import { useEffect, useRef } from "react"

/* =========================================================================
   BUCHET DE CRINI IN ASCII
   Buchetul se deseneaza cu forme normale pe un canvas mic, ascuns, unde
   1 pixel = 1 caracter; apoi fiecare pixel devine un caracter colorat.
   Infloreste o data cand ajunge pe ecran si ramane deschis; click = din nou.
   ========================================================================= */

const RAMP = ".:-=+*#%@"
const SCENE_W = 600
const SCENE_H = 820
const SIZE = 1.3

type Pt = { x: number; y: number }

function mulberry32(a: number) {
  return function () {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v))
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const smooth = (a: number, b: number, t: number) => {
  const x = clamp((t - a) / (b - a))
  return x * x * (3 - 2 * x)
}
const easeOutBack = (x: number) => {
  const c = 1.6
  return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2)
}
const quad = (p0: Pt, c: Pt, p1: Pt, t: number): Pt => ({
  x: (1 - t) * (1 - t) * p0.x + 2 * (1 - t) * t * c.x + t * t * p1.x,
  y: (1 - t) * (1 - t) * p0.y + 2 * (1 - t) * t * c.y + t * t * p1.y,
})

const PALETTE: Record<string, { petal: string; tip: string; throat: string; spots: string | null }> = {
  red: { petal: "#e3262c", tip: "#a3101a", throat: "#ffb46a", spots: "#5e0810" },
  pink: { petal: "#e258c9", tip: "#a3298c", throat: "#ffd6f2", spots: "#701058" },
  white: { petal: "#f3eee4", tip: "#d6ccbc", throat: "#e6f09c", spots: null },
  cream: { petal: "#f3dab8", tip: "#dcb08a", throat: "#ffe8a0", spots: "#a8643c" },
  yellow: { petal: "#f5c82a", tip: "#d6940e", throat: "#fff19a", spots: "#9a4c18" },
  peach: { petal: "#f3b68c", tip: "#d6885c", throat: "#fff2cc", spots: "#9a4a28" },
  wine: { petal: "#a8143c", tip: "#660a22", throat: "#e2566e", spots: "#3a040e" },
  magenta: { petal: "#c4327e", tip: "#7c164a", throat: "#f2a6cc", spots: "#4c0a2c" },
}
const GREENS = ["#2e8c38", "#3dab44", "#58c656", "#78d668", "#23702d", "#4fb84a"]
const BASE: Pt = { x: 300, y: 795 } // unde se strang tulpinile
const TIE: Pt = { x: 300, y: 700 } // unde e legata funda

// Crinii, din spate spre fata. bud = boboc care ramane inchis
const FLOWER_DEFS: { x: number; y: number; len: number; col: string; bud?: boolean }[] = [
  // in plus fata de buchetul original, ca sa fie mai bogat
  { x: 345, y: 110, len: 38, col: "pink", bud: true },
  { x: 60, y: 360, len: 36, col: "yellow", bud: true },
  { x: 548, y: 400, len: 36, col: "pink", bud: true },
  { x: 250, y: 125, len: 46, col: "peach" },
  { x: 85, y: 420, len: 48, col: "pink" },
  { x: 520, y: 335, len: 48, col: "cream" },
  { x: 535, y: 470, len: 44, col: "white" },
  { x: 70, y: 540, len: 40, col: "magenta" },
  // buchetul original
  { x: 470, y: 230, len: 40, col: "red", bud: true },
  { x: 125, y: 255, len: 40, col: "wine", bud: true },
  { x: 300, y: 190, len: 62, col: "white" },
  { x: 395, y: 172, len: 50, col: "yellow" },
  { x: 205, y: 212, len: 55, col: "cream" },
  { x: 432, y: 300, len: 60, col: "magenta" },
  { x: 163, y: 330, len: 58, col: "yellow" },
  { x: 300, y: 255, len: 86, col: "red" },
  { x: 485, y: 560, len: 38, col: "red", bud: true },
  { x: 452, y: 452, len: 62, col: "wine" },
  { x: 148, y: 470, len: 62, col: "yellow" },
  { x: 392, y: 392, len: 92, col: "white" },
  { x: 213, y: 382, len: 90, col: "pink" },
  { x: 302, y: 505, len: 96, col: "peach" },
]

function buildScene() {
  const rand = mulberry32(7)
  const R = (a: number, b: number) => a + rand() * (b - a)

  const flowers = FLOWER_DEFS.map((d, i) => {
    const base = { x: BASE.x + R(-18, 18), y: BASE.y }
    const head = { x: d.x, y: d.y }
    const ctrl = { x: lerp(base.x, head.x, 0.2) + R(-15, 15), y: lerp(base.y, head.y, 0.55) }
    const stemLeaves = Array.from({ length: rand() < 0.6 ? 2 : 1 }, (_, k) => ({
      at: R(0.3, 0.65),
      side: k % 2 ? 1 : -1,
      len: R(26, 44),
      wid: R(5, 8),
      col: GREENS[(i + k) % GREENS.length],
    }))
    return {
      ...d,
      base,
      head,
      ctrl,
      stemLeaves,
      dir: Math.atan2(head.y - ctrl.y, head.x - ctrl.x),
      rot: R(0, Math.PI / 3),
      tilt: R(0.72, 0.95),
      tiltAng: R(-0.6, 0.6),
      delay: R(0, 0.9) + i * 0.04,
      phase: R(0, 6.28),
      stamenJit: Array.from({ length: 6 }, () => R(-0.18, 0.18)),
      spots: Array.from({ length: 10 }, () => ({ p: R(0.15, 0.5), s: R(-0.4, 0.4), r: R(1, 2) })),
    }
  })

  // Frunze lungi de la baza
  const blades = Array.from({ length: 26 }, (_, i) => ({
    x: BASE.x + R(-28, 28),
    ang: -Math.PI / 2 + R(-1.05, 1.05),
    len: R(110, 260),
    wid: R(8, 15),
    bend: R(-0.5, 0.5),
    col: GREENS[i % GREENS.length],
    delay: R(1.0, 2.6),
  }))

  // Floricele albe marunte (gipsofila) printre crini
  const gyps = Array.from({ length: 46 }, () => {
    const a = R(-Math.PI, 0)
    const rr = Math.sqrt(R(0.2, 1))
    const head = { x: 300 + Math.cos(a) * 270 * rr, y: 400 + Math.sin(a) * 290 * rr + R(0, 160) }
    return {
      head,
      dots: Array.from({ length: 9 }, () => ({ dx: R(-11, 11), dy: R(-9, 9), r: R(1.6, 3) })),
      delay: R(3.2, 5.2),
    }
  })

  const stars = Array.from({ length: 200 }, () => ({
    u: Math.random(),
    v: Math.random(),
    sp: R(0.8, 2.5),
    ph: R(0, 6.28),
    ch: "..·+*"[Math.floor(Math.random() * 5)],
  }))

  return { flowers, blades, gyps, stars }
}

type Scene = ReturnType<typeof buildScene>
type Flower = Scene["flowers"][number]
type Blade = Scene["blades"][number]
type Ctx = CanvasRenderingContext2D

function drawBlade(ctx: Ctx, b: Blade, g: number) {
  if (g <= 0) return
  const L = b.len * g
  const p0 = { x: b.x, y: BASE.y }
  const p1 = { x: p0.x + Math.cos(b.ang) * L, y: p0.y + Math.sin(b.ang) * L + L * 0.08 }
  const nx = -Math.sin(b.ang)
  const ny = Math.cos(b.ang)
  const c = { x: (p0.x + p1.x) / 2 + nx * b.bend * L * 0.5, y: (p0.y + p1.y) / 2 + ny * b.bend * L * 0.5 }
  const N = 24
  const left: Pt[] = []
  const right: Pt[] = []
  for (let i = 0; i <= N; i++) {
    const t = i / N
    const p = quad(p0, c, p1, t)
    const d = { x: 2 * (1 - t) * (c.x - p0.x) + 2 * t * (p1.x - c.x), y: 2 * (1 - t) * (c.y - p0.y) + 2 * t * (p1.y - c.y) }
    const m = Math.hypot(d.x, d.y) || 1
    const w = b.wid * Math.pow(1 - t, 0.8) * Math.min(1, t * 5 + 0.3) * 0.5
    left.push({ x: p.x - (d.y / m) * w, y: p.y + (d.x / m) * w })
    right.push({ x: p.x + (d.y / m) * w, y: p.y - (d.x / m) * w })
  }
  ctx.beginPath()
  left.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)))
  for (let i = right.length - 1; i >= 0; i--) ctx.lineTo(right[i].x, right[i].y)
  ctx.closePath()
  ctx.fillStyle = b.col
  ctx.fill()
  ctx.beginPath()
  ctx.moveTo(p0.x, p0.y)
  ctx.quadraticCurveTo(c.x, c.y, p1.x, p1.y)
  ctx.strokeStyle = "rgba(190,255,160,0.55)"
  ctx.lineWidth = 1.2
  ctx.stroke()
}

function drawLeafAt(ctx: Ctx, x: number, y: number, ang: number, len: number, wid: number, col: string) {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(ang)
  ctx.beginPath()
  ctx.moveTo(0, 0)
  ctx.quadraticCurveTo(len * 0.45, -wid, len, 0)
  ctx.quadraticCurveTo(len * 0.45, wid, 0, 0)
  ctx.fillStyle = col
  ctx.fill()
  ctx.restore()
}

function drawStem(ctx: Ctx, f: Flower, g: number) {
  if (g <= 0) return
  const N = 40
  ctx.beginPath()
  for (let i = 0; i <= N * g; i++) {
    const p = quad(f.base, f.ctrl, f.head, i / N)
    i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)
  }
  const end = quad(f.base, f.ctrl, f.head, g)
  ctx.lineTo(end.x, end.y)
  ctx.lineCap = "round"
  ctx.strokeStyle = "#3a9a3e"
  ctx.lineWidth = 5
  ctx.stroke()
  ctx.strokeStyle = "#8fe07a"
  ctx.lineWidth = 1.6
  ctx.stroke()
  for (const l of f.stemLeaves) {
    const lg = smooth(l.at, l.at + 0.3, g)
    if (lg <= 0) continue
    const p = quad(f.base, f.ctrl, f.head, l.at)
    const q = quad(f.base, f.ctrl, f.head, l.at + 0.02)
    const a = Math.atan2(q.y - p.y, q.x - p.x) + l.side * 0.75
    drawLeafAt(ctx, p.x, p.y, a, l.len * lg, l.wid * lg, l.col)
  }
}

function drawGyps(ctx: Ctx, gy: Scene["gyps"][number], g: number) {
  if (g <= 0) return
  ctx.beginPath()
  ctx.moveTo(BASE.x, BASE.y)
  ctx.quadraticCurveTo(lerp(BASE.x, gy.head.x, 0.25), lerp(BASE.y, gy.head.y, 0.6), gy.head.x, gy.head.y)
  ctx.strokeStyle = "#5aa850"
  ctx.lineWidth = 1.2
  ctx.stroke()
  ctx.fillStyle = "#fbf8f2"
  for (const d of gy.dots) {
    ctx.beginPath()
    ctx.arc(gy.head.x + d.dx, gy.head.y + d.dy, d.r * g, 0, Math.PI * 2)
    ctx.fill()
  }
}

function drawBud(ctx: Ctx, f: Flower, b: number, alpha: number) {
  if (b <= 0 || alpha <= 0) return
  const P = PALETTE[f.col]
  const len = f.len * 0.45 * b
  const wid = f.len * 0.2 * b
  ctx.save()
  ctx.globalAlpha *= alpha
  ctx.translate(f.head.x, f.head.y)
  ctx.rotate(f.dir)
  const gr = ctx.createLinearGradient(0, 0, len * 1.6, 0)
  gr.addColorStop(0, "#3a9a3e")
  gr.addColorStop(0.45, P.tip)
  gr.addColorStop(1, P.petal)
  ctx.fillStyle = gr
  ctx.beginPath()
  ctx.ellipse(len * 0.75, 0, len * 0.85, wid, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
}

function drawPetal(ctx: Ctx, len: number, wid: number, P: (typeof PALETTE)[string], f: Flower, showSpots: boolean) {
  ctx.beginPath()
  ctx.moveTo(0, 0)
  ctx.bezierCurveTo(len * 0.25, -wid, len * 0.65, -wid * 0.85, len, 0)
  ctx.bezierCurveTo(len * 0.65, wid * 0.85, len * 0.25, wid, 0, 0)
  const gr = ctx.createLinearGradient(0, 0, len, 0)
  gr.addColorStop(0, P.throat)
  gr.addColorStop(0.3, P.petal)
  gr.addColorStop(0.8, P.petal)
  gr.addColorStop(1, P.tip)
  ctx.fillStyle = gr
  ctx.fill()
  ctx.beginPath()
  ctx.moveTo(len * 0.05, 0)
  ctx.lineTo(len * 0.88, 0)
  ctx.strokeStyle = P.tip
  ctx.lineWidth = 1.2
  ctx.stroke()
  if (showSpots && P.spots) {
    ctx.fillStyle = P.spots
    for (const s of f.spots) {
      ctx.beginPath()
      ctx.arc(len * s.p, wid * s.s, s.r, 0, Math.PI * 2)
      ctx.fill()
    }
  }
}

function drawLily(ctx: Ctx, f: Flower, o: number, t: number) {
  if (o <= 0) return
  const P = PALETTE[f.col]
  const L = f.len * SIZE * easeOutBack(o)
  const sway = Math.sin(t * 1.3 + f.phase) * 1.5 * o
  ctx.save()
  ctx.translate(f.head.x + sway, f.head.y)
  ctx.rotate(f.tiltAng)
  ctx.scale(1, f.tilt)
  ctx.rotate(f.rot)
  for (const layer of [0, 1]) {
    for (let i = layer; i < 6; i += 2) {
      ctx.save()
      ctx.rotate((i * Math.PI) / 3 + Math.sin(t * 0.9 + i + f.phase) * 0.025)
      const len = layer ? L * 0.93 : L
      const wid = (layer ? 0.3 : 0.37) * f.len * SIZE * (0.35 + 0.65 * o)
      drawPetal(ctx, len, wid, P, f, layer === 1)
      ctx.restore()
    }
  }
  const cg = ctx.createRadialGradient(0, 0, 0, 0, 0, f.len * 0.16)
  cg.addColorStop(0, "#d8f08a")
  cg.addColorStop(1, "rgba(216,240,138,0)")
  ctx.fillStyle = cg
  ctx.beginPath()
  ctx.arc(0, 0, f.len * 0.16, 0, Math.PI * 2)
  ctx.fill()
  const s = smooth(0.55, 1, o)
  if (s > 0) {
    ctx.globalAlpha *= s
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3 + Math.PI / 6 + f.stamenJit[i]
      const sl = f.len * 0.55 * s
      const x = Math.cos(a) * sl
      const y = Math.sin(a) * sl
      ctx.beginPath()
      ctx.moveTo(0, 0)
      ctx.lineTo(x, y)
      ctx.strokeStyle = "#d6e8a0"
      ctx.lineWidth = 1.4
      ctx.stroke()
      ctx.save()
      ctx.translate(x, y)
      ctx.rotate(a + Math.PI / 2)
      ctx.fillStyle = "#c4501a"
      ctx.beginPath()
      ctx.ellipse(0, 0, 4, 2, 0, 0, Math.PI * 2)
      ctx.fill()
      ctx.restore()
    }
  }
  ctx.restore()
}

// Funda roz care leaga tulpinile
function drawBow(ctx: Ctx, g: number, t: number) {
  if (g <= 0) return
  const wob = Math.sin(t * 1.6) * 0.04
  ctx.save()
  ctx.translate(TIE.x, TIE.y)
  ctx.scale(g, g)
  // banda din jurul tulpinilor
  ctx.fillStyle = "#c2185b"
  ctx.fillRect(-26, -7, 52, 14)
  for (const side of [-1, 1]) {
    ctx.save()
    ctx.rotate(side * (0.22 + wob))
    ctx.beginPath()
    ctx.moveTo(0, 0)
    ctx.bezierCurveTo(side * 28, -46, side * 84, -30, side * 72, 4)
    ctx.bezierCurveTo(side * 62, 24, side * 22, 12, 0, 0)
    ctx.fillStyle = "#d81b60"
    ctx.fill()
    // interiorul buclei, mai deschis
    ctx.beginPath()
    ctx.moveTo(side * 10, -2)
    ctx.bezierCurveTo(side * 30, -30, side * 66, -20, side * 60, 0)
    ctx.bezierCurveTo(side * 52, 10, side * 26, 6, side * 10, -2)
    ctx.fillStyle = "#f06292"
    ctx.fill()
    ctx.restore()
    // codite
    ctx.beginPath()
    ctx.moveTo(0, 4)
    ctx.quadraticCurveTo(side * 16, 44, side * 30 + Math.sin(t * 1.2 + side) * 3, 88)
    ctx.lineTo(side * 18, 92)
    ctx.quadraticCurveTo(side * 6, 48, 0, 8)
    ctx.fillStyle = "#c2185b"
    ctx.fill()
  }
  ctx.fillStyle = "#ec407a"
  ctx.beginPath()
  ctx.ellipse(0, 0, 13, 11, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
}

function drawScene(ctx: Ctx, s: Scene, t: number) {
  for (const b of s.blades) drawBlade(ctx, b, smooth(b.delay, b.delay + 1.6, t))
  for (const gy of s.gyps) drawGyps(ctx, gy, smooth(gy.delay, gy.delay + 0.8, t))
  for (const f of s.flowers) drawStem(ctx, f, smooth(0.2 + f.delay, 2.8 + f.delay, t))
  for (const f of s.flowers) {
    const budT = 3.0 + f.delay
    const openT = 4.9 + f.delay * 1.4
    const b = smooth(budT, budT + 1.3, t)
    const o = f.bud ? 0 : smooth(openT, openT + 1.8, t)
    drawBud(ctx, f, b, 1 - smooth(0, 0.35, o))
    drawLily(ctx, f, o, t)
  }
  drawBow(ctx, easeOutBack(smooth(6.5, 7.6, t)), t)
}

export function LilyBouquet() {
  const holder = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const el = holder.current
    const screen = canvasRef.current
    if (!el || !screen) return
    const sctx = screen.getContext("2d")
    const buf = document.createElement("canvas")
    const bctx = buf.getContext("2d", { willReadFrequently: true })
    if (!sctx || !bctx) return

    const scene = buildScene()
    let W = 0
    let H = 0
    let dpr = 1
    let cols = 0
    let rows = 0
    let scale = 1
    let offX = 0
    let offY = 0
    // Caractere mici = mai mult detaliu, crinii se disting unul de altul.
    // Pe telefon buchetul e mai ingust, asa ca folosim caractere si mai mici.
    let CELL_W = 4
    let CELL_H = 6

    const resize = () => {
      dpr = window.devicePixelRatio || 1
      W = el.clientWidth
      H = el.clientHeight
      CELL_W = W < 520 ? 3 : 4
      CELL_H = W < 520 ? 5 : 6
      screen.width = W * dpr
      screen.height = H * dpr
      cols = Math.ceil(W / CELL_W)
      rows = Math.ceil(H / CELL_H)
      buf.width = cols
      buf.height = rows
      scale = Math.min(W / SCENE_W, H / SCENE_H) * 0.97
      offX = (W - SCENE_W * scale) / 2
      offY = (H - SCENE_H * scale) / 2
    }
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(el)

    let start: number | null = null
    let visible = false
    let arrived = false
    let raf = 0

    const frame = (now: number) => {
      raf = 0
      if (!visible) return
      // pana ajunge jos la buchet, ramane la inceputul animatiei
      if (start === null && arrived) start = now
      const t = start === null ? 0 : (now - start) / 1000

      bctx.setTransform(1, 0, 0, 1, 0, 0)
      bctx.clearRect(0, 0, cols, rows)
      bctx.setTransform(scale / CELL_W, 0, 0, scale / CELL_H, offX / CELL_W, offY / CELL_H)
      drawScene(bctx, scene, t)
      const data = bctx.getImageData(0, 0, cols, rows).data

      sctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      sctx.globalAlpha = 1
      sctx.clearRect(0, 0, W, H)
      sctx.font = `bold ${CELL_H}px "Courier New", monospace`
      sctx.textBaseline = "top"

      for (const s of scene.stars) {
        const cx = Math.floor(s.u * cols)
        const cy = Math.floor(s.v * rows)
        if (data[(cy * cols + cx) * 4 + 3] > 20) continue
        sctx.globalAlpha = Math.max(0, Math.sin(t * s.sp + s.ph)) * 0.6
        sctx.fillStyle = "#e8e4d8"
        sctx.fillText(s.ch, cx * CELL_W, cy * CELL_H)
      }

      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const i = (y * cols + x) * 4
          const a = data[i + 3]
          if (a < 28) continue
          const r = data[i]
          const g = data[i + 1]
          const b = data[i + 2]
          const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255
          let idx = Math.floor(lum * (a / 255) * RAMP.length * 1.15)
          if (a > 150) idx = Math.max(idx, 4)
          idx = Math.min(RAMP.length - 1, idx)
          sctx.globalAlpha = Math.min(1, a / 120)
          sctx.fillStyle = `rgb(${Math.min(255, r * 1.2 + 18) | 0},${Math.min(255, g * 1.2 + 18) | 0},${Math.min(255, b * 1.2 + 18) | 0})`
          sctx.fillText(RAMP[idx], x * CELL_W, y * CELL_H)
        }
      }
      raf = requestAnimationFrame(frame)
    }

    // Animatia ruleaza doar cat buchetul e pe ecran; infloreste abia cand e aproape tot pe ecran
    const io = new IntersectionObserver(
      (entries) => {
        const e = entries[entries.length - 1]
        visible = e.isIntersecting
        if (e.intersectionRatio >= 0.7) arrived = true
        if (visible && !raf) raf = requestAnimationFrame(frame)
      },
      { threshold: [0, 0.15, 0.7] },
    )
    io.observe(el)

    const restart = () => {
      start = null
    }
    screen.addEventListener("click", restart)

    return () => {
      io.disconnect()
      ro.disconnect()
      screen.removeEventListener("click", restart)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [])

  return (
    <div ref={holder} className="relative w-full max-w-2xl mx-auto h-full">
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full cursor-pointer"
        aria-label="Un buchet bogat de crini colorați, legat cu o fundă roz, care înflorește; atinge-l ca să înflorească din nou"
        role="img"
      />
    </div>
  )
}
