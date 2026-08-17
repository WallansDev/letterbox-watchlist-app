const API_BASE = import.meta.env.VITE_API_URL ?? '';

/**
 * Demande au backend de sélectionner un film aléatoire dans une watchlist.
 * @param {string} watchlistUrl
 * @returns {Promise<{ username: string, totalCount: number, film: object }>}
 */
export async function pickRandomFilm(watchlistUrl) {
  const response = await fetch(`${API_BASE}/api/pick`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ watchlistUrl }),
  });

  const payload = await response.json();

  if (!response.ok || !payload.success) {
    const message = payload.error?.message ?? 'Une erreur est survenue.';
    const error = new Error(message);
    error.code = payload.error?.code;
    throw error;
  }

  return payload.data;
}
