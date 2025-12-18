# WARP.md

This file provides guidance to WARP (warp.dev) when working with code in this repository.

## Project overview
This repo contains:
- A React + Vite + Tailwind frontend in `frontend/`.
- An Express + Mongoose backend in `backend/`.

The frontend talks to the backend via JSON HTTP requests and uses request headers (`x-role`, `x-client-id`) as a lightweight “mock auth” mechanism.

## Common commands

### From repo root (helpers)
- `npm run dev:backend`
- `npm run dev:frontend`

### Frontend (`frontend/`)
Install deps:
- `cd frontend`
- `npm install`

Run dev server (Vite):
- `npm run dev`

Build:
- `npm run build`

Lint:
- `npm run lint`

Preview production build:
- `npm run preview`

### Backend (`backend/`)
Install deps:
- `cd backend`
- `npm install`

Run dev server (Node watch mode):
- `npm run dev`

Run server (no watch):
- `npm start`

### Tests
No test runner/scripts are currently defined in `frontend/package.json` or `backend/package.json`.

## Environment / configuration

### Backend env vars
Backend loads env via `dotenv` in `backend/src/index.js`.
- Copy `backend/.env.example` to `backend/.env` and set `MONGODB_URI`.
- Defaults:
  - `PORT=4000`
  - `CORS_ORIGIN=http://localhost:5173`
  - `SEED=true` (when `true`, backend tries to seed initial jobs if the DB is empty)

### Frontend env vars
Frontend API base URL is controlled by `import.meta.env.VITE_API_BASE_URL` in `frontend/src/api/client.js`.
- Default is `http://localhost:4000` if `VITE_API_BASE_URL` is not set.

## High-level architecture

### Frontend structure (React)
Entry point:
- `frontend/src/main.jsx` renders `<App />` under `BrowserRouter`.

Routing:
- `frontend/src/App.jsx` defines all routes using `react-router-dom`.
- Role-gated routes (employer/admin) are wrapped with `frontend/src/components/RequireRole.jsx`.

State management (Zustand):
- `frontend/src/store/prefsStore.js`
  - Persists user preferences to `localStorage` (`role`, `language`, `location`, `autoTranslateDynamic`, and a generated `clientId`).
  - `role` + `clientId` are also used for backend requests.
- `frontend/src/store/jobsStore.js`
  - API-backed jobs state.
  - Uses `frontend/src/api/client.js` + `frontend/src/api/normalize.js`.
- `frontend/src/store/reportsStore.js`
  - API-backed reports state.

API layer:
- `frontend/src/api/client.js` provides `apiFetch()`.
  - Adds headers: `x-role` and `x-client-id` from `prefsStore`.
  - Builds query strings from `query` object.

i18n + “dynamic translation”:
- `frontend/src/i18n/useT.js` provides a dictionary-backed `t(key)` based on `prefsStore.language`.
- `frontend/src/i18n/translate.js` is currently a mock translation map (with a comment indicating it should later be replaced by a backend proxy).

Device capabilities:
- Location: `frontend/src/utils/geo.js` wraps browser geolocation + provides distance calculations.
- Voice search: `frontend/src/utils/speech.js` wraps Web Speech recognition (when supported).

### Backend structure (Express + Mongo)
Entry point:
- `backend/src/index.js`
  - Connects to Mongo via `connectToMongo()` (`backend/src/db.js`).
  - Registers routes:
    - `GET /health`
    - `/api/jobs` (`backend/src/routes/jobs.js`)
    - `/api/reports` (`backend/src/routes/reports.js`)
  - Optional DB seeding via `backend/src/seed.js` when `SEED=true`.

Data models (Mongoose):
- `backend/src/models/Job.js`
  - Has a GeoJSON `location` with a `2dsphere` index for `$near` queries.
- `backend/src/models/Report.js`
  - References a `Job` by ObjectId and tracks a `status` (`open`/`resolved`).

Auth/roles (very lightweight):
- Backend reads:
  - `x-role` header (used to authorize employer/admin-only endpoints)
  - `x-client-id` header (used to associate created jobs/reports)
- Frontend sets these in `src/api/client.js` from `prefsStore`.

Jobs API behavior:
- `GET /api/jobs` supports query params such as `category`, `q`, `ownerId`, `includeHidden`, and geo search via `lat`/`lng` (plus optional `maxDistanceKm`).
- `POST /api/jobs` requires `x-role: employer` and a non-empty `x-client-id`.
- `PATCH /api/jobs/:id/hidden` requires `x-role: admin`.

Reports API behavior:
- `GET /api/reports` requires `x-role: admin` (optional `status` filter).
- `POST /api/reports` requires a non-empty `x-client-id`.
- `PATCH /api/reports/:id/resolve` requires `x-role: admin`.

