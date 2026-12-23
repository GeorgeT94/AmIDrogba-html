'use strict';
// Longshots: three categories a day. Name a player who fits each one; the less well known your pick, the more points it scores.
// SERVER ONLY. Eligible players are every roster player (api/_lib/roster.json via the engine) matching the category spec.
// A category is { label, sub?, club?, nat?, league?, pos?, posCode?, foot?, minAge?, maxAge?, trophy?, played?, style?, cont?, notCont?, notNat?, minSkill?, minClubs? }: club/league/nat are roster strings (see roster.json), pos is Forward|Midfielder|Defender|Goalkeeper.
// All given fields must match. Each category needs at least MIN_POOL eligible players. After the last date the days repeat in order.
// To add a day: append { date, no (previous + 1), title, cats: [3 categories] }.
//
// Fame: how well known a player is. If api/_lib/views.json exists ({ "Player Name": yearlyWikipediaViews }) it is used; otherwise proxyFame (rating, club prestige, league, honours, career length, position) is the stand-in.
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
  { date: '2026-12-18', no: 4, title: "Southpaws and Silverware", cats: [
    { label: "A left-footed centre-back", posCode: "CB", foot: "Left" },
    { label: "A Premier League player who has won the Champions League", league: "Premier League", trophy: "UEFA Champions League" },
    { label: "A Scottish player", nat: "Scotland" }] },
  { date: '2026-12-19', no: 5, title: "Never Too Old", cats: [
    { label: "A player aged 34 or older", minAge: 34 },
    { label: "A winger with 4-star skill moves", posCode: ["LW", "RW"], minSkill: 4 },
    { label: "An Austrian or Swiss player in the Bundesliga", nat: ["Austria", "Switzerland"], league: "Bundesliga" }] },
  { date: '2026-12-20', no: 6, title: "Kids' Table", cats: [
    { label: "A teenager (19 or under) in the Premier League", league: "Premier League", maxAge: 19 },
    { label: "An African player in La Liga", cont: "Africa", league: "LALIGA EA SPORTS" },
    { label: "A Serie A player known for winning headers", league: "Serie A Enilive", style: "Aerial Fortress" }] },
  { date: '2026-12-21', no: 7, title: "Set-Piece Specialists", cats: [
    { label: "A player with a set-piece specialist's delivery", style: "Dead Ball" },
    { label: "A Ligue 1 player from outside Europe", league: "Ligue 1 McDonald's", notCont: "Europe" },
    { label: "A goalkeeper aged 33 or older", pos: "Goalkeeper", minAge: 33 }] },
  { date: '2026-12-22', no: 8, title: "Left Field", cats: [
    { label: "A left-footed midfielder in Serie A", foot: "Left", pos: "Midfielder", league: "Serie A Enilive" },
    { label: "A player who has won the Eredivisie", trophy: "Eredivisie" },
    { label: "A South American player in the Premier League", cont: "South America", league: "Premier League" }] },
  { date: '2026-12-23', no: 9, title: "Long Throw Club", cats: [
    { label: "A player with a long throw-in", style: "Long Throw" },
    { label: "A Danish, Swedish or Norwegian player", nat: ["Denmark", "Sweden", "Norway"] },
    { label: "A goalkeeper aged 24 or under", pos: "Goalkeeper", maxAge: 24 }] },
  { date: '2026-12-24', no: 10, title: "Silverware Hunt", cats: [
    { label: "A player under 26 who has won the Club World Cup", trophy: "FIFA Club World Cup", maxAge: 25 },
    { label: "A Premier League player who has won the EFL Championship", league: "Premier League", trophy: "EFL Championship" },
    { label: "A Croatian player", nat: "Croatia" }] },
  { date: '2026-12-25', no: 11, title: "Christmas Journeymen", cats: [
    { label: "A non-English Premier League player who has played for Spurs", played: "Spurs", league: "Premier League", notNat: "England" },
    { label: "A Japanese player", nat: "Japan" },
    { label: "A Serie A right-back", league: "Serie A Enilive", posCode: "RB" }] },
  { date: '2026-12-26', no: 12, title: "Wonderkid Watch", cats: [
    { label: "A Ligue 1 defender aged 21 or under", league: "Ligue 1 McDonald's", pos: "Defender", maxAge: 21 },
    { label: "A player who has played for Ajax", played: "Ajax" },
    { label: "A Spanish goalkeeper", nat: "Spain", pos: "Goalkeeper" }] },
  { date: '2026-12-27', no: 13, title: "Press Gang", cats: [
    { label: "A forward who presses relentlessly", pos: "Forward", style: "Press Proven" },
    { label: "An African player in the Bundesliga", cont: "Africa", league: "Bundesliga" },
    { label: "A Premier League defender aged 33 or older", league: "Premier League", minAge: 33 }] },
  { date: '2026-12-28', no: 14, title: "The Well-Travelled", cats: [
    { label: "A player who has played for ten or more clubs", minClubs: 10 },
    { label: "A Turkish player", nat: "Turkey" },
    { label: "A pacy defender", pos: "Defender", style: "Rapid" }] },
  { date: '2026-12-29', no: 15, title: "Conference Call", cats: [
    { label: "A player who has won the Conference League", trophy: "UEFA Conference League" },
    { label: "A Polish player", nat: "Poland" },
    { label: "A Premier League playmaker (CAM)", posCode: "CAM", league: "Premier League" }] },
  { date: '2026-12-30', no: 16, title: "Second Division Heroes", cats: [
    { label: "A player who has won Serie B", trophy: "Serie B" },
    { label: "A Serie A striker aged 25 or under", posCode: "ST", league: "Serie A Enilive", maxAge: 25 },
    { label: "An Algerian player", nat: "Algeria" }] },
  { date: '2026-12-31', no: 17, title: "Iberian Nights", cats: [
    { label: "A player who has played for Benfica", played: "Benfica" },
    { label: "A left-footed forward", foot: "Left", pos: "Forward" },
    { label: "A La Liga defensive midfielder", posCode: "CDM", league: "LALIGA EA SPORTS" }] },
  { date: '2027-01-01', no: 18, title: "New Year, New Names", cats: [
    { label: "A La Liga player aged 21 or under", league: "LALIGA EA SPORTS", maxAge: 21 },
    { label: "A player who has played for Celtic", played: "Celtic" },
    { label: "An American player", nat: "United States" }] },
  { date: '2027-01-02', no: 19, title: "Cup Specialists", cats: [
    { label: "A player who has won the Copa del Rey", trophy: "Copa del Rey" },
    { label: "A Portuguese player", nat: "Portugal" },
    { label: "A Bundesliga goalkeeper", league: "Bundesliga", pos: "Goalkeeper" }] },
  { date: '2027-01-03', no: 20, title: "Passport Stamps", cats: [
    { label: "A player who has played for Sporting CP", played: "Sporting CP" },
    { label: "An Asian player", cont: "Asia" },
    { label: "A Ligue 1 midfielder", league: "Ligue 1 McDonald's", pos: "Midfielder" }] },
  { date: '2027-01-04', no: 21, title: "Trusty Right Foot", cats: [
    { label: "A right-footed defender aged 21 or under", pos: "Defender", foot: "Right", maxAge: 21 },
    { label: "A player who has won the Europa League", trophy: "UEFA Europa League" },
    { label: "A Premier League left-back", league: "Premier League", posCode: "LB" }] },
  { date: '2027-01-05', no: 22, title: "Seasoned Pros", cats: [
    { label: "A midfielder aged 32 or older", pos: "Midfielder", minAge: 32 },
    { label: "A North or Central American player", cont: "North America" },
    { label: "A Serie A player who has played for Juventus", league: "Serie A Enilive", played: "Juventus" }] },
  { date: '2027-01-06', no: 23, title: "Twinkle Toes", cats: [
    { label: "A striker with 4-star skill moves", posCode: "ST", minSkill: 4 },
    { label: "A Belgian player", nat: "Belgium" },
    { label: "A La Liga player who has won the Champions League", league: "LALIGA EA SPORTS", trophy: "UEFA Champions League" }] },
  { date: '2027-01-07', no: 24, title: "Well Travelled", cats: [
    { label: "A player who has played for eight or more clubs", minClubs: 8 },
    { label: "A French defender", nat: "France", pos: "Defender" },
    { label: "A Bundesliga player aged 21 or under", league: "Bundesliga", maxAge: 21 }] },
  { date: '2027-01-08', no: 25, title: "Silky Playmakers", cats: [
    { label: "A player known for a delicate chip shot", style: "Chip Shot" },
    { label: "A German player", nat: "Germany" },
    { label: "A Premier League goalkeeper", league: "Premier League", pos: "Goalkeeper" }] }
];

