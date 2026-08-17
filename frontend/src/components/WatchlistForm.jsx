/**
 * Formulaire de saisie de l'URL de watchlist Letterboxd.
 */
export default function WatchlistForm({ value, onChange, onSubmit, loading, error }) {
  return (
    <form className="watchlist-form" onSubmit={onSubmit} noValidate>
      <label htmlFor="watchlist-url" className="form-label">
        URL de votre watchlist Letterboxd
      </label>
      <div className="input-row">
        <input
          id="watchlist-url"
          type="url"
          className="form-input"
          placeholder="https://letterboxd.com/votre-pseudo/watchlist/"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          disabled={loading}
          autoComplete="url"
          spellCheck={false}
          required
        />
        <button type="submit" className="btn-primary" disabled={loading || !value.trim()}>
          {loading ? 'Tirage…' : 'Choisir un film'}
        </button>
      </div>
      <p className="form-hint">
        Format attendu : <code>https://letterboxd.com/{'{username}'}/watchlist/</code>
      </p>
      {error && (
        <div className="error-banner" role="alert">
          {error}
        </div>
      )}
    </form>
  );
}
