import { useEffect, useRef, useState } from "react";

const reducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// A muted, looping background video that only downloads and plays while it is on screen.
// - hover: true  -> plays only while the mouse is over the parent card (shows the poster otherwise)
// - If the video can not play (or the visitor prefers less motion) the poster photo is shown instead.
export default function AutoVideo({ src, poster, className = "", hover = false }) {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);
  const [failed, setFailed] = useState(false);
  const still = reducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el || still) return;
    if (typeof IntersectionObserver === "undefined") return setInView(true);
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { rootMargin: "200px" });
    io.observe(el);
    return () => io.disconnect();
  }, [still]);

  useEffect(() => {
    const v = ref.current;
    if (!v || still || failed) return;
    if (hover) {
      const card = v.closest(".group") || v.parentElement;
      const play = () => v.play().catch(() => {});
      const stop = () => v.pause();
      card.addEventListener("mouseenter", play);
      card.addEventListener("mouseleave", stop);
      return () => {
        card.removeEventListener("mouseenter", play);
        card.removeEventListener("mouseleave", stop);
      };
    }
    if (inView) v.play().catch(() => {});
    else v.pause();
  }, [inView, hover, still, failed]);

  if (failed || still) {
    return poster ? <img src={poster} alt="" className={className} loading="lazy" /> : null;
  }
  return (
    <video
      ref={ref}
      className={className}
      poster={poster}
      muted
      loop
      playsInline
      preload={!hover && inView ? "auto" : "none"}
      onError={() => setFailed(true)}
      aria-hidden="true"
    >
      {inView || hover ? <source src={src} type="video/mp4" onError={() => setFailed(true)} /> : null}
    </video>
  );
}
