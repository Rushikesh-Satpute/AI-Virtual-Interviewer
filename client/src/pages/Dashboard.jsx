import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import AnimatedPage, { fadeInUp, staggerContainer } from "../components/AnimatedPage";
import { useAuth } from "../context/AuthContext";
import { getInterviewHistory } from "../services/interviewService";

export default function Dashboard() {
  const { token, user } = useAuth();
  const [history, setHistory] = useState([]);

  useEffect(() => {
    const load = async () => {
      const data = await getInterviewHistory(token);
      setHistory(data);
    };
    load();
  }, [token]);

  const averages = useMemo(() => {
    if (!history.length) return { overall: 0, communication: 0, confidence: 0 };
    const calc = (field) => Math.round((history.reduce((sum, item) => sum + (item[field] || 0), 0) / history.length) * 10) / 10;
    return {
      overall: calc("overallScore"),
      communication: calc("communicationScore"),
      confidence: calc("confidenceScore")
    };
  }, [history]);

  return (
    <AnimatedPage>
      <motion.div className="space-y-6" variants={staggerContainer} initial="hidden" animate="show">
      <motion.section className="glass rounded-3xl p-6" variants={fadeInUp}>
        <h1 className="font-display text-2xl text-cyan-100">Welcome, {user?.name}</h1>
        <p className="mt-2 max-w-2xl text-slate-300">Run adaptive AI interviews with live voice coaching and vision-based confidence analysis.</p>
        <motion.div whileHover={{ y: -1.5 }} whileTap={{ scale: 0.98 }}>
        <Link
          to="/setup"
          className="mt-5 inline-block rounded-xl bg-gradient-to-r from-accent to-lime px-5 py-2 font-semibold text-black"
        >
          Start New Interview
        </Link>
        </motion.div>
      </motion.section>

      <motion.section className="grid gap-4 md:grid-cols-3" variants={fadeInUp}>
        <Card title="Avg Overall" value={averages.overall} />
        <Card title="Avg Communication" value={averages.communication} />
        <Card title="Avg Confidence" value={averages.confidence} />
      </motion.section>

      <motion.section className="glass rounded-3xl p-6" variants={fadeInUp}>
        <h2 className="font-display text-lg text-cyan-100">Interview History</h2>
        <div className="mt-4 space-y-3">
          {history.map((item, index) => (
            <motion.div
              key={item._id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 + index * 0.04, duration: 0.32 }}
            >
              <Link
                to={`/report/${item._id}`}
                className="flex flex-wrap items-center justify-between rounded-xl border border-white/10 bg-black/25 p-4 transition hover:border-cyan-300/50"
              >
                <div>
                  <p className="font-semibold text-slate-100">{item.domain} · {item.difficulty}</p>
                  <p className="text-xs text-slate-400">{item.experience} · {new Date(item.createdAt).toLocaleString()}</p>
                </div>
                <div className="text-right text-sm text-slate-200">
                  <p>Score: {item.overallScore ?? 0}/10</p>
                  <p className="text-xs text-slate-400">{item.status}</p>
                </div>
              </Link>
            </motion.div>
          ))}
          {!history.length && <p className="text-sm text-slate-400">No interviews yet.</p>}
        </div>
      </motion.section>
      </motion.div>
    </AnimatedPage>
  );
}

function Card({ title, value }) {
  return (
    <motion.div
      className="glass rounded-2xl p-4 text-center"
      whileHover={{ y: -3, scale: 1.01 }}
      transition={{ type: "spring", stiffness: 260, damping: 24 }}
    >
      <p className="text-xs uppercase tracking-widest text-slate-400">{title}</p>
      <p className="mt-1 text-3xl font-bold text-lime">{value}<span className="text-sm text-slate-400">/10</span></p>
    </motion.div>
  );
}
