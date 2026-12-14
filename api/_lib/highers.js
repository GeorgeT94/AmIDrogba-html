'use strict';
// Higher or Lower: five football stats a day. Each round shows one figure and hides the other; the player says whether the hidden one is
// higher or lower. The hidden value stays on the server until a guess is made. Figures are fixed historical records (no active-career totals).
// To add a day: append { date, no, title, rs:[{ stat, a:[name, value], b:[name, value] }×5] }. After the last date the days repeat in order.
const DAYS = [
  { date: '2026-12-14', no: 1, title: "Kick-off", rs: [
    { stat: "Premier League goals", a: ["Jermain Defoe",162], b: ["Dwight Yorke",123] },
    { stat: "Premier League appearances", a: ["Frank Lampard",609], b: ["Wayne Rooney",491] },
    { stat: "England caps", a: ["David Beckham",115], b: ["Paul Gascoigne",57] },
    { stat: "World Cup goals", a: ["Eusébio",9], b: ["Pelé",12] },
    { stat: "International goals", a: ["Pelé",77], b: ["Miroslav Klose",71] }
  ] },
  { date: '2026-12-15', no: 2, title: "First Half", rs: [
    { stat: "Stadium capacity (approx.)", a: ["Molineux",32000], b: ["Maracanã",78000] },
    { stat: "Year the club was founded", a: ["Real Madrid",1902], b: ["Borussia Dortmund",1909] },
    { stat: "European Cup / Champions League wins", a: ["Aston Villa",1], b: ["Chelsea",2] },
    { stat: "Ballon d’Or wins", a: ["Kevin Keegan",2], b: ["Michael Owen",1] },
    { stat: "Premier League titles won", a: ["Rio Ferdinand",6], b: ["Alan Shearer",1] }
  ] },
  { date: '2026-12-16', no: 3, title: "Added Time", rs: [
    { stat: "Goals in a Premier League season", a: ["Harry Kane (2017–18)",30], b: ["Erling Haaland (2022–23)",36] },
    { stat: "Height (cm)", a: ["Erling Haaland",194], b: ["Luka Modrić",172] },
    { stat: "Record transfer fee (€ million)", a: ["Cristiano Ronaldo (2009)",94], b: ["Kylian Mbappé (2018)",180] },
    { stat: "Premier League goals", a: ["Wayne Rooney",208], b: ["Andy Cole",187] },
    { stat: "Premier League appearances", a: ["David James",572], b: ["Eric Cantona",143] }
  ] },
  { date: '2026-12-17', no: 4, title: "Top Corner", rs: [
    { stat: "England caps", a: ["Steven Gerrard",114], b: ["Gary Neville",85] },
    { stat: "World Cup goals", a: ["Diego Maradona",8], b: ["Just Fontaine",13] },
    { stat: "International goals", a: ["Bobby Charlton",49], b: ["Thierry Henry",51] },
    { stat: "Stadium capacity (approx.)", a: ["Old Trafford",74000], b: ["Selhurst Park",25000] },
    { stat: "Year the club was founded", a: ["Tottenham Hotspur",1882], b: ["Rangers",1872] }
  ] },
  { date: '2026-12-18', no: 5, title: "Derby Day", rs: [
    { stat: "European Cup / Champions League wins", a: ["Borussia Dortmund",1], b: ["Tottenham Hotspur",0] },
    { stat: "Ballon d’Or wins", a: ["Steven Gerrard",0], b: ["Zinedine Zidane",1] },
    { stat: "Premier League titles won", a: ["Wayne Rooney",5], b: ["Thierry Henry",2] },
    { stat: "Goals in a Premier League season", a: ["Luis Suárez (2013–14)",31], b: ["Sergio Agüero (2014–15)",26] },
    { stat: "Height (cm)", a: ["Kevin De Bruyne",181], b: ["Mohamed Salah",175] }
  ] },
  { date: '2026-12-19', no: 6, title: "Set-piece", rs: [
    { stat: "Record transfer fee (€ million)", a: ["Gareth Bale (2013)",101], b: ["Neymar (2017)",222] },
    { stat: "Premier League goals", a: ["Thierry Henry",175], b: ["Robbie Fowler",163] },
    { stat: "Premier League appearances", a: ["Patrick Vieira",307], b: ["Paul Scholes",499] },
    { stat: "England caps", a: ["David Seaman",75], b: ["Bobby Moore",108] },
    { stat: "World Cup goals", a: ["Miroslav Klose",16], b: ["Ronaldo (Brazil)",15] }
  ] },
  { date: '2026-12-20', no: 7, title: "Sunday League", rs: [
    { stat: "International goals", a: ["Ali Daei",108], b: ["Alan Shearer",30] },
    { stat: "Stadium capacity (approx.)", a: ["Etihad Stadium",53000], b: ["Brentford Community Stadium",17000] },
    { stat: "Year the club was founded", a: ["Everton",1878], b: ["Sheffield FC",1857] },
    { stat: "European Cup / Champions League wins", a: ["Marseille",1], b: ["Benfica",2] },
    { stat: "Ballon d’Or wins", a: ["Cristiano Ronaldo",5], b: ["Alfredo Di Stéfano",2] }
  ] },
  { date: '2026-12-21', no: 8, title: "Cup Tie", rs: [
    { stat: "Premier League titles won", a: ["Michael Owen",0], b: ["Andy Cole",5] },
    { stat: "Goals in a Premier League season", a: ["Son Heung-min (2021–22)",23], b: ["Thierry Henry (2003–04)",30] },
    { stat: "Height (cm)", a: ["Cristiano Ronaldo",187], b: ["Virgil van Dijk",195] },
    { stat: "Record transfer fee (€ million)", a: ["Gianluigi Buffon (2001)",52], b: ["Paul Pogba (2016)",105] },
    { stat: "Premier League goals", a: ["Paul Scholes",107], b: ["Steven Gerrard",120] }
  ] },
  { date: '2026-12-22', no: 9, title: "Midweek Under Lights", rs: [
    { stat: "Premier League appearances", a: ["Ryan Giggs",632], b: ["Gareth Barry",653] },
    { stat: "England caps", a: ["Gary Lineker",80], b: ["Billy Wright",105] },
    { stat: "World Cup goals", a: ["Ruud Gullit",0], b: ["Gabriel Batistuta",10] },
    { stat: "International goals", a: ["Zlatan Ibrahimović",62], b: ["Romário",55] },
    { stat: "Stadium capacity (approx.)", a: ["Stade de France",80000], b: ["Wembley Stadium",90000] }
  ] },
  { date: '2026-12-23', no: 10, title: "Pre-Christmas", rs: [
    { stat: "Year the club was founded", a: ["Arsenal",1886], b: ["Barcelona",1899] },
    { stat: "European Cup / Champions League wins", a: ["Juventus",2], b: ["Inter Milan",3] },
    { stat: "Ballon d’Or wins", a: ["Marco van Basten",3], b: ["Lionel Messi",8] },
    { stat: "Premier League titles won", a: ["John Terry",5], b: ["Roy Keane",7] },
    { stat: "Goals in a Premier League season", a: ["Mohamed Salah (2017–18)",32], b: ["Alan Shearer (1994–95)",34] }
  ] },
  { date: '2026-12-24', no: 11, title: "Christmas Eve", rs: [
    { stat: "Height (cm)", a: ["Lionel Messi",170], b: ["Romelu Lukaku",191] },
    { stat: "Record transfer fee (€ million)", a: ["Zinedine Zidane (2001)",77], b: ["Luís Figo (2000)",62] },
    { stat: "Premier League goals", a: ["Didier Drogba",104], b: ["Teddy Sheringham",146] },
    { stat: "Premier League appearances", a: ["Steven Gerrard",504], b: ["Thierry Henry",258] },
    { stat: "England caps", a: ["Alan Shearer",63], b: ["Wayne Rooney",120] }
  ] },
  { date: '2026-12-25', no: 12, title: "Christmas Day", rs: [
    { stat: "World Cup goals", a: ["Johan Cruyff",3], b: ["Gerd Müller",14] },
    { stat: "International goals", a: ["Wayne Rooney",53], b: ["Gary Lineker",48] },
    { stat: "Stadium capacity (approx.)", a: ["Craven Cottage",29000], b: ["Villa Park",42000] },
    { stat: "Year the club was founded", a: ["Celtic",1887], b: ["Juventus",1897] },
    { stat: "European Cup / Champions League wins", a: ["Manchester United",3], b: ["Porto",2] }
  ] },
  { date: '2026-12-26', no: 13, title: "Boxing Day", rs: [
    { stat: "Ballon d’Or wins", a: ["Johan Cruyff",3], b: ["Franz Beckenbauer",2] },
    { stat: "Premier League titles won", a: ["Ryan Giggs",13], b: ["Steven Gerrard",0] },
    { stat: "Goals in a Premier League season", a: ["Jamie Vardy (2015–16)",24], b: ["Didier Drogba (2009–10)",29] },
    { stat: "Height (cm)", a: ["Peter Crouch",201], b: ["N’Golo Kanté",168] },
    { stat: "Premier League goals", a: ["Alan Shearer",260], b: ["Ian Wright",113] }
  ] },
  { date: '2026-12-27', no: 14, title: "Festive Fixtures", rs: [
    { stat: "Premier League appearances", a: ["Dennis Bergkamp",315], b: ["Alan Shearer",441] },
    { stat: "England caps", a: ["Bryan Robson",90], b: ["John Terry",78] },
    { stat: "World Cup goals", a: ["Zinedine Zidane",5], b: ["Sándor Kocsis",11] },
    { stat: "International goals", a: ["Gabriel Batistuta",54], b: ["Gerd Müller",68] },
    { stat: "Stadium capacity (approx.)", a: ["Tottenham Hotspur Stadium",62000], b: ["Elland Road",38000] }
  ] },
  { date: '2026-12-28', no: 15, title: "Final Whistle", rs: [
    { stat: "Year the club was founded", a: ["Liverpool",1892], b: ["Nottingham Forest",1865] },
    { stat: "European Cup / Champions League wins", a: ["AC Milan",7], b: ["Newcastle United",0] },
    { stat: "Ballon d’Or wins", a: ["Frank Lampard",0], b: ["Michel Platini",3] },
    { stat: "Premier League titles won", a: ["Gary Neville",8], b: ["Paul Scholes",11] },
    { stat: "Premier League goals", a: ["Michael Owen",150], b: ["Ryan Giggs",109] }
  ] }
];

