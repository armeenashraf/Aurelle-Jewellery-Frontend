import { gsap, ScrollTrigger, useGSAP } from "../lib/gsap";
import { MOTION_QUERY } from "../lib/motion";

// Pops every ".reveal" element inside `scope` into view as it scrolls on screen:
// rises, grows and settles with a little bounce, one after another.
export default function useReveal(scope, deps = []) {
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_QUERY, () => {
        const items = gsap.utils.toArray(".reveal", scope.current);
        if (!items.length) return;
        gsap.set(items, { opacity: 0, y: 70, scale: 0.9, rotation: 2 });
        ScrollTrigger.batch(items, {
          start: "top 94%",
          once: true,
          onEnter: (batch) =>
            gsap.to(batch, {
              opacity: 1,
              y: 0,
              scale: 1,
              rotation: 0,
              duration: 0.9,
              ease: "back.out(1.5)",
              stagger: 0.1,
              overwrite: true,
            }),
        });
      });
      return () => mm.revert();
    },
    { scope, dependencies: deps, revertOnUpdate: true }
  );
}
