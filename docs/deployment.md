# Deployment

General production flow:

1. Install PHP dependencies with optimized autoloading.
2. Install frontend dependencies from the lockfile.
3. Build frontend assets.
4. Cache config, routes, and views.
5. Run migrations with `--force`.
6. Configure queue workers if jobs are used.
7. Configure scheduler if scheduled tasks are used.
8. Configure object storage for user uploads and persistent generated files.

Build commands:

```bash
composer install --no-dev --optimize-autoloader
npm ci
npm run build
php artisan config:cache
php artisan event:cache
php artisan route:cache
php artisan view:cache
```

Deploy command:

```bash
php artisan migrate --force
```

Laravel Cloud differences:

- Use Object Storage for uploads because local filesystems are ephemeral.
- Add queue workers through the dashboard or use managed queues.
- Enable the Scheduler in the dashboard instead of adding cron.
- Do not run `php artisan queue:restart` in the deploy command; Cloud restarts workers after deployment.
