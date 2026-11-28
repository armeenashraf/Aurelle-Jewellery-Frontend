import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import api, { errMsg } from "../api/client";
import { gsap, useGSAP } from "../lib/gsap";
import { MOTION_QUERY } from "../lib/motion";
import { attachMagnetic } from "../lib/fx";
import useReveal from "../hooks/useReveal";
import ProductCard from "../components/ProductCard";
import JewelArt from "../components/JewelArt";
import Marquee from "../components/Marquee";
import Sparkles from "../components/Sparkles";
import { SITE, formatPrice } from "../config/site";
import { ShieldIcon, TruckIcon, ReturnIcon } from "../components/Icons";

// Edit the hero headline here (one string per line).
const HERO_LINES = ["Jewellery made", "to be handed", "down."];

// Edit the scrolling banner here.
const BANNER = [
  "Free insured delivery",
  "18k and 22k gold",
  "Finished by hand in Karachi",
  "30-day returns",
  "New pieces every week",
];

// Four-point sparkle path
const star = (cx, cy, s) =>
  `M${cx} ${cy - s} L${cx + s * 0.28} ${cy - s * 0.28} L${cx + s} ${cy} L${cx + s * 0.28} ${cy + s * 0.28} L${cx} ${cy + s} L${cx - s * 0.28} ${cy + s * 0.28} L${cx - s} ${cy} L${cx - s * 0.28} ${cy - s * 0.28}Z`;

