import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { Eye, EyeOff, Ticket } from "lucide-react";
import { api } from "../services/api";
import { useAuth } from "../context/Auth";
import { notify } from "../components/Toast";
export function SignIn({ register = false }) {
  const [visible, set] = useState(false),
    [error, setError] = useState(""),
    [busy, working] = useState(false);
  const { login } = useAuth(),
    nav = useNavigate(),
    location = useLocation();
  async function submit(e) {
    e.preventDefault();
    const b = Object.fromEntries(new FormData(e.target));
    setError("");
    if (register && b.password !== b.confirm)
      return setError("Your passwords must match.");
    working(true);
    try {
      if (register) {
        await api.post("/auth/register", {
          name: String(b.name || "").trim(),
          email: String(b.email || "").trim(),
          password: b.password,
        });
        notify("Account created. Sign in to book.");
        nav("/login");
      } else {
        const u = await login({
          email: String(b.email || "").trim(),
          password: b.password,
        });
        notify("Welcome, " + u.name.split(" ")[0] + ".");
        nav(u.role === "admin" ? "/admin" : location.state?.from || "/movies", {
          replace: true,
        });
      }
    } catch (e) {
      setError(e.message);
    } finally {
      working(false);
    }
  }
  return (
    <main className="authWrap">
      <form className="formPanel" onSubmit={submit}>
        <Ticket className="accent" />
        <h1>{register ? "Create an account" : "Welcome back"}</h1>
        <p>
          {register
            ? "Join CineBook to reserve your seats."
            : "Sign in to your CineBook account."}
        </p>
        {register && (
          <label>
            Full name
            <input name="name" required maxLength="80" autoComplete="name" />
          </label>
        )}
        <label>
          Email address
          <input type="email" name="email" required autoComplete="email" />
        </label>
        {(register ? ["password", "confirm"] : ["password"]).map((k) => (
          <label key={k}>
            {k === "confirm" ? "Confirm password" : "Password"}
            <span className="password">
              <input
                type={visible ? "text" : "password"}
                name={k}
                required
                minLength={register ? 8 : 1}
                autoComplete={register ? "new-password" : "current-password"}
              />
              <button
                type="button"
                aria-label={visible ? "Hide passwords" : "Show passwords"}
                onClick={() => set(!visible)}
              >
                {visible ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </span>
          </label>
        ))}
        {error && (
          <p role="alert" className="error">
            {error}
          </p>
        )}
        <button className="primary" disabled={busy}>
          {busy ? "Please wait…" : register ? "Create account" : "Sign in"}
        </button>
        <p>
          {register ? "Already registered?" : "New to CineBook?"}{" "}
          <Link to={register ? "/login" : "/register"}>
            {register ? "Sign in" : "Create an account"}
          </Link>
        </p>
      </form>
    </main>
  );
}
