# Troubleshooting

Assets not loading:

- Run `npm run build`.
- Confirm `public/build` exists after build.
- Check that `APP_URL` is correct.

Database connection errors:

- Check `DB_CONNECTION`, host, port, database, username, and password.
- Confirm the database exists.
- Confirm the PHP database extension is enabled.

Queues not processing:

- Confirm `QUEUE_CONNECTION`.
- Start `php artisan queue:work` locally.
- Configure workers in production.

Inertia page errors:

- Check controller page names against files in `resources/js/pages`.
- Run `npm run typecheck`.
