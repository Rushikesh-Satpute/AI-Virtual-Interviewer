import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { getMe, loginUser, registerUser } from "../services/authService";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(localStorage.getItem("token") || "");
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const bootstrap = async () => {
      if (!token) {
        setUser(null);
        return;
      }
      try {
        const response = await getMe(token);
        setUser(response.user);
      } catch {
        setToken("");
        setUser(null);
        localStorage.removeItem("token");
      }
    };
    bootstrap();
  }, [token]);

  const login = async (email, password) => {
    setLoading(true);
    try {
      const response = await loginUser({ email, password });
      setToken(response.token);
      setUser(response.user);
      localStorage.setItem("token", response.token);
    } finally {
      setLoading(false);
    }
  };

  const register = async (name, email, password) => {
    setLoading(true);
    try {
      const response = await registerUser({ name, email, password });
      setToken(response.token);
      setUser(response.user);
      localStorage.setItem("token", response.token);
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setToken("");
    setUser(null);
    localStorage.removeItem("token");
  };

  const value = useMemo(
    () => ({ token, user, loading, login, register, logout }),
    [token, user, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => useContext(AuthContext);
