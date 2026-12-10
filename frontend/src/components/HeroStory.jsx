import { useEffect, useRef, useState } from "react";

// Home page background: real shoppers with shopping bags (Mixkit, free licence).
// The two clips fade into each other every few seconds.
const CLIPS = ["/videos/hero-shoppers.mp4", "/videos/hero-bags.mp4"];
const SECONDS = 7;
const POSTER = "/images/hero-shoppers.jpg";

const reducedMotion = () => typeof window !== "undefined" && window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export default function HeroStory() {
  const [active, setActive] = useState(0);
  const [loadSecond, setLoadSecond] = useState(false); // download the 2nd clip only after the 1st is playing
  const refs = useRef([]);
  const still = reducedMotion();

  useEffect(() => {
    if (still) return;
    const t = setTimeout(() => {
      // while the tab is hidden, keep the same clip (the timer restarts on the next change)
      if (!document.hidden) setActive((a) => (a + 1) % CLIPS.length);
    }, SECONDS * 1000);
    return () => clearTimeout(t);
  }, [active, still]);

  useEffect(() => {
    refs.current.forEach((v, i) => {
      if (!v) return;
      if (i === active) {
        try { v.currentTime = 0; } catch (e) { /* not loaded yet */ }
        v.play().catch(() => {});
      } else {
        setTimeout(() => v.pause(), 1300); // after the fade
      }
    });
  }, [active]);

  if (still) return <img src={POSTER} alt="" className="absolute inset-0 h-full w-full object-cover" />;

  return (
    <div className="absolute inset-0 overflow-hidden" aria-hidden="true">
      <img src={POSTER} alt="" className="absolute inset-0 h-full w-full object-cover" />
      {CLIPS.map((src, i) => (
        <video
          key={src}
          ref={(el) => (refs.current[i] = el)}
          className={"story-clip absolute inset-0 h-full w-full object-cover " + (i === active ? "is-active" : "")}
          muted
          playsInline
          loop
          autoPlay={i === 0}
          preload={i === 0 || loadSecond ? "auto" : "none"}
          src={i === 0 || loadSecond ? src : undefined}
          onPlaying={i === 0 && !loadSecond ? () => setLoadSecond(true) : undefined}
        />
      ))}
    </div>
  );
}
