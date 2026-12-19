# Production setup

Build from frontend with `npm ci`, `npm run lint` and `npm run build`. Publish frontend/dist over HTTPS. Route /api, /admin and /uploads including their subpaths to backend/public/index.php with the original URI. Serve frontend assets directly and fall back to /index.html for client routes. Keep backend/app, storage, database and views outside the public document root. Persist backend/public/uploads and disable script execution there.

Use PHP 8.2+ with pdo_mysql, mbstring, fileinfo and a private, writable session.save_path. Set display_errors=Off, log_errors=On and session.cookie_secure=On for HTTPS. Use MySQL or MariaDB and set DB_HOST, DB_PORT, DB_NAME, DB_USER and DB_PASS through the process environment. Use a dedicated database account.

## Database bootstrap

Back up existing data first. For initial setup use a provisioning account with schema permissions, set DB_AUTO_SETUP=1 and supply a unique random ADMIN_INITIAL_PASSWORD through the environment. Run from the repository root with the same PHP configuration as the server.

```sh
php -r "require 'backend/app/Database.php'; App\Database::connection();"
```

An empty users table gets an admin account only when ADMIN_INITIAL_PASSWORD is set. Existing accounts keep their passwords. Rotate any previous default password in admin settings before exposing the site. Remove the bootstrap secret and run the web process with DB_AUTO_SETUP=0 and a restricted database account. This skips schema creation and sample data insertion on requests. Local development defaults to automatic setup.

## Release checks

Check /api/health and /api/site-data, refresh /customizer directly, verify an enquiry and a quote appear in the authenticated dashboard, then sign out. Check mobile navigation, WebGL fallback and WhatsApp handoff on a real phone. Configure backups, monitoring and rate limits for login and public submissions.
