import { useEffect, useRef } from "react";

// Thin gold bar at the very top that shows how far down the page the visitor has scrolled
export default function ScrollProgress() {
  const bar = useRef(null);
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? window.scrollY / max : 0;
      if (bar.current) bar.current.style.transform = "scaleX(" + p + ")";
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);
  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[3px] print:hidden" aria-hidden="true">
      <div ref={bar} className="h-full origin-left bg-gradient-to-r from-accent-500 via-accent-300 to-accent-500" style={{ transform: "scaleX(0)" }} />
    </div>
  );
}
