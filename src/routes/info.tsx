import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useScrollReveal } from "@/hooks/useScrollReveal";

export const Route = createFileRoute("/info")({
  component: InfoPage,
});

const faqs = [
  {
    q: "Where do you ship?",
    a: "Egypt only for now. We ship via Turbo across all governorates.",
  },
  {
    q: "How long does delivery take?",
    a: "24 hours within the same governorate. Up to 72 hours for cross-governorate orders. 10 days for South Sinai, Red Sea, and Matrouh. Delivery time counts from when the order is handed to Turbo, working days only.",
  },
  {
    q: "What size are the pieces?",
    a: "One size fits all. Our pieces are cut oversized and designed to fit a wide range of bodies. If you're unsure, reach out to us on WhatsApp before ordering.",
  },
  {
    q: "What payment methods do you accept?",
    a: "We accept cash on delivery and online card payments via Paymob.",
  },
  {
    q: "Can I return or exchange my order?",
    a: "All sales are final. We do not offer refunds or exchanges. Please make sure you're happy before placing your order — we're happy to answer any questions first.",
  },
  {
    q: "How do I care for my pieces?",
    a: "Cold wash, inside out. Do not tumble dry. Iron on low heat. These pieces are built to last — treat them right and they will.",
  },
  {
    q: "How do I track my order?",
    a: "Once your order is dispatched, you'll receive a Turbo tracking code via WhatsApp.",
  },
  {
    q: "I have a question not listed here.",
    a: "Reach us on WhatsApp and we'll get back to you as soon as possible.",
  },
];

function FAQItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-b border-border">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between py-5 text-left"
      >
        <span className="text-sm font-medium pr-4">{q}</span>
        <span className="text-lg leading-none flex-shrink-0 text-muted-foreground">
          {open ? "−" : "+"}
        </span>
      </button>
      {open && (
        <p className="pb-5 text-sm text-muted-foreground leading-relaxed">
          {a}
        </p>
      )}
    </div>
  );
}

function InfoPage() {
  useEffect(() => {
    document.title = "Info — 13";
  }, []);
  useScrollReveal();

  return (
    <div className="pb-32">
      {/* Header */}
      <section className="px-5 md:px-10 pt-16 md:pt-24 mb-20">
        <p className="eyebrow text-muted-foreground">Info</p>
        <h1 className="display text-[clamp(2.5rem,8vw,6rem)] mt-4 leading-[1.02]">
          Shipping, Returns & FAQ
        </h1>
      </section>

      <div className="px-5 md:px-10 grid md:grid-cols-12 gap-16 md:gap-24">

        {/* Shipping */}
        <section className="scroll-reveal md:col-span-5">
          <p className="eyebrow text-muted-foreground mb-6">Shipping</p>
          <div className="space-y-6 text-sm text-foreground/80 leading-relaxed">
            <p>
              We ship across Egypt via Turbo. Orders are dispatched within 1 working day of confirmation.
            </p>
            <div className="space-y-3">
              <div className="flex justify-between border-b border-border pb-3">
                <span>Same governorate</span>
                <span className="text-muted-foreground">24 hours</span>
              </div>
              <div className="flex justify-between border-b border-border pb-3">
                <span>Cross governorate</span>
                <span className="text-muted-foreground">Up to 72 hours</span>
              </div>
              <div className="flex justify-between border-b border-border pb-3">
                <span>South Sinai, Red Sea, Matrouh</span>
                <span className="text-muted-foreground">Up to 10 days</span>
              </div>
            </div>
            <p className="text-muted-foreground text-xs">
              Delivery time counts from when the order is handed to Turbo. Working days only.
            </p>
          </div>
        </section>

        {/* Returns */}
        <section className="scroll-reveal md:col-span-5 md:col-start-7">
          <p className="eyebrow text-muted-foreground mb-6">Returns</p>
          <div className="space-y-4 text-sm text-foreground/80 leading-relaxed">
            <p>
              All sales are final. We do not offer refunds or exchanges.
            </p>
            <p>
              Our pieces are one size fits all — designed to fit a wide range of bodies without the guesswork. If you have any questions before ordering, reach out to us on WhatsApp and we'll help you out.
            </p>
            <p className="text-muted-foreground text-xs">
              In the rare case of a manufacturing defect, contact us within 48 hours of receiving your order and we'll make it right.
            </p>
          </div>
        </section>

        {/* FAQ */}
        <section className="scroll-reveal md:col-span-7 md:col-start-1">
          <p className="eyebrow text-muted-foreground mb-6">FAQ</p>
          <div className="border-t border-border">
            {faqs.map((item) => (
              <FAQItem key={item.q} q={item.q} a={item.a} />
            ))}
          </div>
        </section>

      </div>
    </div>
  );
}
