/* DAYMARK 2027 — Utilities: local dates, DOM helpers, formatting */
(function (global) {
  'use strict';

  const DM = global.Daymark = global.Daymark || {};

  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'];
  const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const WEEKDAYS_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  function pad2(n) { return String(n).padStart(2, '0'); }

  function toISO(date) {
    return date.getFullYear() + '-' + pad2(date.getMonth() + 1) + '-' + pad2(date.getDate());
  }

  function parseISO(iso) {
    if (typeof iso !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
    const parts = iso.split('-').map(Number);
    const y = parts[0], m = parts[1], d = parts[2];
    const date = new Date(y, m - 1, d);
    if (date.getFullYear() !== y || date.getMonth() !== m - 1 || date.getDate() !== d) return null;
    return date;
  }

  function todayISO() { return toISO(new Date()); }

  function addDays(iso, n) {
    const d = parseISO(iso);
    if (!d) return null;
    d.setDate(d.getDate() + n);
    return toISO(d);
  }

  function diffDays(aISO, bISO) {
    const a = parseISO(aISO), b = parseISO(bISO);
    if (!a || !b) return 0;
    // UTC midnight math avoids DST drift; inputs are local calendar dates.
    return Math.round((Date.UTC(b.getFullYear(), b.getMonth(), b.getDate()) -
      Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())) / 86400000);
  }

  function weekday(iso) {
    const d = parseISO(iso);
    return d ? d.getDay() : -1;
  }

  function mondayOf(iso) {
    const d = parseISO(iso);
    if (!d) return null;
    const offset = (d.getDay() + 6) % 7;
    return addDays(iso, -offset);
  }

  function formatLongDate(iso) {
    const d = parseISO(iso);
    if (!d) return '—';
    return WEEKDAYS_SHORT[d.getDay()] + ', ' + MONTHS[d.getMonth()] + ' ' + d.getDate() + ', ' + d.getFullYear();
  }

  function formatMediumDate(iso) {
    const d = parseISO(iso);
    if (!d) return '—';
    return MONTHS_SHORT[d.getMonth()] + ' ' + d.getDate() + ', ' + d.getFullYear();
  }

  function formatShortDate(iso) {
    const d = parseISO(iso);
    if (!d) return '—';
    return MONTHS_SHORT[d.getMonth()] + ' ' + d.getDate();
  }

  function uid(prefix) {
    return (prefix || 'id') + '_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 8);
  }

  function escapeHTML(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function clamp(val, min, max) { return Math.min(max, Math.max(min, val)); }

  function roundPct(n) { return Math.round(clamp(n, 0, 100)); }

  function dateRange(startISO, endISO) {
    const out = [];
    let cur = startISO;
    let guard = 0;
    while (cur && cur <= endISO && guard < 2000) {
      out.push(cur);
      cur = addDays(cur, 1);
      guard++;
    }
    return out;
  }

  function greeting(date) {
    const h = (date || new Date()).getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  }

  function debounce(fn, ms) {
    let timer = null;
    return function () {
      const args = arguments;
      const ctx = this;
      clearTimeout(timer);
      timer = setTimeout(function () { fn.apply(ctx, args); }, ms);
    };
  }

  function downloadJSON(filename, data) {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
  }

  DM.util = {
    MONTHS, MONTHS_SHORT, WEEKDAYS_SHORT, pad2, toISO, parseISO, todayISO,
    addDays, diffDays, weekday, mondayOf, formatLongDate, formatMediumDate,
    formatShortDate, uid, escapeHTML, clamp, roundPct, dateRange, greeting,
    debounce, downloadJSON
  };
})(window);
