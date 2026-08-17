import * as cheerio from 'cheerio';
import { AppError, ErrorCodes } from '../utils/errors.js';
import { extractTitle, extractYear } from '../utils/urlParser.js';
import { LETTERBOXD_BASE } from './letterboxdClient.js';

/**
 * Détecte les pages d'erreur Letterboxd (404, 403, profil inexistant).
 */
function detectPageError(html, status) {
  if (status === 404 || html.includes('<title>Letterboxd - Not Found</title>')) {
    throw new AppError(
      'Utilisateur Letterboxd introuvable. Vérifiez le nom d\'utilisateur.',
      404,
      ErrorCodes.USER_NOT_FOUND
    );
  }

  if (status === 403 || html.includes('<title>Letterboxd - Forbidden</title>')) {
    throw new AppError(
      'Ce profil ou cette watchlist est privé(e).',
      403,
      ErrorCodes.PRIVATE_PROFILE
    );
  }

  if (status !== 200) {
    throw new AppError(
      'Impossible de contacter Letterboxd. Réessayez plus tard.',
      502,
      ErrorCodes.FETCH_FAILED
    );
  }
}

/**
 * Extrait les films d'une page HTML de watchlist via les attributs data-* des posters.
 */
function parseFilmsFromHtml(html) {
  const $ = cheerio.load(html);
  const films = [];
  const seen = new Set();

  $('[data-component-class="LazyPoster"][data-item-link]').each((_, element) => {
    const el = $(element);
    const linkPath = el.attr('data-item-link');
    const displayName = el.attr('data-item-full-display-name') ?? el.attr('data-item-name') ?? '';
    const posterPath = el.attr('data-poster-url');

    if (!linkPath || !displayName) return;

    const slug = linkPath.replace(/^\/film\//, '').replace(/\/$/, '');
    if (seen.has(slug)) return;
    seen.add(slug);

    const year = extractYear(displayName);

    films.push({
      title: extractTitle(displayName),
      year,
      link: `${LETTERBOXD_BASE}${linkPath}`,
      posterUrl: posterPath ? `${LETTERBOXD_BASE}${posterPath}` : null,
      slug,
    });
  });

  return films;
}

/**
 * Récupère l'intégralité de la watchlist en parcourant les pages HTML paginées.
 */
export async function fetchWatchlistFromHtml(client, watchlistUrl) {
  const allFilms = [];
  const seenSlugs = new Set();
  let page = 1;

  while (true) {
    const pageUrl =
      page === 1 ? watchlistUrl : `${watchlistUrl.replace(/\/$/, '')}/page/${page}/`;

    const { status, body } = await client.fetchText(pageUrl);
    detectPageError(body, status);

    const pageFilms = parseFilmsFromHtml(body);

    if (pageFilms.length === 0) {
      break;
    }

    for (const film of pageFilms) {
      if (!seenSlugs.has(film.slug)) {
        seenSlugs.add(film.slug);
        allFilms.push(film);
      }
    }

    const hasNextPage = body.includes(`watchlist/page/${page + 1}/`);
    if (!hasNextPage) {
      break;
    }

    page += 1;
    await client.sleep();
  }

  return allFilms;
}
