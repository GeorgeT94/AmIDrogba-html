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
    { q: "Who scored the fastest goal in World Cup history, 11 seconds into the 2002 third-place play-off?", o: ["Václav Mašek","Hakan Şükür","Clint Dempsey","Bryan Robson"], a: 1,
      fact: "He scored against South Korea in Daegu and Turkey won 3–2; Václav Mašek’s 15-second goal in 1962 had held the record for 40 years." },
    { q: "Which club won the first European Cup Winners’ Cup, beating Rangers over two legs in 1961?", o: ["Fiorentina","Atlético Madrid","Tottenham Hotspur","Dinamo Zagreb"], a: 0,
      fact: "Fiorentina won 2–0 at Ibrox and 2–1 at home, 4–1 on aggregate, and Rangers became the first Scottish club to reach a European final." },
    { q: "Which present-day Football League club was founded as Small Heath Alliance in 1875?", o: ["Aston Villa","West Bromwich Albion","Wolverhampton Wanderers","Birmingham City"], a: 3,
      fact: "The club became Small Heath in 1888, Birmingham in 1905 and Birmingham City in 1943." }
  ] },
  { date: '2026-12-24', no: 17, title: "Anorak Zipped", qs: [
    { q: "Who became the oldest goalscorer in World Cup history, aged 42, against Russia in 1994?", o: ["Gunnar Gren","Obdulio Varela","Roger Milla","Pepe"], a: 2,
      fact: "Milla was 42 years and 39 days old, and had already broken Gunnar Gren’s record at the 1990 tournament." },
    { q: "Trevor Francis scored the only goal of the 1979 European Cup final for Nottingham Forest against which club?", o: ["Hamburg","Malmö","Köln","Dynamo Kyiv"], a: 1,
      fact: "John Robertson’s cross set up Francis, who had become English football’s first £1 million player earlier that year." },
    { q: "Which club plays its home matches at Spotland?", o: ["Rochdale","Oldham Athletic","Bury","Accrington Stanley"], a: 0,
      fact: "The ground in Rochdale is also home to the rugby league club Rochdale Hornets." }
  ] },
  { date: '2026-12-25', no: 18, title: "Flask and Sandwiches", qs: [
    { q: "Which player scored five goals in a single World Cup match, against Cameroon in 1994?", o: ["Hristo Stoichkov","Kennet Andersson","Roberto Baggio","Oleg Salenko"], a: 3,
      fact: "Salenko’s five came in Russia’s 6–1 win, and those six goals in the tournament were his only ones for Russia." },
    { q: "Whose penalty did Dave Beasant save in Wimbledon’s 1–0 win over Liverpool in the 1988 FA Cup final?", o: ["Peter Beardsley","John Barnes","John Aldridge","Ray Houghton"], a: 2,
      fact: "Beasant was the first goalkeeper to save a penalty in an FA Cup final at Wembley; Lawrie Sanchez scored the only goal." },
    { q: "Who scored the fastest hat-trick in Premier League history, in 2 minutes 56 seconds in 2015?", o: ["Robbie Fowler","Sadio Mané","Jermain Defoe","Gabriel Agbonlahor"], a: 1,
      fact: "Mané scored for Southampton in a 6–1 win over Aston Villa, breaking Robbie Fowler’s record of 4 minutes 33 seconds." }
  ] },
  { date: '2026-12-26', no: 19, title: "Old Scoreboard", qs: [
    { q: "The highest-scoring match in World Cup history, a 7–5 win in 1954, saw Switzerland lose to which country?", o: ["Austria","Hungary","West Germany","Turkey"], a: 0,
      fact: "Twelve goals were scored; Josef Hügi of Switzerland scored a hat-trick in a losing side." },
    { q: "Who scored the only goal when Nottingham Forest beat Hamburg in the 1980 European Cup final?", o: ["Trevor Francis","Garry Birtles","Tony Woodcock","John Robertson"], a: 3,
      fact: "Robertson had also provided the cross for Francis’s winner in the 1979 final." },
    { q: "Which club is nicknamed “The Railwaymen”?", o: ["Swindon Town","Derby County","Crewe Alexandra","Doncaster Rovers"], a: 2,
      fact: "Crewe’s Gresty Road ground sits beside Crewe station." }
  ] },
  { date: '2026-12-27', no: 20, title: "Record Books", qs: [
    { q: "Who was the top scorer at the first World Cup, in 1930, with eight goals?", o: ["Pedro Cea","Guillermo Stábile","Héctor Castro","Bert Patenaude"], a: 1,
      fact: "Stábile scored eight goals in four matches for Argentina, including a hat-trick against Mexico." },
    { q: "Who is the only player to score a hat-trick in an FA Cup final at Wembley?", o: ["Stan Mortensen","Nat Lofthouse","Ted Drake","Jackie Milburn"], a: 0,
      fact: "Mortensen scored three in Blackpool’s 4–3 win over Bolton in 1953, the “Matthews Final”, including an 89th-minute free kick." },
    { q: "Which club did Manchester United beat 9–0, with Andy Cole scoring five goals, in 1995?", o: ["Wimbledon","Oldham Athletic","Swindon Town","Ipswich Town"], a: 3,
      fact: "Cole is one of five players, with Shearer, Defoe, Berbatov and Agüero, to score five in a Premier League match." }
  ] },
  { date: '2026-12-28', no: 21, title: "Back Pages", qs: [
    { q: "Who was the first player sent off in a World Cup final, in 1990?", o: ["Gustavo Dezotti","Oscar Ruggeri","Pedro Monzón","Sergio Batista"], a: 2,
      fact: "Monzón was dismissed in the 65th minute for a foul on Jürgen Klinsmann; Dezotti was also sent off later in the match." },
    { q: "Who scored Aberdeen’s winning goal against Real Madrid in the 1983 European Cup Winners’ Cup final?", o: ["Eric Black","John Hewitt","Mark McGhee","Alex McLeish"], a: 1,
      fact: "Hewitt scored in extra time in Gothenburg, in a 2–1 win under Alex Ferguson." },
    { q: "Which Football League club played as Headington United until 1960?", o: ["Oxford United","Reading","Swindon Town","Cambridge United"], a: 0,
      fact: "The name was changed to give the club wider recognition as it pressed for Football League status." }
  ] },
  { date: '2026-12-29', no: 22, title: "Terrace Talk", qs: [
    { q: "Who became the youngest player to appear at a World Cup, aged 17 years and 41 days, in 1982?", o: ["Pelé","Bryan Robson","Ian Rush","Norman Whiteside"], a: 3,
      fact: "Whiteside played for Northern Ireland against Yugoslavia, taking the record from Pelé." },
    { q: "In 2017, which National League side became the first non-league club to reach the FA Cup quarter-finals since 1914?", o: ["Sutton United","Macclesfield Town","Lincoln City","Forest Green Rovers"], a: 2,
      fact: "Lincoln beat Premier League Burnley in the fifth round." },
    { q: "Who scored the first hat-trick in Premier League history, for Leeds United against Tottenham on 25 August 1992?", o: ["Mark Robins","Eric Cantona","John Hendrie","Andy Sinton"], a: 1,
      fact: "Leeds won 5–0; Robins, Hendrie and Sinton also scored hat-tricks in 1992." }
  ] },
  { date: '2026-12-30', no: 23, title: "Half-Time Oranges", qs: [
    { q: "From which country was the referee Ali Bin Nasser, who allowed Maradona’s “Hand of God” goal in 1986?", o: ["Tunisia","Egypt","Brazil","Bulgaria"], a: 0,
      fact: "He awarded the goal despite England’s protests, and Maradona scored a second, famous solo goal in the same match." },
    { q: "Who scored Celtic’s winner against Inter Milan in the 1967 European Cup final?", o: ["Tommy Gemmell","Bobby Lennox","Willie Wallace","Stevie Chalmers"], a: 3,
      fact: "Chalmers scored six minutes from time after Gemmell had equalised Sandro Mazzola’s penalty." },
    { q: "Which Essex club is nicknamed “The Shrimpers”?", o: ["Colchester United","Chelmsford City","Southend United","Leyton Orient"], a: 2,
      fact: "Southend play at Roots Hall." }
  ] },
  { date: '2026-12-31', no: 24, title: "Match Day Programme", qs: [
    { q: "Who was the first player shown a red card at a World Cup, in 1974?", o: ["Elías Figueroa","Carlos Caszely","Johan Neeskens","Berti Vogts"], a: 1,
      fact: "The Chilean was dismissed against West Germany by Turkish referee Doğan Babacan, although red cards had been introduced in 1970." },
    { q: "Which Aston Villa captain was the first player to score in every round of the FA Cup, in 1887?", o: ["Archie Hunter","Howard Spencer","Charlie Athersmith","Dennis Hodgetts"], a: 0,
      fact: "Hunter also lifted the cup that year as Villa’s captain." },
    { q: "Which club conceded four goals in 12 minutes to substitute Ole Gunnar Solskjær in 1999?", o: ["Everton","Southampton","Derby County","Nottingham Forest"], a: 3,
      fact: "Solskjær scored all four as a substitute, in just 12 minutes." }
  ] },
  { date: '2027-01-01', no: 25, title: "Obscure Corner", qs: [
    { q: "Who was sent off after just 56 seconds against Scotland at the 1986 World Cup, the fastest dismissal in the tournament’s history?", o: ["Enzo Francescoli","Venancio Ramos","José Batista","Antonio Alzamendi"], a: 2,
      fact: "The Uruguay defender was dismissed in a group-stage match." },
    { q: "Who scored four goals in Real Madrid’s 7–3 win over Eintracht Frankfurt in the 1960 European Cup final?", o: ["Alfredo Di Stéfano","Ferenc Puskás","Francisco Gento","Raymond Kopa"], a: 1,
      fact: "Di Stéfano scored the other three at Hampden Park, and Puskás remains the only player to score four in the final." },
    { q: "Which club holds the record for most points by a relegated team in a 42-game Premier League season, 49 in 1992–93?", o: ["Crystal Palace","Oldham Athletic","Middlesbrough","Nottingham Forest"], a: 0,
      fact: "West Ham’s 42 points in 2002–03 is the most for a relegated club in a 38-game season." }
  ] },
  { date: '2027-01-02', no: 26, title: "Replay Night", qs: [
    { q: "Who scored the only silver goal ever seen in international football, for Greece in the Euro 2004 semi-final?", o: ["Angelos Charisteas","Theodoros Zagorakis","Giorgos Karagounis","Traianos Dellas"], a: 3,
      fact: "Dellas scored against the Czech Republic from a corner at the end of the first period of extra time." },
    { q: "Which is the only Scottish club to have won the European Super Cup?", o: ["Celtic","Rangers","Aberdeen","Dundee United"], a: 2,
      fact: "Aberdeen won it in 1983, the same year as their Cup Winners’ Cup triumph." },
    { q: "Which club kept just one clean sheet in the 2023–24 Premier League season, the fewest in the competition’s history?", o: ["Burnley","Sheffield United","Luton Town","Everton"], a: 1,
      fact: "Sheffield United were relegated that season." }
  ] },
  { date: '2027-01-03', no: 27, title: "Injury Time", qs: [
    { q: "Who scored the first golden goal to decide a major tournament final, at Euro 96?", o: ["Oliver Bierhoff","Karel Poborský","Patrik Berger","Christian Ziege"], a: 0,
      fact: "Bierhoff came on as a substitute and scored twice at Wembley, in the 73rd and 95th minutes." },
    { q: "Which French club was Jean-Marc Bosman trying to join when his dispute with RFC Liège began in 1990?", o: ["Lens","Nantes","Metz","Dunkerque"], a: 3,
      fact: "The European Court of Justice ruled in his favour in December 1995, letting out-of-contract players move clubs without a transfer fee." },
    { q: "Which club won the Premier League with the fewest points ever, 75, in 1996–97?", o: ["Newcastle United","Arsenal","Manchester United","Liverpool"], a: 2,
      fact: "Manchester United’s 75 points remain the fewest ever to win the Premier League." }
  ] },
  { date: '2027-01-04', no: 28, title: "Away End", qs: [
    { q: "Who scored the extra-time winner for the Soviet Union in the first European Championship final, in 1960?", o: ["Valentin Ivanov","Viktor Ponedelnik","Igor Netto","Slava Metreveli"], a: 1,
      fact: "The USSR beat Yugoslavia 2–1 in Paris, with Lev Yashin in goal." },
    { q: "From which club did Nottingham Forest sign Trevor Francis to become English football’s first £1 million player in 1979?", o: ["Birmingham City","Manchester City","Leicester City","Aston Villa"], a: 0,
      fact: "Brian Clough reportedly made the fee £999,999 so that the player would not carry the label." },
    { q: "Who has scored the most Premier League hat-tricks, with 12?", o: ["Alan Shearer","Harry Kane","Thierry Henry","Sergio Agüero"], a: 3,
      fact: "Agüero scored all 12 for Manchester City between 2011–12 and 2020–21." }
  ] },
  { date: '2027-01-05', no: 29, title: "Floodlights On", qs: [
    { q: "Which Italian forward became the first £1 million transfer in world football when Napoli signed him from Bologna in 1975?", o: ["Roberto Bettega","Paolo Rossi","Giuseppe Savoldi","Roberto Boninsegna"], a: 2,
      fact: "The fee was about £1.2 million; Trevor Francis became England’s first £1 million player in 1979." },
    { q: "Which club won the FA Cup in 1901 while still a Southern League side?", o: ["Southampton","Tottenham Hotspur","Millwall","Queens Park Rangers"], a: 1,
      fact: "It was Spurs’ first FA Cup triumph." },
    { q: "Which club has its home ground at Plainmoor?", o: ["Torquay United","Plymouth Argyle","Exeter City","Yeovil Town"], a: 0,
      fact: "Plymouth Argyle also played home matches there at one point, as a ground-share." }
  ] },
  { date: '2027-01-06', no: 30, title: "Final Ledger", qs: [
    { q: "Who missed a penalty for Aston Villa in the 1913 FA Cup final, long before John Aldridge’s miss in 1988?", o: ["Harry Hampton","Clem Stephenson","Joe Bache","Charlie Wallace"], a: 3,
      fact: "Wallace shot wide, whereas Aldridge’s was the first penalty saved in a Wembley FA Cup final." },
    { q: "Which English club began life in 1883 as Singers FC?", o: ["Stoke City","Leicester City","Coventry City","Derby County"], a: 2,
      fact: "The club changed its name to Coventry City before the end of the 19th century." },
    { q: "Which club plays its home matches at Edgeley Park?", o: ["Macclesfield","Stockport County","Altrincham","Stalybridge Celtic"], a: 1,
      fact: "Stockport County were formed in 1883." }
  ] },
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
