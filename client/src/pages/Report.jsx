import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Link, useParams } from "react-router-dom";
import AnimatedPage, { fadeInUp, staggerContainer } from "../components/AnimatedPage";
import { useAuth } from "../context/AuthContext";
import { getInterviewReport } from "../services/interviewService";

export default function Report() {
  const { id } = useParams();
  const { token } = useAuth();
  const [report, setReport] = useState(null);

  useEffect(() => {
    const load = async () => {
      const data = await getInterviewReport(token, id);
      setReport(data);
    };
    load();
  }, [id, token]);

  if (!report) {
    return <p className="text-slate-300">Loading report...</p>;
  }

  return (
    <AnimatedPage>
      <motion.section className="space-y-6" variants={staggerContainer} initial="hidden" animate="show">
      <motion.div className="glass rounded-3xl p-6" variants={fadeInUp}>
        <h1 className="font-display text-2xl text-cyan-100">Final Interview Report</h1>
        <p className="mt-1 text-sm text-slate-400">{report.domain} · {report.difficulty} · {report.experience}</p>

        <div className="mt-5 grid gap-3 md:grid-cols-3">
          <ScoreCard label="Overall" score={report.overallScore} />
          <ScoreCard label="Communication" score={report.communicationScore} />
          <ScoreCard label="Confidence" score={report.confidenceScore} />
        </div>
      </motion.div>

      <motion.div className="grid gap-4 md:grid-cols-2" variants={fadeInUp}>
        <motion.div className="glass rounded-2xl p-5" whileHover={{ y: -2 }} transition={{ duration: 0.22 }}>
          <h2 className="font-display text-sm uppercase tracking-wider text-cyan-200">Domain Strengths</h2>
          <ul className="mt-3 list-disc space-y-1 pl-5 text-slate-200">
            {(report.domainAnalysis?.strengths || []).map((item) => <li key={item}>{item}</li>)}
          </ul>
        </motion.div>
        <motion.div className="glass rounded-2xl p-5" whileHover={{ y: -2 }} transition={{ duration: 0.22 }}>
          <h2 className="font-display text-sm uppercase tracking-wider text-cyan-200">Gap Areas</h2>
          <ul className="mt-3 list-disc space-y-1 pl-5 text-slate-200">
            {(report.domainAnalysis?.gaps || []).map((item) => <li key={item}>{item}</li>)}
          </ul>
        </motion.div>
      </motion.div>

      <motion.div className="glass rounded-2xl p-5" variants={fadeInUp} whileHover={{ y: -2 }} transition={{ duration: 0.22 }}>
        <h2 className="font-display text-sm uppercase tracking-wider text-cyan-200">Improvement Plan</h2>
        <ul className="mt-3 list-disc space-y-1 pl-5 text-slate-200">
          {(report.suggestions || []).map((item) => <li key={item}>{item}</li>)}
        </ul>
      </motion.div>

      <motion.div variants={fadeInUp}>
      <Link to="/dashboard" className="inline-block rounded-xl bg-accent px-4 py-2 font-semibold text-black">Back to Dashboard</Link>
      </motion.div>
      </motion.section>
    </AnimatedPage>
  );
}

function ScoreCard({ label, score }) {
  return (
    <motion.div
      className="rounded-2xl border border-white/10 bg-black/25 p-4 text-center"
      whileHover={{ y: -2.5, scale: 1.01 }}
      transition={{ type: "spring", stiffness: 240, damping: 24 }}
    >
      <p className="text-xs uppercase tracking-widest text-slate-400">{label}</p>
      <p className="mt-1 text-3xl font-bold text-lime">{score || 0}<span className="text-sm text-slate-300">/10</span></p>
    </motion.div>
  );
}
