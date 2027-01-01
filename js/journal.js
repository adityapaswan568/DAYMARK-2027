/* DAYMARK 2027 — Daily journal data model */
(function (global) {
  'use strict';

  const DM = global.Daymark = global.Daymark || {};
  const util = DM.util;

  const MOODS = {
    great: { emoji: '😄', label: 'Great' },
    good: { emoji: '🙂', label: 'Good' },
    okay: { emoji: '😐', label: 'Okay' },
    tough: { emoji: '😕', label: 'Tough' },
    rough: { emoji: '😞', label: 'Rough' }
  };

  function emptyReflection() {
    return { wentWell: '', improve: '', blocked: '', notes: '', mood: null, updatedAt: null };
  }

  function get(iso) {
    return (DM.state && DM.state.reflections && DM.state.reflections[iso]) || emptyReflection();
  }

  function hasContent(r) {
    return !!(r && (r.wentWell || r.improve || r.blocked || r.notes || r.mood));
  }

  function save(iso, values) {
    const cleaned = {
      wentWell: typeof values.wentWell === 'string' ? values.wentWell.trim() : '',
      improve: typeof values.improve === 'string' ? values.improve.trim() : '',
      blocked: typeof values.blocked === 'string' ? values.blocked.trim() : '',
      notes: typeof values.notes === 'string' ? values.notes.trim() : '',
      mood: MOODS[values.mood] ? values.mood : null,
      updatedAt: new Date().toISOString()
    };
    if (!hasContent(cleaned)) {
      delete DM.state.reflections[iso];
    } else {
      DM.state.reflections[iso] = cleaned;
    }
    DM.storage.save(DM.storage.KEYS.reflections, DM.state.reflections);
    return cleaned;
  }

  function remove(iso) {
    delete DM.state.reflections[iso];
    DM.storage.save(DM.storage.KEYS.reflections, DM.state.reflections);
  }

  function recent(limit, untilISO) {
    const cutoff = untilISO || '9999-12-31';
    return Object.keys(DM.state.reflections || {})
      .filter(function (iso) { return util.parseISO(iso) && iso <= cutoff; })
      .sort(function (a, b) { return a < b ? 1 : -1; })
      .slice(0, limit || 30)
      .map(function (iso) { return { date: iso, reflection: DM.state.reflections[iso] }; });
  }

  function preview(r) {
    const parts = [r.wentWell, r.improve, r.blocked, r.notes].filter(Boolean);
    return parts.length ? parts[0].replace(/\s+/g, ' ').slice(0, 140) : (r.mood ? 'Mood: ' + MOODS[r.mood].label : '');
  }

  DM.journal = { MOODS, emptyReflection, get, hasContent, save, remove, recent, preview };
})(window);
