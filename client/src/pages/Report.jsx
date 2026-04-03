import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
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
    <section className="space-y-6">
      <div className="glass rounded-3xl p-6">
        <h1 className="font-display text-2xl text-cyan-100">Final Interview Report</h1>
        <p className="mt-1 text-sm text-slate-400">{report.domain} · {report.difficulty} · {report.experience}</p>

        <div className="mt-5 grid gap-3 md:grid-cols-3">
          <ScoreCard label="Overall" score={report.overallScore} />
          <ScoreCard label="Communication" score={report.communicationScore} />
          <ScoreCard label="Confidence" score={report.confidenceScore} />
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="glass rounded-2xl p-5">
          <h2 className="font-display text-sm uppercase tracking-wider text-cyan-200">Domain Strengths</h2>
          <ul className="mt-3 list-disc space-y-1 pl-5 text-slate-200">
            {(report.domainAnalysis?.strengths || []).map((item) => <li key={item}>{item}</li>)}
          </ul>
        </div>
        <div className="glass rounded-2xl p-5">
          <h2 className="font-display text-sm uppercase tracking-wider text-cyan-200">Gap Areas</h2>
          <ul className="mt-3 list-disc space-y-1 pl-5 text-slate-200">
            {(report.domainAnalysis?.gaps || []).map((item) => <li key={item}>{item}</li>)}
          </ul>
        </div>
      </div>

      <div className="glass rounded-2xl p-5">
        <h2 className="font-display text-sm uppercase tracking-wider text-cyan-200">Improvement Plan</h2>
        <ul className="mt-3 list-disc space-y-1 pl-5 text-slate-200">
          {(report.suggestions || []).map((item) => <li key={item}>{item}</li>)}
        </ul>
      </div>

      <Link to="/dashboard" className="inline-block rounded-xl bg-accent px-4 py-2 font-semibold text-black">Back to Dashboard</Link>
    </section>
  );
}

function ScoreCard({ label, score }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-black/25 p-4 text-center">
      <p className="text-xs uppercase tracking-widest text-slate-400">{label}</p>
      <p className="mt-1 text-3xl font-bold text-lime">{score || 0}<span className="text-sm text-slate-300">/10</span></p>
    </div>
  );
}
