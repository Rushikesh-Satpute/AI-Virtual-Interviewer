export default function LiveFeedbackPanel({ insights }) {
  return (
    <aside className="glass scrollbar-slim h-full overflow-y-auto rounded-2xl border border-cyan-400/20 p-4">
      <p className="font-display text-xs uppercase tracking-[0.3em] text-cyan-200">Live Coach</p>
      <div className="mt-4 rounded-xl bg-black/25 p-3">
        <p className="text-xs text-slate-400">Live Score</p>
        <p className="text-3xl font-bold text-lime">{insights?.liveScore ?? 0}<span className="text-sm text-slate-300">/10</span></p>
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
