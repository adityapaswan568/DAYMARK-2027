/* DAYMARK 2027 — Honest reminder support (in-app + optional browser Notification) */
(function (global) {
  'use strict';

  const DM = global.Daymark = global.Daymark || {};
  const util = DM.util;
  const fired = new Set();
  let timer = null;

  function browserSupported() {
    return ('Notification' in global) && typeof global.Notification === 'function';
  }

  function permissionStatus() {
    if (!browserSupported()) return 'unsupported';
    try { return global.Notification.permission; } catch (err) { return 'unsupported'; }
  }

  function statusText() {
    const perm = permissionStatus();
    if (!browserSupported()) return 'Browser notifications not supported here.';
    if (perm === 'granted') return 'Permission granted. Fires while DAYMARK is open.';
    if (perm === 'denied') return 'Blocked in browser settings. In-app reminders still work.';
    return 'Available on request. Fires while DAYMARK is open.';
  }

  function requestPermission() {
    if (!browserSupported()) return Promise.resolve(false);
    if (global.Notification.permission === 'granted') return Promise.resolve(true);
    if (global.Notification.permission === 'denied') return Promise.resolve(false);
    try {
      return global.Notification.requestPermission().then(function (p) { return p === 'granted'; });
    } catch (err) {
      return Promise.resolve(false);
    }
  }

  function sendBrowser(title, body) {
    if (!browserSupported() || permissionStatus() !== 'granted') return;
    try {
      new global.Notification(title, { body: body, tag: 'daymark2027-reminder' });
    } catch (err) { /* some platforms block constructors even with permission */ }
  }

  function minutesSinceMidnight() {
    const now = new Date();
    return now.getHours() * 60 + now.getMinutes();
  }

  function checkReminders() {
    const settings = DM.state && DM.state.settings;
    if (!settings || (!settings.inAppReminders && !settings.browserNotif)) return;
    const today = util.todayISO();
    const nowMin = minutesSinceMidnight();

    (DM.state.habits || []).forEach(function (habit) {
      if (!habit.reminder || habit.status !== 'active') return;
      if (!DM.habits.isScheduledOn(habit, today)) return;
      const entry = DM.habits.getEntry(DM.state.logs, today, habit.id);
      if (DM.habits.isCompleted(habit, entry) || DM.habits.isSkipped(entry)) return;

      const parts = habit.reminder.split(':').map(Number);
      const reminderMin = parts[0] * 60 + parts[1];
      // Fire within a 45-minute window after the scheduled reminder time.
      if (nowMin < reminderMin || nowMin > reminderMin + 45) return;

      const key = today + ':' + habit.id;
      if (fired.has(key)) return;
      fired.add(key);

      const title = 'DAYMARK reminder';
      const body = habit.icon + ' ' + habit.name + ' · ' + habit.reminder;
      if (settings.inAppReminders && DM.app && typeof DM.app.toast === 'function') {
        DM.app.toast(body, 'info', 7000);
      }
      if (settings.browserNotif) sendBrowser(title, body);
    });
  }

  function start() {
    if (timer) return;
    checkReminders();
    timer = global.setInterval(checkReminders, 30000);
  }

  function stop() {
    if (timer) global.clearInterval(timer);
    timer = null;
  }

  DM.notifications = {
    browserSupported, permissionStatus, statusText, requestPermission,
    checkReminders, start, stop
  };
})(window);
