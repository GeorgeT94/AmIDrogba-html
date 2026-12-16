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
  ] },
  { date: '2026-12-15', no: 8, title: 'Extra Time', qs: [
    { q: "Which club did Brian Clough lead to two European Cups?", o: ["Derby County", "Nottingham Forest", "Leeds United", "Aston Villa"], a: 1,
      fact: "Forest won back-to-back European Cups in 1979 and 1980, a few years after being promoted from the second tier." },
    { q: "Who scored the winning goal in the 2010 World Cup final?", o: ["David Villa", "Xavi", "Andrés Iniesta", "Fernando Torres"], a: 2,
      fact: "Iniesta scored in the 116th minute against the Netherlands to give Spain their first World Cup." },
    { q: "How many times have Brazil won the men’s World Cup?", o: ["4", "5", "6", "7"], a: 1,
      fact: "Brazil won in 1958, 1962, 1970, 1994 and 2002, and are the only nation to have played at every finals." }
  ] },
  { date: '2026-12-16', no: 9, title: 'Top Corner', qs: [
    { q: "Which goalkeeper won the Golden Glove at the 2018 World Cup?", o: ["Hugo Lloris", "Thibaut Courtois", "Jordan Pickford", "Danijel Subašić"], a: 1,
      fact: "Courtois helped Belgium to third place, their best finish at a World Cup." },
    { q: "Which was the first English club to win the European Cup?", o: ["Liverpool", "Manchester United", "Nottingham Forest", "Aston Villa"], a: 1,
      fact: "United beat Benfica 4–1 after extra time at Wembley in 1968, ten years after the Munich air disaster." },
    { q: "Who is the all-time leading scorer at men’s World Cup finals?", o: ["Ronaldo (Brazil)", "Gerd Müller", "Just Fontaine", "Miroslav Klose"], a: 3,
      fact: "Klose scored 16 World Cup goals for Germany, overtaking Ronaldo’s 15 in 2014." }
  ] },
  { date: '2026-12-17', no: 10, title: 'Stoppage Time', qs: [
    { q: "Which nation won the 2023 Women’s World Cup?", o: ["England", "Spain", "Sweden", "Australia"], a: 1,
      fact: "Spain beat England 1–0 in the final in Sydney, with Olga Carmona scoring the only goal." },
    { q: "Who scored a hat-trick in the 1966 World Cup final?", o: ["Bobby Charlton", "Geoff Hurst", "Martin Peters", "Roger Hunt"], a: 1,
      fact: "Hurst scored three in England’s 4–2 win over West Germany; Kylian Mbappé matched it in the 2022 final." },
    { q: "Which goalkeeper conceded only two goals as Italy won the 2006 World Cup?", o: ["Gianluigi Buffon", "Dino Zoff", "Walter Zenga", "Gianluigi Donnarumma"], a: 0,
      fact: "Buffon was beaten only by an own goal and a Zinedine Zidane penalty across the whole tournament." }
  ] },
  { date: '2026-12-18', no: 11, title: 'Dugout Debate', qs: [
    { q: "Which club did Arsène Wenger manage immediately before joining Arsenal?", o: ["Monaco", "Nancy", "Strasbourg", "Nagoya Grampus Eight"], a: 3,
      fact: "Wenger joined Arsenal from the Japanese side in 1996, having managed Monaco earlier in his career." },
    { q: "Who was England’s manager at Euro 96?", o: ["Glenn Hoddle", "Terry Venables", "Bobby Robson", "Graham Taylor"], a: 1,
      fact: "Venables took England to the semi-finals, where they lost on penalties to Germany." },
    { q: "Who won the 2024 Ballon d’Or?", o: ["Vinícius Júnior", "Jude Bellingham", "Rodri", "Lamine Yamal"], a: 2,
      fact: "The Manchester City midfielder won it after a season in which Spain also lifted Euro 2024." }
  ] },
  { date: '2026-12-19', no: 12, title: 'Back Four', qs: [
    { q: "Which defender won the Ballon d’Or in 2006?", o: ["Fabio Cannavaro", "Alessandro Nesta", "John Terry", "Lilian Thuram"], a: 0,
      fact: "Cannavaro captained Italy to the World Cup that summer and remains the most recent defender to win the award." },
    { q: "How many league games did Arsenal win in their unbeaten 2003–04 Premier League season?", o: ["24", "26", "28", "30"], a: 1,
      fact: "The Invincibles won 26 and drew 12 of their 38 games, finishing on 90 points." },
    { q: "Who is Real Madrid’s all-time leading goalscorer?", o: ["Raúl", "Karim Benzema", "Cristiano Ronaldo", "Alfredo Di Stéfano"], a: 2,
      fact: "Ronaldo scored 450 goals in 438 games for the club between 2009 and 2018." }
  ] },
  { date: '2026-12-20', no: 13, title: 'Cup Magic', qs: [
    { q: "Which team won the first FA Cup final, in 1872?", o: ["Royal Engineers", "Wanderers", "Old Etonians", "Blackburn Rovers"], a: 1,
      fact: "Wanderers beat the Royal Engineers 1–0 at the Kennington Oval." },
    { q: "Which club won the 2004 Champions League under José Mourinho?", o: ["Monaco", "Porto", "Chelsea", "Deportivo La Coruña"], a: 1,
      fact: "Porto beat Monaco 3–0 in Gelsenkirchen, and Mourinho moved to Chelsea that summer." },
    { q: "Liverpool came back from 3–0 down at half-time to beat which team in the 2005 Champions League final?", o: ["Juventus", "Bayern Munich", "AC Milan", "Barcelona"], a: 2,
      fact: "The Istanbul final finished 3–3 after extra time, and Liverpool won the shootout 3–2." }
  ] },
  { date: '2026-12-21', no: 14, title: 'Golden Boot', qs: [
    { q: "Who won the Golden Boot at the 2022 World Cup?", o: ["Lionel Messi", "Kylian Mbappé", "Olivier Giroud", "Julián Álvarez"], a: 1,
      fact: "Mbappé scored eight goals, one more than Messi, including a hat-trick in the final." },
    { q: "Who is the Premier League’s all-time leading goalscorer?", o: ["Wayne Rooney", "Harry Kane", "Alan Shearer", "Andy Cole"], a: 2,
      fact: "Shearer scored 260 Premier League goals, a record that has stood since he retired in 2006." },
    { q: "Who won the 2017–18 Premier League Golden Boot with 32 goals?", o: ["Harry Kane", "Mohamed Salah", "Sergio Agüero", "Romelu Lukaku"], a: 1,
      fact: "Salah’s 32 goals were a record for a 38-game season at the time, later passed by Erling Haaland." }
  ] },
  { date: '2026-12-22', no: 15, title: 'Final Whistle', qs: [
    { q: "Which country won the first men’s World Cup, in 1930?", o: ["Argentina", "Brazil", "Uruguay", "Italy"], a: 2,
      fact: "Hosts Uruguay beat Argentina 4–2 in the final in Montevideo." },
    { q: "Which club has won the most Premier League titles?", o: ["Chelsea", "Manchester United", "Manchester City", "Arsenal"], a: 1,
      fact: "Manchester United won 13 of the first 21 Premier League titles, most of them under Sir Alex Ferguson." },
    { q: "Which London club is nicknamed “The Eagles”?", o: ["Crystal Palace", "Brentford", "Millwall", "Fulham"], a: 0,
      fact: "Crystal Palace play at Selhurst Park and won their first FA Cup in 2025." }
  ] },
  { date: '2026-12-23', no: 16, title: "Deep Cuts", qs: [
    { q: "Who scored the fastest goal in Premier League history, after 7.69 seconds in 2019?", o: ["Ledley King", "Alan Shearer", "Shane Long", "Christian Eriksen"], a: 2,
      fact: "Long scored for Southampton at Watford in April 2019." },
    { q: "Who shared the 1994 World Cup Golden Boot with Hristo Stoichkov?", o: ["Romário", "Oleg Salenko", "Kennet Andersson", "Roberto Baggio"], a: 1,
      fact: "Salenko of Russia and Stoichkov of Bulgaria each scored six." },
    { q: "Which defensive player won the 1996 Ballon d’Or after Germany’s Euro 96 triumph?", o: ["Andreas Möller", "Matthias Sammer", "Jürgen Klinsmann", "Jürgen Kohler"], a: 1,
      fact: "Sammer’s award came between George Weah’s in 1995 and Ronaldo’s first in 1997." }
  ] },
  { date: '2026-12-24', no: 17, title: "Anorak Zipped", qs: [
    { q: "Who set a Premier League record by scoring in 11 consecutive matches in 2015?", o: ["Jamie Vardy", "Ruud van Nistelrooy", "Daniel Sturridge", "Harry Kane"], a: 0,
      fact: "Vardy’s run of 11 matches came in 2015." },
    { q: "Which French side did Real Madrid beat in the first European Cup final, in 1956?", o: ["Nice", "Marseille", "Saint-Étienne", "Reims"], a: 3,
      fact: "Real Madrid beat Reims 4–3." },
    { q: "Who scored 10 goals to top the charts at the 1970 World Cup?", o: ["Pelé", "Teófilo Cubillas", "Gerd Müller", "Jairzinho"], a: 2,
      fact: "Müller scored 10 goals for West Germany in Mexico." }
  ] },
  { date: '2026-12-25', no: 18, title: "Flask and Sandwiches", qs: [
    { q: "Who won the 2026 men’s Ballon d’Or?", o: ["Harry Kane", "Lamine Yamal", "Kylian Mbappé", "Lionel Messi"], a: 0,
      fact: "Kane became the first Englishman to win it since Michael Owen in 2001." },
    { q: "Which club did Atlético Madrid beat in the 2010 Europa League final?", o: ["Fulham", "Werder Bremen", "Hamburg", "Liverpool"], a: 0,
      fact: "Atlético won 2–1 after extra time in Hamburg." },
    { q: "Who won the 1975 Ballon d’Or?", o: ["Johan Cruyff", "Oleg Blokhin", "Franz Beckenbauer", "Berti Vogts"], a: 1,
      fact: "Blokhin won it, breaking a run of Cruyff and Beckenbauer awards." }
  ] },
  { date: '2026-12-26', no: 19, title: "Old Scoreboard", qs: [
    { q: "Which side did the Netherlands beat 2–0 in the Euro 88 final?", o: ["West Germany", "Denmark", "Soviet Union", "Italy"], a: 2,
      fact: "The final was played in West Germany." },
    { q: "Which club did Celtic beat to win the 1967 European Cup?", o: ["Inter", "Benfica", "Real Madrid", "AC Milan"], a: 0,
      fact: "Celtic won 2–1 to lift the trophy." },
    { q: "Who is the only goalkeeper to have won the men’s Ballon d’Or?", o: ["Gordon Banks", "Lev Yashin", "Gianluigi Buffon", "Dino Zoff"], a: 1,
      fact: "The Soviet keeper Yashin won it in 1963." }
  ] },
  { date: '2026-12-27', no: 20, title: "Record Books", qs: [
    { q: "Who won the Golden Boot at the 1998 World Cup?", o: ["Ronaldo", "Davor Šuker", "Gabriel Batistuta", "Christian Vieri"], a: 1,
      fact: "Šuker’s six goals helped Croatia finish third at their first World Cup." },
    { q: "How many goals did Chelsea concede in their record-setting 2004–05 Premier League season?", o: ["17", "12", "22", "15"], a: 3,
      fact: "Chelsea conceded only 15 times that season, the Premier League record." },
    { q: "Which club did Red Star Belgrade beat to win the 1991 European Cup?", o: ["Sampdoria", "AC Milan", "Marseille", "Bayern Munich"], a: 2,
      fact: "It was 0–0 after extra time, with Red Star winning the shootout 5–3." }
  ] },
  { date: '2026-12-28', no: 21, title: "Back Pages", qs: [
    { q: "Who was the top scorer at the 1954 World Cup with 11 goals?", o: ["Sándor Kocsis", "Helmut Rahn", "Max Morlock", "Ferenc Puskás"], a: 0,
      fact: "Kocsis of Hungary scored 11 at the tournament in Switzerland, but still finished on the losing side in the final." },
    { q: "Which Scotland forward won the 1964 Ballon d’Or?", o: ["Jimmy Johnstone", "Jim Baxter", "Denis Law", "Kenny Dalglish"], a: 2,
      fact: "Law took the award in 1964, between Lev Yashin and Eusébio." },
    { q: "Which nation beat West Germany on penalties to win Euro 1976?", o: ["Yugoslavia", "Belgium", "Netherlands", "Czechoslovakia"], a: 3,
      fact: "The final finished 2–2 and Czechoslovakia won the shootout 5–3." }
  ] },
  { date: '2026-12-29', no: 22, title: "Terrace Talk", qs: [
    { q: "Who won the Golden Boot at the 2014 World Cup?", o: ["James Rodríguez", "Neymar", "Thomas Müller", "Lionel Messi"], a: 0,
      fact: "James scored six goals for Colombia, who went out in the quarter-finals." },
    { q: "Which player won the Ballon d’Or in 2004?", o: ["Thierry Henry", "Ronaldinho", "Andriy Shevchenko", "Deco"], a: 2,
      fact: "Shevchenko’s award came between Pavel Nedvěd’s and Ronaldinho’s." },
    { q: "Which English club won the 1981 UEFA Cup by beating AZ over two legs?", o: ["Aston Villa", "Ipswich Town", "Southampton", "Nottingham Forest"], a: 1,
      fact: "Ipswich won the first leg 3–0 and lost the second 4–2." }
  ] },
  { date: '2026-12-30', no: 23, title: "Half-Time Oranges", qs: [
    { q: "Which Argentine won the Golden Boot at the 1978 World Cup?", o: ["Daniel Passarella", "Daniel Bertoni", "Mario Kempes", "Leopoldo Luque"], a: 2,
      fact: "Kempes scored six goals as hosts Argentina won the tournament." },
    { q: "Who won the 1986 Ballon d’Or, the year of Maradona’s World Cup?", o: ["Gary Lineker", "Igor Belanov", "Emilio Butragueño", "Michel Platini"], a: 1,
      fact: "Belanov’s award came between Michel Platini’s third in 1985 and Ruud Gullit’s in 1987." },
    { q: "Which Spanish side did Liverpool beat 5–4 in the 2001 UEFA Cup final?", o: ["Valencia", "Celta Vigo", "Alavés", "Espanyol"], a: 2,
      fact: "The final in Dortmund was settled by a golden goal." }
  ] },
  { date: '2026-12-31', no: 24, title: "Match Day Programme", qs: [
    { q: "Who scored the only goal of the 1973 FA Cup final for Sunderland?", o: ["Billy Hughes", "Ian Porterfield", "Vic Halom", "Dennis Tueart"], a: 1,
      fact: "Second Division Sunderland shocked holders Leeds 1–0." },
    { q: "Which Italian was the top scorer at the 1990 World Cup?", o: ["Gianluca Vialli", "Aldo Serena", "Roberto Baggio", "Salvatore Schillaci"], a: 3,
      fact: "Schillaci scored six goals on home soil." },
    { q: "Who won the 2003 Ballon d’Or?", o: ["Paolo Maldini", "Pavel Nedvěd", "Ruud van Nistelrooy", "Thierry Henry"], a: 1,
      fact: "Nedvěd’s award came between Ronaldo’s second in 2002 and Andriy Shevchenko’s in 2004." }
  ] },
  { date: '2027-01-01', no: 25, title: "Obscure Corner", qs: [
    { q: "Which team finished a Premier League season with just 11 points?", o: ["Sheffield United", "Derby County", "Huddersfield Town", "Sunderland"], a: 1,
      fact: "Derby’s 2007–08 total remains the lowest in Premier League history, as of 2026." },
    { q: "Which club did Marseille beat in the 1993 Champions League final?", o: ["Ajax", "Barcelona", "AC Milan", "Juventus"], a: 2,
      fact: "Marseille won 1–0." },
    { q: "Who was the top scorer at the first World Cup, in 1930?", o: ["Bert Patenaude", "Héctor Scarone", "Guillermo Stábile", "Pedro Cea"], a: 2,
      fact: "Argentina’s Stábile scored eight goals." }
  ] },
  { date: '2027-01-02', no: 26, title: "Replay Night", qs: [
    { q: "How was the Euro 2000 final between France and Italy decided?", o: ["A replay", "A penalty shootout", "A golden goal", "A goal in the 90th minute"], a: 2,
      fact: "France won 2–1 in sudden-death extra time." },
    { q: "Which club has won the UEFA Cup and Europa League a record seven times?", o: ["Sevilla", "Inter", "Atlético Madrid", "Liverpool"], a: 0,
      fact: "Sevilla won it in 2006, 2007, 2014, 2015, 2016, 2020 and 2023." },
    { q: "Who won the 1991 Ballon d’Or?", o: ["Darko Pančev", "Dejan Savićević", "Lothar Matthäus", "Jean-Pierre Papin"], a: 3,
      fact: "Papin’s award came between Lothar Matthäus’s in 1990 and Marco van Basten’s third in 1992." }
  ] },
  { date: '2027-01-03', no: 27, title: "Injury Time", qs: [
    { q: "Which nation won the first European Championship, in 1960?", o: ["Yugoslavia", "Czechoslovakia", "Spain", "Soviet Union"], a: 3,
      fact: "The Soviets beat Yugoslavia 2–1 after extra time in the final in France." },
    { q: "Which side beat Barcelona on penalties in the 1986 European Cup final?", o: ["Dynamo Kyiv", "Steaua București", "Red Star Belgrade", "PSV Eindhoven"], a: 1,
      fact: "The final finished 0–0 and Steaua won the shootout 2–0." },
    { q: "Which Dane won the 1977 Ballon d’Or?", o: ["Michael Laudrup", "Morten Olsen", "Preben Elkjær", "Allan Simonsen"], a: 3,
      fact: "Simonsen’s award came between Franz Beckenbauer’s in 1976 and Kevin Keegan’s first in 1978." }
  ] },
  { date: '2027-01-04', no: 28, title: "Away End", qs: [
    { q: "Who was the leading scorer at the 1974 World Cup?", o: ["Grzegorz Lato", "Johan Neeskens", "Andrzej Szarmach", "Gerd Müller"], a: 0,
      fact: "Lato scored seven as Poland finished third." },
    { q: "Which defender has scored the most own goals in Premier League history, with 10?", o: ["Jamie Carragher", "Wes Brown", "Martin Škrtel", "Richard Dunne"], a: 3,
      fact: "Dunne holds the record with 10, as of 2026." },
    { q: "Which Russian club beat Rangers in the 2008 UEFA Cup final?", o: ["Zenit Saint Petersburg", "Rubin Kazan", "CSKA Moscow", "Spartak Moscow"], a: 0,
      fact: "Zenit won 2–0 in Manchester." }
  ] },
  { date: '2027-01-05', no: 29, title: "Floodlights On", qs: [
    { q: "Which Brazilian was the top scorer at the 1950 World Cup?", o: ["Zizinho", "Chico", "Jair", "Ademir"], a: 3,
      fact: "Ademir scored nine goals at the tournament Brazil hosted." },
    { q: "Which Englishman won the Ballon d’Or in both 1978 and 1979?", o: ["Kevin Keegan", "Peter Shilton", "Tony Woodcock", "Trevor Francis"], a: 0,
      fact: "Karl-Heinz Rummenigge followed him by winning the next two." },
    { q: "By what score did Leicester City win at Southampton in October 2019?", o: ["9–0", "8–0", "8–1", "7–0"], a: 0,
      fact: "It set a Premier League record for the biggest away win." }
  ] },
  { date: '2027-01-06', no: 30, title: "Final Ledger", qs: [
    { q: "Who was the top scorer at the 1966 World Cup?", o: ["Eusébio", "Bobby Charlton", "Geoff Hurst", "Helmut Haller"], a: 0,
      fact: "Eusébio scored nine for Portugal at the 1966 finals." },
    { q: "Which Hungarian won the 1967 Ballon d’Or?", o: ["Ferenc Puskás", "Flórián Albert", "Lajos Tichy", "Ferenc Bene"], a: 1,
      fact: "Albert’s award came between Bobby Charlton’s in 1966 and George Best’s in 1968." },
    { q: "Which club did Porto beat in the 2003 UEFA Cup final?", o: ["Lazio", "Rangers", "Celtic", "Boavista"], a: 2,
      fact: "Porto won 3–2 after extra time in Seville." }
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
