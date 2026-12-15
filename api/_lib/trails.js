'use strict';
// Football Heritage: a daily career-path puzzle. Clubs are revealed in career order; the player's name, nationality, position and
// extra facts stay on the server until needed. To add a day: append { date, no, title, name, aliases, clubs:[[club, years]…],
// hints:[nationality, position, fact], explain }. After the last date the trails repeat in order.
const MAX_GUESSES = 6;
const START_SHOWN = 1;   // one club to begin with, then one more for every wrong guess
const TRAILS = [
  { date: '2026-12-08', no: 1, title: 'Packed Bags', name: 'Thierry Henry', aliases: ['henry', 'thierry'],
    clubs: [['Monaco', '1994–1999'], ['Juventus', '1999'], ['Arsenal', '1999–2007'], ['Barcelona', '2007–2010'], ['New York Red Bulls', '2010–2014']],
    hints: ['He is French.', 'He played as a forward.', 'He is his most famous club’s all-time record goalscorer.'],
    explain: 'Thierry Henry is Arsenal’s all-time record goalscorer and won the 1998 World Cup with France.' },
  { date: '2026-12-09', no: 2, title: 'Passport Control', name: 'Zlatan Ibrahimović', aliases: ['zlatan', 'ibrahimovic', 'ibra'],
    clubs: [['Malmö', '1999–2001'], ['Ajax', '2001–2004'], ['Juventus', '2004–2006'], ['Inter', '2006–2009'], ['Barcelona', '2009–2010'], ['AC Milan', '2010–2012'], ['Paris Saint-Germain', '2012–2016'], ['Manchester United', '2016–2018'], ['LA Galaxy', '2018–2019'], ['AC Milan', '2020–2023']],
    hints: ['He is Swedish.', 'He played as a forward.', 'He won league titles in four different countries.'],
    explain: 'Zlatan Ibrahimović played in seven countries and won league titles in the Netherlands, Italy, Spain and France.' },
  { date: '2026-12-10', no: 3, title: 'Frequent Flyer', name: 'Didier Drogba', aliases: ['drogba', 'didier'],
    clubs: [['Le Mans', '1998–2002'], ['Guingamp', '2002–2003'], ['Marseille', '2003–2004'], ['Chelsea', '2004–2012'], ['Shanghai Shenhua', '2012–2013'], ['Galatasaray', '2013–2014'], ['Chelsea', '2014–2015'], ['Montreal Impact', '2015–2016'], ['Phoenix Rising', '2017–2018']],
    hints: ['He is Ivorian.', 'He played as a forward.', 'He scored the equaliser and the winning penalty in a Champions League final.'],
    explain: 'Didier Drogba scored a late equaliser and the winning penalty as Chelsea won the 2012 Champions League final.' },
  { date: '2026-12-11', no: 4, title: 'Lost Luggage', name: 'Cristiano Ronaldo', aliases: ['ronaldo', 'cristiano', 'cr7'],
    clubs: [['Sporting CP', '2002–2003'], ['Manchester United', '2003–2009'], ['Real Madrid', '2009–2018'], ['Juventus', '2018–2021'], ['Manchester United', '2021–2022'], ['Al Nassr', '2023–']],
    hints: ['He is Portuguese.', 'He plays as a forward.', 'He has won the Ballon d’Or five times.'],
    explain: 'Cristiano Ronaldo has scored over 900 career goals and won the Champions League five times.' },
  { date: '2026-12-12', no: 5, title: 'Departure Lounge', name: 'Gareth Bale', aliases: ['bale', 'gareth'],
    clubs: [['Southampton', '2006–2007'], ['Tottenham', '2007–2013'], ['Real Madrid', '2013–2022'], ['Tottenham', '2020–2021 (loan)'], ['Los Angeles FC', '2022–2023']],
    hints: ['He is Welsh.', 'He played as a winger.', 'He scored an overhead kick in a Champions League final.'],
    explain: 'Gareth Bale’s overhead kick in the 2018 Champions League final is one of the greatest goals in the competition’s history.' },
  { date: '2026-12-13', no: 6, title: 'Boarding Pass', name: 'Andrea Pirlo', aliases: ['pirlo', 'andrea'],
    clubs: [['Brescia', '1995–1998'], ['Inter', '1998–2001'], ['AC Milan', '2001–2011'], ['Juventus', '2011–2015'], ['New York City FC', '2015–2017']],
    hints: ['He is Italian.', 'He played in midfield.', 'Nicknamed “The Architect”, he was famous for his passing and free kicks.'],
    explain: 'Andrea Pirlo won the 2006 World Cup with Italy and four straight Serie A titles with Juventus.' },
  { date: '2026-12-14', no: 7, title: 'Duty Free', name: 'Luis Suárez', aliases: ['suarez', 'luis'],
    clubs: [['Nacional', '2005–2006'], ['Groningen', '2006–2007'], ['Ajax', '2007–2011'], ['Liverpool', '2011–2014'], ['Barcelona', '2014–2020'], ['Atlético Madrid', '2020–2022'], ['Nacional', '2022'], ['Grêmio', '2022–2023'], ['Inter Miami', '2024–']],
    hints: ['He is Uruguayan.', 'He plays as a forward.', 'He won the Premier League Golden Boot in 2013–14.'],
    explain: 'Luis Suárez won the European Golden Shoe in 2014 and 2016 and is Uruguay’s all-time top scorer.' },
  { date: '2026-12-15', no: 8, title: "Baggage Claim", name: "Wayne Rooney", aliases: ['rooney', 'wayne'],
    clubs: [['Everton', '2002–2004'], ['Manchester United', '2004–2017'], ['Everton', '2017–2018'], ['DC United', '2018–2019'], ['Derby County', '2019–2020']],
    hints: ["He is English.", "He played as a forward.", "He is his most famous club’s all-time record goalscorer."],
    explain: "Wayne Rooney scored 253 goals for Manchester United, still the club’s record, and also became England’s record scorer before Harry Kane passed him." },
  { date: '2026-12-16', no: 9, title: "Gate Change", name: "Jermain Defoe", aliases: ['defoe', 'jermain'],
    clubs: [['West Ham', '1999–2004'], ['Tottenham', '2004–2008'], ['Portsmouth', '2008–2009'], ['Tottenham', '2009–2014'], ['Toronto FC', '2014–2015'], ['Sunderland', '2015–2017'], ['Bournemouth', '2017–2020'], ['Rangers', '2019–2022']],
    hints: ["He is English.", "He played as a striker.", "He won the Scottish Premiership with Rangers in 2020–21."],
    explain: "Jermain Defoe scored over 160 Premier League goals, mostly for Tottenham, and ended his career at Rangers and then Sunderland." },
  { date: '2026-12-17', no: 10, title: "Window Seat", name: "Craig Bellamy", aliases: ['bellamy', 'craig'],
    clubs: [['Norwich City', '1996–2000'], ['Coventry City', '2000–2001'], ['Newcastle United', '2001–2005'], ['Celtic', '2005 (loan)'], ['Blackburn Rovers', '2005–2006'], ['Liverpool', '2006–2007'], ['West Ham', '2007–2009'], ['Manchester City', '2009–2011'], ['Liverpool', '2011–2012'], ['Cardiff City', '2012–2014']],
    hints: ["He is Welsh.", "He played as a forward.", "He scored for seven different Premier League clubs."],
    explain: "Craig Bellamy was the first player to score in the Premier League for seven different clubs, finishing with his hometown club Cardiff." },
  { date: '2026-12-18', no: 11, title: "Layover", name: "Jimmy Floyd Hasselbaink", aliases: ['hasselbaink', 'jimmy', 'jimmy floyd', 'floyd'],
    clubs: [['AZ', '1991–1994'], ['Campomaiorense', '1995–1996'], ['Boavista', '1996–1997'], ['Leeds United', '1997–1999'], ['Atlético Madrid', '1999–2000'], ['Chelsea', '2000–2004'], ['Middlesbrough', '2004–2006'], ['Charlton', '2006–2007'], ['Cardiff City', '2007–2008']],
    hints: ["He was born in Suriname and played for the Netherlands.", "He played as a striker.", "He shared the Premier League Golden Boot in 1998–99."],
    explain: "Jimmy Floyd Hasselbaink shared the 1998–99 Golden Boot with Leeds and later scored 69 league goals for Chelsea." },
  { date: '2026-12-19', no: 12, title: "Terminal Five", name: "Robbie Keane", aliases: ['keane', 'robbie'],
    clubs: [['Wolves', '1997–1999'], ['Coventry City', '1999–2000'], ['Inter', '2000'], ['Leeds United', '2000–2002'], ['Tottenham', '2002–2008'], ['Liverpool', '2008–2009'], ['Tottenham', '2009–2011'], ['Celtic', '2010 (loan)'], ['LA Galaxy', '2011–2016'], ['ATK', '2017–2018']],
    hints: ["He is Irish.", "He played as a striker.", "He is his country’s all-time record goalscorer."],
    explain: "Robbie Keane scored 68 goals for the Republic of Ireland, a national record, and starred at Tottenham before moving to LA Galaxy." },
  { date: '2026-12-20', no: 13, title: "Jet Lag", name: "Dimitar Berbatov", aliases: ['berbatov', 'dimitar'],
    clubs: [['CSKA Sofia', '1998–2001'], ['Bayer Leverkusen', '2001–2006'], ['Tottenham', '2006–2008'], ['Manchester United', '2008–2012'], ['Fulham', '2012–2014'], ['Monaco', '2014–2015'], ['PAOK', '2015–2016'], ['Kerala Blasters', '2017–2018']],
    hints: ["He is Bulgarian.", "He played as a striker, known for languid elegance.", "He scored five goals in one Premier League match."],
    explain: "Dimitar Berbatov scored five against Blackburn for Manchester United in 2010 and shared the 2010–11 Premier League Golden Boot." },
  { date: '2026-12-21', no: 14, title: "Final Call", name: "Emile Heskey", aliases: ['heskey', 'emile'],
    clubs: [['Leicester City', '1994–2000'], ['Liverpool', '2000–2004'], ['Birmingham City', '2004–2006'], ['Wigan Athletic', '2006–2009'], ['Aston Villa', '2009–2012'], ['Newcastle Jets', '2012–2014'], ['Bolton Wanderers', '2014–2016']],
    hints: ["He is English.", "He played as a striker.", "He won the League Cup, FA Cup and UEFA Cup in one season."],
    explain: "Emile Heskey won a cup treble with Liverpool in 2000–01 and won 62 England caps." },
  { date: '2026-12-22', no: 15, title: "Arrivals", name: "Peter Crouch", aliases: ['crouch', 'peter'],
    clubs: [['Queens Park Rangers', '2000–2001'], ['Portsmouth', '2001–2002'], ['Aston Villa', '2002–2004'], ['Southampton', '2004–2005'], ['Liverpool', '2005–2008'], ['Portsmouth', '2008–2009'], ['Tottenham', '2009–2011'], ['Stoke City', '2011–2019'], ['Burnley', '2019']],
    hints: ["He is English.", "He played as a striker and is famously tall.", "He holds the Premier League record for headed goals."],
    explain: "Peter Crouch scored 53 headed goals in the Premier League, the most of any player." }
];

