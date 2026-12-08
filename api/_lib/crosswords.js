'use strict';
// Mini crosswords. Each puzzle: a 5x5 grid (# = block), and a clue for every word.
// The solution letters stay on the server: /api/crossword never sends them (except when the player chooses "Reveal").
// To add a day: append { date, no, grid:[5 rows], across:[{n,r,c,clue,answer}], down:[...] } keeping dates in order.
// After the last date the puzzles repeat in order, so add new ones before then.
const PUZZLES = [
  { date: '2026-12-08', no: 1, grid: ["SPELL","T#X#O","RETRO","I#R#S","PHASE"],
    across: [{"n":1,"r":0,"c":0,"clue":"Brief stint at a club, perhaps on loan","answer":"SPELL"},{"n":4,"r":2,"c":0,"clue":"Throwback shirt style","answer":"RETRO"},{"n":5,"r":4,"c":0,"clue":"Stage of a match, as in a ___ of play","answer":"PHASE"}],
    down: [{"n":1,"r":0,"c":0,"clue":"The club’s kit, in old-school terms","answer":"STRIP"},{"n":2,"r":0,"c":2,"clue":"___ time: what a level cup tie goes to","answer":"EXTRA"},{"n":3,"r":0,"c":4,"clue":"___ ball: anyone’s to win","answer":"LOOSE"}] },
  { date: '2026-12-09', no: 2, grid: ["#STAR","I#O#E","SQUAD","C#R#S","OPEN#"],
    across: [{"n":1,"r":0,"c":1,"clue":"Big name on the team sheet","answer":"STAR"},{"n":5,"r":2,"c":0,"clue":"The group of players a manager picks from","answer":"SQUAD"},{"n":6,"r":4,"c":0,"clue":"___ play: not a set piece","answer":"OPEN"}],
    down: [{"n":2,"r":0,"c":2,"clue":"Ivorian who bossed City’s midfield, Yaya","answer":"TOURE"},{"n":3,"r":0,"c":4,"clue":"Liverpool’s nickname","answer":"REDS"},{"n":4,"r":1,"c":0,"clue":"One-name Spanish playmaker in Real Madrid’s three-in-a-row Champions League sides","answer":"ISCO"}] },
  { date: '2026-12-10', no: 3, grid: ["S#ARM","I#G#E","LEEDS","V#N#S","AET#I"],
    across: [{"n":2,"r":0,"c":2,"clue":"Part of the body you must not use to control the ball","answer":"ARM"},{"n":4,"r":2,"c":0,"clue":"Elland Road club","answer":"LEEDS"},{"n":5,"r":4,"c":0,"clue":"Scoreline abbreviation after extra time","answer":"AET"}],
    down: [{"n":1,"r":0,"c":0,"clue":"Bernardo or David, a City playmaker","answer":"SILVA"},{"n":2,"r":0,"c":2,"clue":"Negotiator who works for a player","answer":"AGENT"},{"n":3,"r":0,"c":4,"clue":"Argentine with eight Ballons d’Or","answer":"MESSI"}] },
  { date: '2026-12-11', no: 4, grid: ["DIP#S","E#L#P","BRAVE","U#C#E","T#END"],
    across: [{"n":1,"r":0,"c":0,"clue":"Late drop on a dipping volley","answer":"DIP"},{"n":4,"r":2,"c":0,"clue":"Fearless, like a keeper diving at a striker’s feet","answer":"BRAVE"},{"n":5,"r":4,"c":2,"clue":"Half of the pitch you attack: swap ___s at half-time","answer":"END"}],
    down: [{"n":1,"r":0,"c":0,"clue":"First appearance for a club","answer":"DEBUT"},{"n":2,"r":0,"c":2,"clue":"Position in the league table","answer":"PLACE"},{"n":3,"r":0,"c":4,"clue":"Pace","answer":"SPEED"}] },
  { date: '2026-12-12', no: 5, grid: ["CHIP#","I#N#D","TITLE","Y#E#E","#TRIP"],
    across: [{"n":1,"r":0,"c":0,"clue":"Delicate lift over the keeper","answer":"CHIP"},{"n":4,"r":2,"c":0,"clue":"What the league winners claim","answer":"TITLE"},{"n":5,"r":4,"c":1,"clue":"Foul that sends an opponent tumbling","answer":"TRIP"}],
    down: [{"n":1,"r":0,"c":0,"clue":"Manchester club in sky blue","answer":"CITY"},{"n":2,"r":0,"c":2,"clue":"Milan side in blue and black","answer":"INTER"},{"n":3,"r":1,"c":4,"clue":"___-lying playmaker","answer":"DEEP"}] },
  { date: '2026-12-13', no: 6, grid: ["REFER","##L#U","TRAIN","O#I##","EARLY"],
    across: [{"n":1,"r":0,"c":0,"clue":"Send a decision to the VAR","answer":"REFER"},{"n":4,"r":2,"c":0,"clue":"Practise on the training ground","answer":"TRAIN"},{"n":5,"r":4,"c":0,"clue":"___ goal: scored in the opening minutes","answer":"EARLY"}],
    down: [{"n":2,"r":0,"c":2,"clue":"Natural creativity on the ball","answer":"FLAIR"},{"n":3,"r":0,"c":4,"clue":"Forward’s move beyond the defence","answer":"RUN"},{"n":4,"r":2,"c":0,"clue":"Poke it in with this part of the boot","answer":"TOE"}] },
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
