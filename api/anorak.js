'use strict';
// GET  /api/anorak?list=1            -> the archive, newest first
// GET  /api/anorak[?day=YYYY-MM-DD]  -> the day's three questions with their options (no answers)
// POST /api/anorak { day, action:'answer', i:0..2, pick:0..3 } -> { correct, answer, fact }
const { resolveDay } = require('./_lib/engine');
const { send, readBody } = require('./_lib/http');
const { publicView, answer, listDays } = require('./_lib/anoraks');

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
    if (body.action === 'answer') { const r = answer(day, Number(body.i), Number(body.pick)); return r ? send(res, 200, r) : send(res, 400, { error: 'bad answer' }); }
    return send(res, 400, { error: 'bad request' });
  }
  res.setHeader('Allow', 'GET, POST');
  send(res, 405, { error: 'method not allowed' });
};

module.exports = require('./_lib/access').gate(handler);
