"use client"

import { useEffect, useState } from "react"
import { plasticFacts, type PlasticFact } from "@/lib/plastic-facts"
import { ANCHORS, ParticleCaduceus, W, H } from "./particle-caduceus"

// Toiagul medicinei cu brăduți: globurile din brăduți ascund povești din medicină și din chirurgia plastică.
// Ordinea alterneaza cele doua categorii, ca sa fie amestecate prin braduti.
const ORDER = (() => {
  const med = plasticFacts.filter((f) => f.tag === "Medicină")
  const pl = plasticFacts.filter((f) => f.tag !== "Medicină")
  const out: PlasticFact[] = []
  for (let i = 0; i < Math.max(med.length, pl.length); i++) {
    if (med[i]) out.push(med[i])
    if (pl[i]) out.push(pl[i])
  }
  return out
})()

export function OrnamentTree() {
  const [open, setOpen] = useState<PlasticFact | null>(null)
  const [seen, setSeen] = useState<string[]>([])

  const show = (f: PlasticFact) => {
    setOpen(f)
    setSeen((s) => (s.includes(f.id) ? s : [...s, f.id]))
  }

  return (
    <section className="py-12 md:py-20 relative overflow-hidden">
      <div className="container mx-auto px-4 sm:px-6">
        <div className="text-center mb-8">
          <p className="font-sans uppercase tracking-[0.3em] text-xs text-[#c8102e]/80 mb-3">Toiagul medicinei</p>
          <h2 className="font-serif text-3xl md:text-4xl font-semibold text-foreground mb-4">Globuri cu povești</h2>
          <p className="font-sans text-muted-foreground max-w-lg mx-auto text-balance">
            Uită-te cum se înalță toiagul. Apoi atinge globurile din brăduți: fiecare ascunde o poveste adevărată din medicină sau din chirurgia plastică.
          </p>
        </div>

        <div className="max-w-3xl mx-auto rounded-[2rem] overflow-hidden shadow-2xl bg-gradient-to-b from-[#0b1430] via-[#16163a] to-[#2a1430] px-2 pt-4 sm:px-6 sm:pt-6">
          <ParticleCaduceus>
            {(ready) =>
              ORDER.slice(0, ANCHORS.length).map((f, i) => {
                const s = ANCHORS[i]
                const done = seen.includes(f.id)
                return (
                  <button
                    key={f.id}
                    onClick={() => show(f)}
                    aria-label={`Deschide globul: ${f.title}`}
                    className={`group absolute -translate-x-1/2 w-[5.4%] aspect-[1/1.25] transition-all duration-700 focus-visible:outline-none ${
                      ready ? "opacity-100 scale-100" : "opacity-0 scale-50 pointer-events-none"
                    }`}
                    style={{ left: `${(s.x / W) * 100}%`, top: `${((s.y - 10) / H) * 100}%`, transitionDelay: ready ? `${i * 90}ms` : "0ms" }}
                  >
                    <span className="block w-full h-full origin-top animate-ornament-swing" style={{ animationDelay: `${i * 0.37}s` }}>
                      <Bauble color={f.color} done={done} />
                    </span>
                  </button>
                )
              })
            }
          </ParticleCaduceus>
        </div>

        <p aria-live="polite" className="text-center font-sans text-sm text-muted-foreground mt-6">
          {seen.length === ORDER.length
            ? "Ai deschis toate globurile! Mai jos te așteaptă o rețetă specială."
            : `Globuri deschise: ${seen.length} din ${ORDER.length}`}
        </p>
      </div>

      {open && <FactCard fact={open} onClose={() => setOpen(null)} onNext={() => show(ORDER[(ORDER.indexOf(open) + 1) % ORDER.length])} />}
    </section>
  )
}

