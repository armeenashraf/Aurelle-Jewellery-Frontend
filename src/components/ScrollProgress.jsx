import { useRef } from "react";
import { gsap, useGSAP } from "../lib/gsap";
import { MOTION_QUERY } from "../lib/motion";

// Thin gold bar across the top that fills as you scroll down the page.
export default function ScrollProgress() {
  const bar = useRef(null);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(MOTION_QUERY, () => {
      gsap.to(bar.current, {
        scaleX: 1,
        ease: "none",
        scrollTrigger: { start: 0, end: "max", scrub: 0.2 },
      });
    });
    return () => mm.revert();
  });

  return <div className="scroll-progress" ref={bar} aria-hidden="true" />;
}
