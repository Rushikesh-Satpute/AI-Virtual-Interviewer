import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Link, useParams } from "react-router-dom";
import AnimatedPage, { fadeInUp, staggerContainer } from "../components/AnimatedPage";
import { useAuth } from "../context/AuthContext";
import { getInterviewHistory, getInterviewReport } from "../services/interviewService";

const clampTen = (value) => Math.max(0, Math.min(10, Number(value) || 0));

const toArray = (value) => (Array.isArray(value) ? value : []);

const getVerdict = (score) => {
  if (score >= 8.5) return { label: "Excellent", tone: "text-lime", bg: "bg-lime/15" };
  if (score >= 7) return { label: "Strong", tone: "text-cyan-100", bg: "bg-cyan-400/15" };
  if (score >= 5.5) return { label: "Promising", tone: "text-amber-300", bg: "bg-amber-300/15" };
  return { label: "Needs Improvement", tone: "text-coral", bg: "bg-coral/15" };
};

const avg = (numbers) => {
  const valid = numbers.filter((num) => typeof num === "number" && !Number.isNaN(num));
  if (!valid.length) return 0;
  return Number((valid.reduce((sum, num) => sum + num, 0) / valid.length).toFixed(1));
};

export default function Report() {
  const { id } = useParams();
  const { token } = useAuth();
  const [report, setReport] = useState(null);
  const [history, setHistory] = useState([]);
  const [expandedTurns, setExpandedTurns] = useState({});

  useEffect(() => {
    const load = async () => {
      const [reportData, historyData] = await Promise.all([
        getInterviewReport(token, id),
        getInterviewHistory(token)
      ]);
      setReport(reportData);
      setHistory(historyData);
    };
    load();
  }, [id, token]);

  const analytics = useMemo(() => {
    if (!report) {
      return null;
    }

    const answeredTurns = toArray(report.turns).filter((turn) => (turn.answer || "").trim());
    const verdict = getVerdict(report.overallScore || 0);

    const previous = history.find((session) => session._id !== id);
    const scoreDelta = previous
      ? Number(((report.overallScore || 0) - Number(previous.overallScore || 0)).toFixed(1))
      : 0;

    const questionScores = answeredTurns.map((turn) => Number(turn.feedback?.score || 0));
    const avgQuestionScore = avg(questionScores);

    const structure = avg(
      answeredTurns.map((turn) =>
        Number(turn.feedback?.liveInsights?.dimensions?.answerStructure ?? turn.feedback?.score ?? 0)
      )
    );

    const consistency = clampTen(
      (answeredTurns.length / Math.max(1, toArray(report.turns).length)) * 10
    );

    const radarMetrics = [
      { label: "Technical", value: clampTen(report.overallScore || 0), color: "#20d9ff" },
      { label: "Communication", value: clampTen(report.communicationScore || 0), color: "#7ef2ff" },
      { label: "Confidence", value: clampTen(report.confidenceScore || 0), color: "#b6ff7a" },
      { label: "Structure", value: clampTen(structure), color: "#ffb86b" },
      { label: "Consistency", value: clampTen(consistency), color: "#ff6c8a" }
    ];

    const weaknessPool = answeredTurns.flatMap((turn) => toArray(turn.feedback?.weaknesses));
    const weaknessFrequency = weaknessPool.reduce((acc, item) => {
      const key = String(item || "").trim();
      if (!key) return acc;
      acc[key] = (acc[key] || 0) + 1;
      return acc;
    }, {});

    const weakConcepts = Object.entries(weaknessFrequency)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4)
      .map(([item]) => item);

    const actionPlan = [
      toArray(report.suggestions)[0] || "Answer with definition, approach, example, and trade-off format.",
      weakConcepts[0]
        ? `Fix recurring gap first: ${weakConcepts[0]}`
        : "Add one practical example in each answer.",
      "Run one targeted retake session in the weakest domain this week."
    ];

    return {
      answeredTurns,
      verdict,
      scoreDelta,
      avgQuestionScore,
      radarMetrics,
      weakConcepts,
      actionPlan
    };
  }, [history, id, report]);

  const toggleTurn = (index) => {
    setExpandedTurns((prev) => ({
      ...prev,
      [index]: !prev[index]
    }));
  };

  if (!report) {
    return <p className="text-slate-300">Loading report...</p>;
  }

  return (
    <AnimatedPage>
      <motion.section className="space-y-6" variants={staggerContainer} initial="hidden" animate="show">
      <motion.div className="relative overflow-hidden rounded-3xl border border-cyan-300/20 bg-gradient-to-br from-cyan-500/12 via-transparent to-coral/10 p-6" variants={fadeInUp}>
        <div className="pointer-events-none absolute -left-14 -top-14 h-44 w-44 rounded-full bg-cyan-400/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-16 right-0 h-52 w-52 rounded-full bg-coral/20 blur-3xl" />

        <div className="relative">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-display text-2xl text-cyan-100">Final Interview Debrief</h1>
            <span className={`rounded-full px-3 py-1 text-xs font-semibold ${analytics?.verdict.bg} ${analytics?.verdict.tone}`}>
              {analytics?.verdict.label}
            </span>
          </div>
          <p className="mt-2 text-sm text-slate-300">
            {report.domain} · {report.difficulty} · {report.experience} · {new Date(report.createdAt).toLocaleString()}
          </p>

          <p className="mt-3 max-w-3xl text-slate-300">
            Your strongest signals came from {report.domainAnalysis?.strengths?.[0] || "clear explanation"}. Next growth lever: {report.domainAnalysis?.gaps?.[0] || "add more real-world examples"}.
          </p>

          <div className="mt-5 grid gap-3 md:grid-cols-4">
            <ScoreCard label="Overall" score={report.overallScore} />
            <ScoreCard label="Communication" score={report.communicationScore} />
            <ScoreCard label="Confidence" score={report.confidenceScore} />
            <ScoreCard
              label="Question Avg"
              score={analytics?.avgQuestionScore || 0}
              trend={analytics?.scoreDelta || 0}
            />
          </div>
        </div>
      </motion.div>

      <motion.div className="grid gap-4 xl:grid-cols-[1.1fr_0.9fr]" variants={fadeInUp}>
        <motion.div className="glass rounded-2xl p-5" whileHover={{ y: -2 }} transition={{ duration: 0.22 }}>
          <p className="font-display text-xs uppercase tracking-[0.2em] text-cyan-200">Performance Radar</p>
          <RadarChart metrics={analytics?.radarMetrics || []} />
        </motion.div>
        <motion.div className="glass rounded-2xl p-5" whileHover={{ y: -2 }} transition={{ duration: 0.22 }}>
          <h2 className="font-display text-sm uppercase tracking-wider text-cyan-200">Question-wise Analysis Highlights</h2>
          <div className="mt-3 space-y-2 text-sm text-slate-200">
            <p>Answered Questions: <span className="text-cyan-100">{analytics?.answeredTurns.length || 0}</span></p>
            <p>Top Strength: <span className="text-lime">{report.domainAnalysis?.strengths?.[0] || "-"}</span></p>
            <p>Primary Gap: <span className="text-coral">{report.domainAnalysis?.gaps?.[0] || "-"}</span></p>
            <p>Score Trend vs previous session: <span className={`${(analytics?.scoreDelta || 0) >= 0 ? "text-lime" : "text-coral"}`}>{(analytics?.scoreDelta || 0) >= 0 ? "+" : ""}{analytics?.scoreDelta || 0}</span></p>
          </div>

          <div className="mt-4">
            <p className="text-xs uppercase tracking-[0.14em] text-slate-400">Recurring Weak Concepts</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {toArray(analytics?.weakConcepts).map((concept) => (
                <span key={concept} className="rounded-full bg-coral/15 px-2.5 py-1 text-xs text-coral">
                  {concept}
                </span>
              ))}
              {!toArray(analytics?.weakConcepts).length && <span className="text-sm text-slate-400">No recurring weak concepts found.</span>}
            </div>
          </div>
        </motion.div>
      </motion.div>

      <motion.div className="glass rounded-2xl p-5" variants={fadeInUp}>
        <div className="flex items-center justify-between">
          <h2 className="font-display text-sm uppercase tracking-[0.2em] text-cyan-200">Question-wise Analysis</h2>
          <p className="text-xs uppercase tracking-[0.15em] text-slate-400">Detailed breakdown per turn</p>
        </div>

        <div className="mt-4 space-y-3">
          {toArray(analytics?.answeredTurns).map((turn, index) => {
            const isOpen = Boolean(expandedTurns[index]);
            const score = Number(turn.feedback?.score || 0);
            const scoreTone =
              score >= 8 ? "bg-lime/15 text-lime" : score >= 6 ? "bg-cyan-400/15 text-cyan-100" : "bg-coral/15 text-coral";

            return (
              <motion.div
                key={`${turn.question}-${index}`}
                className="rounded-2xl border border-white/10 bg-black/20 p-4"
                whileHover={{ y: -1.5 }}
                transition={{ duration: 0.2 }}
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="text-sm font-semibold text-slate-100">Q{index + 1}. {turn.question}</p>
                  <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${scoreTone}`}>
                    {score}/10
                  </span>
                </div>

                <p className="mt-3 text-xs uppercase tracking-[0.14em] text-slate-400">Your Answer</p>
                <p className="mt-1 whitespace-pre-wrap text-sm text-slate-200">{turn.answer || "No answer captured."}</p>

                <div className="mt-3 grid gap-2 md:grid-cols-2">
                  <div>
                    <p className="text-xs uppercase tracking-[0.14em] text-slate-400">Strengths</p>
                    <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-lime">
                      {toArray(turn.feedback?.strengths).map((item) => <li key={`${item}-${index}`}>{item}</li>)}
                      {!toArray(turn.feedback?.strengths).length && <li className="text-slate-400">No strengths captured.</li>}
                    </ul>
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-[0.14em] text-slate-400">Weaknesses</p>
                    <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-coral">
                      {toArray(turn.feedback?.weaknesses).map((item) => <li key={`${item}-${index}`}>{item}</li>)}
                      {!toArray(turn.feedback?.weaknesses).length && <li className="text-slate-400">No weaknesses captured.</li>}
                    </ul>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => toggleTurn(index)}
                  className="mt-3 rounded-lg border border-cyan-300/30 px-3 py-1.5 text-xs font-semibold text-cyan-100 transition hover:bg-cyan-400/10"
                >
                  {isOpen ? "Hide Deep Analysis" : "Show Deep Analysis"}
                </button>

                {isOpen && (
                  <div className="mt-3 space-y-3 rounded-xl border border-white/10 bg-black/25 p-3 text-sm">
                    <div>
                      <p className="text-xs uppercase tracking-[0.14em] text-slate-400">Ideal Answer</p>
                      <p className="mt-1 text-slate-200">{turn.feedback?.idealAnswer || "Not available"}</p>
                    </div>

                    <div>
                      <p className="text-xs uppercase tracking-[0.14em] text-slate-400">Live Coaching Move</p>
                      <p className="mt-1 text-cyan-100">{turn.feedback?.liveInsights?.coachingMove || "Not available"}</p>
                    </div>

                    <div className="grid gap-2 md:grid-cols-2">
                      <div>
                        <p className="text-xs uppercase tracking-[0.14em] text-slate-400">Detected Keywords</p>
                        <p className="mt-1 text-slate-200">{toArray(turn.feedback?.liveInsights?.detectedKeywords).join(", ") || "-"}</p>
                      </div>
                      <div>
                        <p className="text-xs uppercase tracking-[0.14em] text-slate-400">Missing Keywords</p>
                        <p className="mt-1 text-coral">{toArray(turn.feedback?.liveInsights?.missingKeywords).join(", ") || "-"}</p>
                      </div>
                    </div>
                  </div>
                )}
              </motion.div>
            );
          })}

          {!toArray(analytics?.answeredTurns).length && <p className="text-sm text-slate-400">No answered turns available for question-wise analysis.</p>}
        </div>
      </motion.div>

      <motion.div className="glass rounded-2xl p-5" variants={fadeInUp} whileHover={{ y: -2 }} transition={{ duration: 0.22 }}>
        <h2 className="font-display text-sm uppercase tracking-wider text-cyan-200">Next 7-Day Action Plan</h2>
        <ol className="mt-3 list-decimal space-y-2 pl-5 text-slate-200">
          {toArray(analytics?.actionPlan).map((item) => <li key={item}>{item}</li>)}
        </ol>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link
            to="/setup"
            state={{ presetDomain: report.domain }}
            className="inline-block rounded-xl bg-gradient-to-r from-accent to-lime px-4 py-2 text-sm font-semibold text-black"
          >
            Retake Similar Interview
          </Link>
          <Link to="/dashboard" className="inline-block rounded-xl border border-cyan-300/30 bg-black/20 px-4 py-2 text-sm font-semibold text-cyan-100">
            Back to Dashboard
          </Link>
          <Link to="/profile" className="inline-block rounded-xl border border-white/20 bg-black/20 px-4 py-2 text-sm font-semibold text-slate-200">
            View Profile
          </Link>
        </div>
      </motion.div>

      <motion.div className="grid gap-4 md:grid-cols-2" variants={fadeInUp}>
        <motion.div className="glass rounded-2xl p-5" whileHover={{ y: -2 }} transition={{ duration: 0.22 }}>
          <h2 className="font-display text-sm uppercase tracking-wider text-cyan-200">Domain Strengths</h2>
          <ul className="mt-3 list-disc space-y-1 pl-5 text-slate-200">
            {toArray(report.domainAnalysis?.strengths).map((item) => <li key={item}>{item}</li>)}
          </ul>
        </motion.div>
        <motion.div className="glass rounded-2xl p-5" whileHover={{ y: -2 }} transition={{ duration: 0.22 }}>
          <h2 className="font-display text-sm uppercase tracking-wider text-cyan-200">Gap Areas</h2>
          <ul className="mt-3 list-disc space-y-1 pl-5 text-slate-200">
            {toArray(report.domainAnalysis?.gaps).map((item) => <li key={item}>{item}</li>)}
          </ul>
        </motion.div>
      </motion.div>
      </motion.section>
    </AnimatedPage>
  );
}

function ScoreCard({ label, score, trend }) {
  const safeScore = Number(score || 0).toFixed(1);
  return (
    <motion.div
      className="rounded-2xl border border-white/10 bg-black/25 p-4 text-center"
      whileHover={{ y: -2.5, scale: 1.01 }}
      transition={{ type: "spring", stiffness: 240, damping: 24 }}
    >
      <p className="text-xs uppercase tracking-widest text-slate-400">{label}</p>
      <p className="mt-1 text-3xl font-bold text-lime">{safeScore}<span className="text-sm text-slate-300">/10</span></p>
      {typeof trend === "number" && (
        <p className={`mt-1 text-xs ${trend >= 0 ? "text-lime" : "text-coral"}`}>
          {trend >= 0 ? "+" : ""}{trend} vs previous
        </p>
      )}
    </motion.div>
  );
}

function RadarChart({ metrics }) {
  if (!metrics.length) {
    return <p className="mt-4 text-sm text-slate-400">No radar data yet.</p>;
  }

  const size = 220;
  const cx = size / 2;
  const cy = size / 2;
  const radius = 72;
  const levels = [2, 4, 6, 8, 10];

  const angleFor = (index) => -Math.PI / 2 + (index * 2 * Math.PI) / metrics.length;

  const pointAt = (value, index, max = 10) => {
    const ratio = Math.max(0, Math.min(max, value)) / max;
    const angle = angleFor(index);
    const x = cx + Math.cos(angle) * radius * ratio;
    const y = cy + Math.sin(angle) * radius * ratio;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  };

  const polygonPoints = metrics.map((metric, index) => pointAt(metric.value, index)).join(" ");

  return (
    <div className="mt-3">
      <svg viewBox={`0 0 ${size} ${size}`} className="mx-auto h-56 w-full max-w-[270px]">
        {levels.map((level) => {
          const levelPoints = metrics.map((_, index) => pointAt(level, index)).join(" ");
          return (
            <polygon
              key={level}
              points={levelPoints}
              fill="none"
              stroke="rgba(255,255,255,0.14)"
              strokeWidth="1"
            />
          );
        })}

        {metrics.map((_, index) => {
          const angle = angleFor(index);
          const x = cx + Math.cos(angle) * radius;
          const y = cy + Math.sin(angle) * radius;
          return (
            <line
              key={`axis-${index}`}
              x1={cx}
              y1={cy}
              x2={x}
              y2={y}
              stroke="rgba(255,255,255,0.15)"
              strokeWidth="1"
            />
          );
        })}

        <motion.polygon
          points={polygonPoints}
          fill="rgba(32, 217, 255, 0.22)"
          stroke="rgba(32, 217, 255, 0.95)"
          strokeWidth="2"
          initial={{ opacity: 0, scale: 0.86 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          style={{ transformOrigin: "50% 50%" }}
        />

        {metrics.map((metric, index) => {
          const angle = angleFor(index);
          const dotX = cx + Math.cos(angle) * radius * (metric.value / 10);
          const dotY = cy + Math.sin(angle) * radius * (metric.value / 10);

          const labelX = cx + Math.cos(angle) * (radius + 20);
          const labelY = cy + Math.sin(angle) * (radius + 20);

          return (
            <g key={metric.label}>
              <circle cx={dotX} cy={dotY} r="3.2" fill={metric.color} />
              <text
                x={labelX}
                y={labelY}
                textAnchor="middle"
                dominantBaseline="middle"
                fill="rgba(226, 232, 240, 0.92)"
                fontSize="9"
                style={{ letterSpacing: "0.08em", textTransform: "uppercase" }}
              >
                {metric.label}
              </text>
            </g>
          );
        })}
      </svg>

      <div className="mt-2 grid grid-cols-2 gap-2 text-[11px] sm:grid-cols-3">
        {metrics.map((metric) => (
          <div key={`legend-${metric.label}`} className="rounded-md bg-black/20 px-2 py-1 text-slate-200">
            <span style={{ color: metric.color }}>{metric.label}:</span> {metric.value}/10
          </div>
        ))}
      </div>
    </div>
  );
}
