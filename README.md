# Velora — stage 25

Plan a saved look for a date. Each account has one planned look per day and can replace or remove it. The API verifies that the look belongs to that account.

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

Read `docs/local-database.md` before starting the backend. MongoDB must be running.

This is an incremental version. The wardrobe uses the account API and a MongoDB database. Atlas deployment and AI are later milestones.
