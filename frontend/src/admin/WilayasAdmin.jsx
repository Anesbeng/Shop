import { useEffect, useState } from "react";
import { adminApi, errorText } from "../adminApi";

export default function WilayasAdmin() {
  const [list, setList] = useState([]);
  const [prices, setPrices] = useState({});
  const [search, setSearch] = useState("");
  const [msg, setMsg] = useState({ type: "", text: "" });

  const load = () =>
    adminApi.get("/admin/wilayas").then((r) => {
      setList(r.data);
      setPrices(
        Object.fromEntries(r.data.map((w) => [w.id, w.delivery_price])),
      );
    });

  useEffect(() => {
    load();
  }, []);

  const save = async (w, extra = {}) => {
    try {
      await adminApi.put(`/admin/wilayas/${w.id}`, {
        delivery_price: prices[w.id],
        ...extra,
      });
      setMsg({ type: "ok", text: `${w.name} saved.` });
      load();
    } catch (err) {
      setMsg({ type: "error", text: errorText(err) });
    }
  };

  const upload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const fd = new FormData();
    fd.append("file", file);
    try {
      const res = await adminApi.post("/admin/wilayas/import", fd);
      const { updated, skipped_rows } = res.data;
      setMsg({
        type: "ok",
        text:
          `${updated} wilayas updated.` +
          (skipped_rows.length
            ? ` Skipped rows: ${skipped_rows.join(", ")}`
            : ""),
      });
      load();
    } catch (err) {
      setMsg({ type: "error", text: errorText(err) });
    }
    e.target.value = "";
  };

  const shown = list.filter((w) =>
    `${w.code} ${w.name}`.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div>
      <h2>Delivery costs</h2>

      <div className="upload-box">
        <p>
          Upload a CSV file with two columns: <code>code,delivery_price</code>{" "}
          (first row is the header). Example: <code>16,400</code> sets Alger to
          400 DA.
        </p>
        <input type="file" accept=".csv,.txt" onChange={upload} />
      </div>

      {msg.text && <p className={msg.type}>{msg.text}</p>}

      <input
        className="search"
        placeholder="Search wilaya..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Code</th>
              <th>Wilaya</th>
              <th>Delivery price (DA)</th>
              <th>Active</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {shown.map((w) => (
              <tr key={w.id}>
                <td>{String(w.code).padStart(2, "0")}</td>
                <td>{w.name}</td>
                <td>
                  <input
                    className="price-input"
                    type="number"
                    min="0"
                    value={prices[w.id] ?? ""}
                    onChange={(e) =>
                      setPrices({ ...prices, [w.id]: e.target.value })
                    }
                  />
                </td>
                <td>
                  <input
                    type="checkbox"
                    checked={w.is_active}
                    onChange={(e) => save(w, { is_active: e.target.checked })}
                  />
                </td>
                <td>
                  <button onClick={() => save(w)}>Save</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
