# DAYMARK 2027

**A private, offline-first habit tracker for 2027.**

DAYMARK 2027 helps you build consistent routines, review your 2027 progress, and reflect on each day. It runs entirely in the browser with vanilla HTML, CSS, and JavaScript—no account, backend, database, build step, external dependencies, or network connection is required.

## Features

- **Today dashboard** — daily progress, completed and remaining habits, Perfect Day streaks, time-of-day filters, and habit heatmaps.
- **Habit management** — boolean, numeric, and duration habits; daily, weekday, and weekly-target schedules; pause ranges, reminders, categories, icons, and notes.
- **Quick setup** — eight starter templates and a ready-made five-habit starter set.
- **2027 calendar** — monthly and annual heatmaps, day details, missed habits, and historical completion editing.
- **Insights** — Perfect Days, individual and Perfect Day streaks, completion rate, weekly and monthly consistency, habit comparison, and annual progress.
- **Daily journal** — guided prompts, five moods, local auto-save, date navigation, and recent entries.
- **Themes** — warm light and dark modes with responsive desktop and mobile layouts.
- **PWA support** — installable app, app icons, manifest, and offline caching through a service worker.
- **Privacy and backups** — versioned browser `localStorage`, validated JSON export/import, and an automatic pre-import backup.

## Screens and Navigation

- **Today** — your current habits and completion status.
- **Habits** — create and manage habit definitions.
- **Calendar** — view and update 2027 history.
- **Insights** — track trends and streaks.
- **Journal** — save daily reflections.
- **Settings** — appearance, reminders, profile, and data backup.

## Run Locally

### Open directly

Keep the complete folder structure together and open [`index.html`](index.html) in a modern browser.

```text
DAYMARK-2027/
├── index.html
├── README.md
├── USER-MANUAL.md
├── THANK-YOU.html
├── css/
├── js/
├── assets/icons/
├── documentation/
├── manifest.webmanifest
└── service-worker.js
```

Core features work with `file://`. Browser storage for `file://` and `http://localhost` is separate, and browsers do not provide service-worker caching when the app is opened directly from a file.

### Run a local server

```powershell
python -m http.server 8000
```

Then open `http://localhost:8000`.

You can also use `npx serve .` if Node.js is installed.

### Install as a PWA

Serve the folder over HTTPS or `localhost`, open the app, and choose **Install app** or **Add to Home Screen** from the browser menu.

## Data and Privacy

DAYMARK stores data in this browser under the `daymark2027:v1:` localStorage namespace. There is no account or cloud sync.

- Export a JSON backup from **Settings → Data backup**.
- Imports are validated and create an automatic pre-import safety snapshot.
- Clearing browser site data or using a separate browser/profile can remove or isolate local history.
- Export backups regularly and keep them before changing devices or browsers.

See [`documentation/PRIVACY.md`](documentation/PRIVACY.md) for details.

## Project Structure

- `index.html` — application entry point.
- `css/` — base styles, themes, and responsive layouts.
- `js/` — storage, habit scheduling, streaks, calendar, analytics, journal, notifications, and UI.
- `assets/icons/` — original favicon and PWA icons.
- `manifest.webmanifest` — installable app metadata.
- `service-worker.js` — offline asset caching.
- `documentation/` — technical, customization, privacy, and release documentation.

## Documentation

| Guide | Purpose |
| --- | --- |
| [`USER-MANUAL.md`](USER-MANUAL.md) | Complete usage guide |
| [`THANK-YOU.html`](THANK-YOU.html) | Welcome and quick-start card |
| [`documentation/README.md`](documentation/README.md) | Hosting, troubleshooting, storage, and technical details |
| [`documentation/CUSTOMIZATION.md`](documentation/CUSTOMIZATION.md) | Branding and customization |
| [`documentation/PRIVACY.md`](documentation/PRIVACY.md) | Local-data and privacy behavior |
| [`documentation/CHANGELOG.md`](documentation/CHANGELOG.md) | Release history |

## Author

Created by [Aditya Paswan](https://github.com/adityapaswan568).

## License

No separate license file is included. All source code, SVG graphics, and PNG icons in this project contain no third-party libraries, frameworks, fonts, or external assets. The software is provided **"as is"** without warranty of any kind.
