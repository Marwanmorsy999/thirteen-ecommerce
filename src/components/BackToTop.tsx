import { useEffect, useState } from "react";

export function BackToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 400);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <button
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      style={{ opacity: visible ? 1 : 0, pointerEvents: visible ? "auto" : "none" }}
      className="fixed bottom-8 right-8 z-50 w-10 h-10 bg-foreground text-background flex items-center justify-center transition-opacity duration-300 hover:opacity-70"
      aria-label="Back to top"
    >
      ↑
    </button>
  );
}