import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api, { errMsg } from "../api/client";
import useReveal from "../hooks/useReveal";
import ProductImage from "../components/ProductImage";
import ProductCard from "../components/ProductCard";
import { useCart } from "../context/CartContext";
import { SITE, formatPrice } from "../config/site";
import { sparkleBurst } from "../lib/fx";

export default function ProductDetail() {
  const { id } = useParams();
  const { addItem } = useCart();
  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const [error, setError] = useState("");
  const relatedRef = useRef(null);

  useEffect(() => {
    let ignore = false;
    setProduct(null);
    setError("");
    setQty(1);
    setAdded(false);
    api
      .get(`/products/${id}`)
      .then(({ data }) => {
        if (ignore) return;
        setProduct(data);
        return api.get("/products", { params: { category: data.category, limit: 5 } });
      })
      .then((res) => {
        if (res && !ignore) setRelated(res.data.filter((p) => p._id !== id).slice(0, 4));
      })
      .catch((e) => !ignore && setError(errMsg(e)));
    return () => {
      ignore = true;
    };
  }, [id]);

  useReveal(relatedRef, [related]);

  if (error)
    return (
      <section className="container page narrow center">
        <h1>We couldn't find that piece</h1>
        <p className="muted">{error}</p>
        <Link to="/shop" className="btn btn-primary">
          Back to the collection
        </Link>
      </section>
    );

  if (!product)
    return (
      <section className="container page">
        <div className="detail">
          <div className="skeleton tall" />
          <div className="skeleton tall" />
        </div>
      </section>
    );

  const soldOut = product.stock <= 0;
  const categoryLabel = SITE.categories.find((c) => c.slug === product.category)?.label || product.category;

  const add = (e) => {
    addItem(product, qty);
    sparkleBurst(e.currentTarget, 26);
    setAdded(true);
  };

  return (
    <section className="container page">
      <p className="crumb">
        <Link to="/shop">Jewellery</Link> / <Link to={`/shop?category=${product.category}`}>{categoryLabel}</Link>
      </p>

      <div className="detail">
        <div className="detail-media">
          <ProductImage product={product} eager />
        </div>

        <div className="detail-info">
          <h1>{product.name}</h1>
          <p className="price big">{formatPrice(product.price)}</p>
          <p className="desc">{product.description}</p>

          <dl className="specs">
            <div>
              <dt>Material</dt>
              <dd>{product.material || "Not listed"}</dd>
            </div>
            <div>
              <dt>Stone</dt>
              <dd>{product.gemstone || "None"}</dd>
            </div>
            <div>
              <dt>Availability</dt>
              <dd>{soldOut ? "Sold out" : product.stock <= 3 ? `Only ${product.stock} left` : "In stock"}</dd>
            </div>
          </dl>

          {!soldOut && (
            <div className="buy-row">
              <div className="stepper" role="group" aria-label="Quantity">
                <button onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Decrease quantity">
                  -
                </button>
                <span aria-live="polite">{qty}</span>
                <button onClick={() => setQty((q) => Math.min(product.stock, q + 1))} aria-label="Increase quantity">
                  +
                </button>
              </div>
              <button className="btn btn-primary grow" onClick={add}>
                {added ? "Added to bag" : "Add to bag"}
              </button>
            </div>
          )}
          {added && (
            <p className="notice">
              In your bag. <Link to="/cart">Go to bag</Link>
            </p>
          )}

          <ul className="assure">
            <li>Free insured delivery over {formatPrice(SITE.freeShippingOver)}</li>
            <li>30-day returns on unworn pieces</li>
          </ul>
        </div>
      </div>

      {related.length > 0 && (
        <div className="related">
          <h2>More {categoryLabel.toLowerCase()}</h2>
          <div className="grid" ref={relatedRef}>
            {related.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
