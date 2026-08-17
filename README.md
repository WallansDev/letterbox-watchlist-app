# Letterboxd — Film aléatoire depuis votre watchlist

Application web qui sélectionne **aléatoirement** un film à partir de la watchlist publique d'un utilisateur [Letterboxd](https://letterboxd.com).

## Fonctionnalités

- Saisie de l'URL directe de la watchlist (`https://letterboxd.com/{username}/watchlist/`)
- Récupération complète de la liste (toutes les pages)
- Tentative via flux RSS public, avec repli automatique sur l'analyse HTML
- Tirage aléatoire cryptographique (`crypto.randomInt`)
- Affichage du titre, de l'année, du lien Letterboxd et de l'affiche (si disponible)
- Messages d'erreur explicites (URL invalide, utilisateur introuvable, profil privé, watchlist vide)

## Stack technique

| Couche     | Technologie                          |
|------------|--------------------------------------|
| Frontend   | React 19 + Vite                      |
| Backend    | Node.js + Express                    |
| Parsing    | fast-xml-parser (RSS), cheerio (HTML)|
| CORS       | Proxy Vite (dev) / API Express (prod)|

## Arborescence du projet

```
letterbox-watchlist-app/
├── README.md
├── package.json                 # Scripts racine (dev, build, start)
├── .gitignore
├── backend/
│   ├── package.json
│   ├── .env.example
│   └── src/
│       ├── index.js             # Point d'entrée Express
│       ├── routes/
│       │   └── watchlist.js     # Routes API (/api/pick, /api/health)
│       ├── services/
│       │   ├── letterboxdClient.js   # Client HTTP vers Letterboxd
│       │   ├── rssParser.js          # Parsing du flux RSS watchlist
│       │   ├── htmlScraper.js        # Scraping HTML paginé (repli)
│       │   └── watchlistService.js   # Orchestration + tirage aléatoire
│       └── utils/
│           ├── errors.js        # Erreurs métier typées
│           └── urlParser.js     # Validation et parsing d'URL
└── frontend/
    ├── package.json
    ├── vite.config.js
    ├── index.html
    └── src/
        ├── main.jsx
        ├── App.jsx
        ├── App.css
        ├── components/
        │   ├── WatchlistForm.jsx
        │   └── FilmResult.jsx
        ├── services/
        │   └── api.js
        └── styles/
            └── global.css
```

## Prérequis

- **Node.js** 18 ou supérieur (fetch natif requis)
- **npm** 9+

## Installation (environnement local)

```bash
# 1. Cloner ou ouvrir le projet
cd letterbox-watchlist-app

# 2. Installer toutes les dépendances
npm run install:all

# 3. Configurer le backend
cp backend/.env.example backend/.env
# Éditez backend/.env si nécessaire (PORT, CORS_ORIGIN)

# 4. Lancer frontend + backend en parallèle
npm run dev
```

L'application sera accessible sur :

- **Frontend** : http://localhost:5173
- **API** : http://localhost:3001

Le proxy Vite redirige automatiquement `/api/*` vers le backend en développement.

## Utilisation

1. Ouvrez http://localhost:5173
2. Collez l'URL de votre watchlist publique, par exemple :
   ```
   https://letterboxd.com/pyrmont/watchlist/
   ```
3. Cliquez sur **Choisir un film**
4. Le film tiré au sort s'affiche avec son affiche et un lien vers Letterboxd

## API

### `POST /api/pick`

**Corps de la requête :**

```json
{
  "watchlistUrl": "https://letterboxd.com/pyrmont/watchlist/"
}
```

**Réponse (200) :**

```json
{
  "success": true,
  "data": {
    "username": "pyrmont",
    "totalCount": 142,
    "film": {
      "title": "Cure",
      "year": 1997,
      "link": "https://letterboxd.com/film/cure/",
      "posterUrl": "https://letterboxd.com/film/cure/image-150/"
    }
  }
}
```

**Erreurs possibles :**

| Code HTTP | Code erreur        | Message type                                      |
|-----------|--------------------|---------------------------------------------------|
| 400       | `INVALID_URL`      | URL invalide ou mal formée                        |
| 403       | `PRIVATE_PROFILE`  | Profil ou watchlist privé(e)                      |
| 404       | `USER_NOT_FOUND`   | Utilisateur Letterboxd introuvable                |
| 404       | `EMPTY_WATCHLIST`  | Watchlist vide                                    |
| 502       | `FETCH_FAILED`     | Letterboxd inaccessible                           |

### `GET /api/health`

Vérification de l'état du serveur.

## Stratégie de récupération des données

1. **RSS (prioritaire)** — L'application tente d'abord `https://letterboxd.com/{username}/watchlist/rss/`. Letterboxd ne propose pas officiellement ce flux pour toutes les watchlists ; lorsqu'il est absent (404), le repli HTML est activé automatiquement.

2. **HTML (repli)** — Analyse des pages paginées `/watchlist/`, `/watchlist/page/2/`, etc. Les métadonnées sont extraites des attributs `data-item-*` des composants poster Letterboxd.

3. **Aléatoire** — Utilisation de `crypto.randomInt()` (Node.js) pour un tirage uniforme et non prévisible.

## Déploiement en production

### Option A — Serveur unique (recommandée)

Le backend sert aussi le frontend compilé.

```bash
# Compiler le frontend
npm run build

# Démarrer le serveur (sert API + fichiers statiques)
npm start
```

Variables d'environnement en production :

```env
PORT=3001
CORS_ORIGIN=https://votre-domaine.com
FETCH_DELAY_MS=250
```

Si frontend et API sont sur le même domaine, `CORS_ORIGIN` peut rester l'URL du site.

### Option B — Frontend et backend séparés

1. Déployez le backend (Railway, Render, Fly.io, VPS…)
2. Compilez le frontend avec l'URL de l'API :

   ```bash
   VITE_API_URL=https://api.votre-domaine.com npm run build --prefix frontend
   ```

3. Hébergez le dossier `frontend/dist/` (Netlify, Vercel, Cloudflare Pages…)

### Docker (optionnel)

Exemple minimal :

```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
COPY backend/package*.json ./backend/
COPY frontend/package*.json ./frontend/
RUN npm run install:all
COPY . .
RUN npm run build
ENV PORT=3001
EXPOSE 3001
CMD ["npm", "start"]
```

## Limitations et notes

- Seules les **watchlists publiques** sont accessibles.
- Letterboxd peut limiter les requêtes automatisées (Cloudflare). Un délai entre pages (`FETCH_DELAY_MS`) réduit ce risque.
- Cette application n'est **pas affiliée** à Letterboxd.
- Respectez les [conditions d'utilisation](https://letterboxd.com/terms/) de Letterboxd.

## Scripts disponibles

| Commande              | Description                              |
|-----------------------|------------------------------------------|
| `npm run install:all` | Installe les deps racine, backend, front |
| `npm run dev`         | Lance backend + frontend en dev          |
| `npm run dev:backend` | Backend seul                             |
| `npm run dev:frontend`| Frontend seul                            |
| `npm run build`       | Compile le frontend                      |
| `npm start`           | Démarre le backend (prod)                |

## Licence

MIT
