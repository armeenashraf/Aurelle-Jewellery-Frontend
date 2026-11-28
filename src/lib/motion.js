import { SITE } from "../config/site";

// Used by every GSAP animation. See "respectReducedMotion" in config/site.js
export const MOTION_QUERY = SITE.respectReducedMotion
  ? "(prefers-reduced-motion: no-preference)"
  : "(min-width: 0px)";

export const motionOK = () =>
  !SITE.respectReducedMotion || !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
