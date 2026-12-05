# Optional sample wardrobe import

The sample file contains six fictional garments and no private account data. Preview validation without a database connection:

```sh
cd backend
npm run import:sample -- --owner=you@example.com
```

To insert these items into an existing account, configure a local or Atlas connection, then run the same command with `--apply`. Existing item IDs are skipped; no wardrobe items are overwritten. The script never creates accounts. You can supply a different JSON array with `--file=/absolute/path/to/items.json`; it must use the same fields and validation rules. Keep private exports out of Git.
