import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const { login, loading } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    try {
      await login(form.email, form.password);
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Login failed");
    }
  };

  return (
    <section className="mx-auto mt-10 max-w-md">
      <div className="glass rounded-2xl p-6 shadow-glow">
        <h1 className="font-display text-2xl text-cyan-100">Login</h1>
        <p className="mt-1 text-sm text-slate-300">Continue your AI interview training.</p>
        <form className="mt-5 space-y-4" onSubmit={handleSubmit}>
          <input
            className="w-full rounded-xl border border-white/15 bg-black/25 px-4 py-2 outline-none ring-accent focus:ring"
            placeholder="Email"
            type="email"
            value={form.email}
            onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
            required
          />
          <input
            className="w-full rounded-xl border border-white/15 bg-black/25 px-4 py-2 outline-none ring-accent focus:ring"
            placeholder="Password"
            type="password"
            value={form.password}
            onChange={(e) => setForm((prev) => ({ ...prev, password: e.target.value }))}
            required
          />
          {error && <p className="text-sm text-coral">{error}</p>}
          <button className="w-full rounded-xl bg-accent px-4 py-2 font-semibold text-black" type="submit" disabled={loading}>
            {loading ? "Signing in..." : "Login"}
          </button>
        </form>
        <p className="mt-4 text-sm text-slate-300">
          New here? <Link to="/register" className="text-cyan-200 underline">Create account</Link>
        </p>
      </div>
    </section>
  );
}
