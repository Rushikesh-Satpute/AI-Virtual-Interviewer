import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { animate, motion } from "framer-motion";
import { Link, useLocation, useNavigate } from "react-router-dom";
import AnimatedPage, { fadeInUp, staggerContainer } from "../components/AnimatedPage";
import { useAuth } from "../context/AuthContext";
import { useInterview } from "../context/InterviewContext";
import { getInterviewHistory, launchInterviewSession } from "../services/interviewService";

const QUICK_MISSIONS = [
  "JavaScript",
  "Python",
  "Data Structures & Algorithms",
  "Frontend Development",
  "Backend Development",
  "HR / Behavioral"
];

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

const getScheduleCountdownLabel = (scheduledFor) => {
  if (!scheduledFor) return "Ready";
  const diffMs = new Date(scheduledFor).getTime() - Date.now();
  if (diffMs <= 0) return "Ready to start";

  const totalMinutes = Math.ceil(diffMs / 60000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours > 0) return `Starts in ${hours}h ${minutes}m`;
  return `Starts in ${minutes}m`;
};

export default function Dashboard() {
  const { token, user } = useAuth();
  const { setActiveQuestion, setActiveSetup } = useInterview();
  const navigate = useNavigate();
  const location = useLocation();
  const [history, setHistory] = useState([]);
  const [launchingId, setLaunchingId] = useState("");
  const [actionError, setActionError] = useState("");

  const loadHistory = useCallback(async () => {
    const data = await getInterviewHistory(token);
    setHistory(data);
  }, [token]);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  const handleLaunch = useCallback(async (session) => {
    setActionError("");
    setLaunchingId(session._id);
    try {
      const data = await launchInterviewSession(token, session._id);
      setActiveSetup({
        domain: session.domain,
        difficulty: session.difficulty,
        experience: session.experience,
        timeWindowMinutes: data.timeWindowMinutes || session.timeWindowMinutes || 20,
        scheduledFor: session.scheduledFor || ""
      });
      setActiveQuestion(data.firstQuestion || "");
      navigate(`/interview/${session._id}`);
    } catch (err) {
      setActionError(err.response?.data?.message || "Unable to launch interview right now");
      await loadHistory();
    } finally {
      setLaunchingId("");
    }
  }, [loadHistory, navigate, setActiveQuestion, setActiveSetup, token]);

  const averages = useMemo(() => {
    if (!history.length) return { overall: 0, communication: 0, confidence: 0 };
    const calc = (field) => Math.round((history.reduce((sum, item) => sum + (item[field] || 0), 0) / history.length) * 10) / 10;
    return {
      overall: calc("overallScore"),
      communication: calc("communicationScore"),
      confidence: calc("confidenceScore")
    };
  }, [history]);

  const analytics = useMemo(() => {
    const total = history.length;
    const completed = history.filter((item) => item.status === "completed").length;
    const completionRate = total ? Math.round((completed / total) * 100) : 0;

    const latestScore = Number(history[0]?.overallScore || 0);
    const previousScore = Number(history[1]?.overallScore || latestScore);
    const deltaScore = Number((latestScore - previousScore).toFixed(1));

    const readiness = Math.round(
      (averages.overall * 0.45 + averages.communication * 0.3 + averages.confidence * 0.25) * 10
    );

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

    const trend = history
      .slice(0, 7)
      .reverse()
      .map((item, index) => ({
        key: item._id || `${item.createdAt}-${index}`,
        score: Number(item.overallScore || 0),
        domain: item.domain
      }));

    return {
      total,
      completed,
      completionRate,
      deltaScore,
      readiness,
      streakDays: getStreakDays(history),
      bestDomain: domainStats[0]?.domain || "-",
      focusDomain: domainStats[domainStats.length - 1]?.domain || "-",
      trend,
      domainStats
    };
  }, [averages.communication, averages.confidence, averages.overall, history]);

  const radarMetrics = useMemo(() => {
    const technical = clampTen((averages.overall * 1.05).toFixed(1));
    const communication = clampTen(averages.communication);
    const confidence = clampTen(averages.confidence);
    const structure = clampTen((averages.overall * 0.45 + averages.communication * 0.55).toFixed(1));
    const consistency = clampTen((analytics.completionRate / 10).toFixed(1));

    return [
      { label: "Technical", value: technical, color: "#20d9ff" },
      { label: "Communication", value: communication, color: "#7ef2ff" },
      { label: "Confidence", value: confidence, color: "#b6ff7a" },
      { label: "Structure", value: structure, color: "#ffb86b" },
      { label: "Consistency", value: consistency, color: "#ff6c8a" }
    ];
  }, [analytics.completionRate, averages.communication, averages.confidence, averages.overall]);

  return (
    <AnimatedPage>
      <motion.div className="space-y-6" variants={staggerContainer} initial="hidden" animate="show">
      {location.state?.scheduledMessage && (
        <motion.div
          className="rounded-2xl border border-lime/30 bg-lime/10 px-4 py-3 text-sm text-lime"
          variants={fadeInUp}
        >
          {location.state.scheduledMessage}
        </motion.div>
      )}

      {actionError && (
        <motion.div
          className="rounded-2xl border border-coral/30 bg-coral/10 px-4 py-3 text-sm text-coral"
          variants={fadeInUp}
        >
          {actionError}
        </motion.div>
      )}

      <motion.section className="relative overflow-hidden rounded-3xl border border-cyan-300/20 bg-gradient-to-br from-cyan-500/12 via-transparent to-coral/10 p-6" variants={fadeInUp}>
        <div className="pointer-events-none absolute -left-16 -top-16 h-44 w-44 rounded-full bg-cyan-400/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-16 -right-10 h-56 w-56 rounded-full bg-coral/20 blur-3xl" />

        <div className="relative grid gap-6 lg:grid-cols-[1.4fr_0.9fr]">
          <div>
            <p className="font-display text-xs uppercase tracking-[0.25em] text-cyan-200">Command Center</p>
            <h1 className="mt-3 font-display text-3xl leading-tight text-cyan-50 sm:text-4xl">
              Welcome back, {user?.name}
            </h1>
            <p className="mt-3 max-w-2xl text-slate-300">
              Your AI interview cockpit is live. Track readiness, watch momentum, and launch targeted practice sessions in one click.
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}>
                <Link
                  to="/setup"
                  className="inline-flex items-center rounded-xl bg-gradient-to-r from-accent to-lime px-5 py-2.5 text-sm font-semibold text-black"
                >
                  Start New Interview
                </Link>
              </motion.div>
              <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}>
                <Link
                  to="/profile"
                  className="inline-flex items-center rounded-xl border border-cyan-300/30 bg-black/25 px-5 py-2.5 text-sm font-semibold text-cyan-100"
                >
                  View Profile Insights
                </Link>
              </motion.div>
            </div>

            <div className="mt-6 flex flex-wrap gap-2">
              {QUICK_MISSIONS.map((domain) => (
                <Link
                  key={domain}
                  to="/setup"
                  state={{ presetDomain: domain }}
                  className="rounded-full border border-white/15 bg-black/30 px-3 py-1 text-xs text-slate-200 transition hover:border-cyan-300/40 hover:text-cyan-100"
                >
                  {domain}
                </Link>
              ))}
            </div>
          </div>

          <motion.div
            className="glass rounded-2xl border border-cyan-300/20 p-4"
            whileHover={{ y: -2, scale: 1.01 }}
            transition={{ type: "spring", stiffness: 240, damping: 26 }}
          >
            <p className="text-xs uppercase tracking-[0.2em] text-slate-300">Interview Readiness</p>
            <div className="mt-3 flex items-center gap-4">
              <ReadinessDial score={analytics.readiness} />
              <div className="space-y-2 text-sm">
                <p className="text-slate-200">Best Domain: <span className="text-cyan-100">{analytics.bestDomain}</span></p>
                <p className="text-slate-200">Focus Domain: <span className="text-coral">{analytics.focusDomain}</span></p>
                <p className="text-slate-200">Streak: <span className="text-lime">{analytics.streakDays} day(s)</span></p>
                <p className="text-slate-200">Completion Rate: <span className="text-cyan-100">{analytics.completionRate}%</span></p>
              </div>
            </div>

            <div className="mt-4 border-t border-white/10 pt-4">
              <p className="text-xs uppercase tracking-[0.18em] text-slate-300">Performance Radar</p>
              <RadarChart metrics={radarMetrics} />
            </div>
          </motion.div>
        </div>
      </motion.section>

      <motion.section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4" variants={fadeInUp}>
        <KpiCard title="Total Interviews" value={analytics.total} subtitle="All sessions" accent="text-cyan-100" />
        <KpiCard title="Completed" value={analytics.completed} subtitle={`${analytics.completionRate}% completion`} accent="text-lime" />
        <KpiCard
          title="Avg Overall"
          value={averages.overall}
          decimals={1}
          suffix="/10"
          subtitle={`Latest trend ${analytics.deltaScore >= 0 ? "+" : ""}${analytics.deltaScore}`}
          accent="text-cyan-100"
        />
        <KpiCard
          title="Confidence"
          value={averages.confidence}
          decimals={1}
          suffix="/10"
          subtitle="Camera + speaking blend"
          accent="text-coral"
        />
      </motion.section>

      <motion.section className="grid gap-4 xl:grid-cols-[1.2fr_0.8fr]" variants={fadeInUp}>
        <motion.div className="glass rounded-2xl p-5" whileHover={{ y: -2 }} transition={{ duration: 0.2 }}>
          <p className="font-display text-xs uppercase tracking-[0.2em] text-cyan-200">Momentum Trend</p>
          <p className="mt-2 text-sm text-slate-300">Last 7 interview scores</p>
          <TrendBars trend={analytics.trend} />
        </motion.div>

        <motion.div className="glass rounded-2xl p-5" whileHover={{ y: -2 }} transition={{ duration: 0.2 }}>
          <p className="font-display text-xs uppercase tracking-[0.2em] text-cyan-200">AI Focus Brief</p>
          <ul className="mt-3 space-y-2 text-sm text-slate-200">
            <li>Focus this week: <span className="text-coral">{analytics.focusDomain}</span></li>
            <li>Strongest area: <span className="text-cyan-100">{analytics.bestDomain}</span></li>
            <li>Communication avg: <span className="text-lime">{averages.communication}/10</span></li>
            <li>Next move: add one example + one trade-off in every answer.</li>
          </ul>
        </motion.div>
      </motion.section>

      <motion.section className="glass rounded-3xl p-6" variants={fadeInUp}>
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg text-cyan-100">Recent Sessions</h2>
          <p className="text-xs uppercase tracking-[0.15em] text-slate-400">Reports and scheduled launches</p>
        </div>

        <div className="mt-4 space-y-3">
          {history.map((item, index) => (
            <motion.div
              key={item._id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 + index * 0.03, duration: 0.28 }}
            >
              {item.status === "completed" ? (
                <Link
                  to={`/report/${item._id}`}
                  className="flex flex-wrap items-center justify-between rounded-xl border border-white/10 bg-black/25 p-4 transition hover:border-cyan-300/50"
                >
                  <div>
                    <p className="font-semibold text-slate-100">{item.domain} · {item.difficulty}</p>
                    <p className="text-xs text-slate-400">{item.experience} · {new Date(item.createdAt).toLocaleString()}</p>
                  </div>
                  <div className="flex items-center gap-4 text-right text-sm text-slate-200">
                    <p>Score: {item.overallScore ?? 0}/10</p>
                    <span className="rounded-full bg-lime/20 px-2 py-1 text-xs text-lime">completed</span>
                  </div>
                </Link>
              ) : (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-black/25 p-4">
                  <div>
                    <p className="font-semibold text-slate-100">{item.domain} · {item.difficulty}</p>
                    <p className="text-xs text-slate-400">{item.experience} · Created {new Date(item.createdAt).toLocaleString()}</p>
                    {item.scheduledFor && (
                      <p className="mt-1 text-xs text-cyan-100">Scheduled for {new Date(item.scheduledFor).toLocaleString()}</p>
                    )}
                    <p className="mt-1 text-xs text-slate-400">Time window: {item.timeWindowMinutes || 20} min</p>
                  </div>

                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded-full px-2 py-1 text-xs ${
                        item.status === "scheduled"
                          ? "bg-amber-300/15 text-amber-300"
                          : "bg-cyan-400/15 text-cyan-100"
                      }`}
                    >
                      {item.status}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleLaunch(item)}
                      disabled={
                        launchingId === item._id ||
                        (item.status === "scheduled" && item.scheduledFor && new Date(item.scheduledFor).getTime() > Date.now())
                      }
                      className="rounded-lg bg-gradient-to-r from-accent to-coral px-3 py-1.5 text-xs font-semibold text-black disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {launchingId === item._id
                        ? "Opening..."
                        : item.status === "scheduled" && item.scheduledFor && new Date(item.scheduledFor).getTime() > Date.now()
                          ? getScheduleCountdownLabel(item.scheduledFor)
                          : item.status === "active"
                            ? "Resume"
                            : "Start Interview"}
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          ))}
          {!history.length && <p className="text-sm text-slate-400">No interviews yet. Start your first mission.</p>}
        </div>
      </motion.section>
      </motion.div>
    </AnimatedPage>
  );
}

function KpiCard({ title, value, subtitle, accent, decimals = 0, suffix = "" }) {
  return (
    <motion.div
      className="glass rounded-2xl p-4"
      whileHover={{ y: -3, scale: 1.01 }}
      transition={{ type: "spring", stiffness: 260, damping: 24 }}
    >
      <p className="text-xs uppercase tracking-widest text-slate-400">{title}</p>
      <p className={`mt-2 text-3xl font-bold ${accent}`}>
        <CountUpValue value={value} decimals={decimals} suffix={suffix} />
      </p>
      <p className="mt-1 text-xs text-slate-400">{subtitle}</p>
    </motion.div>
  );
}

function ReadinessDial({ score }) {
  const safeScore = Math.max(0, Math.min(100, Number(score) || 0));
  const [displayScore, setDisplayScore] = useState(0);
  const previousScoreRef = useRef(0);
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (safeScore / 100) * circumference;

  useEffect(() => {
    const controls = animate(previousScoreRef.current, safeScore, {
      duration: 0.8,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (value) => {
        setDisplayScore(value);
      }
    });

    previousScoreRef.current = safeScore;

    return () => controls.stop();
  }, [safeScore]);

  return (
    <div className="relative h-28 w-28 shrink-0">
      <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
        <circle cx="50" cy="50" r={radius} stroke="rgba(255,255,255,0.12)" strokeWidth="8" fill="none" />
        <motion.circle
          cx="50"
          cy="50"
          r={radius}
          stroke="url(#readinessGradient)"
          strokeWidth="8"
          strokeLinecap="round"
          fill="none"
          strokeDasharray={circumference}
          animate={{ strokeDashoffset: dashOffset }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        />
        <defs>
          <linearGradient id="readinessGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#20d9ff" />
            <stop offset="100%" stopColor="#b6ff7a" />
          </linearGradient>
        </defs>
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <p className="text-2xl font-bold text-cyan-100">{Math.round(displayScore)}</p>
        <p className="text-[10px] uppercase tracking-[0.2em] text-slate-400">Ready</p>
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
      duration: 0.85,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => setDisplayValue(latest)
    });

    previousValueRef.current = numericValue;

    return () => controls.stop();
  }, [numericValue]);

  return `${displayValue.toFixed(decimals)}${suffix}`;
}

function TrendBars({ trend }) {
  if (!trend.length) {
    return <p className="mt-4 text-sm text-slate-400">No trend data yet.</p>;
  }

  return (
    <div className="mt-5 grid grid-cols-7 items-end gap-2">
      {trend.map((point) => {
        const height = Math.max(12, Math.round((point.score / 10) * 110));
        return (
          <div key={point.key} className="flex flex-col items-center gap-2">
            <motion.div
              className="w-full rounded-t-md bg-gradient-to-t from-coral/70 to-accent/85"
              initial={{ height: 0, opacity: 0.5 }}
              animate={{ height, opacity: 1 }}
              transition={{ duration: 0.45 }}
            />
            <span className="text-[10px] text-slate-400">{point.score}</span>
          </div>
        );
      })}
    </div>
  );
}

function RadarChart({ metrics }) {
  const size = 220;
  const cx = size / 2;
  const cy = size / 2;
  const radius = 74;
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
          fill="rgba(32, 217, 255, 0.20)"
          stroke="rgba(32, 217, 255, 0.95)"
          strokeWidth="2"
          initial={{ opacity: 0, scale: 0.85 }}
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
