/* DAYMARK 2027 — Habit scheduling and evaluation (pure logic, no UI) */
(function (global) {
  'use strict';

  const DM = global.Daymark = global.Daymark || {};
  const util = DM.util;
  const MON_FIRST = [1, 2, 3, 4, 5, 6, 0];

  function isPausedOn(habit, iso) {
    if (!Array.isArray(habit.pauseRanges)) return habit.status === 'paused';
    return habit.pauseRanges.some(function (r) {
      if (!r || !util.parseISO(r.start)) return false;
      const end = util.parseISO(r.end) ? r.end : '9999-12-31';
      return iso >= r.start && iso <= end;
    });
  }

  // Weekly target selects N weekdays per week from the habit's weekday pool
  // (defaults Mon..Sun). Thus weekly-target habits have explicit scheduled days
  // derived from their weekly goal, rather than counting as complete every day.
  function weeklyTargetWeekdays(habit) {
    const pool = Array.isArray(habit.weekdays) && habit.weekdays.length
      ? MON_FIRST.filter(function (d) { return habit.weekdays.includes(d); })
      : MON_FIRST.slice();
    const n = util.clamp(Number(habit.weeklyTarget) || 4, 1, 7);
    return pool.slice(0, Math.min(n, pool.length));
  }

  function isScheduledOn(habit, iso) {
    if (!util.parseISO(iso)) return false;
    if (iso < habit.startDate) return false;
    if (habit.endDate && iso > habit.endDate) return false;
    if (isPausedOn(habit, iso)) return false;

    const dow = util.weekday(iso);
    if (habit.frequency === 'daily') return true;
    if (habit.frequency === 'weekdays') return Array.isArray(habit.weekdays) && habit.weekdays.includes(dow);
    if (habit.frequency === 'weekly_target') return weeklyTargetWeekdays(habit).includes(dow);
    return false;
  }

  function getEntry(logs, iso, habitId) {
    const day = logs && logs[iso];
    return day && day[habitId] ? day[habitId] : null;
  }

  function isCompleted(habit, entry) {
    if (!entry || entry.skipped) return false;
    const value = Number(entry.value) || 0;
    if (habit.type === 'boolean') return value >= 1;
    return value + 1e-9 >= Number(habit.target || 1);
  }

  function isSkipped(entry) { return !!(entry && entry.skipped); }

  function completionRatio(habit, entry) {
    if (!entry || entry.skipped) return 0;
    const value = Number(entry.value) || 0;
    if (value <= 0) return 0;
    if (habit.type === 'boolean') return value >= 1 ? 1 : 0;
    const target = Number(habit.target || 1);
    if (value + 1e-9 >= target) return 1;
    return util.clamp(value / target, 0, 1);
  }

  function intensityLevel(percent) {
    if (percent >= 100) return 4;
    if (percent >= 70) return 3;
    if (percent >= 35) return 2;
    if (percent > 0) return 1;
    return 0;
  }

  // Evaluate a single calendar date against all habits.
  // todayISO parameter makes engine deterministic and testable.
  function evaluateDay(habits, logs, iso, todayISO) {
    const today = todayISO || util.todayISO();
    const scheduled = [];
    let completed = 0;
    let skipped = 0;

    (habits || []).forEach(function (habit) {
      if (!isScheduledOn(habit, iso)) return;
      const entry = getEntry(logs, iso, habit.id);
      const done = isCompleted(habit, entry);
      const skip = isSkipped(entry);
      if (done) completed++;
      if (skip) skipped++;
      scheduled.push({ habit: habit, entry: entry, done: done, skipped: skip });
    });

    const total = scheduled.length;
    const percent = total > 0 ? util.roundPct((completed / total) * 100) : 0;
    const isFuture = iso > today;
    const isPending = iso === today;
    const isPerfect = total > 0 && completed === total;
    const isMissed = total > 0 && completed < total && !isFuture && !isPending;

    return {
      date: iso,
      scheduled: scheduled,
      total: total,
      completed: completed,
      skipped: skipped,
      percent: percent,
      isFuture: isFuture,
      isPending: isPending,
      isRest: total === 0,
      isPerfect: isPerfect && !isFuture,
      isMissed: isMissed,
      // Pending today counts as provisional perfect for display only; streak engine
      // uses isPerfect only on ended days.
      isProvisionallyPerfect: isPerfect && isPending
    };
  }

  function weeklyProgress(habit, logs, iso) {
    const monday = util.mondayOf(iso);
    if (!monday) return { done: 0, goal: 0, scheduled: 0 };
    const days = util.dateRange(monday, util.addDays(monday, 6));
    let done = 0, scheduled = 0;
    days.forEach(function (d) {
      if (!isScheduledOn(habit, d)) return;
      scheduled++;
      if (isCompleted(habit, getEntry(logs, d, habit.id))) done++;
    });
    return {
      done: done,
      goal: habit.frequency === 'weekly_target' ? util.clamp(habit.weeklyTarget || 4, 1, 7) : scheduled,
      scheduled: scheduled
    };
  }

  function scheduleLabel(habit) {
    if (habit.frequency === 'daily') return 'Every day';
    if (habit.frequency === 'weekdays') {
      const days = (habit.weekdays || []).slice().sort(function (a, b) { return MON_FIRST.indexOf(a) - MON_FIRST.indexOf(b); });
      if (!days.length) return 'No days selected';
      if (days.length === 7) return 'Every day';
      return days.map(function (d) { return util.WEEKDAYS_SHORT[d]; }).join(', ');
    }
    if (habit.frequency === 'weekly_target') {
      return habit.weeklyTarget + '× per week';
    }
    return 'Custom';
  }

  DM.habits = {
    MON_FIRST, isPausedOn, weeklyTargetWeekdays, isScheduledOn,
    getEntry, isCompleted, isSkipped, completionRatio, intensityLevel,
    evaluateDay, weeklyProgress, scheduleLabel
  };
})(window);
