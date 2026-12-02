import Navbar from "./Navbar";
import useSmoothScroll from "../hooks/useSmoothScroll";
import { useLang } from "../i18n";

export default function ShopLayout({ children, solidNav = false }) {
  const { dir, lang } = useLang();
  useSmoothScroll();

  return (
    <div className={`lux ${lang}`} dir={dir}>
      <Navbar solid={solidNav} />
      {children}
    </div>
  );
}
