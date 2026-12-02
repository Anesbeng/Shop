import { useEffect, useState } from "react";
import { adminApi, errorText } from "../adminApi";

export default function CategoriesAdmin() {
  const [list, setList] = useState([]);
  const [name, setName] = useState("");
  const [msg, setMsg] = useState({ type: "", text: "" });

  const load = () =>
    adminApi.get("/admin/categories").then((r) => setList(r.data));
  useEffect(() => {
    load();
  }, []);

  const add = async (e) => {
    e.preventDefault();
    try {
      await adminApi.post("/admin/categories", { name });
      setName("");
      setMsg({ type: "ok", text: "Category added." });
      load();
    } catch (err) {
      setMsg({ type: "error", text: errorText(err) });
    }
  };

  const remove = async (c) => {
    if (
      !window.confirm(
        `Delete "${c.name}"? Its products will stay, without a category.`,
      )
    )
      return;
    try {
      await adminApi.delete(`/admin/categories/${c.id}`);
      load();
    } catch (err) {
      setMsg({ type: "error", text: errorText(err) });
    }
  };

  return (
    <div>
      <h2>Categories</h2>
      <form className="form wide" onSubmit={add}>
        <div className="row">
          <input
            placeholder="New category (e.g. T-shirts)"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          <button>Add</button>
        </div>
      </form>
      {msg.text && <p className={msg.type}>{msg.text}</p>}

      <div className="table-wrap" style={{ marginTop: 16 }}>
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Products</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {list.map((c) => (
              <tr key={c.id}>
                <td>{c.name}</td>
                <td>{c.products_count}</td>
                <td>
                  <button className="danger" onClick={() => remove(c)}>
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
