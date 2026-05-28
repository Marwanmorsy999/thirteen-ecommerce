import { createFileRoute } from "@tanstack/react-router";
import { useEffect } from "react";
import shortsGrey from "@/assets/shorts-grey.svg";
import shortsCamo from "@/assets/shorts-camo.svg";
import fabric from "@/assets/fabric.svg";
import lifestyleGrey from "@/assets/lifestyle-grey.jpg";
import lifestyleCamo from "@/assets/lifestyle-camo.jpg";

export const Route = createFileRoute("/about")({
  component: AboutPage,
});

function AboutPage() {
  useEffect(() => {
    document.title = "Journal — 13";
  }, []);

  return (
    <div className="px-5 md:px-10 pt-12 md:pt-24 max-w-6xl pb-32">
      <p className="eyebrow text-muted-foreground">Journal · Note 01</p>
      <h1 className="display text-[clamp(2.5rem,8vw,6.5rem)] mt-4 max-w-4xl leading-[1.02]">
        One short. <br />
        Made heavy. <br />
        Made to last.
      </h1>

      <p className="mt-12 text-base md:text-lg text-foreground/80 max-w-2xl leading-[1.8]">
        13 is a small studio working in a single discipline: the heavyweight, worn-in short. We do
        not chase seasons or silhouettes. We cut one pattern, refine it, and live in it until the
        cotton tells us where to soften and where to hold.
      </p>

      <div className="mt-16 md:mt-24 grid md:grid-cols-2 gap-6 md:gap-8">
        <div className="aspect-[3/4] overflow-hidden bg-muted">
          <img src={shortsGrey} alt="Heavyweight Jort — Heather Grey" className="w-full h-full object-cover" loading="lazy" />
        </div>
        <div className="aspect-[3/4] overflow-hidden bg-muted">
          <img src={shortsCamo} alt="Heavyweight Jort — Field Camo" className="w-full h-full object-cover" loading="lazy" />
        </div>
      </div>

      <div className="mt-20 md:mt-28 max-w-2xl">
        <p className="eyebrow text-muted-foreground">On weight</p>
        <p className="mt-5 text-base md:text-lg text-foreground/80 leading-[1.8]">
          Most shorts are made to disappear. Ours are made to be felt. 460 grams per square metre
          of compact loopback cotton — roughly twice the weight of a standard sweat short. It
          hangs. It drapes. It remembers the body that wears it.
        </p>
        <p className="mt-6 text-base md:text-lg text-foreground/80 leading-[1.8]">
          The first wash settles the colour. The next hundred belong to you.
        </p>
      </div>

      {/* Lifestyle photos section */}
      <div className="mt-16 md:mt-24 grid md:grid-cols-2 gap-6 md:gap-8">
        <div className="aspect-[3/4] overflow-hidden bg-muted">
          <img src={lifestyleGrey} alt="Heather Grey — worn" className="w-full h-full object-cover object-top" loading="lazy" />
        </div>
        <div className="aspect-[3/4] overflow-hidden bg-muted">
          <img src={lifestyleCamo} alt="Field Camo — worn" className="w-full h-full object-cover object-top" loading="lazy" />
        </div>
      </div>

      <div className="mt-20 md:mt-28 grid md:grid-cols-12 gap-6 md:gap-10 items-end">
        <div className="md:col-span-7 aspect-[4/5] overflow-hidden bg-muted">
          <img src={fabric} alt="Heavyweight loopback cotton" className="w-full h-full object-cover" loading="lazy" />
        </div>
        <div className="md:col-span-5">
          <p className="eyebrow text-muted-foreground">On finish</p>
          <p className="mt-4 text-sm md:text-base leading-[1.8] text-foreground/80">
            We finish every pair with a slow garment wash, a raw-edge hem, and a single bar-tack
            at each pocket. Small details. Quiet ones. The kind you only notice after the
            hundredth wear.
          </p>
        </div>
      </div>

      <div className="mt-24 grid md:grid-cols-3 gap-10 max-w-4xl">
        {[
          ["01", "Heavyweight", "460 GSM compact loopback cotton with substantial drape and hand feel."],
          ["02", "Washed", "Garment-dyed and stone-washed in small batches for a lived-in finish."],
          ["03", "Built to last", "Twin-needle stitching, bar-tacked pockets, weighted drawcord."],
        ].map(([n, t, d]) => (
          <div key={n}>
            <p className="eyebrow text-muted-foreground">{n}</p>
            <h3 className="display text-2xl mt-3">{t}</h3>
            <p className="mt-3 text-sm text-foreground/70 leading-[1.8]">{d}</p>
          </div>
        ))}
      </div>

      <p className="mt-24 text-xl md:text-2xl max-w-3xl leading-[1.5] text-foreground/90 font-light">
        When this drop is gone, it is gone. We restock rarely, and only when the cotton meets us.
      </p>
    </div>
  );
}
