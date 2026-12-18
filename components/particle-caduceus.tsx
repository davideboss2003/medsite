"use client"

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react"

// Caduceul din flori, de Craciun: toiagul e o tulpina pe care urca flori, in varf infloreste un crin,
// doi serpi facuti din lanturi de flori (unul rosu ca o craciunita, unul alb ca zapada) se incolacesc
// pe el, aripile sunt din petale de crin, iar in jur cresc braduti cu zapada si stea.
// Pe braduti apar globurile (butoane HTML, puse de componenta parinte in punctele `anchors`).
// Aceeasi tehnica ca la crini si la balanta: punctele se aduna intr-un buffer, peste se pune un glow difuz.

export const W = 800
export const H = 820
const SX = 400 // axa toiagului
const STAFF_TOP = 190
const STAFF_BOTTOM = 770
const GROUND_Y = 772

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

// bradutii: pozitie, inaltime, cate globuri tin si cand incep sa creasca
const TREES = [
  { x: 128, base: 790, h: 340, balls: 3, t0: 1.0 },
  { x: 262, base: 800, h: 200, balls: 2, t0: 1.5 },
  { x: 40, base: 806, h: 160, balls: 2, t0: 1.9 },
  { x: 672, base: 790, h: 340, balls: 3, t0: 1.2 },
  { x: 538, base: 800, h: 200, balls: 2, t0: 1.7 },
  { x: 760, base: 806, h: 160, balls: 2, t0: 2.1 },
]

// locurile globurilor, in ordine; parintele pune cate un glob in fiecare
export const ANCHORS: { x: number; y: number }[] = TREES.flatMap((tr) => {
  const hw = tr.h * 0.42
  const spots =
    tr.balls === 3
      ? [
          [-0.48, 0.16],
          [0.44, 0.34],
          [-0.18, 0.54],
        ]
      : [
          [-0.32, 0.2],
          [0.26, 0.46],
        ]
  return spots.map(([fx, fy]) => ({ x: tr.x + fx * hw * (1 - fy), y: tr.base - 16 - fy * tr.h * 0.88 }))
})

const BUILD_END = 4.8

class Cloud {
  x: number[] = []
  y: number[] = []
  tb: number[] = []
  k: number[] = []
  c: number[] = [] // index de culoare
  push(x: number, y: number, tb: number, k: number, c: number) {
    this.x.push(x)
    this.y.push(y)
    this.tb.push(tb)
    this.k.push(k)
    this.c.push(c)
  }
}

// paleta: 0 auriu, 1 alb-auriu, 2 verde, 3 zapada / alb, 4 trunchi, 5 stea / polen, 6 roz
const PALETTE: [number, number, number][] = [
  [255, 200, 110],
  [255, 238, 205],
  [70, 190, 120],
  [235, 240, 255],
  [170, 110, 70],
  [255, 220, 90],
  [255, 140, 185],
]

// un sarpe = un lant de flori de-a lungul corpului; fiecare floare are 5 petale
type Snake = {
  phase: number
  base: [number, number, number] // culoarea petalelor la mijloc
  tip: [number, number, number] // culoarea varfurilor de petala
  blossoms: { s: number; rot: number }[]
  petal: { u: Float32Array; w: Float32Array; i: Uint8Array }
}

