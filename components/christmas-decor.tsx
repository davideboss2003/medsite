"use client"

import { useEffect, useRef } from "react"

// Ninsoare usoara peste toata pagina. Nu prinde click-uri si se opreste cand tab-ul nu e vizibil;
// cine a cerut mai putina miscare in setarile telefonului nu o vede deloc.
export function Snowfall() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    let w = 0
    let h = 0
    let dpr = 1
    type Flake = { x: number; y: number; r: number; vy: number; sway: number; ph: number; a: number }
    let flakes: Flake[] = []

    const make = (y?: number): Flake => ({
      x: Math.random() * w,
      y: y ?? Math.random() * h,
      r: 1 + Math.random() * 2.6,
      vy: 14 + Math.random() * 30,
      sway: 8 + Math.random() * 18,
      ph: Math.random() * 6.28,
      a: 0.35 + Math.random() * 0.5,
    })

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = window.innerWidth
      h = window.innerHeight
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      // mai putini fulgi pe telefon
      const n = Math.round(Math.min(130, Math.max(45, w / 11)))
      flakes = Array.from({ length: n }, () => make())
    }
    resize()
    window.addEventListener("resize", resize)

    let raf = 0
    let last = performance.now()
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame)
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, w, h)
      for (const f of flakes) {
        f.y += f.vy * dt
        f.ph += dt * 0.8
        if (f.y > h + 5) Object.assign(f, make(-5))
        const x = f.x + Math.sin(f.ph) * f.sway
        ctx.globalAlpha = f.a
        ctx.fillStyle = "#ffffff"
        // umbra roz-cenusie face fulgii vizibili si pe fundalul deschis
        ctx.shadowColor = "rgba(150,90,120,0.55)"
        ctx.shadowBlur = f.r * 2
        ctx.beginPath()
        ctx.arc(x, f.y, f.r, 0, Math.PI * 2)
        ctx.fill()
      }
    }
    raf = requestAnimationFrame(frame)

    const onVis = () => {
      cancelAnimationFrame(raf)
      if (!document.hidden) {
        last = performance.now()
        raf = requestAnimationFrame(frame)
      }
    }
    document.addEventListener("visibilitychange", onVis)

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener("resize", resize)
      document.removeEventListener("visibilitychange", onVis)
    }
  }, [])

  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none fixed inset-0 z-40 w-full h-full" />
}

// Ghirlanda cu becuri colorate care clipesc, pusa sus, pe toata latimea
const BULBS = ["#ff4d6d", "#ffd166", "#06d6a0", "#4cc9f0", "#ff8fab"]

export function StringLights({ count = 16 }: { count?: number }) {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute top-0 left-0 right-0 h-16 overflow-hidden">
      <svg viewBox="0 0 1000 60" preserveAspectRatio="none" className="absolute inset-0 w-full h-full">
        <path
          d={Array.from({ length: count }, (_, i) => {
            const x0 = (i / count) * 1000
            const x1 = ((i + 1) / count) * 1000
            return `${i === 0 ? `M${x0} 6` : ""} Q${(x0 + x1) / 2} 30 ${x1} 6`
          }).join(" ")}
          fill="none"
          stroke="#2f4f3a"
          strokeWidth="2"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      <div className="absolute inset-0 flex justify-around px-[1.5%]">
        {Array.from({ length: count }, (_, i) => (
          <span key={i} className="relative top-[16px] flex flex-col items-center">
            <span className="w-1.5 h-1.5 rounded-sm bg-[#2f4f3a]" />
            <span
              className="w-2.5 h-4 rounded-full animate-twinkle"
              style={{
                background: BULBS[i % BULBS.length],
                boxShadow: `0 0 10px 3px ${BULBS[i % BULBS.length]}`,
                animationDelay: `${(i * 0.37) % 2.2}s`,
              }}
            />
          </span>
        ))}
      </div>
    </div>
  )
}
