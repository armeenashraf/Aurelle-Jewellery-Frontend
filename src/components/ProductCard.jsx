import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import ProductImage from "./ProductImage";
import { useCart } from "../context/CartContext";
import { formatPrice } from "../config/site";
import { attachTilt, sparkleBurst } from "../lib/fx";
import { motionOK } from "../lib/motion";

export default function ProductCard({ product }) {
  const { addItem } = useCart();
  const [added, setAdded] = useState(false);
  const media = useRef(null);

  useEffect(() => {
    if (!motionOK()) return;
    return attachTilt(media.current);
  }, []);
  const soldOut = product.stock <= 0;
  const detail = [product.material, product.gemstone].filter(Boolean).join(", ");

  const quickAdd = (e) => {
    addItem(product, 1);
    sparkleBurst(e.currentTarget);
    setAdded(true);
    setTimeout(() => setAdded(false), 1600);
  };

  return (
    <article className="card reveal">
      <Link to={`/product/${product._id}`} className="card-media" aria-label={product.name} ref={media}>
        <ProductImage product={product} />
        {soldOut && <span className="tag">Sold out</span>}
      </Link>
      <div className="card-body">
        <div>
          <h3>
            <Link to={`/product/${product._id}`}>{product.name}</Link>
          </h3>
          <p className="muted small">{detail}</p>
        </div>
        <p className="price">{formatPrice(product.price)}</p>
      </div>
      <button className="btn btn-quiet btn-sm" onClick={quickAdd} disabled={soldOut}>
        {soldOut ? "Sold out" : added ? "Added to bag" : "Add to bag"}
      </button>
    </article>
  );
}
