import { Link } from "react-router-dom";
import ProductImage from "../components/ProductImage";
import { useCart } from "../context/CartContext";
import { SITE, formatPrice } from "../config/site";

export default function Cart() {
  const { items, setQty, removeItem, subtotal, shipping, total } = useCart();

  if (items.length === 0)
    return (
      <section className="container page narrow center">
        <h1>Your bag is empty</h1>
        <p className="muted">Pieces you add will wait for you here.</p>
        <Link to="/shop" className="btn btn-primary">
          Browse jewellery
        </Link>
      </section>
    );

  const remaining = SITE.freeShippingOver - subtotal;

  return (
    <section className="container page">
      <h1>Your bag</h1>

      <div className="cart-layout">
        <div className="cart-list">
          {items.map((i) => (
            <div className="cart-row" key={i._id}>
              <Link to={`/product/${i._id}`} className="cart-thumb">
                <ProductImage product={i} />
              </Link>
              <div className="cart-info">
                <h3>
                  <Link to={`/product/${i._id}`}>{i.name}</Link>
                </h3>
                <p className="muted small">{formatPrice(i.price)} each</p>
                <button className="link-btn small" onClick={() => removeItem(i._id)}>
                  Remove
                </button>
              </div>
              <div className="stepper" role="group" aria-label={`Quantity of ${i.name}`}>
                <button onClick={() => setQty(i._id, i.qty - 1)} aria-label="Decrease quantity">
                  -
                </button>
                <span>{i.qty}</span>
                <button onClick={() => setQty(i._id, i.qty + 1)} aria-label="Increase quantity">
                  +
                </button>
              </div>
              <p className="price line-total">{formatPrice(i.price * i.qty)}</p>
            </div>
          ))}
        </div>

        <aside className="summary">
          <h2>Order summary</h2>
          {remaining > 0 ? (
            <p className="small muted">Add {formatPrice(remaining)} more for free delivery.</p>
          ) : (
            <p className="small">You have free insured delivery.</p>
          )}
          <div className="progress" aria-hidden="true">
            <span style={{ width: `${Math.min(100, (subtotal / SITE.freeShippingOver) * 100)}%` }} />
          </div>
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
          <Link to="/checkout" className="btn btn-primary block">
            Continue to checkout
          </Link>
        </aside>
      </div>
    </section>
  );
}