const START = Date.UTC(2026, 11, 14);
const dayNumber = day => Math.round((Date.parse(day + 'T00:00:00Z') - START) / 86400000);
function dayFor(day) {
  const exact = DAYS.find(d => d.date === day);
  if (exact) return exact;
  const n = dayNumber(day);
  return DAYS[((n % DAYS.length) + DAYS.length) % DAYS.length];
}
const issue = (day, d) => (d.date === day ? d.no : Math.max(1, dayNumber(day) + 1));
const publicView = day => { const d = dayFor(day); return { day, no: issue(day, d), title: d.title, rounds: d.rs.map(x => ({ stat: x.stat, a: { n: x.a[0], v: x.a[1] }, b: { n: x.b[0] } })) }; };
// guess: 'higher' | 'lower' (is the hidden figure higher or lower than the shown one?)
function answer(day, i, guess) {
  const x = dayFor(day).rs[i];
  if (!x || (guess !== 'higher' && guess !== 'lower')) return null;
  return { correct: guess === (x.b[1] > x.a[1] ? 'higher' : 'lower'), value: x.b[1] };
}
function listDays(today) {
  const out = [], n = dayNumber(today);
  for (let i = n; i >= 0; i--) { const day = new Date(START + i * 86400000).toISOString().slice(0, 10); out.push({ day, no: i + 1, title: dayFor(day).title }); }
  return out;
}
module.exports = { DAYS, publicView, answer, listDays };
