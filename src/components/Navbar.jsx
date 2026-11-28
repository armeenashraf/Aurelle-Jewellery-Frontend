import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { gsap } from "../lib/gsap";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { SITE } from "../config/site";
import { motionOK } from "../lib/motion";
import { BagIcon, MenuIcon, CloseIcon } from "./Icons";

export default function Navbar() {
  const { count } = useCart();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const badge = useRef(null);
  const firstRun = useRef(true);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Little bounce on the bag badge whenever the count changes
  useEffect(() => {
    if (firstRun.current) {
      firstRun.current = false;
      return;
    }
    if (badge.current && motionOK()) {
      gsap.fromTo(badge.current, { scale: 1.7 }, { scale: 1, duration: 0.55, ease: "back.out(3)" });
    }
  }, [count]);

  const close = () => setOpen(false);
  const signOut = () => {
    logout();
    close();
    navigate("/");
  };

  return (
    <header className={`nav ${scrolled ? "is-scrolled" : ""}`}>
      <div className="container nav-inner">
        <Link to="/" className="brand" onClick={close}>
          {SITE.name}
        </Link>

        <nav className={`nav-links ${open ? "is-open" : ""}`} aria-label="Main">
          <NavLink to="/shop" end onClick={close}>
            All jewellery
          </NavLink>
          {SITE.categories.map((c) => (
            <Link key={c.slug} to={`/shop?category=${c.slug}`} onClick={close}>
              {c.label}
            </Link>
          ))}
          <span className="nav-sep" aria-hidden="true" />
          {user ? (
            <>
              <NavLink to="/orders" onClick={close}>
                My orders
              </NavLink>
              {user.isAdmin && (
                <NavLink to="/admin" onClick={close}>
                  Admin
                </NavLink>
              )}
              <button className="link-btn" onClick={signOut}>
                Sign out
              </button>
            </>
          ) : (
            <NavLink to="/login" onClick={close}>
              Sign in
            </NavLink>
          )}
        </nav>

        <div className="nav-actions">
          <Link to="/cart" className="icon-btn" aria-label={`Bag, ${count} items`} onClick={close}>
            <BagIcon />
            {count > 0 && (
              <span className="badge" ref={badge}>
                {count}
              </span>
            )}
          </Link>
          <button
            className="icon-btn menu-btn"
            onClick={() => setOpen((o) => !o)}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
          >
            {open ? <CloseIcon /> : <MenuIcon />}
          </button>
        </div>
      </div>
    </header>
  );
}
