import ShopLayout from "./components/ShopLayout";
import Hero from "./components/Hero";
import TrustBar from "./components/TrustBar";
import ProductGrid from "./components/ProductGrid";
import StickyCart from "./components/StickyCart";
import { SHOP } from "./config";
import { useLang } from "./i18n";

function Footer() {
  const { t } = useLang();
  return (
    <footer className="lux-footer">
      <h3>{SHOP.name}</h3>
      <a href={SHOP.instagram} target="_blank" rel="noreferrer">
        {t("follow")} · {SHOP.instagramHandle}
      </a>
      <a
        href={`https://wa.me/${SHOP.whatsapp}`}
        target="_blank"
        rel="noreferrer"
      >
        WhatsApp
      </a>
      <p>
        © 2026 {SHOP.name}. {t("rights")}
      </p>
    </footer>
  );
}

export default function App() {
  return (
    <ShopLayout>
      <Hero />
      <TrustBar />
      <ProductGrid />
      <Footer />
      <StickyCart />
    </ShopLayout>
  );
}
