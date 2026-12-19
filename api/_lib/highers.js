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
