import { gsap } from "./gsap";
import { motionOK } from "./motion";

const STAR = "M0 -12 L3.4 -3.4 L12 0 L3.4 3.4 L0 12 L-3.4 3.4 L-12 0 L-3.4 -3.4Z";
const COLORS = ["#D9B97A", "#B38B4D", "#F4E3B8", "#5A1B2C", "#E7C3BA", "#FFFFFF"];
const NS = "http://www.w3.org/2000/svg";

// Burst of gold stars from the middle of an element (used on "Add to bag").
export function sparkleBurst(el, count = 18) {
  if (!el || !motionOK()) return;
  const r = el.getBoundingClientRect();
  const cx = r.left + r.width / 2;
  const cy = r.top + r.height / 2;
  const layer = document.createElement("div");
  layer.className = "fx-layer";
  document.body.appendChild(layer);

  for (let i = 0; i < count; i++) {
    const size = 12 + Math.random() * 18;
    const s = document.createElementNS(NS, "svg");
    s.setAttribute("viewBox", "-13 -13 26 26");
    s.setAttribute("width", size);
    s.setAttribute("height", size);
    s.setAttribute("class", "fx-star");
    s.style.left = `${cx - size / 2}px`;
    s.style.top = `${cy - size / 2}px`;
    const path = document.createElementNS(NS, "path");
    path.setAttribute("d", STAR);
    path.setAttribute("fill", COLORS[i % COLORS.length]);
    s.appendChild(path);
    layer.appendChild(s);

    const angle = Math.random() * Math.PI * 2;
    const dist = 70 + Math.random() * 120;
    gsap.fromTo(
      s,
      { x: 0, y: 0, scale: 0, rotation: 0, opacity: 1 },
      {
        x: Math.cos(angle) * dist,
        y: Math.sin(angle) * dist - 40,
        scale: 0.8 + Math.random() * 1.2,
        rotation: Math.random() * 360,
        duration: 0.9 + Math.random() * 0.5,
        ease: "power3.out",
      }
    );
    gsap.to(s, { opacity: 0, duration: 0.5, delay: 0.7 + Math.random() * 0.3 });
  }
  setTimeout(() => layer.remove(), 2000);
}

// 3D tilt with a light sweep that follows the mouse.
export function attachTilt(el, { max = 9, scale = 1.04 } = {}) {
  if (!el || !window.matchMedia("(hover: hover)").matches) return () => {};
  gsap.set(el, { transformPerspective: 900 });
  const rx = gsap.quickTo(el, "rotationX", { duration: 0.4, ease: "power3.out" });
  const ry = gsap.quickTo(el, "rotationY", { duration: 0.4, ease: "power3.out" });

  const move = (e) => {
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    ry(px * max * 2);
    rx(-py * max * 2);
    el.style.setProperty("--mx", `${(px + 0.5) * 100}%`);
    el.style.setProperty("--my", `${(py + 0.5) * 100}%`);
  };
  const enter = () => gsap.to(el, { scale, duration: 0.3, ease: "power2.out" });
  const leave = () => {
    rx(0);
    ry(0);
    gsap.to(el, { scale: 1, duration: 0.5, ease: "power2.out" });
  };

  el.addEventListener("mousemove", move);
  el.addEventListener("mouseenter", enter);
  el.addEventListener("mouseleave", leave);
  return () => {
    el.removeEventListener("mousemove", move);
    el.removeEventListener("mouseenter", enter);
    el.removeEventListener("mouseleave", leave);
    gsap.set(el, { clearProps: "transform" });
  };
}

// Button gently follows the cursor, then springs back.
export function attachMagnetic(el, strength = 0.35) {
  if (!el || !window.matchMedia("(hover: hover)").matches) return () => {};
  const xTo = gsap.quickTo(el, "x", { duration: 0.6, ease: "elastic.out(1, 0.45)" });
  const yTo = gsap.quickTo(el, "y", { duration: 0.6, ease: "elastic.out(1, 0.45)" });
  const move = (e) => {
    const r = el.getBoundingClientRect();
    xTo((e.clientX - (r.left + r.width / 2)) * strength);
    yTo((e.clientY - (r.top + r.height / 2)) * strength);
  };
  const leave = () => {
    xTo(0);
    yTo(0);
  };
  el.addEventListener("mousemove", move);
  el.addEventListener("mouseleave", leave);
  return () => {
    el.removeEventListener("mousemove", move);
    el.removeEventListener("mouseleave", leave);
    gsap.set(el, { clearProps: "x,y" });
  };
}
