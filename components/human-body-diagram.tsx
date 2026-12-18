"use client"

import { cn } from "@/lib/utils"
import { useState } from "react"

type HumanBodyDiagramProps = {
  selectedPart: string | null
  onSelectPart: (partId: string) => void
}

// Coordonatele sunt in unitatile desenului (viewBox 200 x 360). Fiecare organ e desenat in locul lui
// anatomic, fara sa se atinga de celelalte, iar zona pe care se apasa e pusa exact peste el.
const HOTSPOTS = [
  { id: "brain", label: "Creierul", x: 150, y: 24, w: 34, h: 26 },
  { id: "lungs", label: "Plămânii", x: 77, y: 130, w: 22, h: 38 },
  { id: "lungs", label: "Plămânii", x: 123, y: 130, w: 22, h: 38 },
  { id: "heart", label: "Inima", x: 100, y: 140, w: 20, h: 22 },
  { id: "liver", label: "Ficatul", x: 86, y: 168, w: 28, h: 16 },
  { id: "stomach", label: "Stomacul", x: 115, y: 171, w: 18, h: 20 },
  { id: "kidneys", label: "Rinichii", x: 100, y: 193, w: 34, h: 16 },
  { id: "muscles", label: "Mușchii", x: 50, y: 150, w: 18, h: 30 },
  { id: "skeleton", label: "Oasele", x: 111, y: 318, w: 18, h: 40 },
]

const SKIN = "#f9e1d4"
const SKIN_LINE = "#e6bea9"