function Bauble({ color, done }: { color: string; done: boolean }) {
  const id = `g${color.slice(1)}`
  return (
    <svg viewBox="0 0 50 62" className="w-full h-full transition-transform duration-300 group-hover:scale-110 group-active:scale-95 drop-shadow-[0_4px_8px_rgba(0,0,0,0.35)]">
      <defs>
        <radialGradient id={id} cx="35%" cy="35%" r="70%">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.85" />
          <stop offset="0.25" stopColor={color} />
          <stop offset="1" stopColor={color} stopOpacity="0.75" />
        </radialGradient>
      </defs>
      <line x1="25" y1="0" x2="25" y2="9" stroke="#d9c38a" strokeWidth="1.2" />
      <rect x="19" y="8" width="12" height="7" rx="1.5" fill="#d4af37" />
      <circle cx="25" cy="38" r="22" fill={`url(#${id})`} />
      <path d="M6 34 Q25 42 44 34" fill="none" stroke="#fff" strokeOpacity="0.55" strokeWidth="1.6" />
      <path d="M8 44 Q25 52 42 44" fill="none" stroke="#fff" strokeOpacity="0.35" strokeWidth="1.2" />
      {done && <circle cx="25" cy="38" r="23.5" fill="none" stroke="#fff4c2" strokeWidth="1.5" strokeDasharray="3 3" />}
    </svg>
  )
}

function FactCard({ fact, onClose, onNext }: { fact: PlasticFact; onClose: () => void; onNext: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose()
    window.addEventListener("keydown", onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => {
      window.removeEventListener("keydown", onKey)
      document.body.style.overflow = prev
    }
  }, [onClose])

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1a0a10]/70 backdrop-blur-sm animate-in fade-in-0 duration-300"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={fact.title}
    >
      <div
        key={fact.id}
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-md rounded-3xl bg-[#fffaf3] p-7 sm:p-9 shadow-2xl border-4 border-[#c8102e] animate-in zoom-in-95 fade-in-0 duration-300"
      >
        {/* colturi cu fulgi, ca la o felicitare */}
        <span aria-hidden="true" className="absolute top-3 left-4 text-[#c8102e]/40 text-xl">❄</span>
        <span aria-hidden="true" className="absolute bottom-3 right-4 text-[#2e7d5b]/40 text-xl">❄</span>
        <button
          onClick={onClose}
          aria-label="Închide"
          className="absolute top-3 right-3 p-2 rounded-full text-[#7a5a4a] hover:bg-black/5 transition"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>

        <div className="flex items-center gap-3 mb-4">
          <span className="w-9 h-9 rounded-full shrink-0 shadow-inner" style={{ background: `radial-gradient(circle at 35% 35%, #fff 0, ${fact.color} 40%)` }} />
          <div>
            <h3 className="font-serif text-2xl font-semibold text-[#2a1a14] leading-tight">{fact.title}</h3>
            <p className="font-sans text-xs uppercase tracking-wider text-[#a0785a]">
              {fact.tag} · {fact.when}
            </p>
          </div>
        </div>
        <p className="font-sans text-[#2a1a14] leading-relaxed mb-5">{fact.text}</p>
        <div className="rounded-2xl bg-[#c8102e]/[0.07] border border-[#c8102e]/20 p-4 mb-6">
          <p className="font-sans text-xs font-semibold uppercase tracking-wide text-[#c8102e] mb-1.5">Știai că?</p>
          <p className="font-sans text-[#2a1a14] leading-relaxed">{fact.extra}</p>
        </div>
        <div className="flex justify-between gap-3">
          <button onClick={onClose} className="px-5 py-2.5 rounded-full bg-black/5 hover:bg-black/10 font-sans text-sm text-[#2a1a14] transition">
            Închide
          </button>
          <button onClick={onNext} className="px-5 py-2.5 rounded-full bg-[#c8102e] hover:bg-[#a50d26] font-sans text-sm text-white shadow transition">
            Următorul glob →
          </button>
        </div>
      </div>
    </div>
  )
}
