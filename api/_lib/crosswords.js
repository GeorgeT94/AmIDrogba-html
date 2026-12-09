'use strict';
// Mini crosswords. Each puzzle: a 5x5 grid (# = block), and a clue for every word.
// The solution letters stay on the server: /api/crossword never sends them (except when the player chooses "Reveal").
// To add a day: append { date, no, grid:[5 rows], across:[{n,r,c,clue,answer}], down:[...] } keeping dates in order.
// After the last date the puzzles repeat in order, so add new ones before then.
const PUZZLES = [
  { date: '2026-12-08', no: 1, grid: ["KLOPP","I###I","CLEAR","K###E","SPURS"],
    across: [{"n":1,"r":0,"c":0,"clue":"Jürgen, the German who led Liverpool to the title in 2020","answer":"KLOPP"},{"n":3,"r":2,"c":0,"clue":"Hoof it away from danger","answer":"CLEAR"},{"n":4,"r":4,"c":0,"clue":"Tottenham’s nickname","answer":"SPURS"}],
    down: [{"n":1,"r":0,"c":0,"clue":"Free ___: awarded after a foul","answer":"KICKS"},{"n":2,"r":0,"c":4,"clue":"Robert, the Frenchman on Arsenal’s Invincibles wing","answer":"PIRES"}] },
  { date: '2026-12-09', no: 2, grid: ["#STAR","I#O#E","SQUAD","C#R#S","OPEN#"],
    across: [{"n":1,"r":0,"c":1,"clue":"Big name on the team sheet","answer":"STAR"},{"n":5,"r":2,"c":0,"clue":"The group of players a manager picks from","answer":"SQUAD"},{"n":6,"r":4,"c":0,"clue":"___ play: not a set piece","answer":"OPEN"}],
    down: [{"n":2,"r":0,"c":2,"clue":"Ivorian who bossed City’s midfield, Yaya","answer":"TOURE"},{"n":3,"r":0,"c":4,"clue":"Liverpool’s nickname","answer":"REDS"},{"n":4,"r":1,"c":0,"clue":"One-name Spanish playmaker in Real Madrid’s three-in-a-row Champions League sides","answer":"ISCO"}] },
  { date: '2026-12-10', no: 3, grid: ["#SENT","REVIE","ARENA","MINE#","SET##"],
    across: [{"n":1,"r":0,"c":1,"clue":"___ off: shown a red card","answer":"SENT"},{"n":5,"r":1,"c":0,"clue":"Don, the manager who won the league with Leeds","answer":"REVIE"},{"n":6,"r":2,"c":0,"clue":"Stadium","answer":"ARENA"},{"n":7,"r":3,"c":0,"clue":"Shout from a player claiming the ball: “___!”","answer":"MINE"},{"n":8,"r":4,"c":0,"clue":"___ piece: corner or free kick","answer":"SET"}],
    down: [{"n":1,"r":0,"c":1,"clue":"Italy’s top division: ___ A","answer":"SERIE"},{"n":2,"r":0,"c":2,"clue":"Big occasion, such as a World Cup","answer":"EVENT"},{"n":3,"r":0,"c":3,"clue":"Shirt number of a classic centre-forward","answer":"NINE"},{"n":4,"r":0,"c":4,"clue":"Traditional half-time drink","answer":"TEA"},{"n":5,"r":1,"c":0,"clue":"Derby County’s nickname","answer":"RAMS"}] },
  { date: '2026-12-11', no: 4, grid: ["##TAP","PIRLO","UNION","STAND","HOLE#"],
    across: [{"n":1,"r":0,"c":2,"clue":"___-in: the easiest kind of goal","answer":"TAP"},{"n":4,"r":1,"c":0,"clue":"Andrea, Italy’s “Architect” in midfield","answer":"PIRLO"},{"n":6,"r":2,"c":0,"clue":"Berlin club that reached the Champions League in 2023","answer":"UNION"},{"n":7,"r":3,"c":0,"clue":"Where fans watch from: the main ___","answer":"STAND"},{"n":8,"r":4,"c":0,"clue":"Where a number 10 plays: “in the ___”","answer":"HOLE"}],
    down: [{"n":1,"r":0,"c":2,"clue":"Short spell with a club before signing a contract","answer":"TRIAL"},{"n":2,"r":0,"c":3,"clue":"Unmarked: left all ___ at the far post","answer":"ALONE"},{"n":3,"r":0,"c":4,"clue":"Across the ___: Britain’s view of MLS","answer":"POND"},{"n":4,"r":1,"c":0,"clue":"___ up: move the defensive line forward","answer":"PUSH"},{"n":5,"r":1,"c":1,"clue":"Dive ___ a tackle","answer":"INTO"}] },
  { date: '2026-12-12', no: 5, grid: ["##REF","#ROMA","BUYER","ALARM","RELY#"],
    across: [{"n":1,"r":0,"c":2,"clue":"Man in the middle with the whistle","answer":"REF"},{"n":4,"r":1,"c":1,"clue":"Serie A club from the Italian capital","answer":"ROMA"},{"n":5,"r":2,"c":0,"clue":"Club paying the fee in a transfer","answer":"BUYER"},{"n":6,"r":3,"c":0,"clue":"Raise the ___: shout that the defence is under threat","answer":"ALARM"},{"n":7,"r":4,"c":0,"clue":"___ on: trust, like a keeper on his back four","answer":"RELY"}],
    down: [{"n":1,"r":0,"c":2,"clue":"What “Real” means in Real Madrid","answer":"ROYAL"},{"n":2,"r":0,"c":3,"clue":"Unai, Aston Villa’s manager","answer":"EMERY"},{"n":3,"r":0,"c":4,"clue":"___ club: a smaller side that develops players for a bigger one","answer":"FARM"},{"n":4,"r":1,"c":1,"clue":"Offside ___: it keeps strikers honest","answer":"RULE"},{"n":5,"r":2,"c":0,"clue":"Off the ___: a shot that hits the woodwork","answer":"BAR"}] },
  { date: '2026-12-13', no: 6, grid: ["DIP#T","E#I#R","BARCA","U#L#I","T#OWN"],
    across: [{"n":1,"r":0,"c":0,"clue":"Late drop on a dipping volley","answer":"DIP"},{"n":4,"r":2,"c":0,"clue":"Catalan giants, to their fans","answer":"BARCA"},{"n":5,"r":4,"c":2,"clue":"___ goal: the cruellest way to score","answer":"OWN"}],
    down: [{"n":1,"r":0,"c":0,"clue":"First appearance for a club","answer":"DEBUT"},{"n":2,"r":0,"c":2,"clue":"Andrea, the Italian metronome known as “The Architect”","answer":"PIRLO"},{"n":3,"r":0,"c":4,"clue":"Practise on the training ground","answer":"TRAIN"}] },
  { date: '2026-12-14', no: 7, grid: ["CHEER","A###A","TOTAL","C###L","HENRY"],
    across: [{"n":1,"r":0,"c":0,"clue":"What fans do when the ball hits the net","answer":"CHEER"},{"n":3,"r":2,"c":0,"clue":"___ Football: the Dutch philosophy","answer":"TOTAL"},{"n":4,"r":4,"c":0,"clue":"Arsenal’s all-time record scorer, Thierry","answer":"HENRY"}],
    down: [{"n":1,"r":0,"c":0,"clue":"Keeper’s secure hold","answer":"CATCH"},{"n":2,"r":0,"c":4,"clue":"Fightback from behind","answer":"RALLY"}] },
];

