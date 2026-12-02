# Velora — stage 28

Shopping gaps are saved to the signed-in account. Users can add pieces they want to find and remove them after shopping; the API scopes every list and delete to the account owner.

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
