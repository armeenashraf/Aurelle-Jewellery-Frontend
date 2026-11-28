import { useRef } from "react";
import { gsap, useGSAP } from "../lib/gsap";
import { MOTION_QUERY } from "../lib/motion";

const STAR = "M0 -12 L3.4 -3.4 L12 0 L3.4 3.4 L0 12 L-3.4 3.4 L-12 0 L-3.4 -3.4Z";
const SPOTS = Array.from({ length: 24 }, (_, i) => ({
  left: (i * 37 + 11) % 100,
  top: (i * 53 + 7) % 100,
  size: 8 + ((i * 7) % 16),
}));

// Gold stars that twinkle and drift behind the hero.
export default function Sparkles() {
  const root = useRef(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(
        MOTION_QUERY,
        () => {
          gsap.utils.toArray(".sp", root.current).forEach((el) => {
            gsap.fromTo(
              el,
              { scale: 0, opacity: 0 },
              {
                scale: gsap.utils.random(0.6, 1.4),
                opacity: gsap.utils.random(0.45, 1),
                duration: gsap.utils.random(0.8, 1.6),
                delay: gsap.utils.random(0, 2.5),
                repeat: -1,
                yoyo: true,
                repeatDelay: gsap.utils.random(0, 1.5),
                ease: "sine.inOut",
              }
            );
            gsap.to(el, {
              x: gsap.utils.random(-30, 30),
              y: gsap.utils.random(-36, 36),
              rotation: gsap.utils.random(-90, 90),
              duration: gsap.utils.random(3, 6),
              repeat: -1,
              yoyo: true,
              ease: "sine.inOut",
            });
          });
        },
        root
      );
      return () => mm.revert();
    },
    { scope: root }
  );

  return (
    <div className="sparkles" ref={root} aria-hidden="true">
      {SPOTS.map((p, i) => (
        <svg
          key={i}
          className="sp"
          viewBox="-13 -13 26 26"
          style={{ left: `${p.left}%`, top: `${p.top}%`, width: p.size, height: p.size }}
        >
          <path d={STAR} fill="currentColor" />
        </svg>
      ))}
    </div>
  );
}
