import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { useCart } from "../CartContext";
import { useLang } from "../i18n";
import { SHOP } from "../config";

export default function Navbar({ solid = false }) {
  const { count } = useCart();
  const { lang, setLang, t } = useLang();
  const [scrolled, setScrolled] = useState(false);
  const badge = useRef(null);
  const prev = useRef(count);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (prev.current !== count && badge.current && !reduced) {
      gsap.fromTo(
        badge.current,
        { scale: 1.6 },
        { scale: 1, duration: 0.6, ease: "back.out(3)" },
      );
    }
    prev.current = count;
  }, [count]);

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
        {t("cart")}{" "}
        <span className="badge" ref={badge}>
          {count}
        </span>
      </Link>
    </header>
  );
}
