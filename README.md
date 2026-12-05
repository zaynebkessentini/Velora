# Velora — stage 33

Protected routes now verify that the account still exists and use its current database role. Partner and admin permissions are checked from that role, not from a stale token claim. Authorization tests cover valid, invalid and deleted-account sessions. No live Atlas access has been tested.

## Run frontend

```sh
cd frontend
npm install
npm run dev
```

Open the local URL Vite prints. Run `npm run build` to check the production build.

## Run backend

In a second terminal:

```sh
cd backend
npm install
cp .env.example .env
npm run dev
```

On Windows use `copy .env.example .env`. Open http://localhost:5000/api/health.

Read `docs/local-database.md` or `docs/atlas-setup.md` before starting the backend.

This is an incremental version. The wardrobe uses the account API and a MongoDB database. AI is a later milestone.
