import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import watchlistRoutes from './routes/watchlist.js';
import { AppError } from './utils/errors.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = process.env.PORT ?? 3001;
const CORS_ORIGIN = process.env.CORS_ORIGIN ?? 'http://localhost:5173';

const app = express();

app.use(
  cors({
    origin: CORS_ORIGIN.split(',').map((o) => o.trim()),
  })
);
app.use(express.json());

app.use('/api', watchlistRoutes);

// Servir le frontend compilé en production
const frontendDist = path.join(__dirname, '../../frontend/dist');
app.use(express.static(frontendDist));
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api')) return next();
  res.sendFile(path.join(frontendDist, 'index.html'), (err) => {
    if (err) next();
  });
});

// Gestion centralisée des erreurs
app.use((err, _req, res, _next) => {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      success: false,
      error: {
        message: err.message,
        code: err.code,
      },
    });
  }

  console.error('[Erreur serveur]', err);
  res.status(500).json({
    success: false,
    error: {
      message: 'Une erreur interne est survenue.',
      code: 'INTERNAL_ERROR',
    },
  });
});

app.listen(PORT, () => {
  console.log(`API Letterboxd Watchlist → http://localhost:${PORT}`);
});
