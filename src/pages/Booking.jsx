import { useState, useEffect } from "react";
import {
  useParams,
  Link,
  useNavigate,
  useSearchParams,
} from "react-router-dom";
import QRCode from "qrcode";
import { Ticket, CheckCircle2, Printer } from "lucide-react";
import { api } from "../services/api";
import { useData } from "../hooks/useData";
import {
  State,
  Photo,
  dateLabel,
  timeLabel,
  money,
  future,
} from "../components/Common";
import { notify } from "../components/Toast";
function ShowInfo({ s }) {
  return (
    <div className="showInfo">
      <Photo src={s.poster} alt="" />
      <div>
        <h3>{s.title}</h3>
        <p>
          {s.cinema_name} · Screen {s.screen}
        </p>
        <small>
          {dateLabel(s.show_date)} · {timeLabel(s.show_time)} IST
        </small>
      </div>
    </div>
  );
}
function SeatMap({ data }) {
  const { show, seats } = data,
    [selected, set] = useState([]);
  const nav = useNavigate();
  const chosen = seats.filter((s) => selected.includes(s.number));
  function toggle(n) {
    if (selected.includes(n)) set(selected.filter((x) => x !== n));
    else if (selected.length < 6) set([...selected, n]);
    else notify("Choose up to six seats per booking.", true);
  }
  return (
    <main className="shell workflow">
      <div className="eyebrow">SEAT SELECTION</div>
      <h1>Choose your seats</h1>
      <ShowInfo s={show} />
      <div className="seatLayout">
        <div className="panel auditorium">
          <div className="screen">CINEMA SCREEN</div>
          <div className="seatRows">
            {[..."ABCD"].map((row, i) => (
              <div key={row}>
                <small>
                  {["Regular", "Regular", "Premium", "Recliner"][i]} ·{" "}
                  {money(seats[i * 10].price)}
                </small>
                <div className="seatRow">
                  {seats.slice(i * 10, i * 10 + 10).map((s) => (
                    <button
                      key={s.number}
                      aria-pressed={selected.includes(s.number)}
                      disabled={!s.available}
                      onClick={() => toggle(s.number)}
                      className={
                        "seat " +
                        (selected.includes(s.number) ? "selected" : "")
                      }
                    >
                      {s.number}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <div className="legend">
            <span className="availableKey">Available</span>
            <span className="selectedKey">Selected</span>
            <span className="bookedKey">Booked</span>
          </div>
        </div>
        <aside className="panel">
          <h2>Your seats</h2>
          <p>{selected.join(", ") || "Select up to 6 seats."}</p>
          <div className="total">
            Total <b>{money(chosen.reduce((sum, s) => sum + s.price, 0))}</b>
          </div>
          <button
            disabled={!chosen.length}
            className="primary"
            onClick={() =>
              nav("/summary/" + show.id + "?seats=" + selected.join(","))
            }
          >
            Continue to summary
          </button>
        </aside>
      </div>
    </main>
  );
}
function Summary({ data }) {
  const { show, seats } = data,
    [search] = useSearchParams(),
    nav = useNavigate(),
    [busy, set] = useState(false);
  const numbers = (search.get("seats") || "").split(",").filter(Boolean),
    chosen = seats.filter((s) => numbers.includes(s.number));
  const valid =
    chosen.length > 0 &&
    chosen.length === numbers.length &&
    chosen.length <= 6 &&
    chosen.every((s) => s.available);
  async function confirm() {
    set(true);
    try {
      const t = await api.post("/bookings", {
        showId: show.id,
        seats: numbers,
      });
      notify("Booking confirmed");
      nav("/ticket/" + t.bookingId, {
        replace: true,
      });
    } catch (e) {
      notify(e.message, true);
      if (e.status === 409) {
        nav("/seats/" + show.id, { replace: true });
      }
    } finally {
      set(false);
    }
  }
  return (
    <main className="narrow workflow">
      <div className="eyebrow">CHECKOUT</div>
      <h1>Booking summary</h1>
      <div className="panel">
        <ShowInfo s={show} />
        <h3>Tickets ({chosen.length})</h3>
        {chosen.map((s) => (
          <div className="line" key={s.number}>
            <span>Seat {s.number}</span>
            <b>{money(s.price)}</b>
          </div>
        ))}
        <div className="total">
          Total amount<b>{money(chosen.reduce((v, s) => v + s.price, 0))}</b>
        </div>
        <div className="notice">
          <b>Simulated payment</b>
          <p>No payment will be taken.</p>
        </div>
        {!valid && (
          <p className="error">
            This selection is unavailable. Choose seats again.
          </p>
        )}
        <div className="actions">
          <Link className="secondary" to={"/seats/" + show.id}>
            Change seats
          </Link>
          <button
            className="primary"
            disabled={!valid || busy}
            onClick={confirm}
          >
            {busy ? "Confirming…" : "Confirm booking"}
          </button>
        </div>
      </div>
    </main>
  );
}
export function Booking({ summary = false }) {
  const { id } = useParams(),
    r = useData("/shows/" + id + "/seats");
  return (
    <State result={r}>
      {(d) => (summary ? <Summary data={d} /> : <SeatMap data={d} />)}
    </State>
  );
}
function TicketBody({ ticket: t }) {
  const [qr, set] = useState("");
  useEffect(() => {
    QRCode.toString(t.booking_reference, {
      type: "svg",
      width: 150,
      margin: 2,
    }).then((svg) =>
      set("data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg)),
    );
  }, [t.booking_reference]);
  return (
    <main className="narrow workflow">
      <div className="eyebrow">
        <CheckCircle2 size={16} />
        {t.status === "Confirmed" ? "BOOKING SUCCESSFUL" : "CANCELLED"}
      </div>
      <h1>Your digital ticket</h1>
      <article className="ticket">
        <div className="spread">
          <b>CINEBOOK CINEMAS</b>
          <Ticket />
        </div>
        <ShowInfo s={t} />
        <div className="line">
          <span>Seats</span>
          <b>{t.seats.join(", ")}</b>
        </div>
        <div className="line">
          <span>
            {t.status} · {t.payment_status} payment
          </span>
          <b>{money(t.totalAmount)}</b>
        </div>
        <div className="stub">
          {qr && <img src={qr} alt="Booking reference QR code" />}
          <div>
            <small>BOOKING REFERENCE</small>
            <p>{t.booking_reference}</p>
          </div>
        </div>
      </article>
      <div className="actions wrap">
        <button onClick={() => print()} className="primary">
          <Printer size={16} /> Print ticket
        </button>
        <Link className="secondary" to="/bookings">
          My bookings
        </Link>
        <Link to="/">Back to home</Link>
      </div>
    </main>
  );
}
export function TicketPage() {
  const { id } = useParams(),
    r = useData("/bookings/" + id);
  return <State result={r}>{(t) => <TicketBody ticket={t} />}</State>;
}
export function History() {
  const r = useData("/bookings"),
    [tab, set] = useState("Upcoming");
  async function cancel(id) {
    if (!window.confirm("Cancel this booking and release its seats?")) return;
    try {
      await api.patch("/bookings/" + id + "/cancel");
      notify("Booking cancelled. Seats released.");
      r.refresh();
    } catch (e) {
      notify(e.message, true);
    }
  }
  return (
    <main className="shell workflow">
      <div className="eyebrow">YOUR TICKETS</div>
      <h1>My bookings</h1>
      <div className="chips">
        {["Upcoming", "Previous", "Cancelled"].map((x) => (
          <button
            key={x}
            className={tab === x ? "chosen" : ""}
            onClick={() => set(x)}
          >
            {x}
          </button>
        ))}
      </div>
      <State result={r}>
        {(all) => {
          const items = all.filter(
            (b) =>
              (b.status === "Cancelled"
                ? "Cancelled"
                : future(b)
                  ? "Upcoming"
                  : "Previous") === tab,
          );
          return items.length ? (
            items.map((t) => (
              <article className="panel" key={t.bookingId}>
                <ShowInfo s={t} />
                <div className="spread wrap">
                  <p>
                    {t.status} · {t.seats.join(", ")} · {money(t.totalAmount)}
                  </p>
                  <div className="actions">
                    <Link to={"/ticket/" + t.bookingId} className="secondary">
                      View ticket
                    </Link>
                    {tab === "Upcoming" && (
                      <button onClick={() => cancel(t.bookingId)}>
                        Cancel booking
                      </button>
                    )}
                  </div>
                </div>
              </article>
            ))
          ) : (
            <div className="empty">
              No {tab.toLowerCase()} bookings.{" "}
              <Link to="/movies">Browse movies</Link>
            </div>
          );
        }}
      </State>
    </main>
  );
}
