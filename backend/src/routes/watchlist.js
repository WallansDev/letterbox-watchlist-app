import { Router } from 'express';
import { AppError } from '../utils/errors.js';
import { pickRandomFromWatchlist } from '../services/watchlistService.js';

const router = Router();

/**
 * POST /api/pick
 * Body: { watchlistUrl: string }
 * Retourne un film choisi aléatoirement dans la watchlist.
 */
router.post('/pick', async (req, res, next) => {
  try {
    const { watchlistUrl } = req.body;

    if (!watchlistUrl) {
      throw new AppError('Le champ watchlistUrl est requis.', 400, 'MISSING_URL');
    }

    const delayMs = parseInt(process.env.FETCH_DELAY_MS ?? '250', 10);
    const result = await pickRandomFromWatchlist(watchlistUrl, { delayMs });

    res.json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/health
 * Vérification de l'état du serveur.
 */
router.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'letterbox-watchlist-api' });
});

export default router;
