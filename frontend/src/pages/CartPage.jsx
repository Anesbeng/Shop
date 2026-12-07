import { Link } from "react-router-dom";
import ShopLayout from "../components/ShopLayout";
import Checkout from "../components/Checkout";
import Reveal from "../components/Reveal";

export default function CartPage() {
  return (
    <ShopLayout solidNav>
      <Reveal>
        <Checkout />
      </Reveal>
      <div className="center-back">
        <Link to="/">← Continue shopping</Link>
      </div>
    </ShopLayout>
  );
}
