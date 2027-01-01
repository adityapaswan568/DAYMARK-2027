/* DAYMARK 2027 — Analytics calculations and native SVG charts */
(function (global) {
  'use strict';

  const DM = global.Daymark = global.Daymark || {};
  const util = DM.util;

  function overallCompletion(dayMap, today) {
    let scheduled = 0, completed = 0;
    Object.keys(dayMap).forEach(function (iso) {
      if (iso > today) return;
      const d = dayMap[iso];
      scheduled += d.total;
      completed += d.completed;
    });
    return {
      scheduled: scheduled,
      completed: completed,
      percent: scheduled > 0 ? util.roundPct((completed / scheduled) * 100) : 0
    };
  }

  function weeklyConsistency(dayMap, today) {
    const out = [];
    for (let i = 6; i >= 0; i--) {
      const iso = util.addDays(today, -i);
      if (!dayMap[iso]) continue;
      const d = dayMap[iso];
      out.push({
        label: util.WEEKDAYS_SHORT[util.weekday(iso)].slice(0, 2),
        fullLabel: util.formatMediumDate(iso),
        percent: d.isFuture || d.isRest ? 0 : d.percent,
        isRest: d.isRest,
        isFuture: d.isFuture,
        isPerfect: d.isPerfect
      });
    }
    const active = out.filter(function (x) { return !x.isRest && !x.isFuture; });
    const avg = active.length ? util.roundPct(active.reduce(function (s, x) { return s + x.percent; }, 0) / active.length) : 0;
    return { items: out, avg: avg };
  }

  function monthlyConsistency(dayMap, today) {
    const out = [];
    for (let w = 3; w >= 0; w--) {
      const end = util.addDays(today, -w * 7);
      const start = util.addDays(end, -6);
      let sum = 0, count = 0;
      util.dateRange(start, end).forEach(function (iso) {
        const d = dayMap[iso];
        if (!d || d.isRest || d.isFuture) return;
        sum += d.percent;
        count++;
      });
      const avg = count ? util.roundPct(sum / count) : 0;
      out.push({
        label: util.formatShortDate(start),
        fullLabel: util.formatShortDate(start) + ' – ' + util.formatShortDate(end),
        percent: avg,
        days: count
      });
    }
    const avg = out.length ? util.roundPct(out.reduce(function (s, x) { return s + x.percent; }, 0) / out.length) : 0;
    return { items: out, avg: avg };
  }

  function habitComparison(habits, logs, today) {
    const start = util.addDays(today, -29);
    return habits.map(function (h) {
      let scheduled = 0, completed = 0;
      const from = h.startDate > start ? h.startDate : start;
      const to = h.endDate && h.endDate < today ? h.endDate : today;
      if (from <= to) {
        util.dateRange(from, to).forEach(function (iso) {
          if (!DM.habits.isScheduledOn(h, iso)) return;
          scheduled++;
          if (DM.habits.isCompleted(h, DM.habits.getEntry(logs, iso, h.id))) completed++;
        });
      }
      return {
        habit: h,
        scheduled: scheduled,
        completed: completed,
        percent: scheduled > 0 ? util.roundPct((completed / scheduled) * 100) : 0
      };
    }).filter(function (x) { return x.scheduled > 0; })
      .sort(function (a, b) { return b.percent - a.percent; });
  }

  function annualPerfectByMonth(dayMap, today) {
    return util.MONTHS_SHORT.map(function (name, idx) {
      const prefix = '2027-' + util.pad2(idx + 1) + '-';
      let count = 0, ended = 0, scheduledDays = 0;
      Object.keys(dayMap).forEach(function (iso) {
        if (iso.indexOf(prefix) !== 0) return;
        const d = dayMap[iso];
        if (iso > today) return;
        if (d.total > 0) scheduledDays++;
        if (iso < today && d.isPerfect) count++;
        if (d.total > 0 && !d.isRest) ended++;
      });
      return { label: name, count: count, scheduledDays: scheduledDays, ended: ended };
    });
  }

  function barChartSVG(items, opts) {
    const config = Object.assign({
      width: 640, height: 210, padLeft: 34, padRight: 12, padTop: 20, padBottom: 34,
      max: 100, color: 'var(--accent)', showGrid: true, unit: '%'
    }, opts || {});
    if (!items.length) {
      return '<div class="empty-state"><p class="empty-title">No data yet</p><p class="empty-text">Complete scheduled habits to build real statistics.</p></div>';
    }
    const plotW = config.width - config.padLeft - config.padRight;
    const plotH = config.height - config.padTop - config.padBottom;
    const step = plotW / items.length;
    const barW = Math.min(48, step * 0.58);
    let svg = '<svg viewBox="0 0 ' + config.width + ' ' + config.height + '" role="img" aria-label="' +
      util.escapeHTML(config.ariaLabel || 'Chart') + '">';

    // grid lines
    const ticks = config.max <= 7 ? [0, Math.ceil(config.max / 2), config.max] : [0, 25, 50, 75, 100];
    ticks.forEach(function (t) {
      if (t > config.max) return;
      const y = config.padTop + plotH - (t / config.max) * plotH;
      svg += '<line x1="' + config.padLeft + '" y1="' + y.toFixed(1) + '" x2="' + (config.width - config.padRight) +
        '" y2="' + y.toFixed(1) + '" stroke="var(--chart-grid)" stroke-width="1"/>';
      svg += '<text x="' + (config.padLeft - 8) + '" y="' + (y + 4).toFixed(1) +
        '" text-anchor="end" font-size="10" fill="var(--text-3)">' + t + '</text>';
    });

    items.forEach(function (item, idx) {
      const val = item.value;
      const x = config.padLeft + idx * step + (step - barW) / 2;
      const h = config.max > 0 ? Math.max(val > 0 ? 3 : 0, (val / config.max) * plotH) : 0;
      const y = config.padTop + plotH - h;
      const fill = item.color || config.color;
      const opacity = item.muted ? 0.32 : 1;
      svg += '<rect x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + barW.toFixed(1) +
        '" height="' + h.toFixed(1) + '" rx="5" fill="' + fill + '" opacity="' + opacity + '"><title>' +
        util.escapeHTML(item.fullLabel || item.label) + ': ' + (item.display != null ? util.escapeHTML(item.display) : val + config.unit) +
        '</title></rect>';
      if (val > 0 && config.showValues) {
        svg += '<text x="' + (x + barW / 2).toFixed(1) + '" y="' + (y - 6).toFixed(1) +
          '" text-anchor="middle" font-size="10" font-weight="650" fill="var(--text-2)">' +
          util.escapeHTML(item.display != null ? item.display : val + config.unit) + '</text>';
      }
      svg += '<text x="' + (x + barW / 2).toFixed(1) + '" y="' + (config.padTop + plotH + 20) +
        '" text-anchor="middle" font-size="10.5" font-weight="600" fill="var(--text-3)">' +
        util.escapeHTML(item.label) + '</text>';
    });
    svg += '</svg>';
    return svg;
  }

  function render(analysis) {
    const today = analysis.today;
    const dayMap = analysis.days;
    const overall = overallCompletion(dayMap, today);
    const weekly = weeklyConsistency(dayMap, today);
    const monthly = monthlyConsistency(dayMap, today);
    const habits = habitComparison(analysis.habits, analysis.logs, today);
    const annual = annualPerfectByMonth(dayMap, today);

    document.getElementById('insPerfectTotal').textContent = analysis.perfect.total;
    document.getElementById('insCurrentStreak').textContent = analysis.perfect.current;
    document.getElementById('insLongestStreak').textContent = analysis.perfect.longest;
    document.getElementById('insCompletionRate').textContent = overall.percent + '%';
    document.getElementById('insCompletionMeta').textContent =
      overall.completed + ' of ' + overall.scheduled + ' scheduled habit-days completed in 2027';

    document.getElementById('weeklyAvgBadge').textContent = weekly.avg + '% avg';
    document.getElementById('weeklyChart').innerHTML = barChartSVG(
      weekly.items.map(function (x) {
        return {
          label: x.label, fullLabel: x.fullLabel, value: x.percent,
          muted: x.isRest || x.isFuture,
          color: x.isPerfect ? 'var(--heat4)' : 'var(--accent)'
        };
      }),
      { ariaLabel: 'Weekly completion percentages', showValues: true, height: 210 }
    );

    document.getElementById('monthlyAvgBadge').textContent = monthly.avg + '% avg';
    document.getElementById('monthlyChart').innerHTML = barChartSVG(
      monthly.items.map(function (x) {
        return { label: x.label, fullLabel: x.fullLabel, value: x.percent };
      }),
      { ariaLabel: 'Four-week average completion percentages', showValues: true, height: 210 }
    );

    const compareEl = document.getElementById('habitCompareList');
    if (!habits.length) {
      compareEl.innerHTML = '<div class="empty-state"><p class="empty-title">No habit activity yet</p><p class="empty-text">Create habits and log completions to compare consistency here.</p></div>';
    } else {
      compareEl.innerHTML = habits.map(function (row) {
        const c = 'var(--c-' + row.habit.color + ', var(--accent))';
        const bg = 'var(--c-' + row.habit.color + '-bg, var(--accent-soft))';
        return '<div class="compare-row">' +
          '<span class="compare-icon" style="--habit-bg:' + bg + ';--habit-color:' + c + '">' + util.escapeHTML(row.habit.icon) + '</span>' +
          '<span class="compare-name" title="' + util.escapeHTML(row.habit.name) + '">' + util.escapeHTML(row.habit.name) + '</span>' +
          '<span class="compare-track"><span class="compare-fill" style="display:block;width:' + row.percent + '%;--habit-color:' + c + '"></span></span>' +
          '<span class="compare-val">' + row.percent + '%</span>' +
          '</div>';
      }).join('');
    }

    const maxMonth = Math.max(1, annual.reduce(function (m, x) { return Math.max(m, x.count); }, 0));
    document.getElementById('annualSummary').textContent =
      annual.reduce(function (s, x) { return s + x.count; }, 0) + ' ended perfect days across 2027';
    document.getElementById('annualChart').innerHTML = barChartSVG(
      annual.map(function (x) {
        return {
          label: x.label,
          fullLabel: util.MONTHS[util.MONTHS_SHORT.indexOf(x.label)] + ' 2027',
          value: x.count,
          display: String(x.count),
          muted: x.ended === 0
        };
      }),
      { ariaLabel: 'Perfect days per month in 2027', max: maxMonth, showValues: true, height: 220, unit: ' days' }
    );
  }

  DM.analytics = {
    overallCompletion, weeklyConsistency, monthlyConsistency,
    habitComparison, annualPerfectByMonth, barChartSVG, render
  };
})(window);
