import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import App from "./App";
import CartPage from "./pages/CartPage";
import Login from "./admin/Login";
import Dashboard from "./admin/Dashboard";
import { CartProvider } from "./CartContext";
import { LangProvider } from "./i18n";
import "./index.css";
import "./shop.css";
import "./admin.css";
import ProductPage from "./pages/ProductPage";

createRoot(document.getElementById("root")).render(
  <LangProvider>
    <CartProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<App />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/admin/login" element={<Login />} />
          <Route path="/admin" element={<Dashboard />} />
          <Route path="/product/:slug" element={<ProductPage />} />
        </Routes>
      </BrowserRouter>
    </CartProvider>
  </LangProvider>,
);
