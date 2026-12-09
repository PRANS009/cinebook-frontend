import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  LayoutDashboard,
  Clapperboard,
  CalendarDays,
  Ticket,
  Users,
  LogOut,
  Plus,
} from "lucide-react";
import { useAuth } from "../context/Auth";
import { useData } from "../hooks/useData";
import { api } from "../services/api";
import { State, money } from "../components/Common";
import { notify } from "../components/Toast";
const sections = {
  dashboard: LayoutDashboard,
  movies: Clapperboard,
  shows: CalendarDays,
  bookings: Ticket,
  users: Users,
};
const labels = {
  dashboard: "Dashboard",
  movies: "Manage movies",
  shows: "Manage shows",
  bookings: "Manage bookings",
  users: "Manage users",
};
const movieDefault = {
  title: "",
  description: "",
  genre: "",
  language: "",
  duration: 120,
  rating: 7,
  cast: "",
  poster: "/art/film-1.jpg",
  backdrop: "/art/interstellar.jpg",
  release_date: "",
  status: "Now Showing",
};
const showDefault = {
  movie_id: 0,
  screen: 1,
  show_date: "",
  show_time: "",
  regular_price: 150,
  premium_price: 250,
  recliner_price: 350,
};
const fieldLabels = {
  movie_id: "Movie",
  user_id: "Customer ID",
  bookingId: "Booking ID",
  totalAmount: "Total",
  regular_price: "Regular price (₹)",
  premium_price: "Premium price (₹)",
  recliner_price: "Recliner price (₹)",
  duration: "Duration (minutes)",
};
const fieldLabel = (key) => fieldLabels[key] || key.replaceAll("_", " ");
function Editor({ section, item, close, done }) {
  const isMovie = section === "movies",
    defaults = isMovie ? movieDefault : showDefault;
  const movies = useData("/movies"),
    [form, set] = useState({ ...defaults, ...item }),
    [error, fail] = useState(""),
    [busy, work] = useState(false);
  const change = (k, v) =>
    set({ ...form, [k]: typeof defaults[k] === "number" ? Number(v) : v });
  async function submit(e) {
    e.preventDefault();
    work(true);
    try {
      const url = "/" + section + (item.id ? "/" + item.id : "");
      await api[item.id ? "put" : "post"](url, form);
      notify("Changes saved");
      done();
    } catch (e) {
      fail(e.message);
    } finally {
      work(false);
    }
  }
  return (
    <form onSubmit={submit} className="panel editor">
      <h2>
        {item.id ? "Edit" : "Add"} {isMovie ? "movie" : "show"}
      </h2>
      <div className="fields">
        {Object.keys(defaults).map((k) => (
          <label key={k}>
            {fieldLabel(k)}
            {k === "movie_id" ? (
              <select
                required
                value={form[k] || ""}
                onChange={(e) => change(k, e.target.value)}
              >
                <option value="">Choose movie</option>
                {movies.data
                  ?.filter((m) => m.status === "Now Showing")
                  .map((m) => (
                    <option value={m.id} key={m.id}>
                      {m.title}
                    </option>
                  ))}
              </select>
            ) : k === "status" ? (
              <select
                value={form[k]}
                onChange={(e) => change(k, e.target.value)}
              >
                <option>Now Showing</option>
                <option>Upcoming</option>
              </select>
            ) : (
              <input
                required
                value={form[k]}
                type={
                  k.includes("date")
                    ? "date"
                    : k === "show_time"
                      ? "time"
                      : typeof defaults[k] === "number"
                        ? "number"
                        : "text"
                }
                step={k === "rating" || k.endsWith("price") ? "0.01" : "1"}
                onChange={(e) => change(k, e.target.value)}
              />
            )}
          </label>
        ))}
      </div>
      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}
      <div className="actions">
        <button className="primary" disabled={busy}>
          Save changes
        </button>
        <button type="button" onClick={close}>
          Cancel
        </button>
      </div>
    </form>
  );
}
const columns = {
  movies: ["title", "genre", "language", "duration", "status"],
  shows: ["title", "screen", "show_date", "show_time", "regular_price"],
  bookings: [
    "bookingId",
    "title",
    "user_id",
    "show_date",
    "seats",
    "status",
    "totalAmount",
  ],
  users: ["id", "name", "email", "role"],
};
const stats = {
  totalMovies: "Total movies",
  totalUsers: "Total users",
  totalBookings: "Total bookings",
  totalRevenue: "Confirmed revenue",
  upcomingShows: "Upcoming shows",
  cancelledBookings: "Cancelled bookings",
};
function Section({ section }) {
  const editable = ["movies", "shows"].includes(section),
    r = useData((editable ? "/" : "/admin/") + section);
  const [q, search] = useState(""),
    [edit, set] = useState(null);
  const rows =
    section !== "dashboard"
      ? (r.data || []).filter((row) =>
          columns[section].some((key) =>
            String(row[key]).toLowerCase().includes(q.trim().toLowerCase()),
          ),
        )
      : [];
  async function remove(item) {
    if (
      !confirm("Delete this " + (section === "movies" ? "movie" : "show") + "?")
    )
      return;
    try {
      await api.delete("/" + section + "/" + item.id);
      notify("Record deleted");
      r.refresh();
    } catch (e) {
      notify(e.message, true);
    }
  }
  return (
    <div className="adminContent">
      <div className="eyebrow">CINEMA MANAGEMENT</div>
      <div className="spread wrap">
        <h1>{labels[section]}</h1>
        {editable && (
          <button className="primary" onClick={() => set({})}>
            <Plus size={16} /> Add {section === "movies" ? "movie" : "show"}
          </button>
        )}
      </div>
      {edit && (
        <Editor
          key={edit.id || "new"}
          section={section}
          item={edit}
          close={() => set(null)}
          done={() => {
            set(null);
            r.refresh();
          }}
        />
      )}
      <State result={r}>
        {(data) =>
          section === "dashboard" ? (
            <div className="stats">
              {Object.entries(stats).map(([k, label]) => (
                <article className="panel" key={k}>
                  <p>{label}</p>
                  <h2>{k === "totalRevenue" ? money(data[k]) : data[k]}</h2>
                </article>
              ))}
            </div>
          ) : (
            <>
              <input
                aria-label={"Search " + section}
                placeholder={"Search " + section + "…"}
                value={q}
                onChange={(e) => search(e.target.value)}
              />
              <div className="tableScroll">
                <table>
                  <thead>
                    <tr>
                      {columns[section].map((k) => (
                        <th key={k}>{fieldLabel(k)}</th>
                      ))}
                      {editable && <th>Actions</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((row) => (
                      <tr key={row.id || row.bookingId}>
                        {columns[section].map((k) => (
                          <td key={k}>
                            {k === "totalAmount" || k.endsWith("price")
                              ? money(row[k])
                              : Array.isArray(row[k])
                                ? row[k].join(", ")
                                : String(row[k])}
                          </td>
                        ))}
                        {editable && (
                          <td>
                            <button
                              onClick={async () => {
                                try {
                                  set(
                                    await api.get("/" + section + "/" + row.id),
                                  );
                                } catch (e) {
                                  notify(e.message, true);
                                }
                              }}
                            >
                              Edit
                            </button>{" "}
                            <button onClick={() => remove(row)}>Delete</button>
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {!rows.length && <p className="empty">No matching records.</p>}
            </>
          )
        }
      </State>
    </div>
  );
}
export function Admin() {
  const { section = "dashboard" } = useParams(),
    { logout } = useAuth(),
    nav = useNavigate();
  return (
    <main className="shell admin">
      <aside>
        {Object.entries(sections).map(([k, Icon]) => (
          <Link
            key={k}
            className={section === k ? "active" : ""}
            to={"/admin/" + k}
          >
            <Icon size={17} />
            {labels[k]}
          </Link>
        ))}
        <button
          onClick={() => {
            logout();
            nav("/login", { replace: true });
          }}
        >
          <LogOut size={17} /> Log out
        </button>
      </aside>
      {Object.hasOwn(sections, section) ? (
        <Section key={section} section={section} />
      ) : (
        <p>Section not found.</p>
      )}
    </main>
  );
}
