import { createContext, useContext, useEffect, useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { api } from "../services/api";
import { notify } from "../components/Toast";
const Auth = createContext(null);
export const useAuth = () => useContext(Auth);
export function AuthProvider({ children }) {
  const [user, set] = useState(null),
    [loading, setLoading] = useState(true),
    [sessionError, setSessionError] = useState(""),
    [attempt, retry] = useState(0);
  function logout() {
    sessionStorage.removeItem("cinebook-token");
    setSessionError("");
    set(null);
  }
  useEffect(() => {
    const expired = () => {
      logout();
      notify("Your session expired. Please sign in.", true);
    };
    window.addEventListener("session-expired", expired);
    return () => window.removeEventListener("session-expired", expired);
  }, []);
  useEffect(() => {
    let active = true;
    const token = sessionStorage.getItem("cinebook-token");
    const current = () =>
      active && token === sessionStorage.getItem("cinebook-token");
    setSessionError("");
    if (token) {
      setLoading(true);
      api
        .get("/auth/profile")
        .then((profile) => {
          if (current()) set(profile);
        })
        .catch((error) => {
          if (current()) setSessionError(error.message);
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    } else setLoading(false);
    return () => {
      active = false;
    };
  }, [attempt]);
  useEffect(() => {
    if (!user) return;
    const token = sessionStorage.getItem("cinebook-token");
    if (!token) return;
    let expiry;
    try {
      expiry =
        JSON.parse(
          atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")),
        ).exp * 1000;
    } catch {
      return;
    }
    const timer = setTimeout(
      () => window.dispatchEvent(new Event("session-expired")),
      Math.max(0, expiry - Date.now()),
    );
    return () => clearTimeout(timer);
  }, [user]);
  async function login(body) {
    const { user, token } = await api.post("/auth/login", body);
    sessionStorage.setItem("cinebook-token", token);
    setSessionError("");
    setLoading(false);
    set(user);
    return user;
  }
  return (
    <Auth.Provider
      value={{
        user,
        login,
        logout,
        loading,
        sessionError,
        retrySession: () => retry((n) => n + 1),
      }}
    >
      {children}
    </Auth.Provider>
  );
}
export function Guard({ role, children }) {
  const { user, loading, sessionError, retrySession } = useAuth();
  const loc = useLocation();
  if (loading) return <p className="shell">Loading session…</p>;
  if (sessionError)
    return (
      <main className="shell workflow">
        <div className="panel" role="alert">
          <p>{sessionError}</p>
          <button onClick={retrySession}>Retry connection</button>
        </div>
      </main>
    );
  if (!user)
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: loc.pathname + loc.search }}
      />
    );
  if (user.role !== role)
    return <Navigate to={user.role === "admin" ? "/admin" : "/"} replace />;
  return children;
}
