#!/bin/bash
set -euo pipefail

php artisan migrate --force
