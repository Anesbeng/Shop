import { lazy, Suspense } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import App from "./App";
import CartPage from "./pages/CartPage";
import ProductPage from "./pages/ProductPage";
import { CartProvider } from "./CartContext";
import { LangProvider } from "./i18n";
import { warmUp } from "./api";
import "./index.css";
import "./shop.css";
import "./admin.css";

const Login = lazy(() => import("./admin/Login"));
const Dashboard = lazy(() => import("./admin/Dashboard"));

warmUp(); // wake the free API while the visitor looks at the hero

createRoot(document.getElementById("root")).render(
  <LangProvider>
    <CartProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<App />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/product/:slug" element={<ProductPage />} />
          <Route
            path="/admin/login"
            element={
              <Suspense fallback={null}>
                <Login />
              </Suspense>
            }
          />
          <Route
            path="/admin"
            element={
              <Suspense fallback={null}>
                <Dashboard />
              </Suspense>
            }
          />
        </Routes>
      </BrowserRouter>
    </CartProvider>
  </LangProvider>,
);
