'use strict';
// Longshots: three categories a day. Name a player who fits each one; the less well known your pick, the more points it scores.
// SERVER ONLY. Eligible players are every roster player (api/_lib/roster.json via the engine) matching the category spec.
// A category is { label, sub?, club?, nat?, league?, pos? }: club/league/nat are roster strings (see roster.json), pos is Forward|Midfielder|Defender|Goalkeeper.
// All given fields must match. Each category needs at least MIN_POOL eligible players. After the last date the days repeat in order.
// To add a day: append { date, no (previous + 1), title, cats: [3 categories] }.
//
// Fame: how well known a player is. If api/_lib/views.json exists ({ "Player Name": yearlyWikipediaViews }) it is used; otherwise the roster rating is the stand-in.
// Points per answer, 1 to 100: the share of the category that is better known than the pick (most famous = 1, most obscure = 100). Not in the category = 0.
const { players, norm } = require('./engine');
let VIEWS = null;
try { VIEWS = require('./views.json'); } catch (e) { VIEWS = null; }
const MIN_POOL = 20;
const MAX_TOTAL = 300;

const DAYS = [
  { date: '2026-12-15', no: 1, title: "Back of the Squad", cats: [
    { label: "A current Manchester United player", club: "Man Utd" },
    { label: "A Brazilian player", sub: 'in the top five leagues', nat: "Brazil" },
    { label: "A Premier League forward", league: "Premier League", pos: "Forward" }] },
  { date: '2026-12-16', no: 2, title: "Bench Mob", cats: [
    { label: "A current Liverpool player", club: "Liverpool" },
    { label: "A Dutch player", sub: 'in the top five leagues', nat: "Holland" },
    { label: "A Serie A defender", league: "Serie A Enilive", pos: "Defender" }] },
  { date: '2026-12-17', no: 3, title: "Reserve Team", cats: [
    { label: "A current Chelsea player", club: "Chelsea" },
    { label: "An Argentinian player", sub: 'in the top five leagues', nat: "Argentina" },
    { label: "A La Liga midfielder", league: "LALIGA EA SPORTS", pos: "Midfielder" }] },
  { date: '2026-12-18', no: 4, title: "Fringe Benefits", cats: [
    { label: "A current Arsenal player", club: "Arsenal" },
    { label: "A Belgian player", sub: 'in the top five leagues', nat: "Belgium" },
    { label: "A Bundesliga goalkeeper", league: "Bundesliga", pos: "Goalkeeper" }] },
  { date: '2026-12-19', no: 5, title: "Unsung Heroes", cats: [
    { label: "A current Manchester City player", club: "Manchester City" },
    { label: "A Portuguese player", sub: 'in the top five leagues', nat: "Portugal" },
    { label: "A Ligue 1 forward", league: "Ligue 1 McDonald's", pos: "Forward" }] },
  { date: '2026-12-20', no: 6, title: "Dugout Dwellers", cats: [
    { label: "A current Tottenham player", club: "Spurs" },
    { label: "A Moroccan player", sub: 'in the top five leagues', nat: "Morocco" },
    { label: "A Premier League defender", league: "Premier League", pos: "Defender" }] },
  { date: '2026-12-21', no: 7, title: "Cult Heroes", cats: [
    { label: "A current Barcelona player", club: "FC Barcelona" },
    { label: "An Ivorian player", sub: 'in the top five leagues', nat: "C\u00f4te d'Ivoire" },
    { label: "A Serie A midfielder", league: "Serie A Enilive", pos: "Midfielder" }] },
  { date: '2026-12-22', no: 8, title: "Hidden Gems", cats: [
    { label: "A current Real Madrid player", club: "Real Madrid" },
    { label: "A Senegalese player", sub: 'in the top five leagues', nat: "Senegal" },
    { label: "A La Liga defender", league: "LALIGA EA SPORTS", pos: "Defender" }] },
  { date: '2026-12-23', no: 9, title: "Late Substitutes", cats: [
    { label: "A current Atl\u00e9tico Madrid player", club: "Atl\u00e9tico de Madrid" },
    { label: "A Danish player", sub: 'in the top five leagues', nat: "Denmark" },
    { label: "A Bundesliga forward", league: "Bundesliga", pos: "Forward" }] },
  { date: '2026-12-24', no: 10, title: "Squad Rotation", cats: [
    { label: "A current Bayern Munich player", club: "FC Bayern M\u00fcnchen" },
    { label: "A Swiss player", sub: 'in the top five leagues', nat: "Switzerland" },
    { label: "A Ligue 1 midfielder", league: "Ligue 1 McDonald's", pos: "Midfielder" }] },
  { date: '2026-12-25', no: 11, title: "Academy Graduates", cats: [
    { label: "A current Borussia Dortmund player", club: "Borussia Dortmund" },
    { label: "A Swedish player", sub: 'in the top five leagues', nat: "Sweden" },
    { label: "A Premier League midfielder", league: "Premier League", pos: "Midfielder" }] },
  { date: '2026-12-26', no: 12, title: "Unused Sub", cats: [
    { label: "A current Paris Saint-Germain player", club: "Paris SG" },
    { label: "An Austrian player", sub: 'in the top five leagues', nat: "Austria" },
    { label: "A Serie A forward", league: "Serie A Enilive", pos: "Forward" }] },
  { date: '2026-12-27', no: 13, title: "Loan Army", cats: [
    { label: "A current Juventus player", club: "Juventus" },
    { label: "A Croatian player", sub: 'in the top five leagues', nat: "Croatia" },
    { label: "A La Liga goalkeeper", league: "LALIGA EA SPORTS", pos: "Goalkeeper" }] },
  { date: '2026-12-28', no: 14, title: "Hat-trick of Obscurity", cats: [
    { label: "A current Napoli player", club: "SSC Napoli" },
    { label: "A Nigerian player", sub: 'in the top five leagues', nat: "Nigeria" },
    { label: "A Bundesliga defender", league: "Bundesliga", pos: "Defender" }] }
];

