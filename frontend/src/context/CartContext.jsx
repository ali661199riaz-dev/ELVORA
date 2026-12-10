import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { api } from "../api";
import { useAuth } from "./AuthContext";
import { useToast } from "./ToastContext";
import { useUi } from "./UiContext";

const CartContext = createContext(null);
const EMPTY = { items: [], count: 0, total: 0 };

export function CartProvider({ children }) {
  const { user } = useAuth();
  const toast = useToast();
  const ui = useUi();
  const [cart, setCart] = useState(EMPTY);
  const [busy, setBusy] = useState(false);

  const refresh = useCallback(async () => {
    if (!user) return setCart(EMPTY);
    try {
      setCart(await api.get("/cart"));
    } catch (e) {
      setCart(EMPTY);
    }
  }, [user]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  // Runs one cart request and shows a message if it fails
  const run = useCallback(
    async (fn, okMessage) => {
      setBusy(true);
      try {
        setCart(await fn());
        if (okMessage) toast.success(okMessage);
        return true;
      } catch (e) {
        toast.error(e.message);
        return false;
      } finally {
        setBusy(false);
      }
    },
    [toast]
  );

  const value = {
    cart,
    busy,
    refresh,
    add: async (productId, qty = 1, options = {}) => {
      const ok = await run(() => api.post("/cart/items", { productId, qty, ...options }));
      if (ok) ui.setCartOpen(true); // slide the cart open so the customer sees it
      return ok;
    },
    setQty: (productId, qty) => run(() => api.put("/cart/items/" + productId, { qty })),
    remove: (productId) => run(() => api.del("/cart/items/" + productId), "Removed from your cart"),
    clear: () => setCart(EMPTY),
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export const useCart = () => useContext(CartContext);
