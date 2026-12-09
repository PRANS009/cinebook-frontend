# CineBook Frontend

React + Vite web application for CineBook movie ticket booking.

## Stack

- React 19, React Router 6, Axios, Tailwind CSS, Lucide Icons, QRCode

## Local Setup

Use Node.js 22.16+ (or Node 24+).

```sh
npm ci
npm run dev
```

Vite serves the app at `http://localhost:5173` and proxies `/api` requests to `http://127.0.0.1:5001`.

## Environment Variables

| Variable | Purpose |
|---|---|
| `VITE_API_URL` | Deployed backend API URL (for example `https://your-backend.onrender.com/api`). Leave empty locally to use Vite's `/api` proxy. |

## Production Build

```sh
npm ci
npm run build
```

## Vercel Deployment

1. Import the `cinebook-frontend` repository in Vercel.
2. Framework Preset: **Vite** (`vercel.json` handles build settings and SPA rewrites).
3. Add environment variable `VITE_API_URL=https://<your-backend>.onrender.com/api`.
4. Deploy, then add your Vercel URL to `FRONTEND_ORIGINS` on the backend.

## Integrated End-to-End Test

The journey test (`tests/journey.mjs`) exercises the built `dist/` bundle against the backend Express app and in-memory SQLite. It expects `cinebook-frontend` and `cinebook-backend` as sibling directories:

```text
parent-folder/
├── cinebook-frontend/
└── cinebook-backend/
```

Run from `cinebook-frontend`:

```sh
npm run build
node tests/journey.mjs
```