// Legends who are not in the current-player roster, so guesses from the list include them.
const LEGENDS = ['Jermain Defoe', 'Craig Bellamy', 'Jimmy Floyd Hasselbaink', 'Robbie Keane', 'Dimitar Berbatov', 'Emile Heskey', 'Peter Crouch', 'Thierry Henry', 'Zlatan Ibrahimović', 'Didier Drogba', 'Cristiano Ronaldo', 'Gareth Bale', 'Andrea Pirlo', 'Luis Suárez', 'Lionel Messi', 'Neymar', 'Kylian Mbappé', 'Erling Haaland', 'Wayne Rooney', 'Steven Gerrard', 'Frank Lampard', 'David Beckham', 'Ryan Giggs', 'Paul Scholes', 'Roy Keane', 'Alan Shearer', 'Michael Owen', 'Harry Kane', 'Raheem Sterling', 'Sergio Agüero', 'Carlos Tevez', 'Fernando Torres', 'Xavi', 'Andrés Iniesta', 'Sergio Ramos', 'Gerard Piqué', 'Carles Puyol', 'Iker Casillas', 'Gianluigi Buffon', 'Paolo Maldini', 'Francesco Totti', 'Alessandro Del Piero', 'Roberto Baggio', 'Ronaldo Nazário', 'Ronaldinho', 'Rivaldo', 'Kaká', 'Zinedine Zidane', 'Patrick Vieira', 'Robert Pirès', 'Dennis Bergkamp', 'Patrick Kluivert', 'Ruud van Nistelrooy', 'Robin van Persie', 'Arjen Robben', 'Wesley Sneijder', 'Clarence Seedorf', 'Edgar Davids', 'Samuel Eto’o', 'Yaya Touré', 'Michael Essien', 'Mohamed Salah', 'Sadio Mané', 'Eden Hazard', 'Kevin De Bruyne', 'Vincent Kompany', 'Romelu Lukaku', 'Edinson Cavani', 'Diego Forlán', 'Radamel Falcao', 'James Rodríguez', 'Gonzalo Higuaín', 'Javier Mascherano', 'Ángel Di María', 'Mesut Özil', 'Bastian Schweinsteiger', 'Philipp Lahm', 'Miroslav Klose', 'Thomas Müller', 'Manuel Neuer', 'Robert Lewandowski', 'Luka Modrić', 'Ivan Rakitić', 'Mario Mandžukić', 'Zlatko Zahovič', 'Eric Cantona', 'Gianfranco Zola', 'Peter Schmeichel', 'Petr Čech', 'Ashley Cole', 'John Terry', 'Rio Ferdinand', 'Nemanja Vidić', 'Jamie Carragher', 'Jamie Vardy', 'Teddy Sheringham', 'Ian Wright', 'Gary Lineker', 'Kenny Dalglish', 'George Best', 'Johan Cruyff', 'Diego Maradona', 'Pelé'];

