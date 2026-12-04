# Local MongoDB and Compass

Install and start MongoDB Community Server separately. Compass is a graphical client, not the database server.

1. Copy backend/.env.example to backend/.env.
2. In Compass connect to mongodb://127.0.0.1:27017.
3. Create database `velora` with an empty `wardrobeitems` collection. MongoDB may not show an empty database until a collection exists.
4. Start the API and verify /api/health returns status ok.
5. Stop MongoDB and verify the health endpoint reports HTTP 503 after the driver detects the disconnect.

The wardrobe now uses account-scoped API records in MongoDB. To switch to Atlas, follow `docs/atlas-setup.md`. Never commit real credentials or database exports containing personal information.
