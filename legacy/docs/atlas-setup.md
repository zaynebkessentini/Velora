# MongoDB Atlas setup

The API can use local MongoDB or Atlas. Compass can inspect either database; it is not the database server.

1. Create an Atlas cluster, database user, and an appropriate network access rule in your own Atlas account.
2. Copy `backend/.env.example` to `backend/.env` and set `MONGODB_MODE=atlas`.
3. Add the real `MONGODB_ATLAS_URI` in that local `.env`, and set `MONGODB_DATABASE=velora`.
4. Start the backend and check `/api/health` returns HTTP 200. An HTTP 503 means the connection is unavailable.
5. Connect Compass using the same Atlas connection string if you want to inspect records.

Never add the real URI, database password, or `.env` to Git. This repository contains configuration code only; no live Atlas connection has been verified without user-provided access.
