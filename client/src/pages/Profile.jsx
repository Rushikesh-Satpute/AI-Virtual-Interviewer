import { useEffect, useMemo, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { getInterviewHistory } from "../services/interviewService";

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

  const completed = useMemo(() => history.filter((item) => item.status === "completed").length, [history]);

  return (
    <section className="space-y-6">
      <div className="glass rounded-3xl p-6">
        <h1 className="font-display text-2xl text-cyan-100">Profile</h1>
        <p className="mt-2 text-slate-200">{user?.name}</p>
        <p className="text-slate-400">{user?.email}</p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Stat title="Total Interviews" value={history.length} />
        <Stat title="Completed" value={completed} />
        <Stat title="In Progress" value={history.length - completed} />
      </div>
    </section>
  );
}

function Stat({ title, value }) {
  return (
    <div className="glass rounded-2xl p-5 text-center">
      <p className="text-xs uppercase tracking-widest text-slate-400">{title}</p>
      <p className="mt-1 text-3xl font-bold text-cyan-100">{value}</p>
    </div>
  );
}
