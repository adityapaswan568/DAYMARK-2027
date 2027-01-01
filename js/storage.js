/* DAYMARK 2027 — Storage: namespaced versioned localStorage, validation, backup/restore */
(function (global) {
  'use strict';

  const DM = global.Daymark = global.Daymark || {};
  const util = DM.util;
  const NS = 'daymark2027:v1:';
  const KEYS = {
    habits: NS + 'habits',
    logs: NS + 'logs',
    reflections: NS + 'reflections',
    settings: NS + 'settings',
    meta: NS + 'meta',
    preImportBackup: NS + 'pre-import-backup'
  };

  const COLORS = ['emerald', 'blue', 'violet', 'amber', 'rose', 'teal', 'indigo', 'orange', 'slate'];
  const CATEGORIES = ['health', 'fitness', 'learning', 'productivity', 'mindfulness', 'finance', 'creative', 'social', 'other'];
  const TIMES = ['morning', 'afternoon', 'evening', 'anytime'];
  const TYPES = ['boolean', 'numeric', 'duration'];
  const FREQUENCIES = ['daily', 'weekdays', 'weekly_target'];
  const MOODS = ['great', 'good', 'okay', 'tough', 'rough'];

  let available = true;
  let lastError = null;

  function checkAvailable() {
    try {
      const probe = NS + 'probe';
      global.localStorage.setItem(probe, '1');
      global.localStorage.removeItem(probe);
      available = true;
      lastError = null;
    } catch (err) {
      available = false;
      lastError = err && err.message ? err.message : 'Unknown storage error';
    }
    return available;
  }

  function readRaw(key) {
    if (!checkAvailable()) return null;
    try {
      return global.localStorage.getItem(key);
    } catch (err) {
      available = false;
      lastError = err && err.message ? err.message : 'Read failed';
      return null;
    }
  }

  function writeRaw(key, text) {
    if (!checkAvailable()) return false;
    try {
      global.localStorage.setItem(key, text);
      return true;
    } catch (err) {
      available = false;
      lastError = err && err.message ? err.message : 'Write failed';
      return false;
    }
  }

  function removeRaw(key) {
    if (!checkAvailable()) return false;
    try { global.localStorage.removeItem(key); return true; } catch (err) { return false; }
  }

  function parseJSON(raw, fallback) {
    if (raw === null || raw === '') return { value: fallback, corrupted: false };
    try {
      return { value: JSON.parse(raw), corrupted: false };
    } catch (err) {
      return { value: fallback, corrupted: true };
    }
  }

  function defaultSettings() {
    return {
      name: '',
      theme: 'light',
      inAppReminders: false,
      browserNotif: false,
      installReminderShown: false,
      lastBackupAt: null
    };
  }

  function sanitizeHabit(raw) {
    if (!raw || typeof raw !== 'object') return null;
    const name = typeof raw.name === 'string' ? raw.name.trim().slice(0, 60) : '';
    if (!name) return null;

    const type = TYPES.includes(raw.type) ? raw.type : 'boolean';
    const frequency = FREQUENCIES.includes(raw.frequency) ? raw.frequency : 'daily';
    const startDate = util.parseISO(raw.startDate) ? raw.startDate : '2027-01-01';
    let endDate = util.parseISO(raw.endDate) ? raw.endDate : null;
    if (endDate && endDate < startDate) endDate = null;

    let weekdays = [];
    if (Array.isArray(raw.weekdays)) {
      weekdays = Array.from(new Set(raw.weekdays.map(Number).filter(function (d) {
        return Number.isInteger(d) && d >= 0 && d <= 6;
      }))).sort();
    }
    if (frequency === 'weekdays' && weekdays.length === 0) weekdays = [1, 2, 3, 4, 5];

    const targetNum = Number(raw.target);
    const target = Number.isFinite(targetNum) && targetNum > 0 ? targetNum : (type === 'boolean' ? 1 : 10);
    const weeklyTargetNum = Number(raw.weeklyTarget);
    const weeklyTarget = Number.isInteger(weeklyTargetNum) && weeklyTargetNum >= 1 && weeklyTargetNum <= 7 ? weeklyTargetNum : 4;

    let reminder = null;
    if (typeof raw.reminder === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(raw.reminder)) {
      reminder = raw.reminder;
    }

    const pauseRanges = [];
    if (Array.isArray(raw.pauseRanges)) {
      raw.pauseRanges.forEach(function (r) {
        if (!r || typeof r !== 'object') return;
        const start = util.parseISO(r.start) ? r.start : null;
        const end = r.end === null || r.end === undefined ? null : (util.parseISO(r.end) ? r.end : null);
        if (start && (!end || end >= start)) pauseRanges.push({ start: start, end: end });
      });
    }

    const status = raw.status === 'paused' ? 'paused' : 'active';
    if (status === 'paused' && pauseRanges.length === 0) {
      pauseRanges.push({ start: startDate <= util.todayISO() ? util.todayISO() : startDate, end: null });
    }

    return {
      id: typeof raw.id === 'string' && raw.id ? raw.id : util.uid('hab'),
      name: name,
      description: typeof raw.description === 'string' ? raw.description.slice(0, 240) : '',
      icon: typeof raw.icon === 'string' && raw.icon.trim() ? raw.icon.trim().slice(0, 8) : '✨',
      category: CATEGORIES.includes(raw.category) ? raw.category : 'other',
      color: COLORS.includes(raw.color) ? raw.color : 'emerald',
      timeOfDay: TIMES.includes(raw.timeOfDay) ? raw.timeOfDay : 'anytime',
      type: type,
      target: type === 'boolean' ? 1 : target,
      unit: typeof raw.unit === 'string' ? raw.unit.trim().slice(0, 20) : '',
      startDate: startDate,
      endDate: endDate,
      frequency: frequency,
      weekdays: frequency === 'weekdays' ? weekdays : (Array.isArray(weekdays) ? weekdays : []),
      weeklyTarget: frequency === 'weekly_target' ? weeklyTarget : (Number.isInteger(weeklyTargetNum) ? weeklyTarget : 4),
      reminder: reminder,
      notes: typeof raw.notes === 'string' ? raw.notes.slice(0, 500) : '',
      status: status,
      pauseRanges: pauseRanges,
      createdAt: typeof raw.createdAt === 'string' ? raw.createdAt : new Date().toISOString()
    };
  }

  function sanitizeLogs(raw) {
    const out = {};
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
    Object.keys(raw).forEach(function (date) {
      if (!util.parseISO(date)) return;
      const day = raw[date];
      if (!day || typeof day !== 'object' || Array.isArray(day)) return;
      const cleanDay = {};
      Object.keys(day).forEach(function (habitId) {
        const entry = day[habitId];
        if (!entry || typeof entry !== 'object') return;
        const val = Number(entry.value);
        cleanDay[habitId] = {
          value: Number.isFinite(val) && val >= 0 ? val : 0,
          skipped: !!entry.skipped,
          updatedAt: typeof entry.updatedAt === 'string' ? entry.updatedAt : new Date().toISOString()
        };
      });
      if (Object.keys(cleanDay).length) out[date] = cleanDay;
    });
    return out;
  }

  function sanitizeReflections(raw) {
    const out = {};
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
    Object.keys(raw).forEach(function (date) {
      if (!util.parseISO(date)) return;
      const r = raw[date];
      if (!r || typeof r !== 'object') return;
      const entry = {
        wentWell: typeof r.wentWell === 'string' ? r.wentWell.slice(0, 4000) : '',
        improve: typeof r.improve === 'string' ? r.improve.slice(0, 4000) : '',
        blocked: typeof r.blocked === 'string' ? r.blocked.slice(0, 4000) : '',
        notes: typeof r.notes === 'string' ? r.notes.slice(0, 8000) : '',
        mood: MOODS.includes(r.mood) ? r.mood : null,
        updatedAt: typeof r.updatedAt === 'string' ? r.updatedAt : new Date().toISOString()
      };
      if (entry.wentWell || entry.improve || entry.blocked || entry.notes || entry.mood) out[date] = entry;
    });
    return out;
  }

  function sanitizeSettings(raw) {
    const base = defaultSettings();
    if (!raw || typeof raw !== 'object') return base;
    return {
      name: typeof raw.name === 'string' ? raw.name.trim().slice(0, 40) : '',
      theme: raw.theme === 'dark' ? 'dark' : 'light',
      inAppReminders: !!raw.inAppReminders,
      browserNotif: !!raw.browserNotif,
      installReminderShown: !!raw.installReminderShown,
      lastBackupAt: typeof raw.lastBackupAt === 'string' ? raw.lastBackupAt : null
    };
  }

  function loadHabits() {
    const parsed = parseJSON(readRaw(KEYS.habits), []);
    const arr = Array.isArray(parsed.value) ? parsed.value : [];
    const seen = new Set();
    const habits = [];
    arr.forEach(function (raw) {
      const h = sanitizeHabit(raw);
      if (h && !seen.has(h.id)) { seen.add(h.id); habits.push(h); }
    });
    if (parsed.corrupted) {
      writeRaw(KEYS.habits, JSON.stringify(habits));
      DM.storage.corruptedFound = true;
    }
    return habits;
  }

  function loadLogs() {
    const parsed = parseJSON(readRaw(KEYS.logs), {});
    const logs = sanitizeLogs(parsed.value);
    if (parsed.corrupted) {
      writeRaw(KEYS.logs, JSON.stringify(logs));
      DM.storage.corruptedFound = true;
    }
    return logs;
  }

  function loadReflections() {
    const parsed = parseJSON(readRaw(KEYS.reflections), {});
    const reflections = sanitizeReflections(parsed.value);
    if (parsed.corrupted) {
      writeRaw(KEYS.reflections, JSON.stringify(reflections));
      DM.storage.corruptedFound = true;
    }
    return reflections;
  }

  function loadSettings() {
    const parsed = parseJSON(readRaw(KEYS.settings), {});
    const settings = sanitizeSettings(parsed.value);
    if (parsed.corrupted) {
      writeRaw(KEYS.settings, JSON.stringify(settings));
      DM.storage.corruptedFound = true;
    }
    return settings;
  }

  function save(key, value) {
    const ok = writeRaw(key, JSON.stringify(value));
    if (!ok && global.Daymark.app && typeof global.Daymark.app.onStorageError === 'function') {
      global.Daymark.app.onStorageError(lastError);
    }
    return ok;
  }

  function exportData() {
    return {
      product: 'DAYMARK 2027',
      schemaVersion: 1,
      exportedAt: new Date().toISOString(),
      data: {
        habits: DM.state.habits,
        logs: DM.state.logs,
        reflections: DM.state.reflections,
        settings: DM.state.settings
      }
    };
  }

  function validateImport(payload) {
    if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
      return { ok: false, reason: 'File is not a valid DAYMARK JSON object.' };
    }
    const data = payload.data && typeof payload.data === 'object' ? payload.data : payload;
    if (!Array.isArray(data.habits) && !data.logs && !data.reflections) {
      return { ok: false, reason: 'No recognizable DAYMARK data found in file.' };
    }
    if (data.habits && !Array.isArray(data.habits)) {
      return { ok: false, reason: '"habits" must be an array.' };
    }
    if (data.logs && (typeof data.logs !== 'object' || Array.isArray(data.logs))) {
      return { ok: false, reason: '"logs" must be an object keyed by date.' };
    }
    if (data.reflections && (typeof data.reflections !== 'object' || Array.isArray(data.reflections))) {
      return { ok: false, reason: '"reflections" must be an object keyed by date.' };
    }
    return { ok: true, data: data };
  }

  function createPreImportBackup() {
    const snapshot = {
      product: 'DAYMARK 2027',
      schemaVersion: 1,
      exportedAt: new Date().toISOString(),
      automaticBackup: true,
      data: {
        habits: DM.state.habits,
        logs: DM.state.logs,
        reflections: DM.state.reflections,
        settings: DM.state.settings
      }
    };
    return writeRaw(KEYS.preImportBackup, JSON.stringify(snapshot));
  }

  function hasPreImportBackup() {
    return readRaw(KEYS.preImportBackup) !== null;
  }

  function restorePreImportBackup() {
    const parsed = parseJSON(readRaw(KEYS.preImportBackup), null);
    if (!parsed.value || !parsed.value.data) return false;
    const checked = validateImport(parsed.value);
    if (!checked.ok) return false;
    return applyImport(checked.data, false);
  }

  function applyImport(data, writeBackup) {
    const habits = (data.habits || []).map(sanitizeHabit).filter(Boolean);
    const seen = new Set();
    const uniqueHabits = habits.filter(function (h) {
      if (seen.has(h.id)) return false;
      seen.add(h.id);
      return true;
    });
    const logs = sanitizeLogs(data.logs || {});
    const reflections = sanitizeReflections(data.reflections || {});
    const settings = sanitizeSettings(data.settings || {});

    if (writeBackup) createPreImportBackup();

    const ok1 = save(KEYS.habits, uniqueHabits);
    const ok2 = save(KEYS.logs, logs);
    const ok3 = save(KEYS.reflections, reflections);
    const ok4 = save(KEYS.settings, settings);
    if (!(ok1 && ok2 && ok3 && ok4)) return false;

    DM.state.habits = uniqueHabits;
    DM.state.logs = logs;
    DM.state.reflections = reflections;
    DM.state.settings = settings;
    return true;
  }

  function clearAll() {
    Object.keys(KEYS).forEach(function (k) { removeRaw(KEYS[k]); });
    DM.state.habits = [];
    DM.state.logs = {};
    DM.state.reflections = {};
    DM.state.settings = defaultSettings();
  }

  function storageSize() {
    let total = 0;
    Object.keys(KEYS).forEach(function (k) {
      const v = readRaw(KEYS[k]);
      if (v) total += k.length + v.length;
    });
    return total * 2; // approximate UTF-16 bytes
  }

  DM.storage = {
    KEYS, COLORS, CATEGORIES, TIMES, TYPES, FREQUENCIES, MOODS,
    corruptedFound: false,
    checkAvailable, loadHabits, loadLogs, loadReflections, loadSettings,
    save, defaultSettings, sanitizeHabit, sanitizeLogs, sanitizeReflections,
    exportData, validateImport, applyImport, createPreImportBackup,
    hasPreImportBackup, restorePreImportBackup, clearAll, storageSize,
    get lastError() { return lastError; }
  };
})(window);