const START = Date.UTC(2026, 11, 8);
const dayNumber = day => Math.round((Date.parse(day + 'T00:00:00Z') - START) / 86400000);

// The puzzle for a calendar day: the one dated that day, otherwise the rotation continues from the first.
function crosswordFor(day) {
  const exact = PUZZLES.find(p => p.date === day);
  if (exact) return exact;
  const n = dayNumber(day);
  return PUZZLES[((n % PUZZLES.length) + PUZZLES.length) % PUZZLES.length];
}

const SIZE = 5;
const words = p => [...p.across.map(w => ({ ...w, dir: 'A' })), ...p.down.map(w => ({ ...w, dir: 'D' }))];

// What the browser gets: the shape and the clues, never the letters.
function publicView(day) {
  const p = crosswordFor(day);
  const issue = PUZZLES.includes(p) && p.date === day ? p.no : Math.max(1, dayNumber(day) + 1);
  const view = w => ({ n: w.n, r: w.r, c: w.c, len: w.answer.length, clue: w.clue });
  return { day, no: issue, title: p.title, size: SIZE, blocks: p.grid.map(r => [...r].map(ch => ch === '#' ? 1 : 0)), across: p.across.map(view), down: p.down.map(view) };
}

// letters: array of 5 strings, '.' or ' ' for an empty square. Squares not in any word are never checked.
function check(day, letters) {
  const p = crosswordFor(day);
  const wrong = [];
  let empty = 0;
  for (let r = 0; r < SIZE; r++) for (let c = 0; c < SIZE; c++) {
    if (p.grid[r][c] === '#') continue;
    const got = String((letters[r] || '')[c] || '').toUpperCase();
    if (!/^[A-Z]$/.test(got)) { empty++; continue; }
    if (got !== p.grid[r][c]) wrong.push([r, c]);
  }
  return { complete: empty === 0 && wrong.length === 0, filled: empty === 0, wrong, empty };
}

const reveal = day => crosswordFor(day).grid.slice();

// Every playable day from the first puzzle up to `today`, newest first, for the archive list.
function listDays(today) {
  const out = [];
  const n = dayNumber(today);
  for (let i = n; i >= 0; i--) { const day = new Date(START + i * 86400000).toISOString().slice(0, 10); out.push({ day, no: i + 1, title: crosswordFor(day).title }); }
  return out;
}

const TITLES = {"2026-12-08": "Opening Whistle", "2026-12-09": "Rotation Game", "2026-12-10": "Transfer Deadline", "2026-12-11": "Fresh Legs", "2026-12-12": "The Run-In", "2026-12-13": "Away Days", "2026-12-14": "Final Day"};
PUZZLES.forEach(p => { p.title = TITLES[p.date]; });
module.exports = { listDays, PUZZLES, crosswordFor, publicView, check, reveal, SIZE, words };
