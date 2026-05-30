import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useScrollReveal } from "@/hooks/useScrollReveal";
import hero from "@/assets/hero-new.jpg";
import fabric from "@/assets/fabric-new.jpg";
import { products } from "@/lib/products";
import { ProductCard } from "@/components/ProductCard";
import { supabase } from "@/lib/supabase";

export const Route = createFileRoute("/")({
  component: Index,
});
  
function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setStatus("loading");

    const { error } = await supabase.from("emails").insert({ email });

    if (error) {
      if (error.code === "23505") {
        setStatus("success"); // already subscribed, treat as success
      } else {
        setStatus("error");
      }
    } else {
      setStatus("success");
    }
  };

  return (
    <>
      <form
        onSubmit={handleSubmit}
        className="mt-8 flex items-center border-b border-foreground/40 pb-3 max-w-md"
      >
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email address"
          className="flex-1 bg-transparent outline-none text-sm placeholder:text-muted-foreground"
          aria-label="Email address for newsletter"
          disabled={status === "success" || status === "loading"}
        />
        <button
          type="submit"
          disabled={status === "loading" || status === "success"}
          className="eyebrow hover:opacity-60 disabled:opacity-40"
        >
          {status === "loading" ? "..." : status === "success" ? "Done ✓" : "Subscribe →"}
        </button>
      </form>
      {status === "error" && (
        <p className="mt-3 text-xs text-red-500">Something went wrong. Try again.</p>
      )}
      {status !== "error" && (
        <p className="mt-3 text-xs text-muted-foreground">
          {status === "success" ? "You're on the list." : "One email per drop. Unsubscribe at any time."}
        </p>
      )}
    </>
  );
}


