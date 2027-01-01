/* DAYMARK 2027 — Independent streak calculation engine (pure, no UI) */
(function (global) {
  'use strict';

  const DM = global.Daymark = global.Daymark || {};
  const util = DM.util;
  const habitLogic = DM.habits;
  const YEAR_START = '2027-01-01';
  const YEAR_END = '2027-12-31';

  function buildDayMap(habits, logs, todayISO) {
    const today = todayISO || util.todayISO();
    const map = {};
    util.dateRange(YEAR_START, YEAR_END).forEach(function (iso) {
      map[iso] = habitLogic.evaluateDay(habits, logs, iso, today);
    });
    return map;
  }

  function computePerfectDays(habits, logs, todayISO, dayMap) {
    const today = todayISO || util.todayISO();
    const days = dayMap || buildDayMap(habits, logs, today);
    const lastRelevant = today < YEAR_END ? today : YEAR_END;
    const allDates = util.dateRange(YEAR_START, lastRelevant);

    let totalEnded = 0;
    let longest = 0;
    let run = 0;

    allDates.forEach(function (iso) {
      const d = days[iso];
      if (iso >= today) return; // unfinished or future day is not a completed Perfect Day
      if (d.isPerfect) {
        totalEnded++;
        run++;
        if (run > longest) longest = run;
      } else if (d.isMissed) {
        run = 0;
      }
      // rest days leave run untouched
    });

    // Current streak: walk backwards from today.
    // Rest days skipped. Missed ended day breaks. Today pending if incomplete.
    let current = 0;
    let cursor = lastRelevant;
    let guard = 0;
    while (cursor >= YEAR_START && guard < 400) {
      const d = days[cursor];
      if (d.isFuture || d.isRest) {
        cursor = util.addDays(cursor, -1);
        guard++;
        continue;
      }
      if (cursor === today) {
        // Unfinished current day remains pending; it neither breaks nor
        // stops us from counting earlier consecutive perfect days.
        if (d.isPerfect) current++;
      } else if (d.isPerfect) {
        current++;
      } else {
        break;
      }
      cursor = util.addDays(cursor, -1);
      guard++;
    }

    // Longest run includes the current provisional run so UI never shows
    // "current > longest", while total Perfect Days counts ended days only.
    if (current > longest) longest = current;

    return {
      current: current,
      longest: longest,
      total: totalEnded,
      todayProvisionalPerfect: !!(days[today] && days[today].isProvisionallyPerfect),
      days: days
    };
  }

  function computeHabitStreak(habit, logs, todayISO) {
    const today = todayISO || util.todayISO();
    const lastRelevant = today < YEAR_END ? today : YEAR_END;
    const start = habit.startDate > YEAR_START ? habit.startDate : YEAR_START;

    // Current: walk backwards; unscheduled/paused days skipped, today pending if undone.
    let current = 0;
    let cursor = lastRelevant;
    let guard = 0;
    while (cursor >= start && guard < 400) {
      const scheduled = habitLogic.isScheduledOn(habit, cursor);
      if (!scheduled) {
        cursor = util.addDays(cursor, -1);
        guard++;
        continue;
      }
      const done = habitLogic.isCompleted(habit, habitLogic.getEntry(logs, cursor, habit.id));
      if (done) current++;
      else if (cursor !== today) break; // today pending; past miss breaks
      cursor = util.addDays(cursor, -1);
      guard++;
    }

    // Longest + total completions: forward scan over 2027 up to today.
    let longest = 0;
    let run = 0;
    let total = 0;
    if (start <= lastRelevant) {
      util.dateRange(start, lastRelevant).forEach(function (iso) {
        if (!habitLogic.isScheduledOn(habit, iso)) return; // rest/paused day: neutral
        const done = habitLogic.isCompleted(habit, habitLogic.getEntry(logs, iso, habit.id));
        if (done) {
          total++;
          run++;
          if (run > longest) longest = run;
        } else {
          run = 0;
        }
      });
    }

    return { current: current, longest: Math.max(longest, current), total: total };
  }

  function computeAll(habits, logs, todayISO) {
    const today = todayISO || util.todayISO();
    const dayMap = buildDayMap(habits, logs, today);
    const perfect = computePerfectDays(habits, logs, today, dayMap);
    const habitStreaks = {};
    (habits || []).forEach(function (h) {
      habitStreaks[h.id] = computeHabitStreak(h, logs, today);
    });
    return {
      perfect: perfect,
      habitStreaks: habitStreaks,
      days: dayMap,
      today: today,
      habits: habits || [],
      logs: logs || {}
    };
  }

  DM.streaks = {
    YEAR_START, YEAR_END, buildDayMap, computePerfectDays, computeHabitStreak, computeAll
  };
})(window);