const norm = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
let _names = null;
function names() {
  if (_names) return _names;
  const roster = require('./roster.json');
  const set = new Set([...roster.map(p => p.name), ...LEGENDS, ...TRAILS.map(t => t.name)]);
  _names = [...set].sort((a, b) => a.localeCompare(b));
  return _names;
}
let _known = null;
const known = () => _known || (_known = new Set(names().map(norm)));

const START = Date.UTC(2026, 11, 8);
const dayNumber = day => Math.round((Date.parse(day + 'T00:00:00Z') - START) / 86400000);
TRAILS.forEach(t => { t._accept = new Set([norm(t.name), ...t.aliases.map(norm)]); });
function trailFor(day) {
  const exact = TRAILS.find(t => t.date === day);
  if (exact) return exact;
  const n = dayNumber(day);
  return TRAILS[((n % TRAILS.length) + TRAILS.length) % TRAILS.length];
}
const issue = (day, t) => (t.date === day ? t.no : Math.max(1, dayNumber(day) + 1));
// Clubs on show after `wrong` wrong guesses: START_SHOWN to begin with, everything by the last guess.
const shown = (t, wrong) => Math.min(t.clubs.length, START_SHOWN + Math.max(0, wrong));
const clubsOf = (t, k) => t.clubs.slice(0, k).map(([club, years]) => ({ club, years }));