function Index() {useScrollReveal();
  useEffect(() => {
    document.title = "13 — Heavyweight Essentials";
  }, []);

  const featured = products.filter((p) => p.featured);

  return (
    <div>
      {/* HERO */}
      <section className="relative h-[88vh] md:h-[92vh] w-full overflow-hidden bg-muted">
        <img
          src={hero}
          alt="13 — Drop 01 campaign"
          className="absolute inset-0 w-full h-full object-cover object-top reveal-slow"        />
        <div className="absolute inset-0 bg-gradient-to-b from-background/0 via-background/0 to-background/40" />
        <div className="absolute inset-x-0 bottom-0 px-5 md:px-10 pb-10 md:pb-14 reveal">
          <div className="flex items-end justify-between gap-6 flex-wrap">
            <div>
              <p className="eyebrow text-background mix-blend-difference">Masterbasics Drop · The Quiet Edit</p>
              <h1 className="display text-background mix-blend-difference mt-3 text-[clamp(2.6rem,9vw,7rem)]">
                Worn-In.
              </h1>
              <p className="text-background mix-blend-difference mt-3 text-sm md:text-base max-w-sm leading-relaxed opacity-80">
                A naturally worn character that develops more with time and movement.
              </p>
            </div>
            <div className="flex gap-3">
              <Link
                to="/shop"
                className="px-7 py-3.5 bg-foreground text-background eyebrow hover:opacity-90 transition-opacity"
              >
                Shop the Drop
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* MANIFESTO */}
      <section className="scroll-reveal px-5 md:px-10 pt-24 md:pt-36 max-w-5xl">
        <p className="eyebrow text-muted-foreground">A note from the studio</p>
        <h2 className="display text-[clamp(2rem,5.5vw,4.5rem)] mt-6 leading-[1.02]">
          We make one short. <br />
          We make it heavy. <br />
          We make it last.
        </h2>
      </section>

      <section className="scroll-reveal px-5 md:px-10 pt-16 md:pt-24 max-w-3xl">
        <p className="text-base md:text-lg text-foreground/80 leading-[1.75]">
          Thirteen is a small studio working in a single discipline: the long, heavy, worn-in
          short. We do not chase seasons. We do not chase silhouettes. We cut one pattern, refine
          it, and live in it until the cotton tells us where to soften and where to hold.
        </p>
        <p className="mt-8 text-base md:text-lg text-foreground/80 leading-[1.75]">
          Heavyweight by design. Long cut proportions, raw-edge finishing, and subtle detailing
          that only gets better over time.
        </p>
      </section>

      <section className="scroll-reveal px-5 md:px-10 pt-20 md:pt-28 max-w-5xl">
        <h2 className="display text-[clamp(2rem,6vw,5rem)] leading-[1.02]">
          A short you can{" "}
          <em className="not-italic underline underline-offset-[10px] decoration-1">trust</em> to sit,
          drive, walk, sweat, fold, fade and outlive the season it was bought in.
        </h2>
      </section>

      {/* FEATURED DROP */}
      <section className="scroll-reveal px-5 md:px-10 pt-20 md:pt-28">
        <div className="flex items-end justify-between mb-10">
          <div>
            <p className="eyebrow text-muted-foreground">Featured Drop</p>
            <h2 className="display text-3xl md:text-5xl mt-3">The Heavyweight Jort</h2>
          </div>
          <Link to="/shop" className="eyebrow underline underline-offset-[6px] hover:opacity-60">
            View all
          </Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-x-4 md:gap-x-8 gap-y-12">
          {featured.map((p) => (
            <ProductCard key={p.slug} product={p} />
          ))}
        </div>
      </section>

      {/* PHILOSOPHY */}
      <section className="scroll-reveal px-5 md:px-10 pt-28 md:pt-40 max-w-3xl">
        <p className="eyebrow text-muted-foreground">On weight</p>
        <p className="mt-6 text-base md:text-lg text-foreground/80 leading-[1.75]">
          Most shorts are made light. These are made with presence. Structured enough to hold
          shape, relaxed enough to move naturally. Designed to feel better the more they're worn.
        </p>
      </section>

      {/* FABRIC / DETAIL */}
      <section className="scroll-reveal mt-28 md:mt-40 grid md:grid-cols-2 gap-0">
        <div className="aspect-[4/5] md:aspect-auto md:min-h-[640px] overflow-hidden">
          <img
            src={fabric}
            alt="Construction detail"
            loading="lazy"
            className="w-full h-full object-cover object-top"          />
        </div>
        <div className="aspect-[4/5] md:aspect-auto bg-secondary flex items-center px-8 md:px-16 py-16">
          <div className="max-w-md">
            <p className="eyebrow text-muted-foreground">Construction</p>
            <h3 className="display text-3xl md:text-5xl mt-4">Built with intention from fit to finish.</h3>
            <p className="mt-6 text-sm text-foreground/80 leading-relaxed">
              Subtle detailing, substantial feel, and made for constant wear.
            </p>
            <dl className="mt-10 grid grid-cols-2 gap-y-5 text-sm">
              {[
                ["Weight", "Heavyweight feel"],
                ["Finish", "Soft washed texture"],
                ["Cut", "Relaxed long fit"],
                ["Release", "Limited run"],
              ].map(([k, v]) => (
                <div key={k}>
                  <dt className="eyebrow text-muted-foreground">{k}</dt>
                  <dd className="mt-1">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      {/* CLOSING WORD */}
      <section className="scroll-reveal px-5 md:px-10 pt-28 md:pt-40 max-w-4xl">
        <p className="eyebrow text-muted-foreground">Closing</p>
        <p className="mt-6 text-xl md:text-3xl leading-[1.4] text-foreground/90 font-light">
          One garment. Two colours. Made in small numbers, restocked rarely, photographed honestly.
          When this drop is gone, it is gone.
        </p>
      </section>

     {/* NEWSLETTER */}
      <section className="scroll-reveal mt-28 md:mt-40 px-5 md:px-10 pb-32">
        <div className="max-w-2xl">
          <p className="eyebrow text-muted-foreground">Newsletter</p>
          <h3 className="display text-3xl md:text-5xl mt-4">Receive early access to new drops.</h3>
          <NewsletterForm />
        </div>
      </section>
    </div>
  );
}