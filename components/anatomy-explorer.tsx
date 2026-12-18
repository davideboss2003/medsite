"use client"

import { useState } from "react"
import dynamic from "next/dynamic"
import { HumanBodyDiagram } from "./human-body-diagram"
import { OrganInfoPanel } from "./organ-info-panel"
import { BowknotDecoration } from "./bowknot-decoration"

// Lazy load the 3D viewer for performance
const Organ3DViewer = dynamic(
  () => import("./organ-3d-viewer").then((mod) => ({ default: mod.Organ3DViewer })),
  { ssr: false }
)

export type BodyPart = {
  id: string
  name: string
  funFact: string
  romanticNote: string
  details: string
}

const bodyPartsData: Record<string, BodyPart> = {
  brain: {
    id: "brain",
    name: "Creierul",
    funFact: "Creierul are aproximativ 86 de miliarde de neuroni și consumă cam 20% din energia corpului, deși reprezintă doar 2% din greutatea lui.",
    romanticNote: "Oxitocina, „hormonul îmbrățișărilor”, e produsă în hipotalamus și eliberată de hipofiză. De aceea o îmbrățișare chiar te poate liniști.",
    details: "În timpul somnului, spațiile dintre celulele creierului se lărgesc, iar lichidul cefalorahidian spală mai eficient deșeurile acumulate peste zi. Sistemul a fost numit „glimfatic” și a fost descris abia în 2012–2013.",
  },
  heart: {
    id: "heart",
    name: "Inima",
    funFact: "Inima bate de aproximativ 100.000 de ori pe zi și pompează în jur de 7.000 de litri de sânge, cât să umple un camion-cisternă mic.",
    romanticNote: "Inima are propriul „metronom”, nodul sinoatrial. De aceea, în transplanturi, o inimă poate începe să bată din nou într-un corp nou.",
    details: "Celulele musculare ale inimii se înnoiesc foarte încet: la 25 de ani, doar în jur de 1% pe an. Studiul care a demonstrat asta (2009) a folosit carbonul-14 rămas în atmosferă după testele nucleare din anii '50.",
  },
  lungs: {
    id: "lungs",
    name: "Plămânii",
    funFact: "Dacă ai întinde toți alveolii pulmonari, ar acoperi aproximativ 70 de metri pătrați, cât un apartament mare.",
    romanticNote: "Plămânul stâng e puțin mai mic decât cel drept și are doar doi lobi, ca să-i facă loc inimii.",
    details: "În 2017, cercetătorii de la UCSF au observat la șoareci că plămânii produc trombocite: aproximativ jumătate din trombocitele animalelor se formau acolo, nu doar în măduva osoasă.",
  },
  stomach: {
    id: "stomach",
    name: "Stomacul",
    funFact: "Mucoasa stomacului se reface la câteva zile. Altfel, acidul clorhidric din el ar digera chiar stomacul.",
    romanticNote: "„Fluturii în stomac” au o explicație: sistemul nervos al intestinului, cu sute de milioane de neuroni, reacționează la emoții.",
    details: "Aproximativ 90% din serotonina corpului e produsă în tubul digestiv, nu în creier. Ea ajută la mișcările intestinului, iar legătura dintre intestin și creier e studiată intens.",
  },
  liver: {
    id: "liver",
    name: "Ficatul",
    funFact: "Ficatul se poate regenera chiar și după ce i se îndepărtează mai mult de jumătate. De aceea un om viu poate dona o parte din ficat.",
    romanticNote: "Ficatul are sute de funcții: produce bilă și proteine ale sângelui, stochează glicogen și vitamine și neutralizează toxinele.",
    details: "Mitul lui Prometeu, căruia un vultur îi mânca ficatul în fiecare zi, iar acesta creștea la loc, e adesea citat de medici ca o intuiție antică a regenerării hepatice.",
  },
  kidneys: {
    id: "kidneys",
    name: "Rinichii",
    funFact: "Rinichii filtrează în jur de 180 de litri de plasmă pe zi, dar aproape totul e reabsorbit: rămân doar 1–2 litri de urină.",
    romanticNote: "Fiecare rinichi are aproximativ un milion de nefroni, mici unități de filtrare care lucrează non-stop.",
    details: "Primul transplant de organ reușit din lume a fost un transplant de rinichi, în 1954, la Boston, între doi frați gemeni identici. L-a condus un chirurg plastician, Joseph Murray.",
  },
  skeleton: {
    id: "skeleton",
    name: "Sistemul osos",
    funFact: "Un adult are 206 oase, dar un nou-născut are aproape 300. Multe se sudează între ele pe măsură ce creștem.",
    romanticNote: "Cel mai mic os din corp, scărița, se află în urechea medie și are doar câțiva milimetri.",
    details: "Osul e un țesut viu care se reconstruiește continuu: celule numite osteoclaste îl descompun, iar osteoblastele îl reconstruiesc. În aproximativ 10 ani, scheletul se reînnoiește aproape complet.",
  },
  muscles: {
    id: "muscles",
    name: "Sistemul muscular",
    funFact: "Avem peste 600 de mușchi scheletici. Cel mai mic, mușchiul scăriței, din ureche, are doar câțiva milimetri.",
    romanticNote: "Mușchiul inimii nu obosește niciodată ca mușchii scheletici: lucrează fără pauză toată viața.",
    details: "Mușchii funcționează și ca organ endocrin: în timpul efortului eliberează molecule numite miokine, care influențează metabolismul și chiar creierul. Una dintre ele, irisina, a fost descoperită în 2012.",
  },
}

export function AnatomyExplorer() {
  const [selectedPart, setSelectedPart] = useState<BodyPart | null>(null)
  const [viewing3D, setViewing3D] = useState<BodyPart | null>(null)

  const handleSelectPart = (partId: string) => {
    const part = bodyPartsData[partId] || null
    setSelectedPart(part)
    // Open 3D viewer when an organ is clicked
    if (part) {
      setViewing3D(part)
    }
  }

  const handleClose3D = () => {
    setViewing3D(null)
  }

  return (
    <section className="py-12 md:py-20 relative">
      {/* Decorative bowknots */}
      <div className="absolute top-20 left-5 opacity-15 rotate-[-15deg]">
        <BowknotDecoration size={60} />
      </div>
      <div className="absolute bottom-20 right-5 opacity-15 rotate-[15deg]">
        <BowknotDecoration size={60} />
      </div>

      <div className="container mx-auto px-6">
        <div className="text-center mb-12">
          <h2 className="font-serif text-3xl md:text-4xl font-semibold text-foreground mb-4">
            Poți explora
          </h2>
          <p className="font-sans text-muted-foreground max-w-lg mx-auto">
            Apasă pe diferite părți ale corpului ca să descoperi lucruri fascinante, în 3D
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8 items-start max-w-6xl mx-auto">
          {/* Human Body Diagram */}
          <div className="flex justify-center">
            <HumanBodyDiagram
              selectedPart={selectedPart?.id || null}
              onSelectPart={handleSelectPart}
            />
          </div>

          {/* Info Panel */}
          <div className="flex justify-center lg:sticky lg:top-8">
            <OrganInfoPanel
              bodyPart={selectedPart}
              onClose={() => setSelectedPart(null)}
            />
          </div>
        </div>
      </div>

      {/* 3D Organ Viewer Modal */}
      {viewing3D && (
        <Organ3DViewer
          organId={viewing3D.id}
          bodyPart={viewing3D}
          onClose={handleClose3D}
        />
      )}
    </section>
  )
}
