import { useEffect, useRef, useState } from "react";

// Fades the content in when it scrolls into view.
// variant: "up" (default), "left" (slides in from the left) or "zoom"
export default function Reveal({ children, delay = 0, className = "", variant = "up" }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return setVisible(true);
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          io.disconnect();
        }
      },
      { threshold: 0.08 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} style={{ animationDelay: delay + "ms" }} className={"reveal " + (variant !== "up" ? "reveal-" + variant + " " : "") + (visible ? "is-visible " : "") + className}>
      {children}
    </div>
  );
}
