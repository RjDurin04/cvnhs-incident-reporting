# Laravel React Business Template

A production-ready Laravel 13 starter for real business systems. It uses React 19, TypeScript, Inertia 3, Tailwind CSS 4, Fortify authentication, a permission-gated admin dashboard, Spatie permissions, typed DTOs, API versioning, Pest/PHPUnit tests, Larastan, and Laravel Cloud-aware deployment notes.

## Requirements

- PHP 8.4+
- Composer
- Node.js 20.19+ and npm
- SQLite (default) or PostgreSQL / MySQL
- Git

## Quick Start

1. **Install dependencies and copy configuration**:
   ```bash
   composer install
   npm install
   copy .env.example .env
   ```

2. **Configure your database**:
   - **Option A: SQLite (Default)**: No extra configuration needed. The local setup script will automatically create `database/database.sqlite`.
   - **Option B: PostgreSQL / MySQL**:
     Create your database:
     ```sql
     CREATE DATABASE my_laravel_project;
     ```
     Then edit `.env` to update your database credentials.

3. **Run local setup** (generates the `APP_KEY`, links storage, and runs migrations/seeders):
   ```bash
   composer setup:local
   ```

4. **Start the development servers**:
   ```bash
   composer dev
   ```

5. Visit `http://localhost:8000` in your browser.

## Default Local Accounts

These are seeded only for `local` and `testing` environments:

```text
Admin: admin@example.com / password
```

## Useful Commands

```bash
composer clear
composer reset:local
composer lint
composer analyse
php artisan test
npm run build
npm run check
npm run typecheck
```

## Laravel Cloud Notes

Use Cloudflare R2 / Cloud Object Storage for uploaded files and persistent generated files. Set `FILESYSTEM_DISK=r2` (or the disk name from your Laravel Cloud Object Storage configuration). Do not rely on local storage for uploads in production.

Run cache commands during the build step and run only migrations during deploy:

```bash
# build
composer install --no-dev --optimize-autoloader
npm ci
npm run build
php artisan config:cache
php artisan event:cache
php artisan route:cache
php artisan view:cache

# deploy
php artisan migrate --force
```

Configure queue workers and the scheduler in the Laravel Cloud dashboard. Do not add Supervisor, manual crontab entries, or `php artisan queue:restart` to Cloud deploy commands.

See the `docs/` directory for environment, deployment, queue, scheduler, security, backup, and architecture notes.

Authentication rules and project auth defaults live in `docs/authentication.md`. Two-factor authentication is off by default and can be toggled on or off via `AUTH_TWO_FACTOR_ENABLED=true|false` in `.env`.
