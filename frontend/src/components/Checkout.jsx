import { useEffect, useState } from "react";
import { api } from "../api";
import { useCart } from "../CartContext";
import { fmt } from "../utils";
import { Link } from "react-router-dom";
import CountUp from "./CountUp";

const empty = {
  customer_name: "",
  phone: "",
  wilaya_id: "",
  commune: "",
  address: "",
  notes: "",
};

export default function Checkout() {
  const { items, remove, setQty, clear, total } = useCart();
  const [form, setForm] = useState(empty);
  const [wilayas, setWilayas] = useState([]);
  const [status, setStatus] = useState({ type: "", msg: "" });
  const [sending, setSending] = useState(false);

  useEffect(() => {
    api.get("/wilayas").then((res) => setWilayas(res.data));
  }, []);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const wilaya = wilayas.find((w) => String(w.id) === String(form.wilaya_id));
  const delivery = wilaya ? Number(wilaya.delivery_price) : null;
  const finalPrice = delivery !== null ? total + delivery : null;

  const submit = async (e) => {
    e.preventDefault();
    setSending(true);
    setStatus({ type: "", msg: "" });
    try {
      const res = await api.post("/orders", {
        ...form,
        items: items.map((i) => ({
          variant_id: i.variant_id,
          quantity: i.qty,
        })),
      });
      setStatus({
        type: "ok",
        msg: `Order #${res.data.order_id} placed. Total to pay on delivery: ${fmt(res.data.total)}.`,
      });
      clear();
      window.dispatchEvent(new Event("stock-changed"));
      setForm(empty);
    } catch (err) {
      const errors = err.response?.data?.errors;
      const first = errors ? Object.values(errors)[0][0] : null;
      setStatus({
        type: "error",
        msg: first || err.response?.data?.message || "Something went wrong.",
      });
      window.dispatchEvent(new Event("stock-changed"));
    } finally {
      setSending(false);
    }
  };

  return (
    <section id="checkout" className="section">
      <h2>Your Cart</h2>
      {items.length === 0 && !status.msg && (
        <p>
          Your cart is empty. <Link to="/">Browse products</Link>
        </p>
      )}

      {items.map((i) => (
        <div className="cart-row" key={i.variant_id}>
          <span>
            {i.name}
            {i.size !== "Unique" ? ` (${i.size})` : ""}
          </span>

          <div className="qty">
            <button
              type="button"
              onClick={() => setQty(i.variant_id, i.qty - 1)}
              disabled={i.qty <= 1}
            >
              −
            </button>
            <b>{i.qty}</b>
            <button
              type="button"
              onClick={() => setQty(i.variant_id, i.qty + 1)}
              disabled={i.qty >= i.stock}
            >
              +
            </button>
          </div>

          <span>
            {fmt(Number(i.price) * i.qty)}
            {i.old_price && (
              <s style={{ marginInlineStart: 8, opacity: 0.5 }}>
                {fmt(Number(i.old_price) * i.qty)}
              </s>
            )}
          </span>
          <button type="button" onClick={() => remove(i.variant_id)}>
            ✕
          </button>
        </div>
      ))}

      {items.length > 0 && (
        <form onSubmit={submit} className="form">
          <input
            name="customer_name"
            placeholder="Full name"
            value={form.customer_name}
            onChange={change}
            required
          />
          <input
            name="phone"
            placeholder="Phone (05 / 06 / 07...)"
            value={form.phone}
            onChange={change}
            required
            inputMode="tel"
          />

          <select
            name="wilaya_id"
            value={form.wilaya_id}
            onChange={change}
            required
          >
            <option value="">Select your wilaya</option>
            {wilayas.map((w) => (
              <option key={w.id} value={w.id}>
                {String(w.code).padStart(2, "0")} - {w.name}
              </option>
            ))}
          </select>

          <input
            name="commune"
            placeholder="Commune"
            value={form.commune}
            onChange={change}
            required
          />
          <input
            name="address"
            placeholder="Full address"
            value={form.address}
            onChange={change}
            required
          />
          <textarea
            name="notes"
            placeholder="Notes (optional)"
            value={form.notes}
            onChange={change}
          />

          <div className="summary">
            <div>
              <span>Products</span>
              <span>
                <CountUp value={total} />
              </span>
            </div>
            <div>
              <span>Delivery{wilaya ? ` (${wilaya.name})` : ""}</span>
              <span>
                {delivery !== null ? (
                  <CountUp value={delivery} />
                ) : (
                  "Select a wilaya"
                )}
              </span>
            </div>
            <div className="final">
              <span>Final price</span>
              <span>
                {finalPrice !== null ? <CountUp value={finalPrice} /> : "—"}
              </span>
            </div>
          </div>

          <button disabled={sending}>
            {sending
              ? "Sending... (the server may take a few seconds)"
              : "Place order (pay on delivery)"}
          </button>
        </form>
      )}

      {status.msg && (
        <div className={status.type}>
          <p>{status.msg}</p>
          {status.type === "ok" && <Link to="/">← Back to the shop</Link>}
        </div>
      )}
    </section>
  );
}
