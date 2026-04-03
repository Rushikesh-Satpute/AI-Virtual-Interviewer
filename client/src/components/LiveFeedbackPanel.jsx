export default function LiveFeedbackPanel({ insights }) {
  const dimensions = insights?.dimensions || {};

  const metrics = [
    { key: "technicalAccuracy", label: "Technical", value: dimensions.technicalAccuracy ?? 0 },
    { key: "conceptCoverage", label: "Coverage", value: dimensions.conceptCoverage ?? 0 },
    { key: "answerStructure", label: "Structure", value: dimensions.answerStructure ?? 0 },
    { key: "communicationClarity", label: "Clarity", value: dimensions.communicationClarity ?? 0 }
  ];

  return (
    <aside className="glass scrollbar-slim h-full overflow-y-auto rounded-2xl border border-cyan-400/20 p-4">
      <div className="flex items-center justify-between gap-2">
        <p className="font-display text-xs uppercase tracking-[0.3em] text-cyan-200">Live Coach</p>
        <span className={`rounded-full px-2 py-0.5 text-[10px] ${insights?.analysisStage === "deep" ? "bg-lime/20 text-lime" : "bg-cyan-400/15 text-cyan-200"}`}>
          {insights?.analysisStage === "deep" ? "Deep" : "Fast"}
        </span>
      </div>
      <div className="mt-4 rounded-xl bg-black/25 p-3">
        <p className="text-xs text-slate-400">Live Score</p>
        <p className="text-3xl font-bold text-lime">{insights?.liveScore ?? 0}<span className="text-sm text-slate-300">/10</span></p>
      </div>

      <div className="mt-4 space-y-2">
        {metrics.map((metric) => (
          <div key={metric.key}>
            <div className="mb-1 flex items-center justify-between text-xs">
              <span className="text-slate-300">{metric.label}</span>
              <span className="text-cyan-100">{metric.value}/10</span>
            </div>
            <div className="h-1.5 rounded-full bg-white/10">
              <div
                className="h-1.5 rounded-full bg-gradient-to-r from-accent to-lime transition-all duration-300"
                style={{ width: `${Math.max(0, Math.min(100, metric.value * 10))}%` }}
              />
            </div>
          </div>
        ))}
      </div>

      <div className="mt-4 rounded-xl border border-cyan-300/20 bg-cyan-400/5 p-3 text-sm">
        <p className="text-xs uppercase tracking-wider text-cyan-200">Next Best Move</p>
        <p className="mt-1 text-slate-100">{insights?.coachingMove || "Keep speaking with clear structure and example."}</p>
      </div>

      <div className="mt-4 space-y-3 text-sm">
        <div>
          <p className="mb-1 text-slate-300">Detected Keywords</p>
          <p className="text-cyan-100">{(insights?.detectedKeywords || []).join(", ") || "Listening..."}</p>
        </div>
        <div>
          <p className="mb-1 text-slate-300">Missing Keywords</p>
          <p className="text-coral">{(insights?.missingKeywords || []).join(", ") || "No gaps yet"}</p>
        </div>
        <div>
          <p className="mb-1 text-slate-300">Suggestions</p>
          <ul className="list-disc space-y-1 pl-5 text-slate-200">
            {(insights?.suggestions || ["Keep speaking with a clear structure"]).map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </div>
    </aside>
  );
}
