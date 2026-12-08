'use strict';
// GET  /api/trail?list=1            -> the archive, newest first
// GET  /api/trail?names=1           -> every player name the guess box can suggest
// GET  /api/trail[?day=YYYY-MM-DD]  -> today's trail: the first clubs only, never the answer
// POST /api/trail { day, action:'guess', name, wrong } -> { correct, clubs, name?, explain? } or { unknown:true }
//                 { day, action:'hint', n:1..3 }        -> { hint }
//                 { day, action:'reveal' }              -> { name, clubs, explain }
const { resolveDay } = require('./_lib/engine');
const { send, readBody } = require('./_lib/http');
const { publicView, guess, hint, reveal, listDays, names } = require('./_lib/trails');

const handler = (req, res) => {
  if (req.method === 'GET') {
    if (req.query && req.query.names) { res.setHeader('Cache-Control', 'public, max-age=3600'); return send(res, 200, names()); }
    if (req.query && req.query.list) { const today = resolveDay(); return send(res, 200, { today, days: listDays(today) }); }
    const day = resolveDay(req.query && req.query.day);
    return day ? send(res, 200, publicView(day)) : send(res, 400, { error: 'invalid day' });
  }
  if (req.method === 'POST') {
    const body = readBody(req);
    const day = body && resolveDay(body.day);
    if (!day) return send(res, 400, { error: 'invalid day' });
    if (body.action === 'guess') return send(res, 200, guess(day, body.name, body.wrong));
    if (body.action === 'hint') { const h = hint(day, Number(body.n)); return h ? send(res, 200, h) : send(res, 400, { error: 'bad hint' }); }
    if (body.action === 'reveal') return send(res, 200, reveal(day));
    return send(res, 400, { error: 'bad request' });
  }
  res.setHeader('Allow', 'GET, POST');
  send(res, 405, { error: 'method not allowed' });
};

module.exports = require('./_lib/access').gate(handler);
