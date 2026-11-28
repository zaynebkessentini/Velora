# Velora — stage 22

Build the first outfit combinations from a user's own tops, bottoms, shoes and optional outerwear. The studio explains when there are too few pieces to make a complete look.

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
