'use strict';
// One cryptic clue a day. The answer, hints and explanation stay on the server until the player asks for them.
// To add a day: append { date, no, clue, answer, hints:[3 strings], explain }. After the last date the clues repeat in order.
const CLUES = [
  { date: '2026-12-08', no: 1, clue: "Muddle by setter produces Argentine genius", answer: 'MESSI',
    hints: ["It is a charade: two small pieces joined together.","“Muddle” gives the first four letters; “setter” (the person writing the clue) is a single letter.","The definition is “Argentine genius”."],
    explain: "MESS (muddle) + I (the setter) = MESSI. “Argentine genius” is the definition." },
  { date: '2026-12-09', no: 2, clue: "Strangely, a tin cap makes the skipper", answer: 'CAPTAIN',
    hints: ["It is an anagram: “strangely” tells you to shuffle some letters.","The letters to shuffle are A TIN CAP. The definition is “the skipper”.","The answer wears the armband."],
    explain: "An anagram of A TIN CAP (“strangely”) gives CAPTAIN. “The skipper” is the definition." },
  { date: '2026-12-10', no: 3, clue: "Spurs striker, we hear, has a walking stick", answer: 'KANE',
    hints: ["“We hear” signals a homophone: the answer sounds like another word.","The other word is a walking stick.","The definition is “Spurs striker”."],
    explain: "KANE sounds like CANE (a walking stick). “Spurs striker” is the definition." },
  { date: '2026-12-11', no: 4, clue: "Goalkeeper is where Woods often found himself", answer: 'GREEN',
    hints: ["Think golf rather than football for a moment.","Tiger.","It is a double definition: a golf course feature, and an England goalkeeper named Robert."],
    explain: "A double definition. Robert Green is a goalkeeper, and the golfer Tiger Woods often found himself on the green.",
    by: 'Max Bougeard' },
  { date: '2026-12-12', no: 5, clue: "Arsenal great: bird followed by railway", answer: 'HENRY',
    hints: ["It is a charade: two small pieces joined together.","A farmyard bird, then the usual abbreviation for railway.","The definition is “Arsenal great”; his first name is Thierry."],
    explain: "HEN (bird) + RY (railway) = HENRY. “Arsenal great” is the definition." },
  { date: '2026-12-13', no: 6, clue: "Arsenal boss for decades: cyst followed by Germany, briefly", answer: 'WENGER',
    hints: ["It is a charade: two small pieces joined together.","A cyst or lump on the skin, then an abbreviation of Germany.","The definition is “Arsenal boss for decades”; he is Arsène."],
    explain: "WEN (cyst) + GER (Germany, briefly) = WENGER. “Arsenal boss for decades” is the definition." },
  { date: '2026-12-14', no: 7, clue: "Not on team, caught in an illegal position", answer: 'OFFSIDE',
    hints: ["It is a charade: two smaller words placed side by side.","The definition is at the end: “caught in an illegal position”.","“Not on” gives the first three letters: OFF."],
    explain: "OFF (not on) + SIDE (team) = OFFSIDE. “Caught in an illegal position” is the definition." }
];

const START = Date.UTC(2026, 11, 8);
const dayNumber = day => Math.round((Date.parse(day + 'T00:00:00Z') - START) / 86400000);
function clueFor(day) {
  const exact = CLUES.find(c => c.date === day);
  if (exact) return exact;
  const n = dayNumber(day);
  return CLUES[((n % CLUES.length) + CLUES.length) % CLUES.length];
}
const issue = (day, c) => (c.date === day ? c.no : Math.max(1, dayNumber(day) + 1));
const publicView = day => { const c = clueFor(day); return { day, no: issue(day, c), title: c.title, by: c.by || '', clue: c.clue, len: c.answer.length, enumeration: `(${c.answer.length})`, hints: c.hints.length }; };
const guess = (day, text) => { const c = clueFor(day); const ok = String(text || '').toUpperCase().replace(/[^A-Z]/g, '') === c.answer; return ok ? { correct: true, answer: c.answer, explain: c.explain } : { correct: false }; };
const hint = (day, n) => { const c = clueFor(day); return n >= 1 && n <= c.hints.length ? { hint: c.hints[n - 1] } : null; };
const reveal = day => { const c = clueFor(day); return { answer: c.answer, explain: c.explain }; };
// Every playable day from the first puzzle up to `today`, newest first, for the archive list.
function listDays(today) {
  const out = [];
  const n = dayNumber(today);
  for (let i = n; i >= 0; i--) { const day = new Date(START + i * 86400000).toISOString().slice(0, 10); out.push({ day, no: i + 1, title: clueFor(day).title }); }
  return out;
}

const TITLES = {"2026-12-08": "Kick-off Teaser", "2026-12-09": "Half-time Head Scratcher", "2026-12-10": "Dugout Debate", "2026-12-11": "For the Trees", "2026-12-12": "Stoppage Time", "2026-12-13": "Penalty Spot Puzzle", "2026-12-14": "Golden Boot Brain Bender"};
CLUES.forEach(p => { p.title = TITLES[p.date]; });
module.exports = { listDays, CLUES, clueFor, publicView, guess, hint, reveal };
