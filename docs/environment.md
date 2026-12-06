# Environment

Local development defaults to SQLite, database-backed sessions/cache, and synchronous queues for a zero-config first run (`composer setup:local`):

```env
DB_CONNECTION=sqlite

SESSION_DRIVER=database
CACHE_STORE=database
QUEUE_CONNECTION=sync
FILESYSTEM_DISK=public
AUTH_TWO_FACTOR_ENABLED=false
```

To use PostgreSQL or MySQL locally instead, uncomment the corresponding block in `.env`:

```env
DB_CONNECTION=pgsql
DB_HOST=127.0.0.1
DB_PORT=5432
DB_DATABASE=my_laravel_project
DB_USERNAME=postgres
DB_PASSWORD=
```

Production should set `APP_ENV=production`, `APP_DEBUG=false`, a generated `APP_KEY`, real mail credentials, and production database credentials.

For production / Laravel Cloud, use Cloudflare R2 Object Storage:

```env
FILESYSTEM_DISK=r2
```

Always store and retrieve files through Laravel's `Storage` facade. Do not hard-code `public_path('uploads/...')` or raw `storage/` paths for persistent production files.
