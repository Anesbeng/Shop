import { useEffect, useMemo, useState } from "react";
import { adminApi, errorText } from "../adminApi";

import { fmt, compressImage } from "../utils";

const blank = {
  name: "",
  description: "",
  price: "",
  discount_percent: "",
  category_id: "",
  is_active: true,
};
const blankRows = [{ size: "", stock: "" }];
const presets = {
  Clothes: ["S", "M", "L", "XL", "XXL"],
  Shoes: ["38", "39", "40", "41", "42", "43", "44"],
  "One size": ["Unique"],
};

export default function ProductsAdmin() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(blank);
  const [rows, setRows] = useState(blankRows);
  const [editing, setEditing] = useState(null);
  const [existing, setExisting] = useState([]); // images already saved
  const [removeIds, setRemoveIds] = useState([]);
  const [coverId, setCoverId] = useState(null);
  const [newFiles, setNewFiles] = useState([]);
  const [msg, setMsg] = useState({ type: "", text: "" });
  const [saving, setSaving] = useState(false);

  const previews = useMemo(
    () => newFiles.map((f) => URL.createObjectURL(f)),
    [newFiles],
  );

  const load = () =>
    Promise.all([
      adminApi.get("/admin/products"),
      adminApi.get("/admin/categories"),
    ]).then(([p, c]) => {
      setProducts(p.data);
      setCategories(c.data);
    });
  useEffect(() => {
    load();
  }, []);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const setRow = (i, key, val) =>
    setRows((rs) => rs.map((r, idx) => (idx === i ? { ...r, [key]: val } : r)));
  const addRow = () => setRows((rs) => [...rs, { size: "", stock: "" }]);
  const removeRow = (i) =>
    setRows((rs) => (rs.length > 1 ? rs.filter((_, idx) => idx !== i) : rs));
  const applyPreset = (sizes) =>
    setRows(sizes.map((s) => ({ size: s, stock: "" })));

  const reset = () => {
    setForm(blank);
    setRows(blankRows);
    setEditing(null);
    setExisting([]);
    setRemoveIds([]);
    setCoverId(null);
    setNewFiles([]);
  };

  const startEdit = (p) => {
    setEditing(p.id);
    setForm({
      name: p.name,
      description: p.description || "",
      price: p.price,
      discount_percent: p.discount_percent || "",
      category_id: p.category_id ?? "",
      is_active: p.is_active,
    });
    setRows(
      p.variants.length
        ? p.variants.map((v) => ({ size: v.size, stock: v.stock }))
        : blankRows,
    );
    setExisting(p.images || []);
    setRemoveIds([]);
    setCoverId(null);
    setNewFiles([]);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const toggleRemove = (id) =>
    setRemoveIds((ids) =>
      ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id],
    );

  const pickFiles = async (e) => {
    const files = Array.from(e.target.files || []);
    e.target.value = "";
    const small = await Promise.all(files.map((f) => compressImage(f)));
    setNewFiles((prev) => [...prev, ...small].slice(0, 6));
  };

  const discount = Number(form.discount_percent) || 0;
  const finalPrice = form.price
    ? Math.round((Number(form.price) * (100 - discount)) / 100)
    : null;

  const submit = async (e) => {
    e.preventDefault();
    setMsg({ type: "", text: "" });

    const clean = rows.filter((r) => r.size.trim() !== "");
    if (clean.length === 0) {
      setMsg({
        type: "error",
        text: 'Add at least one size (use "Unique" if the product has no sizes).',
      });
      return;
    }

    setSaving(true);
    const fd = new FormData();
    fd.append("name", form.name);
    fd.append("description", form.description);
    fd.append("price", form.price);
    fd.append(
      "discount_percent",
      form.discount_percent === "" ? 0 : form.discount_percent,
    );
    fd.append("category_id", form.category_id);
    fd.append("is_active", form.is_active ? 1 : 0);
    clean.forEach((r, i) => {
      fd.append(`variants[${i}][size]`, r.size.trim());
      fd.append(`variants[${i}][stock]`, r.stock === "" ? 0 : r.stock);
    });
    newFiles.forEach((f) => fd.append("images[]", f));
    removeIds.forEach((id) => fd.append("remove_image_ids[]", id));
    if (coverId) fd.append("cover_image_id", coverId);

    try {
      if (editing) {
        fd.append("_method", "PUT");
        await adminApi.post(`/admin/products/${editing}`, fd);
        setMsg({ type: "ok", text: "Product updated." });
      } else {
        await adminApi.post("/admin/products", fd);
        setMsg({ type: "ok", text: "Product added." });
      }
      reset();
      load();
    } catch (err) {
      setMsg({ type: "error", text: errorText(err) });
    } finally {
      setSaving(false);
    }
  };

  const remove = async (p) => {
    const ok = window.confirm(
      `Delete "${p.name}" permanently?\n\nIts photos are deleted too. Past orders keep their history.`,
    );
    if (!ok) return;

    try {
      const res = await adminApi.delete(`/admin/products/${p.id}`);
      if (editing === p.id) reset();
      setMsg({ type: "ok", text: res.data.message });
      load();
    } catch (err) {
      setMsg({ type: "error", text: errorText(err) });
    }
  };

  return (
    <div>
      <h2>{editing ? "Edit product" : "Add product"}</h2>

      <form className="form wide" onSubmit={submit}>
        <input
          name="name"
          placeholder="Product name"
          value={form.name}
          onChange={change}
          required
        />
        <textarea
          name="description"
          placeholder="Description"
          value={form.description}
          onChange={change}
        />

        <div className="row">
          <input
            name="price"
            type="number"
            min="0"
            step="1"
            placeholder="Price (DA)"
            value={form.price}
            onChange={change}
            required
          />
          <input
            name="discount_percent"
            type="number"
            min="0"
            max="90"
            placeholder="Discount % (optional)"
            value={form.discount_percent}
            onChange={change}
          />
        </div>
        {discount > 0 && finalPrice !== null && (
          <small>
            Customers will pay <b>{fmt(finalPrice)}</b> instead of{" "}
            <s>{fmt(form.price)}</s> (-{discount}%)
          </small>
        )}

        <select name="category_id" value={form.category_id} onChange={change}>
          <option value="">No category</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>

        <strong>Sizes and stock</strong>
        <div className="presets">
          <small>Quick fill:</small>
          {Object.entries(presets).map(([label, sizes]) => (
            <button
              type="button"
              key={label}
              className="chip"
              onClick={() => applyPreset(sizes)}
            >
              {label}
            </button>
          ))}
        </div>

        {rows.map((r, i) => (
          <div className="variant-row" key={i}>
            <input
              placeholder="Size (S, 42, Unique...)"
              value={r.size}
              onChange={(e) => setRow(i, "size", e.target.value)}
            />
            <input
              type="number"
              min="0"
              placeholder="Stock"
              value={r.stock}
              onChange={(e) => setRow(i, "stock", e.target.value)}
            />
            <button
              type="button"
              className="danger"
              onClick={() => removeRow(i)}
            >
              ✕
            </button>
          </div>
        ))}
        <button type="button" className="ghost" onClick={addRow}>
          + Add size
        </button>

        <strong>
          Images (up to 6, 2 MB each). The first one is the cover.
        </strong>

        {existing.length > 0 && (
          <div className="img-grid">
            {existing.map((img, i) => {
              const removed = removeIds.includes(img.id);
              const isCover = coverId
                ? coverId === img.id
                : i === 0 && !removed;
              return (
                <div
                  className={removed ? "img-item removed" : "img-item"}
                  key={img.id}
                >
                  <img src={img.url} alt="" />
                  {isCover && <span className="cover-tag">Cover</span>}
                  <div className="img-actions">
                    {!removed && !isCover && (
                      <button
                        type="button"
                        className="ghost"
                        onClick={() => setCoverId(img.id)}
                      >
                        Make cover
                      </button>
                    )}
                    <button
                      type="button"
                      className="danger"
                      onClick={() => toggleRemove(img.id)}
                    >
                      {removed ? "Undo" : "Remove"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {previews.length > 0 && (
          <div className="img-grid">
            {previews.map((src, i) => (
              <div className="img-item" key={src}>
                <img src={src} alt="" />
                <span className="cover-tag new">New</span>
                <div className="img-actions">
                  <button
                    type="button"
                    className="danger"
                    onClick={() =>
                      setNewFiles((fs) => fs.filter((_, idx) => idx !== i))
                    }
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        <input type="file" accept="image/*" multiple onChange={pickFiles} />

        <label className="check">
          <input
            type="checkbox"
            checked={form.is_active}
            onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
          />
          Visible in the shop
        </label>

        <div className="row">
          <button disabled={saving}>
            {saving ? "Saving..." : editing ? "Save changes" : "Add product"}
          </button>
          {editing && (
            <button type="button" className="ghost" onClick={reset}>
              Cancel
            </button>
          )}
        </div>
      </form>

      {msg.text && <p className={msg.type}>{msg.text}</p>}

      <h2>Products ({products.length})</h2>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Image</th>
              <th>Name</th>
              <th>Category</th>
              <th>Price</th>
              <th>Stock by size</th>
              <th>Visible</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id}>
                <td>
                  {p.image_url && (
                    <img className="thumb" src={p.image_url} alt={p.name} />
                  )}
                  {p.images?.length > 1 && (
                    <small> +{p.images.length - 1}</small>
                  )}
                </td>
                <td>{p.name}</td>
                <td>{p.category?.name || "-"}</td>
                <td>
                  {p.discount_percent > 0 ? (
                    <>
                      <b>{fmt(p.final_price)}</b>
                      <br />
                      <s>{fmt(p.price)}</s>{" "}
                      <small>-{p.discount_percent}%</small>
                    </>
                  ) : (
                    fmt(p.price)
                  )}
                </td>
                <td>
                  {p.variants.map((v) => `${v.size}: ${v.stock}`).join(" · ")}
                  <br />
                  <small>Total: {p.total_stock}</small>
                </td>
                <td>{p.is_active ? "Yes" : "No"}</td>
                <td className="actions">
                  <button className="ghost" onClick={() => startEdit(p)}>
                    Edit
                  </button>
                  <button className="danger" onClick={() => remove(p)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
