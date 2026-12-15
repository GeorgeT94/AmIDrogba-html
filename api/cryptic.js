'use strict';
// GET  /api/cryptic?list=1 -> the archive: every playable day, newest first
// GET  /api/cryptic[?day=YYYY-MM-DD] -> today's cryptic clue (no answer)
// POST /api/cryptic { day, action:'guess', answer } -> { correct, answer?, explain? }
//                   { day, action:'hint', n:1..3 }   -> { hint }
//                   { day, action:'part', k:'def'|'fod'|'ind' } -> { k, text }  (show the definition, fodder or indicator)
//                   { day, action:'reveal' }         -> { answer, explain }
const { resolveDay } = require('./_lib/engine');
const { send, readBody } = require('./_lib/http');
const { publicView, guess, hint, part, reveal, listDays } = require('./_lib/cryptics');

const handler = (req, res) => {
  if (req.method === 'GET') {
    if (req.query && req.query.list) { const today = resolveDay(); return send(res, 200, { today, days: listDays(today) }); }
    const day = resolveDay(req.query && req.query.day);
    return day ? send(res, 200, publicView(day)) : send(res, 400, { error: 'invalid day' });
  }
  if (req.method === 'POST') {
    const body = readBody(req);
    const day = body && resolveDay(body.day);
    if (!day) return send(res, 400, { error: 'invalid day' });
    if (body.action === 'guess') return send(res, 200, guess(day, body.answer));
    if (body.action === 'hint') { const h = hint(day, Number(body.n)); return h ? send(res, 200, h) : send(res, 400, { error: 'bad hint' }); }
    if (body.action === 'part') { const p = part(day, String(body.k)); return p ? send(res, 200, p) : send(res, 400, { error: 'bad part' }); }
    if (body.action === 'reveal') return send(res, 200, reveal(day));
    return send(res, 400, { error: 'bad request' });
  }
  res.setHeader('Allow', 'GET, POST');
  send(res, 405, { error: 'method not allowed' });
};

module.exports = require('./_lib/access').gate(handler);
