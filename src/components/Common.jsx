import { useEffect } from "react";
import { Link, NavLink, useNavigate, useLocation } from "react-router-dom";
import { Search, ChevronDown, Ticket } from "lucide-react";
import { useAuth } from "../context/Auth";
export const money = (n) =>
  "₹" + Number(n).toLocaleString("en-IN", { maximumFractionDigits: 2 });
export const future = (s) =>
  Date.parse(s.show_date + "T" + s.show_time + ":00+05:30") > Date.now();
export const dateLabel = (d) =>
  new Date(d + "T12:00:00+05:30").toLocaleDateString("en-IN", {
    timeZone: "Asia/Kolkata",
    weekday: "short",
    day: "numeric",
    month: "short",
  });
export const timeLabel = (t) =>
  new Date("2000-01-01T" + t + ":00+05:30").toLocaleTimeString("en-IN", {
    timeZone: "Asia/Kolkata",
    hour: "numeric",
    minute: "2-digit",
  });
export const duration = (n) => Math.floor(n / 60) + "h " + (n % 60) + "m";
export function Photo({ src, alt, ...rest }) {
  return (
    <img
      src={src}
      alt={alt}
      onError={(e) => {
        if (e.currentTarget.getAttribute("src") !== "/art/interstellar.jpg") {
          e.currentTarget.src = "/art/interstellar.jpg";
        }
      }}
      {...rest}
    />
  );
}
export function State({ result, children }) {
  if (result.error)
    return (
      <div role="alert" className="panel">
        {result.error} <button onClick={result.refresh}>Try again</button>
      </div>
    );
  if (result.data === undefined)
    return (
      <div role="status" className="skeleton">
        <span className="sr-only">Loading…</span>
      </div>
    );
  return children(result.data);
}
export const Logo = () => (
  <Link to="/" className="logo">
    <img src="/logo.svg" alt="" />
    Cine<span>Book</span>
  </Link>
);
export function Header() {
  const { user, logout } = useAuth(),
    nav = useNavigate(),
    loc = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [loc.pathname]);
  return (
    <header>
      <div className="shell bar">
        <Logo />
        <nav aria-label="Main">
          <NavLink to="/" end>
            Home
          </NavLink>
          <NavLink to="/movies">Movies</NavLink>
          <NavLink to={user?.role === "admin" ? "/admin" : "/bookings"}>
            {user?.role === "admin" ? "Admin Dashboard" : "My bookings"}
          </NavLink>
        </nav>
        <form
          className="search"
          onSubmit={(e) => {
            e.preventDefault();
            nav(
              "/movies?q=" +
                encodeURIComponent(
                  String(new FormData(e.currentTarget).get("q") || "").trim(),
                ),
            );
          }}
        >
          <Search size={16} />
          <input
            name="q"
            aria-label="Search movies"
            placeholder="Search movies…"
          />
        </form>
        {user ? (
          <details className="profile" key={loc.pathname}>
            <summary>
              {user.name.split(" ")[0]} <ChevronDown size={14} />
            </summary>
            <button
              onClick={() => {
                logout();
                nav("/login", { replace: true });
              }}
            >
              Log out
            </button>
          </details>
        ) : (
          <div className="actions">
            <Link to="/register" className="register">
              Register
            </Link>
            <Link to="/login" className="primary small">
              Sign in
            </Link>
          </div>
        )}
      </div>
    </header>
  );
}
export function Footer() {
  const { user } = useAuth();
  return (
    <footer>
      <div className="shell spread">
        <Logo />
        <span>CineBook Cinemas · India</span>
        <Link to={user?.role === "admin" ? "/admin/bookings" : "/bookings"}>
          <Ticket size={16} />{" "}
          {user?.role === "admin" ? "Manage bookings" : "My bookings"}
        </Link>
      </div>
    </footer>
  );
}
