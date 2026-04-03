import { useState } from "react";
import { motion } from "framer-motion";
import { Link, useNavigate } from "react-router-dom";
import AnimatedPage, { fadeInUp } from "../components/AnimatedPage";
import { useAuth } from "../context/AuthContext";

export default function Register() {
  const { register, loading } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    try {
      await register(form.name, form.email, form.password);
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed");
    }
  };

  return (
    <AnimatedPage>
      <motion.section className="mx-auto mt-10 max-w-md" variants={fadeInUp} initial="hidden" animate="show">
      <div className="glass rounded-2xl p-6 shadow-coral">
        <h1 className="font-display text-2xl text-cyan-100">Register</h1>
        <p className="mt-1 text-sm text-slate-300">Build your interview intelligence profile.</p>
        <form className="mt-5 space-y-4" onSubmit={handleSubmit}>
          <input
            className="w-full rounded-xl border border-white/15 bg-black/25 px-4 py-2 outline-none ring-accent focus:ring"
            placeholder="Name"
            value={form.name}
            onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
            required
          />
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
            minLength={6}
            value={form.password}
            onChange={(e) => setForm((prev) => ({ ...prev, password: e.target.value }))}
            required
          />
          {error && <p className="text-sm text-coral">{error}</p>}
          <motion.button
            className="w-full rounded-xl bg-accent px-4 py-2 font-semibold text-black"
            type="submit"
            disabled={loading}
            whileHover={{ y: -2, scale: 1.01 }}
            whileTap={{ scale: 0.99 }}
            transition={{ type: "spring", stiffness: 280, damping: 24 }}
          >
            {loading ? "Creating account..." : "Register"}
          </motion.button>
        </form>
        <p className="mt-4 text-sm text-slate-300">
          Already registered? <Link to="/login" className="text-cyan-200 underline">Login</Link>
        </p>
      </div>
      </motion.section>
    </AnimatedPage>
  );
}
