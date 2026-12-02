import { Link } from "react-router-dom";
import { useCart } from "../CartContext";
import { useLang } from "../i18n";
import { fmt } from "../utils";

export default function StickyCart() {
  const { count, total } = useCart();
  const { t } = useLang();
  if (count === 0) return null;

  return (
    <Link to="/cart" className="sticky-cart">
      <span>
        {t("view_cart")} ({count})
      </span>
      <b>{fmt(total)}</b>
    </Link>
  );
}
