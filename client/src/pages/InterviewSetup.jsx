import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { useLocation, useNavigate } from "react-router-dom";
import AnimatedPage, { fadeInUp, staggerContainer } from "../components/AnimatedPage";
import { useAuth } from "../context/AuthContext";
import { useInterview } from "../context/InterviewContext";
import { startInterviewSession } from "../services/interviewService";

const options = {
  domain: [
    "JavaScript",
    "Python",
    "Java",
    "C++",
    "Data Structures & Algorithms",
    "Object-Oriented Programming",
    "Frontend Development",
    "Backend Development",
    "Full Stack Development",
    "Database (SQL / NoSQL)",
    "Machine Learning",
    "Artificial Intelligence",
    "DevOps",
    "HR / Behavioral"
  ],
  difficulty: ["Easy", "Medium", "Hard"],
  experience: ["Fresher", "1-2 yrs", "3+ yrs"]
};

const DOMAIN_BRIEF = {
  JavaScript: "Asynchronous flow, runtime internals, and practical architecture decisions.",
  Python: "Code quality, readability, problem solving, and scalable Python design.",
  Java: "OOP depth, concurrency fundamentals, JVM behavior, and robust service design.",
  "C++": "Memory management, performance trade-offs, and modern C++ best practices.",
  "Data Structures & Algorithms": "Problem solving, complexity analysis, and optimization mindset.",
  "Object-Oriented Programming": "Design principles, extensibility, and maintainable abstractions.",
  "Frontend Development": "UI architecture, rendering performance, accessibility, and UX decisions.",
  "Backend Development": "API design, scalability, reliability, and production-grade engineering.",
  "Full Stack Development": "Cross-layer reasoning across frontend, backend, and data architecture.",
  "Database (SQL / NoSQL)": "Schema design, query performance, consistency, and data modeling.",
  "Machine Learning": "Model understanding, evaluation quality, and practical ML system thinking.",
  "Artificial Intelligence": "Applied AI reasoning, safety, prompt strategy, and deployment trade-offs.",
  DevOps: "CI/CD, monitoring, release quality, and reliability engineering habits.",
  "HR / Behavioral": "Structured communication, ownership, impact, and team collaboration.",
  DSA: "Problem solving, complexity analysis, and optimization mindset.",
  "Web Dev": "Architecture, performance, and secure end-to-end web development.",
  "Core CS": "Computer science foundations, trade-offs, and system-level understanding.",
  HR: "Structured communication, ownership, impact, and team collaboration."
};

const difficultyStyle = {
  Easy: "border-lime/40 bg-lime/10 text-lime",
  Medium: "border-cyan-300/35 bg-cyan-400/10 text-cyan-100",
  Hard: "border-coral/40 bg-coral/10 text-coral"
};

