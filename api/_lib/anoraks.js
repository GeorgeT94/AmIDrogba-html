'use strict';
// Are You an Anorak?: three hard football trivia questions a day. Options are shown to the player; the answer index and the
// fun fact stay on the server until a question is answered. To add a day: append { date, no, title, qs:[{ q, o:[4 options], a:index, fact }×3] }.
// After the last date the days repeat in order.
const DAYS = [
  { date: '2026-12-08', no: 1, title: 'Notebook Out', qs: [
    { q: 'Who scored the first goal in Premier League history, on 15 August 1992?', o: ['Teddy Sheringham', 'Brian Deane', 'Eric Cantona', 'Les Ferdinand'], a: 1,
      fact: 'Brian Deane scored for Sheffield United inside five minutes against Manchester United at Bramall Lane.' },
    { q: 'Who scored Uruguay’s winning goal in the 1950 “Maracanazo” against Brazil?', o: ['Juan Schiaffino', 'Obdulio Varela', 'Alcides Ghiggia', 'Julio Pérez'], a: 2,
      fact: 'Schiaffino equalised, then Alcides Ghiggia scored in the 79th minute. Brazil only needed a draw, in front of a crowd of well over 150,000.' },
    { q: 'How many points did Leicester City win the 2015–16 Premier League with?', o: ['77', '79', '81', '83'], a: 2,
      fact: 'Leicester finished 10 points clear of Arsenal on 81 points, after starting the season at 5000-1.' }
  ] },
  { date: '2026-12-09', no: 2, title: 'Trainspotter’s Delight', qs: [
    { q: 'Who became the first goalkeeper to score a Premier League goal, in October 2001?', o: ['Brad Friedel', 'Peter Schmeichel', 'Paul Robinson', 'Tim Howard'], a: 1,
      fact: 'Peter Schmeichel scored for Aston Villa against Everton. Friedel, Robinson and Howard all scored later.' },
    { q: 'Which manager led Greece to victory at Euro 2004?', o: ['Otto Rehhagel', 'Giovanni Trapattoni', 'Guus Hiddink', 'Bora Milutinović'], a: 0,
      fact: 'The German Otto Rehhagel won the tournament at odds of 150-1, beating Portugal 1–0 in the final through Angelos Charisteas.' },
    { q: 'Who scored the fastest hat-trick in Premier League history, in 2 minutes 56 seconds?', o: ['Robbie Fowler', 'Sadio Mané', 'Sergio Agüero', 'Mohamed Salah'], a: 1,
      fact: 'Sadio Mané did it for Southampton against Aston Villa in May 2015, beating Robbie Fowler’s old record.' }
  ] },
  { date: '2026-12-10', no: 3, title: 'Ground-Hopper’s Test', qs: [
    { q: 'Who scored Portugal’s winning goal in the Euro 2016 final?', o: ['Cristiano Ronaldo', 'Nani', 'Éder', 'Renato Sanches'], a: 2,
      fact: 'Éder came off the bench and scored in extra time against France. Ronaldo had been taken off injured in the first half.' },
    { q: 'Who has provided the most assists in Premier League history?', o: ['Cesc Fàbregas', 'Wayne Rooney', 'Ryan Giggs', 'Frank Lampard'], a: 2,
      fact: 'Ryan Giggs recorded 162 Premier League assists, well clear of the next few names on the list.' },
    { q: 'Which nation has lost three World Cup finals without ever winning the tournament?', o: ['Hungary', 'Czechoslovakia', 'Netherlands', 'Sweden'], a: 2,
      fact: 'The Netherlands lost the finals of 1974, 1978 and 2010.' }
  ] },
  { date: '2026-12-11', no: 4, title: 'Programme Collector', qs: [
    { q: 'Who scored Wimbledon’s winner in the 1988 FA Cup final against Liverpool?', o: ['Dennis Wise', 'John Fashanu', 'Alan Cork', 'Lawrie Sanchez'], a: 3,
      fact: 'Lawrie Sanchez headed in Dennis Wise’s free kick. Dave Beasant also became the first goalkeeper to save a penalty in an FA Cup final.' },
    { q: 'Who won the first-ever Ballon d’Or, in 1956?', o: ['Alfredo Di Stéfano', 'Raymond Kopa', 'Ferenc Puskás', 'Stanley Matthews'], a: 3,
      fact: 'Stanley Matthews of Blackpool won it aged 41. Di Stéfano and Kopa won the next two.' },
    { q: 'Which goalkeeper has kept the most Premier League clean sheets?', o: ['David Seaman', 'Edwin van der Sar', 'Petr Čech', 'Joe Hart'], a: 2,
      fact: 'Petr Čech kept 202 clean sheets in the Premier League, across spells at Chelsea and Arsenal.' }
  ] },
  { date: '2026-12-12', no: 5, title: 'Teletext Era', qs: [
    { q: 'How many goals did Erling Haaland score in his record-breaking 2022–23 Premier League season?', o: ['32', '34', '36', '38'], a: 2,
      fact: 'Haaland scored 36 goals in 35 appearances, breaking the old record of 34 held by Alan Shearer and Andy Cole.' },
    { q: 'Who was the first foreign manager to win the English top-flight title?', o: ['Ruud Gullit', 'Gérard Houllier', 'Gianluca Vialli', 'Arsène Wenger'], a: 3,
      fact: 'Arsène Wenger won the league and FA Cup double with Arsenal in 1997–98, his second season in England.' },
    { q: 'Which team beat the great Hungary side in the 1954 World Cup final?', o: ['Uruguay', 'Austria', 'Brazil', 'West Germany'], a: 3,
      fact: 'West Germany won 3–2 in the “Miracle of Bern”, having lost 8–3 to Hungary in the group stage.' }
  ] },
  { date: '2026-12-13', no: 6, title: 'Sticker Album', qs: [
    { q: 'Who is the oldest goalscorer in World Cup history?', o: ['Pepe', 'Cuauhtémoc Blanco', 'Hakan Şükür', 'Roger Milla'], a: 3,
      fact: 'Roger Milla was 42 when he scored for Cameroon against Russia at USA 1994.' },
    { q: 'Which player scored 13 goals at the 1958 World Cup, still a record for a single tournament?', o: ['Pelé', 'Gerd Müller', 'Just Fontaine', 'Sándor Kocsis'], a: 2,
      fact: 'Just Fontaine of France scored 13 in six matches. Pelé, aged 17, scored six in the same tournament.' },
    { q: 'How many goals did Alan Shearer score at Euro 96 to win the Golden Boot?', o: ['3', '4', '5', '6'], a: 2,
      fact: 'Shearer scored five, including the opener in the 4–1 win over the Netherlands.' }
  ] },
  { date: '2026-12-14', no: 7, title: 'Pub Quiz Final', qs: [
    { q: 'Who scored Manchester United’s equaliser in the 1999 Champions League final?', o: ['Ole Gunnar Solskjær', 'Teddy Sheringham', 'Andy Cole', 'Dwight Yorke'], a: 1,
      fact: 'Sheringham equalised in the 91st minute, then Solskjær scored the winner two minutes later.' },
    { q: 'Which team replaced Yugoslavia at Euro 1992 and went on to win the tournament?', o: ['Sweden', 'Czechoslovakia', 'Denmark', 'Scotland'], a: 2,
      fact: 'Denmark were called up around ten days before the tournament and beat Germany 2–0 in the final.' },
    { q: 'Who scored a hat-trick in England’s 5–1 win away to Germany in September 2001?', o: ['Emile Heskey', 'Steven Gerrard', 'David Beckham', 'Michael Owen'], a: 3,
      fact: 'Michael Owen scored all three of his goals in Munich, with Gerrard and Heskey adding the others.' }
  ] }
];

const START = Date.UTC(2026, 11, 8);
const dayNumber = day => Math.round((Date.parse(day + 'T00:00:00Z') - START) / 86400000);
function dayFor(day) {
  const exact = DAYS.find(d => d.date === day);
  if (exact) return exact;
  const n = dayNumber(day);
  return DAYS[((n % DAYS.length) + DAYS.length) % DAYS.length];
}
const issue = (day, d) => (d.date === day ? d.no : Math.max(1, dayNumber(day) + 1));
const publicView = day => { const d = dayFor(day); return { day, no: issue(day, d), title: d.title, questions: d.qs.map(x => ({ q: x.q, options: x.o })) }; };
function answer(day, i, pick) {
  const d = dayFor(day), x = d.qs[i];
  if (!x || !Number.isInteger(pick) || pick < 0 || pick >= x.o.length) return null;
  return { correct: pick === x.a, answer: x.a, fact: x.fact };
}
function listDays(today) {
  const out = [], n = dayNumber(today);
  for (let i = n; i >= 0; i--) { const day = new Date(START + i * 86400000).toISOString().slice(0, 10); out.push({ day, no: i + 1, title: dayFor(day).title }); }
  return out;
}
module.exports = { DAYS, publicView, answer, listDays };
