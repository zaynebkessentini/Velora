# Velora

Velora is the photo wardrobe and outfit planner shown in the CS324 presentation. The sample wardrobes include 30 menswear pieces and 12 womenswear pieces. All 42 photos ship with the frontend in [public/products](frontend/public/products).

## Run locally

Use Node.js 20 or newer, npm and a running MongoDB instance. Start from the repository root in two terminals.

### API

```sh
cd backend
npm ci
cp .env.example .env
node -e "const fs = require('node:fs'), key = require('node:crypto').randomBytes(32).toString('hex'); fs.writeFileSync('.env', fs.readFileSync('.env', 'utf8').replace('JWT_SECRET=', 'JWT_SECRET=' + key))"
npm start
```

The copy and key generation commands are for a fresh installation. Keep an existing .env if you have one. Use a separate database for this version, such as the default local database `velora_photos`. The previous version used a different schema. Check [API health](http://localhost:5000/api/health) before starting the demo.

### Website

```sh
cd frontend
npm ci
npm run dev -- --port 5173 --strictPort
```

Open [Velora](http://localhost:5173/). Choose **Log in / Sign up**, then **Create an account**. Use a personal account with **Menswear** to load the 30 pieces from the slides. New accounts receive sample pieces on first use. No shared admin or member passwords are included.

## Try the presentation workflow

1. Open **My wardrobe**, browse the photos and save a favorite.
2. In **Outfit builder**, choose **Outfit of the Day**. Name the look and select **Save outfit**.
3. In **Calendar & wear**, select the date and saved look. Choose **Add to calendar**, then use **+ Worn** for an item.
4. Open **Insights** to see the totals. Sign back in to check your saves.

## Implementation

React, Vite and React Router power the client. [WardrobeTools](frontend/src/components/WardrobeTools.jsx) uses a local shuffle for Outfit of the Day. The optional remote stylist needs a server-side Gemini or Grok key. The local workflow needs neither. To use Atlas, set MONGODB_URI to a dedicated database in your own cluster and configure network access. The presentation used local MongoDB.

Express checks the signed token and scopes records to the current user. The [Mongoose models](backend/Models) are User, WardrobeItem, UserData and PartnerProduct. Each member has at most one UserData document per kind. For example, PUT /api/data/outfits saves that member’s outfit list.

Run `npm run build` in frontend to create the production bundle. The [previous version](legacy/) and its documentation are preserved separately.
