'use strict';
// GET /api/puzzle            -> today's puzzle (questions only)
// GET /api/puzzle?day=YYYY-MM-DD -> that day's puzzle, if it is today or earlier
// The hidden player and the expected answers are NOT included.
const { getEngine, resolveDay } = require('./_lib/engine');
const { send, allow } = require('./_lib/http');

module.exports = (req, res) => {
  if (!allow(req, res, 'GET')) return;
  const day = resolveDay(req.query && req.query.day);
  if (!day) return send(res, 400, { error: 'invalid day' });
  const engine = getEngine(day);
  send(res, 200, {
    day,                                   // the calendar day this game belongs to (used for the "already played" lock)
    no: engine.no,                         // issue number
    difficulty: engine.difficulty(),       // label shown on the start button
    questions: engine.publicQuestions()    // 6 rounds x 4 questions: id, text, attribute, isTrivia
  });
};
