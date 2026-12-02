import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useCart } from "../CartContext";
import { useLang } from "../i18n";
import { SHOP } from "../config";

export default function Navbar({ solid = false }) {
  const { count } = useCart();
  const { lang, setLang, t } = useLang();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className={solid || scrolled ? "lux-nav solid" : "lux-nav"}>
      <div className="lang">
        <button
          className={lang === "fr" ? "lang-btn on" : "lang-btn"}
          onClick={() => setLang("fr")}
        >
          FR
        </button>
        <span>/</span>
        <button
          className={lang === "ar" ? "lang-btn on" : "lang-btn"}
          onClick={() => setLang("ar")}
        >
          AR
        </button>
      </div>

      <Link to="/" className="brand">
        {SHOP.name}
      </Link>

      <Link to="/cart" className="cart-link">
        {t("cart")} <span className="badge">{count}</span>
      </Link>
    </header>
  );
}
