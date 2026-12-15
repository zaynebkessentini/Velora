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

## Deploy the current app

1. Create an Atlas database user limited to read/write on the Velora database. Put its connection string, including the database name, in Render's private MONGODB_URI setting. Allow the Render service's outbound IP ranges in Atlas. Keep credentials out of Git and the browser.
2. Connect this repository to Render as a Blueprint using [render.yaml](render.yaml). Set FRONTEND_ORIGIN to the exact HTTPS Vercel origin without a trailing slash. Separate multiple trusted origins with commas. The Blueprint generates JWT_SECRET. Keep it stable across restarts. Add GEMINI_API_KEY and/or GROK_API_KEY privately on Render to enable remote styling. Check /api/health after deployment.
3. Import the same main branch into Vercel with **frontend** as the root directory. Set VITE_API_URL to the public Render HTTPS URL ending in /api and rebuild after changing it. [vercel.json](frontend/vercel.json) routes direct browser visits back to React. Confirm the final site address matches FRONTEND_ORIGIN and redeploy the API if it changed.
4. Sign up, reload /wardrobe/1 and verify a saved favorite after signing back in. Confirm a personal account cannot open /admin/review. For moderation, an authorized database maintainer can promote a dedicated existing account by setting accountType to admin. Public registration only allows user and partner.

Previously issued tokens expire on upgrade. Sign in again in each tab. The browser keeps the bearer token in session storage. Tokens expire after one hour. Both remote AI actions share AI_DAILY_FREE_LIMIT (default 1 per UTC day). A conditional MongoDB update reserves each use before contacting a provider. Failed calls release the reservation for the same day. Premium users still have the short-term request rate limit.

## CS324 review and tests

Run `npm test` in backend with MongoDB running locally. Set TEST_MONGO_PORT if needed. Tests create and drop a randomly named local test database, use both sample wardrobes and simulate provider responses without API keys.

| Rubric area | Where to look | What to demonstrate |
| --- | --- | --- |
| Routing and UX | frontend/src/App.jsx, components/AuthPage.jsx | Open /wardrobe/1 signed out, then signed in. Try /admin/review as a member. Observe loading and validation feedback. |
| REST and CRUD | backend/Routes/wardrobeRoutes.js, Controllers/wardrobeController.js | POST /api/wardrobe/items then GET, PATCH and DELETE /api/wardrobe/items/:itemId. A different owner gets 404. |
| Data and performance | backend/Models, validation.js, frontend/src/services/api.js | Compound indexes scope records by owner. One GET /api/data loads four tools. AI queries omit photos. |
| Authentication and roles | backend/Middleware, Routes/partnerRoutes.js | JWT verification precedes database role checks. Partners submit pending products. Only admins review them. Only approved products appear in the public feed. |
| Code quality and extra features | backend/test/api.test.js, Services/aiService.js, frontend/src/components/WardrobeTools.jsx | Run the tests. Demonstrate saved outfits, calendar, wear history, trip packing and image export. |
