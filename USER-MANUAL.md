# DAYMARK 2027 — User Manual

**Small actions. Consistent days. A better year.**

Welcome to the **DAYMARK 2027** User Manual. This guide explains how to set up your habits, track them each day, review your progress, journal, and keep your data safe. DAYMARK runs in your browser and saves your information locally on your device.

---

## Table of Contents

1. [Getting Started](#1-getting-started)
2. [Your Daily Routine](#2-your-daily-routine)
3. [Navigation & Interface](#3-navigation--interface)
4. [Today Dashboard](#4-today-dashboard)
5. [Creating & Managing Habits](#5-creating--managing-habits)
6. [Using Habit Cards & Heatmaps](#6-using-habit-cards--heatmaps)
7. [Understanding Streaks & Perfect Days](#7-understanding-streaks--perfect-days)
8. [2027 Calendar & Annual Heatmap](#8-2027-calendar--annual-heatmap)
9. [Insights & Charts](#9-insights--charts)
10. [Daily Journal](#10-daily-journal)
11. [Settings, Theme & Reminders](#11-settings-theme--reminders)
12. [Backups, Restoring & Resetting Data](#12-backups-restoring--resetting-data)
13. [Using DAYMARK Before 2027](#13-using-daymark-before-2027)
14. [Installing as an App & Using Offline](#14-installing-as-an-app--using-offline)
15. [Mobile & Keyboard Tips](#15-mobile--keyboard-tips)
16. [Troubleshooting & FAQ](#16-troubleshooting--faq)

---

## 1. Getting Started

1. **Extract (unzip)** the downloaded DAYMARK 2027 folder to a permanent location on your computer. Keep all files and subfolders together (`css/`, `js/`, `assets/`, `manifest.webmanifest`, `service-worker.js`).
2. Open **`index.html`** in any modern web browser (Chrome, Edge, Safari, or Firefox) and bookmark it for quick daily access.
   - If you also want offline PWA caching and app-window installation, see [Section 14](#14-installing-as-an-app--using-offline).
3. Add your first habit using any of these options:
   - Click **Add habit** on the **Today** page.
   - Click **+** (quick-add button) in the top bar from any page.
   - On an empty **Today** page, click **Load starter habits** to immediately add 5 balanced sample habits: *Read 20 pages*, *Deep work*, *Move your body*, *Meditate*, and *Drink water*.
4. *(Optional)* Open **Settings** (or click **Your profile** at the bottom of the sidebar) and enter your name so the daily greeting is personalized.

No account or login is required. Once the app is open, daily tracking does not need an internet connection. Your changes save automatically in this browser.

---

## 2. Your Daily Routine

Use this simple routine to get started:

1. **Set up your habits once.** Open **Habits** and choose **Add habit**, or use the **+** button at the top of the app. Give each habit a short name, choose how often it should happen, and save it. If you want examples first, choose **Load starter habits** on an empty **Today** page.
2. **Check in during the day.** Open **Today** and find a habit card. For a yes/no habit, use its round check button. For a number or duration habit, enter your progress or use **+ / −**; reaching the target completes it.
3. **Review what is scheduled.** The **Today** progress and remaining counts include habits scheduled for today. Use the time filter to narrow the cards, or visit **Habits** to see all your habits.
4. **Reflect if you like.** Open **Journal**, select a date, and write in any prompt. Your reflection saves automatically; **Save reflection** saves it immediately.
5. **Review progress and protect your data.** Use **Calendar** or **Insights** to look back, and periodically export a JSON backup from **Settings → Data backup**.

You can change a habit later from **Habits** using its edit control. Pausing temporarily preserves past history; deleting removes the habit from live tracking and statistics.

---

## 3. Navigation & Interface

DAYMARK 2027 has **6 pages**:

- **Today** — daily dashboard and quick check-ins.
- **Habits** — full library filtered by status or category, with pause/resume controls.
- **Calendar** — 2027 monthly grid, clickable day detail editor, and full-year contribution heatmap.
- **Insights** — real completion rates, streaks, and native SVG charts.
- **Journal** — daily reflection prompts, mood tracking, and past entries.
- **Settings** — profile name, theme, JSON backup/restore, reminders, storage meter, and reset.

### Top Bar Controls
- **Date pill** — displays the current local date.
- **`+` button** — opens the **Create a habit** modal from any screen.
- **Sun / Moon button** — instantly switches between Light and Dark themes.
- **Menu button (mobile/tablet)** — opens the sidebar drawer.

### Sidebar Controls
- **Brand mark (top)** — jumps back to **Today**.
- **Perfect Day Streak card** — shows your live Perfect Day Streak from any page.
- **Profile card (bottom)** — displays your name and initial (defaults to `Your profile` / `Y`). Click it to jump straight to **Settings → Profile**.

On smaller screens (≤960px), the sidebar collapses into a slide-out drawer and a **bottom navigation bar** provides one-tap access to all 6 pages.

---

## 4. Today Dashboard

The **Today** page shows your daily progress at a glance:

1. **Greeting & Date Badge** — greets you based on local time of day (Morning / Afternoon / Evening) and your profile name.
2. **Summary Stat Cards**:
   - **Today's progress** — percentage and progress bar of scheduled habits completed today.
   - **Completed** — count of completed habits vs. total scheduled today, plus remaining count.
   - **Perfect Day Streak** — consecutive qualifying scheduled days with 100% completion.
   - **Best streak** — longest Perfect Day Streak so far, plus total ended Perfect Days in 2027.
3. **Perfect Day Banner** — appears automatically when every scheduled habit for today is completed during 2027.
4. **Controls Bar**:
   - **Full View toggle** — switches every habit card heatmap between **Full 2027** (all 365 days, ON by default) and a compact **90-day view** (OFF).
   - **Time filter (`All times`)** — filter cards by `Morning`, `Afternoon`, `Evening`, or `Anytime`.
   - **Add habit** — opens the Create Habit modal.
5. **Habit Cards List** — shows all matching habits (including paused or unscheduled ones so you can always review their heatmaps and edit them).

---

## 5. Creating & Managing Habits

Open **Habits** and choose **Add habit**, or click **+** in the top bar from any page. To create a habit:

1. Choose a template at the top of the form if you want a starting point, or fill it in yourself.
2. Enter a **Habit name**. This is the only required field.
3. Choose the **Habit type**:
   - **Boolean** for a simple done/not-done check.
   - **Numeric** for a count or quantity, such as pages or glasses.
   - **Duration** for time tracked in minutes.
4. For a numeric or duration habit, set its **Target value**. Add a **Unit label** for numeric habits if helpful (for example, `pages`).
5. Set the **Frequency** and, if needed, select weekdays or enter a weekly target. Choose a **Start date** and optional **End date**.
6. Optionally add a reminder time, category, time of day, description, color, icon, or notes.
7. Leave the status **Active** to track it, then choose **Create habit**. When editing an existing habit, the button reads **Save changes**.

The habit appears in the app and is saved automatically. You can edit any of these choices later.

### Quick Templates
When creating a new habit, the top of the modal offers **8 one-click templates**:
- Read 20 pages
- Deep work
- Move your body
- Meditate
- Drink water
- Study a skill
- Write a journal
- Save & invest

Selecting a template fills in the form for you — tweak any field before saving.

### Habit Fields

| Field | Description |
| --- | --- |
| **Icon or emoji** | Any emoji or short symbol (defaults to `✨`). |
| **Color** | Pick from 9 accent colors: emerald, blue, violet, amber, rose, teal, indigo, orange, slate. |
| **Habit name** *(required)* | Up to 60 characters. |
| **Description** | Optional note on why the habit matters (up to 240 characters). |
| **Category** | Health, Fitness, Learning, Productivity, Mindfulness, Finance, Creative, Social, or Other. |
| **Time of day** | Morning, Afternoon, Evening, or Anytime. |
| **Habit type** | **Boolean** (done / not done), **Numeric** (count/quantity with custom unit, e.g. `20 pages`), or **Duration** (target in minutes, e.g. `30 min`). |
| **Start / End date** | Controls when the habit begins (defaults to `2027-01-01`) and optionally ends. |
| **Frequency** | **Every day**, **Specific weekdays** (pick S–S buttons), or **Weekly target** (1–7 times per week). |
| **Reminder time** | Optional `HH:MM` time for in-app / browser nudges while DAYMARK is open. |
| **Status** | **Active** or **Paused**. |
| **Notes** | Personal cues, rules, or motivation (up to 500 characters). |

> **Tip on Weekly-target habits:** Choosing e.g. `4× per week` selects 4 scheduled weekdays per week from your weekday pool (Monday-first by default). Use the **weekly progress badge** on the card (`X / Y this week`) to track progress toward your weekly goal.

### Filtering & Managing Habits
On the **Habits** page:
- Use **Active / Paused / All** to filter by status.
- Use the **All categories** dropdown to filter by category.
- Click the **Pause (`⏸`) / Play (`▶`)** icon on a habit card to pause or resume it.
  - Pausing saves an explicit **pause range** so your past completed days stay intact and paused days do not break your streaks.
- Click the **Pencil** icon to edit any habit. Changes recalculate all stats immediately.
- Click the **`×`** icon to delete a habit (a confirmation dialog appears first). Logged history remains in backups, though the deleted habit no longer counts toward live stats.

---

## 6. Using Habit Cards & Heatmaps

Every habit card on **Today** and **Habits** gives you fast check-ins and a visual consistency map:

- **Large circular check button** (left side):
  - For **Boolean** habits: toggles between done and not done.
  - For **Numeric / Duration** habits: marks the full target complete (or resets to `0` if already done).
- **Badges**:
  - Current individual streak (with flame icon)
  - `Best: N` (longest individual streak)
  - `X% · 30d` (completion rate over the last 30 scheduled days in 2027)
  - Reminder time (if set)
  - Weekly progress (`X / Y this week`) for weekly-target habits
  - Context tags: `Starts Jan 1, 2027`, `2027 complete`, `Paused`, `Rest day`, or `Skipped`
- **Metric Stepper** (for Numeric and Duration habits):
  - Use **`−`** and **`+`** to adjust progress (steps by `1` for numeric, `5` for duration minutes).
  - Or type an exact number directly into the value box.
- **Per-Habit Heatmap**:
  - **Full View ON (default):** shows the entire 2027 year (Jan–Dec).
  - **Full View OFF:** shows a compact 90-day window (first 90 days of 2027 before launch, trailing 90 days during 2027, or last 90 days after 2027).
  - **Hover / Focus** any square to see its exact date and status (`Completed`, `Upcoming`, `Before start`, `Paused`, `Rest day`, `Skipped`, or `Not completed`).
  - **Click any eligible cell** to toggle completion directly from the heatmap! Cells are interactive when the date is:
    - inside 2027 (`2027-01-01` to `2027-12-31`),
    - today or earlier (never future dates),
    - scheduled for that habit, and
    - active (not paused).
  - On narrow screens, scroll the heatmap horizontally inside the card.
  - Footer shows `X / N days completed` for the displayed window.

---

## 7. Understanding Streaks & Perfect Days

DAYMARK tracks **two separate streak systems**:

1. **Individual Habit Streak** — consecutive *scheduled* days you completed a specific habit.
2. **Perfect Day Streak** — consecutive *qualifying scheduled* days where **every** required habit was completed.

### Exact Rules
- **Numeric & Duration habits** must reach (or exceed) their target to count as completed.
- **Unscheduled habits** and **rest days** (days with zero scheduled habits) neither earn a Perfect Day nor break a streak.
- **Paused habits** are excluded during their pause dates, so taking a break does not ruin your history.
- **Skipped habits** are **not** counted as completed.
- **Today is pending** until the local day ends:
  - Leaving today unfinished does **not** break yesterday's streak.
  - Finishing every scheduled habit today immediately previews today in your current streak and shows the **Perfect Day achieved** banner.
  - The **Total perfect days** stat counts ended days only.
- **Missed ended day** resets the streak.
- **Future dates** never count as completions.
- **Historical edits** (via a habit heatmap or the Calendar page) immediately recalculate all streaks, heatmaps, and charts.
- **Local time only:** DAYMARK always uses your device's local calendar date (`YYYY-MM-DD`).

---

## 8. 2027 Calendar & Annual Heatmap

The **Calendar** page gives you both monthly precision and a bird's-eye view of all 365 days in 2027:

- **Month Navigation:** Use `<` and `>` to step through January–December 2027.
- **Monthly Grid:** Each day shows its completion percentage, shading intensity (5 levels from light to full emerald), and a dot indicator for Perfect Days.
- **Day Detail Panel:** Click any date on the month grid **or** the annual heatmap to inspect:
  - Completion ring & percentage
  - Day status (`Perfect day`, `Rest day`, `Upcoming`, or `Daily history`)
  - Every scheduled habit for that date
  - Any **Journal reflection** saved for that day (if one exists)
- **Inline Editing (past & current dates):**
  - **Boolean habits:** click **Mark done** / **Done**.
  - **Numeric / Duration habits:** enter a value and click **Set**, or click **`✓`** to jump straight to the target.
  - **Skip button:** mark or unmark a habit as skipped (remember: skipped ≠ completed).
  - *Future dates are read-only and cannot be completed ahead of time.*
- **2027 Contribution View (Annual Heatmap):** Click any square to load that day in the Day Detail panel. On mobile screens, swipe horizontally inside the heatmap card.

---

## 9. Insights & Charts

The **Insights** page calculates every number directly from your actual habit logs:

- **Top Stats:** Total perfect days, Current perfect streak, Longest perfect streak, and Overall completion rate across scheduled habit-days.
- **Weekly consistency (Last 7 days):** Bar chart with your 7-day average badge.
- **Monthly momentum (Last 4 weeks):** Progress across the last four weeks with average badge.
- **Habit comparison (By habit):** Ranks/compares each habit's completion rate over the last 30 days.
- **Annual progress (2027 overview):** Monthly perfect-day totals across all 12 months.

All charts are rendered locally as native SVG — no external chart libraries are used.

---

## 10. Daily Journal

The **Journal** page helps you capture quick daily reflections alongside your habit tracking:

1. Use the **date picker** (top right) to write for today or revisit any date.
2. Pick an optional **mood**: 😄 Great, 🙂 Good, 😐 Okay, 😕 Tough, or 😞 Rough.
3. Fill in any of the four prompts:
   - **What went well?**
   - **What could improve?**
   - **What prevented habit completion?**
   - **Personal notes**
4. **Auto-save:** DAYMARK saves automatically in your browser about half a second after you stop typing. You can also click **Save reflection** to save immediately and refresh the **Your reflections** history list.
5. **Recent entries:** Shows up to your 20 most recent reflections. Click any entry card to open and edit that day.
6. **Clear:** Removes the currently selected day's reflection after confirmation.

Reflections that exist for a date in 2027 also appear inside that day's **Calendar → Day detail** panel.

---

## 11. Settings, Theme & Reminders

Open **Settings** to customize DAYMARK:

### Profile
- Enter your **Your name** (up to 40 characters). It updates your daily greeting on **Today** and your sidebar profile card live (saved automatically).

### Appearance
- Choose **Light** or **Dark** theme. You can also toggle themes anytime from the sun/moon icon in the top bar.

### Reminders
- **In-app reminders:** Shows a toast banner inside DAYMARK when a habit's scheduled reminder time arrives.
- **Browser notifications:** Optional native browser alerts. Your browser will ask for permission when you turn this on. On Android Chrome, enabling notifications also shows a one-time reminder to install DAYMARK from Chrome's menu (**Install app** / **Add to Home screen**) if it is not already installed.
- **How reminders work (honest behavior):**
  - Reminders check every 30 seconds **while DAYMARK is open**.
  - A reminder triggers once per habit per day if you have the app open within **45 minutes** after the scheduled time and the habit is still incomplete/unskipped.
  - The mobile install reminder is not an install action; choose the install option in Chrome yourself. It does not appear on desktop or inside an already-installed app.
  - Because DAYMARK is a pure static web app with no push server, background notifications when the browser is closed are not guaranteed.

### Storage
- Shows approximate local storage used by DAYMARK (out of a ~5 MB visual meter).

### About
- Displays the app name, tagline, version (`1.0.0`), local storage notice, and offline status.

---

## 12. Backups, Restoring & Resetting Data

Because all your data lives in your browser's `localStorage`, **regular backups are strongly recommended** — especially before clearing browser history, switching browsers, or changing devices.

### Export a JSON Backup
1. Go to **Settings → Data backup**.
2. Click **Export JSON backup**.
3. Save the downloaded file (`daymark-2027-backup-YYYY-MM-DD.json`) somewhere safe (cloud drive, USB, or a backup folder).
4. Settings displays the timestamp of your last export.

### Import / Restore a Backup
1. Go to **Settings → Data backup**.
2. Click **Import backup** and select a previously exported DAYMARK JSON file.
3. DAYMARK validates the file structure first. Invalid or corrupted files are safely rejected without touching your data.
4. Confirm **Replace current data?**.
5. Before replacing anything, DAYMARK automatically saves a snapshot of your current data inside the browser.

### Restore Auto-Backup (Undo an Import)
If you imported the wrong file, a **Restore auto-backup** button automatically appears in **Settings → Data backup**. Click it and confirm to revert to the data that existed right before your last import.

### Reset All Data
1. Go to **Settings → Reset data**.
2. Click **Reset all data** and confirm.
3. This permanently erases **all** DAYMARK data from this browser (habits, logs, reflections, settings, and the auto-backup snapshot). **Export a JSON backup first** if you might want your data later.

---

## 13. Using DAYMARK Before 2027

If you open DAYMARK before January 1, 2027:

- A **countdown banner** on **Today** shows how many days remain until January 1, 2027.
- You can create, customize, pause, and organize all your habits in advance.
- **No fake history** is created before January 1, 2027.
- Habit check buttons and heatmap toggles automatically unlock once local date reaches January 1, 2027.
- You can still preview the full 2027 heatmap (or the first 90 days when **Full View** is OFF) and use the **Journal** freely.

---

## 14. Installing as an App & Using Offline

DAYMARK 2027 is a Progressive Web App (PWA) with a web manifest and service worker:

1. Host the folder on any HTTPS static host (GitHub Pages, Netlify, Cloudflare Pages, Vercel, or your own server) — or serve locally at `http://localhost:8000`.
2. Open the site once while online so the service worker can cache all app files.
3. Use your browser's install option:
   - **Chrome / Edge (desktop):** Click the install icon in the address bar (or menu → *Install DAYMARK 2027*).
   - **Android (Chrome):** Menu → *Add to Home screen* / *Install app*.
   - **iOS (Safari):** Share button → *Add to Home Screen*.

After installation, DAYMARK opens in its own standalone window and continues working offline.

---

## 15. Mobile & Keyboard Tips

- **Mobile layout:** All pages fit cleanly on narrow phone screens without horizontal page scrolling. Wide heatmaps (**Today** per-habit cards and **Calendar** annual view) scroll horizontally inside their own card containers.
- **Keyboard shortcut:** Press **`Esc`** to close an open modal (**Create/Edit Habit**, **Confirm**) or the mobile sidebar drawer.
- **Heatmap keyboard accessibility:** Eligible heatmap cells can be tabbed to and toggled with `Enter` / `Space`, showing the date/status tooltip on focus.

---

## 16. Troubleshooting & FAQ

**Q: Where did my habits go after I reopened the app?**  
Make sure you are opening DAYMARK in the **exact same browser and address/origin**. Browsers store `file://` and `http://localhost:8000` (or different domains) separately. Also avoid private/incognito mode if you want data to persist. If needed, restore your JSON backup from **Settings**.

**Q: Why can't I click a habit check button or heatmap cell?**  
Check three things: (1) Is today inside 2027 (`2027-01-01` to `2027-12-31`)? (2) Is the habit active (not paused) and scheduled for that weekday/date? (3) Are you clicking a future date? Future dates are always locked.

**Q: Does skipping a habit preserve my streak?**  
No. A skipped habit is clearly labeled as **Skipped** and does **not** count as completed. To take an intentional break without breaking streaks, **Pause** the habit for that date range instead.

**Q: Why doesn't my app show "Install" or work offline?**  
Browsers block service workers on `file://` URLs. Serve the folder over `http://localhost` or HTTPS, and load it once online so assets can cache.

**Q: Why didn't a reminder pop up?**  
Check that **In-app reminders** (and/or **Browser notifications**) is turned on in **Settings**, the habit has a reminder time set and is still incomplete, and your OS/browser isn't in Do Not Disturb mode. Remember that DAYMARK must be open within 45 minutes after the reminder time.

**Q: My import failed with an error.**  
Ensure the selected file is a valid `.json` file exported from DAYMARK 2027 (not modified or truncated). Invalid files are rejected safely without erasing existing data.

**Q: Is my data ever sent to a server?**  
No. DAYMARK has no backend, analytics, or external requests. See [`documentation/PRIVACY.md`](documentation/PRIVACY.md).

**Q: Can I change the colors, starter templates, or year?**  
Yes! Everything is plain HTML, CSS, and JavaScript. See [`documentation/CUSTOMIZATION.md`](documentation/CUSTOMIZATION.md).

**Q: Can I move my data between my laptop and phone?**  
Because there is no cloud account, each browser keeps its own local storage. To move progress to another browser or device, go to **Settings → Data backup → Export JSON backup**, send that `.json` file to your other device, and use **Import backup** there.

**Q: Is there a license file?**  
No. This digital product package does not currently include a separate license file. See [`README.md`](README.md#license).

---

*Thank you for using DAYMARK 2027. Small actions. Consistent days. A better year.*
