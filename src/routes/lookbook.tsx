import { createFileRoute } from "@tanstack/react-router";
import { useEffect } from "react";
import { useScrollReveal } from "@/hooks/useScrollReveal";
import hero from "@/assets/hero-new.jpg";
import fabric from "@/assets/fabric-new.jpg";

export const Route = createFileRoute("/lookbook")({
  component: LookbookPage,
});

function LookbookPage() {
  useEffect(() => {
    document.title = "Lookbook — 13";
  }, []);
  useScrollReveal();

  return (
    <div className="pb-32">
      <section className="px-5 md:px-10 pt-16 md:pt-24 mb-16">
        <p className="eyebrow text-muted-foreground">Drop 01</p>
        <h1 className="display text-[clamp(2.5rem,8vw,6rem)] mt-4 leading-[1.02]">Lookbook</h1>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2">
        <div className="scroll-reveal aspect-[3/4] overflow-hidden">
          <img src={hero} alt="Campaign 01" className="w-full h-full object-cover object-top hover:scale-105 transition-transform duration-700" />
        </div>
        <div className="scroll-reveal aspect-[3/4] overflow-hidden md:mt-24">
          <img src={fabric} alt="Campaign 02" className="w-full h-full object-cover object-top hover:scale-105 transition-transform duration-700" />
        </div>
      </section>

      <section className="scroll-reveal px-5 md:px-10 pt-24 max-w-2xl">
        <p className="eyebrow text-muted-foreground">The Drop</p>
        <p className="mt-4 text-base md:text-lg text-foreground/70 leading-[1.75]">
          One short. Two colours. Shot on the street, worn how it was meant to be.
        </p>
      </section>
    </div>
  );
}