const fame = p => (VIEWS && Number.isFinite(VIEWS[p.name])) ? VIEWS[p.name] : (+p.rating || 0);
const fits = (c, p) => (!c.club || p.club === c.club) && (!c.nat || p.nationality === c.nat) && (!c.league || p.league === c.league) && (!c.pos || p.position === c.pos);
const poolCache = new Map();
function pool(c) {
  const k = JSON.stringify([c.club, c.nat, c.league, c.pos]);
  if (!poolCache.has(k)) {
    const list = players.filter(p => fits(c, p));
    const f = list.map(fame);
    const scored = list.map((p, i) => {
      const higher = f.filter(x => x > f[i]).length, ties = f.filter(x => x === f[i]).length;
      const pos = list.length > 1 ? (higher + (ties - 1) / 2) / (list.length - 1) : 0;
      return { name: p.name, pts: 1 + Math.round(99 * pos), fame: f[i] };
    });
    scored.sort((a, b) => b.pts - a.pts || a.name.localeCompare(b.name));
    poolCache.set(k, scored);
  }
  return poolCache.get(k);
}
DAYS.forEach(d => d.cats.forEach(c => { if (pool(c).length < MIN_POOL) throw new Error('category too small: ' + c.label + ' (' + pool(c).length + ')'); }));

const START = Date.parse(DAYS[0].date + 'T00:00:00Z');
const dayNumber = day => Math.round((Date.parse(day + 'T00:00:00Z') - START) / 86400000);
function dayFor(day) {
  const exact = DAYS.find(d => d.date === day); if (exact) return exact;
  const n = dayNumber(day); return DAYS[((n % DAYS.length) + DAYS.length) % DAYS.length];
}
const issue = (day, d) => (d.date === day ? d.no : Math.max(1, dayNumber(day) + 1));
const publicView = day => { const d = dayFor(day); return { day, no: issue(day, d), title: d.title, max: MAX_TOTAL, cats: d.cats.map(c => ({ label: c.label, sub: c.sub || '', pool: pool(c).length })) }; };
const byName = new Map(players.map(p => [norm(p.name), p.name]));
const names = () => players.map(p => p.name);
// -> { unknown:true } (not a player in the game: nothing is used up) or the scored answer.
function answer(day, i, text) {
  const d = dayFor(day), c = d.cats[i]; if (!c) return null;
  const nm = byName.get(norm(text)); if (!nm) return { unknown: true };
  const list = pool(c), hit = list.find(x => x.name === nm), best = list[0];
  const out = { name: nm, pool: list.length, best: { name: best.name, pts: best.pts } };
  if (!hit) return Object.assign(out, { ok: false, pts: 0 });
  return Object.assign(out, { ok: true, pts: hit.pts, moreObscure: list.filter(x => x.pts > hit.pts).length });
}
function listDays(today) {
  const out = []; const n = dayNumber(today);
  for (let i = n; i >= 0; i--) { const day = new Date(START + i * 86400000).toISOString().slice(0, 10); out.push({ day, no: i + 1, title: dayFor(day).title }); }
  return out;
}
module.exports = { DAYS, publicView, answer, names, listDays, pool, MAX_TOTAL, MIN_POOL };
