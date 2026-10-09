import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { CartItem, Product } from "@/types";
import { cartService } from "@/services";

interface CartState {
  items: CartItem[];
  count: number;
  subtotal: number;
  add: (p: Product, qty?: number) => void;
  setQty: (id: string, qty: number) => void;
  remove: (id: string) => void;
  clear: () => void;
  saved: string[];
  toggleSaved: (id: string) => void;
}

const CartContext = createContext<CartState | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [saved, setSaved] = useState<string[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setItems(JSON.parse(localStorage.getItem("nn_cart") || "[]"));
    setSaved(JSON.parse(localStorage.getItem("nn_saved") || "[]"));
    setLoaded(true);
  }, []);
  useEffect(() => {
    if (loaded) localStorage.setItem("nn_cart", JSON.stringify(items));
  }, [items, loaded]);
  useEffect(() => {
    if (loaded) localStorage.setItem("nn_saved", JSON.stringify(saved));
  }, [saved, loaded]);

  const value: CartState = {
    items,
    count: items.reduce((a, i) => a + i.quantity, 0),
    subtotal: items.reduce((a, i) => a + i.quantity * i.product.price, 0),
    add: (product, qty = 1) => {
      cartService.addItem(product.id, qty).catch(() => {});
      setItems((prev) => {
        const ex = prev.find((i) => i.product.id === product.id);
        if (ex)
          return prev.map((i) =>
            i.product.id === product.id
              ? { ...i, quantity: Math.min(i.quantity + qty, product.stock) }
              : i,
          );
        return [...prev, { product, quantity: qty }];
      });
    },
    setQty: (id, qty) =>
      setItems((prev) =>
        prev.map((i) =>
          i.product.id === id ? { ...i, quantity: Math.max(1, Math.min(qty, i.product.stock)) } : i,
        ),
      ),
    remove: (id) => {
      cartService.removeItem(id).catch(() => {});
      setItems((prev) => prev.filter((i) => i.product.id !== id));
    },
    clear: () => setItems([]),
    saved,
    toggleSaved: (id) => setSaved((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id])),
  };
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}
