# Nightshift Pterodactyl Theme

Nightshift is a dark, responsive Pterodactyl Panel theme fork for Panel
version 1.15.3. It keeps the existing panel, server management, console,
authentication, and the existing sidebar functionality while applying
the Nightshift command-center visual system.

## Nightshift visual system

- Graphite and midnight-blue surfaces
- Amber status accents with cyan secondary highlights
- IBM Plex Sans typography with monospace system labels
- Frosted top navigation and compact command sidebar
- Dashboard greeting, server cards with live CPU/RAM/disk meters
- Console page with a live toolbar, copy/clear actions and usage meters
- Trashcore Panels landing screen with a looping tour video and a spinning
  spring play badge that opens the full player
- Looping background ambience with a mute toggle (starts on the first tap when
  the browser blocks autoplay)
- Floating panel assistant that answers common questions (uploading files,
  console commands, backups, schedules, databases, startup variables, SFTP)
- Responsive mobile navigation and card layouts

## Alignment with Pterodactyl 1.15.3

The fork tracks Pterodactyl Panel 1.15.3. Theme work is limited to the
frontend layer and the small backend hooks the theme needs:

- `resources/scripts/**` – restyled React application (theme tokens, sidebar,
  console, dashboard, authentication screens).
- `resources/scripts/assets/css/nightshift.css` – the Nightshift visual layer.
- `resources/views/templates/wrapper.blade.php`,
  `resources/views/layouts/admin.blade.php`,
  `resources/views/admin/index.blade.php` – panel shell and admin chrome.
- `public/themes/pterodactyl/css/admin-nightshift.css` – admin area skin.
- `app/Http/Controllers/Api/Client/VpsController.php` and the `api:client.vps`
  route – the dashboard VPS overview endpoint.

Everything else, including `app/Repositories/Eloquent/DatabaseRepository.php`
and the rest of the Laravel application, is kept byte-identical to upstream
1.15.3 so security and bug fixes from Pterodactyl land unchanged.

## Version reporting

The admin dashboard, `php artisan p:info` and the update check compare the panel with
the release line Nightshift supports — `fork-panel-line` / `fork-panel-latest` in
`config/app.php`, currently the **1.15.x** line (`1.15.3`). A panel on that line
reports an up-to-date, green status while the newest upstream Pterodactyl release
(2.0.0) is shown as informational context only.

## Login flow

`/auth/login` opens the Trashcore Panels landing screen. **Get Started**
(or "Sign in") moves to `/auth/login?signin=1`, which renders the panel login
form; the browser back button returns to the landing screen.

## Installation

This archive is a full panel release. Back up the current panel before
replacing its files.

```bash
cd /var/www/pterodactyl
php artisan down

# Extract the Nightshift panel archive into this directory.
# Upload panel.tar.gz from the release output, then run:
tar -xzf panel.tar.gz

composer install --no-dev --optimize-autoloader
yarn install --frozen-lockfile
NODE_OPTIONS=--openssl-legacy-provider yarn build:production

chmod -R 755 storage/* bootstrap/cache
php artisan optimize:clear
php artisan queue:restart
php artisan up
```

Nightshift is pinned to Pterodactyl Panel 1.15.3. Do not apply this release to
another Panel version without first creating a compatible fork.

## Release builds

From the panel source directory:

```bash
chmod +x release.sh
./release.sh
```

The generated release files are:

- `release/panel.tar.gz`
- `release/panel.zip`

## Project links

- [Pterodactyl Panel documentation](https://pterodactyl.io/panel/1.0/getting_started.html)
- [Pterodactyl Wings documentation](https://pterodactyl.io/wings/1.0/installing.html)
- [Pterodactyl community guides](https://pterodactyl.io/community/about.html)

## License

Pterodactyl code is released under the [MIT License](./LICENSE.md).
Nightshift theme edits are released under the
[GNU GPLv3 License](./NightshiftLicense.md).

Nightshift is not affiliated with Pterodactyl Software or its contributors.
