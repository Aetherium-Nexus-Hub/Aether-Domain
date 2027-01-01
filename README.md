# Aetherium Nexus (Aether-Domain)

Website connector and landing hub for Aetherium Nexus. The React frontend includes the Logic Forge terminal, a Squarespace artifact gallery, and node status panels. Local development uses an Express server; Cloudflare Workers can serve the same `/api/*` routes in production.

## Prerequisites

- Node.js 20 or later
- npm

## Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy the example environment file and add your keys:

   ```bash
   cp .env.example .env.local
   ```

   - `SQUARESPACE_API_KEY`: required for `/api/squarespace/sync` and `/api/squarespace/products`
   - `GEMINI_API_KEY`: listed for AI Studio compatibility; the current app does not call Gemini
   - `APP_URL`: optional host URL used by AI Studio

3. Start the development server:

   ```bash
   npm run dev
   ```

   The app listens on [http://localhost:3000](http://localhost:3000). Override the port with `PORT`.

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start Express with Vite middleware |
| `npm run build` | Build the frontend and bundle `server.ts` to `dist/server.cjs` |
| `npm start` | Serve the production build from `dist/` |
| `npm run lint` | Type-check the app and the Cloudflare Worker |
| `npm test` | Run API and HTML sanitizer tests |
| `npm run preview` | Preview the Vite frontend only (no API routes) |
| `npm run clean` | Remove `dist/` |

Pull requests run lint, build, and tests in GitHub Actions.

## Logic Forge commands

After the boot sequence finishes, the terminal accepts:

- `sync` or `squarespace`: call the Squarespace inventory sync API
- `integrate` or `challenge`: show the integration challenge
- `1`: choose the API route
- `2`: choose the iframe/redirect route

## Cloudflare Workers

The Worker in `worker/index.ts` serves `/api/*` and the built SPA from `dist/`.

```bash
npm run build
npx wrangler deploy --dry-run
```

Set the Squarespace secret on the Worker before using the commerce routes:

```bash
npx wrangler secret put SQUARESPACE_API_KEY
```

Do not commit `.env.local`, `.dev.vars`, or other secret files.
