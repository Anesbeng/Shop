import ShopLayout from "./components/ShopLayout";
import Hero from "./components/Hero";
import TrustBar from "./components/TrustBar";
import ProductGrid from "./components/ProductGrid";
import Reveal from "./components/Reveal";
import { SHOP } from "./config";
import { useLang } from "./i18n";

function Footer() {
  const { t } = useLang();
  return (
    <Reveal as="footer" className="lux-footer" y={50}>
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
    </Reveal>
  );
}

export default function App() {
  return (
    <ShopLayout sticky>
      <Hero />
      <TrustBar />
      <ProductGrid />
      <Footer />
    </ShopLayout>
  );
}
