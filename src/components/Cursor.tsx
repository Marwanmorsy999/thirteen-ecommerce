import { useEffect, useRef } from "react";

export function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let mouseX = 0, mouseY = 0;
    let ringX = 0, ringY = 0;

    const onMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      if (dot.current) {
        dot.current.style.left = `${mouseX}px`;
        dot.current.style.top = `${mouseY}px`;
        dot.current.style.opacity = "1";
      }
      if (ring.current) {
        ring.current.style.opacity = "1";
      }
    };

    const animate = () => {
      ringX += (mouseX - ringX) * 0.12;
      ringY += (mouseY - ringY) * 0.12;
      if (ring.current) {
        ring.current.style.left = `${ringX}px`;
        ring.current.style.top = `${ringY}px`;
      }
      requestAnimationFrame(animate);
    };

    const onEnter = () => {
      if (ring.current) {
        ring.current.style.width = "60px";
        ring.current.style.height = "60px";
        ring.current.style.borderWidth = "2px";
      }
    };

    const onLeave = () => {
      if (ring.current) {
        ring.current.style.width = "40px";
        ring.current.style.height = "40px";
        ring.current.style.borderWidth = "1.5px";
      }
    };

    window.addEventListener("mousemove", onMove);
    animate();

    const addListeners = () => {
      document.querySelectorAll("a, button").forEach((el) => {
        el.addEventListener("mouseenter", onEnter);
        el.addEventListener("mouseleave", onLeave);
      });
    };

    addListeners();
    const observer = new MutationObserver(addListeners);
    observer.observe(document.body, { childList: true, subtree: true });

    return () => {
      window.removeEventListener("mousemove", onMove);
      observer.disconnect();
    };
  }, []);

  return (
    <>
      <div
        ref={dot}
        style={{
          position: "fixed",
          width: "10px",
          height: "10px",
          backgroundColor: "#111",
          borderRadius: "50%",
          pointerEvents: "none",
          zIndex: 9999,
          transform: "translate(-50%, -50%)",
          opacity: 0,
          transition: "opacity 0.2s",
        }}
      />
      <div
        ref={ring}
        style={{
          position: "fixed",
          width: "40px",
          height: "40px",
          border: "1.5px solid #111",
          borderRadius: "50%",
          pointerEvents: "none",
          zIndex: 9998,
          transform: "translate(-50%, -50%)",
          opacity: 0,
          transition: "width 0.2s, height 0.2s, opacity 0.2s, border-width 0.2s",
        }}
      />
    </>
  );
}
