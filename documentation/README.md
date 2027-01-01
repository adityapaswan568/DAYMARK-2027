# DAYMARK 2027 — Technical & Hosting Guide

**Small actions. Consistent days. A better year.**

This guide is the technical companion for the **DAYMARK 2027** standalone digital habit tracker (HTML5, CSS3, vanilla ES6+ JavaScript — no backend, database, account, subscription, build step, or external dependency).

> Looking to get started as a user?  
> Open [`../THANK-YOU.html`](../THANK-YOU.html) for your welcome card, [`../README.md`](../README.md) for the product overview, or [`../USER-MANUAL.md`](../USER-MANUAL.md) for the complete end-user manual.

---

## What's inside

- **Today dashboard** — date, greeting, completion percentage, completed/remaining counts, Perfect Day Streak, best streak, time-of-day filter, one-click completion, per-habit heatmaps (`Full View` 365-day view or compact 90-day view), and Perfect Day celebration banner.
- **Habit library** — create, edit, pause, resume, and delete habits. Boolean, numeric, and duration types. Custom schedules (daily, specific weekdays, weekly target), start/end dates, reminder times, categories, colors, icons, notes, 8 quick templates, and a 5-habit starter set.
- **Perfect Day Streak engine** — independent from the UI, evaluating only scheduled habits on local calendar dates.
- **2027 annual calendar** — full 12-month view, contribution-style intensity, clickable dates, daily habit history, missed habits, completion percentages, reflections, historical editing, and a year-long GitHub-style heatmap.
- **Insights** — real calculations for total Perfect Days, current and longest Perfect Day Streak, individual streaks, completion rate, weekly/monthly consistency, habit comparison, and annual progress. Native SVG charts.
- **Daily journal** — reflections (`What went well?`, `What could improve?`, `What prevented habit completion?`, personal notes, mood) saved locally, with entry history.
- **Appearance** — warm light theme and dark theme.
- **Data control** — namespaced versioned localStorage keys, JSON export/import with automatic pre-import backup, validation, and corruption recovery.
- **PWA** — web app manifest, service worker, offline caching, installable app icons.
- **Reminders** — in-app reminders when open, plus browser notifications where supported and permitted (honest capability detection; no false promise of background scheduling).

---

## Installation (for end users)

1. Download and extract the `daymark-2027` folder.
2. Open `index.html` in any modern browser (Chrome, Edge, Safari, Firefox).
3. That's it. Everything works locally.

For the best installable / offline experience, host the folder on any static host (see below) and open it over HTTPS, then choose **Install app / Add to Home Screen** in your browser menu.

---

## Local development

No build tools required. Because service workers require HTTP(S) (not `file://`), use any static server:

```powershell
# Python (if available on your machine)
python -m http.server 8000
```

```bash
# OR Node.js (if available on your machine)
npx serve .
```

Then open `http://localhost:8000`. Edit HTML/CSS/JS directly and refresh.

You can also open `index.html` directly via `file://`; all core features work, only service-worker offline caching is skipped by browsers on `file://`.

---

## Hosting instructions

Upload the entire folder contents (not just `index.html`) to any static hosting provider or your own web server:

- Netlify, Cloudflare Pages, GitHub Pages, Vercel static, or any shared hosting supporting static files.
- Ensure `manifest.webmanifest`, `service-worker.js`, `css/`, `js/`, and `assets/` are uploaded with correct relative paths.
- Serve over HTTPS for PWA installation and service worker caching.
- No server configuration, environment variables, or database setup needed.

---

## Data storage and backup

Data is stored in this browser's `localStorage` under versioned keys:

| Key | Contents |
| --- | --- |
| `daymark2027:v1:habits` | Habit definitions and pause ranges |
| `daymark2027:v1:logs` | Daily completions keyed by date then habit ID |
| `daymark2027:v1:reflections` | Daily journal entries |
| `daymark2027:v1:settings` | Name, theme, reminder preferences |
| `daymark2027:v1:meta` | Storage metadata (`schemaVersion`) |
| `daymark2027:v1:pre-import-backup` | Automatic snapshot before an import replaces data |