// Fame proxy used when views.json is absent: a blend of what makes a player easy to name, not just how good he is.
// rating (quality) + club prestige (average of the club's best 14 ratings: big clubs get more coverage) + league (Premier League is watched most)
// + honours (major trophies) + career length (older and well-travelled players are seen more) + position (attackers are named more than keepers or defenders).
const clubTop = (() => {
  const by = new Map();
  for (const p of players) { const k = p.club; if (!by.has(k)) by.set(k, []); by.get(k).push(+p.rating || 0); }
  const m = new Map();
  for (const [k, v] of by) { v.sort((a, b) => b - a); const t = v.slice(0, 14); m.set(k, t.reduce((a, b) => a + b, 0) / t.length); }
  return m;
})();
const LEAGUE_BONUS = { 'Premier League': 8, 'LALIGA EA SPORTS': 4, 'Serie A Enilive': 2, Bundesliga: 2, "Ligue 1 McDonald's": 0 };
const POS_BONUS = { Forward: 6, Midfielder: 3, Defender: 0, Goalkeeper: -3 };
const proxyFame = p => {
  const trophies = (p.majorTrophiesRecorded || '').split(' | ').filter(Boolean).length;
  const clubs = (p.clubsPlayedFor || '').split(' | ').filter(Boolean).length;
  return (+p.rating || 0) * 1.0
    + ((clubTop.get(p.club) || 65) - 65) * 1.2
    + (LEAGUE_BONUS[p.league] || 0)
    + Math.min(trophies, 8) * 1.5
    + Math.min(clubs, 6) * 0.8
    + Math.min(Math.max((+p.age || 20) - 18, 0), 14) * 0.4
    + (POS_BONUS[p.position] || 0);
};
const fame = p => (VIEWS && Number.isFinite(VIEWS[p.name])) ? VIEWS[p.name] : proxyFame(p);
const arr = x => Array.isArray(x) ? x : [x];
const clubsOf = p => [p.club, ...(p.clubsPlayedFor || '').split(' | ').map(x => x.replace(/\s*\([^)]*\)\s*$/, '').trim())].filter(Boolean);
const trophiesOf = p => (p.majorTrophiesRecorded || '').split(' | ').map(x => x.replace(/^\d{4}\s+/, '').replace(/\s*\([^)]*\)\s*$/, '').trim()).filter(Boolean);
// Optional extra filters: posCode, foot (Left|Right), minAge/maxAge, trophy, played (a club name), style (play style), cont/notCont (continent), notNat, minSkill (skill moves), minClubs. nat/posCode/cont accept lists.
const fits = (c, p) => (!c.club || p.club === c.club) && (!c.nat || arr(c.nat).includes(p.nationality)) && (!c.notNat || !arr(c.notNat).includes(p.nationality)) && (!c.league || p.league === c.league) && (!c.pos || p.position === c.pos) && (!c.posCode || arr(c.posCode).includes(p.positionCode)) && (!c.foot || p.preferredFoot === c.foot) && (!c.minAge || p.age >= c.minAge) && (!c.maxAge || p.age <= c.maxAge) && (!c.trophy || trophiesOf(p).includes(c.trophy)) && (!c.played || clubsOf(p).includes(c.played)) && (!c.style || (p.playStyles || []).concat(p.playStylePlus || []).some(x => x.replace(/\+$/, '') === c.style)) && (!c.cont || arr(c.cont).includes(p.continent)) && (!c.notCont || !arr(c.notCont).includes(p.continent)) && (!c.minSkill || p.skillMoves >= c.minSkill) && (!c.minClubs || new Set(clubsOf(p)).size >= c.minClubs);
const poolCache = new Map();
function pool(c) {
  const k = JSON.stringify(Object.assign({}, c, { label: undefined, sub: undefined }));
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
// The roster only holds players from the top five leagues, so any category not tied to a club or league says so.
DAYS.forEach(d => d.cats.forEach(c => { if (!c.club && !c.league && !c.sub) c.sub = 'in the top five leagues'; }));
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
