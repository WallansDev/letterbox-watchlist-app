import { AppError, ErrorCodes } from './errors.js';

const WATCHLIST_URL_PATTERN =
  /^https?:\/\/(?:www\.)?letterboxd\.com\/([a-zA-Z0-9_-]+)\/watchlist\/?(?:\?.*)?$/i;

const USERNAME_PATTERN = /^[a-zA-Z0-9_-]+$/;

/**
 * Extrait le nom d'utilisateur depuis une URL de watchlist Letterboxd.
 * @param {string} inputUrl - URL saisie par l'utilisateur
 * @returns {{ username: string, watchlistUrl: string, rssUrl: string }}
 */
export function parseWatchlistUrl(inputUrl) {
  if (!inputUrl || typeof inputUrl !== 'string') {
    throw new AppError(
      'Veuillez fournir une URL de watchlist Letterboxd.',
      400,
      ErrorCodes.INVALID_URL
    );
  }

  const trimmed = inputUrl.trim();

  let parsed;
  try {
    parsed = new URL(trimmed);
  } catch {
    throw new AppError(
      'URL invalide. Format attendu : https://letterboxd.com/{username}/watchlist/',
      400,
      ErrorCodes.INVALID_URL
    );
  }

  if (!parsed.hostname.endsWith('letterboxd.com')) {
    throw new AppError(
      'L\'URL doit pointer vers letterboxd.com.',
      400,
      ErrorCodes.INVALID_URL
    );
  }

  const match = trimmed.match(WATCHLIST_URL_PATTERN);
  if (!match) {
    throw new AppError(
      'URL invalide. Format attendu : https://letterboxd.com/{username}/watchlist/',
      400,
      ErrorCodes.INVALID_URL
    );
  }

  const username = match[1];

  if (!USERNAME_PATTERN.test(username)) {
    throw new AppError(
      'Nom d\'utilisateur Letterboxd invalide.',
      400,
      ErrorCodes.INVALID_URL
    );
  }

  const watchlistUrl = `https://letterboxd.com/${username}/watchlist/`;
  const rssUrl = `https://letterboxd.com/${username}/watchlist/rss/`;

  return { username, watchlistUrl, rssUrl };
}

/**
 * Extrait l'année depuis un titre au format "Film Title (2024)".
 */
export function extractYear(displayName) {
  const match = displayName.match(/\((\d{4})\)\s*$/);
  return match ? parseInt(match[1], 10) : null;
}

/**
 * Retire l'année entre parenthèses en fin de titre.
 */
export function extractTitle(displayName) {
  return displayName.replace(/\s*\(\d{4}\)\s*$/, '').trim();
}
