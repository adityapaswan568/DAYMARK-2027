/* DAYMARK 2027 — 2027 annual calendar, heatmap, day detail rendering */
(function (global) {
  'use strict';

  const DM = global.Daymark = global.Daymark || {};
  const util = DM.util;
  const YEAR_START = '2027-01-01';
  const YEAR_END = '2027-12-31';

  const state = {
    month: (function () {
      const today = util.todayISO();
      if (today < YEAR_START) return 0;
      if (today > YEAR_END) return 11;
      return util.parseISO(today).getMonth();
    })(),
    selectedDate: (function () {
      const today = util.todayISO();
      if (today >= YEAR_START && today <= YEAR_END) return today;
      return null;
    })()
  };

  function levelFor(day) {
    if (day.isFuture || day.isRest) return 0;
    if (day.percent >= 100) return 4;
    if (day.percent >= 70) return 3;
    if (day.percent >= 35) return 2;
    if (day.percent > 0) return 1;
    return 0;
  }

  function renderMonth(dayMap) {
    const month = state.month;
    const firstISO = '2027-' + util.pad2(month + 1) + '-01';
    const lastDay = new Date(2027, month + 1, 0).getDate();
    const leading = util.weekday(firstISO);
    const grid = document.getElementById('calendarGrid');
    document.getElementById('calMonthLabel').textContent = util.MONTHS[month] + ' 2027';

    let html = '';
    for (let i = 0; i < leading; i++) html += '<div class="cal-cell empty" aria-hidden="true"></div>';

    for (let d = 1; d <= lastDay; d++) {
      const iso = '2027-' + util.pad2(month + 1) + '-' + util.pad2(d);
      const day = dayMap[iso];
      const cls = ['cal-cell'];
      if (day.isFuture) cls.push('future');
      if (day.isRest && !day.isFuture) cls.push('rest');
      if (day.isPerfect) cls.push('perfect');
      if (state.selectedDate === iso) cls.push('selected');
      if (levelFor(day) > 0 && !day.isPerfect) cls.push('l' + levelFor(day));

      const status = day.isFuture ? 'Future' : (day.isRest ? 'Rest day' :
        (day.isPerfect ? 'Perfect day' : day.percent + '% complete'));
      html += '<button type="button" class="' + cls.join(' ') + '" data-date="' + iso + '" ' +
        'aria-label="' + util.formatLongDate(iso) + ', ' + status + '">' +
        '<span class="cal-num">' + d + '</span>' +
        '<span class="cal-bottom">' +
        '<span class="cal-pct">' + (day.isFuture || day.isRest ? '' : day.percent + '%') + '</span>' +
        (day.isPerfect ? '<span class="cal-perfect-dot" title="Perfect day"></span>' : '') +
        '</span></button>';
    }
    const trailing = (7 - ((leading + lastDay) % 7)) % 7;
    for (let i = 0; i < trailing; i++) html += '<div class="cal-cell empty" aria-hidden="true"></div>';
    grid.innerHTML = html;
  }

  function renderHeatmap(dayMap, perfect) {
    const grid = document.getElementById('heatmapGrid');
    const monthsEl = document.getElementById('heatmapMonths');
    const leading = util.diffDays(YEAR_START, '2027-01-01'); // 0; column offset handled by weekday
    const startOffset = util.weekday(YEAR_START); // Friday = 5
    const totalDays = util.diffDays(YEAR_START, YEAR_END) + 1;
    const columns = Math.ceil((startOffset + totalDays) / 7);

    let html = '';
    for (let i = 0; i < startOffset + leading; i++) {
      html += '<span class="heat-cell pre-year" aria-hidden="true"></span>';
    }
    util.dateRange(YEAR_START, YEAR_END).forEach(function (iso) {
      const day = dayMap[iso];
      const level = levelFor(day);
      const cls = ['heat-cell'];
      if (day.isFuture) cls.push('future');
      else if (level > 0) cls.push('l' + level);
      if (state.selectedDate === iso) cls.push('selected');
      const status = day.isFuture ? 'Future' : (day.isRest ? 'Rest day' :
        (day.isPerfect ? 'Perfect day' : day.percent + '%'));
      html += '<button type="button" class="' + cls.join(' ') + '" data-date="' + iso + '" ' +
        'title="' + util.formatMediumDate(iso) + ' · ' + status + '" ' +
        'aria-label="' + util.formatMediumDate(iso) + ', ' + status + '"></button>';
    });
    const tail = columns * 7 - (startOffset + totalDays);
    for (let i = 0; i < tail; i++) html += '<span class="heat-cell pre-year" aria-hidden="true"></span>';
    grid.innerHTML = html;
    grid.style.gridTemplateColumns = 'repeat(' + columns + ', minmax(0, 1fr))';

    let monthsHTML = '';
    for (let m = 0; m < 12; m++) {
      const first = '2027-' + util.pad2(m + 1) + '-01';
      const col = Math.floor((startOffset + util.diffDays(YEAR_START, first)) / 7) + 1;
      const nextFirst = m < 11 ? '2027-' + util.pad2(m + 2) + '-01' : null;
      const span = nextFirst ? Math.max(1, Math.floor((startOffset + util.diffDays(YEAR_START, nextFirst)) / 7) + 1 - col) : (columns - col + 1);
      monthsHTML += '<span style="grid-column:' + col + ' / span ' + span + '">' + util.MONTHS_SHORT[m] + '</span>';
    }
    monthsEl.innerHTML = monthsHTML;
    monthsEl.style.gridTemplateColumns = 'repeat(' + columns + ', minmax(0, 1fr))';

    document.getElementById('heatmapSummary').textContent =
      perfect.total + ' perfect day' + (perfect.total === 1 ? '' : 's') + ' in 2027 · ' +
      'current streak ' + perfect.current + ' · best ' + perfect.longest;
  }

  function renderDetail(dayMap, reflections) {
    const empty = document.getElementById('calendarDetailEmpty');
    const body = document.getElementById('calendarDetailBody');
    const iso = state.selectedDate;
    if (!iso || !dayMap[iso]) {
      empty.hidden = false;
      body.hidden = true;
      return;
    }
    empty.hidden = true;
    body.hidden = false;

    const day = dayMap[iso];
    document.getElementById('detailEyebrow').textContent = day.isFuture ? 'Upcoming' :
      (day.isPerfect ? 'Perfect day' : (day.isRest ? 'Rest day' : 'Daily history'));
    document.getElementById('detailDate').textContent = util.formatLongDate(iso);

    const circumference = 2 * Math.PI * 15.5;
    const offset = circumference * (1 - day.percent / 100);
    document.getElementById('detailRingFill').setAttribute('stroke-dasharray', circumference.toFixed(1) + ' ' + circumference.toFixed(1));
    document.getElementById('detailRingFill').setAttribute('stroke-dashoffset', offset.toFixed(1));
    document.getElementById('detailRingText').textContent = day.percent + '%';

    let summary = '';
    if (day.isFuture) summary = 'This date is in the future. No completions are recorded.';
    else if (day.isRest) summary = 'Rest day — no habits were scheduled. Streaks are preserved.';
    else if (day.isPerfect) summary = day.completed + ' of ' + day.total + ' scheduled habits complete. Perfect Day.';
    else if (day.isPending) summary = day.completed + ' of ' + day.total + ' complete. Day still in progress.';
    else summary = day.completed + ' of ' + day.total + ' complete · ' + (day.total - day.completed) + ' missed.';
    document.getElementById('detailSummary').textContent = summary;

    const list = document.getElementById('detailHabitsList');
    if (day.scheduled.length === 0) {
      list.innerHTML = '<p class="mini-muted">No habits scheduled on this date.</p>';
    } else {
      list.innerHTML = day.scheduled.map(function (item) {
        const h = item.habit;
        const stateCls = item.done ? 'done' : (item.skipped ? 'skip' : 'miss');
        const glyph = item.done ? '✓' : (item.skipped ? '–' : '×');
        const val = h.type === 'boolean' ? '' :
          '<span class="detail-habit-val">' + (item.entry ? item.entry.value : 0) + ' / ' + h.target + (h.unit ? ' ' + util.escapeHTML(h.unit) : '') + '</span>';
        let controls = '';
        if (!day.isFuture) {
          if (h.type === 'boolean') {
            controls += '<button type="button" class="detail-edit-btn ' + (item.done ? 'active' : '') + '" ' +
              'data-action="calendar-toggle-boolean" data-date="' + iso + '" data-habit="' + h.id + '" ' +
              'title="Toggle completion">' + (item.done ? 'Done' : 'Mark done') + '</button>';
          } else {
            controls += '<input type="number" class="detail-val-input" min="0" step="any" value="' +
              (item.entry ? item.entry.value : 0) + '" data-date="' + iso + '" data-habit="' + h.id + '" aria-label="Value for ' + util.escapeHTML(h.name) + '">' +
              '<button type="button" class="detail-edit-btn" data-action="calendar-set-metric" data-date="' + iso + '" data-habit="' + h.id + '" title="Save value">Set</button>' +
              '<button type="button" class="detail-edit-btn ' + (item.done ? 'active' : '') + '" data-action="calendar-metric-complete" data-date="' + iso + '" data-habit="' + h.id + '" title="Reach target">✓</button>';
          }
          controls += '<button type="button" class="detail-edit-btn ' + (item.skipped ? 'active' : '') + '" ' +
            'data-action="calendar-toggle-skip" data-date="' + iso + '" data-habit="' + h.id + '" title="Toggle skipped">Skip</button>';
        }
        return '<div class="detail-habit-row">' +
          '<span class="detail-habit-state ' + stateCls + '">' + glyph + '</span>' +
          '<span class="detail-habit-icon">' + util.escapeHTML(h.icon) + '</span>' +
          '<span class="detail-habit-name">' + util.escapeHTML(h.name) + '</span>' + val +
          '<span class="detail-edit-controls">' + controls + '</span>' +
          '</div>';
      }).join('');
    }

    const r = reflections[iso];
    const refEl = document.getElementById('detailReflection');
    const refText = document.getElementById('detailReflectionText');
    if (DM.journal.hasContent(r)) {
      const parts = [];
      if (r.mood) parts.push('Mood: ' + DM.journal.MOODS[r.mood].emoji + ' ' + DM.journal.MOODS[r.mood].label);
      if (r.wentWell) parts.push('Went well: ' + r.wentWell);
      if (r.improve) parts.push('Improve: ' + r.improve);
      if (r.blocked) parts.push('Blocked by: ' + r.blocked);
      if (r.notes) parts.push('Notes: ' + r.notes);
      refText.textContent = parts.join('\n');
      refEl.hidden = false;
    } else {
      refEl.hidden = true;
    }
  }

  function render(data) {
    const dayMap = data.days;
    renderMonth(dayMap);
    renderHeatmap(dayMap, data.perfect);
    renderDetail(dayMap, data.reflections);
    document.getElementById('calPrevBtn').disabled = state.month <= 0;
    document.getElementById('calNextBtn').disabled = state.month >= 11;
  }

  function selectDate(iso) {
    if (!util.parseISO(iso) || iso < YEAR_START || iso > YEAR_END) return;
    state.selectedDate = iso;
    state.month = util.parseISO(iso).getMonth();
    DM.app.render();
  }

  function shiftMonth(delta) {
    const next = util.clamp(state.month + delta, 0, 11);
    if (next === state.month) return;
    state.month = next;
    DM.app.render();
  }

  DM.calendar = { state, render, selectDate, shiftMonth, levelFor };
})(window);
