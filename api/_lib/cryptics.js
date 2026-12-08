'use strict';
// One cryptic clue a day. The answer, hints and explanation stay on the server until the player asks for them.
// To add a day: append { date, no, clue, answer, hints:[3 strings], explain }. After the last date the clues repeat in order.
const CLUES = [
  { date: '2026-12-08', no: 1, clue: 'Not on team, caught in an illegal position', answer: 'OFFSIDE',
    hints: ['It is a charade: two smaller words placed side by side.', 'The definition is at the end: “caught in an illegal position”.', '“Not on” gives the first three letters: OFF.'],
    explain: 'OFF (not on) + SIDE (team) = OFFSIDE. “Caught in an illegal position” is the definition.' },
  { date: '2026-12-09', no: 2, clue: 'Strangely, a tin cap makes the skipper', answer: 'CAPTAIN',
    hints: ['It is an anagram: “strangely” tells you to shuffle some letters.', 'The letters to shuffle are A TIN CAP. The definition is “the skipper”.', 'The answer wears the armband.'],
    explain: 'An anagram of A TIN CAP (“strangely”) gives CAPTAIN. “The skipper” is the definition.' },
  { date: '2026-12-10', no: 3, clue: 'Forward who may walk out on the job', answer: 'STRIKER',
    hints: ['Both halves of the clue define the answer: a double definition.', 'One meaning is a forward; the other is someone who walks out on the job.', 'It starts with S and a forward’s job is to find the net.'],
    explain: 'Double definition: a forward in football, and a worker who has downed tools (is on strike).' },
  { date: '2026-12-11', no: 4, clue: 'Official found in I prefer', answer: 'REF',
    hints: ['It is a hidden word: the answer is tucked inside other words.', 'Look inside “I prefer”.', 'The definition is the first word: “official”.'],
    explain: 'Hidden in “I pREFer”. “Official” is the definition.' },
  { date: '2026-12-12', no: 5, clue: 'Challenge on the pitch, or fishing gear', answer: 'TACKLE',
    hints: ['Another double definition.', 'One meaning is a challenge for the ball; the other is gear for angling.', 'It rhymes with “shackle”.'],
    explain: 'Double definition: a challenge to win the ball, and equipment for fishing.' },
  { date: '2026-12-13', no: 6, clue: 'Throw on the playing surface', answer: 'PITCH',
    hints: ['A double definition again.', 'One meaning is to throw; the other is where the match is played.', 'It also means the tone of a note.'],
    explain: 'Double definition: to throw, and the field of play.' },
  { date: '2026-12-14', no: 7, clue: 'Angry ball from the wing', answer: 'CROSS',
    hints: ['A double definition.', 'One meaning is annoyed; the other is a ball sent in from the touchline.', 'It is also a mark made with two lines.'],
    explain: 'Double definition: angry, and a ball delivered from the flank into the box.' }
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
const publicView = day => { const c = clueFor(day); return { day, no: issue(day, c), title: c.title, clue: c.clue, len: c.answer.length, enumeration: `(${c.answer.length})`, hints: c.hints.length }; };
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

const TITLES = {"2026-12-08": "Kick-off Teaser", "2026-12-09": "Half-time Head Scratcher", "2026-12-10": "Dugout Debate", "2026-12-11": "Tunnel Vision", "2026-12-12": "Stoppage Time", "2026-12-13": "Penalty Spot Puzzle", "2026-12-14": "Golden Boot Brain Bender"};
CLUES.forEach(p => { p.title = TITLES[p.date]; });
module.exports = { listDays, CLUES, clueFor, publicView, guess, hint, reveal };
