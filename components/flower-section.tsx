import { LilyBouquet } from "./lily-bouquet";
import { ParticleLily } from "./particle-lily";
import { PrescriptionCard } from "./prescription-card";

export function FlowerSection() {
  return (
    <section className="relative py-20 overflow-hidden bg-gradient-to-b from-background via-[#1a0a10] to-[#1a0a10]">
      {/* Decorative top border */}
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent" />
      
      {/* Prescription Card with Flip Animation */}
      <div className="relative z-10 text-center mb-12 px-4">
        {/* Crinii de pe laterale, aplecati unul spre celalalt (doar pe ecrane late) */}
        <div className="hidden lg:block absolute bottom-0 right-[calc(50%+17rem)] w-[min(26rem,calc(50vw-17.5rem))] h-[38rem]">
          <ParticleLily mirror seed={5} label="Un crin din lumina care se apleaca spre cartonas" />
        </div>
        <div className="hidden lg:block absolute bottom-0 left-[calc(50%+17rem)] w-[min(26rem,calc(50vw-17.5rem))] h-[38rem]">
          <ParticleLily seed={3} label="Un crin din lumina care se apleaca spre cartonas" />
        </div>

        <PrescriptionCard />

        {/* Pe telefon: aceiasi doi crini, fata in fata, sub cartonas */}
        <div className="lg:hidden flex justify-center -mt-4 h-72 sm:h-96">
          <div className="w-1/2 max-w-xs h-full translate-x-5">
            <ParticleLily mirror seed={5} label="Un crin din lumina" />
          </div>
          <div className="w-1/2 max-w-xs h-full -translate-x-5">
            <ParticleLily seed={3} label="Un crin din lumina" />
          </div>
        </div>
      </div>

      {/* Section title */}
     <div className="relative z-10 text-center mb-12 px-4">
 
  <h3 className="font-serif text-3xl md:text-4xl text-primary-foreground mb-4 text-balance">
    Un buchet de Crăciun
  </h3>
  <p className="text-primary-foreground/75 max-w-md mx-auto text-base md:text-lg text-balance">
    Au înflorit în mijlocul iernii, doar pentru tine.
  </p>
</div>


      {/* Flower animation container */}
      <div className="relative h-[80vh] min-h-[500px] max-h-[700px] overflow-visible">
        <LilyBouquet />
      </div>

      {/* Romantic closing message */}
      <div className="relative z-10 text-center mt-8 px-4">
        <p className="font-serif text-lg md:text-xl text-primary-foreground/80 italic">
          {"Yesterday is history, tomorrow is a mystery, today is a gift of God, which is why we call it the present"}
        </p>
      </div>

      {/* Decorative bottom gradient */}
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-background to-transparent" />
    </section>
  );
}
