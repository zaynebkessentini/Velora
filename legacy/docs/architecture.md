# Architecture

The React frontend calls the Express API. Session tokens are stored in browser session storage and verified through `/api/auth/me`. MongoDB stores accounts, owner-scoped wardrobe items, outfits, wear entries, plans, shopping gaps, partner submissions, and daily remote-stylist usage. The backend derives the active account and role from the database for protected requests; it does not trust a role supplied by the browser.

Members can use local outfit combinations without an external AI service. When `AI_PROVIDER=xai` and `XAI_API_KEY` are configured, the stylist sends a bounded set of the member's wardrobe item IDs and labels to the xAI Responses API. It validates returned IDs against owned pieces before displaying them. Provider failures or a reached daily quota return local combinations with a notice. Wardrobe-gap analysis is deterministic and separate from the remote provider.

The public shop lists only approved partner products. Partner submissions and admin review use role-restricted routes. The frontend service worker caches the static app shell; account data still needs the API and database.

The API burst limiter is process-local. A deployment with multiple API instances should replace it with a shared limiter. Use HTTPS, a strong JWT secret, restricted Atlas network access, and a controlled `CLIENT_ORIGIN` before deployment.
