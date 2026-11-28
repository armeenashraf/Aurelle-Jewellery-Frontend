import { useRef, useState } from "react";
import { gsap, useGSAP } from "../lib/gsap";
import { motionOK } from "../lib/motion";
import { SITE } from "../config/site";

const seen = () => {
  try {
    return sessionStorage.getItem("aurelle_intro") === "1";
  } catch {
    return false;
  }
};

// Short opening scene on the first visit of each session: ring draws, name rises, curtain lifts.
export default function Preloader() {
  const root = useRef(null);
  const [done, setDone] = useState(() => seen() || !motionOK());

  useGSAP(
    () => {
      if (done || !root.current) return;
      const finish = () => {
        try {
          sessionStorage.setItem("aurelle_intro", "1");
        } catch {
          /* ignore */
        }
        setDone(true);
      };

      const draws = gsap.utils.toArray(".pl-draw", root.current);
      draws.forEach((p) => {
        const len = p.getTotalLength();
        gsap.set(p, { strokeDasharray: len, strokeDashoffset: len });
      });
      gsap.set(".pl-ch", { yPercent: 115 });

      const tl = gsap.timeline({ onComplete: finish });
      tl.to(draws, { strokeDashoffset: 0, duration: 1, stagger: 0.15, ease: "power2.inOut" })
        .to(".pl-ch", { yPercent: 0, duration: 0.6, stagger: 0.05, ease: "back.out(2)" }, 0.3)
        .to(".pl-inner", { opacity: 0, scale: 1.08, duration: 0.35 }, "+=0.35")
        .to(root.current, { yPercent: -100, duration: 0.9, ease: "power4.inOut" });

      const failsafe = setTimeout(finish, 6000); // never get stuck
      return () => clearTimeout(failsafe);
    },
    { scope: root, dependencies: [done] }
  );

  if (done) return null;

  return (
    <div className="preloader" ref={root} aria-hidden="true">
      <div className="pl-inner">
        <svg className="pl-ring" viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle className="pl-draw" cx="50" cy="56" r="30" />
          <path className="pl-draw" d="M50 16 L66 30 L50 50 L34 30Z" />
          <path className="pl-draw" d="M34 30 H66" />
        </svg>
        <div className="pl-brand">
          {SITE.name.split("").map((c, i) => (
            <span className="pl-ch" key={i}>
              {c}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
