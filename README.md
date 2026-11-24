# Velora — stage 17

Connect the wardrobe screen to the authenticated API. Each account loads its own pieces, and new items appear only after the server confirms they were saved. Existing browser-only starter items remain separate for an explicit migration step.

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
