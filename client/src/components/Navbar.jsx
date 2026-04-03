import { motion } from "framer-motion";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { smoothEase, smoothSpring } from "./AnimatedPage";
import aiAvatar from "../assets/ai-avatar.svg";

export default function Navbar() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const isActive = (path) => location.pathname.startsWith(path);
  const linkClass =
    "relative overflow-hidden rounded-lg px-3 py-1.5 font-bold transition-all duration-300 ease-out";

  return (
    <motion.header
      className="border-b border-white/10 bg-black/20 backdrop-blur-lg"
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.32, ease: smoothEase }}
    >
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        <motion.div whileHover={{ y: -1.2 }} transition={smoothSpring}>
          <Link to={token ? "/dashboard" : "/login"} className="flex items-center gap-3">
            <motion.img
              src={aiAvatar}
              alt="AI assistant"
              className="h-9 w-9 rounded-full border border-cyan-300/40 bg-black/30"
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.35, ease: smoothEase }}
            />
            <span className="font-display text-lg font-bold tracking-[0.2em] text-cyan-200">INTERVIEW AI</span>
          </Link>
        </motion.div>
        <div className="flex items-center gap-3 text-sm font-bold">
          {token ? (
            <>
              <motion.div whileHover={{ y: -1.5 }} whileTap={{ scale: 0.98 }} transition={smoothSpring}>
                <Link
                  to="/dashboard"
                  className={`${linkClass} ${isActive("/dashboard") ? "text-cyan-100 " : "text-slate-200 hover:bg-white/10"}`}
                >
                  {isActive("/dashboard") && (
                    <motion.span
                      layoutId="active-nav-pill"
                      className="absolute inset-0 rounded-lg bg-cyan-400/15"
                      transition={{ duration: 0.28, ease: smoothEase }}
                    />
                  )}
                  <span className="relative z-10">Dashboard</span>
                </Link>
              </motion.div>
              <motion.div whileHover={{ y: -1.5 }} whileTap={{ scale: 0.98 }} transition={smoothSpring}>
                <Link
                  to="/profile"
                  className={`${linkClass} ${isActive("/profile") ? "text-cyan-100" : "text-slate-200 hover:bg-white/10"}`}
                >
                  {isActive("/profile") && (
                    <motion.span
                      layoutId="active-nav-pill"
                      className="absolute inset-0 rounded-lg bg-cyan-400/15"
                      transition={{ duration: 0.28, ease: smoothEase }}
                    />
                  )}
                  <span className="relative z-10">Profile</span>
                </Link>
              </motion.div>
              <motion.button
                type="button"
                onClick={handleLogout}
                className="rounded-lg bg-coral/80 px-3 py-1.5 font-bold text-black transition-all duration-300 hover:bg-coral"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                transition={smoothSpring}
              >
                Logout
              </motion.button>
            </>
          ) : (
            <>
              <motion.div whileHover={{ y: -1.5 }} whileTap={{ scale: 0.98 }} transition={smoothSpring}>
                <Link to="/login" className="rounded-lg px-3 py-1.5 font-bold text-slate-200 transition hover:bg-white/10">Login</Link>
              </motion.div>
              <motion.div whileHover={{ y: -1.5 }} whileTap={{ scale: 0.98 }} transition={smoothSpring}>
                <Link to="/register" className="rounded-lg bg-accent px-3 py-1.5 font-bold text-black">Register</Link>
              </motion.div>
            </>
          )}
        </div>
      </nav>
    </motion.header>
  );
}
