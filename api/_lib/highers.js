'use strict';
// Promoted or Relegated?: a chain of football stats. Each day is six items; the first is shown with its figure, and for each of the next five the
// player says whether its figure is higher or lower than the one before (stats differ from step to step, so goals meet caps, titles meet transfer fees, and so on).
// Figures stay on the server until a guess is made. They are fixed historical records (no active-career totals).
// To add a day: append { date, no, title, items:[{ n: name, s: stat, v: value }×6] }. Keep neighbouring values different and of similar size. After the last date the days repeat in order.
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
    {"n":"Marco van Basten","s":"Ballon d’Or wins","v":3},
    {"n":"Eric Cantona","s":"Premier League titles","v":4},
    {"n":"Johan Cruyff","s":"World Cup goals","v":3},
    {"n":"Ajax","s":"European Cup / Champions League wins","v":4},
    {"n":"Cristiano Ronaldo","s":"Ballon d’Or wins","v":5},
    {"n":"Rio Ferdinand","s":"Premier League titles","v":6}
  ] },
  { date: '2026-12-19', no: 6, title: "Set-piece", items: [
    {"n":"Michael Owen","s":"Premier League goals","v":150},
    {"n":"Ali Daei","s":"international goals","v":108},
    {"n":"Eric Cantona","s":"Premier League appearances","v":143},
    {"n":"Thierry Henry","s":"Premier League goals","v":175},
    {"n":"Neymar (2017)","s":"record transfer fee (€ million)","v":222},
    {"n":"Patrick Vieira","s":"Premier League appearances","v":307}
  ] },
  { date: '2026-12-20', no: 7, title: "Sunday League", items: [
    {"n":"Roy Keane","s":"Premier League titles","v":7},
    {"n":"Cristiano Ronaldo","s":"Ballon d’Or wins","v":5},
    {"n":"AC Milan","s":"European Cup / Champions League wins","v":7},
    {"n":"Diego Maradona","s":"World Cup goals","v":8},
    {"n":"Rio Ferdinand","s":"Premier League titles","v":6},
    {"n":"Lionel Messi","s":"Ballon d’Or wins","v":8}
  ] },
  { date: '2026-12-21', no: 8, title: "Cup Tie", items: [
    {"n":"Gareth Bale (2013)","s":"record transfer fee (€ million)","v":101},
    {"n":"Wayne Rooney","s":"England caps","v":120},
    {"n":"Robbie Fowler","s":"Premier League goals","v":163},
    {"n":"Kylian Mbappé (2018)","s":"record transfer fee (€ million)","v":180},
    {"n":"Eric Cantona","s":"Premier League appearances","v":143},
    {"n":"Frank Lampard","s":"Premier League goals","v":177}
  ] },
  { date: '2026-12-22', no: 9, title: "Midweek Under Lights", items: [
    {"n":"Roy Keane","s":"Premier League titles","v":7},
    {"n":"Eusébio","s":"World Cup goals","v":9},
    {"n":"AC Milan","s":"European Cup / Champions League wins","v":7},
    {"n":"Gary Neville","s":"Premier League titles","v":8},
    {"n":"Sándor Kocsis","s":"World Cup goals","v":11},
    {"n":"Lionel Messi","s":"Ballon d’Or wins","v":8}
  ] },
  { date: '2026-12-23', no: 10, title: "Pre-Christmas", items: [
    {"n":"Gianluigi Buffon (2001)","s":"record transfer fee (€ million)","v":52},
    {"n":"Miroslav Klose","s":"international goals","v":71},
    {"n":"Michael Owen","s":"England caps","v":89},
    {"n":"Ian Wright","s":"Premier League goals","v":113},
    {"n":"Eric Cantona","s":"Premier League appearances","v":143},
    {"n":"Bobby Moore","s":"England caps","v":108}
  ] },
  { date: '2026-12-24', no: 11, title: "Christmas Eve", items: [
    {"n":"Zlatan Ibrahimović","s":"international goals","v":62},
    {"n":"Gary Lineker","s":"England caps","v":80},
    {"n":"Gareth Bale (2013)","s":"record transfer fee (€ million)","v":101},
    {"n":"Ali Daei","s":"international goals","v":108},
    {"n":"Steven Gerrard","s":"Premier League goals","v":120},
    {"n":"Billy Wright","s":"England caps","v":105}
  ] },
  { date: '2026-12-25', no: 12, title: "Christmas Day", items: [
    {"n":"Gerd Müller","s":"World Cup goals","v":14},
    {"n":"Paul Scholes","s":"Premier League titles","v":11},
    {"n":"Lionel Messi","s":"Ballon d’Or wins","v":8},
    {"n":"Gabriel Batistuta","s":"World Cup goals","v":10},
    {"n":"Gary Neville","s":"Premier League titles","v":8},
    {"n":"AC Milan","s":"European Cup / Champions League wins","v":7}
  ] },
  { date: '2026-12-26', no: 13, title: "Boxing Day", items: [
    {"n":"Didier Drogba","s":"Premier League goals","v":104},
    {"n":"David Beckham","s":"England caps","v":115},
    {"n":"Paul Pogba (2016)","s":"record transfer fee (€ million)","v":105},
    {"n":"Pelé","s":"international goals","v":77},
    {"n":"Gary Neville","s":"England caps","v":85},
    {"n":"Luís Figo (2000)","s":"record transfer fee (€ million)","v":62}
  ] },
  { date: '2026-12-27', no: 14, title: "Festive Fixtures", items: [
    {"n":"Peter Shilton","s":"England caps","v":125},
    {"n":"Robbie Fowler","s":"Premier League goals","v":163},
    {"n":"Neymar (2017)","s":"record transfer fee (€ million)","v":222},
    {"n":"Thierry Henry","s":"Premier League appearances","v":258},
    {"n":"Andy Cole","s":"Premier League goals","v":187},
    {"n":"Kylian Mbappé (2018)","s":"record transfer fee (€ million)","v":180}
  ] },
  { date: '2026-12-28', no: 15, title: "Final Whistle", items: [
    {"n":"Paul Scholes","s":"Premier League titles","v":11},
    {"n":"Eusébio","s":"World Cup goals","v":9},
    {"n":"Lionel Messi","s":"Ballon d’Or wins","v":8},
    {"n":"Rio Ferdinand","s":"Premier League titles","v":6},
    {"n":"Zinedine Zidane","s":"World Cup goals","v":5},
    {"n":"AC Milan","s":"European Cup / Champions League wins","v":7}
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
