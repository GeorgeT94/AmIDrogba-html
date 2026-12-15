'use strict';
// GET  /api/deep?list=1            -> the archive, newest first
// GET  /api/deep?names=1           -> every player name the guess box can suggest
// GET  /api/deep[?day=YYYY-MM-DD]  -> the day's three categories (no answers)
// POST /api/deep { day, action:'answer', i:0..2, name } -> { unknown:true } or { name, ok, pts, pool, moreObscure?, best:{name,pts} }
const { resolveDay } = require('./_lib/engine');
const { send, readBody } = require('./_lib/http');
const { publicView, answer, listDays, names } = require('./_lib/deeps');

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
    if (body.action === 'answer') { const r = answer(day, Number(body.i), String(body.name || '').slice(0, 80)); return r ? send(res, 200, r) : send(res, 400, { error: 'bad answer' }); }
    return send(res, 400, { error: 'bad request' });
  }
  res.setHeader('Allow', 'GET, POST');
  send(res, 405, { error: 'method not allowed' });
};

module.exports = require('./_lib/access').gate(handler);
