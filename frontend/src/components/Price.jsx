import { fmt } from "../utils";

export default function Price({ p }) {
  const sale = Number(p.discount_percent) > 0;

  return (
    <span className="price">
      <b className={sale ? "sale" : ""}>
        {fmt(sale ? p.final_price : p.price)}
      </b>
      {sale && <s>{fmt(p.price)}</s>}
    </span>
  );
}
