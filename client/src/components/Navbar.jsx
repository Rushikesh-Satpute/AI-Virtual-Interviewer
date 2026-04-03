import { motion } from "framer-motion";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { token, logout, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const isActive = (path) => location.pathname.startsWith(path);

  return (
    <motion.header
      className="border-b border-white/10 bg-black/20 backdrop-blur-lg"
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
    >
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        <Link to={token ? "/dashboard" : "/login"} className="font-display text-lg tracking-[0.2em] text-cyan-200">
          NEON INTERVIEW AI
        </Link>
        <div className="flex items-center gap-3 text-sm">
          {token ? (
            <>
              <motion.div whileHover={{ y: -1.5 }} whileTap={{ scale: 0.98 }}>
                <Link
                  to="/dashboard"
                  className={`rounded-lg px-3 py-1.5 transition ${isActive("/dashboard") ? "bg-cyan-400/15 text-cyan-100" : "text-slate-200 hover:bg-white/10"}`}
                >
                  Dashboard
                </Link>
              </motion.div>
              <motion.div whileHover={{ y: -1.5 }} whileTap={{ scale: 0.98 }}>
                <Link
                  to="/profile"
                  className={`rounded-lg px-3 py-1.5 transition ${isActive("/profile") ? "bg-cyan-400/15 text-cyan-100" : "text-slate-200 hover:bg-white/10"}`}
                >
                  Profile
                </Link>
              </motion.div>
              <span className="text-cyan-100">{user?.name}</span>
              <motion.button
                type="button"
                onClick={handleLogout}
                className="rounded-lg bg-coral/80 px-3 py-1.5 font-medium text-black transition hover:bg-coral"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
              >
                Logout
              </motion.button>
            </>
          ) : (
            <>
              <motion.div whileHover={{ y: -1.5 }} whileTap={{ scale: 0.98 }}>
                <Link to="/login" className="rounded-lg px-3 py-1.5 text-slate-200 transition hover:bg-white/10">Login</Link>
              </motion.div>
              <motion.div whileHover={{ y: -1.5 }} whileTap={{ scale: 0.98 }}>
                <Link to="/register" className="rounded-lg bg-accent px-3 py-1.5 font-medium text-black">Register</Link>
              </motion.div>
            </>
          )}
        </div>
      </nav>
    </motion.header>
  );
}
