# Coy Discover

Swipe-based "Discover" tab (plus blank "Home" tab). Next.js 14 (App Router) + API routes, state persisted in `data/state.json`.

    npm install && npm run dev   # http://localhost:3000

## API
- `GET /feed` – profiles not yet swiped on (the `likedYou` flag is never sent)
- `POST /swipe` `{ profileId, action: "like"|"pass" }` → `{ match, profile }` (409 if already swiped)
- `GET /matches` – mutual matches only
- `POST /api/reset` – demo helper, clears swipes

## Design notes
- Core promise: `likedYou` lives only on the server. A response reveals it only when you also liked that profile (match).
- 21 of 32 seeded profiles have liked you, so liking most people produces matches.
- Swiped profiles are persisted and filtered from `/feed`; duplicate swipes are rejected.
- Drag (pointer events) on mobile, buttons + arrow keys on desktop.
- On Vercel the filesystem is read-only except `/tmp`, so state is ephemeral there; use SQLite/Postgres for real persistence.
