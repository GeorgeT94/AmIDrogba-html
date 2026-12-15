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
  { date: '2026-12-14', no: 7, clue: "Soccer player: “Try a position”", answer: 'GOALIE',
    hints: ["It is a charade: three small pieces joined together.","“Try” is two letters, then add the word “a”, then a word for a position or way of lying.","The definition is “Soccer player”."],
    explain: "GO (try) + A + LIE (position) = GOALIE. “Soccer player” is the definition.",
    by: "" },
  { date: '2026-12-15', no: 8, clue: "Stadium beside lake accommodates second team", answer: 'ARSENAL',
    hints: ["One word “accommodates” another: a letter goes inside a bigger word.","Stadium = ARENA. Put S (second) inside it, then add L (lake) after.","The definition is “team”; it is a north London club."],
    explain: "ARENA (stadium) with S (second) inside it, AR(S)ENA, then L (lake) alongside = ARSENAL. “Team” is the definition.",
    by: "" },
  { date: '2026-12-16', no: 9, clue: "Footballer’s party after right loan arranged", answer: 'RONALDO',
    hints: ["“Arranged” signals an anagram of one part.","Start with R (right). The word to rearrange is LOAN, and the party is DO.","The definition is “Footballer”."],
    explain: "R (right) + an anagram (arranged) of LOAN = ONAL + DO (party) = RONALDO. “Footballer” is the definition.",
    by: "Raich" },
  { date: '2026-12-17', no: 10, clue: "Player newly engaged by club, Leo for one is not good initially", answer: 'SIGNING',
    hints: ["“Initially” tells you to take the first letters of some words.","Leo, for one, is a star SIGN. Then take the first letters of “is not good”.","The definition is “Player newly engaged by club”."],
    explain: "SIGN (Leo, for one) + I N G (the initials of “is not good”) = SIGNING. “Player newly engaged by club” is the definition.",
    by: "Gurney" },
  { date: '2026-12-18', no: 11, clue: "Eleven always comes before a hundred", answer: 'EVERTON',
    hints: ["It is a charade: two words joined together.","A word meaning “always”, then a word for “a hundred” (like a cricketer’s score).","The definition is “Eleven”, as in a football team from Merseyside."],
    explain: "EVER (always) + TON (a hundred) = EVERTON. “Eleven” is the definition: a football team.",
    by: "" },
  { date: '2026-12-19', no: 12, clue: "French striker’s doctor appeared half-cut", answer: 'MBAPPE',
    hints: ["“Half-cut” means half of a word is chopped off.","A doctor’s degree (two letters), then half of “appeared”.","The definition is “French striker”."],
    explain: "MB (doctor) + APPE (“appeared” cut in half) = MBAPPE. “French striker” is the definition.",
    by: "Wiglaf" },
  { date: '2026-12-20', no: 13, clue: "In football move, run faster to leave United floundering", answer: 'TRANSFER',
    hints: ["“Floundering” signals an anagram.","Take the letters of RUN FASTER and remove the one standing for United.","The definition is “football move”."],
    explain: "An anagram (floundering) of RUN FASTER without U (United) = TRANSFER. “Football move” is the definition.",
    by: "Imogen" },
  { date: '2026-12-21', no: 14, clue: "One who managed to treat a lisp? Yes, mostly", answer: 'PAISLEY',
    hints: ["“To treat” signals an anagram.","The letters to rearrange are A LISP plus most of “Yes”.","The definition is “One who managed”: Bob, a legendary Liverpool boss."],
    explain: "An anagram (to treat) of A LISP + YE (“Yes”, mostly) = PAISLEY. Bob Paisley managed Liverpool. “One who managed” is the definition.",
    by: "Hob" },
  { date: '2026-12-22', no: 15, clue: "Special amount of money docked for incentives", answer: 'SPURS',
    hints: ["Something is “docked”: a letter comes off the end of a word.","Special is one letter. A purse is an amount of money; dock its last letter.","The definition is “incentives”; the answer is also a London club."],
    explain: "S (special) + PURSE docked (without its last letter) = SPURS. “Incentives” is the definition, and Spurs are also a football club.",
    by: "Qaos" },
  { date: '2026-12-23', no: 16, clue: "Footballer’s trick using head and turned-over stone", answer: 'NUTMEG',
    hints: ["It is a charade, with one part written backwards.","A slang word for the head, then a precious stone reversed.","The definition is “Footballer’s trick”: playing the ball through an opponent’s legs."],
    explain: "NUT (head) + MEG (GEM, a stone, turned over) = NUTMEG. “Footballer’s trick” is the definition.",
    by: "Alan" },
  { date: '2026-12-24', no: 17, clue: "Sheep indeed upended 1966 winner", answer: 'RAMSEY',
    hints: ["It is a charade, with one part upended.","A male sheep, then “indeed” written backwards.","The definition is “1966 winner”: Sir Alf, England’s World Cup-winning manager."],
    explain: "RAM (sheep) + SEY (YES, “indeed”, upended) = RAMSEY. Sir Alf Ramsey managed England to the 1966 World Cup. “1966 winner” is the definition.",
    by: "Neo" },
  { date: '2026-12-25', no: 18, clue: "French footballer in Post Office misplaced bag", answer: 'POGBA',
    hints: ["“Misplaced” signals an anagram.","PO is the Post Office; the letters to rearrange spell BAG.","The definition is “French footballer”."],
    explain: "PO (Post Office) + GBA (BAG, misplaced) = POGBA. “French footballer” is the definition.",
    by: "Tees" },
  { date: '2026-12-26', no: 19, clue: "Son in pain? He made sure it was all over!", answer: 'HURST',
    hints: ["One small piece goes inside another word.","Pain is HURT; S stands for son.","The definition is “He made sure it was all over!”: a 1966 World Cup final hero."],
    explain: "S (son) inside HURT (pain) = HURST. Geoff Hurst scored England’s last goal of the 1966 final, making sure it was all over. “He made sure it was all over” is the definition.",
    by: "Anto" },
  { date: '2026-12-27', no: 20, clue: "Member of team reconditioning boiler", answer: 'LIBERO',
    hints: ["“Reconditioning” signals an anagram.","The letters to rearrange spell BOILER.","The definition is “Member of team”: a free-roaming defender."],
    explain: "An anagram (reconditioning) of BOILER = LIBERO. “Member of team” is the definition: a sweeper-style defender.",
    by: "Azed" },
  { date: '2026-12-28', no: 21, clue: "French division needing a scorer", answer: 'CANTONA',
    hints: ["It is a charade: two small pieces joined together.","A French administrative division, then the word “a”.","The definition is “scorer”: Eric, a Manchester United legend."],
    explain: "CANTON (a French division) + A = CANTONA. Eric Cantona was a scorer for Manchester United. “Scorer” is the definition.",
    by: "Paul" },
];

