import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { token, logout, user } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <header className="border-b border-white/10 bg-black/20 backdrop-blur-lg">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        <Link to={token ? "/dashboard" : "/login"} className="font-display text-lg tracking-[0.2em] text-cyan-200">
          NEON INTERVIEW AI
        </Link>
        <div className="flex items-center gap-3 text-sm">
          {token ? (
            <>
              <Link to="/dashboard" className="rounded-lg px-3 py-1.5 text-slate-200 transition hover:bg-white/10">Dashboard</Link>
              <Link to="/profile" className="rounded-lg px-3 py-1.5 text-slate-200 transition hover:bg-white/10">Profile</Link>
              <span className="text-cyan-100">{user?.name}</span>
              <button
                type="button"
                onClick={handleLogout}
                className="rounded-lg bg-coral/80 px-3 py-1.5 font-medium text-black transition hover:bg-coral"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="rounded-lg px-3 py-1.5 text-slate-200 transition hover:bg-white/10">Login</Link>
              <Link to="/register" className="rounded-lg bg-accent px-3 py-1.5 font-medium text-black">Register</Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
