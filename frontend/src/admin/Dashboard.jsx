import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import {
  ShoppingBag,
  Package,
  Tags,
  Truck,
  LogOut,
  Menu,
  ExternalLink,
} from "lucide-react";
import { adminApi } from "../adminApi";
import ProductsAdmin from "./ProductsAdmin";
import OrdersAdmin from "./OrdersAdmin";
import WilayasAdmin from "./WilayasAdmin";
import CategoriesAdmin from "./CategoriesAdmin";

const tabs = [
  { id: "orders", label: "Orders", icon: ShoppingBag },
  { id: "products", label: "Products", icon: Package },
  { id: "categories", label: "Categories", icon: Tags },
  { id: "delivery", label: "Delivery costs", icon: Truck },
];

export default function Dashboard() {
  const saved = localStorage.getItem("admin_tab");
  const [tab, setTab] = useState(
    tabs.some((t) => t.id === saved) ? saved : "orders",
  );
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  if (!localStorage.getItem("admin_token"))
    return <Navigate to="/admin/login" />;

  const go = (id) => {
    setTab(id);
    localStorage.setItem("admin_tab", id);
    setOpen(false);
    window.scrollTo(0, 0);
  };

  const logout = async () => {
    try {
      await adminApi.post("/admin/logout");
    } catch {
      /* ignore */
    }
    localStorage.removeItem("admin_token");
    navigate("/admin/login");
  };

  const current = tabs.find((t) => t.id === tab);

  return (
    <div className="adm adm-shell">
      <aside className={open ? "adm-side open" : "adm-side"}>
        <div className="adm-logo">
          <span>◆</span> Shop admin
        </div>

        <nav className="adm-nav">
          {tabs.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              className={tab === id ? "adm-link on" : "adm-link"}
              onClick={() => go(id)}
            >
              <Icon size={18} /> {label}
            </button>
          ))}
        </nav>

        <div className="adm-side-foot">
          <a href="/" target="_blank" rel="noreferrer" className="adm-link">
            <ExternalLink size={18} /> View shop
          </a>
          <button className="adm-link" onClick={logout}>
            <LogOut size={18} /> Logout
          </button>
        </div>
      </aside>

      {open && <div className="adm-overlay" onClick={() => setOpen(false)} />}

      <div className="adm-body">
        <header className="adm-top">
          <button
            className="adm-burger"
            onClick={() => setOpen(true)}
            aria-label="Menu"
          >
            <Menu size={20} />
          </button>
          <h1>{current.label}</h1>
        </header>

        <main className="adm-content">
          {tab === "orders" && <OrdersAdmin />}
          {tab === "products" && <ProductsAdmin />}
          {tab === "categories" && <CategoriesAdmin />}
          {tab === "delivery" && <WilayasAdmin />}
        </main>
      </div>
    </div>
  );
}
