'use strict';
// Promoted or Relegated?: a chain of football stats. Each day is six items; the first is shown with its figure, and for each of the next five the
// player says whether its figure is higher or lower than the one before (stats differ from step to step, so goals meet caps, titles meet transfer fees, and so on).
// Figures stay on the server until a guess is made. They are fixed historical records (no active-career totals).
// Days from 20 Dec onward never repeat an item and each sits in its own magnitude band (single-digit honours, 50s, tens of thousands for stadiums, 600-900 appearances, etc).
// To add a day: append { date, no, title, items:[{ n: name, s: stat, v: value }×6] }. Keep neighbouring values different and close: within 25% of each other (ratio at most 1.25) and at least 3% apart. After the last date the days repeat in order.
const DAYS = [
  { date: '2026-12-14', no: 1, title: "Kick-off", items: [
    {"n":"David Seaman","s":"England caps","v":75},
    {"n":"Gerd Müller","s":"international goals","v":68},
    {"n":"Luís Figo (2000)","s":"record transfer fee (€ million)","v":62},
    {"n":"Gary Lineker","s":"England caps","v":80},
    {"n":"Ali Daei","s":"international goals","v":108},
    {"n":"Didier Drogba","s":"Premier League goals","v":104}
  ] },
  { date: '2026-12-15', no: 2, title: "First Half", items: [
    {"n":"Pelé","s":"international goals","v":77},
    {"n":"Didier Drogba","s":"Premier League goals","v":104},
    {"n":"Eric Cantona","s":"Premier League appearances","v":143},
    {"n":"Paul Pogba (2016)","s":"record transfer fee (€ million)","v":105},
    {"n":"David Seaman","s":"England caps","v":75},
    {"n":"Romário","s":"international goals","v":55}
  ] },
  { date: '2026-12-16', no: 3, title: "Added Time", items: [
    {"n":"Eric Cantona","s":"Premier League appearances","v":143},
    {"n":"Steven Gerrard","s":"England caps","v":114},
    {"n":"Paul Scholes","s":"Premier League goals","v":107},
    {"n":"Zinedine Zidane (2001)","s":"record transfer fee (€ million)","v":77},
    {"n":"Bryan Robson","s":"England caps","v":90},
    {"n":"Dwight Yorke","s":"Premier League goals","v":123}
  ] },
  { date: '2026-12-17', no: 4, title: "Top Corner", items: [
    {"n":"Wayne Rooney","s":"Premier League goals","v":208},
    {"n":"Thierry Henry","s":"Premier League appearances","v":258},
    {"n":"Neymar (2017)","s":"record transfer fee (€ million)","v":222},
    {"n":"Robbie Fowler","s":"Premier League goals","v":163},
    {"n":"Eric Cantona","s":"Premier League appearances","v":143},
    {"n":"Ali Daei","s":"international goals","v":108}
  ] },
  { date: '2026-12-18', no: 5, title: "Derby Day", items: [
    {"n":"Luís Figo (2000)","s":"record transfer fee (€ million)","v":62},
    {"n":"Romário","s":"international goals","v":55},
    {"n":"Gianluigi Buffon (2001)","s":"record transfer fee (€ million)","v":52},
    {"n":"Zlatan Ibrahimović","s":"international goals","v":62},
    {"n":"David Seaman","s":"England caps","v":75},
    {"n":"Gerd Müller","s":"international goals","v":68}
  ] },
  { date: '2026-12-19', no: 6, title: "Set-piece", items: [
    {"n":"Didier Drogba","s":"Premier League goals","v":104},
    {"n":"Gary Neville","s":"England caps","v":85},
    {"n":"Miroslav Klose","s":"international goals","v":71},
    {"n":"Zinedine Zidane (2001)","s":"record transfer fee (€ million)","v":77},
    {"n":"Michael Owen","s":"England caps","v":89},
    {"n":"Ali Daei","s":"international goals","v":108}
  ] },
  { date: '2026-12-20', no: 7, title: "Sunday League", items: [
    {"n":"Karim Benzema","s":"Champions League winner’s medals","v":5},
    {"n":"Chelsea","s":"English league titles","v":6},
    {"n":"AC Milan","s":"European Cups won","v":7},
    {"n":"Sunderland","s":"English league titles","v":6},
    {"n":"Paolo Maldini","s":"Champions League winner’s medals","v":5},
    {"n":"Newcastle United","s":"English league titles","v":4}
  ] },
  { date: '2026-12-21', no: 8, title: "Cup Tie", items: [
    {"n":"Robert Lewandowski (2019–20)","s":"goals in a season","v":55},
    {"n":"Bobby Charlton","s":"England goals","v":49},
    {"n":"Cristiano Ronaldo (2014–15)","s":"goals in a season","v":61},
    {"n":"Arsenal (2003–04)","s":"league unbeaten run","v":49},
    {"n":"Dixie Dean (1927–28)","s":"league goals in a season","v":60},
    {"n":"Erling Haaland (2022–23)","s":"goals in a season","v":52}
  ] },
  { date: '2026-12-22', no: 9, title: "Midweek Under Lights", items: [
    {"n":"The Valley","s":"record attendance","v":75031},
    {"n":"London Stadium","s":"stadium capacity","v":62500},
    {"n":"White Hart Lane","s":"record attendance","v":75038},
    {"n":"Signal Iduna Park","s":"stadium capacity","v":81365},
    {"n":"Goodison Park","s":"record attendance","v":78299},
    {"n":"Old Trafford","s":"stadium capacity","v":74158}
  ] },
  { date: '2026-12-23', no: 10, title: "Pre-Christmas", items: [
    {"n":"Bobby Charlton","s":"England caps","v":106},
    {"n":"Robbie Keane","s":"Premier League goals","v":126},
    {"n":"Billy Wright","s":"England caps","v":105},
    {"n":"Liverpool (2019–20)","s":"Premier League points in a season","v":99},
    {"n":"Frank Lampard","s":"England caps","v":106},
    {"n":"Lionel Messi","s":"Champions League goals","v":129}
  ] },
  { date: '2026-12-24', no: 11, title: "Christmas Eve", items: [
    {"n":"Jürgen Klinsmann","s":"World Cup goals","v":11},
    {"n":"Everton","s":"English league titles","v":9},
    {"n":"Sándor Kocsis","s":"World Cup goals","v":11},
    {"n":"Manchester City","s":"English league titles","v":10},
    {"n":"Pelé","s":"World Cup goals","v":12},
    {"n":"Real Madrid","s":"European Cups won","v":15}
  ] },
  { date: '2026-12-25', no: 12, title: "Christmas Day", items: [
    {"n":"Xavi (Barcelona)","s":"appearances for one club","v":767},
    {"n":"Gareth Barry","s":"Premier League appearances","v":653},
    {"n":"Jamie Carragher (Liverpool)","s":"appearances for one club","v":737},
    {"n":"Frank Lampard","s":"Premier League appearances","v":609},
    {"n":"Steven Gerrard (Liverpool)","s":"appearances for one club","v":710},
    {"n":"David James","s":"Premier League appearances","v":572}
  ] },
  { date: '2026-12-26', no: 13, title: "Boxing Day", items: [
    {"n":"Steven Gerrard","s":"Premier League assists","v":92},
    {"n":"Manchester City (2017–18)","s":"Premier League points in a season","v":100},
    {"n":"Cesc Fàbregas","s":"Premier League assists","v":111},
    {"n":"Ashley Cole","s":"England caps","v":107},
    {"n":"Frank Lampard","s":"Premier League assists","v":102},
    {"n":"Karim Benzema","s":"Champions League goals","v":90}
  ] },
  { date: '2026-12-27', no: 14, title: "Festive Fixtures", items: [
    {"n":"Highbury","s":"record attendance","v":73295},
    {"n":"Wembley Stadium","s":"stadium capacity","v":90000},
    {"n":"Old Trafford","s":"record attendance","v":76962},
    {"n":"Tottenham Hotspur Stadium","s":"stadium capacity","v":62850},
    {"n":"St James' Park","s":"record attendance","v":68386},
    {"n":"Emirates Stadium","s":"stadium capacity","v":60704}
  ] },
  { date: '2026-12-28', no: 15, title: "Final Whistle", items: [
    {"n":"Sergio Agüero","s":"Premier League goals","v":184},
    {"n":"Ryan Giggs","s":"Premier League assists","v":162},
    {"n":"Cristiano Ronaldo","s":"Champions League goals","v":140},
    {"n":"Jimmy Floyd Hasselbaink","s":"Premier League goals","v":127},
    {"n":"Wayne Rooney","s":"Premier League assists","v":103},
    {"n":"Nicolas Anelka","s":"Premier League goals","v":125}
  ] },  { date: "2026-12-29", no: 16, title: "Trophy Cabinet", items: [
    {"n":"Paco Gento","s":"European Cup winner’s medals","v":6},
    {"n":"Cristiano Ronaldo","s":"Ballon d’Or wins","v":5},
    {"n":"Ajax","s":"European Cups won","v":4},
    {"n":"Brazil","s":"World Cup wins","v":5},
    {"n":"Lionel Messi","s":"Champions League winner’s medals","v":4},
    {"n":"Barcelona","s":"European Cups won","v":5}
  ] },
  { date: "2026-12-30", no: 17, title: "Old Timers", items: [
    {"n":"Stanley Matthews","s":"age at his last top-flight match","v":50},
    {"n":"Essam El-Hadary (2018)","s":"age at a World Cup match","v":45},
    {"n":"Roger Milla (1994)","s":"age when scoring at a World Cup","v":42},
    {"n":"Dino Zoff (1982)","s":"age when winning the World Cup","v":40},
    {"n":"Faryd Mondragón (2014)","s":"age when playing at a World Cup","v":43},
    {"n":"Pat Jennings (1986)","s":"age at his last World Cup match","v":41}
  ] },
  { date: "2026-12-31", no: 18, title: "New Year’s Eve", items: [
    {"n":"Jack Grealish (2021)","s":"reported transfer fee (£ million)","v":100},
    {"n":"Chelsea (2004–05)","s":"Premier League points in a season","v":95},
    {"n":"Gareth Bale (2013)","s":"reported transfer fee (£ million)","v":85},
    {"n":"Manchester United (1993–94)","s":"Premier League points in a season","v":92},
    {"n":"Cristiano Ronaldo (2009)","s":"reported transfer fee (£ million)","v":80},
    {"n":"Arsenal (2003–04)","s":"Premier League points in a season","v":90}
  ] },
  { date: "2027-01-01", no: 19, title: "New Year’s Day", items: [
    {"n":"Silvio Piola","s":"Serie A goals","v":274},
    {"n":"Telmo Zarra","s":"La Liga goals","v":251},
    {"n":"Alan Shearer","s":"Premier League goals","v":260},
    {"n":"Francesco Totti","s":"Serie A goals","v":250},
    {"n":"Hugo Sánchez","s":"La Liga goals","v":234},
    {"n":"Giuseppe Meazza","s":"Serie A goals","v":216}
  ] },
  { date: "2027-01-02", no: 20, title: "Capped Off", items: [
    {"n":"Ahmed Hassan","s":"Egypt caps","v":184},
    {"n":"Gianluigi Buffon","s":"Italy caps","v":176},
    {"n":"Iker Casillas","s":"Spain caps","v":167},
    {"n":"Lothar Matthäus","s":"Germany caps","v":150},
    {"n":"Xavi","s":"caps for Spain","v":133},
    {"n":"Paolo Maldini","s":"caps for Italy","v":126}
  ] },
  { date: "2027-01-03", no: 21, title: "Goal Rush", items: [
    {"n":"Aston Villa (1930–31)","s":"First Division goals in a season","v":128},
    {"n":"Real Madrid (2011–12)","s":"La Liga goals in a season","v":121},
    {"n":"Manchester City (2017–18)","s":"Premier League goals in a season","v":106},
    {"n":"Tottenham Hotspur (1960–61)","s":"First Division goals in a season","v":115},
    {"n":"Chelsea (2009–10)","s":"Premier League goals in a season","v":103},
    {"n":"Barcelona (2011–12)","s":"La Liga goals in a season","v":114}
  ] },
  { date: "2027-01-04", no: 22, title: "Medal Count", items: [
    {"n":"Gerd Müller (1970)","s":"goals at a World Cup","v":10},
    {"n":"Paul Scholes","s":"Premier League winner’s medals","v":11},
    {"n":"Michel Platini (1984)","s":"goals at the European Championship","v":9},
    {"n":"Gary Neville","s":"Premier League winner’s medals","v":8},
    {"n":"Eusébio (1966)","s":"goals at a World Cup finals","v":9},
    {"n":"Ronaldo Nazário (2002)","s":"goals in a single World Cup","v":8}
  ] },
  { date: "2027-01-05", no: 23, title: "Long Servers", items: [
    {"n":"Peter Shilton","s":"career league appearances","v":1005},
    {"n":"Ryan Giggs (Manchester United)","s":"appearances for one club","v":963},
    {"n":"Tony Ford","s":"career league appearances","v":931},
    {"n":"Paolo Maldini (AC Milan)","s":"appearances for one club","v":902},
    {"n":"Terry Paine","s":"career league appearances","v":824},
    {"n":"Francesco Totti (Roma)","s":"appearances for one club","v":786}
  ] },
  { date: "2027-01-06", no: 24, title: "Third Round Draw", items: [
    {"n":"AC Milan (1991–93)","s":"Serie A unbeaten run","v":58},
    {"n":"Wayne Rooney","s":"England goals","v":53},
    {"n":"Thierry Henry","s":"France goals","v":51},
    {"n":"Gary Lineker","s":"goals for England","v":48},
    {"n":"Nottingham Forest (1977–78)","s":"league unbeaten run","v":42},
    {"n":"Jimmy Greaves","s":"goals for England","v":44}
  ] },
  { date: "2027-01-07", no: 25, title: "Terrace Talk", items: [
    {"n":"San Siro","s":"stadium capacity","v":75817},
    {"n":"Maine Road","s":"record attendance","v":84569},
    {"n":"Stade de France","s":"stadium capacity","v":80698},
    {"n":"Villa Park","s":"record attendance","v":76588},
    {"n":"Stadio Olimpico","s":"stadium capacity","v":70634},
    {"n":"Hillsborough","s":"record attendance","v":72841}
  ] },
  { date: "2027-01-08", no: 26, title: "League Legends", items: [
    {"n":"Arthur Rowley","s":"Football League goals","v":434},
    {"n":"Gerd Müller","s":"Bundesliga goals","v":365},
    {"n":"Dixie Dean","s":"goals in the Football League","v":379},
    {"n":"Robert Lewandowski","s":"goals in the Bundesliga","v":312},
    {"n":"Delio Onnis","s":"Ligue 1 goals","v":299},
    {"n":"Jimmy Greaves","s":"First Division goals","v":357}
  ] },
  { date: "2027-01-09", no: 27, title: "Big Nights", items: [
    {"n":"Andy Cole","s":"Premier League goals (career)","v":187},
    {"n":"Iker Casillas","s":"Champions League appearances","v":177},
    {"n":"Jermain Defoe","s":"Premier League goals","v":162},
    {"n":"Xavi","s":"appearances in the Champions League","v":151},
    {"n":"Thierry Henry","s":"goals in the Premier League","v":175},
    {"n":"Raúl","s":"Champions League games","v":142}
  ] },
  { date: "2027-01-10", no: 28, title: "Golden Boot Race", items: [
    {"n":"Josip Skoblar (1970–71)","s":"Ligue 1 goals in a season","v":44},
    {"n":"Robert Lewandowski (2020–21)","s":"Bundesliga goals in a season","v":41},
    {"n":"Gonzalo Higuaín (2015–16)","s":"Serie A goals in a season","v":36},
    {"n":"Mohamed Salah (2017–18)","s":"Premier League goals in a season","v":32},
    {"n":"Ciro Immobile (2019–20)","s":"goals in a Serie A season","v":36},
    {"n":"Gerd Müller (1971–72)","s":"goals in a Bundesliga season","v":40}
  ] },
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
const publicView = day => { const d = dayFor(day), [first, ...rest] = d.items; return { day, no: issue(day, d), title: d.title, start: { n: first.n, s: first.s, v: first.v }, items: rest.map(x => ({ n: x.n, s: x.s })) }; };
// guess: 'higher' | 'lower' (is item i+1's figure higher or lower than item i's?)
function answer(day, i, guess) {
  const d = dayFor(day), prev = d.items[i], x = d.items[i + 1];
  if (!prev || !x || (guess !== 'higher' && guess !== 'lower')) return null;
  return { correct: guess === (x.v > prev.v ? 'higher' : 'lower'), value: x.v };
}
function listDays(today) {
  const out = [], n = dayNumber(today);
  for (let i = n; i >= 0; i--) { const day = new Date(START + i * 86400000).toISOString().slice(0, 10); out.push({ day, no: i + 1, title: dayFor(day).title }); }
  return out;
}
module.exports = { DAYS, publicView, answer, listDays };
