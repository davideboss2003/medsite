"use client"

import { useEffect, useRef } from "react"

// Crin din particule, portat din lilyum.py. Fiecare parte a florii e un nor de puncte;
// punctele se aduna intr-un buffer (unde se suprapun, lumina se aduna => miez alb),
// apoi peste se pune un glow difuz. Floarea e aplecata spre stanga; cu `mirror`
// priveste spre dreapta, ca doi crini sa se uite unul la celalalt.

// Spatiul modelului (ca in scriptul original) si fereastra decupata din el
const GROUND_Y = 785
const X0 = 470
const HEAD_Y = 330
const PETAL_LEN = 175
const VIEW_TILT = 0.42
const HEAD_TILT = -0.95 // cat se apleaca floarea spre stanga (radiani)
const LEAN = -70 // cat se curbeaza tulpina spre stanga, la varf
const VIEW = { x: 40, y: 70, w: 620, h: 740 }

const T_STEM: [number, number] = [0.2, 3.2]
const T_BUD: [number, number] = [3.0, 4.8]
const T_OPEN: [number, number] = [5.0, 9.0]

const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v))
const smooth = (a: number, b: number, t: number) => {
  const x = clamp((t - a) / (b - a))
  return x * x * (3 - 2 * x)
}

function makeRng(seed: number) {
  let s = seed >>> 0
  const random = () => {
    s = (s + 0x6d2b79f5) >>> 0
    let t = s
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
  const normal = () => Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(2 * Math.PI * random())
  return { random, normal }
}

type Petal = { phi: number; inner: boolean; u: Float32Array; v: Float32Array; spot: Uint8Array }
type Leaf = { s0: number; side: number; L: number; ang: number; wid: number; u: Float32Array; v: Float32Array }

function buildLily(seed: number) {
  const { random, normal } = makeRng(seed)
  const edgeV = (p: number, lo: number) =>
    random() < p ? (random() < 0.5 ? -1 : 1) * (lo + random() * (1 - lo)) : random() * 2 - 1

  const stemN = 2200
  const stem = { s: new Float32Array(stemN), off: new Float32Array(stemN) }
  for (let i = 0; i < stemN; i++) {
    stem.s[i] = random()
    stem.off[i] = normal()
  }

  const leafDefs = [
    [0.1, -1, 95, 1.1, 25],
    [0.17, 1, 102, 1.05, 26],
    [0.33, -1, 86, 0.98, 22],
    [0.41, 1, 82, 0.95, 21],
    [0.56, -1, 64, 0.88, 17],
    [0.63, 1, 58, 0.85, 15],
  ]
  const leaves: Leaf[] = leafDefs.map(([s0, side, L, ang, wid]) => {
    const n = 1100
    const u = new Float32Array(n)
    const v = new Float32Array(n)
    for (let i = 0; i < n; i++) {
      u[i] = random() ** 0.85
      v[i] = edgeV(0.25, 0.9)
    }
    return { s0, side, L, ang, wid, u, v }
  })

  const petals: Petal[] = []
  for (let i = 0; i < 6; i++) {
    const n = 3200
    const u = new Float32Array(n)
    const v = new Float32Array(n)
    const spot = new Uint8Array(n)
    for (let k = 0; k < n; k++) {
      u[k] = random() ** 0.75
      v[k] = edgeV(0.22, 0.88)
      spot[k] = random() < 0.07 && u[k] > 0.15 && u[k] < 0.6 && Math.abs(v[k]) < 0.6 ? 1 : 0
    }
    petals.push({ phi: (i * Math.PI) / 3 + 0.35, inner: i % 2 === 1, u, v, spot })
  }

  const stamens = Array.from({ length: 6 }, (_, j) => ({
    phi: (j * Math.PI) / 3 + 0.9 + (random() * 0.4 - 0.2),
    l: 0.55 + random() * 0.13,
    anther: Array.from({ length: 40 }, () => [normal(), normal()]),
  }))
  const pollen = Array.from({ length: 50 }, () => ({
    x: random() * 240 - 120,
    ph: random(),
    sp: 0.05 + random() * 0.07,
  }))
  const core = Array.from({ length: 260 }, () => [normal() * 4, normal() * 3])

  return { stem, leaves, petals, stamens, pollen, core }
}

type Lily = ReturnType<typeof buildLily>

// --------------------------------------------------------------------------
// Bufferul: aduna culorile punctelor, in coordonate de model mapate la pixeli
class Splat {
  w: number
  h: number
  sc: number
  r: Float32Array
  g: Float32Array
  b: Float32Array
  constructor(w: number, h: number) {
    this.w = w
    this.h = h
    this.sc = w / VIEW.w
    this.r = new Float32Array(w * h)
    this.g = new Float32Array(w * h)
    this.b = new Float32Array(w * h)
  }
  clear() {
    this.r.fill(0)
    this.g.fill(0)
    this.b.fill(0)
  }
  add(x: number, y: number, cr: number, cg: number, cb: number, k: number) {
    const px = ((x - VIEW.x) * this.sc + Math.random() - 0.5) | 0
    const py = ((y - VIEW.y) * this.sc + Math.random() - 0.5) | 0
    if (px < 0 || py < 0 || px >= this.w || py >= this.h) return
    const i = py * this.w + px
    this.r[i] += cr * k
    this.g[i] += cg * k
    this.b[i] += cb * k
  }
}

const stemX = (s: number, t: number) => X0 + 14 * Math.sin(s * 3 + 0.5) * s + (LEAN + 6 * Math.sin(t * 0.9)) * s * s
const stemY = (s: number) => GROUND_Y - s * (GROUND_Y - HEAD_Y)

// 3D -> ecran: floarea e aplecata (HEAD_TILT) si o privim putin de sus (VIEW_TILT)
const cT = Math.cos(HEAD_TILT)
const sT = Math.sin(HEAD_TILT)
const cV = Math.cos(VIEW_TILT)
const sV = Math.sin(VIEW_TILT)
function project(x3: number, y3: number, z3: number, cx: number, cy: number, out: number[]) {
  const x = x3 * cT + z3 * sT
  const z = -x3 * sT + z3 * cT
  out[0] = cx + x
  out[1] = cy - z * cV + y3 * sV
}

function drawLily(sp: Splat, lily: Lily, t: number) {
  const g = smooth(...T_STEM, t)
  const bud = smooth(...T_BUD, t)
  const o = smooth(...T_OPEN, t)
  // intensitatea per punct se scaleaza cu aria unui pixel, ca luminozitatea sa nu depinda de rezolutie
  const area = sp.sc * sp.sc
  const kk = (k: number) => k * area

  // tulpina
  const { s: ss, off } = lily.stem
  for (let i = 0; i < ss.length; i++) {
    const s = ss[i]
    if (s > g) continue
    const o2 = off[i]
    const x = stemX(s, t) + o2 * (1.4 + (1 - s) * 1.2)
    const core = Math.abs(o2) < 0.5
    sp.add(x, stemY(s), core ? 150 : 75, core ? 255 : 225, core ? 190 : 140, kk(0.55))
  }

  // frunzele
  for (const lf of lily.leaves) {
    let lg = clamp((g - lf.s0) * 2.5)
    if (lg <= 0.01) continue
    lg = 1 - (1 - lg) ** 2
    const L = lf.L * lg
    const bx = stemX(lf.s0, t)
    const by = stemY(lf.s0)
    const dx = lf.side * Math.sin(lf.ang)
    const dy = -Math.cos(lf.ang)
    for (let i = 0; i < lf.u.length; i++) {
      const u = lf.u[i]
      const v = lf.v[i]
      const cx = bx + dx * u * L
      const cy = by + dy * u * L + 0.25 * L * u * u
      const w = lf.wid * lg * Math.sin(Math.PI * u) ** 0.8 * (1 - 0.3 * u)
      const av = Math.abs(v)
      const x = cx - dy * v * w * 0.5
      const y = cy + dx * v * w * 0.5
      if (av < 0.08) sp.add(x, y, 180, 255, 215, kk(0.5))
      else if (av > 0.88) sp.add(x, y, 130, 250, 190, kk(0.5))
      else sp.add(x, y, 70, 215, 150, kk(0.5))
    }
  }

  if (bud <= 0) return

  // floarea
  const cx = stemX(1, t)
  const cy = HEAD_Y
  const eo = o * o * (3 - 2 * o)
  const L = 44 * bud + (PETAL_LEN - 44) * eo
  const theta0 = 1.4 - 0.85 * eo
  const curl = 1.15 * eo
  const breathe = 1 + 0.015 * Math.sin(t * 1.5) * eo
  const pt = [0, 0]
  const STEPS = 48
  const rc = new Float32Array(STEPS)
  const zc = new Float32Array(STEPS)

  for (const p of lily.petals) {
    const Lp = L * (p.inner ? 0.93 : 1) * breathe
    // linia centrala a petalei: porneste aproape vertical si se curbeaza spre exterior
    let r = 0
    let z = 0
    for (let k = 0; k < STEPS; k++) {
      rc[k] = r
      zc[k] = z
      const th = theta0 - curl * (k / (STEPS - 1)) ** 1.6
      r += (Math.cos(th) * Lp) / (STEPS - 1)
      z += (Math.sin(th) * Lp) / (STEPS - 1)
    }
    const wmax = Lp * (p.inner ? 0.25 : 0.31) * (0.75 + 0.25 * eo)
    const phi = p.phi + 0.03 * Math.sin(t * 0.8 + p.phi) * eo
    const cph = Math.cos(phi)
    const sph = Math.sin(phi)
    const fade = Math.min(1, bud * 1.5)
    for (let i = 0; i < p.u.length; i++) {
      const u = p.u[i]
      const v = p.v[i]
      const f = u * (STEPS - 1)
      const k0 = Math.min(STEPS - 2, f | 0)
      const fr = f - k0
      const rr = rc[k0] + (rc[k0 + 1] - rc[k0]) * fr
      const zz = zc[k0] + (zc[k0 + 1] - zc[k0]) * fr
      const w = wmax * Math.sin(Math.PI * u ** 0.75) ** 0.9
      const x3 = rr * cph - v * w * 0.5 * sph
      const y3 = rr * sph + v * w * 0.5 * cph
      const z3 = zz + 0.12 * w * v * v
      project(x3, y3, z3, cx, cy, pt)

      // alb-roz la baza -> magenta -> varf deschis; marginile mai albe
      let a = Math.min(1, u / 0.45)
      let cr = 255 + (228 - 255) * a
      let cg = 240 + (88 - 240) * a
      let cb = 250 + (192 - 250) * a
      a = clamp((u - 0.8) / 0.2)
      cr += (250 - cr) * a
      cg += (175 - cg) * a
      cb += (228 - cb) * a
      if (Math.abs(v) > 0.85) {
        cr += (255 - cr) * 0.55
        cg += (245 - cg) * 0.55
        cb += (252 - cb) * 0.55
      }
      if (p.spot[i]) {
        cr = 140
        cg = 35
        cb = 110
      }
      a = (1 - eo) * 0.55 // bobocul e mai alb
      cr += (255 - cr) * a
      cg += (245 - cg) * a
      cb += (250 - cb) * a
      const depth = 0.72 + 0.28 * clamp(y3 / (PETAL_LEN * 0.6) + 0.5)
      sp.add(pt[0], pt[1], cr, cg, cb, kk(0.48 * depth * fade))
    }
  }

  // centrul
  for (const [dx, dy] of lily.core) {
    project(dx, dy, 0, cx, cy, pt)
    sp.add(pt[0], pt[1], 255, 235, 240, kk(0.5 * bud))
  }

  // stamine + pistil
  const st = smooth(0.45, 1, o)
  if (st <= 0) return
  const FIL = 90
  const filament = (Ls: number, th0: number, dth: number, ph: number, cr: number, cg: number, cb: number, k: number) => {
    let r = 0
    let z = 0
    const c = Math.cos(ph)
    const s = Math.sin(ph)
    for (let i = 0; i < FIL; i++) {
      const th = th0 - dth * (i / (FIL - 1))
      r += (Math.cos(th) * Ls) / FIL
      z += (Math.sin(th) * Ls) / FIL
      project(r * c, r * s, z, cx, cy, pt)
      sp.add(pt[0], pt[1], cr, cg, cb, k)
    }
    return [pt[0], pt[1]]
  }
  lily.stamens.forEach((sm, j) => {
    const [ax, ay] = filament(PETAL_LEN * sm.l * st, 1.25, 0.55, sm.phi + 0.04 * Math.sin(t * 1.1 + j), 240, 215, 235, kk(0.55 * st))
    for (const [nx, ny] of sm.anther) sp.add(ax + nx * 2.6, ay + ny * 1.6, 255, 140, 45, kk(0.9 * st))
  })
  const [px, py] = filament(PETAL_LEN * 0.7 * st, 1.45, 0.35, 1.9, 200, 255, 205, kk(0.5 * st))
  for (let i = 0; i < 30; i++) sp.add(px + (Math.random() - 0.5) * 5, py + (Math.random() - 0.5) * 5, 210, 255, 210, kk(0.8 * st))

  // polen care se ridica incet, in directia in care priveste floarea
  for (const pl of lily.pollen) {
    const k = (t * pl.sp + pl.ph) % 1
    sp.add(cx + pl.x * (0.3 + k) - k * 90, cy - 40 - k * 240, 255, 190, 120, kk(0.6 * st * Math.sin(Math.PI * k)))
  }
}

export function ParticleLily({ mirror = false, seed = 3, label }: { mirror?: boolean; seed?: number; label: string }) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const wrap = wrapRef.current
    const canvas = canvasRef.current
    if (!wrap || !canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const lily = buildLily(seed)
    const buf = document.createElement("canvas")
    const bctx = buf.getContext("2d")!
    const glow = document.createElement("canvas")
    const gctx = glow.getContext("2d")!
    let sp: Splat | null = null
    let img: ImageData | null = null

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const cw = wrap.clientWidth
      const ch = wrap.clientHeight
      if (!cw || !ch) return
      canvas.width = Math.round(cw * dpr)
      canvas.height = Math.round(ch * dpr)
      // bufferul de particule are rezolutie fixa (pastreaza aspectul ferestrei), ca densitatea sa arate ca in original
      const bw = Math.min(Math.round(cw * Math.min(dpr, 1.5)), 520)
      const bh = Math.round((bw * VIEW.h) / VIEW.w)
      buf.width = bw
      buf.height = bh
      glow.width = Math.max(1, Math.round(bw / 6))
      glow.height = Math.max(1, Math.round(bh / 6))
      sp = new Splat(bw, bh)
      img = bctx.createImageData(bw, bh)
    }
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(wrap)

    let raf = 0
    let visible = false
    let arrived = false
    let start = -1
    let last = 0

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame)
      if (!sp || !img) return
      // infloreste abia cand crinul e aproape tot pe ecran, adica a ajuns la reteta
      if (start < 0 && arrived) start = now
      const t = start < 0 ? 0 : (now - start) / 1000
      // dupa ce a inflorit, ajung ~30 de cadre pe secunda pentru leganat si polen
      if (t > 10 && now - last < 32) return
      last = now

      sp.clear()
      drawLily(sp, lily, t)
      const d = img.data
      const { r, g, b } = sp
      for (let i = 0, j = 0; i < r.length; i++, j += 4) {
        const cr = Math.min(255, r[i])
        const cg = Math.min(255, g[i])
        const cb = Math.min(255, b[i])
        const m = Math.max(cr, cg, cb)
        if (m < 1) {
          d[j + 3] = 0
          continue
        }
        const s = 255 / m
        d[j] = cr * s
        d[j + 1] = cg * s
        d[j + 2] = cb * s
        d[j + 3] = m
      }
      bctx.putImageData(img, 0, 0)

      // glow: copie micsorata si marita la loc, sub punctele clare
      gctx.clearRect(0, 0, glow.width, glow.height)
      gctx.drawImage(buf, 0, 0, glow.width, glow.height)
      const cw = canvas.width
      const ch = canvas.height
      // fereastra pastreaza proportiile modelului, lipita de jos si centrata
      const scale = Math.min(cw / buf.width, ch / buf.height)
      const dw = buf.width * scale
      const dh = buf.height * scale
      const dx = (cw - dw) / 2
      const dy = ch - dh
      ctx.clearRect(0, 0, cw, ch)
      ctx.imageSmoothingEnabled = true
      ctx.globalCompositeOperation = "source-over"
      ctx.globalAlpha = 0.9
      ctx.drawImage(glow, dx, dy, dw, dh)
      ctx.globalCompositeOperation = "lighter"
      ctx.globalAlpha = 1
      ctx.drawImage(buf, dx, dy, dw, dh)
      ctx.globalCompositeOperation = "source-over"
    }

    const io = new IntersectionObserver(
      (entries) => {
        const e = entries[entries.length - 1]
        if (e.intersectionRatio >= 0.6) arrived = true
        if (e.isIntersecting && !visible) {
          visible = true
          raf = requestAnimationFrame(frame)
        } else if (!e.isIntersecting && visible) {
          visible = false
          cancelAnimationFrame(raf)
        }
      },
      { threshold: [0, 0.2, 0.6] },
    )
    io.observe(wrap)

    const restart = () => {
      start = -1
    }
    wrap.addEventListener("click", restart)

    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
      ro.disconnect()
      wrap.removeEventListener("click", restart)
    }
  }, [seed])

  return (
    <div ref={wrapRef} className="relative w-full h-full cursor-pointer">
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={label}
        className="absolute inset-0 w-full h-full"
        style={mirror ? { transform: "scaleX(-1)" } : undefined}
      />
    </div>
  )
}
