# Velora — stage 34

The outfit AI service now has a provider configuration and a deterministic local provider that combines owned tops, bottoms and shoes. It is testable without credentials or a network connection. The remote provider and API endpoint are later steps; no live AI request has been made.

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