**Back up regularly:** Settings → Data backup → **Export JSON backup**. Store the downloaded JSON file somewhere safe (cloud drive, USB, etc.).

**Restore:** Settings → Data backup → **Import backup** → choose a JSON file. DAYMARK validates the file and saves an automatic backup of your current data before replacing it. If something goes wrong, use **Restore auto-backup**.

**Browser data clearing:** Clearing site data, using private/incognito mode, or switching browsers/devices removes local data unless you exported a backup.

---

## Perfect Day Streak — exact rules

Two independent streak systems run in `js/streaks.js`:

1. **Individual Habit Streak** — consecutive scheduled completions of one habit.
2. **Perfect Day Streak** — consecutive qualifying scheduled days where *every* required habit was completed.

Rules:

- Every habit scheduled for a date must be completed (numeric/duration habits must reach their target; boolean habits must be marked done).
- Unscheduled habits do not count.
- Weekly-target habits derive their scheduled weekdays from their weekly goal (e.g. `4× per week` selects 4 weekdays from the habit's weekday pool, Monday-first by default). They are evaluated on those scheduled days, not automatically complete on every day of the week.
- Rest days (zero scheduled habits) neither create a Perfect Day nor break a streak.
- An unfinished current day remains pending until the local day ends. Completing every scheduled habit today previews today's Perfect Day and includes today in the current streak.
- A missed scheduled day breaks the streak once that day has ended.
- Paused habits are excluded during their pause period (stored as explicit date ranges).
- Skipped habits are **not** completed habits.
- Future dates never count as completions.
- Dates before January 1, 2027 show a setup/upcoming-year state; no fake history is generated.
- All dates use local calendar date strings (`YYYY-MM-DD`), never UTC date parsing for "today".
- Editing history recalculates all statistics immediately.

---

## File structure

```text
daymark-2027/
├── index.html
├── manifest.webmanifest
├── service-worker.js
├── README.md              # Project overview
├── USER-MANUAL.md         # End-user guide
├── THANK-YOU.html         # Printable welcome & thank-you card
├── css/
│   ├── styles.css
│   ├── themes.css
│   └── responsive.css
├── js/
│   ├── utilities.js       # local date math, formatting, helpers
│   ├── storage.js         # versioned localStorage, validation, backup/restore
│   ├── habits.js          # scheduling and day evaluation (pure)
│   ├── streaks.js         # streak calculation engine (pure, UI-independent)
│   ├── journal.js         # reflection data model
│   ├── notifications.js   # honest reminder capability detection
│   ├── calendar.js        # calendar, heatmap, day detail
│   ├── analytics.js       # statistics and native SVG charts
│   └── app.js             # UI orchestration
├── assets/icons/          # SVG + PNG app icons (original)
└── documentation/         # Technical README, CUSTOMIZATION, PRIVACY, CHANGELOG
```

---

## Troubleshooting

| Issue | Fix |
| --- | --- |
| Data disappeared after refresh | Check you are using the same browser and URL/origin. `file://` and `http://localhost` are separate storage origins. Restore a JSON backup. |
| Import fails | Confirm the file is a DAYMARK JSON export (product `DAYMARK 2027`, `data` object). Invalid or truncated files are rejected safely. |
| App not installable | Serve over HTTPS (or `localhost`), ensure `manifest.webmanifest`, `service-worker.js`, and PNG icons are present. |
| Offline not working on first visit | Load the app once while online so the service worker can cache assets. `file://` does not support service workers. |
| Notifications don't appear | DAYMARK fires reminders while the app is open. Grant browser notification permission in Settings, and check OS/browser "Do Not Disturb" settings. Background scheduled notifications are not guaranteed on the web. |
| Storage full / write error | Export a backup, remove old logs or browser data for other sites, then retry. DAYMARK shows a toast on storage errors. |
| Theme looks wrong | Settings → Appearance → select Light or Dark explicitly. |

---

## About licensing

This digital product package **does not currently include a separate license file**. All icons and code were created for this product with no third-party libraries, fonts, or graphics bundled. The software is provided "as is" without warranty.
