import { useState } from 'react';
import WatchlistForm from './components/WatchlistForm.jsx';
import FilmResult from './components/FilmResult.jsx';
import { pickRandomFilm } from './services/api.js';
import './App.css';

export default function App() {
  const [watchlistUrl, setWatchlistUrl] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setLoading(true);

    try {
      const data = await pickRandomFilm(watchlistUrl.trim());
      setResult(data);
    } catch (err) {
      setResult(null);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="app">
      <header className="app-header">
        <div className="logo" aria-hidden="true">
          <span className="logo-icon">▶</span>
          <span className="logo-text">Letterboxd</span>
        </div>
        <h1 className="app-title">Film aléatoire</h1>
        <p className="app-subtitle">
          Indécis devant votre liste à voir ? Laissez le hasard choisir votre prochaine séance.
        </p>
      </header>

      <main className="app-main">
        <WatchlistForm
          value={watchlistUrl}
          onChange={setWatchlistUrl}
          onSubmit={handleSubmit}
          loading={loading}
          error={error}
        />

        {loading && (
          <div className="loading-state" aria-busy="true">
            <div className="spinner" />
            <p>Récupération de la watchlist…</p>
          </div>
        )}

        {!loading && result && <FilmResult data={result} />}
      </main>

      <footer className="app-footer">
        <p>
          Non affilié à Letterboxd. Utilise uniquement des watchlists publiques.
        </p>
      </footer>
    </div>
  );
}