function build(seed: number) {
  const { random, normal } = makeRng(seed)
  const st = new Cloud()

  // zapada de jos: o movila larga
  for (let i = 0; i < 6500; i++) {
    const x = random() * (W + 60) - 30
    const top = GROUND_Y - 22 * Math.exp(-(((x - SX) / 260) ** 2)) - 8 * Math.sin(x / 45)
    const d = Math.abs(normal()) * 26
    st.push(x, top + d, 0.1 + random() * 0.6, d < 3 ? 1.2 : 0.55, 3)
  }

  // codita crinului, de la varful toiagului pana la floare
  for (let i = 0; i < 260; i++) {
    const y = 148 + random() * 50
    st.push(SX + normal() * 1.2, y, 2.2, 0.9, 2)
  }
  // toiagul: o tulpina aurie subtire, cu o vita verde rasucita in jurul ei
  const staffTb = (y: number) => 0.4 + ((STAFF_BOTTOM - y) / (STAFF_BOTTOM - STAFF_TOP)) * 1.6
  for (let i = 0; i < 3200; i++) {
    const y = STAFF_TOP + 20 + random() * (STAFF_BOTTOM - STAFF_TOP - 20)
    let v = random() * 2 - 1
    const edge = random() < 0.4
    if (edge) v = random() < 0.5 ? -1 : 1
    st.push(SX + v * 3.5, y, staffTb(y), edge ? 1.2 : 0.7, 0)
  }
  for (let i = 0; i < 2600; i++) {
    const y = STAFF_TOP + 30 + random() * (STAFF_BOTTOM - STAFF_TOP - 30)
    const a = y / 11
    st.push(SX + Math.sin(a) * 7 + normal() * 0.6, y + normal() * 0.6, staffTb(y), 0.8, 2)
  }
  // flori mici si frunze care urca pe toiag, alternand partile
  for (let y = STAFF_BOTTOM - 30, j = 0; y > STAFF_TOP + 40; y -= 24, j++) {
    const side = j % 2 ? 1 : -1
    const cx = SX + side * 10
    const pink = j % 3 === 0
    for (let i = 0; i < 70; i++) {
      const petal = i % 5
      const ang = (petal / 5) * Math.PI * 2 + j
      const u = Math.sqrt(random())
      const w = (random() * 2 - 1) * Math.sin(Math.PI * u) * 2.4
      const r = u * 6.5
      const x = cx + Math.cos(ang) * r - Math.sin(ang) * w
      const yy = y + Math.sin(ang) * r + Math.cos(ang) * w
      st.push(x, yy, staffTb(y) + 0.3, u > 0.75 ? 1.3 : 0.8, pink ? 6 : 3)
    }
    for (let i = 0; i < 6; i++) st.push(cx + normal(), y + normal(), staffTb(y) + 0.3, 1.6, 5)
    // o frunza de partea cealalta
    for (let i = 0; i < 40; i++) {
      const u = random()
      const w = (random() * 2 - 1) * Math.sin(Math.PI * u) * 2.6
      st.push(SX - side * (4 + u * 14), y + 8 - u * 5 + w, staffTb(y) + 0.2, 0.9, 2)
    }
  }

  // bradutii: trei randuri de crengi, zapada pe margini, trunchi si stea
  TREES.forEach((tr) => {
    const hw = tr.h * 0.42
    const n = Math.round(tr.h * 13)
    for (let i = 0; i < n; i++) {
      const tier = Math.floor(random() * 3)
      const top = tr.base - 18 - tr.h * (0.98 - tier * 0.24)
      const bottom = tr.base - 18 - tr.h * (0.42 - tier * 0.21)
      const f = Math.sqrt(random())
      const y = top + (bottom - top) * f
      const half = hw * (0.55 + tier * 0.22) * f
      let u = random() * 2 - 1
      const edge = random() < 0.28
      if (edge) u = random() < 0.5 ? -1 : 1
      const x = tr.x + u * half
      // zapada pe marginea de sus a fiecarei crengi si pe varfuri
      const snowy = edge && random() < 0.55
      const tb = tr.t0 + ((tr.base - y) / tr.h) * 1.2 // creste de jos in sus
      st.push(x, y + (snowy ? -1.5 : 0), tb, snowy ? 1.3 : edge ? 1.0 : 0.55, snowy ? 3 : 2)
    }
    for (let i = 0; i < 160; i++) st.push(tr.x + (random() - 0.5) * 12, tr.base - 18 + random() * 16, tr.t0, 0.9, 4)
    // steaua din varf
    for (let i = 0; i < 120; i++) {
      const a = random() * Math.PI * 2
      const spike = 0.5 + 0.5 * Math.abs(Math.cos(2.5 * a))
      const r = 9 * spike * Math.sqrt(random())
      st.push(tr.x + Math.cos(a) * r, tr.base - 18 - tr.h * 0.99 + Math.sin(a) * r, tr.t0 + 1.3, 1.4, 5)
    }
  })

  // cei doi serpi: flori dese de-a lungul corpului, de la coada (s = 0) la cap (s = 1)
  const PN = 110
  const snake = (phase: number, base: [number, number, number], tip: [number, number, number]): Snake => {
    const blossoms: Snake["blossoms"] = []
    for (let s = 0; s < 0.975; s += 0.017) blossoms.push({ s, rot: random() * Math.PI * 2 })
    const petal = { u: new Float32Array(PN), w: new Float32Array(PN), i: new Uint8Array(PN) }
    for (let j = 0; j < PN; j++) {
      petal.u[j] = Math.sqrt(random())
      petal.w[j] = random() < 0.35 ? (random() < 0.5 ? -1 : 1) : random() * 2 - 1
      petal.i[j] = j % 5
    }
    return { phase, base, tip, blossoms, petal }
  }
  const snakes = [snake(0, [225, 30, 60], [255, 120, 140]), snake(Math.PI, [235, 242, 255], [170, 205, 255])]

  // aripile: pene in trei randuri, pornind din varful toiagului
  type Feather = { side: number; ang: number; len: number; row: number; pts: Float32Array }
  const feathers: Feather[] = []
  for (const side of [-1, 1]) {
    for (let row = 0; row < 3; row++) {
      const count = 7 - row
      for (let j = 0; j < count; j++) {
        const ang = -0.25 + (j / (count - 1)) * 1.05 + row * 0.12 // de la orizontala spre in sus
        const len = (150 - row * 35) * (0.65 + 0.35 * Math.sin(Math.PI * (0.25 + 0.6 * (j / (count - 1)))))
        // fiecare pana e o petala de crin: ingusta la baza, lata la mijloc, ascutita la varf
        const pts = new Float32Array(300 * 2)
        for (let i = 0; i < 300; i++) {
          const u = random() ** 0.8
          const w = Math.sin(Math.PI * u ** 0.75) ** 0.9 * (13 - row * 2)
          pts[i * 2] = u
          pts[i * 2 + 1] = (random() < 0.3 ? (random() < 0.5 ? -1 : 1) : random() * 2 - 1) * w
        }
        feathers.push({ side, ang, len, row, pts })
      }
    }
  }

  // petale roz care cad incet, pe langa fulgi
  const fallingPetals = Array.from({ length: 36 }, () => ({ x: 120 + random() * 560, ph: random(), sp: 0.03 + random() * 0.04, sway: random() * 6.28 }))

  const flakes = Array.from({ length: 90 }, () => ({ x: random() * W, ph: random(), sp: 0.04 + random() * 0.06, sway: random() * 6.28, r: random() }))
  const stars = Array.from({ length: 90 }, () => ({ x: random() * W, y: random() * H * 0.7, sp: 0.6 + random() * 1.6, ph: random() * 6.28 }))

  return { st, snakes, feathers, flakes, stars, fallingPetals }
}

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
    this.sc = w / W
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
    const px = (x * this.sc + Math.random() - 0.5) | 0
    const py = (y * this.sc + Math.random() - 0.5) | 0
    if (px < 0 || py < 0 || px >= this.w || py >= this.h) return
    const i = py * this.w + px
    this.r[i] += cr * k
    this.g[i] += cg * k
    this.b[i] += cb * k
  }
}

