'use strict';
// POST /api/answer  { day, route, step, known } -> { yes, expected, only?, next, routes, redundantWild }
// The browser asks for the answer to question number <step> on route <route>. `next` is the following question
// on that route (null at the end), which is how deeper questions are handed out one at a time.
const { getEngine, resolveDay } = require('./_lib/engine');
const { send, readBody, allow } = require('./_lib/http');
const { cleanKnown } = require('./_lib/known');

// Questions that can only be true of the hidden player; the browser is told which player is left.
const TARGET_ONLY = new Set(['isTarget']);

const handler = (req, res) => {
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
    next: null
  };
  // Work out what the player now knows (including this answer) so questions that can no longer narrow anything down are skipped.
  const known = cleanKnown(body.known);
  if (route === 'wild') known.wild = [...new Set([...known.wild, step])];
  else known.routes[route] = [...new Set([...(known.routes[route] || []), step])];
  const analysis = engine.analyse(known);
  out.routes = analysis.routes;              // for every route: the next worthwhile question (or null) and its step number
  out.redundantWild = analysis.redundantWild; // wildcard question ids that would no longer tell the player anything
  if (route !== 'wild') out.next = analysis.routes[route] ? analysis.routes[route].next : null;
  if (TARGET_ONLY.has(question.attribute)) out.only = engine.targetName;
  send(res, 200, out);
};

module.exports = require('./_lib/access').gate(handler);
