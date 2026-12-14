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
  { date: '2026-12-14', no: 7, grid: ["SKILL","O###E","CONTE","K###D","SAVES"],
    across: [{"n":1,"r":0,"c":0,"clue":"What a player like Messi has in abundance","answer":"SKILL"},{"n":3,"r":2,"c":0,"clue":"Antonio, Italian manager who won the league with Chelsea and Inter","answer":"CONTE"},{"n":4,"r":4,"c":0,"clue":"Goalkeeper's stops","answer":"SAVES"}],
    down: [{"n":1,"r":0,"c":0,"clue":"Pulled up over the shin pads","answer":"SOCKS"},{"n":2,"r":0,"c":4,"clue":"Elland Road club, the Whites","answer":"LEEDS"}] },
  { date: '2026-12-15', no: 8, grid: ["SPEED","I###U","LECCE","V###L","ALVES"],
    across: [{"n":1,"r":0,"c":0,"clue":"Pace: what a winger needs to beat the full-back","answer":"SPEED"},{"n":3,"r":2,"c":0,"clue":"Serie A side from the heel of Italy","answer":"LECCE"},{"n":4,"r":4,"c":0,"clue":"Dani, the attacking Brazilian right-back who won everything with Barcelona","answer":"ALVES"}],
    down: [{"n":1,"r":0,"c":0,"clue":"Bernardo, City's playmaker who also plays for Portugal","answer":"SILVA"},{"n":2,"r":0,"c":4,"clue":"Aerial or ground contests for the ball","answer":"DUELS"}] },
  { date: '2026-12-16', no: 9, grid: ["BLUES","E###W","TABLE","I###E","STRIP"],
    across: [{"n":1,"r":0,"c":0,"clue":"Chelsea's nickname","answer":"BLUES"},{"n":3,"r":2,"c":0,"clue":"League standings","answer":"TABLE"},{"n":4,"r":4,"c":0,"clue":"A club's playing kit","answer":"STRIP"}],
    down: [{"n":1,"r":0,"c":0,"clue":"Seville club in green and white","answer":"BETIS"},{"n":2,"r":0,"c":4,"clue":"Keeper who rushes out ahead of his defence: a ___","answer":"SWEEP"}] },
  { date: '2026-12-17', no: 10, grid: ["SHIRT","T###I","UPSET","D###L","STOKE"],
    across: [{"n":1,"r":0,"c":0,"clue":"Number 7 or number 9, for example","answer":"SHIRT"},{"n":3,"r":2,"c":0,"clue":"A shock result","answer":"UPSET"},{"n":4,"r":4,"c":0,"clue":"Potters' home town","answer":"STOKE"}],
    down: [{"n":1,"r":0,"c":0,"clue":"On the bottom of your boots","answer":"STUDS"},{"n":2,"r":0,"c":4,"clue":"What the league leaders chase","answer":"TITLE"}] },
  { date: '2026-12-18', no: 11, grid: ["MEDAL","O###I","YAMAL","E###L","SLIDE"],
    across: [{"n":1,"r":0,"c":0,"clue":"Winners get one around the neck","answer":"MEDAL"},{"n":3,"r":2,"c":0,"clue":"Lamine, teenage Barcelona and Spain winger","answer":"YAMAL"},{"n":4,"r":4,"c":0,"clue":"___ tackle: a risky challenge on the ground","answer":"SLIDE"}],
    down: [{"n":1,"r":0,"c":0,"clue":"David, long-serving Scot who managed Everton and West Ham","answer":"MOYES"},{"n":2,"r":0,"c":4,"clue":"French club from the north that won Ligue 1 in 2021","answer":"LILLE"}] },
  { date: '2026-12-19', no: 12, grid: ["ROUND","A###R","MESSI","O###V","SCORE"],
    across: [{"n":1,"r":0,"c":0,"clue":"One of the stages of the FA Cup","answer":"ROUND"},{"n":3,"r":2,"c":0,"clue":"Lionel, Argentina's World Cup-winning captain in 2022","answer":"MESSI"},{"n":4,"r":4,"c":0,"clue":"What you do to win a match","answer":"SCORE"}],
    down: [{"n":1,"r":0,"c":0,"clue":"Sergio, Real Madrid's defender famed for late headers","answer":"RAMOS"},{"n":2,"r":0,"c":4,"clue":"Strike the ball hard and long","answer":"DRIVE"}] },
  { date: '2026-12-20', no: 13, grid: ["GUARD","R###R","ONANA","U###W","POSTS"],
    across: [{"n":1,"r":0,"c":0,"clue":"___ of honour: applause for the champions","answer":"GUARD"},{"n":3,"r":2,"c":0,"clue":"André, Cameroonian goalkeeper who joined Manchester United","answer":"ONANA"},{"n":4,"r":4,"c":0,"clue":"The uprights, and the crossbar","answer":"POSTS"}],
    down: [{"n":1,"r":0,"c":0,"clue":"Stage before the knockouts at a World Cup","answer":"GROUP"},{"n":2,"r":0,"c":4,"clue":"Matches that finish level","answer":"DRAWS"}] },
  { date: '2026-12-21', no: 14, grid: ["DRILL","I###O","VILLA","E###N","SHOTS"],
    across: [{"n":1,"r":0,"c":0,"clue":"Training ground exercise","answer":"DRILL"},{"n":3,"r":2,"c":0,"clue":"Aston ___ , the Claret and Blue club from Birmingham","answer":"VILLA"},{"n":4,"r":4,"c":0,"clue":"Efforts at goal","answer":"SHOTS"}],
    down: [{"n":1,"r":0,"c":0,"clue":"Winning a penalty by going down too easily","answer":"DIVES"},{"n":2,"r":0,"c":4,"clue":"Spells at another club on temporary terms","answer":"LOANS"}] },
  { date: '2026-12-22', no: 15, grid: ["STEAL","A###I","LAZIO","A###N","HEADS"],
    across: [{"n":1,"r":0,"c":0,"clue":"Win the ball off an opponent","answer":"STEAL"},{"n":3,"r":2,"c":0,"clue":"Rome club in sky blue","answer":"LAZIO"},{"n":4,"r":4,"c":0,"clue":"Goes up and nods it in","answer":"HEADS"}],
    down: [{"n":1,"r":0,"c":0,"clue":"Mohamed, Liverpool's Egyptian King","answer":"SALAH"},{"n":2,"r":0,"c":4,"clue":"England's nickname: the Three ___","answer":"LIONS"}] },
  { date: '2026-12-23', no: 16, grid: ["CHEAT","A###R","REECE","D###N","SHOOT"],
    across: [{"n":1,"r":0,"c":0,"clue":"Gamesmanship may be seen as this","answer":"CHEAT"},{"n":3,"r":2,"c":0,"clue":"James, Chelsea's England defender who wears the captain's armband","answer":"REECE"},{"n":4,"r":4,"c":0,"clue":"Take a shot","answer":"SHOOT"}],
    down: [{"n":1,"r":0,"c":0,"clue":"Yellow or red","answer":"CARDS"},{"n":2,"r":0,"c":4,"clue":"Alexander-Arnold, Liverpool and England right-back","answer":"TRENT"}] },
  { date: '2026-12-24', no: 17, grid: ["TERRY","R###O","INTER","C###K","KEANE"],
    across: [{"n":1,"r":0,"c":0,"clue":"John, Chelsea's captain and centre-back","answer":"TERRY"},{"n":3,"r":2,"c":0,"clue":"Milan club in black and blue","answer":"INTER"},{"n":4,"r":4,"c":0,"clue":"Roy, Manchester United's combative Irish captain","answer":"KEANE"}],
    down: [{"n":1,"r":0,"c":0,"clue":"Hat-___: three goals in a game","answer":"TRICK"},{"n":2,"r":0,"c":4,"clue":"Dwight, Trinidadian striker who played with Cole at United","answer":"YORKE"}] },
  { date: '2026-12-25', no: 18, grid: ["DREAM","U###A","MOUNT","M###C","YOUTH"],
    across: [{"n":1,"r":0,"c":0,"clue":"Fantasy team or ___ team","answer":"DREAM"},{"n":3,"r":2,"c":0,"clue":"Mason, England midfielder who moved from Chelsea to Manchester United","answer":"MOUNT"},{"n":4,"r":4,"c":0,"clue":"___ team: where academy players start out","answer":"YOUTH"}],
    down: [{"n":1,"r":0,"c":0,"clue":"Let the ball run through without touching it: sell a ___","answer":"DUMMY"},{"n":2,"r":0,"c":4,"clue":"Ninety minutes against your rivals","answer":"MATCH"}] },
  { date: '2026-12-26', no: 19, grid: ["TOUCH","H###O","ROBBO","O###P","WINGS"],
    across: [{"n":1,"r":0,"c":0,"clue":"Skill on the ball, or the sideline","answer":"TOUCH"},{"n":3,"r":2,"c":0,"clue":"Fans' nickname for Liverpool's Scottish left-back Andy Robertson","answer":"ROBBO"},{"n":4,"r":4,"c":0,"clue":"Where the wide players play","answer":"WINGS"}],
    down: [{"n":1,"r":0,"c":0,"clue":"___-in: restart from the touchline","answer":"THROW"},{"n":2,"r":0,"c":4,"clue":"Queens Park Rangers' nickname","answer":"HOOPS"}] },
  { date: '2026-12-27', no: 20, grid: ["CROSS","L###W","EXTRA","A###N","TEAMS"],
    across: [{"n":1,"r":0,"c":0,"clue":"Delivery from wide into the box","answer":"CROSS"},{"n":3,"r":2,"c":0,"clue":"___ time: after 90 minutes","answer":"EXTRA"},{"n":4,"r":4,"c":0,"clue":"Eleven a side","answer":"TEAMS"}],
    down: [{"n":1,"r":0,"c":0,"clue":"American word for a football boot","answer":"CLEAT"},{"n":2,"r":0,"c":4,"clue":"Swansea's nickname","answer":"SWANS"}] },
  { date: '2026-12-28', no: 21, grid: ["SCOUT","U###O","POINT","E###T","RODRI"],
    across: [{"n":1,"r":0,"c":0,"clue":"Talent spotter who watches players in action","answer":"SCOUT"},{"n":3,"r":2,"c":0,"clue":"Reward for a draw","answer":"POINT"},{"n":4,"r":4,"c":0,"clue":"Spanish midfield anchor who won the Ballon d'Or in 2024","answer":"RODRI"}],
    down: [{"n":1,"r":0,"c":0,"clue":"___ Cup: Europe's season opener","answer":"SUPER"},{"n":2,"r":0,"c":4,"clue":"Francesco, Roma's one-club legend","answer":"TOTTI"}] },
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

const TITLES = {"2026-12-08": "Opening Whistle", "2026-12-09": "Rotation Game", "2026-12-10": "Transfer Deadline", "2026-12-11": "Fresh Legs", "2026-12-12": "The Run-In", "2026-12-13": "Away Days", "2026-12-14": "Crossbar Classic", "2026-12-15": "Set Piece", "2026-12-16": "Back of the Net", "2026-12-17": "Deadline Day", "2026-12-18": "Cup Tie", "2026-12-19": "Stoppage Time", "2026-12-20": "Top of the Table", "2026-12-21": "Christmas Table", "2026-12-22": "Festive Fixtures", "2026-12-23": "Boxing Day", "2026-12-24": "Derby Day", "2026-12-25": "Training Ground", "2026-12-26": "Wing Play", "2026-12-27": "Penalty Spot", "2026-12-28": "Full Time"};
PUZZLES.forEach(p => { p.title = TITLES[p.date]; });
module.exports = { listDays, PUZZLES, crosswordFor, publicView, check, reveal, SIZE, words };
