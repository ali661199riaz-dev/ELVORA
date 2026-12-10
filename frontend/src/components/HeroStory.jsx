import { useEffect, useRef, useState } from "react";

// The home page background tells the real ELVORA story in 4 short clips:
// browse -> packed -> courier -> delivered. Clips crossfade every few seconds,
// with "story" progress bars the visitor can click.
// Videos: Mixkit (free licence), see public/images/CREDITS.json.
const CLIPS = [
  { src: "/videos/hero-browse.mp4", step: "01", text: "Browse thousands of products" },
  { src: "/videos/step-pack.mp4", step: "02", text: "Your order is packed with care" },
  { src: "/videos/hero-courier.mp4", step: "03", text: "Handed to our courier" },
  { src: "/videos/hero-deliver.mp4", step: "04", text: "Delivered to your door" },
];
const SECONDS = 6;
const POSTER = "/images/hero-browse.jpg";

const reducedMotion = () => typeof window !== "undefined" && window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export default function HeroStory() {
  const [active, setActive] = useState(0);
  const [loaded, setLoaded] = useState(() => new Set([0, 1])); // only download what is (almost) needed
  const [paused, setPaused] = useState(false);
  const refs = useRef([]);
  const still = reducedMotion();

  // Next clip every SECONDS (stops while the tab is hidden)
  useEffect(() => {
    if (still || paused) return;
    const t = setTimeout(() => setActive((a) => (a + 1) % CLIPS.length), SECONDS * 1000);
    return () => clearTimeout(t);
  }, [active, paused, still]);

  useEffect(() => {
    const onVis = () => setPaused(document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  // Start the active clip from the beginning, pause the others, preload the next one
  useEffect(() => {
    setLoaded((l) => (l.has((active + 1) % CLIPS.length) ? l : new Set([...l, (active + 1) % CLIPS.length])));
    refs.current.forEach((v, i) => {
      if (!v) return;
      if (i === active) {
        try { v.currentTime = 0; } catch (e) { /* not loaded yet */ }
        v.play().catch(() => {});
      } else {
        setTimeout(() => v.pause(), 1200); // after the crossfade
      }
    });
  }, [active]);

  if (still) {
    return <img src={POSTER} alt="" className="absolute inset-0 h-full w-full object-cover" />;
  }

  return (
    <>
      <div className="absolute inset-0 overflow-hidden" aria-hidden="true">
        <img src={POSTER} alt="" className="absolute inset-0 h-full w-full object-cover" />
        {CLIPS.map((c, i) => (
          <video
            key={c.src}
            ref={(el) => (refs.current[i] = el)}
            className={"story-clip absolute inset-0 h-full w-full object-cover " + (i === active ? "is-active" : "")}
            muted
            playsInline
            loop
            preload={loaded.has(i) ? "auto" : "none"}
            src={loaded.has(i) ? c.src : undefined}
          />
        ))}
      </div>

      {/* Story progress + caption (click a bar to jump) */}
      <div className="absolute bottom-16 right-8 z-20 hidden w-72 md:block">
        <div key={active} className="story-caption mb-2 flex items-baseline gap-2 text-white">
          <span className="font-display text-2xl text-accent-300">{CLIPS[active].step}</span>
          <span className="text-sm font-medium text-white/90">{CLIPS[active].text}</span>
        </div>
        <div className="flex gap-1.5">
          {CLIPS.map((c, i) => (
            <button
              key={c.src}
              type="button"
              onClick={() => setActive(i)}
              className="group h-4 flex-1 py-1.5"
              aria-label={"Show: " + c.text}
              aria-current={i === active}
            >
              <span className="block h-1 overflow-hidden rounded-full bg-white/25 transition group-hover:bg-white/40">
                <span
                  key={i === active ? "run-" + active : "idle"}
                  className={"block h-full rounded-full bg-accent-300 " + (i < active ? "w-full" : i === active ? "story-progress" : "w-0")}
                  style={i === active ? { animationDuration: SECONDS + "s", animationPlayState: paused ? "paused" : "running" } : undefined}
                />
              </span>
            </button>
          ))}
        </div>
      </div>
    </>
  );
}
