/**
 * Affiche le film sélectionné aléatoirement.
 */
export default function FilmResult({ data }) {
  const { film, username, totalCount } = data;

  return (
    <section className="film-result" aria-live="polite">
      <p className="result-meta">
        Tirage parmi <strong>{totalCount}</strong> film{totalCount > 1 ? 's' : ''} — watchlist de{' '}
        <strong>{username}</strong>
      </p>

      <article className="film-card">
        <div className="film-poster-wrap">
          {film.posterUrl ? (
            <img
              src={film.posterUrl}
              alt={`Affiche de ${film.title}`}
              className="film-poster"
              loading="lazy"
            />
          ) : (
            <div className="film-poster film-poster--placeholder" aria-hidden="true">
              <span>🎬</span>
            </div>
          )}
        </div>

        <div className="film-info">
          <h2 className="film-title">{film.title}</h2>
          {film.year && <p className="film-year">{film.year}</p>}
          <a
            href={film.link}
            target="_blank"
            rel="noopener noreferrer"
            className="film-link"
          >
            Voir sur Letterboxd →
          </a>
        </div>
      </article>
    </section>
  );
}
