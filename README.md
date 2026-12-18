# IndustryFlow

**One Platform. Every Operation. Total Control.**

A real-time business operations platform for inventory, customers, employees, and supply chain management.

## Tech Stack

| Layer     | Technology                          |
|-----------|-------------------------------------|
| Frontend  | React, TypeScript, Vite, Tailwind CSS, Framer Motion, Recharts |
| Backend   | Node.js, Express, TypeScript, Socket.IO |
| Database  | SQLite (Prisma ORM) — swap to PostgreSQL via `schema.prisma` |

## Project Structure

```
industryflow/
├── frontend/          # React + Vite app
│   ├── src/pages/     # Landing, Auth, Dashboard, Modules
│   ├── src/components/# Reusable UI, layout, charts
│   └── src/store/     # Zustand auth + notification stores
└── backend/           # Express API + Socket.IO
    ├── src/routes/    # auth, inventory, customers, employees, supply chain
    ├── src/middleware/# JWT auth, role guards
    └── prisma/schema.prisma
```

## Quick Start (Local)

**Prerequisites:** Node.js 18+

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env         # edit JWT_SECRET if desired
npx prisma generate
npx prisma db push           # creates SQLite dev.db
npx ts-node src/seed.ts      # loads demo data + demo accounts
npm run dev                  # starts on http://localhost:5001
```

### 2. Frontend

```bash
cd ../frontend
npm install
npm run dev                  # starts on http://localhost:3001
```

### 3. Log In

| Role    | Email                      | Password      |
|---------|----------------------------|---------------|
| Admin   | demo@industryflow.com      | Demo@12345    |
| Manager | manager@industryflow.com   | Manager@123   |

## API Overview

All routes are prefixed with `/api` and protected by JWT (except `/auth/*`).

- `POST /auth/register`, `POST /auth/login`, `GET /auth/me`
- `GET /dashboard/overview` — KPIs, charts, alerts, activity
- `GET|POST|PUT /inventory/products`, `POST /inventory/products/:id/stock-in|stock-out|adjust`
- `GET|POST|PUT /customers`, `PATCH /customers/:id/lead-status`
- `GET|POST /employees`, `POST /employees/:id/check-in|check-out|mark-absent`
- `GET|POST /supply-chain/orders`, `PATCH /supply-chain/orders/:id/status`
- `GET|PATCH /notifications/:id/read|resolve`
- `GET /analytics/inventory|attendance|customers|supply-chain`
- `GET /activity`, `GET /search?q=`

## Deployment

### Backend (Render)

1. New → Web Service → connect this repo
2. Root directory: `backend`
3. Build: `npm install && npx prisma generate && npx prisma db push && npx ts-node src/seed.ts`
4. Start: `npx ts-node src/index.ts`
5. Env vars: `DATABASE_URL=file:./dev.db`, `JWT_SECRET=<random>`, `NODE_ENV=production`, `PORT=10000`

### Frontend (Vercel)

1. New Project → import this repo
2. Root directory: `frontend`
3. Env vars:
   - `VITE_API_URL=https://<your-render-app>.onrender.com/api`
   - `VITE_SOCKET_URL=https://<your-render-app>.onrender.com`

## Notes

- Demo data is seeded with realistic records: low-stock products, delayed shipments, overdue follow-ups, and attendance exceptions — all labelled as demo data in the UI.
- Real-time updates use Socket.IO; stock-out events emit `STOCK_LOW` / `STOCK_UPDATED` to connected dashboards.
- `.env` files and `dev.db` are git-ignored; use `.env.example` as a template.
