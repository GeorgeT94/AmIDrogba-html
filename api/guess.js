'use strict';
// POST /api/guess  { day, name, attempt }  -> { correct, hint, reveal? }
// `reveal` (the player's name, nationality, club, position) is only sent when the guess is right or it was the last guess.
const { getEngine, resolveDay, players, MAX_GUESSES } = require('./_lib/engine');
const { send, readBody, allow } = require('./_lib/http');

const KNOWN_NAMES = new Set(players.map(p => p.name));

module.exports = (req, res) => {
  if (!allow(req, res, 'POST')) return;
  const body = readBody(req);
  if (!body) return send(res, 400, { error: 'invalid body' });
  const day = resolveDay(body.day);
  if (!day) return send(res, 400, { error: 'invalid day' });
  const { name, attempt } = body;
  if (typeof name !== 'string' || name.length > 120 || !KNOWN_NAMES.has(name)) {
    return send(res, 400, { error: 'unknown player' });
  }
  if (!Number.isInteger(attempt) || attempt < 1 || attempt > MAX_GUESSES) {
    return send(res, 400, { error: 'invalid attempt' });
  }

  const engine = getEngine(day);
  const correct = name === engine.targetName;
  const out = { correct, hint: correct ? '' : engine.playerHint(attempt, name) };
  if (correct || attempt >= MAX_GUESSES) {
    const t = engine.targetPlayer;
    out.reveal = { name: t.name, nationality: t.nationality, club: t.club, positionCode: t.positionCode };
  }
  send(res, 200, out);
};
