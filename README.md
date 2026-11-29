# Velora — stage 23

Lock starting pieces in the outfit studio and save a look to the signed-in account. The API checks that every saved piece belongs to that account.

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

This is an incremental starter version. Cloud storage, wardrobe API persistence, and AI are later milestones.
