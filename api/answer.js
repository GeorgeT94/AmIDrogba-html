'use strict';
// POST /api/answer  { day, set, index }  -> { yes, expected, only? }
// The browser asks "what is the answer to question <index> in round <set>?" and filters its own player list.
const { getEngine, resolveDay } = require('./_lib/engine');
const { send, readBody, allow } = require('./_lib/http');

// Questions that can only be true of the hidden player; the browser is told which player is left.
const TARGET_ONLY = new Set(['isTarget', 'ezeCupWinner']);

module.exports = (req, res) => {
  if (!allow(req, res, 'POST')) return;
  const body = readBody(req);
  if (!body) return send(res, 400, { error: 'invalid body' });
  const day = resolveDay(body.day);
  if (!day) return send(res, 400, { error: 'invalid day' });
  const { set, index } = body;
  if (!Number.isInteger(set) || set < 0 || set > 5 || !Number.isInteger(index) || index < 0 || index > 3) {
    return send(res, 400, { error: 'invalid question' });
  }
  const engine = getEngine(day);
  const question = engine.Q[set] && engine.Q[set][index];
  if (!question) return send(res, 400, { error: 'invalid question' });

  const out = {
    yes: engine.questionValue(question, engine.targetPlayer),
    expected: question.expectedValue        // only needed by the browser to compare text-valued attributes (e.g. position group)
  };
  if (TARGET_ONLY.has(question.attribute)) out.only = engine.targetName;
  send(res, 200, out);
};
