import crypto from 'crypto';
import { AppError, ErrorCodes } from '../utils/errors.js';
import { parseWatchlistUrl } from '../utils/urlParser.js';
import { LetterboxdClient } from './letterboxdClient.js';
import { fetchWatchlistFromHtml } from './htmlScraper.js';
import { fetchWatchlistFromRss } from './rssParser.js';

/**
 * Récupère tous les films d'une watchlist (RSS en priorité, repli HTML).
 */
export async function getWatchlistFilms(watchlistInputUrl, options = {}) {
  const { username, watchlistUrl, rssUrl } = parseWatchlistUrl(watchlistInputUrl);
  const client = new LetterboxdClient({ delayMs: options.delayMs ?? 250 });

  // Tentative RSS (méthode préférée pour stabilité et performance)
  const filmsFromRss = await fetchWatchlistFromRss(client, rssUrl);
  let films = filmsFromRss;

  // Repli : scraping HTML paginé si RSS indisponible
  if (!films) {
    films = await fetchWatchlistFromHtml(client, watchlistUrl);
  }

  if (!films || films.length === 0) {
    throw new AppError(
      `La watchlist de « ${username} » est vide ou inaccessible.`,
      404,
      ErrorCodes.EMPTY_WATCHLIST
    );
  }

  return { username, films };
}

/**
 * Sélectionne un film de manière cryptographiquement aléatoire.
 */
export function pickRandomFilm(films) {
  const index = crypto.randomInt(0, films.length);
  return {
    film: films[index],
    totalCount: films.length,
  };
}

/**
 * Point d'entrée : URL watchlist → film aléatoire.
 */
export async function pickRandomFromWatchlist(watchlistInputUrl, options = {}) {
  const { username, films } = await getWatchlistFilms(watchlistInputUrl, options);
  const { film, totalCount } = pickRandomFilm(films);

  return {
    username,
    totalCount,
    film: {
      title: film.title,
      year: film.year,
      link: film.link,
      posterUrl: film.posterUrl,
    },
  };
}
