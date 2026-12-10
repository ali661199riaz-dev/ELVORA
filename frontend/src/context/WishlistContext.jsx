import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { api } from "../api";
import { useAuth } from "./AuthContext";
import { useToast } from "./ToastContext";

const WishlistContext = createContext(null);

export function WishlistProvider({ children }) {
  const { user } = useAuth();
  const toast = useToast();
  const [ids, setIds] = useState([]);

  useEffect(() => {
    if (!user || user.role !== "customer") return setIds([]);
    api.get("/wishlist/ids").then((d) => setIds(d.ids)).catch(() => setIds([]));
  }, [user]);

  const toggle = useCallback(
    async (productId) => {
      if (!user) {
        toast.error("Please log in to save products");
        return false;
      }
      if (user.role !== "customer") return false;
      const has = ids.includes(productId);
      setIds((old) => (has ? old.filter((i) => i !== productId) : [...old, productId])); // update the heart at once
      try {
        if (has) await api.del("/wishlist/" + productId);
        else await api.post("/wishlist/" + productId);
        toast.success(has ? "Removed from wishlist" : "Saved to your wishlist");
        return true;
      } catch (e) {
        setIds((old) => (has ? [...old, productId] : old.filter((i) => i !== productId)));
        toast.error(e.message);
        return false;
      }
    },
    [user, ids, toast]
  );

  return <WishlistContext.Provider value={{ ids, toggle, count: ids.length }}>{children}</WishlistContext.Provider>;
}

export const useWishlist = () => useContext(WishlistContext);
