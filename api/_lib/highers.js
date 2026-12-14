'use strict';
// Highs and Lows: a chain of football stats. Each day is six items; the first is shown with its figure, and for each of the next five the
// player says whether its figure is higher or lower than the one before (stats differ from step to step, so goals meet caps, titles meet transfer fees, and so on).
// Figures stay on the server until a guess is made. They are fixed historical records (no active-career totals).
// To add a day: append { date, no, title, items:[{ n: name, s: stat, v: value }×6] }. Keep neighbouring values different and of similar size. After the last date the days repeat in order.
const DAYS = [
  { date: '2026-12-14', no: 1, title: "Kick-off", items: [
    {"n":"Alfredo Di Stéfano","s":"Ballon d’Or wins","v":2},
    {"n":"Andy Cole","s":"Premier League titles","v":5},
    {"n":"Gerd Müller","s":"World Cup goals","v":14},
    {"n":"Son Heung-min (2021–22)","s":"Premier League goals in a season","v":23},
    {"n":"Gary Neville","s":"Premier League titles","v":8},
    {"n":"Inter Milan","s":"European Cup / Champions League wins","v":3}
  ] },
  { date: '2026-12-15', no: 2, title: "First Half", items: [
    {"n":"Bobby Charlton","s":"England caps","v":106},
    {"n":"Andy Cole","s":"Premier League goals","v":187},
    {"n":"Miroslav Klose","s":"international goals","v":71},
    {"n":"Thierry Henry (2003–04)","s":"Premier League goals in a season","v":30},
    {"n":"Gianluigi Buffon (2001)","s":"record transfer fee (€ million)","v":52},
    {"n":"Teddy Sheringham","s":"Premier League goals","v":146}
  ] },
  { date: '2026-12-16', no: 3, title: "Added Time", items: [
    {"n":"Gary Lineker","s":"international goals","v":48},
    {"n":"Gareth Bale (2013)","s":"record transfer fee (€ million)","v":101},
    {"n":"Steven Gerrard","s":"Premier League goals","v":120},
    {"n":"Bobby Charlton","s":"England caps","v":106},
    {"n":"Neymar (2017)","s":"record transfer fee (€ million)","v":222},
    {"n":"Frank Lampard","s":"Premier League appearances","v":609}
  ] },
  { date: '2026-12-17', no: 4, title: "Top Corner", items: [
    {"n":"Ajax","s":"European Cup / Champions League wins","v":4},
    {"n":"Rio Ferdinand","s":"Premier League titles","v":6},
    {"n":"Lionel Messi","s":"Ballon d’Or wins","v":8},
    {"n":"Jamie Vardy (2015–16)","s":"Premier League goals in a season","v":24},
    {"n":"Pelé","s":"World Cup goals","v":12},
    {"n":"Roy Keane","s":"Premier League titles","v":7}
  ] },
  { date: '2026-12-18', no: 5, title: "Derby Day", items: [
    {"n":"Luís Figo (2000)","s":"record transfer fee (€ million)","v":62},
    {"n":"Robbie Fowler","s":"Premier League goals","v":163},
    {"n":"Pelé","s":"international goals","v":77},
    {"n":"Kylian Mbappé (2018)","s":"record transfer fee (€ million)","v":180},
    {"n":"Wayne Rooney","s":"Premier League appearances","v":491},
    {"n":"Thierry Henry","s":"Premier League goals","v":175}
  ] },
  { date: '2026-12-19', no: 6, title: "Set-piece", items: [
    {"n":"Neymar (2017)","s":"record transfer fee (€ million)","v":222},
    {"n":"Steven Gerrard","s":"England caps","v":114},
    {"n":"Paul Scholes","s":"Premier League goals","v":107},
    {"n":"Gerd Müller","s":"international goals","v":68},
    {"n":"Eric Cantona","s":"Premier League appearances","v":143},
    {"n":"Kylian Mbappé (2018)","s":"record transfer fee (€ million)","v":180}
  ] },
  { date: '2026-12-20', no: 7, title: "Sunday League", items: [
    {"n":"Michael Owen","s":"England caps","v":89},
    {"n":"Bobby Charlton","s":"international goals","v":49},
    {"n":"Teddy Sheringham","s":"Premier League goals","v":146},
    {"n":"Zinedine Zidane (2001)","s":"record transfer fee (€ million)","v":77},
    {"n":"Bobby Moore","s":"England caps","v":108},
    {"n":"Gerd Müller","s":"international goals","v":68}
  ] },
  { date: '2026-12-21', no: 8, title: "Cup Tie", items: [
    {"n":"Neymar (2017)","s":"record transfer fee (€ million)","v":222},
    {"n":"Steven Gerrard","s":"Premier League goals","v":120},
    {"n":"Billy Wright","s":"England caps","v":105},
    {"n":"Gary Lineker","s":"international goals","v":48},
    {"n":"Son Heung-min (2021–22)","s":"Premier League goals in a season","v":23},
    {"n":"Gerd Müller","s":"World Cup goals","v":14}
  ] },
  { date: '2026-12-22', no: 9, title: "Midweek Under Lights", items: [
    {"n":"Juventus","s":"European Cup / Champions League wins","v":2},
    {"n":"Andy Cole","s":"Premier League titles","v":5},
    {"n":"Franz Beckenbauer","s":"Ballon d’Or wins","v":2},
    {"n":"Zinedine Zidane","s":"World Cup goals","v":5},
    {"n":"Benfica","s":"European Cup / Champions League wins","v":2},
    {"n":"John Terry","s":"Premier League titles","v":5}
  ] },
  { date: '2026-12-23', no: 10, title: "Pre-Christmas", items: [
    {"n":"Mohamed Salah (2017–18)","s":"Premier League goals in a season","v":32},
    {"n":"Bryan Robson","s":"England caps","v":90},
    {"n":"Steven Gerrard","s":"Premier League goals","v":120},
    {"n":"Gary Lineker","s":"international goals","v":48},
    {"n":"Erling Haaland (2022–23)","s":"Premier League goals in a season","v":36},
    {"n":"David Seaman","s":"England caps","v":75}
  ] },
  { date: '2026-12-24', no: 11, title: "Christmas Eve", items: [
    {"n":"Ajax","s":"European Cup / Champions League wins","v":4},
    {"n":"Alfredo Di Stéfano","s":"Ballon d’Or wins","v":2},
    {"n":"John Terry","s":"Premier League titles","v":5},
    {"n":"Gerd Müller","s":"World Cup goals","v":14},
    {"n":"Alan Shearer","s":"international goals","v":30},
    {"n":"Bryan Robson","s":"England caps","v":90}
  ] },
  { date: '2026-12-25', no: 12, title: "Christmas Day", items: [
    {"n":"Gareth Bale (2013)","s":"record transfer fee (€ million)","v":101},
    {"n":"Robbie Fowler","s":"Premier League goals","v":163},
    {"n":"Peter Shilton","s":"England caps","v":125},
    {"n":"Thierry Henry","s":"international goals","v":51},
    {"n":"Luis Suárez (2013–14)","s":"Premier League goals in a season","v":31},
    {"n":"John Terry","s":"England caps","v":78}
  ] },
  { date: '2026-12-26', no: 13, title: "Boxing Day", items: [
    {"n":"Roy Keane","s":"Premier League titles","v":7},
    {"n":"Michel Platini","s":"Ballon d’Or wins","v":3},
    {"n":"Diego Maradona","s":"World Cup goals","v":8},
    {"n":"Manchester United","s":"European Cup / Champions League wins","v":3},
    {"n":"Andy Cole","s":"Premier League titles","v":5},
    {"n":"Sándor Kocsis","s":"World Cup goals","v":11}
  ] },
  { date: '2026-12-27', no: 14, title: "Festive Fixtures", items: [
    {"n":"Miroslav Klose","s":"international goals","v":71},
    {"n":"Cristiano Ronaldo (2009)","s":"record transfer fee (€ million)","v":94},
    {"n":"Thierry Henry","s":"Premier League appearances","v":258},
    {"n":"Steven Gerrard","s":"England caps","v":114},
    {"n":"Didier Drogba","s":"Premier League goals","v":104},
    {"n":"Gianluigi Buffon (2001)","s":"record transfer fee (€ million)","v":52}
  ] },
  { date: '2026-12-28', no: 15, title: "Final Whistle", items: [
    {"n":"AC Milan","s":"European Cup / Champions League wins","v":7},
    {"n":"Gabriel Batistuta","s":"World Cup goals","v":10},
    {"n":"Gary Neville","s":"Premier League titles","v":8},
    {"n":"Manchester United","s":"European Cup / Champions League wins","v":3},
    {"n":"George Best","s":"Ballon d’Or wins","v":1},
    {"n":"Johan Cruyff","s":"World Cup goals","v":3}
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
