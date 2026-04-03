import { useEffect, useMemo, useRef, useState } from "react";
import { animate, motion } from "framer-motion";
import { Link } from "react-router-dom";
import AnimatedPage, { fadeInUp, staggerContainer } from "../components/AnimatedPage";
import { useAuth } from "../context/AuthContext";
import { getInterviewHistory } from "../services/interviewService";

const toDateKey = (value) => {
  const date = new Date(value);
  date.setHours(0, 0, 0, 0);
  return date.toISOString().slice(0, 10);
};

const getStreakDays = (sessions) => {
  if (!sessions.length) return 0;

  const availableDays = new Set(sessions.map((session) => toDateKey(session.createdAt)));
  const latest = new Date(sessions[0].createdAt);
  latest.setHours(0, 0, 0, 0);

  let streak = 0;
  const cursor = new Date(latest);

  while (availableDays.has(toDateKey(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }

  return streak;
};

const clampTen = (value) => Math.max(0, Math.min(10, Number(value) || 0));

const getRankLabel = (readiness) => {
  if (readiness >= 85) return "Elite Candidate";
  if (readiness >= 70) return "Strong Candidate";
  if (readiness >= 55) return "Rising Candidate";
  return "Building Momentum";
};

export default function Profile() {
  const { token, user } = useAuth();
  const [history, setHistory] = useState([]);

  useEffect(() => {
    const load = async () => {
      const data = await getInterviewHistory(token);
      setHistory(data);
    };
    load();
  }, [token]);

  const analytics = useMemo(() => {
    const total = history.length;
    const completed = history.filter((item) => item.status === "completed").length;
    const inProgress = Math.max(0, total - completed);
    const completionRate = total ? Math.round((completed / total) * 100) : 0;

    const avg = (field) =>
      total
        ? Number((history.reduce((sum, item) => sum + Number(item[field] || 0), 0) / total).toFixed(1))
        : 0;

    const overall = avg("overallScore");
    const communication = avg("communicationScore");
    const confidence = avg("confidenceScore");

    const grouped = history.reduce((acc, item) => {
      if (!acc[item.domain]) {
        acc[item.domain] = { domain: item.domain, total: 0, score: 0 };
      }
      acc[item.domain].total += 1;
      acc[item.domain].score += Number(item.overallScore || 0);
      return acc;
    }, {});

    const domainStats = Object.values(grouped)
      .map((entry) => ({
        domain: entry.domain,
        avgScore: Number((entry.score / entry.total).toFixed(1)),
        count: entry.total
      }))
      .sort((a, b) => b.avgScore - a.avgScore);

    const bestDomain = domainStats[0]?.domain || "-";
    const weakDomains = [...domainStats]
      .sort((a, b) => a.avgScore - b.avgScore)
      .slice(0, 3);

    const latest = Number(history[0]?.overallScore || 0);
    const previous = Number(history[1]?.overallScore ?? latest);
    const momentum = Number((latest - previous).toFixed(1));

    const readiness = Math.round((overall * 0.46 + communication * 0.29 + confidence * 0.25) * 10);
    const streakDays = getStreakDays(history);

    const radarMetrics = [
      { label: "Technical", value: clampTen((overall * 1.04).toFixed(1)), color: "#20d9ff" },
      { label: "Communication", value: clampTen(communication), color: "#7ef2ff" },
      { label: "Confidence", value: clampTen(confidence), color: "#b6ff7a" },
      { label: "Structure", value: clampTen((overall * 0.45 + communication * 0.55).toFixed(1)), color: "#ffb86b" },
      { label: "Consistency", value: clampTen((completionRate / 10).toFixed(1)), color: "#ff6c8a" }
    ];

    return {
      total,
      completed,
      inProgress,
      completionRate,
      overall,
      communication,
      confidence,
      domainStats,
      bestDomain,
      weakDomains,
      momentum,
      readiness,
      rankLabel: getRankLabel(readiness),
      streakDays,
      radarMetrics,
      recentSessions: history.slice(0, 8)
    };
  }, [history]);

  const initials = useMemo(() => {
    const parts = (user?.name || "AI Candidate")
      .split(" ")
      .map((part) => part.trim())
      .filter(Boolean)
      .slice(0, 2);
    return parts.map((part) => part[0]).join("").toUpperCase();
  }, [user?.name]);

  return (
    <AnimatedPage>
      <motion.section className="space-y-6" variants={staggerContainer} initial="hidden" animate="show">
      <motion.div className="relative overflow-hidden rounded-3xl border border-cyan-300/20 bg-gradient-to-br from-cyan-500/12 via-transparent to-coral/10 p-6" variants={fadeInUp}>
        <div className="pointer-events-none absolute -left-10 -top-14 h-40 w-40 rounded-full bg-cyan-400/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-16 right-0 h-48 w-48 rounded-full bg-coral/20 blur-3xl" />

        <div className="relative grid gap-5 lg:grid-cols-[1.15fr_0.85fr]">
          <div>
            <p className="font-display text-xs uppercase tracking-[0.25em] text-cyan-200">Personal Growth Hub</p>
            <div className="mt-4 flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-cyan-300/30 bg-black/25 text-lg font-bold text-cyan-100">
                {initials}
              </div>
              <div>
                <h1 className="font-display text-2xl text-cyan-100">{user?.name}</h1>
                <p className="text-sm text-slate-300">{user?.email}</p>
              </div>
            </div>

            <p className="mt-4 max-w-2xl text-slate-300">
              Monitor your interview growth trajectory, identify weak zones, and launch focused practice missions.
            </p>

            <div className="mt-5 flex flex-wrap gap-2 text-xs">
              <span className="rounded-full bg-cyan-400/15 px-3 py-1 text-cyan-100">Rank: {analytics.rankLabel}</span>
              <span className="rounded-full bg-lime/15 px-3 py-1 text-lime">Streak: {analytics.streakDays} day(s)</span>
              <span className="rounded-full bg-coral/15 px-3 py-1 text-coral">Best Domain: {analytics.bestDomain}</span>
            </div>

            <div className="mt-5 flex flex-wrap gap-3">
              <Link
                to="/setup"
                state={{ presetDomain: analytics.weakDomains[0]?.domain || "JavaScript" }}
                className="inline-flex items-center rounded-xl bg-gradient-to-r from-accent to-lime px-4 py-2 text-sm font-semibold text-black"
              >
                Start Targeted Session
              </Link>
              <Link
                to="/dashboard"
                className="inline-flex items-center rounded-xl border border-cyan-300/30 bg-black/25 px-4 py-2 text-sm font-semibold text-cyan-100"
              >
                Back to Dashboard
              </Link>
            </div>
          </div>

          <motion.div className="glass rounded-2xl border border-cyan-300/20 p-4" whileHover={{ y: -2 }} transition={{ duration: 0.2 }}>
            <p className="text-xs uppercase tracking-[0.2em] text-slate-300">Readiness</p>
            <div className="mt-3 flex items-center gap-4">
              <ReadinessRing score={analytics.readiness} />
              <div className="space-y-2 text-sm text-slate-200">
                <p>Momentum: <span className={`${analytics.momentum >= 0 ? "text-lime" : "text-coral"}`}>{analytics.momentum >= 0 ? "+" : ""}{analytics.momentum}</span></p>
                <p>Completion: <span className="text-cyan-100">{analytics.completionRate}%</span></p>
                <p>Overall: <span className="text-cyan-100">{analytics.overall}/10</span></p>
              </div>
            </div>
          </motion.div>
        </div>
      </motion.div>

      <motion.div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4" variants={fadeInUp}>
        <MetricCard title="Total Interviews" value={analytics.total} subtitle="All sessions" accent="text-cyan-100" />
        <MetricCard title="Completed" value={analytics.completed} subtitle={`${analytics.completionRate}% completion`} accent="text-lime" />
        <MetricCard title="In Progress" value={analytics.inProgress} subtitle="Active sessions" accent="text-coral" />
        <MetricCard title="Avg Confidence" value={analytics.confidence} decimals={1} suffix="/10" subtitle="Voice + camera" accent="text-cyan-100" />
      </motion.div>

      <motion.div className="grid gap-4 xl:grid-cols-[1.15fr_0.85fr]" variants={fadeInUp}>
        <motion.div className="glass rounded-2xl p-5" whileHover={{ y: -2 }} transition={{ duration: 0.2 }}>
          <div className="flex items-center justify-between">
            <p className="font-display text-xs uppercase tracking-[0.2em] text-cyan-200">Domain Strength Map</p>
            <span className="text-xs text-slate-400">Top performance areas</span>
          </div>

          <div className="mt-4 space-y-3">
            {analytics.domainStats.slice(0, 6).map((entry) => (
              <div key={entry.domain}>
                <div className="mb-1 flex items-center justify-between text-xs">
                  <span className="text-slate-200">{entry.domain}</span>
                  <span className="text-cyan-100">{entry.avgScore}/10 · {entry.count} session(s)</span>
                </div>
                <div className="h-2 rounded-full bg-white/10">
                  <motion.div
                    className="h-2 rounded-full bg-gradient-to-r from-accent to-lime"
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.max(6, Math.min(100, entry.avgScore * 10))}%` }}
                    transition={{ duration: 0.55 }}
                  />
                </div>
              </div>
            ))}

            {!analytics.domainStats.length && <p className="text-sm text-slate-400">No domain data yet. Complete interviews to unlock insights.</p>}
          </div>
        </motion.div>

        <motion.div className="glass rounded-2xl p-5" whileHover={{ y: -2 }} transition={{ duration: 0.2 }}>
          <p className="font-display text-xs uppercase tracking-[0.2em] text-cyan-200">Performance Radar</p>
          <ProfileRadar metrics={analytics.radarMetrics} />
        </motion.div>
      </motion.div>

      <motion.div className="grid gap-4 xl:grid-cols-[0.9fr_1.1fr]" variants={fadeInUp}>
        <motion.div className="glass rounded-2xl p-5" whileHover={{ y: -2 }} transition={{ duration: 0.2 }}>
          <p className="font-display text-xs uppercase tracking-[0.2em] text-cyan-200">Focus Plan</p>
          <ul className="mt-3 space-y-2 text-sm text-slate-200">
            <li>Weakest domain: <span className="text-coral">{analytics.weakDomains[0]?.domain || "-"}</span></li>
            <li>Improve structure by using definition → approach → example flow.</li>
            <li>Add trade-offs and edge cases in technical answers.</li>
            <li>Target mission: <span className="text-cyan-100">{analytics.weakDomains[0]?.domain || "JavaScript"}</span> ({analytics.weakDomains[0]?.avgScore || 0}/10)</li>
          </ul>
        </motion.div>

        <motion.div className="glass rounded-2xl p-5" whileHover={{ y: -2 }} transition={{ duration: 0.2 }}>
          <p className="font-display text-xs uppercase tracking-[0.2em] text-cyan-200">Recent Activity</p>
          <div className="mt-4 space-y-3">
            {analytics.recentSessions.map((item) => (
              <Link
                key={item._id}
                to={`/report/${item._id}`}
                className="group flex items-start gap-3 rounded-xl border border-white/10 bg-black/20 p-3 transition hover:border-cyan-300/45"
              >
                <span className={`mt-1 h-2.5 w-2.5 rounded-full ${item.status === "completed" ? "bg-lime" : "bg-cyan-300"}`} />
                <div className="flex-1">
                  <p className="text-sm font-semibold text-slate-100 group-hover:text-cyan-100">{item.domain} · {item.difficulty}</p>
                  <p className="text-xs text-slate-400">{new Date(item.createdAt).toLocaleString()}</p>
                </div>
                <p className="text-sm text-slate-200">{item.overallScore ?? 0}/10</p>
              </Link>
            ))}

            {!analytics.recentSessions.length && <p className="text-sm text-slate-400">No activity yet. Start your first interview to build profile intelligence.</p>}
          </div>
        </motion.div>
      </motion.div>
      </motion.section>
    </AnimatedPage>
  );
}

function MetricCard({ title, value, subtitle, accent, decimals = 0, suffix = "" }) {
  return (
    <motion.div
      className="glass rounded-2xl p-5"
      whileHover={{ y: -3, scale: 1.01 }}
      transition={{ type: "spring", stiffness: 250, damping: 24 }}
    >
      <p className="text-xs uppercase tracking-widest text-slate-400">{title}</p>
      <p className={`mt-1 text-3xl font-bold ${accent}`}>
        <CountUpValue value={value} decimals={decimals} suffix={suffix} />
      </p>
      <p className="mt-1 text-xs text-slate-400">{subtitle}</p>
    </motion.div>
  );
}

function ReadinessRing({ score }) {
  const safeScore = Math.max(0, Math.min(100, Number(score) || 0));
  const [displayScore, setDisplayScore] = useState(0);
  const previousScoreRef = useRef(0);

  const radius = 39;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (safeScore / 100) * circumference;

  useEffect(() => {
    const controls = animate(previousScoreRef.current, safeScore, {
      duration: 0.85,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (value) => setDisplayScore(value)
    });

    previousScoreRef.current = safeScore;
    return () => controls.stop();
  }, [safeScore]);

  return (
    <div className="relative h-24 w-24 shrink-0">
      <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
        <circle cx="50" cy="50" r={radius} stroke="rgba(255,255,255,0.12)" strokeWidth="8" fill="none" />
        <motion.circle
          cx="50"
          cy="50"
          r={radius}
          stroke="url(#profileReadinessGradient)"
          strokeWidth="8"
          strokeLinecap="round"
          fill="none"
          strokeDasharray={circumference}
          animate={{ strokeDashoffset: dashOffset }}
          transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
        />
        <defs>
          <linearGradient id="profileReadinessGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#20d9ff" />
            <stop offset="100%" stopColor="#b6ff7a" />
          </linearGradient>
        </defs>
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <p className="text-xl font-bold text-cyan-100">{Math.round(displayScore)}</p>
        <p className="text-[10px] uppercase tracking-[0.18em] text-slate-400">Ready</p>
      </div>
    </div>
  );
}

function CountUpValue({ value, decimals = 0, suffix = "" }) {
  const numericValue = Number(value) || 0;
  const [displayValue, setDisplayValue] = useState(0);
  const previousValueRef = useRef(0);

  useEffect(() => {
    const controls = animate(previousValueRef.current, numericValue, {
      duration: 0.82,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => setDisplayValue(latest)
    });

    previousValueRef.current = numericValue;
    return () => controls.stop();
  }, [numericValue]);

  return `${displayValue.toFixed(decimals)}${suffix}`;
}

function ProfileRadar({ metrics }) {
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
