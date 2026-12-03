'use strict';
// Cleans the `known` object the browser sends with each request:
//   { routes:{ <routeId>:[steps already asked] }, wild:[wild indexes already asked], guesses:[wrong guesses so far, in order] }
// Nothing in it can reveal the answer: the server recomputes every answer itself. Bad data is simply dropped.
const { players } = require('./engine');
const KNOWN_NAMES = new Set(players.map(p => p.name));
const ROUTE_IDS = new Set(['fun', 'club', 'position', 'nationality', 'achievements', 'personal']);
const uniqInts = (a, max) => Array.isArray(a) ? [...new Set(a.filter(i => Number.isInteger(i) && i >= 0 && i < max))].slice(0, max) : [];

function cleanKnown(raw) {
  const k = raw && typeof raw === 'object' ? raw : {};
  const routes = {};
  if (k.routes && typeof k.routes === 'object') for (const id of Object.keys(k.routes)) if (ROUTE_IDS.has(id)) routes[id] = uniqInts(k.routes[id], 6);
  const guesses = Array.isArray(k.guesses) ? k.guesses.filter(n => typeof n === 'string' && KNOWN_NAMES.has(n)).slice(0, 6) : [];
  return { routes, wild: uniqInts(k.wild, 8), guesses };
}
module.exports = { cleanKnown };
