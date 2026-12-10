import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import { ToastProvider } from "./context/ToastContext";
import { AuthProvider } from "./context/AuthContext";
import { CartProvider } from "./context/CartContext";
import { UiProvider } from "./context/UiContext";
import { WishlistProvider } from "./context/WishlistContext";
import { ConfirmProvider } from "./context/ConfirmContext";
import "@fontsource/marcellus/latin-400.css";
import "@fontsource/inter/latin-400.css";
import "@fontsource/inter/latin-500.css";
import "@fontsource/inter/latin-600.css";
import "@fontsource/inter/latin-700.css";
import "@fontsource/inter/latin-800.css";
import "./index.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <UiProvider>
            <CartProvider>
              <WishlistProvider>
                <ConfirmProvider>
                  <App />
                </ConfirmProvider>
              </WishlistProvider>
            </CartProvider>
          </UiProvider>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  </React.StrictMode>
);
