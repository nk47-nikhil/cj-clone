# CJ-Clone (Independent Local Demo Replica)

Independent full-stack local replica of **CJdropshipping Home** and **Store Orders** built with React, Vite, Express, and SQLite (`node:sqlite`).

## Quick Start

```bash
npm install
npm install --prefix frontend
npm run seed
npm run dev
```

- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:4000/api`

## Scripts

- `npm run dev` — Start both Express backend and Vite frontend
- `npm run build` — Build production frontend bundle
- `npm run seed` — Seed SQLite database (idempotent)
- `npm run reset-db` — Wipe and re-seed SQLite database
- `npm test` — Run end-to-end API & database persistence tests
