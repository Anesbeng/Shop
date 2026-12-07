import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, warmUp } from "../api";
import { readCache, writeCache } from "../cache";
import { useCart } from "../CartContext";
import { useLang } from "../i18n";
import { fmt, optimize } from "../utils";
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
  const { t } = useLang();
  const [form, setForm] = useState(empty);
  const [wilayas, setWilayas] = useState(() => readCache("wilayas_v1") || []);
  const [status, setStatus] = useState({ type: "", msg: "" });
  const [done, setDone] = useState(null);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    warmUp(); // the visitor takes time to fill the form: the server wakes up meanwhile
    api
      .get("/wilayas")
      .then((res) => {
        setWilayas(res.data);
        writeCache("wilayas_v1", res.data);
      })
      .catch(() => {});
  }, []);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const wilaya = wilayas.find((w) => String(w.id) === String(form.wilaya_id));
  const delivery = wilaya ? Number(wilaya.delivery_price) : null;
  const finalPrice = delivery !== null ? total + delivery : null;

  const submit = async (e) => {
    e.preventDefault();
    if (sending) return; // protects against double clicks (double orders)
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
      setDone({ id: res.data.order_id, total: res.data.total });
      clear();
      setForm(empty);
      window.dispatchEvent(new Event("stock-changed"));
    } catch (err) {
      if (!err.response) {
        // No answer (timeout): the order may or may not have been saved, so no automatic retry
        setStatus({ type: "error", msg: t("slow") });
      } else {
        const errors = err.response.data?.errors;
        const first = errors ? Object.values(errors)[0][0] : null;
        setStatus({
          type: "error",
          msg: first || err.response.data?.message || t("error_generic"),
        });
        window.dispatchEvent(new Event("stock-changed"));
      }
    } finally {
      setSending(false);
    }
  };

  if (done) {
    return (
      <section className="cart-done">
        <span className="check">✓</span>
        <h1>{t("order_ok", { id: done.id })}</h1>
        <p>{t("order_ok_sub", { total: fmt(done.total) })}</p>
        <Link to="/" className="btn-dark">
          {t("cart_browse")}
        </Link>
      </section>
    );
  }

  if (items.length === 0) {
    return (
      <section className="cart-empty">
        <h1>{t("cart_empty")}</h1>
        <Link to="/" className="btn-dark">
          {t("cart_browse")}
        </Link>
      </section>
    );
  }

  return (
    <section className="cart-page">
      <h1 className="cart-title">{t("cart_title")}</h1>

      <div className="cart-grid">
        <div className="cart-main">
          <div className="cart-card">
            {items.map((i) => (
              <div className="ci" key={i.variant_id}>
                <Link
                  to={i.slug ? `/product/${i.slug}` : "/"}
                  className="ci-img"
                >
                  {i.image && (
                    <img
                      src={optimize(i.image, 200)}
                      alt={i.name}
                      width="88"
                      height="110"
                      loading="lazy"
                    />
                  )}
                </Link>

                <div className="ci-body">
                  <div className="ci-top">
                    <h3>{i.name}</h3>
                    <button
                      type="button"
                      className="ci-remove"
                      aria-label={t("remove")}
                      onClick={() => remove(i.variant_id)}
                    >
                      ×
                    </button>
                  </div>

                  {i.size !== "Unique" && (
                    <span className="ci-size">
                      {t("size")}: {i.size}
                    </span>
                  )}

                  <div className="ci-bottom">
                    <div className="qty-pill">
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

                    <div className="ci-price">
                      <b>{fmt(Number(i.price) * i.qty)}</b>
                      {i.old_price && <s>{fmt(Number(i.old_price) * i.qty)}</s>}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <form id="checkout-form" className="cart-card" onSubmit={submit}>
            <h2>{t("details")}</h2>

            <div className="f-grid">
              <label className="field">
                <span>{t("full_name")}</span>
                <input
                  name="customer_name"
                  value={form.customer_name}
                  onChange={change}
                  required
                  autoComplete="name"
                />
              </label>

              <label className="field">
                <span>{t("phone")}</span>
                <input
                  name="phone"
                  value={form.phone}
                  onChange={change}
                  required
                  inputMode="tel"
                  autoComplete="tel"
                  maxLength={10}
                  pattern="0[567][0-9]{8}"
                  placeholder="0555123456"
                />
              </label>

              <label className="field">
                <span>{t("select_wilaya")}</span>
                <select
                  name="wilaya_id"
                  value={form.wilaya_id}
                  onChange={change}
                  required
                >
                  <option value="" />
                  {wilayas.map((w) => (
                    <option key={w.id} value={w.id}>
                      {String(w.code).padStart(2, "0")} - {w.name}
                    </option>
                  ))}
                </select>
              </label>

              <label className="field">
                <span>{t("commune")}</span>
                <input
                  name="commune"
                  value={form.commune}
                  onChange={change}
                  required
                />
              </label>

              <label className="field full">
                <span>{t("address")}</span>
                <input
                  name="address"
                  value={form.address}
                  onChange={change}
                  required
                  autoComplete="street-address"
                />
              </label>

              <label className="field full">
                <span>{t("notes")}</span>
                <textarea name="notes" value={form.notes} onChange={change} />
              </label>
            </div>
          </form>

          <Link to="/" className="cart-back">
            {t("continue")}
          </Link>
        </div>

        <aside className="cart-side">
          <div className="sum-card">
            <h2>{t("summary")}</h2>

            <div className="sum-row">
              <span>{t("products")}</span>
              <span>
                <CountUp value={total} />
              </span>
            </div>

            <div className="sum-row">
              <span>
                {t("delivery")}
                {wilaya ? ` · ${wilaya.name}` : ""}
              </span>
              <span>
                {delivery !== null ? (
                  <CountUp value={delivery} />
                ) : (
                  t("choose_wilaya")
                )}
              </span>
            </div>

            <div className="sum-row final">
              <span>{t("final_price")}</span>
              <span>
                {finalPrice !== null ? <CountUp value={finalPrice} /> : "—"}
              </span>
            </div>

            <button type="submit" form="checkout-form" disabled={sending}>
              {sending ? t("sending") : t("place_order")}
            </button>

            <p className="sum-note">{t("cod")}</p>
            {status.msg && <p className="error">{status.msg}</p>}
          </div>
        </aside>
      </div>
    </section>
  );
}
