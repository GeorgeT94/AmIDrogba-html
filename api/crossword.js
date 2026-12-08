'use strict';
// GET  /api/crossword?list=1 -> the archive: every playable day, newest first
// GET  /api/crossword[?day=YYYY-MM-DD] -> today's mini crossword: grid shape and clues (no letters)
// POST /api/crossword { day, letters:[5 strings], action:'check'|'reveal' }
//   check  -> { complete, filled, wrong:[[row,col],...], empty }
//   reveal -> { solution:[5 strings] }   (the player gave up; the page marks the game as revealed)
const { resolveDay } = require('./_lib/engine');
const { send, readBody } = require('./_lib/http');
const { publicView, check, reveal, listDays } = require('./_lib/crosswords');

const handler = (req, res) => {
  if (req.method === 'GET') {
    if (req.query && req.query.list) { const today = resolveDay(); return send(res, 200, { today, days: listDays(today) }); }
    const day = resolveDay(req.query && req.query.day);
    if (!day) return send(res, 400, { error: 'invalid day' });
    return send(res, 200, publicView(day));
  }
  if (req.method === 'POST') {
    const body = readBody(req);
    if (!body) return send(res, 400, { error: 'bad body' });
    const day = resolveDay(body.day);
    if (!day) return send(res, 400, { error: 'invalid day' });
    if (body.action === 'reveal') return send(res, 200, { solution: reveal(day) });
    if (body.action !== 'check' || !Array.isArray(body.letters) || body.letters.length !== 5) return send(res, 400, { error: 'bad request' });
    return send(res, 200, check(day, body.letters.map(x => String(x).slice(0, 5))));
  }
  res.setHeader('Allow', 'GET, POST');
  send(res, 405, { error: 'method not allowed' });
};

module.exports = require('./_lib/access').gate(handler);
