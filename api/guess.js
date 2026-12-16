'use strict';
// POST /api/guess  { day, giveUp:true } -> { gaveUp, reveal }
// POST /api/guess  { day, name, attempt, known }  -> { correct, hint, fact, routes, redundantWild, reveal? }
// `reveal` (the player's name, nationality, club, position) is only sent when the guess is right or it was the last guess.
const { getEngine, resolveDay, players, MAX_GUESSES } = require('./_lib/engine');
const { send, readBody, allow } = require('./_lib/http');
const { cleanKnown } = require('./_lib/known');

const KNOWN_NAMES = new Set(players.map(p => p.name));

const handler = (req, res) => {
  if (!allow(req, res, 'POST')) return;
  const body = readBody(req);
  if (!body) return send(res, 400, { error: 'invalid body' });
  const day = resolveDay(body.day);
  if (!day) return send(res, 400, { error: 'invalid day' });
  if (body.giveUp === true) {
    const t = getEngine(day).targetPlayer;
    const trophies = String(t.majorTrophiesRecorded || '').split('|').map(x => x.trim()).filter(Boolean);
    const last = trophies.length ? trophies[trophies.length - 1].match(/^(\d{4})\s+(.+)$/) : null;
    const facts = [];
    if (last) facts.push(`${last[2]} winner · ${last[1]}`);
    if (t.rating) facts.push(`${t.rating} overall rating`);
    if (t.preferredFoot) facts.push(`${t.preferredFoot}-footed`);
    if (t.age) facts.push(`Age ${t.age}`);
    return send(res, 200, { gaveUp: true, reveal: { name: t.name, nationality: t.nationality, club: t.club, positionCode: t.positionCode, facts } });
  }
  const { name, attempt } = body;
  if (typeof name !== 'string' || name.length > 120 || !KNOWN_NAMES.has(name)) {
    return send(res, 400, { error: 'unknown player' });
  }
  if (!Number.isInteger(attempt) || attempt < 1 || attempt > MAX_GUESSES) {
    return send(res, 400, { error: 'invalid attempt' });
  }

  const engine = getEngine(day);
  const correct = name === engine.targetName;
  const h = correct ? null : engine.hintObj(attempt, name);
  const out = { correct, hint: h ? h.text : '', fact: h ? h.fact : null };
  if (!correct) {
    // Hints are real clues: tell the browser how to narrow the contenders, and which questions the hint has made pointless.
    const known = cleanKnown(body.known);
    known.guesses = [...known.guesses.filter(n => n !== name), name];
    const analysis = engine.analyse(known);
    out.routes = analysis.routes;
    out.redundantWild = analysis.redundantWild;
  }
  if (correct || attempt >= MAX_GUESSES) {
    const t = engine.targetPlayer;
    const trophies = String(t.majorTrophiesRecorded || '').split('|').map(x => x.trim()).filter(Boolean);
    const last = trophies.length ? trophies[trophies.length - 1].match(/^(\d{4})\s+(.+)$/) : null;
    const facts = [];
    if (last) facts.push(`${last[2]} winner · ${last[1]}`);
    if (t.rating) facts.push(`${t.rating} overall rating`);
    if (t.preferredFoot) facts.push(`${t.preferredFoot}-footed`);
    if (t.age) facts.push(`Age ${t.age}`);
    out.reveal = { name: t.name, nationality: t.nationality, club: t.club, positionCode: t.positionCode, facts };
  }
  send(res, 200, out);
};

module.exports = require('./_lib/access').gate(handler);
