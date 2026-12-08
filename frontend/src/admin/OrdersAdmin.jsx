import { useEffect, useMemo, useState } from "react";
import { adminApi, errorText } from "../adminApi";
import { fmt } from "../utils";
import CountUp from "../components/CountUp";

const statuses = ["pending", "confirmed", "shipped", "delivered", "cancelled"];

const ymd = (d) => d.toLocaleDateString("en-CA"); // YYYY-MM-DD in local time
const daysAgo = (n) => {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return ymd(d);
};

const presets = {
  today: { label: "Today", from: () => daysAgo(0), to: () => daysAgo(0) },
  yesterday: {
    label: "Yesterday",
    from: () => daysAgo(1),
    to: () => daysAgo(1),
  },
  week: { label: "Last 7 days", from: () => daysAgo(6), to: () => daysAgo(0) },
  month: {
    label: "Last 30 days",
    from: () => daysAgo(29),
    to: () => daysAgo(0),
  },
  all: { label: "All", from: () => "", to: () => "" },
};

const dayLabel = (key) =>
  new Date(`${key}T12:00:00`).toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

const timeLabel = (iso) =>
  new Date(iso).toLocaleTimeString("fr-FR", {
    hour: "2-digit",
    minute: "2-digit",
  });

// One click: opens WhatsApp with a ready message to the customer
const waLink = (o) => {
  const text =
    `Bonjour ${o.customer_name}, votre commande #${o.id} est bien reçue. ` +
    `Total à payer à la livraison : ${fmt(o.total)}. Merci !`;
  return `https://wa.me/213${o.phone.slice(1)}?text=${encodeURIComponent(text)}`;
};

