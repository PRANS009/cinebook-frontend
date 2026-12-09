import { useState, useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { Star, Ticket } from "lucide-react";
import { useData } from "../hooks/useData";
import {
  State,
  Photo,
  duration,
  dateLabel,
  timeLabel,
  future,
} from "../components/Common";
function Times({ shows }) {
  const upcoming = shows.filter(future);
  const dates = [...new Set(upcoming.map((s) => s.show_date))];
  const [day, setDay] = useState(dates[0]),
    [selected, set] = useState(null);
  useEffect(() => {
    if (location.hash === "#shows")
      document.getElementById("shows")?.scrollIntoView();
  }, []);
  return (
    <section id="shows" className="section">
      <h2>Choose a show</h2>
      {!dates.length ? (
        <p className="empty">Showtimes haven’t been announced yet.</p>
      ) : (
        <>
          <div className="chips">
            {dates.map((d) => (
              <button
                key={d}
                className={d === day ? "chosen" : ""}
                onClick={() => {
                  setDay(d);
                  set(null);
                }}
              >
                {dateLabel(d)}
              </button>
            ))}
          </div>
          <div className="panel">
            <h3>CineBook Cinemas</h3>
            <p>All showtimes in IST</p>
            <div className="chips">
              {upcoming
                .filter((s) => s.show_date === day)
                .map((s) => (
                  <button
                    key={s.id}
                    className={s.id === selected ? "chosen" : ""}
                    onClick={() => set(s.id)}
                  >
                    {timeLabel(s.show_time)} · Screen {s.screen}
                  </button>
                ))}
            </div>
            {selected && (
              <Link className="primary" to={"/seats/" + selected}>
                <Ticket size={16} /> Book tickets
              </Link>
            )}
          </div>
        </>
      )}
    </section>
  );
}
export function Details() {
  const { id } = useParams(),
    film = useData("/movies/" + id),
    shows = useData("/shows/movie/" + id);
  return (
    <State result={film}>
      {(m) => (
        <>
          <section className="detailHero">
            <Photo className="heroArt" src={m.backdrop} alt="" />
            <div className="heroShade" />
            <div className="shell detail">
              <Photo
                className="detailPoster"
                src={m.poster}
                alt={m.title + " poster"}
              />
              <div>
                <div className="eyebrow">{m.status}</div>
                <h1>{m.title}</h1>
                <div className="metadata">
                  <Star size={16} color="#ffce67" />
                  {m.rating} / 10 · {m.genre} · {duration(m.duration)} ·{" "}
                  {m.language}
                </div>
                <p>{m.description}</p>
                <p>
                  <strong>Cast</strong>　{m.cast}
                </p>
                <small>
                  Original release · {dateLabel(m.release_date)}{" "}
                  {m.release_date.slice(0, 4)}
                </small>
              </div>
            </div>
          </section>
          <main className="shell">
            <State result={shows}>{(data) => <Times shows={data} />}</State>
          </main>
        </>
      )}
    </State>
  );
}
