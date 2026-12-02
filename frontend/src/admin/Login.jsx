import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { adminApi, errorText } from "../adminApi";

export default function Login() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await adminApi.post("/admin/login", form);
      localStorage.setItem("admin_token", res.data.token);
      navigate("/admin");
    } catch (err) {
      setError(errorText(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="adm login-wrap">
      <form className="login-card" onSubmit={submit}>
        <div className="adm-logo">
          <span>◆</span> Shop admin
        </div>
        <h1>Welcome back</h1>
        <p className="muted">Sign in to manage your shop.</p>

        <label>
          Email
          <input
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            required
          />
        </label>

        <label>
          Password
          <input
            type="password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            required
          />
        </label>

        <button disabled={loading}>
          {loading ? "Signing in..." : "Sign in"}
        </button>
        {error && <p className="error">{error}</p>}
      </form>
    </div>
  );
}
