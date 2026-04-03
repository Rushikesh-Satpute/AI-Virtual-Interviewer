import { useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import AnimatedPage, { fadeInUp } from "../components/AnimatedPage";
import { useAuth } from "../context/AuthContext";
import { useInterview } from "../context/InterviewContext";
import { startInterviewSession } from "../services/interviewService";

const options = {
  domain: ["DSA", "Web Dev", "Core CS", "HR"],
  difficulty: ["Easy", "Medium", "Hard"],
  experience: ["Fresher", "1-2 yrs", "3+ yrs"]
};

export default function InterviewSetup() {
  const [form, setForm] = useState({ domain: "DSA", difficulty: "Medium", experience: "Fresher" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const { token } = useAuth();
  const { setActiveSetup, setActiveQuestion } = useInterview();
  const navigate = useNavigate();

  const handleStart = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      const data = await startInterviewSession(token, form);
      setActiveSetup(form);
      setActiveQuestion(data.firstQuestion);
      navigate(`/interview/${data.sessionId}`);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to start interview");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatedPage>
      <motion.section className="mx-auto max-w-3xl" variants={fadeInUp} initial="hidden" animate="show">
      <div className="glass rounded-3xl p-6">
        <h1 className="font-display text-2xl text-cyan-100">Interview Setup</h1>
        <p className="mt-1 text-sm text-slate-300">Choose your target profile and let AI adapt the interview path dynamically.</p>

        <motion.form className="mt-6 grid gap-4 md:grid-cols-3" onSubmit={handleStart}>
          <Select label="Domain" value={form.domain} onChange={(value) => setForm((prev) => ({ ...prev, domain: value }))} options={options.domain} />
          <Select label="Difficulty" value={form.difficulty} onChange={(value) => setForm((prev) => ({ ...prev, difficulty: value }))} options={options.difficulty} />
          <Select label="Experience" value={form.experience} onChange={(value) => setForm((prev) => ({ ...prev, experience: value }))} options={options.experience} />

          {error && <p className="md:col-span-3 text-sm text-coral">{error}</p>}

          <motion.button
            type="submit"
            disabled={loading}
            className="md:col-span-3 rounded-xl bg-gradient-to-r from-accent to-coral px-4 py-3 font-semibold text-black"
            whileHover={{ y: -2, scale: 1.01 }}
            whileTap={{ scale: 0.99 }}
            transition={{ type: "spring", stiffness: 260, damping: 22 }}
          >
            {loading ? "Initializing..." : "Launch Interview"}
          </motion.button>
        </motion.form>
      </div>
      </motion.section>
    </AnimatedPage>
  );
}

function Select({ label, value, onChange, options }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm text-slate-300">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-xl border border-white/15 bg-black/30 px-3 py-2"
      >
        {options.map((option) => (
          <option key={option} value={option}>{option}</option>
        ))}
      </select>
    </label>
  );
}
