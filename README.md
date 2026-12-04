# Velora — stage 30

Admins can approve or reject pending partner submissions. Only approved products appear in the public partner shop. Admin accounts cannot be created through public signup; an operator must assign that role to a trusted account in the database.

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