export default function InterviewSetup() {
  const [form, setForm] = useState({
    domain: "JavaScript",
    difficulty: "Medium",
    experience: "Fresher",
    timeWindowMinutes: 20,
    scheduledFor: ""
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const { token } = useAuth();
  const { setActiveSetup, setActiveQuestion } = useInterview();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const presetDomain = location.state?.presetDomain;
    if (presetDomain && options.domain.includes(presetDomain)) {
      setForm((prev) => ({ ...prev, domain: presetDomain }));
    }
  }, [location.state]);

  const preview = useMemo(() => {
    const baseDuration = form.difficulty === "Hard" ? 22 : form.difficulty === "Medium" ? 16 : 12;
    const extra = form.experience === "3+ yrs" ? 4 : form.experience === "1-2 yrs" ? 2 : 0;
    const estimatedMinutes = baseDuration + extra;
    const scheduleDate = form.scheduledFor ? new Date(form.scheduledFor) : null;
    const hasValidSchedule = Boolean(scheduleDate && !Number.isNaN(scheduleDate.getTime()));
    const isScheduled = Boolean(hasValidSchedule && scheduleDate.getTime() > Date.now() + 15000);

    return {
      estimatedMinutes,
      selectedWindowMinutes: Math.max(5, Math.min(120, Number(form.timeWindowMinutes) || 20)),
      isScheduled,
      scheduleLabel: isScheduled ? scheduleDate.toLocaleString() : "Start immediately",
      domainBrief: DOMAIN_BRIEF[form.domain] || "Adaptive interview flow based on your selected track.",
      tone:
        form.difficulty === "Hard"
          ? "Deep technical probing with scenario-heavy follow-ups."
          : form.difficulty === "Medium"
            ? "Balanced conceptual and practical questioning."
            : "Confidence-building fundamentals with guided progression.",
      coaching:
        form.experience === "Fresher"
          ? "AI coaching emphasizes structure, clarity, and confidence building."
          : form.experience === "1-2 yrs"
            ? "AI coaching emphasizes decision quality and practical examples."
            : "AI coaching emphasizes leadership, trade-offs, and production judgment."
    };
  }, [form.difficulty, form.domain, form.experience, form.scheduledFor, form.timeWindowMinutes]);

  const handleStart = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      const scheduleDate = form.scheduledFor ? new Date(form.scheduledFor) : null;
      if (form.scheduledFor && (!scheduleDate || Number.isNaN(scheduleDate.getTime()))) {
        setError("Please select a valid schedule time");
        setLoading(false);
        return;
      }

      const payload = {
        domain: form.domain,
        difficulty: form.difficulty,
        experience: form.experience,
        timeWindowMinutes: Math.max(5, Math.min(120, Number(form.timeWindowMinutes) || 20)),
        scheduledFor: form.scheduledFor ? scheduleDate.toISOString() : undefined
      };

      const data = await startInterviewSession(token, payload);
      setActiveSetup(payload);

      if (data.status === "scheduled") {
        setActiveQuestion("");
        navigate("/dashboard", {
          state: {
            scheduledMessage: `Interview scheduled for ${new Date(data.scheduledFor).toLocaleString()}`
          }
        });
        return;
      }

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
      <motion.section className="mx-auto max-w-6xl space-y-5" variants={staggerContainer} initial="hidden" animate="show">
      <motion.div className="relative overflow-hidden rounded-3xl border border-cyan-300/20 bg-gradient-to-br from-cyan-500/12 via-transparent to-coral/10 p-6" variants={fadeInUp}>
        <div className="pointer-events-none absolute -left-14 -top-14 h-44 w-44 rounded-full bg-cyan-400/18 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-16 right-0 h-52 w-52 rounded-full bg-coral/18 blur-3xl" />

        <div className="relative">
          <p className="font-display text-xs uppercase tracking-[0.25em] text-cyan-200">Mission Configurator</p>
          <h1 className="mt-3 font-display text-3xl text-cyan-50 sm:text-4xl">Build Your Interview Blueprint</h1>
          <p className="mt-2 max-w-3xl text-slate-300">
            Configure domain, difficulty, and experience to launch a personalized AI interview session with dynamic follow-ups and live coaching.
          </p>
        </div>
      </motion.div>

      <motion.form className="grid gap-4 xl:grid-cols-[1.2fr_0.8fr]" onSubmit={handleStart} variants={fadeInUp}>
        <div className="glass rounded-3xl p-5">
          <p className="font-display text-xs uppercase tracking-[0.2em] text-cyan-200">Choose Domain</p>
          <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {options.domain.map((domain) => {
              const active = form.domain === domain;
              return (
                <button
                  key={domain}
                  type="button"
                  onClick={() => setForm((prev) => ({ ...prev, domain }))}
                  className={`rounded-xl border px-3 py-2 text-left text-sm transition ${
                    active
                      ? "border-cyan-300/50 bg-cyan-400/15 text-cyan-100"
                      : "border-white/10 bg-black/20 text-slate-300 hover:border-cyan-300/35 hover:text-cyan-100"
                  }`}
                >
                  {domain}
                </button>
              );
            })}
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <div>
              <p className="font-display text-xs uppercase tracking-[0.2em] text-cyan-200">Difficulty</p>
              <div className="mt-3 flex gap-2">
                {options.difficulty.map((difficulty) => {
                  const active = form.difficulty === difficulty;
                  return (
                    <button
                      key={difficulty}
                      type="button"
                      onClick={() => setForm((prev) => ({ ...prev, difficulty }))}
                      className={`rounded-lg border px-4 py-2 text-sm font-semibold transition ${
                        active
                          ? difficultyStyle[difficulty]
                          : "border-white/10 bg-black/20 text-slate-300 hover:border-cyan-300/35"
                      }`}
                    >
                      {difficulty}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <p className="font-display text-xs uppercase tracking-[0.2em] text-cyan-200">Experience</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {options.experience.map((experience) => {
                  const active = form.experience === experience;
                  return (
                    <button
                      key={experience}
                      type="button"
                      onClick={() => setForm((prev) => ({ ...prev, experience }))}
                      className={`rounded-lg border px-4 py-2 text-sm font-semibold transition ${
                        active
                          ? "border-cyan-300/45 bg-cyan-400/15 text-cyan-100"
                          : "border-white/10 bg-black/20 text-slate-300 hover:border-cyan-300/35"
                      }`}
                    >
                      {experience}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <div>
              <label className="font-display text-xs uppercase tracking-[0.2em] text-cyan-200" htmlFor="timeWindowMinutes">
                Time Window (minutes)
              </label>
              <input
                id="timeWindowMinutes"
                type="number"
                min="5"
                max="120"
                value={form.timeWindowMinutes}
                onChange={(event) =>
                  setForm((prev) => ({
                    ...prev,
                    timeWindowMinutes: event.target.value
                  }))
                }
                className="mt-3 w-full rounded-xl border border-white/15 bg-black/30 px-3 py-2 text-sm text-slate-100 outline-none transition focus:border-cyan-300/50"
              />
            </div>

            <div>
              <label className="font-display text-xs uppercase tracking-[0.2em] text-cyan-200" htmlFor="scheduledFor">
                Schedule Start (optional)
              </label>
              <input
                id="scheduledFor"
                type="datetime-local"
                value={form.scheduledFor}
                onChange={(event) =>
                  setForm((prev) => ({
                    ...prev,
                    scheduledFor: event.target.value
                  }))
                }
                className="mt-3 w-full rounded-xl border border-white/15 bg-black/30 px-3 py-2 text-sm text-slate-100 outline-none transition focus:border-cyan-300/50"
              />
            </div>
          </div>

          <p className="mt-3 text-xs text-slate-400">
            Leave schedule empty to start now. If you choose a future time, the interview is saved and can be launched from your dashboard.
          </p>
        </div>

        <div className="glass rounded-3xl p-5">
          <p className="font-display text-xs uppercase tracking-[0.2em] text-cyan-200">Mission Preview</p>

          <div className="mt-4 rounded-2xl border border-cyan-300/25 bg-black/25 p-4 text-sm">
            <p className="text-xs uppercase tracking-[0.16em] text-slate-400">Selected Track</p>
            <p className="mt-1 font-semibold text-cyan-100">{form.domain}</p>
            <p className="mt-2 text-slate-300">{preview.domainBrief}</p>

            <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
              <div className="rounded-lg bg-black/30 p-2">
                <p className="text-slate-400">Difficulty</p>
                <p className="text-slate-100">{form.difficulty}</p>
              </div>
              <div className="rounded-lg bg-black/30 p-2">
                <p className="text-slate-400">Experience</p>
                <p className="text-slate-100">{form.experience}</p>
              </div>
              <div className="rounded-lg bg-black/30 p-2">
                <p className="text-slate-400">Recommended</p>
                <p className="text-lime font-semibold">~ {preview.estimatedMinutes} min</p>
              </div>
              <div className="rounded-lg bg-black/30 p-2">
                <p className="text-slate-400">Your Time Window</p>
                <p className="text-cyan-100 font-semibold">{preview.selectedWindowMinutes} min</p>
              </div>
              <div className="rounded-lg bg-black/30 p-2 col-span-2">
                <p className="text-slate-400">Start Mode</p>
                <p className="text-slate-100">{preview.scheduleLabel}</p>
              </div>
            </div>
          </div>

          <div className="mt-4 space-y-2 text-sm text-slate-200">
            <p>Interview style: <span className="text-cyan-100">{preview.tone}</span></p>
            <p>Coaching focus: <span className="text-cyan-100">{preview.coaching}</span></p>
          </div>

          {error && <p className="mt-4 text-sm text-coral">{error}</p>}

          <motion.button
            type="submit"
            disabled={loading}
            className="mt-4 w-full rounded-xl bg-gradient-to-r from-accent to-coral px-4 py-3 font-semibold text-black"
            whileHover={{ y: -2, scale: 1.01 }}
            whileTap={{ scale: 0.99 }}
            transition={{ type: "spring", stiffness: 260, damping: 22 }}
          >
            {loading ? "Initializing Mission..." : preview.isScheduled ? "Schedule Interview" : "Launch Interview"}
          </motion.button>
        </div>
      </motion.form>
      </motion.section>
    </AnimatedPage>
  );
}
