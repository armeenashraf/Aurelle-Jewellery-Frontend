import { useRef } from "react";
import { gsap, ScrollTrigger, useGSAP } from "../lib/gsap";
import { MOTION_QUERY } from "../lib/motion";

const STAR = "M12 0 L15.4 8.6 L24 12 L15.4 15.4 L12 24 L8.6 15.4 L0 12 L8.6 8.6Z";

// Endless scrolling banner. It speeds up when the visitor scrolls fast and slows on hover.
export default function Marquee({ items }) {
  const root = useRef(null);
  const list = [...items, ...items]; // repeated so one group is wider than any screen

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(
        MOTION_QUERY,
        () => {
          const tween = gsap.to(".marquee-group", { xPercent: -100, duration: 30, ease: "none", repeat: -1 });
          const st = ScrollTrigger.create({
            onUpdate: (self) => {
              const boost = 1 + Math.min(Math.abs(self.getVelocity()) / 250, 6);
              gsap.to(tween, {
                timeScale: boost,
                duration: 0.15,
                overwrite: true,
                onComplete: () => gsap.to(tween, { timeScale: 1, duration: 1.2 }),
              });
            },
          });
          const el = root.current;
          const slow = () => gsap.to(tween, { timeScale: 0.2, duration: 0.4 });
          const normal = () => gsap.to(tween, { timeScale: 1, duration: 0.4 });
          el.addEventListener("mouseenter", slow);
          el.addEventListener("mouseleave", normal);
          return () => {
            st.kill();
            el.removeEventListener("mouseenter", slow);
            el.removeEventListener("mouseleave", normal);
          };
        },
        root
      );
      return () => mm.revert();
    },
    { scope: root }
  );

  return (
    <div className="marquee-wrap" aria-hidden="true">
      <div className="marquee" ref={root}>
        <div className="marquee-track">
          {[0, 1].map((g) => (
            <div className="marquee-group" key={g}>
              {list.map((t, i) => (
                <span className="marquee-item" key={i}>
                  {t}
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d={STAR} fill="currentColor" />
                  </svg>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