function publicView(day) {
  const t = trailFor(day);
  return { day, no: issue(day, t), title: t.title, total: t.clubs.length, maxGuesses: MAX_GUESSES, hints: t.hints.length, clubs: clubsOf(t, shown(t, 0)) };
}
function guess(day, name, wrong) {
  const t = trailFor(day), w = Math.min(MAX_GUESSES, Math.max(0, wrong | 0)), q = norm(name);
  if (!q || !known().has(q) && !t._accept.has(q)) return { unknown: true };
  if (t._accept.has(q)) return { correct: true, name: t.name, clubs: clubsOf(t, t.clubs.length), explain: t.explain };
  return { correct: false, clubs: clubsOf(t, shown(t, w + 1)) };
}
function hint(day, n) { const t = trailFor(day); return n >= 1 && n <= t.hints.length ? { hint: t.hints[n - 1] } : null; }
function reveal(day) { const t = trailFor(day); return { name: t.name, clubs: clubsOf(t, t.clubs.length), explain: t.explain }; }
function listDays(today) {
  const out = [], n = dayNumber(today);
  for (let i = n; i >= 0; i--) { const day = new Date(START + i * 86400000).toISOString().slice(0, 10); out.push({ day, no: i + 1, title: trailFor(day).title }); }
  return out;
}
module.exports = { TRAILS, names, publicView, guess, hint, reveal, listDays, MAX_GUESSES };
