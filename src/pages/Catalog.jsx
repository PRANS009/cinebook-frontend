import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Ticket,
  Star,
  Clock,
  Info,
  SlidersHorizontal,
  Clapperboard,
} from "lucide-react";
import { useData } from "../hooks/useData";
import { State, Photo, duration } from "../components/Common";
function Hero({ movies }) {
  const [index, set] = useState(0);
  const choices = movies.slice(0, 4),
    m = choices[index % choices.length];
  if (!m) return null;
  return (
    <section className="hero">
      <Photo className="heroArt" src={m.backdrop} alt="" />
      <div className="heroShade" />
      <div className="shell heroInside">
        <div className="heroText">
          <div className="eyebrow">
            <span className="rule" />
            FEATURED FILM
          </div>
          <h1>{m.title}</h1>
          <div className="metadata">
            <span className="rating">
              <Star size={15} fill="currentColor" />
              {m.rating.toFixed(1)}
              <small>/10</small>
            </span>
            <i /> {m.genre}
            <i />
            {duration(m.duration)}
            <i />
            {m.language}
          </div>
          <p>{m.description}</p>
          <div className="actions">
            <Link className="primary" to={"/movies/" + m.id + "#shows"}>
              <Ticket size={18} /> Book tickets
            </Link>
            <Link className="secondary" to={"/movies/" + m.id}>
              <Info size={17} /> Movie details
            </Link>
          </div>
        </div>
        <div className="carousel">
          <div className="dots">
            {choices.map((x, i) => (
              <button
                className={index === i ? "on" : ""}
                aria-label={"Feature " + x.title}
                key={x.id}
                onClick={() => set(i)}
              />
            ))}
          </div>
          <div className="actions">
            {[-1, 1].map((n) => (
              <button
                className="round"
                key={n}
                aria-label={n < 0 ? "Previous film" : "Next film"}
                onClick={() =>
                  set((index + n + choices.length) % choices.length)
                }
              >
                {n < 0 ? <ChevronLeft /> : <ChevronRight />}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
function FilmCard({ m }) {
  return (
    <article className="film">
      <Link className="poster" to={"/movies/" + m.id}>
        <Photo alt={m.title + " poster"} src={m.poster} loading="lazy" />
        <span className="score">
          <Star size={12} fill="currentColor" />
          {m.rating.toFixed(1)}
        </span>
      </Link>
      <h3>
        <Link to={"/movies/" + m.id}>{m.title}</Link>
      </h3>
      <p>
        {m.genre} · {m.language}
      </p>
      <div className="spread">
        <small>
          <Clock size={13} />
          {duration(m.duration)}
        </small>
        <Link className="booklink" to={"/movies/" + m.id}>
          {m.status === "Upcoming" ? "Details" : "Book tickets"}{" "}
          <ChevronRight size={13} />
        </Link>
      </div>
    </article>
  );
}
function Section({ title, films, link, filters }) {
  return (
    <section className="section">
      <div className="spread">
        <h2>{title}</h2>
        {link && (
          <Link className="more" to={link}>
            View all <ArrowRight size={15} />
          </Link>
        )}
      </div>
      {filters}
      <div className="films">
        {films.map((m) => (
          <FilmCard key={m.id} m={m} />
        ))}
      </div>
      {!films.length && (
        <p className="empty">No movies match this selection.</p>
      )}
    </section>
  );
}
function CatalogContent({ movies, home }) {
  const [params, setParams] = useSearchParams();
  const query = params.get("q") || "",
    genre = params.get("genre") || "",
    lang = params.get("language") || "",
    status = params.get("status") || "";
  function filter(k, v) {
    const next = new URLSearchParams(params);
    if (v) next.set(k, v);
    else next.delete(k);
    setParams(next, { replace: true });
  }
  const filtered = movies.filter(
    (m) =>
      m.title.toLowerCase().includes(query.trim().toLowerCase()) &&
      (!genre || m.genre === genre) &&
      (!lang || m.language === lang) &&
      (!status || m.status === status),
  );
  const now = movies.filter((m) => m.status === "Now Showing");
  const filters = (
    <div className="filters">
      <div className="chips">
        {["", ...new Set(movies.map((m) => m.genre))].map((g) => (
          <button
            key={g}
            className={genre === g ? "chosen" : ""}
            onClick={() => filter("genre", g)}
          >
            {g || "All genres"}
          </button>
        ))}
      </div>
      <label className="language">
        <SlidersHorizontal size={15} />
        <select
          aria-label="Language"
          value={lang}
          onChange={(e) => filter("language", e.target.value)}
        >
          <option value="">All languages</option>
          {[...new Set(movies.map((m) => m.language))].map((l) => (
            <option key={l}>{l}</option>
          ))}
        </select>
      </label>
    </div>
  );
  return (
    <>
      {home && <Hero movies={now} />}
      <main className="shell">
        {home ? (
          <>
            <Section
              title="Now showing"
              films={filtered
                .filter((m) => m.status === "Now Showing")
                .slice(0, 5)}
              link={
                "/movies?" +
                new URLSearchParams({
                  ...Object.fromEntries(params),
                  status: "Now Showing",
                })
              }
              filters={filters}
            />
            <Section
              title="Upcoming movies"
              films={movies.filter((m) => m.status === "Upcoming")}
              link="/movies?status=Upcoming"
            />
            <Section
              title="Popular movies"
              films={[...now].sort((a, b) => b.rating - a.rating).slice(0, 5)}
            />
          </>
        ) : (
          <>
            <div className="browse">
              <div className="eyebrow">
                <Clapperboard size={16} />
                THE PROGRAMME
              </div>
              <h1>Explore movies</h1>
              <input
                aria-label="Search by title"
                placeholder="Search by movie title"
                value={query}
                onChange={(e) => filter("q", e.target.value)}
              />
              <select
                aria-label="Screening status"
                value={status}
                onChange={(e) => filter("status", e.target.value)}
              >
                <option value="">All screenings</option>
                <option>Now Showing</option>
                <option>Upcoming</option>
              </select>
            </div>
            <Section
              title={status || "All movies"}
              films={filtered}
              filters={filters}
            />
          </>
        )}
      </main>
    </>
  );
}
export function Catalog({ home = false }) {
  const result = useData("/movies");
  return (
    <State result={result}>
      {(movies) => <CatalogContent movies={movies} home={home} />}
    </State>
  );
}
