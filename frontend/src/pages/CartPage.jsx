import { Link } from "react-router-dom";
import ShopLayout from "../components/ShopLayout";
import Checkout from "../components/Checkout";

export default function CartPage() {
  return (
    <ShopLayout solidNav>
      <Checkout />
      <div className="center-back">
        <Link to="/">← Continue shopping</Link>
      </div>
    </ShopLayout>
  );
}
