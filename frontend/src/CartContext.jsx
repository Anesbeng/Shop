import { createContext, useContext, useEffect, useState } from "react";

const CartContext = createContext();
export const useCart = () => useContext(CartContext);

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("cart_v2")) || [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem("cart_v2", JSON.stringify(items));
  }, [items]);

  const add = (product, variant) =>
    setItems((prev) => {
      const found = prev.find((i) => i.variant_id === variant.id);
      if (found) {
        return prev.map((i) =>
          i.variant_id === variant.id && i.qty < variant.stock
            ? { ...i, qty: i.qty + 1 }
            : i,
        );
      }
      return [
        ...prev,
        {
          variant_id: variant.id,
          product_id: product.id,
          slug: product.slug,
          name: product.name,
          price: product.final_price ?? product.price,
          old_price:
            Number(product.discount_percent) > 0 ? product.price : null,
          image: product.images?.[0]?.url || product.image_url || null,
          size: variant.size,
          stock: variant.stock,
          qty: 1,
        },
      ];
    });

  const setQty = (variantId, qty) =>
    setItems((prev) =>
      prev.map((i) =>
        i.variant_id === variantId
          ? { ...i, qty: Math.max(1, Math.min(qty, i.stock)) }
          : i,
      ),
    );

  const remove = (variantId) =>
    setItems((prev) => prev.filter((i) => i.variant_id !== variantId));

  const clear = () => setItems([]);

  const total = items.reduce((s, i) => s + Number(i.price) * i.qty, 0);
  const count = items.reduce((s, i) => s + i.qty, 0);

  return (
    <CartContext.Provider
      value={{ items, add, remove, setQty, clear, total, count }}
    >
      {children}
    </CartContext.Provider>
  );
}