export default function Home() {
  const page = useRef(null);
  const hero = useRef(null);
  const catsRef = useRef(null);
  const featuredGrid = useRef(null);
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/products", { params: { featured: true, limit: 8 } })
      .then(({ data }) => setFeatured(data))
      .catch((e) => setError(errMsg(e)))
      .finally(() => setLoading(false));
  }, []);

  useReveal(catsRef, []);
  useReveal(featuredGrid, [featured]);

  // A golden glow follows the mouse across the hero
  useEffect(() => {
    const el = hero.current;
    if (!el || !window.matchMedia("(hover: hover)").matches) return;
    const move = (e) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty("--gx", `${((e.clientX - r.left) / r.width) * 100}%`);
      el.style.setProperty("--gy", `${((e.clientY - r.top) / r.height) * 100}%`);
    };
    el.addEventListener("mousemove", move);
    return () => el.removeEventListener("mousemove", move);
  }, []);

  // THE show: letters bounce in, the ring draws itself, the gem lights up, a gem orbits the ring,
  // buttons follow your cursor. Plus a parallax on the dark story section.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(
        MOTION_QUERY,
        () => {
          let firstVisit = true;
          try {
            firstVisit = sessionStorage.getItem("aurelle_intro") !== "1";
          } catch {
            /* ignore */
          }

          const paths = gsap.utils.toArray(".draw", page.current);
          paths.forEach((p) => {
            const len = p.getTotalLength();
            gsap.set(p, { strokeDasharray: len, strokeDashoffset: len });
          });
          gsap.set(".gem-fill", { opacity: 0 });
          gsap.set(".spark", { scale: 0, opacity: 0 });
          gsap.set(".ch", { yPercent: 125, rotation: 14, scale: 0.7, transformOrigin: "0% 100%" });
          gsap.set(".hero-fade", { opacity: 0, y: 24 });
          gsap.set(".orbit-g", { opacity: 0 });

          const tl = gsap.timeline({ delay: firstVisit ? 1.9 : 0.1, defaults: { ease: "power3.out" } });
          tl.to(".ch", { yPercent: 0, rotation: 0, scale: 1, duration: 0.9, stagger: 0.03, ease: "back.out(1.8)" })
            .to(paths, { strokeDashoffset: 0, duration: 1.8, stagger: 0.16, ease: "power2.inOut" }, 0.1)
            .to(".hero-fade", { opacity: 1, y: 0, duration: 0.8, stagger: 0.12, ease: "back.out(1.6)" }, 0.8)
            .to(".gem-fill", { opacity: 1, duration: 0.9 }, 1.5)
            .to(".spark", { scale: 1, opacity: 1, duration: 0.6, stagger: 0.15, ease: "back.out(3)" }, 1.8)
            .to(".orbit-g", { opacity: 1, duration: 0.4 }, 1.9)
            .add(() => {
              gsap.to(".ring-art", { y: -12, duration: 3, ease: "sine.inOut", yoyo: true, repeat: -1 });
              gsap.to(".orbit-g", { rotation: 360, svgOrigin: "200 205", duration: 10, ease: "none", repeat: -1 });
              gsap.to(".spark", {
                scale: 0.55,
                opacity: 0.35,
                duration: 1.2,
                ease: "sine.inOut",
                yoyo: true,
                repeat: -1,
                stagger: 0.3,
              });
            });

          gsap.to(".story-art", {
            yPercent: -10,
            ease: "none",
            scrollTrigger: { trigger: ".story", start: "top bottom", end: "bottom top", scrub: true },
          });

          const off = gsap.utils.toArray(".magnetic", page.current).map((b) => attachMagnetic(b));
          return () => off.forEach((fn) => fn());
        },
        page
      );
      return () => mm.revert();
    },
    { scope: page }
  );

  return (
    <div ref={page}>
      {/* HERO */}
      <section className="hero" ref={hero}>
        <Sparkles />
        <div className="container hero-grid">
          <div className="hero-copy">
            <h1 className="headline" aria-label={HERO_LINES.join(" ")}>
              {HERO_LINES.map((l) => (
                <span className="line" key={l} aria-hidden="true">
                  <span className="line-inner">
                    {l.split("").map((c, i) => (
                      <span className="ch" key={i}>
                        {c === " " ? "\u00A0" : c}
                      </span>
                    ))}
                  </span>
                </span>
              ))}
            </h1>
            <p className="lede hero-fade">
              Rings, necklaces, earrings and bracelets in 18k and 22k gold, finished by hand in
              Karachi. Free insured delivery over {formatPrice(SITE.freeShippingOver)}.
            </p>
            <div className="hero-actions hero-fade">
              <Link to="/shop" className="btn btn-primary btn-pulse magnetic">
                Shop all jewellery
              </Link>
              <Link to="/shop?category=rings" className="btn btn-ghost magnetic">
                See rings
              </Link>
            </div>
          </div>

          <div className="hero-art" aria-hidden="true">
            <svg
              className="hero-ring"
              viewBox="0 0 400 400"
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle className="draw" cx="200" cy="205" r="176" strokeWidth="1" opacity=".55" />
              <circle className="draw" cx="200" cy="205" r="142" strokeWidth="1" opacity=".3" />
              <g className="orbit-g">
                <circle cx="200" cy="29" r="6" fill="currentColor" stroke="none" />
                <circle cx="200" cy="29" r="12" strokeWidth="1" opacity=".5" />
              </g>
              <g className="ring-art">
                <ellipse className="draw" cx="200" cy="264" rx="92" ry="96" strokeWidth="3" />
                <ellipse className="draw" cx="200" cy="264" rx="80" ry="84" strokeWidth="1.5" opacity=".5" />
                <path className="gem-fill" d="M200 96 L254 138 L200 198 L146 138 Z" fill="currentColor" fillOpacity=".2" stroke="none" />
                <path className="draw" d="M200 96 L254 138 L200 198 L146 138 Z" strokeWidth="3" />
                <path className="draw" d="M146 138 H254 M200 96 L176 138 L200 198 L224 138 L200 96" strokeWidth="1.6" />
              </g>
              <path className="spark" d={star(306, 78, 18)} fill="currentColor" stroke="none" />
              <path className="spark" d={star(92, 150, 11)} fill="currentColor" stroke="none" />
              <path className="spark" d={star(318, 262, 9)} fill="currentColor" stroke="none" />
            </svg>
          </div>
        </div>
      </section>

      <Marquee items={BANNER} />

      {/* PROMISES */}
      <section className="benefits">
        <div className="container benefits-grid">
          <div className="benefit">
            <ShieldIcon />
            <div>
              <h3>Certified metals and stones</h3>
              <p>Gold is hallmarked, and every diamond ships with a grading note.</p>
            </div>
          </div>
          <div className="benefit">
            <ReturnIcon />
            <div>
              <h3>30-day returns</h3>
              <p>Unworn pieces can be returned for a refund or an exchange.</p>
            </div>
          </div>
          <div className="benefit">
            <TruckIcon />
            <div>
              <h3>Insured delivery</h3>
              <p>
                Free over {formatPrice(SITE.freeShippingOver)}, {formatPrice(SITE.shippingFee)} below that.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="section">
        <div className="container">
          <div className="section-head">
            <h2>Shop by piece</h2>
          </div>
          <div className="cats" ref={catsRef}>
            {SITE.categories.map((c, i) => (
              <Link key={c.slug} to={`/shop?category=${c.slug}`} className="cat-tile reveal">
                <div className={`art-tile tint-${["gold", "rose-gold", "silver", "gold"][i % 4]}`}>
                  <JewelArt category={c.slug} metal={["gold", "rose-gold", "silver", "gold"][i % 4]} />
                </div>
                <h3>{c.label}</h3>
                <p className="muted small">{c.blurb}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURED */}
      <section className="section section-tint">
        <div className="container">
          <div className="section-head split">
            <h2>Pieces people are choosing</h2>
            <Link to="/shop" className="text-link">
              View everything
            </Link>
          </div>
          <div ref={featuredGrid}>
            {error && <p className="notice error">We couldn't load the collection: {error}. Is the backend running?</p>}
            {loading && (
              <div className="grid">
                {[0, 1, 2, 3].map((n) => (
                  <div key={n} className="skeleton" />
                ))}
              </div>
            )}
            {!loading && !error && featured.length === 0 && (
              <p className="muted">No featured pieces yet. Mark products as featured in the Admin page.</p>
            )}
            <div className="grid">
              {featured.map((p) => (
                <ProductCard key={p._id} product={p} />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* STORY */}
      <section className="story">
        <div className="container story-grid">
          <div className="story-art" aria-hidden="true">
            <JewelArt category="rings" metal="gold" />
          </div>
          <div className="story-copy">
            <h2>Cut, set and finished by hand</h2>
            <p>
              Each piece starts as a sketch and passes through three pairs of hands: the caster, the
              stone setter and the polisher. Nothing leaves the bench until it has been checked under
              a loupe.
            </p>
            <p>
              We use 18k and 22k gold, sterling silver and natural stones, and we say so on every
              product page, so you always know what you are buying.
            </p>
            <Link to="/shop" className="btn btn-gold">
              Explore the collection
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
