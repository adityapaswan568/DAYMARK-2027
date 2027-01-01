# Customizing DAYMARK 2027

Want to personalize your copy of the DAYMARK 2027 digital habit tracker? All customization is plain text editing — no build step required.

## 1. Brand name, tagline, and colors

- **Name / tagline:** `index.html` (brand block, page title, meta description, settings about card) and `manifest.webmanifest` (`name`, `short_name`, `description`).
- **Colors:** `css/themes.css`. Edit CSS custom properties under `html[data-theme="light"]` and `html[data-theme="dark"]`.
  - `--accent`, `--accent-soft`, `--accent-text`: primary emerald accent and tints.
  - `--bg`, `--surface`, `--border`, `--text`: base palette.
  - `--heat0` … `--heat4`: calendar heatmap intensity ramp.
  - `--c-<color>` and `--c-<color>-bg`: habit color palette (also used in charts and tags).
- **Typography:** `css/styles.css`, `body { font-family: ... }`. System fonts are used by default for offline speed and native feel. If you bundle a font locally, add `@font-face` and reference the local file — no CDN required.
- **Rounded corners / spacing:** `.card`, `.stat-card`, `.habit-card` in `css/styles.css`; layout breakpoints in `css/responsive.css`.

## 2. App icons

Replace files in `assets/icons/`:
- `icon-192.png` (192×192), `icon-512.png` (512×512), `icon.svg`, `favicon.svg`.
- Update `manifest.webmanifest` and the `<link rel="icon">` / `<link rel="apple-touch-icon">` tags in `index.html` if you rename files.
- Keep maskable-safe padding (~10% around edges) for Android adaptive icons.

If you change or add CSS/JS files, update the `APP_ASSETS` list and `CACHE_NAME` in `service-worker.js` so offline caching stays accurate. Increment `CACHE_NAME` (e.g. `daymark2027-v1-0-1`) after edits so returning users receive fresh files.

## 3. Starter habit templates

Edit `TEMPLATES` at the top of `js/app.js`. Each entry supports:
`name`, `icon`, `category`, `color`, `type` (`boolean`, `numeric`, `duration`), `target`, `unit`, `timeOfDay`, `description`, `frequency` (`daily`, `weekdays`, `weekly_target`), `weekdays` (array of 0=Sun … 6=Sat), `weeklyTarget` (1–7).

## 4. Habit categories and color names

- Categories: `store.CATEGORIES` in `js/storage.js` and the `<select id="habitCategory">` options in `index.html`.
- Colors: `store.COLORS` in `js/storage.js` and the `--c-*` variables in `css/themes.css`.

## 5. Streak behavior

`js/streaks.js` contains the pure streak engine. `js/habits.js` contains scheduling and day evaluation. They take `(habits, logs, todayISO)` and return computed results without touching the DOM.

Key constants: `YEAR_START = '2027-01-01'`, `YEAR_END = '2027-12-31'` in `js/streaks.js`. Changing the target year also requires updating date inputs in `index.html` (`min`/`max` attributes) and calendar/heatmap strings in `js/calendar.js`.

## 6. Storage namespace

`NS = 'daymark2027:v1:'` in `js/storage.js`. Increment `v1` to `v2` if you ever make an incompatible data-format change and provide a migration path for customers.

## 7. Version number

Displayed in Settings → About via `document.getElementById('appVersionText')` in `js/app.js`. Also update `documentation/CHANGELOG.md`, `THANK-YOU.html`, and `CACHE_NAME` in `service-worker.js`.

## 8. Reminder honesty

`js/notifications.js` explicitly detects `Notification` support and permission. DAYMARK never claims reliable scheduled background delivery; reminders fire while the app is open. Keep this behavior so expectations stay clear and accurate.

## 9. Customization checklist

1. Replace brand name, tagline, meta tags, and manifest strings.
2. Replace icons and update paths.
3. Adjust theme palette and fonts.
4. Update `README.md`, `USER-MANUAL.md`, `THANK-YOU.html`, and `documentation/` as needed.
5. Increment version and service-worker cache name.
6. Manually smoke-test all six pages on desktop and mobile.
7. Save a clean backup archive of your customized folder (excluding any personal JSON backups).
