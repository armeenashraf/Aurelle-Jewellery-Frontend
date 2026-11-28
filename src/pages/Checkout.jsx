import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api, { errMsg } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { SITE, formatPrice } from "../config/site";

export default function Checkout() {
  const { user } = useAuth();
  const { items, subtotal, shipping, total, clear } = useCart();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    fullName: user?.name || "",
    phone: "",
    address: "",
    city: "",
    postalCode: "",
  });
  const [paymentMethod, setPaymentMethod] = useState(SITE.paymentMethods[0].value);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const { data } = await api.post("/orders", {
        items: items.map((i) => ({ product: i._id, qty: i.qty })),
        shippingAddress: form,
        paymentMethod,
      });
      clear();
      navigate("/orders", { state: { placedId: data._id } });
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  if (items.length === 0)
    return (
      <section className="container page narrow center">
        <h1>Your bag is empty</h1>
        <Link to="/shop" className="btn btn-primary">
          Browse jewellery
        </Link>
      </section>
    );

  return (
    <section className="container page">
      <h1>Checkout</h1>
      <form className="checkout-layout" onSubmit={submit}>
        <div className="form">
          <h2>Delivery details</h2>
          <div className="field">
            <label htmlFor="fullName">Full name</label>
            <input id="fullName" className="input" value={form.fullName} onChange={set("fullName")} required />
          </div>
          <div className="field">
            <label htmlFor="phone">Phone number</label>
            <input id="phone" className="input" type="tel" value={form.phone} onChange={set("phone")} required />
          </div>
          <div className="field">
            <label htmlFor="address">Street address</label>
            <input id="address" className="input" value={form.address} onChange={set("address")} required />
          </div>
          <div className="row2">
            <div className="field">
              <label htmlFor="city">City</label>
              <input id="city" className="input" value={form.city} onChange={set("city")} required />
            </div>
            <div className="field">
              <label htmlFor="postalCode">Postal code (optional)</label>
              <input id="postalCode" className="input" value={form.postalCode} onChange={set("postalCode")} />
            </div>
          </div>

          <h2>Payment</h2>
          <div className="radio-cards">
            {SITE.paymentMethods.map((m) => (
              <label key={m.value} className={`radio-card ${paymentMethod === m.value ? "is-active" : ""}`}>
                <input
                  type="radio"
                  name="payment"
                  value={m.value}
                  checked={paymentMethod === m.value}
                  onChange={() => setPaymentMethod(m.value)}
                />
                <span>
                  <strong>{m.label}</strong>
                  <small>{m.note}</small>
                </span>
              </label>
            ))}
          </div>
        </div>

        <aside className="summary">
          <h2>Your order</h2>
          {items.map((i) => (
            <div className="sum-row" key={i._id}>
              <span>
                {i.name} x {i.qty}
              </span>
              <span>{formatPrice(i.price * i.qty)}</span>
            </div>
          ))}
          <hr />
          <div className="sum-row">
            <span>Subtotal</span>
            <span>{formatPrice(subtotal)}</span>
          </div>
          <div className="sum-row">
            <span>Delivery</span>
            <span>{shipping === 0 ? "Free" : formatPrice(shipping)}</span>
          </div>
          <div className="sum-row total">
            <span>Total</span>
            <span>{formatPrice(total)}</span>
          </div>
          {error && <p className="notice error">{error}</p>}
          <button className="btn btn-primary block" disabled={busy}>
            {busy ? "Placing order..." : "Place order"}
          </button>
        </aside>
      </form>
    </section>
  );
}
