/* DAYMARK 2027 — Honest reminder support (in-app + optional browser Notification) */
(function (global) {
  'use strict';

  const DM = global.Daymark = global.Daymark || {};
  const util = DM.util;
  const fired = new Set();
  let timer = null;
  let installReminderPending = false;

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
    if (perm === 'granted') return 'Permission granted. Habit alerts and a one-time Android Chrome install reminder work while DAYMARK is open.';
    if (perm === 'denied') return 'Blocked in browser settings. In-app reminders still work.';
    return 'Available on request. Includes a one-time Android Chrome install reminder.';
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

  function sendBrowser(title, body, tag) {
    if (!browserSupported() || permissionStatus() !== 'granted') return false;
    try {
      new global.Notification(title, { body: body, tag: tag || 'daymark2027-reminder' });
      return true;
    } catch (err) { /* some platforms block constructors even with permission */ }
    return false;
  }

  function isUninstalledAndroidChrome() {
    const ua = global.navigator.userAgent || '';
    const standalone = (global.matchMedia && global.matchMedia('(display-mode: standalone)').matches) ||
      global.navigator.standalone === true;
    return /Android/i.test(ua) && /Chrome\/\d+/i.test(ua) && !standalone;
  }

  function showInstallReminder() {
    const settings = DM.state && DM.state.settings;
    if (!settings || !settings.browserNotif || settings.installReminderShown ||
        installReminderPending || permissionStatus() !== 'granted' || !isUninstalledAndroidChrome()) return;

    installReminderPending = true;
    const title = 'Install DAYMARK on your phone';
    const body = 'Open Chrome’s menu ⋮ and choose Install app or Add to Home screen.';
    const serviceWorker = global.navigator.serviceWorker;
    const notify = serviceWorker && global.isSecureContext
      ? serviceWorker.ready.then(function (registration) {
          if (!registration.showNotification) return sendBrowser(title, body, 'daymark2027-install');
          return registration.showNotification(title, { body: body, tag: 'daymark2027-install' }).then(function () { return true; });
        }).catch(function () {
          return sendBrowser(title, body, 'daymark2027-install');
        })
      : Promise.resolve(sendBrowser(title, body, 'daymark2027-install'));

    Promise.resolve(notify).then(function (shown) {
      if (shown) {
        settings.installReminderShown = true;
        DM.storage.save(DM.storage.KEYS.settings, settings);
      }
    }).finally(function () {
      installReminderPending = false;
    });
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
    showInstallReminder();
    timer = global.setInterval(checkReminders, 30000);
  }

  function stop() {
    if (timer) global.clearInterval(timer);
    timer = null;
  }

  DM.notifications = {
    browserSupported, permissionStatus, statusText, requestPermission,
    checkReminders, showInstallReminder, start, stop
  };
})(window);
