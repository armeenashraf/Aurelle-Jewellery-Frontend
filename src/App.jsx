import { useEffect } from "react";
import { Routes, Route, useLocation, Link } from "react-router-dom";
import { gsap, ScrollTrigger } from "./lib/gsap";
import Navbar from "./components/Navbar";
import Preloader from "./components/Preloader";
import ScrollProgress from "./components/ScrollProgress";
import { motionOK } from "./lib/motion";
import Footer from "./components/Footer";
import ProtectedRoute from "./components/ProtectedRoute";
import Home from "./pages/Home";
import Shop from "./pages/Shop";
import ProductDetail from "./pages/ProductDetail";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Orders from "./pages/Orders";
import Admin from "./pages/Admin";

function NotFound() {
  return (
    <section className="container page narrow center">
      <h1>This page isn't here</h1>
      <p className="muted">The link may be old, or the piece may have moved.</p>
      <Link to="/shop" className="btn btn-primary">
        Browse jewellery
      </Link>
    </section>
  );
}

export default function App() {
  const { pathname } = useLocation();

  // On every page change: back to top, soft fade in, and let ScrollTrigger re-measure.
  useEffect(() => {
    window.scrollTo(0, 0);
    if (motionOK()) {
      gsap.fromTo("main", { opacity: 0 }, { opacity: 1, duration: 0.45, ease: "power1.out" });
    }
    const t = setTimeout(() => ScrollTrigger.refresh(), 250);
    return () => clearTimeout(t);
  }, [pathname]);

  return (
    <>
      <Preloader />
      <ScrollProgress />
      <Navbar />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/shop" element={<Shop />} />
          <Route path="/product/:id" element={<ProductDetail />} />
          <Route path="/cart" element={<Cart />} />
          <Route
            path="/checkout"
            element={
              <ProtectedRoute>
                <Checkout />
              </ProtectedRoute>
            }
          />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route
            path="/orders"
            element={
              <ProtectedRoute>
                <Orders />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <ProtectedRoute adminOnly>
                <Admin />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
    </>
  );
}
