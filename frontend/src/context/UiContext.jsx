import { createContext, useContext, useState } from "react";

// Small shared state for the cart drawer and the quick-view window
const UiContext = createContext(null);

export function UiProvider({ children }) {
  const [cartOpen, setCartOpen] = useState(false);
  const [quickView, setQuickView] = useState(null); // a product or null
  return (
    <UiContext.Provider value={{ cartOpen, setCartOpen, quickView, setQuickView }}>{children}</UiContext.Provider>
  );
}

export const useUi = () => useContext(UiContext);
