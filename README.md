# Velora

**Velora** is a full-stack photo wardrobe and AI outfit planner. Members photograph the clothes they own, build outfits, plan their week, get an AI score for any look (Fit Check), and discover missing pieces through sponsored brand partners. It was built for the **CS324 Web Software Development** course at MedTech.

## Team

| Name |
| --- |
| Ahmed Elmouaffek |
| Zayneb Kessantini |
| Ahmed Mohamed Ayed |
| Arij Ouanes |
| Malak BelhadjAbdallah |

## Links

| What | Link |
| --- | --- |
| **Live app** | [velora-two-sandy.vercel.app](https://velora-two-sandy.vercel.app) |
| **Backend API** | [velora-api-av7c.onrender.com](https://velora-api-av7c.onrender.com/api/health) |
| **API health check** | [/api/health](https://velora-api-av7c.onrender.com/api/health) |
| **Source code** | [github.com/zaynebkessentini/Velora](https://github.com/zaynebkessentini/Velora) |

The backend runs on Render's free plan, which sleeps when idle. The first request after a pause can take about a minute, so open the health check first, then the app.

## What Velora does

Velora solves two everyday problems: buying pieces that are never worn, and wasting time choosing an outfit. The app knows what each member owns, suggests and scores looks, and only recommends what is truly missing.

There are four kinds of accounts:

| Account | What it can do |
| --- | --- |
| **Free member** | Private wardrobe, outfit tools, 3 AI Fit Checks per day, 1 AI outfit or gap analysis per day |
| **Premium member** | Everything above with unlimited AI use |
| **Partner (shop)** | Submits products, chooses a sponsor package, appears in Shop the gaps |
| **Admin** | Reviews partner products and manages every personal and partner account |

## Features

### Accounts and security
- Sign up and sign in as a personal member or a brand partner, with gender, brand name and a plan choice at sign-up.
- Passwords are hashed with bcrypt. Sessions use [JWT](https://jwt.io) tokens that expire after one hour and are kept in session storage.
- Role-based access control: the frontend hides pages by role, and the backend checks the role again, from the database, on every protected request.
- Every record is scoped to its owner, so one member can never read or change another member's wardrobe (the API answers 404).
- Input validation on the client and on the server ([zod](https://zod.dev) and custom checks), rate limiting on sign-in and AI routes, and CORS limited to the site's own address.
- Expired or invalid tokens sign the user out automatically, and a visitor is sent back to the page they asked for after logging in.

### Wardrobe (photo closet)
- Add a garment with a photo, name, category, colour and seasons. Photos are resized in the browser before upload.
- Edit a garment in a pre-filled pop-up (only the changed fields are sent), delete it with an **undo** option, or open its own details page (`/wardrobe/:itemId`).
- Full REST CRUD, paginated reads, and a compound index per owner.
- New accounts start with an **empty wardrobe**. The public Discover page shows a sample collection of 30 menswear and 12 womenswear pieces, all included in [`frontend/public/products`](frontend/public/products).

### Outfit tools
- **Explore:** search, filter by category, colour and season, save favourites, log what you wore.
- **Outfit builder** and **Outfit studio:** build looks by occasion (Everyday, Work, Weekend, Evening) on an illustrated figure, swap or clear pieces, save outfits, and export the outfit canvas as an image.
- **Outfit of the Day:** a local shuffle that needs no AI key.
- **Calendar and wear:** plan what to wear on future days and keep a wear history.
- **Insights:** category breakdown, colour distribution, and the pieces not worn in the last 60 days.
- **Weather and packing:** live weather by city ([Open-Meteo](https://open-meteo.com)) to dress for the day, plus a travel capsule that builds a packing list.
- **Wishlist and backup:** keep a wishlist, and export or restore the whole wardrobe as a JSON file.
- Dark mode, and an English / French / Arabic interface switch.
- Installable as an app (web manifest and service worker).

### AI features
- **Fit Check:** upload an outfit photo and optionally add context. The AI returns a score out of 100, five category scores (colour, proportions, coordination, occasion, weather), what works, what to refine, and suggestions.
- **AI outfit generation:** the AI builds an outfit using only items from the member's own wardrobe.
- **Wardrobe gap analysis:** the AI lists what is missing, which feeds **Shop the gaps**.
- Free members: 3 Fit Checks per UTC day, plus 1 outfit or gap analysis per UTC day. Premium members are unlimited.
- Usage is reserved with one atomic database update before the provider is called, so concurrent requests cannot exceed the limit. A failed call gives the use back.

### Shop the gaps and partners
- Partners submit products with a photo. Every submission starts as **pending**.
- Partners choose a sponsor package (79, 199 or 399 TND). The highest package is listed first in Shop the gaps.
- Only products approved by an admin appear in the public shop.

### Premium subscription
- Free members open **Profile**, check today's AI usage and press **Get Premium**.
- The checkout is a **simulation**: the card form is validated (Luhn check, expiry, security code) and then the account becomes Premium. No payment is processed and card details are never stored.

### Admin tools
- **Review desk** (`/admin/review`): approve or reject partner products.
- **Accounts** (`/admin/users`): search, filter, add, edit and delete members and shops. Deleting an account also removes its wardrobe, saved data and products. Admin accounts cannot be edited here.

## AI side of the app

| Provider | Used for | Model | Documentation |
| --- | --- | --- | --- |
| **Google Gemini API** | Fit Check (photo analysis), outfit generation, gap analysis | `gemini-3.5-flash-lite` | [ai.google.dev](https://ai.google.dev/gemini-api/docs) |
| **xAI Grok API** | Same features, as a fallback or as the main provider | `grok-4.7` | [x.ai/api](https://x.ai/api) |
| **Open-Meteo API** | Weather and city lookup (no key needed) | | [open-meteo.com](https://open-meteo.com/en/docs) |

- Both AI providers are called **only from the backend**, so the keys never reach the browser.
- `AI_PROVIDER` chooses the order: `auto` (Gemini first, then Grok), `grok`, or `gemini`. If one provider fails, the other answers.
- The AI must answer in JSON. Every returned item id is checked against the member's real wardrobe, so the AI cannot invent clothes.
- Photos are not sent to the AI for outfit generation or gap analysis, only item details.

## Tech stack and tools

**Frontend:** [React](https://react.dev) 19, [Vite](https://vite.dev) 6, [React Router](https://reactrouter.com) 7, [React-Bootstrap](https://react-bootstrap.netlify.app) and [Bootstrap](https://getbootstrap.com) 5, [Axios](https://axios-http.com), jwt-decode, plain CSS (Playfair Display and DM Sans fonts from [Google Fonts](https://fonts.google.com)).

**Backend:** [Node.js](https://nodejs.org) 22, [Express](https://expressjs.com) 5, [Mongoose](https://mongoosejs.com) 8, JSON Web Tokens, bcryptjs, zod, cors, dotenv, express-rate-limit, nodemon, and the built-in Node test runner.

**Database:** [MongoDB](https://www.mongodb.com). During development and testing we used a local database inspected with [MongoDB Compass](https://www.mongodb.com/products/tools/compass). Before deployment we **migrated to [MongoDB Atlas](https://www.mongodb.com/atlas)** (cloud). Models: User, WardrobeItem, UserData and PartnerProduct.

**Development tools:** [Git](https://git-scm.com) and [GitHub](https://github.com) for version control, Visual Studio Code, Git Bash and npm.

## Deployment

The app is **deployed** with three services:

| Part | Service | Notes |
| --- | --- | --- |
| Database | [MongoDB Atlas](https://www.mongodb.com/atlas) | Dedicated database and a limited database user, with network access for Render |
| Backend API | [Render](https://render.com) (web service, Node 22) | Created from [render.yaml](render.yaml). Health check at [/api/health](https://velora-api-av7c.onrender.com/api/health) |
| Frontend | [Vercel](https://vercel.com) | Root directory `frontend`. [vercel.json](frontend/vercel.json) sends direct visits back to React Router |

Source code is hosted on [GitHub](https://github.com/zaynebkessentini/Velora), and Render and Vercel redeploy from the `main` branch.

1. **Atlas:** create a database user limited to the Velora database, copy its connection string (with the database name) and allow Render's outbound IP ranges.
2. **Render:** connect the repository as a Blueprint using [render.yaml](render.yaml). Set `MONGODB_URI` and `FRONTEND_ORIGIN` (`https://velora-two-sandy.vercel.app`, without a trailing slash). `JWT_SECRET` is generated automatically. Add `GEMINI_API_KEY` and/or `GROK_API_KEY` privately to enable the AI.
3. **Vercel:** import the repository with `frontend` as the root directory and set `VITE_API_URL` to `https://velora-api-av7c.onrender.com/api`.
4. Check [/api/health](https://velora-api-av7c.onrender.com/api/health), then sign up, add a garment, and confirm that a personal account cannot open `/admin/review`.

Secrets are never committed. They live only in Render's and Vercel's private settings.

## Run locally

Use Node.js 22 or newer, npm, and MongoDB (local with Compass, or Atlas).

### API

```sh
cd backend
npm ci
cp .env.example .env
node -e "const fs = require('node:fs'), key = require('node:crypto').randomBytes(32).toString('hex'); fs.writeFileSync('.env', fs.readFileSync('.env', 'utf8').replace('JWT_SECRET=', 'JWT_SECRET=' + key))"
npm start
```

Keep an existing `.env` if you have one. Check [API health](http://localhost:5000/api/health) before starting.

### Website

```sh
cd frontend
npm ci
npm run dev -- --port 5173 --strictPort
```

Open [Velora](http://localhost:5173/). Run `npm run build` in `frontend` to create the production bundle.

### Environment variables (`backend/.env`)

| Variable | Purpose |
| --- | --- |
| `MONGODB_URI` | Local MongoDB or Atlas connection string |
| `JWT_SECRET` | Long random secret that signs tokens |
| `FRONTEND_ORIGIN` | Allowed website address(es) for CORS |
| `GEMINI_API_KEY`, `GROK_API_KEY` | AI provider keys (optional) |
| `AI_PROVIDER` | `auto`, `grok` or `gemini` |
| `AI_DAILY_FREE_LIMIT` | Free outfit/gap uses per day (default 1) |
| `STYLE_CHECK_FREE_DAILY_LIMIT` | Free Fit Checks per day (default 3) |

The frontend uses `VITE_API_URL` (default `http://localhost:5000/api`).

## Tests

Run `npm test` in `backend` with MongoDB running locally. The tests create and drop a random test database and simulate AI replies, so no API keys are needed. They cover sign-in and JWT claims, wardrobe CRUD with owner isolation and pagination, saved data, product moderation and role changes, AI quotas, and the separate Fit Check allowance.

## Project structure

```
backend/    Express API: Routes, Controllers, Models, Middleware, Services
frontend/   React app: components, services (Axios client, useWardrobe hook), data
legacy/     Previous version of the project and its documentation
render.yaml Render blueprint for the API
```

## CS324 rubric: where to look

| Rubric area | Where to look | What to demonstrate |
| --- | --- | --- |
| Routing and UX | [App.jsx](frontend/src/App.jsx), [AuthPage.jsx](frontend/src/components/AuthPage.jsx) | Open `/wardrobe/1` signed out, then signed in. Try `/admin/review` as a member. Observe loading and validation feedback. |
| REST and CRUD | [wardrobeRoutes.js](backend/Routes/wardrobeRoutes.js), [wardrobeController.js](backend/Controllers/wardrobeController.js) | POST `/api/wardrobe/items`, then GET, PUT and DELETE `/api/wardrobe/items/:itemId`. A different owner gets 404. |
| Data and performance | [Models](backend/Models), [validation.js](backend/validation.js), [api.js](frontend/src/services/api.js) | Compound indexes scope records by owner. Wardrobe reads are paginated. AI queries omit photos. |
| Authentication and roles | [Middleware](backend/Middleware), [partnerRoutes.js](backend/Routes/partnerRoutes.js) | JWT verification precedes database role checks. Partners submit pending products. Only admins review them. |
| Code quality and extra features | [api.test.js](backend/test/api.test.js), [aiService.js](backend/Services/aiService.js), [WardrobeTools.jsx](frontend/src/components/WardrobeTools.jsx) | Run the tests. Show saved outfits, calendar, wear history, trip packing, AI Fit Check and image export. |
