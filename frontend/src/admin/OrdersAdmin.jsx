import { useEffect, useState } from "react";
import { adminApi, errorText } from "../adminApi";
import { fmt } from "../utils";

const statuses = ["pending", "confirmed", "shipped", "delivered", "cancelled"];

export default function OrdersAdmin() {
  const [page, setPage] = useState(1);
  const [data, setData] = useState({
    data: [],
    current_page: 1,
    last_page: 1,
    total: 0,
  });
  const [error, setError] = useState("");

  useEffect(() => {
    adminApi
      .get("/admin/orders", { params: { page } })
      .then((r) => setData(r.data))
      .catch((err) => setError(errorText(err)));
  }, [page]);

  const changeStatus = async (order, status) => {
    try {
      await adminApi.patch(`/admin/orders/${order.id}/status`, { status });
      setData((d) => ({
        ...d,
        data: d.data.map((o) => (o.id === order.id ? { ...o, status } : o)),
      }));
    } catch (err) {
      setError(errorText(err));
    }
  };

  return (
    <div>
      <h2>Orders ({data.total})</h2>
      {error && <p className="error">{error}</p>}

      <div className="orders">
        {data.data.map((o) => (
          <div className="order-card" key={o.id}>
            <div className="order-head">
              <strong>Order #{o.id}</strong>
              <span>{new Date(o.created_at).toLocaleString("fr-DZ")}</span>
              <select
                className={`status ${o.status}`}
                value={o.status}
                onChange={(e) => changeStatus(o, e.target.value)}
              >
                {statuses.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div className="order-body">
              <div>
                <p>
                  <b>{o.customer_name}</b>
                </p>
                <p>
                  <a href={`tel:${o.phone}`}>{o.phone}</a>
                  {" · "}
                  <a
                    href={`https://wa.me/213${o.phone.slice(1)}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    WhatsApp
                  </a>
                </p>
                <p>
                  {o.wilaya_name}, {o.commune}
                </p>
                <p>{o.address}</p>
                {o.notes && (
                  <p>
                    <i>Note: {o.notes}</i>
                  </p>
                )}
              </div>

              <div>
                {o.items.map((i) => (
                  <p key={i.id}>
                    {i.product?.name || "Deleted product"}
                    {i.size && i.size !== "Unique"
                      ? ` (size ${i.size})`
                      : ""} × {i.quantity} — {fmt(i.unit_price * i.quantity)}
                  </p>
                ))}
                <p>Products: {fmt(o.subtotal)}</p>
                <p>Delivery: {fmt(o.delivery_cost)}</p>
                <p>
                  <b>Total to collect: {fmt(o.total)}</b>
                </p>
              </div>
            </div>
          </div>
        ))}
        {data.data.length === 0 && <p>No orders yet.</p>}
      </div>

      <div className="pager">
        <button
          className="ghost"
          disabled={page <= 1}
          onClick={() => setPage(page - 1)}
        >
          Previous
        </button>
        <span>
          Page {data.current_page} / {data.last_page}
        </span>
        <button
          className="ghost"
          disabled={page >= data.last_page}
          onClick={() => setPage(page + 1)}
        >
          Next
        </button>
      </div>
    </div>
  );
}
