/* DAYMARK 2027 — Application orchestration and UI */
(function (global) {
  'use strict';

  const DM = global.Daymark = global.Daymark || {};
  const util = DM.util;
  const store = DM.storage;
  const habitLogic = DM.habits;

  const PAGE_META = {
    today: { eyebrow: 'Today', title: 'Your day at a glance' },
    habits: { eyebrow: 'Habits', title: 'Your routines' },
    calendar: { eyebrow: 'Calendar', title: 'The whole year ahead' },
    insights: { eyebrow: 'Insights', title: 'Progress, measured honestly' },
    journal: { eyebrow: 'Journal', title: 'Daily reflections' },
    settings: { eyebrow: 'Settings', title: 'Preferences & data' }
  };

  const TEMPLATES = [
    { name: 'Read 20 pages', icon: '📚', category: 'learning', color: 'violet', type: 'numeric', target: 20, unit: 'pages', timeOfDay: 'evening', description: 'Make space for a good book every day.', frequency: 'daily' },
    { name: 'Deep work', icon: '💻', category: 'productivity', color: 'blue', type: 'duration', target: 60, unit: 'min', timeOfDay: 'morning', description: 'One focused block on your most important task.', frequency: 'weekdays', weekdays: [1, 2, 3, 4, 5] },
    { name: 'Move your body', icon: '🏃', category: 'fitness', color: 'orange', type: 'duration', target: 30, unit: 'min', timeOfDay: 'afternoon', description: 'Walk, lift, stretch, or train.', frequency: 'daily' },
    { name: 'Meditate', icon: '🧘', category: 'mindfulness', color: 'teal', type: 'duration', target: 10, unit: 'min', timeOfDay: 'morning', description: 'Ten quiet minutes to start the day.', frequency: 'daily' },
    { name: 'Drink water', icon: '💧', category: 'health', color: 'blue', type: 'numeric', target: 8, unit: 'glasses', timeOfDay: 'anytime', description: 'Stay hydrated through the day.', frequency: 'daily' },
    { name: 'Study a skill', icon: '🎯', category: 'learning', color: 'indigo', type: 'duration', target: 30, unit: 'min', timeOfDay: 'evening', description: 'Deliberate practice on something new.', frequency: 'weekly_target', weeklyTarget: 4 },
    { name: 'Write a journal', icon: '✍️', category: 'creative', color: 'rose', type: 'boolean', target: 1, unit: '', timeOfDay: 'evening', description: 'Capture a few honest lines before bed.', frequency: 'daily' },
    { name: 'Save & invest', icon: '🌱', category: 'finance', color: 'emerald', type: 'boolean', target: 1, unit: '', timeOfDay: 'morning', description: 'Review finances or automate a contribution.', frequency: 'weekly_target', weeklyTarget: 1 }
  ];

  const state = {
    habits: [],
    logs: {},
    reflections: {},
    settings: store.defaultSettings(),
    page: 'today',
    editingHabitId: null,
    habitStatusFilter: 'active',
    habitCategoryFilter: 'all',
    todayTimeFilter: 'all',
    todayHeatmapFull: true,
    journalDate: util.todayISO(),
    selectedMood: null,
    confirmCallback: null,
    analysis: null
  };
  DM.state = state;

  let journalSaveTimer = null;
  let nameSaveTimer = null;

  /* ---------- Toast & Confirm ---------- */
  function toast(message, kind, duration) {
    const stack = document.getElementById('toastStack');
    const el = document.createElement('div');
    el.className = 'toast ' + (kind || '');
    el.textContent = message;
    stack.appendChild(el);
    setTimeout(function () {
      el.classList.add('leaving');
      setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 220);
    }, duration || 3200);
  }

  function confirmDialog(title, text, callback, danger) {
    document.getElementById('confirmModalTitle').textContent = title;
    document.getElementById('confirmModalText').textContent = text;
    const okBtn = document.getElementById('confirmOkBtn');
    okBtn.textContent = danger === false ? 'Confirm' : 'Yes, proceed';
    state.confirmCallback = callback;
    document.getElementById('confirmModal').hidden = false;
    okBtn.focus();
  }

  function closeConfirm() {
    document.getElementById('confirmModal').hidden = true;
    state.confirmCallback = null;
  }

  /* ---------- Theme ---------- */
  function applyTheme(theme) {
    const resolved = theme === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', resolved);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', resolved === 'dark' ? '#101512' : '#1f7a5c');
    const iconHTML = resolved === 'dark'
      ? '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.5M12 19v2.5M4.2 4.2l1.8 1.8M18 18l1.8 1.8M2.5 12H5M19 12h2.5M4.2 19.8 6 18M18 6l1.8-1.8"/></svg>'
      : '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 1 0 9.8 9.8Z"/></svg>';
    document.getElementById('topbarThemeIcon').innerHTML = iconHTML;
    document.querySelectorAll('.theme-opt').forEach(function (b) {
      b.classList.toggle('active', b.dataset.theme === resolved);
    });
    state.settings.theme = resolved;
    store.save(store.KEYS.settings, state.settings);
  }

  function toggleTheme() {
    applyTheme(state.settings.theme === 'dark' ? 'light' : 'dark');
  }

  /* ---------- Data helpers ---------- */
  function saveHabits() { store.save(store.KEYS.habits, state.habits); }
  function saveLogs() { store.save(store.KEYS.logs, state.logs); }

  function computeAnalysis() {
    return DM.streaks.computeAll(state.habits, state.logs, util.todayISO());
  }

  function todayISO() { return util.todayISO(); }

  function inYear(iso) {
    return iso >= DM.streaks.YEAR_START && iso <= DM.streaks.YEAR_END;
  }

  function setEntry(dateISO, habitId, patch) {
    if (!state.logs[dateISO]) state.logs[dateISO] = {};
    const current = state.logs[dateISO][habitId] || { value: 0, skipped: false, updatedAt: new Date().toISOString() };
    const next = Object.assign({}, current, patch, { updatedAt: new Date().toISOString() });
    if (next.value <= 0 && !next.skipped) {
      delete state.logs[dateISO][habitId];
      if (!Object.keys(state.logs[dateISO]).length) delete state.logs[dateISO];
    } else {
      state.logs[dateISO][habitId] = next;
    }
    saveLogs();
    render();
  }

  function toggleBoolean(dateISO, habit) {
    const entry = habitLogic.getEntry(state.logs, dateISO, habit.id);
    const done = habitLogic.isCompleted(habit, entry);
    setEntry(dateISO, habit.id, { value: done ? 0 : 1, skipped: false });
  }

  function toggleCheck(dateISO, habit) {
    if (habit.type === 'boolean') {
      toggleBoolean(dateISO, habit);
      return;
    }
    const entry = habitLogic.getEntry(state.logs, dateISO, habit.id);
    const done = habitLogic.isCompleted(habit, entry);
    setMetric(dateISO, habit, done ? 0 : habit.target);
  }

  function adjustMetric(dateISO, habit, delta) {
    const entry = habitLogic.getEntry(state.logs, dateISO, habit.id);
    const step = habit.type === 'duration' ? 5 : 1;
    const cur = entry && !entry.skipped ? Number(entry.value) || 0 : 0;
    const val = util.clamp(cur + delta * step, 0, 100000);
    setEntry(dateISO, habit.id, { value: val, skipped: false });
  }

  function setMetric(dateISO, habit, raw) {
    const num = Number(raw);
    const val = Number.isFinite(num) ? util.clamp(num, 0, 100000) : 0;
    setEntry(dateISO, habit.id, { value: val, skipped: false });
  }

  function toggleSkip(dateISO, habit) {
    const entry = habitLogic.getEntry(state.logs, dateISO, habit.id);
    const skipped = !(entry && entry.skipped);
    setEntry(dateISO, habit.id, { skipped: skipped, value: skipped ? 0 : (entry ? entry.value : 0) });
  }

  /* ---------- Navigation ---------- */
  function navigate(page) {
    if (!PAGE_META[page]) return;
    state.page = page;
    document.querySelectorAll('.page').forEach(function (el) {
      el.classList.toggle('active', el.dataset.page === page);
    });
    document.querySelectorAll('.nav-item, .bottom-nav-item').forEach(function (el) {
      el.classList.toggle('active', el.dataset.page === page);
    });
    document.getElementById('topbarEyebrow').textContent = PAGE_META[page].eyebrow;
    document.getElementById('topbarTitle').textContent = PAGE_META[page].title;
    closeSidebar();
    global.scrollTo({ top: 0, behavior: 'smooth' });
    render();
  }

  function openSidebar() {
    document.getElementById('sidebar').classList.add('open');
    document.getElementById('sidebarScrim').classList.add('visible');
    document.getElementById('menuBtn').setAttribute('aria-expanded', 'true');
  }

  function closeSidebar() {
    document.getElementById('sidebar').classList.remove('open');
    document.getElementById('sidebarScrim').classList.remove('visible');
    document.getElementById('menuBtn').setAttribute('aria-expanded', 'false');
  }

  /* ---------- Render: shell ---------- */
  function renderShell(analysis) {
    const today = analysis.today;
    const d = util.parseISO(today);
    document.getElementById('topbarDateText').textContent = util.formatMediumDate(today);
    document.getElementById('footerStorageText').textContent =
      (navigator.onLine === false ? 'Offline mode' : 'Offline ready') + ' · Local storage';

    const perfect = analysis.perfect;
    document.getElementById('sidebarStreakNum').textContent = perfect.current;
    document.getElementById('sidebarStreakNote').textContent = perfect.todayProvisionalPerfect
      ? 'Today is on track for a Perfect Day.'
      : (perfect.current > 0 ? 'Keep your run alive today.' : 'Complete every scheduled habit today.');

    const profileName = String(state.settings.name || '').trim();
    document.getElementById('sidebarProfileName').textContent = profileName || 'Your profile';
    document.getElementById('sidebarProfileSub').textContent = profileName
      ? profileName + '\u2019s 2027 progress'
      : 'Your 2027 progress';
    document.getElementById('sidebarAvatar').textContent = profileName ? Array.from(profileName)[0].toUpperCase() : 'Y';
    document.getElementById('sidebarProfileBtn').title = profileName
      ? 'Edit ' + profileName + '\u2019s profile in Settings'
      : 'Set your name in Settings';
  }

  /* ---------- Render: Today ---------- */
  function renderToday(analysis) {
    const today = analysis.today;
    const evalToday = analysis.days[today] || {
      date: today, scheduled: [], total: 0, completed: 0, skipped: 0,
      percent: 0, isFuture: true, isPending: false, isRest: true,
      isPerfect: false, isMissed: false, isProvisionallyPerfect: false
    };
    const d = util.parseISO(today);
    const name = state.settings.name ? ', ' + state.settings.name.trim() : '';

    document.getElementById('greetingText').textContent = util.greeting() + name + '.';
    document.getElementById('todayDateText').textContent = util.formatLongDate(today);
    document.getElementById('todayEyebrow').textContent = today < DM.streaks.YEAR_START
      ? 'Preparing for 2027' : 'DAYMARK 2027';
    document.getElementById('heroDayNum').textContent = d.getDate();
    document.getElementById('heroMon').textContent = util.MONTHS_SHORT[d.getMonth()];

    const pct = evalToday.percent;
    document.getElementById('todayPercent').textContent = pct + '%';
    document.getElementById('todayProgressPill').textContent = evalToday.isRest ? 'Rest day' : pct + '%';
    document.getElementById('todayProgressBar').style.width = pct + '%';
    document.getElementById('todayDoneCount').textContent = evalToday.completed;
    document.getElementById('todayTotalCount').textContent = '/ ' + evalToday.total;

    let progressMeta = '';
    if (!inYear(today)) progressMeta = '2027 begins ' + util.formatMediumDate(DM.streaks.YEAR_START) + '.';
    else if (evalToday.isRest) progressMeta = 'No habits scheduled today. Rest days preserve streaks.';
    else if (evalToday.completed === evalToday.total) progressMeta = 'Every scheduled habit is complete.';
    else progressMeta = (evalToday.total - evalToday.completed) + ' remaining to complete today.';
    document.getElementById('todayProgressMeta').textContent = progressMeta;
    const fullToggle = document.getElementById('todayFullViewToggle');
    if (fullToggle) { fullToggle.classList.toggle('on', !!state.todayHeatmapFull); fullToggle.setAttribute('aria-checked', String(!!state.todayHeatmapFull)); }
    document.getElementById('todayRemainingMeta').textContent = evalToday.isRest
      ? 'Enjoy your rest day.'
      : (evalToday.total - evalToday.completed) + ' habit' + (evalToday.total - evalToday.completed === 1 ? '' : 's') + ' remaining';

    const perfect = analysis.perfect;
    document.getElementById('todayStreakValue').textContent = perfect.current;
    document.getElementById('todayBestStreakValue').textContent = perfect.longest;
    document.getElementById('todayBestStreakMeta').textContent = perfect.total + ' total Perfect Day' + (perfect.total === 1 ? '' : 's') + ' in 2027';
    document.getElementById('todayStreakMeta').textContent = perfect.todayProvisionalPerfect
      ? 'Today is complete — streak includes today.'
      : 'Complete every scheduled habit today.';

    const banner = document.getElementById('perfectBanner');
    banner.hidden = !(inYear(today) && perfect.todayProvisionalPerfect);
    if (!banner.hidden) {
      document.getElementById('perfectBannerText').textContent =
        perfect.current + ' consecutive perfect day' + (perfect.current === 1 ? '' : 's') +
        '. Small actions. Consistent days.';
      document.getElementById('perfectBannerMark').textContent = '100%';
    }

    const listEl = document.getElementById('todayHabitsList');
    const filter = state.todayTimeFilter;
    const allowed = filter === 'all' ? state.habits.slice() : state.habits.filter(function (h) {
      return h.timeOfDay === filter;
    });
    const rangeHint = document.getElementById('todayRangeHint');
    if (rangeHint) {
      rangeHint.textContent = state.todayHeatmapFull
        ? 'Full 2027'
        : (today < DM.streaks.YEAR_START ? 'First 90 days' : (today > DM.streaks.YEAR_END ? 'Last 90 days of 2027' : 'Last 3 months'));
    }

    let html = '';
    if (!inYear(today)) {
      const daysUntil = util.diffDays(today, DM.streaks.YEAR_START);
      html += '<div class="setup-banner">' +
        '<div class="setup-banner-icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/></svg></div>' +
        '<div><p class="setup-banner-title">Your 2027 starts in ' + daysUntil + ' day' + (daysUntil === 1 ? '' : 's') + '</p>' +
        '<p class="setup-banner-text">Set up your habits now. No fake history will be created before January 1, 2027.</p></div></div>';
    }

    if (!state.habits.length) {
      html += emptyState('Your 2027 starts here', 'Add your first habit or load a curated starter set. Every day you show up counts.', true);
    } else if (!allowed.length) {
      html += emptyState('Nothing in this time window', 'No habits match this time-of-day filter. Try All times.', false);
    } else {
      html += allowed.map(function (h) { return habitCardHTML(h, today, {}); }).join('');
    }
    listEl.innerHTML = html;
  }

  function emptyState(title, text, withStarter) {
    return '<div class="empty-state">' +
      '<div class="empty-icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="m5 12 4 4 10-9"/></svg></div>' +
      '<p class="empty-title">' + util.escapeHTML(title) + '</p>' +
      '<p class="empty-text">' + util.escapeHTML(text) + '</p>' +
      '<div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap">' +
      '<button type="button" class="btn btn-primary" data-action="open-add-habit">Add habit</button>' +
      (withStarter ? '<button type="button" class="btn btn-secondary" data-action="load-starters">Load starter habits</button>' : '') +
      '</div></div>';
  }

  function habitColorStyle(color) {
    return '--habit-color:var(--c-' + color + ', var(--accent));--habit-bg:var(--c-' + color + '-bg, var(--accent-soft));';
  }

  const CARD_ICONS = {
    flame: '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>',
    bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
    pencil: '<path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/>',
    x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    pause: '<rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/>',
    play: '<polygon points="6 3 20 12 6 21 6 3"/>'
  };

  function cardIcon(name, size) {
    return '<svg viewBox="0 0 24 24" width="' + size + '" height="' + size + '" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (CARD_ICONS[name] || '') + '</svg>';
  }

  function clampToYear(iso) {
    if (iso < DM.streaks.YEAR_START) return DM.streaks.YEAR_START;
    if (iso > DM.streaks.YEAR_END) return DM.streaks.YEAR_END;
    return iso;
  }

  function canEditHabitOn(habit, iso) {
    return inYear(iso) && iso <= todayISO() && habit.status === 'active' &&
      habitLogic.isScheduledOn(habit, iso) && !habitLogic.isPausedOn(habit, iso);
  }

  function habitRate30(habit, today) {
    if (today < DM.streaks.YEAR_START) return 0;
    const end = clampToYear(today);
    let scheduledDays = 0;
    let doneDays = 0;
    for (let i = 0; i < 30; i++) {
      const iso = util.addDays(end, -i);
      if (!iso || iso < DM.streaks.YEAR_START) continue;
      if (!habitLogic.isScheduledOn(habit, iso)) continue;
      scheduledDays++;
      if (habitLogic.isCompleted(habit, habitLogic.getEntry(state.logs, iso, habit.id))) doneDays++;
    }
    return scheduledDays ? Math.round((doneDays / scheduledDays) * 100) : 0;
  }

  // Default = trailing 90 days ending today (anchored to Jan 1, 2027 before launch).
  // Full View = the complete 2027 calendar so the whole year can be previewed.
  function heatmapWindow(today) {
    const full = !!state.todayHeatmapFull;
    let start, end;
    if (full) {
      start = DM.streaks.YEAR_START;
      end = DM.streaks.YEAR_END;
    } else if (today < DM.streaks.YEAR_START) {
      start = DM.streaks.YEAR_START;
      end = util.addDays(start, 89);
    } else if (today > DM.streaks.YEAR_END) {
      end = DM.streaks.YEAR_END;
      start = util.addDays(end, -89);
    } else {
      end = today;
      start = util.addDays(end, -89);
    }
    return { start: start, end: end, span: util.diffDays(start, end) + 1 };
  }

  function habitHeatmapHTML(habit, today) {
    const win = heatmapWindow(today);
    const start = win.start, end = win.end, span = win.span;
    const gridStart = util.addDays(start, -util.weekday(start));
    const gridEnd = util.addDays(end, 6 - util.weekday(end));
    const weeks = Math.ceil((util.diffDays(gridStart, gridEnd) + 1) / 7);

    let months = '';
    for (let w = 0; w < weeks; w++) {
      const colStart = util.addDays(gridStart, w * 7);
      let label = w === 0 ? util.MONTHS_SHORT[util.parseISO(start).getMonth()] : '';
      for (let d = 0; d < 7; d++) {
        const cur = util.addDays(colStart, d);
        if (cur >= start && cur <= end && util.parseISO(cur).getDate() === 1) {
          label = util.MONTHS_SHORT[util.parseISO(cur).getMonth()];
        }
      }
      months += '<div class="month-label">' + label + '</div>';
    }

    const dayLabels = util.WEEKDAYS_SHORT.map(function (d, i) {
      return '<span>' + (i % 2 === 0 ? d : '') + '</span>';
    }).join('');

    let cells = '';
    let doneCount = 0;
    let partialCount = 0;
    for (let w = 0; w < weeks; w++) {
      for (let dow = 0; dow < 7; dow++) {
        const iso = util.addDays(gridStart, w * 7 + dow);
        if (iso < start || iso > end) {
          cells += '<span class="cell empty"></span>';
          continue;
        }
        const scheduled = habitLogic.isScheduledOn(habit, iso);
        const pausedOn = habitLogic.isPausedOn(habit, iso);
        const entry = habitLogic.getEntry(state.logs, iso, habit.id);
        const isFuture = iso > today;
        const done = !isFuture && scheduled && habitLogic.isCompleted(habit, entry);
        const ratio = (!isFuture && scheduled && !done) ? habitLogic.completionRatio(habit, entry) : (done ? 1 : 0);
        const level = done ? 4 : (ratio > 0 ? Math.min(3, habitLogic.intensityLevel(ratio * 100)) : 0);
        if (done) doneCount++;
        else if (ratio > 0) partialCount++;
        const canToggle = canEditHabitOn(habit, iso);

        let status;
        if (done) status = 'Completed';
        else if (isFuture) status = 'Upcoming';
        else if (iso < habit.startDate) status = 'Before start';
        else if (pausedOn) status = 'Paused';
        else if (!scheduled) status = 'Rest day';
        else if (entry && entry.skipped) status = 'Skipped';
        else if (ratio > 0) {
          const pct = util.clamp(Math.round(ratio * 100), 1, 99);
          const unit = habit.unit ? ' ' + habit.unit : '';
          status = 'Partial \u00b7 ' + entry.value + ' / ' + habit.target + unit + ' (' + pct + '%)';
        }
        else status = 'Not completed';
        const tip = util.formatMediumDate(iso) + ' \u00b7 ' + status;

        const cls = ['cell'];
        if (level > 0) cls.push('l' + level);
        if (done) cls.push('done');
        if (iso === today) cls.push('today');
        if (isFuture) cls.push('future');
        cells += '<button type="button" class="' + cls.join(' ') + '" data-action="heatmap-toggle" data-habit="' + habit.id + '" data-date="' + iso + '"' +
          ' data-tip="' + util.escapeHTML(tip) + '" aria-label="' + util.escapeHTML(iso + ' ' + status) + '"' +
          (canToggle ? '' : ' aria-disabled="true" tabindex="-1"') + '></button>';
      }
    }

    const countText = doneCount + ' / ' + span + ' days completed' + (partialCount > 0 ? ' \u00b7 ' + partialCount + ' partial' : '');

    return '<div class="heatmap' + (state.todayHeatmapFull ? ' full' : '') + '">' +
      '<div class="heatmap-scroll">' +
        '<div class="heatmap-inner" style="--cols:' + weeks + '">' +
          '<div class="heatmap-months">' + months + '</div>' +
          '<div class="heatmap-body">' +
            '<div class="day-labels">' + dayLabels + '</div>' +
            '<div class="heat-grid">' + cells + '</div>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div class="heatmap-foot">' +
        '<span class="heatmap-count">' + countText + '</span>' +
        '<span class="legend">Less <span class="legend-swatches">' +
          '<i class="legend-swatch"></i><i class="legend-swatch s1"></i><i class="legend-swatch s2"></i><i class="legend-swatch s3"></i><i class="legend-swatch s4"></i>' +
        '</span> More</span>' +
      '</div>' +
    '</div>';
  }

  function habitCardHTML(h, dateISO, options) {
    options = options || {};
    const entry = habitLogic.getEntry(state.logs, dateISO, h.id);
    const scheduled = habitLogic.isScheduledOn(h, dateISO);
    const done = scheduled && habitLogic.isCompleted(h, entry);
    const skipped = !!(entry && entry.skipped);
    const pausedOnDate = habitLogic.isPausedOn(h, dateISO);
    const paused = h.status === 'paused' || pausedOnDate;
    const beforeYear = dateISO < DM.streaks.YEAR_START;
    const afterYear = dateISO > DM.streaks.YEAR_END;
    const canInteract = canEditHabitOn(h, dateISO);
    const streak = state.analysis.habitStreaks[h.id] || { current: 0, longest: 0, total: 0 };
    const rate = habitRate30(h, dateISO);
    const accent = 'var(--c-' + h.color + ', var(--accent))';

    const badges = [];
    badges.push('<span class="badge streak">' + cardIcon('flame', 12) + ' ' + (streak.current === 0 ? 'No streak' : streak.current + ' day streak') + '</span>');
    badges.push('<span class="badge">Best: ' + streak.longest + '</span>');
    badges.push('<span class="badge">' + rate + '% \u00b7 30d</span>');
    if (h.reminder) badges.push('<span class="badge">' + cardIcon('bell', 11) + ' ' + util.escapeHTML(h.reminder) + '</span>');
    if (h.frequency === 'weekly_target') {
      const wp = habitLogic.weeklyProgress(h, state.logs, dateISO);
      badges.push('<span class="badge week">' + wp.done + ' / ' + wp.goal + ' this week</span>');
    }
    if (beforeYear) badges.push('<span class="badge">Starts Jan 1, 2027</span>');
    if (afterYear) badges.push('<span class="badge">2027 complete</span>');
    if (paused) badges.push('<span class="badge">Paused</span>');
    else if (inYear(dateISO) && !scheduled && dateISO >= (h.startDate || DM.streaks.YEAR_START)) badges.push('<span class="badge">Rest day</span>');
    if (skipped) badges.push('<span class="badge">Skipped</span>');

    let checkTitle;
    if (canInteract) checkTitle = done ? 'Mark as not done' : 'Mark as done';
    else if (beforeYear) checkTitle = 'Available from Jan 1, 2027';
    else if (afterYear) checkTitle = '2027 is complete';
    else if (paused) checkTitle = 'Paused \u2014 resume to track';
    else if (!scheduled) checkTitle = 'Not scheduled today';
    else checkTitle = 'Not available';

    let metric = '';
    if (h.type !== 'boolean') {
      const unit = h.unit ? ' ' + util.escapeHTML(h.unit) : '';
      const val = entry && !entry.skipped ? (Number(entry.value) || 0) : 0;
      metric = '<div class="hc-metric">' +
        '<button type="button" class="hc-metric-step" data-action="metric-dec" data-habit="' + h.id + '" data-date="' + dateISO + '"' + (canInteract ? '' : ' disabled') + ' aria-label="Decrease ' + util.escapeHTML(h.name) + '">\u2212</button>' +
        '<input type="number" class="hc-metric-value" min="0" step="' + (h.type === 'duration' ? '5' : 'any') + '" value="' + val + '" data-action="metric-input" data-habit="' + h.id + '" data-date="' + dateISO + '"' + (canInteract ? '' : ' disabled') + ' aria-label="Value for ' + util.escapeHTML(h.name) + '">' +
        '<span class="hc-metric-of">/ ' + h.target + unit + '</span>' +
        '<button type="button" class="hc-metric-step" data-action="metric-inc" data-habit="' + h.id + '" data-date="' + dateISO + '"' + (canInteract ? '' : ' disabled') + ' aria-label="Increase ' + util.escapeHTML(h.name) + '">+</button>' +
        '</div>';
    }

    const actions = '<div class="habit-actions">' +
      (options.manage
        ? '<button type="button" class="icon-btn" data-action="pause-habit" data-habit="' + h.id + '" title="' + (h.status === 'paused' ? 'Resume habit' : 'Pause habit') + '" aria-label="' + (h.status === 'paused' ? 'Resume ' : 'Pause ') + util.escapeHTML(h.name) + '">' + cardIcon(h.status === 'paused' ? 'play' : 'pause', 15) + '</button>'
        : '') +
      '<button type="button" class="icon-btn" data-action="edit-habit" data-habit="' + h.id + '" title="Edit habit" aria-label="Edit ' + util.escapeHTML(h.name) + '">' + cardIcon('pencil', 15) + '</button>' +
      '<button type="button" class="icon-btn delete" data-action="delete-habit" data-habit="' + h.id + '" title="Delete habit" aria-label="Delete ' + util.escapeHTML(h.name) + '">' + cardIcon('x', 16) + '</button>' +
      '</div>';

    return '<article class="habit-card' + (paused ? ' is-paused' : '') + '" style="--accent:' + accent + '">' +
      '<div class="habit-top">' +
        '<button type="button" class="check-circle' + (done ? ' done' : '') + '" data-action="toggle-check" data-habit="' + h.id + '" data-date="' + dateISO + '"' +
          (canInteract ? '' : ' disabled') + ' aria-pressed="' + (done ? 'true' : 'false') + '" aria-label="' + util.escapeHTML((done ? 'Unmark ' : 'Mark ') + h.name + ' on ' + util.formatMediumDate(dateISO)) + '" title="' + util.escapeHTML(checkTitle) + '">' +
          '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>' +
        '</button>' +
        '<div class="habit-main">' +
          '<div class="habit-head">' +
            '<span class="habit-emoji">' + util.escapeHTML(h.icon) + '</span>' +
            '<span class="habit-title" title="' + util.escapeHTML(h.name) + '">' + util.escapeHTML(h.name) + '</span>' +
            actions +
          '</div>' +
          '<div class="badges">' + badges.join('') + '</div>' +
          metric +
        '</div>' +
      '</div>' +
      habitHeatmapHTML(h, dateISO) +
      '</article>';
  }

  /* ---------- Render: Habits management ---------- */
  function renderHabits() {
    const el = document.getElementById('habitsManageList');
    const today = todayISO();
    const filtered = state.habits.filter(function (h) {
      if (state.habitStatusFilter === 'active' && h.status !== 'active') return false;
      if (state.habitStatusFilter === 'paused' && h.status !== 'paused') return false;
      if (state.habitCategoryFilter !== 'all' && h.category !== state.habitCategoryFilter) return false;
      return true;
    });

    if (!filtered.length) {
      el.innerHTML = emptyState('No habits here', 'Create a habit or adjust your filters.', false);
      return;
    }

    el.innerHTML = filtered.map(function (h) {
      return habitCardHTML(h, today, { manage: true });
    }).join('');
  }

  /* ---------- Render: Journal ---------- */
  function renderJournal() {
    const iso = state.journalDate;
    const r = DM.journal.get(iso);
    document.getElementById('journalDatePicker').value = iso;
    document.getElementById('journalDayLabel').textContent = iso === todayISO() ? 'Today' : util.formatLongDate(iso);
    document.getElementById('journalDateHeading').textContent = util.formatMediumDate(iso);
    document.getElementById('journalWentWell').value = r.wentWell;
    document.getElementById('journalImprove').value = r.improve;
    document.getElementById('journalBlocked').value = r.blocked;
    document.getElementById('journalNotes').value = r.notes;
    state.selectedMood = r.mood;
    document.querySelectorAll('.mood-btn').forEach(function (b) {
      b.classList.toggle('active', b.dataset.mood === r.mood);
    });
    document.getElementById('journalSaveIndicator').textContent = r.updatedAt
      ? 'Last saved ' + new Date(r.updatedAt).toLocaleString()
      : 'Saved locally as you type.';

    const entries = DM.journal.recent(20);
    const list = document.getElementById('journalHistoryList');
    if (!entries.length) {
      list.innerHTML = '<div class="empty-state" style="padding:26px 14px"><p class="empty-title">No reflections yet</p><p class="empty-text">Write a few lines on any day to see your entries here.</p></div>';
      return;
    }
    list.innerHTML = entries.map(function (e) {
      const mood = e.reflection.mood ? DM.journal.MOODS[e.reflection.mood].emoji + ' ' : '';
      return '<button type="button" class="journal-entry-card" data-action="open-journal-date" data-date="' + e.date + '">' +
        '<div class="journal-entry-head"><span class="journal-entry-date">' + mood + util.formatMediumDate(e.date) + '</span>' +
        '<span class="mini-muted">' + (e.date === todayISO() ? 'Today' : '') + '</span></div>' +
        '<p class="journal-entry-preview">' + util.escapeHTML(DM.journal.preview(e.reflection)) + '</p>' +
        '</button>';
    }).join('');
  }

  function collectJournalValues() {
    return {
      wentWell: document.getElementById('journalWentWell').value,
      improve: document.getElementById('journalImprove').value,
      blocked: document.getElementById('journalBlocked').value,
      notes: document.getElementById('journalNotes').value,
      mood: state.selectedMood
    };
  }

  function scheduleJournalAutoSave() {
    clearTimeout(journalSaveTimer);
    document.getElementById('journalSaveIndicator').textContent = 'Saving...';
    journalSaveTimer = setTimeout(function () {
      DM.journal.save(state.journalDate, collectJournalValues());
      document.getElementById('journalSaveIndicator').textContent = 'Saved locally at ' +
        new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }, 500);
  }

  /* ---------- Render: Settings ---------- */
  function renderSettings() {
    document.getElementById('settingName').value = state.settings.name || '';
    document.querySelectorAll('.theme-opt').forEach(function (b) {
      b.classList.toggle('active', b.dataset.theme === state.settings.theme);
    });
    document.getElementById('inAppRemindersToggle').setAttribute('aria-checked', state.settings.inAppReminders ? 'true' : 'false');
    document.getElementById('browserNotifToggle').setAttribute('aria-checked', state.settings.browserNotif ? 'true' : 'false');
    document.getElementById('notifSupportText').textContent = DM.notifications.statusText();
    const bytes = store.storageSize();
    document.getElementById('storageUsedValue').textContent = bytes < 1024 ? bytes + ' B' : (bytes / 1024).toFixed(1) + ' KB';
    document.getElementById('storageBar').style.width = util.clamp((bytes / (5 * 1024 * 1024)) * 100, 0, 100) + '%';
    document.getElementById('storageNote').textContent = store.checkAvailable()
      ? 'Calculated from DAYMARK data in this browser.'
      : 'Storage unavailable: ' + store.lastError;
    document.getElementById('backupNote').textContent = state.settings.lastBackupAt
      ? 'Last exported ' + new Date(state.settings.lastBackupAt).toLocaleString()
      : 'No backup exported yet.';

    const actions = document.querySelector('#page-settings .settings-card:nth-child(3) .settings-actions');
    let restoreBtn = document.getElementById('restoreBackupBtn');
    if (store.hasPreImportBackup()) {
      if (!restoreBtn) {
        restoreBtn = document.createElement('button');
        restoreBtn.id = 'restoreBackupBtn';
        restoreBtn.type = 'button';
        restoreBtn.className = 'btn btn-secondary';
        restoreBtn.textContent = 'Restore auto-backup';
        actions.appendChild(restoreBtn);
      }
    } else if (restoreBtn) {
      restoreBtn.remove();
    }
    document.getElementById('appVersionText').textContent = '1.0.0';
  }

  /* ---------- Main render ---------- */
  function render() {
    const tip = document.getElementById('heat-tooltip');
    if (tip) tip.classList.remove('show');
    state.analysis = computeAnalysis();
    renderShell(state.analysis);
    if (state.page === 'today') renderToday(state.analysis);
    if (state.page === 'habits') renderHabits();
    if (state.page === 'calendar') DM.calendar.render(Object.assign({}, state.analysis, { reflections: state.reflections }));
    if (state.page === 'insights') DM.analytics.render(state.analysis);
    if (state.page === 'journal') renderJournal();
    if (state.page === 'settings') renderSettings();
  }

  /* ---------- Habit modal ---------- */
  function renderColorSwatches(selected) {
    const el = document.getElementById('colorSwatches');
    el.innerHTML = store.COLORS.map(function (c) {
      return '<button type="button" class="color-swatch ' + (c === selected ? 'active' : '') + '" ' +
        'data-color="' + c + '" style="--swatch:var(--c-' + c + ')" aria-label="' + c + '"></button>';
    }).join('');
    document.getElementById('habitColor').value = selected;
  }

  function renderTemplateChips() {
    document.getElementById('templateChips').innerHTML = TEMPLATES.map(function (t, i) {
      return '<button type="button" class="template-chip" data-template="' + i + '">' + t.icon + ' ' + util.escapeHTML(t.name) + '</button>';
    }).join('');
  }

  function syncHabitFormVisibility() {
    const type = document.getElementById('habitType').value;
    const freq = document.getElementById('habitFrequency').value;
    document.getElementById('weekdaysField').hidden = freq !== 'weekdays';
    document.getElementById('weeklyTargetField').hidden = freq !== 'weekly_target';
    document.getElementById('targetValueField').hidden = type === 'boolean';
    document.getElementById('targetUnitFieldWrap').hidden = type === 'boolean';
    document.getElementById('targetValueLabel').textContent = type === 'duration' ? 'Target minutes' : 'Target value';
    if (type === 'duration' && !document.getElementById('habitUnit').value) {
      document.getElementById('habitUnit').value = 'min';
    }
  }

  function setWeekdays(days) {
    document.querySelectorAll('.weekday-btn').forEach(function (b) {
      b.classList.toggle('active', days.includes(Number(b.dataset.day)));
    });
  }

  function getWeekdays() {
    return Array.from(document.querySelectorAll('.weekday-btn.active')).map(function (b) { return Number(b.dataset.day); }).sort();
  }

  function openHabitModal(habit) {
    state.editingHabitId = habit ? habit.id : null;
    const form = document.getElementById('habitForm');
    form.reset();
    document.getElementById('habitNameError').hidden = true;
    document.getElementById('habitModalEyebrow').textContent = habit ? 'Edit habit' : 'New habit';
    document.getElementById('habitModalTitle').textContent = habit ? 'Edit habit' : 'Create a habit';
    document.getElementById('habitFormSubmitBtn').textContent = habit ? 'Save changes' : 'Create habit';
    document.getElementById('templateRow').hidden = !!habit;

    if (habit) {
      document.getElementById('habitIcon').value = habit.icon;
      document.getElementById('habitName').value = habit.name;
      document.getElementById('habitDescription').value = habit.description;
      document.getElementById('habitCategory').value = habit.category;
      document.getElementById('habitTimeOfDay').value = habit.timeOfDay;
      document.getElementById('habitType').value = habit.type;
      document.getElementById('habitTarget').value = habit.target;
      document.getElementById('habitUnit').value = habit.unit;
      document.getElementById('habitStartDate').value = habit.startDate;
      document.getElementById('habitEndDate').value = habit.endDate || '';
      document.getElementById('habitFrequency').value = habit.frequency;
      document.getElementById('habitWeeklyTarget').value = habit.weeklyTarget || 4;
      document.getElementById('habitReminder').value = habit.reminder || '';
      document.getElementById('habitStatus').value = habit.status;
      document.getElementById('habitNotes').value = habit.notes;
      setWeekdays(habit.weekdays || [1, 2, 3, 4, 5]);
      renderColorSwatches(habit.color);
    } else {
      document.getElementById('habitIcon').value = '✨';
      document.getElementById('habitType').value = 'boolean';
      document.getElementById('habitTarget').value = 1;
      document.getElementById('habitUnit').value = '';
      document.getElementById('habitStartDate').value = DM.streaks.YEAR_START;
      document.getElementById('habitEndDate').value = '';
      document.getElementById('habitFrequency').value = 'daily';
      document.getElementById('habitWeeklyTarget').value = 4;
      document.getElementById('habitStatus').value = 'active';
      setWeekdays([1, 2, 3, 4, 5]);
      renderColorSwatches('emerald');
    }
    syncHabitFormVisibility();
    document.getElementById('habitModal').hidden = false;
    setTimeout(function () { document.getElementById('habitName').focus(); }, 40);
  }

  function closeHabitModal() {
    document.getElementById('habitModal').hidden = true;
    state.editingHabitId = null;
  }

  function applyTemplate(idx) {
    const t = TEMPLATES[idx];
    if (!t) return;
    document.getElementById('habitIcon').value = t.icon;
    document.getElementById('habitName').value = t.name;
    document.getElementById('habitDescription').value = t.description || '';
    document.getElementById('habitCategory').value = t.category;
    document.getElementById('habitColor').value = t.color;
    document.getElementById('habitTimeOfDay').value = t.timeOfDay;
    document.getElementById('habitType').value = t.type;
    document.getElementById('habitTarget').value = t.target;
    document.getElementById('habitUnit').value = t.unit || '';
    document.getElementById('habitFrequency').value = t.frequency;
    document.getElementById('habitWeeklyTarget').value = t.weeklyTarget || 4;
    setWeekdays(t.weekdays || [1, 2, 3, 4, 5]);
    renderColorSwatches(t.color);
    syncHabitFormVisibility();
  }

  function submitHabitForm(e) {
    e.preventDefault();
    const name = document.getElementById('habitName').value.trim();
    const nameError = document.getElementById('habitNameError');
    if (!name) { nameError.hidden = false; document.getElementById('habitName').focus(); return; }
    nameError.hidden = true;

    const type = document.getElementById('habitType').value;
    const frequency = document.getElementById('habitFrequency').value;
    const startDate = document.getElementById('habitStartDate').value || DM.streaks.YEAR_START;
    let endDate = document.getElementById('habitEndDate').value || null;
    if (endDate && endDate < startDate) endDate = null;
    const status = document.getElementById('habitStatus').value;
    const existing = state.editingHabitId
      ? state.habits.find(function (h) { return h.id === state.editingHabitId; })
      : null;

    let pauseRanges = existing ? (existing.pauseRanges || []).slice() : [];
    if (status === 'paused' && existing && existing.status === 'active') {
      pauseRanges.push({ start: todayISO(), end: null });
    } else if (status === 'active' && existing && existing.status === 'paused') {
      pauseRanges = pauseRanges.map(function (r) {
        if (r.end === null || r.end === undefined) {
          return r.start === todayISO() ? null : { start: r.start, end: util.addDays(todayISO(), -1) };
        }
        return r;
      }).filter(Boolean);
    } else if (status === 'paused' && pauseRanges.length === 0) {
      pauseRanges.push({ start: todayISO(), end: null });
    }

    const habit = {
      id: existing ? existing.id : util.uid('hab'),
      name: name,
      description: document.getElementById('habitDescription').value.trim(),
      icon: document.getElementById('habitIcon').value.trim() || '✨',
      category: document.getElementById('habitCategory').value,
      color: document.getElementById('habitColor').value || 'emerald',
      timeOfDay: document.getElementById('habitTimeOfDay').value,
      type: type,
      target: type === 'boolean' ? 1 : Math.max(0.01, Number(document.getElementById('habitTarget').value) || 1),
      unit: type === 'duration' ? ('min') : (document.getElementById('habitUnit').value.trim()),
      startDate: startDate,
      endDate: endDate,
      frequency: frequency,
      weekdays: frequency === 'weekdays' ? getWeekdays() : (frequency === 'weekly_target' ? getWeekdays() : []),
      weeklyTarget: Math.max(1, Math.min(7, Number(document.getElementById('habitWeeklyTarget').value) || 4)),
      reminder: document.getElementById('habitReminder').value || null,
      notes: document.getElementById('habitNotes').value.trim(),
      status: status,
      pauseRanges: pauseRanges,
      createdAt: existing ? existing.createdAt : new Date().toISOString()
    };

    if (frequency === 'weekdays' && !habit.weekdays.length) {
      toast('Select at least one weekday.', 'error');
      return;
    }

    if (existing) {
      state.habits = state.habits.map(function (h) { return h.id === existing.id ? habit : h; });
      toast('Habit updated. Statistics recalculated.', 'success');
    } else {
      state.habits.push(habit);
      toast('Habit created.', 'success');
    }
    saveHabits();
    closeHabitModal();
    render();
  }

  function loadStarters() {
    const today = todayISO();
    TEMPLATES.slice(0, 5).forEach(function (t) {
      state.habits.push({
        id: util.uid('hab'),
        name: t.name,
        description: t.description || '',
        icon: t.icon,
        category: t.category,
        color: t.color,
        timeOfDay: t.timeOfDay,
        type: t.type,
        target: t.target,
        unit: t.unit || '',
        startDate: DM.streaks.YEAR_START,
        endDate: null,
        frequency: t.frequency,
        weekdays: t.weekdays || [],
        weeklyTarget: t.weeklyTarget || 4,
        reminder: null,
        notes: '',
        status: 'active',
        pauseRanges: [],
        createdAt: new Date().toISOString()
      });
    });
    saveHabits();
    render();
    toast('5 starter habits loaded for 2027.', 'success');
  }

  function deleteHabit(id) {
    const h = state.habits.find(function (x) { return x.id === id; });
    if (!h) return;
    confirmDialog('Delete habit?', 'Delete "' + h.name + '"? Its logged history will remain in backups but will no longer count toward statistics.', function () {
      state.habits = state.habits.filter(function (x) { return x.id !== id; });
      saveHabits();
      render();
      toast('Habit deleted.', 'success');
    }, true);
  }

  function togglePauseHabit(id) {
    const h = state.habits.find(function (x) { return x.id === id; });
    if (!h) return;
    const today = todayISO();
    if (h.status === 'active') {
      h.status = 'paused';
      h.pauseRanges = (h.pauseRanges || []).concat([{ start: today, end: null }]);
      toast('"' + h.name + '" paused. Historical stats preserved.', 'success');
    } else {
      h.status = 'active';
      h.pauseRanges = (h.pauseRanges || []).map(function (r) {
        if (r.end === null || r.end === undefined) {
          return r.start === today ? null : { start: r.start, end: util.addDays(today, -1) };
        }
        return r;
      }).filter(Boolean);
      toast('"' + h.name + '" resumed.', 'success');
    }
    saveHabits();
    render();
  }

  /* ---------- Settings actions ---------- */
  function exportBackup() {
    const payload = store.exportData();
    util.downloadJSON('daymark-2027-backup-' + todayISO() + '.json', payload);
    state.settings.lastBackupAt = new Date().toISOString();
    store.save(store.KEYS.settings, state.settings);
    renderSettings();
    toast('JSON backup exported.', 'success');
  }

  function handleImportFile(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = function () {
      let parsed;
      try { parsed = JSON.parse(String(reader.result)); }
      catch (err) { toast('Invalid JSON file. Import cancelled.', 'error', 5000); return; }
      const checked = store.validateImport(parsed);
      if (!checked.ok) { toast(checked.reason, 'error', 5000); return; }
      confirmDialog('Replace current data?',
        'Importing will replace your current habits, logs, and reflections. An automatic backup of your current data is saved first.',
        function () {
          const ok = store.applyImport(checked.data, true);
          if (!ok) { toast('Could not save imported data. Check browser storage.', 'error'); return; }
          applyTheme(state.settings.theme);
          DM.calendar.state.selectedDate = inYear(todayISO()) ? todayISO() : DM.calendar.state.selectedDate;
          render();
          toast('Backup imported. Statistics recalculated.', 'success');
        }, true);
    };
    reader.onerror = function () { toast('Could not read file.', 'error'); };
    reader.readAsText(file);
  }

  function resetAllData() {
    confirmDialog('Erase all DAYMARK data?',
      'This permanently deletes all habits, completions, and journal entries in this browser. Export a backup first if you want to keep them.',
      function () {
        store.clearAll();
        applyTheme('light');
        DM.calendar.state.selectedDate = inYear(todayISO()) ? todayISO() : null;
        render();
        toast('All local data erased.', 'success');
      }, true);
  }

  function onStorageError(err) {
    toast('Storage error: ' + (err || 'Local storage is unavailable or full.'), 'error', 6000);
  }

  /* ---------- Event binding ---------- */
  function bindHeatTooltip() {
    const tip = document.getElementById('heat-tooltip');
    if (!tip) return;
    function cellFrom(target) {
      return target && target.closest ? target.closest('.habit-card .heat-grid .cell[data-tip]') : null;
    }
    function hide() { tip.classList.remove('show'); }
    function place(x, y) {
      const pad = 10;
      const rect = tip.getBoundingClientRect();
      let left = x + 12;
      let top = y - rect.height - 10;
      if (left + rect.width + pad > global.innerWidth) left = x - rect.width - 12;
      if (left < pad) left = pad;
      if (top < pad) top = y + 16;
      tip.style.left = left + 'px';
      tip.style.top = top + 'px';
    }
    document.addEventListener('mouseover', function (e) {
      const cell = cellFrom(e.target);
      if (!cell) return;
      tip.textContent = cell.getAttribute('data-tip');
      tip.classList.add('show');
      place(e.clientX, e.clientY);
    });
    document.addEventListener('mousemove', function (e) {
      if (!tip.classList.contains('show')) return;
      if (cellFrom(e.target)) place(e.clientX, e.clientY);
      else hide();
    });
    document.addEventListener('mouseout', function (e) {
      const cell = cellFrom(e.target);
      if (cell && !(e.relatedTarget && cell.contains(e.relatedTarget))) hide();
    });
    document.addEventListener('focusin', function (e) {
      const cell = cellFrom(e.target);
      if (!cell) return;
      const rect = cell.getBoundingClientRect();
      tip.textContent = cell.getAttribute('data-tip');
      tip.classList.add('show');
      place(rect.left + rect.width / 2, rect.top);
    });
    document.addEventListener('focusout', function (e) {
      if (cellFrom(e.target)) hide();
    });
    global.addEventListener('scroll', hide, true);
  }

  function bindEvents() {
    bindHeatTooltip();
    // Navigation
    document.querySelectorAll('.nav-item, .bottom-nav-item').forEach(function (btn) {
      btn.addEventListener('click', function () { navigate(btn.dataset.page); });
    });
    document.getElementById('brandHomeBtn').addEventListener('click', function () { navigate('today'); });
    document.getElementById('menuBtn').addEventListener('click', openSidebar);
    document.getElementById('sidebarCloseBtn').addEventListener('click', closeSidebar);
    document.getElementById('sidebarScrim').addEventListener('click', closeSidebar);
    document.getElementById('topbarThemeBtn').addEventListener('click', toggleTheme);
    document.getElementById('sidebarProfileBtn').addEventListener('click', function () {
      navigate('settings');
      const nameInput = document.getElementById('settingName');
      if (nameInput) setTimeout(function () { nameInput.focus(); }, 60);
    });
    document.getElementById('quickAddBtn').addEventListener('click', function () { openHabitModal(null); });

    // Add habit buttons
    ['todayAddHabitBtn', 'habitsAddBtn'].forEach(function (id) {
      document.getElementById(id).addEventListener('click', function () { openHabitModal(null); });
    });
    document.getElementById('habitModalCloseBtn').addEventListener('click', closeHabitModal);
    document.getElementById('habitModalCancelBtn').addEventListener('click', closeHabitModal);
    document.getElementById('habitModal').addEventListener('click', function (e) {
      if (e.target === this) closeHabitModal();
    });
    document.getElementById('confirmCancelBtn').addEventListener('click', closeConfirm);
    document.getElementById('confirmOkBtn').addEventListener('click', function () {
      const cb = state.confirmCallback;
      closeConfirm();
      if (typeof cb === 'function') cb();
    });
    document.getElementById('confirmModal').addEventListener('click', function (e) {
      if (e.target === this) closeConfirm();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { closeHabitModal(); closeConfirm(); closeSidebar(); }
    });

    // Modal form controls
    document.getElementById('habitForm').addEventListener('submit', submitHabitForm);
    document.getElementById('habitType').addEventListener('change', syncHabitFormVisibility);
    document.getElementById('habitFrequency').addEventListener('change', syncHabitFormVisibility);
    document.getElementById('colorSwatches').addEventListener('click', function (e) {
      const btn = e.target.closest('.color-swatch');
      if (btn) renderColorSwatches(btn.dataset.color);
    });
    document.getElementById('weekdayPicker').addEventListener('click', function (e) {
      const btn = e.target.closest('.weekday-btn');
      if (btn) btn.classList.toggle('active');
    });
    document.getElementById('templateChips').addEventListener('click', function (e) {
      const btn = e.target.closest('.template-chip');
      if (btn) applyTemplate(Number(btn.dataset.template));
    });

    // Filters
    document.getElementById('todayTimeFilter').addEventListener('change', function (e) {
      state.todayTimeFilter = e.target.value;
      renderToday(state.analysis);
    });
    function setHeatmapFull(on) {
      state.todayHeatmapFull = !!on;
      const b = document.getElementById('todayFullViewToggle');
      if (b) { b.classList.toggle('on', state.todayHeatmapFull); b.setAttribute('aria-checked', String(state.todayHeatmapFull)); }
      renderToday(state.analysis);
    }
    document.getElementById('todayFullViewToggle').addEventListener('click', function (e) {
      e.preventDefault(); e.stopPropagation();
      setHeatmapFull(!state.todayHeatmapFull);
    });
    const fullLabel = document.getElementById('todayFullViewLabel');
    if (fullLabel) fullLabel.addEventListener('click', function () { setHeatmapFull(!state.todayHeatmapFull); });
    document.getElementById('habitStatusFilter').addEventListener('click', function (e) {
      const btn = e.target.closest('.segmented-btn');
      if (!btn) return;
      state.habitStatusFilter = btn.dataset.filter;
      document.querySelectorAll('#habitStatusFilter .segmented-btn').forEach(function (b) {
        b.classList.toggle('active', b === btn);
      });
      renderHabits();
    });
    document.getElementById('habitCategoryFilter').addEventListener('change', function (e) {
      state.habitCategoryFilter = e.target.value;
      renderHabits();
    });

    // Delegated actions across Today, Habits, Calendar, empty states
    document.getElementById('mainContent').addEventListener('click', function (e) {
      const btn = e.target.closest('[data-action]');
      if (!btn || btn.tagName === 'INPUT') return;
      const action = btn.dataset.action;
      const habitId = btn.dataset.habit;
      const dateISO = btn.dataset.date;
      const habit = habitId ? state.habits.find(function (h) { return h.id === habitId; }) : null;

      if (action === 'open-add-habit') openHabitModal(null);
      else if (action === 'load-starters') loadStarters();
      else if (action === 'toggle-check' && habit) toggleCheck(dateISO, habit);
      else if (action === 'heatmap-toggle' && habit && dateISO) {
        if (btn.getAttribute('aria-disabled') !== 'true' && canEditHabitOn(habit, dateISO)) toggleCheck(dateISO, habit);
      }
      else if (action === 'toggle-boolean' && habit) toggleBoolean(dateISO, habit);
      else if (action === 'metric-inc' && habit) adjustMetric(dateISO, habit, 1);
      else if (action === 'metric-dec' && habit) adjustMetric(dateISO, habit, -1);
      else if (action === 'metric-complete' && habit) setMetric(dateISO, habit, habit.target);
      else if (action === 'toggle-skip' && habit) toggleSkip(dateISO, habit);
      else if (action === 'edit-habit' && habit) openHabitModal(habit);
      else if (action === 'delete-habit' && habit) deleteHabit(habit.id);
      else if (action === 'pause-habit' && habit) togglePauseHabit(habit.id);
      else if (action === 'open-journal-date') {
        state.journalDate = btn.dataset.date;
        navigate('journal');
      } else if (action === 'open-day' && dateISO) {
        if (inYear(dateISO)) { DM.calendar.selectDate(dateISO); navigate('calendar'); }
      } else if (action === 'calendar-toggle-boolean' && habit) toggleBoolean(dateISO, habit);
      else if (action === 'calendar-metric-complete' && habit) setMetric(dateISO, habit, habit.target);
      else if (action === 'calendar-toggle-skip' && habit) toggleSkip(dateISO, habit);
      else if (action === 'calendar-set-metric' && habit) {
        const input = btn.parentElement.querySelector('.detail-val-input');
        if (input) setMetric(dateISO, habit, input.value);
      }
    });

    document.getElementById('mainContent').addEventListener('change', function (e) {
      const el = e.target;
      if (el.dataset && el.dataset.action === 'metric-input') {
        const habit = state.habits.find(function (h) { return h.id === el.dataset.habit; });
        if (habit) setMetric(el.dataset.date, habit, el.value);
      }
    });

    // Calendar navigation & selection
    document.getElementById('calPrevBtn').addEventListener('click', function () { DM.calendar.shiftMonth(-1); });
    document.getElementById('calNextBtn').addEventListener('click', function () { DM.calendar.shiftMonth(1); });
    ['calendarGrid', 'heatmapGrid'].forEach(function (id) {
      document.getElementById(id).addEventListener('click', function (e) {
        const cell = e.target.closest('[data-date]');
        if (cell && !cell.disabled) DM.calendar.selectDate(cell.dataset.date);
      });
    });

    // Journal
    document.getElementById('journalDatePicker').addEventListener('change', function (e) {
      if (!e.target.value) return;
      state.journalDate = e.target.value;
      renderJournal();
    });
    document.getElementById('moodPicker').addEventListener('click', function (e) {
      const btn = e.target.closest('.mood-btn');
      if (!btn) return;
      state.selectedMood = state.selectedMood === btn.dataset.mood ? null : btn.dataset.mood;
      document.querySelectorAll('.mood-btn').forEach(function (b) {
        b.classList.toggle('active', b.dataset.mood === state.selectedMood);
      });
      scheduleJournalAutoSave();
    });
    ['journalWentWell', 'journalImprove', 'journalBlocked', 'journalNotes'].forEach(function (id) {
      document.getElementById(id).addEventListener('input', scheduleJournalAutoSave);
    });
    document.getElementById('journalSaveBtn').addEventListener('click', function () {
      clearTimeout(journalSaveTimer);
      DM.journal.save(state.journalDate, collectJournalValues());
      document.getElementById('journalSaveIndicator').textContent = 'Saved locally at ' +
        new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      renderJournal();
      toast('Reflection saved.', 'success');
    });
    document.getElementById('journalClearBtn').addEventListener('click', function () {
      confirmDialog('Clear this reflection?', 'Remove the journal entry for ' + util.formatMediumDate(state.journalDate) + '?', function () {
        DM.journal.remove(state.journalDate);
        renderJournal();
        toast('Reflection cleared.', 'success');
      }, true);
    });

    // Settings
    document.getElementById('settingName').addEventListener('input', function (e) {
      state.settings.name = e.target.value;
      clearTimeout(nameSaveTimer);
      nameSaveTimer = setTimeout(function () {
        store.save(store.KEYS.settings, state.settings);
        renderShell(state.analysis);
        renderToday(state.analysis);
      }, 350);
    });
    document.getElementById('themeSwitch').addEventListener('click', function (e) {
      const btn = e.target.closest('.theme-opt');
      if (btn) applyTheme(btn.dataset.theme);
    });
    document.getElementById('exportDataBtn').addEventListener('click', exportBackup);
    document.getElementById('importDataBtn').addEventListener('click', function () { document.getElementById('importFileInput').click(); });
    document.getElementById('importFileInput').addEventListener('change', function (e) {
      handleImportFile(e.target.files && e.target.files[0]);
      e.target.value = '';
    });
    document.getElementById('page-settings').addEventListener('click', function (e) {
      if (e.target && e.target.id === 'restoreBackupBtn') {
        confirmDialog('Restore automatic backup?', 'Replace current data with the backup saved before your last import?', function () {
          if (store.restorePreImportBackup()) {
            applyTheme(state.settings.theme);
            render();
            toast('Automatic backup restored.', 'success');
          } else {
            toast('Backup could not be restored.', 'error');
          }
        }, true);
      }
    });

    document.getElementById('inAppRemindersToggle').addEventListener('click', function () {
      state.settings.inAppReminders = !state.settings.inAppReminders;
      store.save(store.KEYS.settings, state.settings);
      renderSettings();
      DM.notifications.start();
      toast(state.settings.inAppReminders ? 'In-app reminders enabled.' : 'In-app reminders off.', 'success');
    });
    document.getElementById('browserNotifToggle').addEventListener('click', function () {
      if (state.settings.browserNotif) {
        state.settings.browserNotif = false;
        store.save(store.KEYS.settings, state.settings);
        renderSettings();
        toast('Browser notifications off.', 'success');
        return;
      }
      DM.notifications.requestPermission().then(function (granted) {
        if (!granted) {
          toast('Notification permission not granted. In-app reminders still work.', 'error', 5000);
          renderSettings();
          return;
        }
        state.settings.browserNotif = true;
        store.save(store.KEYS.settings, state.settings);
        renderSettings();
        DM.notifications.start();
        DM.notifications.showInstallReminder();
        toast('Browser notifications enabled while DAYMARK is open.', 'success');
      });
    });
    document.getElementById('resetDataBtn').addEventListener('click', resetAllData);
    global.addEventListener('online', renderShell.bind(null, state.analysis));
    global.addEventListener('offline', renderShell.bind(null, state.analysis));
  }

  /* ---------- Init ---------- */
  function init() {
    state.habits = store.loadHabits();
    state.logs = store.loadLogs();
    state.reflections = store.loadReflections();
    state.settings = store.loadSettings();
    renderTemplateChips();
    applyTheme(state.settings.theme);
    state.journalDate = todayISO();
    DM.calendar.state.selectedDate = inYear(todayISO()) ? todayISO() : null;
    bindEvents();
    navigate('today');
    DM.notifications.start();
    if (!store.checkAvailable()) {
      toast('Local storage is unavailable. Changes will not persist.', 'error', 7000);
    } else if (store.corruptedFound) {
      toast('Corrupted stored data was detected and safely reset.', 'error', 6000);
    }
  }

  DM.app = {
    init, render, navigate, toast, confirmDialog, onStorageError,
    toggleBoolean, toggleCheck, adjustMetric, setMetric, toggleSkip,
    openHabitModal, closeHabitModal
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
    global.addEventListener('load', function () {
      navigator.serviceWorker.register('service-worker.js').catch(function () { /* offline caching optional on file:// */ });
    });
  }
})(window);