type Scene = ReturnType<typeof build>

// unde e serpele la "s" (0 = coada jos, 1 = capul sus): spirala in jurul toiagului
const SNAKE_BOTTOM = 712
const SNAKE_TOP = 318
const TURNS = 2.25
function snakeAt(s: number, phase: number, t: number) {
  const th = Math.PI * 2 * TURNS * s + phase
  const amp = 74 * (1 - 0.3 * s) + 8
  const wob = Math.sin(t * 1.6 + s * 9) * 1.5
  return {
    x: SX + Math.sin(th) * (amp + wob),
    y: SNAKE_BOTTOM - s * (SNAKE_BOTTOM - SNAKE_TOP) + Math.cos(th) * 7,
    depth: Math.cos(th), // >0 in fata toiagului
    r: 3 + 9 * Math.sin(Math.PI * Math.min(1, s * 1.12)) ** 0.55,
  }
}

function draw(sp: Splat, sc: Scene, t: number) {
  const area = sp.sc * sp.sc
  const kk = (k: number) => k * area

  for (const s of sc.stars) {
    const tw = Math.max(0, Math.sin(t * s.sp + s.ph))
    if (tw > 0.05) sp.add(s.x, s.y, 220, 215, 255, kk(0.8 * tw))
  }

  const st = sc.st
  for (let i = 0; i < st.x.length; i++) {
    const f = clamp((t - st.tb[i]) / 0.35)
    if (f <= 0) continue
    const [r, g, b] = PALETTE[st.c[i]]
    sp.add(st.x[i], st.y[i], r, g, b, kk(0.42 * st.k[i] * f))
  }

  // serpii cresc de la coada spre cap, floare cu floare; partea din spatele toiagului e mai stinsa
  const grow = smooth(1.4, 3.8, t)
  for (const sn of sc.snakes) {
    const P = sn.petal
    for (const bl of sn.blossoms) {
      if (bl.s > grow) continue
      const p = snakeAt(bl.s, sn.phase, t)
      let vis = 0.35 + 0.65 * (p.depth + 1) / 2
      if (p.depth < 0 && Math.abs(p.x - SX) < 12) vis *= 0.12 // ascuns de toiag
      const pop = clamp((grow - bl.s) * 10) // fiecare floare se deschide cand ajunge corpul la ea
      const R = (p.r * 1.75 + 3) * pop
      const rot = bl.rot + t * 0.25
      for (let j = 0; j < P.u.length; j++) {
        const ang = rot + (P.i[j] * 2 * Math.PI) / 5
        const u = P.u[j]
        const along = u * R
        const across = P.w[j] * Math.sin(Math.PI * Math.min(1, u * 1.05)) * R * 0.45
        const x = p.x + Math.cos(ang) * along - Math.sin(ang) * across
        const y = p.y + (Math.sin(ang) * along + Math.cos(ang) * across) * 0.8
        const k = u * u
        const cr = sn.base[0] + (sn.tip[0] - sn.base[0]) * k
        const cg = sn.base[1] + (sn.tip[1] - sn.base[1]) * k
        const cb = sn.base[2] + (sn.tip[2] - sn.base[2]) * k
        sp.add(x, y, cr, cg, cb, kk(0.5 * vis * (Math.abs(P.w[j]) > 0.9 ? 1.5 : 1)))
      }
      // miezul auriu al fiecarei flori
      for (let j = 0; j < 5; j++) sp.add(p.x + (j % 3) - 1, p.y + ((j / 3) | 0), 255, 210, 100, kk(1.6 * vis * pop))
    }

    // gatul si capul: din capatul corpului, gatul urca si se intoarce spre toiag,
    // iar capul e un cap de sarpe vazut din profil, cu ochi, nara si limba despicata
    const head = smooth(3.5, 4.1, t)
    if (head > 0) {
      const p = snakeAt(1, sn.phase, t)
      const side = p.x > SX ? 1 : -1 // sarpele din dreapta priveste spre stanga si invers
      const sway = Math.sin(t * 1.4 + sn.phase) * 2
      // gatul: o curba de la capatul corpului pana la ceafa
      const nx0 = p.x
      const ny0 = p.y
      const nx1 = SX + side * 66
      const ny1 = 262 + sway
      for (let j = 0; j < 9; j++) {
        const u = j / 8
        const x = nx0 + (nx1 - nx0) * u + side * 14 * Math.sin(Math.PI * u)
        const y = ny0 + (ny1 - ny0) * u
        const R = 11 * head
        for (let k = 0; k < 70; k++) {
          const a = ((k % 5) / 5) * Math.PI * 2 + j
          const r = Math.sqrt(((k * 7919 + j * 131) % 997) / 997) * R
          sp.add(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.8, sn.base[0], sn.base[1], sn.base[2], kk(0.5))
        }
        sp.add(x, y, 255, 210, 100, kk(1.6 * head))
      }

      // capul: lat la ceafa, cu falca bombata, ingustat si rotunjit spre bot
      const L = 44 * head
      const dirx = -side // spre toiag
      const tilt = -0.18 // botul putin in sus
      const ct = Math.cos(tilt)
      const st2 = Math.sin(tilt)
      const half = (u: number) => (u < 0.38 ? 9 + 7 * Math.sin((u / 0.38) * (Math.PI / 2)) : 16 * Math.cos(((u - 0.38) / 0.62) * (Math.PI / 2.25)) + 3)
      const toWorld = (u: number, v: number) => {
        // u: de la ceafa (0) la bot (1); v: in sus (-) / in jos (+), in unitati de pixel
        const lx = u * L
        const ly = v - (u > 0.5 ? (u - 0.5) * 6 : 0) // fruntea coboara spre bot
        return [nx1 + dirx * (lx * ct - ly * st2), ny1 + lx * st2 * 0 + ly * ct - lx * 0.18]
      }
      for (let j = 0; j < 1500; j++) {
        const u = ((j * 7919) % 997) / 997
        const vv = (((j * 104729) % 991) / 991) * 2 - 1
        const edge = Math.abs(vv) > 0.9
        const h = half(u) * head
        const [x, y] = toWorld(u, vv * h * 0.75)
        // solzi: un model in romburi, mai deschis pe crestet
        const scale = 0.75 + 0.25 * Math.sin(u * 40) * Math.sin(vv * 9)
        const top = vv < -0.3 ? 1 : 0.7
        const k = u * 0.6
        sp.add(
          x,
          y,
          sn.base[0] + (sn.tip[0] - sn.base[0]) * k,
          sn.base[1] + (sn.tip[1] - sn.base[1]) * k,
          sn.base[2] + (sn.tip[2] - sn.base[2]) * k,
          kk((edge ? 1.3 : 0.5) * scale * top * head),
        )
      }
      // linia gurii, de la bot spre ceafa
      for (let j = 0; j < 40; j++) {
        const u = 0.45 + (j / 40) * 0.55
        const [x, y] = toWorld(u, 4 * head)
        sp.add(x, y, 255, 235, 230, kk(0.9 * head))
      }
      // ochiul: un inel auriu cu pupila verticala luminoasa in mijloc
      const [ex, ey] = toWorld(0.6, -5 * head)
      for (let j = 0; j < 40; j++) {
        const a = (j / 40) * Math.PI * 2
        sp.add(ex + Math.cos(a) * 4.2, ey + Math.sin(a) * 3.6, 255, 215, 90, kk(2.2 * head))
      }
      for (let j = 0; j < 6; j++) sp.add(ex, ey - 2.5 + j, 255, 250, 210, kk(2 * head))
      // nara
      const [nx, ny] = toWorld(0.9, -2 * head)
      sp.add(nx, ny, 255, 240, 200, kk(2 * head))
      // limba despicata, care iese din cand in cand
      const flick = Math.max(0, Math.sin(t * 2.6 + sn.phase)) * head
      const [tx, ty] = toWorld(1, 3 * head)
      for (let j = 0; j < 30; j++) {
        const u = j / 30
        const fork = u > 0.65 ? (j % 2 ? 1 : -1) * (u - 0.65) * 14 : 0
        sp.add(tx + dirx * u * 20 * flick, ty + fork * flick + u * 2, 255, 60, 95, kk(1.5 * flick))
      }
    }
  }

  // aripile se desfac din pozitia stransa (in jos, pe langa toiag) pana deschise
  const open = smooth(3.9, 4.9, t)
  if (open > 0) {
    const flap = Math.sin(t * 1.3) * 0.04 * open
    for (const fe of sc.feathers) {
      const ang = -1.35 + (fe.ang + 1.35) * open + flap
      const ca = Math.cos(ang)
      const sa = Math.sin(ang)
      const rx = SX + fe.side * 16
      const ry = 214 - fe.row * 4
      const L = fe.len * (0.4 + 0.6 * open)
      for (let i = 0; i < fe.pts.length; i += 2) {
        const u = fe.pts[i] * L
        const v = fe.pts[i + 1]
        // de-a lungul penei: spre exterior si in sus; v e grosimea ei
        const x = rx + fe.side * (u * ca - v * sa)
        const y = ry - (u * sa + v * ca)
        const pu = fe.pts[i]
        const edge = Math.abs(v) > (13 - fe.row * 2) * Math.sin(Math.PI * pu ** 0.75) ** 0.9 * 0.85
        const pink = Math.min(1, pu * 1.3)
        sp.add(x, y, 255, 245 - 110 * pink, 250 - 60 * pink, kk((edge ? 0.85 : 0.38) * open))
      }
    }
  }

  // in varful toiagului infloreste un crin, vazut din fata: sase petale, stamine aurii
  const lily = smooth(3.4, 4.6, t)
  if (lily > 0) {
    const e = lily * lily * (3 - 2 * lily)
    for (let j = 0; j < 1500; j++) {
      const pet = j % 6
      const u = Math.sqrt(((j * 7919) % 997) / 997)
      const v = (((j * 104729) % 991) / 991) * 2 - 1
      const ang = (pet / 6) * Math.PI * 2 + (pet % 2 ? 0.52 : 0) * 0 - Math.PI / 2 + Math.sin(t * 0.6) * 0.03
      const len = (pet % 2 ? 40 : 48) * e
      const along = u * len
      const across = v * Math.sin(Math.PI * Math.min(1, u * 1.05)) * 12 * e
      const curl = u * u * 6 * e
      const x = SX + Math.cos(ang) * along - Math.sin(ang) * across
      const y = 140 + Math.sin(ang) * along + Math.cos(ang) * across + curl
      const k = Math.min(1, u / 0.5)
      const spot = u > 0.25 && u < 0.55 && ((j * 31) % 17) === 0
      if (spot) sp.add(x, y, 150, 30, 90, kk(0.9 * e))
      else sp.add(x, y, 255, 245 - 140 * k, 250 - 70 * k, kk((Math.abs(v) > 0.9 ? 0.9 : 0.42) * e))
    }
    for (let j = 0; j < 6; j++) {
      const a = (j / 6) * Math.PI * 2 + 0.5
      for (let i = 0; i < 14; i++) {
        const u = i / 14
        sp.add(SX + Math.cos(a) * u * 18 * e, 150 + Math.sin(a) * u * 18 * e - u * 6, 255, 225, 170, kk(0.9 * e))
      }
      sp.add(SX + Math.cos(a) * 18 * e, 144 + Math.sin(a) * 18 * e, 255, 160, 60, kk(3 * e))
    }
  }

  // petale roz care cad
  const pIn = smooth(4.4, 5.6, t)
  if (pIn > 0) {
    for (const f of sc.fallingPetals) {
      const k = (t * f.sp + f.ph) % 1
      const x = f.x + Math.sin(t * 1.1 + f.sway) * 18
      const y = 200 + k * (GROUND_Y - 200)
      const a = pIn * Math.sin(Math.PI * k)
      for (let j = 0; j < 8; j++) sp.add(x + (j % 4) - 1.5, y + ((j / 4) | 0), 255, 150, 195, kk(0.8 * a))
    }
  }

  // fulgi care cad incet
  for (const f of sc.flakes) {
    const k = (t * f.sp + f.ph) % 1
    const x = f.x + Math.sin(t * 0.8 + f.sway) * 14
    const y = k * GROUND_Y
    const s = 1 + f.r * 1.5
    for (let j = 0; j < 4; j++) sp.add(x + (j % 2) * s, y + ((j / 2) | 0) * s, 240, 245, 255, kk(0.9 * Math.sin(Math.PI * k)))
  }

  // la final: o aura calda in jurul toiagului
  const aura = smooth(4.6, 5.6, t)
  if (aura > 0) {
    for (let j = 0; j < 140; j++) {
      const a = t * 0.6 + j * 2.399
      const rr = 60 + ((j * 37) % 120)
      const x = SX + Math.cos(a) * rr * 0.55
      const y = 470 + Math.sin(a) * rr * 2.1
      const tw = Math.max(0, Math.sin(t * 2 + j))
      sp.add(x, y, 255, 215, 150, kk(1.4 * aura * tw))
    }
  }
}

