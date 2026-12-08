# Velora — stage 37

If the remote AI request fails or returns an invalid look, the service returns local wardrobe combinations with a clear fallback notice. Provider errors and credentials are not shown to users. No live AI request has been made yet.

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
