'use strict';
// POST /api/answer  { day, route, step }  -> { yes, expected, only?, next }
// The browser asks for the answer to question number <step> on route <route>. `next` is the following question
// on that route (null at the end), which is how deeper questions are handed out one at a time.
const { getEngine, resolveDay } = require('./_lib/engine');
const { send, readBody, allow } = require('./_lib/http');

// Questions that can only be true of the hidden player; the browser is told which player is left.
const TARGET_ONLY = new Set(['isTarget']);

module.exports = (req, res) => {
  if (!allow(req, res, 'POST')) return;
  const body = readBody(req);
  if (!body) return send(res, 400, { error: 'invalid body' });
  const day = resolveDay(body.day);
  if (!day) return send(res, 400, { error: 'invalid day' });
  const { route, step } = body;
  if (typeof route !== 'string' || !Number.isInteger(step) || step < 0 || step > (route === 'wild' ? 7 : 5)) {
    return send(res, 400, { error: 'invalid question' });
  }
  const engine = getEngine(day);
  const question = engine.questionAt(route, step);
  if (!question) return send(res, 400, { error: 'invalid question' });

  const out = {
    yes: engine.questionValue(question, engine.targetPlayer),
    expected: question.expectedValue,       // lets the browser compare text-valued attributes (e.g. position group)
    next: route === 'wild' ? null : (engine.publicQuestion(engine.questionAt(route, step + 1)) || null)   // wildcards are offered by round, not chained
  };
  if (TARGET_ONLY.has(question.attribute)) out.only = engine.targetName;
  send(res, 200, out);
};
