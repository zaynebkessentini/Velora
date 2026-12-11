# Velora — stage 41

The API now limits bursts per client address and returns consistent JSON errors, including malformed or oversized bodies. Remote stylist requests retain a per-account UTC daily quota and fall back locally at the limit. The traffic limiter is process-local, so multi-instance deployment needs a shared store.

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