const PARTS = {
  MESSI: { def: "Argentine genius", fod: "“Muddle” and “setter”", ind: "“by” (joins the two parts together)" },
  CAPTAIN: { def: "the skipper", fod: "A TIN CAP", ind: "“Strangely” (anagram indicator)" },
  KANE: { def: "Spurs striker", fod: "a walking stick", ind: "“we hear” (homophone indicator)" },
  GREEN: { def: "“Goalkeeper” and “where Woods often found himself”", fod: "There is none: it is a double definition", ind: "“is” (links the two definitions)" },
  HENRY: { def: "Arsenal great", fod: "bird, railway", ind: "“followed by” (joins the parts in order)" },
  WENGER: { def: "Arsenal boss for decades", fod: "cyst, Germany", ind: "“followed by” (joins the parts in order) and “briefly” (shortens Germany)" },
  GOALIE: { def: "Soccer player", fod: "“Try a position”", ind: "None: the pieces are simply run together, with the colon marking where the definition ends" },
  ARSENAL: { def: "team", fod: "stadium, second, lake", ind: "“accommodates” (container: one part goes inside another) and “beside” (puts lake next to it)" },
  RONALDO: { def: "Footballer", fod: "right, loan, party", ind: "“arranged” (anagram indicator)" },
  SIGNING: { def: "Player newly engaged by club", fod: "Leo for one, is not good", ind: "“initially” (take the first letters)" },
  EVERTON: { def: "Eleven", fod: "always, a hundred", ind: "“comes before” (joins the parts in order)" },
  MBAPPE: { def: "French striker", fod: "doctor, appeared", ind: "“half-cut” (take half of the word)" },
  TRANSFER: { def: "football move", fod: "run faster, United", ind: "“floundering” (anagram indicator) and “to leave” (removes a letter)" },
  PAISLEY: { def: "One who managed", fod: "a lisp, Yes", ind: "“to treat” (anagram indicator) and “mostly” (drops the last letter of Yes)" },
  SPURS: { def: "incentives", fod: "special, amount of money", ind: "“docked” (removes the last letter)" },
  NUTMEG: { def: "Footballer’s trick", fod: "head, stone", ind: "“turned-over” (reversal indicator)" },
  RAMSEY: { def: "1966 winner", fod: "sheep, indeed", ind: "“upended” (reversal indicator)" },
  POGBA: { def: "French footballer", fod: "Post Office, bag", ind: "“misplaced” (anagram indicator)" },
  HURST: { def: "He made sure it was all over", fod: "son, pain", ind: "“in” (container: one part goes inside another)" },
  LIBERO: { def: "Member of team", fod: "boiler", ind: "“reconditioning” (anagram indicator)" },
  CANTONA: { def: "Scorer", fod: "French division, a", ind: "“needing” (adds the parts together)" }
};
CLUES.forEach(c => { if (PARTS[c.answer] && !c.parts) c.parts = PARTS[c.answer]; });
// New clues can carry their own `parts: { def, fod, ind }` (definition, fodder, indicator) and the three "show" buttons appear for them.
const START = Date.UTC(2026, 11, 8);
const dayNumber = day => Math.round((Date.parse(day + 'T00:00:00Z') - START) / 86400000);
function clueFor(day) {
  const exact = CLUES.find(c => c.date === day);
  if (exact) return exact;
  const n = dayNumber(day);
  return CLUES[((n % CLUES.length) + CLUES.length) % CLUES.length];
}
const issue = (day, c) => (c.date === day ? c.no : Math.max(1, dayNumber(day) + 1));
const publicView = day => { const c = clueFor(day); return { day, no: issue(day, c), title: c.title, by: c.by || '', clue: c.clue, len: c.answer.length, enumeration: `(${c.answer.length})`, hints: c.hints.length, parts: !!c.parts }; };
const guess = (day, text) => { const c = clueFor(day); const ok = String(text || '').toUpperCase().replace(/[^A-Z]/g, '') === c.answer; return ok ? { correct: true, answer: c.answer, explain: c.explain } : { correct: false }; };
const hint = (day, n) => { const c = clueFor(day); return n >= 1 && n <= c.hints.length ? { hint: c.hints[n - 1] } : null; };
const part = (day, k) => { const c = clueFor(day); return c.parts && ['def', 'fod', 'ind'].includes(k) ? { k, text: c.parts[k] } : null; };
const reveal = day => { const c = clueFor(day); return { answer: c.answer, explain: c.explain }; };
// Every playable day from the first puzzle up to `today`, newest first, for the archive list.
function listDays(today) {
  const out = [];
  const n = dayNumber(today);
  for (let i = n; i >= 0; i--) { const day = new Date(START + i * 86400000).toISOString().slice(0, 10); out.push({ day, no: i + 1, title: clueFor(day).title }); }
  return out;
}

const TITLES = {"2026-12-08":"Kick-off Teaser","2026-12-09":"Half-time Head Scratcher","2026-12-10":"Dugout Debate","2026-12-11":"For the Trees","2026-12-12":"Stoppage Time","2026-12-13":"Penalty Spot Puzzle","2026-12-14":"Back of the Net","2026-12-15":"Top Corner","2026-12-16":"Added Time","2026-12-17":"Clean Sheet","2026-12-18":"Derby Day","2026-12-19":"Set-piece Special","2026-12-20":"Sunday League","2026-12-21":"Cup Tie Challenge","2026-12-22":"Midweek Under Lights","2026-12-23":"Pre-Christmas Puzzler","2026-12-24":"Christmas Eve Kick-off","2026-12-25":"Christmas Day Special","2026-12-26":"Boxing Day Brain Teaser","2026-12-27":"Festive Fixture List","2026-12-28":"Final Whistle Teaser"};
CLUES.forEach(p => { p.title = TITLES[p.date]; });
module.exports = { listDays, CLUES, clueFor, publicView, guess, hint, part, reveal };
