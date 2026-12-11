'use strict';
// GET /api/puzzle            -> today's puzzle: the six routes, each with only its FIRST question
// GET /api/puzzle?day=YYYY-MM-DD -> that day's puzzle, if it is today or earlier
// The hidden player, the expected answers and the deeper questions are NOT included.
const { getEngine, resolveDay, DAILY } = require('./_lib/engine');
const { send, allow } = require('./_lib/http');

const handler = (req, res) => {
  if (!allow(req, res, 'GET')) return;
  if (req.query && req.query.list) {   // archive: every earlier day that has its own puzzle, newest first
    const today = resolveDay();
    return send(res, 200, { today, days: DAILY.filter(p => p.date < today).map(p => ({ day: p.date, no: p.no })).reverse() });
  }
  const day = resolveDay(req.query && req.query.day);
  if (!day) return send(res, 400, { error: 'invalid day' });
  const engine = getEngine(day);
  send(res, 200, {
    day,                              // the calendar day this game belongs to (used for the "already played" lock)
    no: engine.no,                    // issue number
    reset: engine.puzzle.reset || '', // bump this on a puzzle to clear everyone's saved result for that day (see drogba.html)
    difficulty: engine.difficulty(),  // label shown on the start button
    routes: engine.publicRoutes(),    // [{ id, name, blurb, length, next: { id, text, attribute } }] (names are not shown to players)
    wild: engine.publicWild()         // 6 stand-alone questions, one offered per round (text and attribute only)
  });
};

module.exports = require('./_lib/access').gate(handler);