export default function OrdersAdmin() {
  const [preset, setPreset] = useState("week");
  const [filters, setFilters] = useState({
    from: daysAgo(6),
    to: daysAgo(0),
    status: "",
    q: "",
  });
  const [page, setPage] = useState(1);
  const [data, setData] = useState({
    data: [],
    current_page: 1,
    last_page: 1,
    total: 0,
    summary: { orders: 0, revenue: 0 },
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [exporting, setExporting] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  // Delete confirmation window
  const [toDelete, setToDelete] = useState(null);
  const [restock, setRestock] = useState(true);
  const [deleting, setDeleting] = useState(false);

  const summary = data.summary ?? { orders: data.total, revenue: 0 };

  const query = useMemo(
    () => Object.fromEntries(Object.entries(filters).filter(([, v]) => v)),
    [filters],
  );

  useEffect(() => {
    setLoading(true);
    const timer = setTimeout(() => {
      adminApi
        .get("/admin/orders", { params: { ...query, page } })
        .then((r) => {
          setData(r.data);
          setError("");
        })
        .catch((err) => setError(errorText(err)))
        .finally(() => setLoading(false));
    }, 300); // short pause while typing in the search box
    return () => clearTimeout(timer);
  }, [query, page, reloadKey]);

  const choosePreset = (key) => {
    setPreset(key);
    setPage(1);
    setFilters((f) => ({
      ...f,
      from: presets[key].from(),
      to: presets[key].to(),
    }));
  };

  const setDate = (key, value) => {
    setPreset("custom");
    setPage(1);
    setFilters((f) => ({ ...f, [key]: value }));
  };

  const setFilter = (key, value) => {
    setPage(1);
    setFilters((f) => ({ ...f, [key]: value }));
  };

  // Group the loaded orders by day (newest first)
  const days = useMemo(() => {
    const map = new Map();
    data.data.forEach((o) => {
      const key = ymd(new Date(o.created_at));
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(o);
    });
    return [...map.entries()];
  }, [data.data]);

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

  const askDelete = (order) => {
    setToDelete(order);
    // Real orders already on their way: don't put the pieces back by default
    setRestock(!["shipped", "delivered"].includes(order.status));
  };

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      const res = await adminApi.delete(`/admin/orders/${toDelete.id}`, {
        params: { restock: restock ? 1 : 0 },
      });
      setNotice(res.data.message);
      setError("");
      if (data.data.length === 1 && page > 1) setPage(page - 1);
      setReloadKey((k) => k + 1);
    } catch (err) {
      setError(errorText(err));
    } finally {
      setDeleting(false);
      setToDelete(null);
    }
  };

  const exportCsv = async () => {
    setExporting(true);
    try {
      const res = await adminApi.get("/admin/orders/export", {
        params: query,
        responseType: "blob",
      });
      const url = URL.createObjectURL(res.data);
      const a = document.createElement("a");
      a.href = url;
      a.download = `orders-${ymd(new Date())}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      setError("Export failed. Try again.");
    } finally {
      setExporting(false);
    }
  };

  return (
    <div>
      <div className="filters-bar">
        <div className="presets-row">
          {Object.entries(presets).map(([key, p]) => (
            <button
              key={key}
              className={preset === key ? "chip on" : "chip"}
              onClick={() => choosePreset(key)}
            >
              {p.label}
            </button>
          ))}
        </div>

        <div className="filter-fields">
          <input
            type="date"
            value={filters.from}
            onChange={(e) => setDate("from", e.target.value)}
          />
          <input
            type="date"
            value={filters.to}
            onChange={(e) => setDate("to", e.target.value)}
          />
          <select
            value={filters.status}
            onChange={(e) => setFilter("status", e.target.value)}
          >
            <option value="">All statuses</option>
            {statuses.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <input
            className="grow"
            placeholder="Search name, phone, wilaya or #order"
            value={filters.q}
            onChange={(e) => setFilter("q", e.target.value)}
          />
          <button className="ghost" onClick={exportCsv} disabled={exporting}>
            {exporting ? "Exporting..." : "Export CSV"}
          </button>
        </div>
      </div>

      <div className="stats">
        <div className="stat">
          <span>Orders</span>
          <b>
            <CountUp value={summary.orders} format={String} />
          </b>
        </div>
        <div className="stat">
          <span>Sales (without cancelled)</span>
          <b>
            <CountUp value={summary.revenue} />
          </b>
        </div>
      </div>

      {notice && <p className="ok">{notice}</p>}
      {error && <p className="error">{error}</p>}
      {loading && <p className="muted">Loading...</p>}

      {days.map(([key, list]) => (
        <section className="day" key={key}>
          <div className="day-head">
            <h3>{dayLabel(key)}</h3>
            <small>
              {list.length} order{list.length > 1 ? "s" : ""} on this page ·{" "}
              {fmt(
                list
                  .filter((o) => o.status !== "cancelled")
                  .reduce((s, o) => s + Number(o.total), 0),
              )}
            </small>
          </div>

          <div className="orders">
            {list.map((o) => (
              <div className="order-card" key={o.id}>
                <div className="order-head">
                  <strong>Order #{o.id}</strong>
                  <span>{timeLabel(o.created_at)}</span>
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
                        {i.product_name || i.product?.name || "Deleted product"}
                        {i.size && i.size !== "Unique"
                          ? ` (size ${i.size})`
                          : ""}{" "}
                        × {i.quantity} — {fmt(i.unit_price * i.quantity)}
                      </p>
                    ))}
                    <p>Products: {fmt(o.subtotal)}</p>
                    <p>Delivery: {fmt(o.delivery_cost)}</p>
                    <p>
                      <b>Total to collect: {fmt(o.total)}</b>
                    </p>
                  </div>
                </div>

                <div className="order-actions">
                  <a
                    className="wa-btn"
                    href={waLink(o)}
                    target="_blank"
                    rel="noreferrer"
                  >
                    WhatsApp the customer
                  </a>
                  <button className="danger" onClick={() => askDelete(o)}>
                    Delete order
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      ))}

      {!loading && data.data.length === 0 && (
        <p className="muted">No orders for these filters.</p>
      )}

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

      {toDelete && (
        <div
          className="modal-bg"
          onClick={() => !deleting && setToDelete(null)}
        >
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>Delete order #{toDelete.id}?</h3>
            <p>
              {toDelete.customer_name} · {fmt(toDelete.total)}. This cannot be
              undone.
            </p>
            <label>
              <input
                type="checkbox"
                checked={restock}
                onChange={(e) => setRestock(e.target.checked)}
              />
              Put the items back in stock
            </label>
            <div className="modal-actions">
              <button
                className="ghost"
                onClick={() => setToDelete(null)}
                disabled={deleting}
              >
                Cancel
              </button>
              <button
                className="danger"
                onClick={confirmDelete}
                disabled={deleting}
              >
                {deleting ? "Deleting..." : "Delete order"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
