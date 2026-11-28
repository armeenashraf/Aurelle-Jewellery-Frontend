import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import api, { errMsg } from "../api/client";
import { SITE, formatPrice } from "../config/site";

const fmtDate = (d) =>
  new Date(d).toLocaleDateString(SITE.locale, { day: "numeric", month: "short", year: "numeric" });

export default function Orders() {
  const location = useLocation();
  const placedId = location.state?.placedId;
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/orders/mine")
      .then(({ data }) => setOrders(data))
      .catch((e) => setError(errMsg(e)))
      .finally(() => setLoading(false));
  }, []);

  return (
    <section className="container page narrow-wide">
      <h1>My orders</h1>

      {placedId && (
        <p className="notice success">
          Thank you. Your order #{placedId.slice(-6).toUpperCase()} is placed. We will call to confirm
          delivery.
        </p>
      )}
      {error && <p className="notice error">{error}</p>}
      {loading && <p className="muted">Loading your orders...</p>}

      {!loading && !error && orders.length === 0 && (
        <div className="empty">
          <h2>No orders yet</h2>
          <p className="muted">When you place an order it will show up here.</p>
          <Link to="/shop" className="btn btn-primary">
            Browse jewellery
          </Link>
        </div>
      )}

      {orders.map((o) => (
        <article className="order" key={o._id}>
          <header className="order-head">
            <div>
              <h2>Order #{o._id.slice(-6).toUpperCase()}</h2>
              <p className="muted small">Placed {fmtDate(o.createdAt)}</p>
            </div>
            <span className={`pill status-${o.status}`}>{o.status}</span>
          </header>
          <ul className="order-items">
            {o.items.map((i) => (
              <li key={i.product}>
                <span>
                  {i.name} x {i.qty}
                </span>
                <span>{formatPrice(i.price * i.qty)}</span>
              </li>
            ))}
          </ul>
          <div className="order-foot">
            <p className="muted small">
              Deliver to {o.shippingAddress.fullName}, {o.shippingAddress.address}, {o.shippingAddress.city}
            </p>
            <p className="price">
              Total {formatPrice(o.totalPrice)}
            </p>
          </div>
        </article>
      ))}
    </section>
  );
}
