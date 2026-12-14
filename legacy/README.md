# Velora

Velora is a wardrobe and outfit-planning web app. Members manage their own pieces, favorites, saved looks, wear diary, plans, shopping gaps, and stylist suggestions. Partners submit products; admins review them before they appear in the public shop.

## Run locally

Use Node.js 18 or newer and a local MongoDB server. In separate terminals:

```sh
cd backend
npm install
cp .env.example .env
# Replace JWT_SECRET with a long random value in .env.
npm run dev
```

```sh
cd frontend
npm install
npm run dev
```

Open the URL printed by Vite. The backend health endpoint is `http://localhost:5000/api/health`; HTTP 200 means MongoDB is connected. On Windows, use `copy` instead of `cp`.

The frontend example environment points to the local API. The backend defaults to local MongoDB and a deterministic local stylist. Keep real secrets only in your untracked `.env` files. See [architecture](docs/architecture.md), [database setup](docs/local-database.md), [Atlas setup](docs/atlas-setup.md), and [sample import](docs/sample-import.md).

## Checks

```sh
cd backend && npm test
cd ../frontend && npm run build
```

The [verification record](docs/verification.md) distinguishes code checks from live service checks. Atlas configuration and xAI requests require your own credentials; neither live integration was verified for this repository.