export function ParticleCaduceus({ children }: { children: (ready: boolean) => ReactNode }) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [ready, setReady] = useState(false)
  const scene = useMemo(() => build(12), [])

  useEffect(() => {
    const wrap = wrapRef.current
    const canvas = canvasRef.current
    if (!wrap || !canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return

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
      const bw = Math.min(Math.round(cw * Math.min(dpr, 1.5)), 760)
      const bh = Math.round((bw * H) / W)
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
    let start: number | null = null
    let last = 0
    let shown = false

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame)
      if (!sp || !img) return
      if (start === null && arrived) start = now
      const t = start === null ? 0 : (now - start) / 1000
      // dupa constructie ajung ~30 de cadre pe secunda
      if (t > BUILD_END + 2 && now - last < 32) return
      last = now
      if (!shown && t >= BUILD_END) {
        shown = true
        setReady(true)
      }

      sp.clear()
      draw(sp, scene, t)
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
      gctx.clearRect(0, 0, glow.width, glow.height)
      gctx.drawImage(buf, 0, 0, glow.width, glow.height)

      const cw = canvas.width
      const ch = canvas.height
      ctx.clearRect(0, 0, cw, ch)
      ctx.imageSmoothingEnabled = true
      ctx.globalAlpha = 0.95
      ctx.drawImage(glow, 0, 0, cw, ch)
      ctx.globalCompositeOperation = "lighter"
      ctx.globalAlpha = 1
      ctx.drawImage(buf, 0, 0, cw, ch)
      ctx.globalCompositeOperation = "source-over"
    }

    const io = new IntersectionObserver(
      (entries) => {
        const e = entries[entries.length - 1]
        if (e.intersectionRatio >= 0.55) arrived = true
        if (e.isIntersecting && !visible) {
          visible = true
          raf = requestAnimationFrame(frame)
        } else if (!e.isIntersecting && visible) {
          visible = false
          cancelAnimationFrame(raf)
        }
      },
      { threshold: [0, 0.55] },
    )
    io.observe(wrap)

    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
      ro.disconnect()
    }
  }, [scene])

  return (
    <div ref={wrapRef} className="relative w-full aspect-[800/820]">
      <canvas
        ref={canvasRef}
        role="img"
        aria-label="Toiagul medicinei făcut din flori, cu doi șerpi din flori, roșu și alb, și un crin în vârf, înconjurat de brăduți cu globuri"
        className="absolute inset-0 w-full h-full"
      />
      {children(ready)}
    </div>
  )
}
