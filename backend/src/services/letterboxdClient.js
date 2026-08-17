const LETTERBOXD_BASE = 'https://letterboxd.com';

const DEFAULT_HEADERS = {
  'User-Agent':
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
  'Accept-Language': 'en-US,en;q=0.9,fr;q=0.8',
};

/**
 * Client HTTP minimal pour interroger Letterboxd côté serveur (contournement CORS).
 */
export class LetterboxdClient {
  constructor(options = {}) {
    this.delayMs = options.delayMs ?? 250;
  }

  async fetchText(url) {
    const response = await fetch(url, { headers: DEFAULT_HEADERS });

    return {
      status: response.status,
      ok: response.ok,
      body: await response.text(),
      contentType: response.headers.get('content-type') ?? '',
    };
  }

  async sleep() {
    if (this.delayMs > 0) {
      await new Promise((resolve) => setTimeout(resolve, this.delayMs));
    }
  }

  buildAbsoluteUrl(path) {
    if (path.startsWith('http')) return path;
    return `${LETTERBOXD_BASE}${path.startsWith('/') ? '' : '/'}${path}`;
  }
}

export { LETTERBOXD_BASE };
