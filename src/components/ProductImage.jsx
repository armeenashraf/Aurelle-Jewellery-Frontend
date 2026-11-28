import { useState } from "react";
import { imageUrl } from "../api/client";
import JewelArt from "./JewelArt";

// Shows the product photo, or generated art if there is no photo / it fails to load.
export default function ProductImage({ product, eager = false }) {
  const [broken, setBroken] = useState(false);
  const src = imageUrl(product.image);

  if (src && !broken) {
    return (
      <img
        src={src}
        alt={product.name}
        loading={eager ? "eager" : "lazy"}
        onError={() => setBroken(true)}
      />
    );
  }
  return (
    <div className={`art-tile tint-${product.metal || "gold"}`} role="img" aria-label={product.name}>
      <JewelArt category={product.category} metal={product.metal} />
    </div>
  );
}
