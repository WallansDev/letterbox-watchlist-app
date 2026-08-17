import { XMLParser } from 'fast-xml-parser';
import { extractTitle, extractYear } from '../utils/urlParser.js';
import { LETTERBOXD_BASE } from './letterboxdClient.js';

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: '@_',
});

/**
 * Extrait l'URL d'une affiche depuis la description HTML d'un item RSS.
 */
function extractPosterFromDescription(description) {
  if (!description) return null;
  const match = String(description).match(/<img[^>]+src="([^"]+)"/i);
  return match ? match[1] : null;
}

/**
 * Normalise un item RSS Letterboxd en objet film.
 */
function normalizeRssItem(item) {
  const displayName = item.title ?? item['letterboxd:filmTitle'] ?? '';
  const link = item.link ?? '';
  const year =
    item['letterboxd:filmYear'] != null
      ? parseInt(String(item['letterboxd:filmYear']), 10)
      : extractYear(displayName);

  return {
    title: item['letterboxd:filmTitle'] ?? extractTitle(displayName),
    year: Number.isNaN(year) ? null : year,
    link: link.startsWith('http') ? link : `${LETTERBOXD_BASE}${link}`,
    posterUrl: extractPosterFromDescription(item.description),
    slug: link.split('/film/')[1]?.replace(/\/$/, '') ?? null,
  };
}

/**
 * Tente de récupérer la watchlist via le flux RSS public.
 * Note : Letterboxd ne propose pas toujours ce flux ; un échec déclenche le repli HTML.
 */
export async function fetchWatchlistFromRss(client, rssUrl) {
  const { status, body, contentType } = await client.fetchText(rssUrl);

  // Le flux RSS watchlist n'existe pas toujours (404) ou peut être bloqué (403)
  // sans que la watchlist HTML soit inaccessible — on bascule alors sur le repli HTML.
  if (status === 404 || status === 403) {
    return null;
  }

  if (status !== 200) {
    return null;
  }

  const isXml =
    contentType.includes('xml') ||
    body.trimStart().startsWith('<?xml') ||
    body.includes('<rss');

  if (!isXml || body.includes('<title>Letterboxd - Not Found</title>')) {
    return null;
  }

  let parsed;
  try {
    parsed = parser.parse(body);
  } catch {
    return null;
  }

  const channel = parsed?.rss?.channel;
  if (!channel) return null;

  let items = channel.item ?? [];
  if (!Array.isArray(items)) items = [items];

  const films = items
    .map(normalizeRssItem)
    .filter((film) => film.title && film.link);

  return films.length > 0 ? films : null;
}
