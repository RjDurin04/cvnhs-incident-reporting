# Queues

Local development starts with:

```env
QUEUE_CONNECTION=sync
```

This runs jobs immediately during the request. When you want realistic queue behavior, switch to:

```env
QUEUE_CONNECTION=database
```

Then run:

```bash
php artisan queue:work
```

For Laravel Cloud, configure background workers or managed queues in the dashboard. Do not use Supervisor on Laravel Cloud.
