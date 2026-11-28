import { createContext, useContext, useEffect, useState } from "react";
import { SITE } from "../config/site";

const CartContext = createContext(null);
const KEY = "aurelle_cart";

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(KEY)) || [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(items));
  }, [items]);

  const addItem = (p, qty = 1) =>
    setItems((prev) => {
      const found = prev.find((i) => i._id === p._id);
      if (found) {
        return prev.map((i) =>
          i._id === p._id ? { ...i, stock: p.stock, qty: Math.min(i.qty + qty, p.stock) } : i
        );
      }
      return [
        ...prev,
        {
          _id: p._id,
          name: p.name,
          price: p.price,
          image: p.image,
          category: p.category,
          metal: p.metal,
          stock: p.stock,
          qty: Math.max(1, Math.min(qty, p.stock)),
        },
      ];
    });

  const setQty = (id, qty) =>
    setItems((prev) =>
      prev.map((i) => (i._id === id ? { ...i, qty: Math.max(1, Math.min(qty, i.stock)) } : i))
    );

  const removeItem = (id) => setItems((prev) => prev.filter((i) => i._id !== id));
  const clear = () => setItems([]);

  const count = items.reduce((s, i) => s + i.qty, 0);
  const subtotal = items.reduce((s, i) => s + i.qty * i.price, 0);
  const shipping = subtotal === 0 ? 0 : subtotal >= SITE.freeShippingOver ? 0 : SITE.shippingFee;
  const total = subtotal + shipping;

  return (
    <CartContext.Provider
      value={{ items, addItem, setQty, removeItem, clear, count, subtotal, shipping, total }}
    >
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);