export function HumanBodyDiagram({ selectedPart, onSelectPart }: HumanBodyDiagramProps) {
  const [clickedPart, setClickedPart] = useState<string | null>(null)

  const handleClick = (partId: string) => {
    setClickedPart(partId)
    onSelectPart(partId)
    setTimeout(() => setClickedPart(null), 600)
  }

  return (
    <div className="relative w-full max-w-[320px] aspect-[200/360]">
      <svg viewBox="0 0 200 360" className="w-full h-full" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <defs>
          <linearGradient id="hair" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#efc595" />
            <stop offset="0.55" stopColor="#dca577" />
            <stop offset="1" stopColor="#c98a5e" />
          </linearGradient>
          <linearGradient id="skirt" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#2b2428" />
            <stop offset="0.5" stopColor="#3a3136" />
            <stop offset="1" stopColor="#2b2428" />
          </linearGradient>
        </defs>

        {/* parul din spate: lung, cu bucle largi, pana pe la mijlocul spatelui */}
        <path
          d="M74 48 Q70 28 96 24 Q124 22 130 46 Q140 62 136 84 Q144 100 138 118 Q146 136 136 152 Q140 166 128 170 L120 160 L120 70 L80 70 L80 160 L72 170 Q60 166 64 152 Q54 136 62 118 Q56 100 64 84 Q60 62 74 48 Z"
          fill="url(#hair)"
        />

        {/* picioarele si pantofii */}
        <path d="M84 280 L82 340 Q82 348 88 348 L94 348 L96 280 Z" fill={SKIN} stroke={SKIN_LINE} />
        <path d="M104 280 L106 348 L112 348 Q118 348 118 340 L116 280 Z" fill={SKIN} stroke={SKIN_LINE} />
        <path d="M78 346 Q78 340 86 340 L96 341 L96 352 L80 352 Q76 351 78 346 Z" fill="#1d1a1c" />
        <path d="M104 341 L114 340 Q122 340 122 346 Q124 351 120 352 L104 352 Z" fill="#1d1a1c" />

        {/* bratele, lasate usor pe langa corp */}
        <path d="M66 104 Q54 110 50 132 Q46 160 46 186 Q46 200 50 206 Q56 208 56 200 Q56 176 60 150 Q62 132 70 118 Z" fill={SKIN} stroke={SKIN_LINE} />
        <path d="M134 104 Q146 110 150 132 Q154 160 154 186 Q154 200 150 206 Q144 208 144 200 Q144 176 140 150 Q138 132 130 118 Z" fill={SKIN} stroke={SKIN_LINE} />

        {/* trunchiul: umeri, talie subtire, solduri */}
        <path
          d="M70 102 Q84 96 100 96 Q116 96 130 102 Q138 112 136 140 Q134 164 124 184 Q122 196 126 206 L74 206 Q78 196 76 184 Q66 164 64 140 Q62 112 70 102 Z"
          fill={SKIN}
          stroke={SKIN_LINE}
          strokeWidth="1.2"
        />

        {/* top negru, deschis in fata, ca organele sa se vada */}
        <path d="M70 102 Q64 112 64 140 Q66 160 72 172 L80 168 Q74 148 76 120 Q78 106 86 99 Z" fill="#2b2428" stroke="#1a1518" strokeWidth="0.8" />
        <path d="M130 102 Q136 112 136 140 Q134 160 128 172 L120 168 Q126 148 124 120 Q122 106 114 99 Z" fill="#2b2428" stroke="#1a1518" strokeWidth="0.8" />
        <path d="M66 104 Q56 110 52 128 L60 132 Q62 116 70 108 Z" fill="#2b2428" stroke="#1a1518" strokeWidth="0.8" />
        <path d="M134 104 Q144 110 148 128 L140 132 Q138 116 130 108 Z" fill="#2b2428" stroke="#1a1518" strokeWidth="0.8" />

        {/* fusta neagra, cu falduri fine */}
        <path d="M74 204 L126 204 Q134 244 138 284 L62 284 Q66 244 74 204 Z" fill="url(#skirt)" stroke="#1a1518" strokeWidth="1" />
        {[218, 232, 246, 260, 274].map((y) => (
          <path key={y} d={`M${71 - (y - 204) * 0.14} ${y} L${129 + (y - 204) * 0.14} ${y}`} stroke="#55494f" strokeOpacity="0.6" strokeWidth="0.8" />
        ))}

        {/* gatul si capul */}
        <path d="M93 84 L93 98 Q100 102 107 98 L107 84 Z" fill={SKIN} stroke={SKIN_LINE} />
        <path d="M92.6 90 Q100 93.5 107.4 90 L107.4 93.4 Q100 97 92.6 93.4 Z" fill="#1d1a1c" />
        <path d="M93 91.6 Q100 95 107 91.6" stroke="#5c5457" strokeWidth="0.4" strokeDasharray="0.8 0.8" />
        <ellipse cx="100" cy="62" rx="22" ry="25" fill={SKIN} stroke={SKIN_LINE} strokeWidth="1.2" />

        {/* fata: sprancene, ochi cu gene pline, nas, ruj rosu si obraji usor rumeni */}
        <path d="M84 55 Q90 52 95 54" stroke="#a8784f" strokeWidth="1.3" strokeLinecap="round" />
        <path d="M105 54 Q110 52 116 55" stroke="#a8784f" strokeWidth="1.3" strokeLinecap="round" />
        <path d="M85 61 Q90 57.5 95 61 Q90 63.5 85 61 Z" fill="#ffffff" />
        <path d="M105 61 Q110 57.5 115 61 Q110 63.5 105 61 Z" fill="#ffffff" />
        <circle cx="90" cy="60.6" r="2" fill="#6f7a55" />
        <circle cx="110" cy="60.6" r="2" fill="#6f7a55" />
        <circle cx="90" cy="60.6" r="0.9" fill="#1f3b26" />
        <circle cx="110" cy="60.6" r="0.9" fill="#1f3b26" />
        <circle cx="90.7" cy="59.9" r="0.5" fill="#ffffff" />
        <circle cx="110.7" cy="59.9" r="0.5" fill="#ffffff" />
        <path d="M84 60.8 Q90 56.2 96 60.4 L97 59.4" stroke="#2a1a14" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M104 60.4 Q110 56.2 116 60.8 L117 59.8" stroke="#2a1a14" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M100 63 Q98.5 68 100.5 69" stroke="#d9a28c" strokeWidth="0.9" strokeLinecap="round" />
        <path d="M95 74.2 Q97.5 72.6 100 73.6 Q102.5 72.6 105 74.2 Q100 75.4 95 74.2 Z" fill="#c81d2e" />
        <path d="M95 74.2 Q100 75.4 105 74.2 Q100 79 95 74.2 Z" fill="#d62839" />
        <path d="M98 76.4 Q100 77 102 76.4" stroke="#f3a1a8" strokeWidth="0.5" strokeLinecap="round" />
        <ellipse cx="86" cy="69" rx="4.5" ry="2.2" fill="#f4978e" opacity="0.28" />
        <ellipse cx="114" cy="69" rx="4.5" ry="2.2" fill="#f4978e" opacity="0.28" />

        {/* parul de pe crestet, cu carare intr-o parte, si suvitele ondulate care incadreaza fata */}
        <path
          d="M78 60 Q74 36 94 33 Q112 31 122 44 Q126 52 123 62 Q118 50 106 45 Q98 44 92 48 Q84 52 78 60 Z"
          fill="url(#hair)"
        />
        <path d="M94 34 Q93 40 92 47" stroke="#c9946a" strokeWidth="0.6" strokeOpacity="0.6" />
        {/* suvita din stanga, mai plina, care trece peste tampla si cade in valuri */}
        <path
          d="M92 47 Q80 50 77 64 Q75 78 70 88 Q64 98 68 110 Q72 120 66 132 Q72 128 76 118 Q80 106 76 96 Q80 86 82 74 Q84 60 92 47 Z"
          fill="url(#hair)"
        />
        {/* suvita din dreapta */}
        <path
          d="M118 50 Q124 58 124 70 Q125 82 130 90 Q136 100 132 112 Q128 122 134 132 Q126 128 124 118 Q120 108 124 98 Q120 88 119 76 Q118 62 118 50 Z"
          fill="url(#hair)"
        />
        {/* reflexe deschise in par */}
        <path d="M84 40 Q96 34 112 38" stroke="#f7dcb5" strokeWidth="1.2" strokeOpacity="0.8" strokeLinecap="round" />
        <path d="M80 70 Q76 82 72 92 M126 72 Q128 84 132 94 M66 108 Q62 122 64 140 M136 108 Q140 124 136 146" stroke="#f7dcb5" strokeWidth="1" strokeOpacity="0.7" strokeLinecap="round" />

        {/* organele, fiecare in locul lui */}
        {/* plamanii */}
        <path d="M86 112 Q80 108 72 116 Q64 128 66 146 Q68 152 76 150 Q86 148 88 140 Z" fill="#f4a3b4" stroke="#e07f95" strokeWidth="0.8" />
        <path d="M114 112 Q120 108 128 116 Q136 128 134 146 Q132 152 124 150 Q114 148 112 140 Z" fill="#f4a3b4" stroke="#e07f95" strokeWidth="0.8" />
        <path d="M80 120 Q78 132 76 142 M120 120 Q122 132 124 142" stroke="#e07f95" strokeWidth="0.6" strokeOpacity="0.7" />
        {/* inima */}
        <path d="M100 135 C96 129 89 131 90.5 138 C92 143 100 150 101 151 C102 150 110 143 111 138 C112 131 104 129 100 135 Z" fill="#e04a64" stroke="#bd3550" strokeWidth="0.8" />
        {/* ficatul (in dreapta corpului, adica in stanga noastra) */}
        <path d="M73 165 Q80 158 96 160 Q101 162 99 167 Q94 175 80 176 Q72 174 73 165 Z" fill="#b5524a" stroke="#93403a" strokeWidth="0.8" />
        {/* stomacul */}
        <path d="M110 162 Q118 160 122 166 Q125 176 118 181 Q111 184 107 178 Q110 172 108 166 Z" fill="#f2b38c" stroke="#d99569" strokeWidth="0.8" />
        {/* rinichii */}
        <path d="M89 186 Q84 186 84 193 Q84 200 89 200 Q92 199 91 196 Q89 193 91 190 Q92 187 89 186 Z" fill="#c8606b" stroke="#a84a55" strokeWidth="0.7" />
        <path d="M111 186 Q116 186 116 193 Q116 200 111 200 Q108 199 109 196 Q111 193 109 190 Q108 187 111 186 Z" fill="#c8606b" stroke="#a84a55" strokeWidth="0.7" />

        {/* mușchiul bratului: un mic biceps conturat */}
        <path d="M54 140 Q46 148 48 160 Q52 166 56 160 Q58 150 54 140 Z" fill="#e88b8b" fillOpacity="0.55" stroke="#d06f6f" strokeWidth="0.7" />
        {/* osul din gamba dreapta */}
        <path d="M109 302 q-3 -3 0 -5 q3 -1 3 2 l0 26 q3 -1 3 2 q0 3 -3 2 q-1 3 -4 0 l0 -1 l0 -26" fill="#fffaf2" stroke="#cdbfae" strokeWidth="0.7" />

        {/* creierul: un mic gand deasupra capului */}
        <circle cx="128" cy="38" r="2" fill="#ffffff" stroke="#e3b7c4" strokeWidth="0.6" />
        <circle cx="134" cy="32" r="3" fill="#ffffff" stroke="#e3b7c4" strokeWidth="0.6" />
        <ellipse cx="150" cy="22" rx="15" ry="11" fill="#ffffff" stroke="#e3b7c4" strokeWidth="0.8" />
        <path
          d="M141 23 Q140 16 146 15 Q149 12 153 14 Q158 13 159 18 Q162 22 158 26 Q156 30 151 28 Q147 31 144 28 Q140 27 141 23 Z"
          fill="#f3a6c0"
          stroke="#d97f9f"
          strokeWidth="0.7"
        />
        <path d="M150 15 Q148 20 151 23 Q153 26 150 28 M145 21 Q148 21 148 24 M155 18 Q153 21 156 23" stroke="#d97f9f" strokeWidth="0.6" />
      </svg>

      {/* scantei la apasare */}
      {clickedPart && (
        <div className="absolute inset-0 pointer-events-none">
          {[...Array(12)].map((_, i) => (
            <span
              key={i}
              className="absolute w-2 h-2 bg-primary rounded-full animate-sparkle"
              style={{ left: "50%", top: "45%", animationDelay: `${i * 50}ms`, transform: `rotate(${i * 30}deg) translateY(-80px)` }}
            />
          ))}
        </div>
      )}

      {/* zonele pe care se apasa, exact peste fiecare organ */}
      {HOTSPOTS.map((part, i) => (
        <button
          key={i}
          onClick={() => handleClick(part.id)}
          className={cn(
            "group absolute -translate-x-1/2 -translate-y-1/2 rounded-full transition-all duration-300 cursor-pointer",
            "focus:outline-none focus-visible:ring-2 focus-visible:ring-primary",
            selectedPart === part.id ? "ring-2 ring-primary bg-primary/15" : "hover:bg-primary/15 hover:scale-110",
            clickedPart === part.id && "animate-pulse-ring",
          )}
          style={{
            left: `${(part.x / 200) * 100}%`,
            top: `${(part.y / 360) * 100}%`,
            width: `${(part.w / 200) * 100}%`,
            height: `${(part.h / 360) * 100}%`,
          }}
          aria-label={`Află despre ${part.label}`}
        >
          <span
            className={cn(
              "pointer-events-none absolute left-1/2 -translate-x-1/2 -top-6 text-xs font-sans font-medium px-2 py-0.5 rounded-full whitespace-nowrap transition-opacity",
              selectedPart === part.id ? "bg-primary text-primary-foreground opacity-100" : "bg-card/90 text-foreground opacity-0 group-hover:opacity-100",
            )}
          >
            {part.label} · 3D
          </span>
        </button>
      ))}
    </div>
  )
}
