import { Link } from "react-router-dom";
import { SITE } from "../config/site";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div>
          <p className="brand">{SITE.name}</p>
          <p className="muted-on-dark">{SITE.tagline}</p>
        </div>
        <div>
          <h4>Shop</h4>
          <ul>
            {SITE.categories.map((c) => (
              <li key={c.slug}>
                <Link to={`/shop?category=${c.slug}`}>{c.label}</Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h4>Your account</h4>
          <ul>
            <li>
              <Link to="/orders">My orders</Link>
            </li>
            <li>
              <Link to="/cart">Shopping bag</Link>
            </li>
            <li>
              <Link to="/login">Sign in</Link>
            </li>
          </ul>
        </div>
        <div>
          <h4>Contact</h4>
          <ul>
            <li>{SITE.email}</li>
            <li>{SITE.phone}</li>
            <li>{SITE.city}</li>
          </ul>
        </div>
      </div>
      <div className="container footer-base">
        <p>
          &copy; {new Date().getFullYear()} {SITE.name}. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
