// SERVER ONLY. Holds every day's question routes and the hidden player. Never import this from index.html.
// Format and rules: see the am-i-drogba-questions skill. Questions live here, not in the page.
//
// A puzzle is 5 routes (Club, Position, Nationality, Achievements, Personal).
// Each route is a ladder of 6 questions that start broad and get more specific.
// The player picks a route, answers come back one at a time, and the next rung of THAT route unlocks.
// Each rung is [text, attribute, expectedValue]; "yes" means the hidden player's value equals expectedValue.
'use strict';

const ROUTE_META=[
  {id:'club',name:'Club',blurb:'Where I play',prefix:'c'},
  {id:'position',name:'Position',blurb:'How I play',prefix:'p'},
  {id:'nationality',name:'Nationality',blurb:'Where I’m from',prefix:'n'},
  {id:'achievements',name:'Achievements',blurb:'What I’ve won',prefix:'a'},
  {id:'personal',name:'Personal',blurb:'Age and era',prefix:'r'}
];
const routes=def=>ROUTE_META.map(m=>{
  const steps=def[m.id];
  if(!steps||steps.length!==6)throw new Error('route '+m.id+' needs exactly 6 questions');
  return {id:m.id,name:m.name,blurb:m.blurb,questions:steps.map((r,i)=>({id:m.prefix+(i+1),text:r[0],attribute:r[1],expectedValue:r[2]}))};
});

// Wildcards: eight stand-alone questions per day (one is offered each round alongside three route questions).
const wild=rows=>{if(rows.length!==8)throw new Error('wild needs exactly 8 questions');return rows.map((r,i)=>({id:'w'+(i+1),text:r[0],attribute:r[1],expectedValue:r[2]}))};

const DAILY=[
{date:'2026-11-29',no:1,target:'Emiliano Martínez',routes:routes({
 club:[
  ['Do I play my football in England right now?','curLeague:Premier League',true],
  ['Do I play in the north of England?','curAny:Newcastle Utd|Sunderland|Leeds United|Hull City|Liverpool|Manchester City|Man Utd|Everton',false],
  ['Do I play in the Midlands?',"curAny:Aston Villa|Coventry City|Nott'm Forest",true],
  ['Do I play in the East Midlands?',"curAny:Nott'm Forest",false],
  ['Am I at Aston Villa right now?','cur:Aston Villa',true],
  ['Have I played for Arsenal?','club:Arsenal',true]],
 position:[
  ['Do I spend my time up front?','positionCategory','FWD'],
  ['Am I a midfielder?','positionCategory','MID'],
  ['Do I wear gloves for a living?','positionCategory','GK'],
  ['Am I right-footed?','rightFoot',true],
  ['Do I have a weaker foot rated 4 stars or better?','weak>=4',true],
  ['Do I have a perfect 5-star weaker foot?','weak>=5',false]],
 nationality:[
  ['Am I from Europe?','continent:Europe',false],
  ['Am I from South America?','continent:South America',true],
  ['Am I Brazilian?','nation:Brazil',false],
  ['Am I Argentine?','nation:Argentina',true],
  ['Have I won an international trophy with my country?','trophyInternational',true],
  ['Have I won the World Cup?','trophyWorldCup',true]],
 achievements:[
  ['Have I lifted a major trophy?','trophyAny',true],
  ['Have I won the Premier League?','trophy:Premier League',false],
  ['Have I won the FA Cup?','trophy:FA Cup',true],
  ['Have I won La Liga?','trophy:La Liga',false],
  ['Have I won the Europa League?','trophy:Europa League',true],
  ['Have I won the Copa América?','trophy:Copa América',true]],
 personal:[
  ['Am I over 34?','age>=35',false],
  ['Am I quick?','pac>=73',true],
  ['Am I a good passer?','pas>=67',true],
  ['Am I a good dribbler?','dri>=72',true],
  ['Do I have a good shot?','sho>=64',true],
  ['Am I good in the tackle?','def>=63',false]]
}),wild:wild([
  ['Am I from an EU country?','euNationality',false],
  ['Have I played in three or more different leagues?','leagues>=3',true],
  ['Do I play in Italy right now?','curLeague:Serie A Enilive',false],
  ['Have I had a taste of life outside the top flight?','leagueBelowTopFlight',true],
  ['Do I play in France right now?',"curLeague:Ligue 1 McDonald's",false],
  ['Have I played in La Liga?','leagueLaLiga',true],
  ['Have I played for three or more senior clubs?','clubs>=3',true],
  ['Do I play in Germany right now?','curLeague:Bundesliga',false]])},
{date:'2026-11-30',no:2,target:'Kevin De Bruyne',routes:routes({
 club:[
  ['Do I play my football in Italy right now?','curLeague:Serie A Enilive',true],
  ['Do I play in the north of Italy?','curAny:Bergamo Calcio|Bologna|Como|Genoa|Juventus|Lombardia FC|Milano FC|Monza|Parma|Sassuolo|Torino|Udinese|Venezia',false],
  ['Do I play south of Rome?','curAny:SSC Napoli|Lecce|Cagliari',true],
  ['Am I at Napoli right now?','cur:SSC Napoli',true],
  ['Have I played for Manchester City?','club:Manchester City',true],
  ['Have I played in La Liga?','leagueLaLiga',false]],
 position:[
  ['Do I spend my time up front?','positionCategory','FWD'],
  ['Am I a defender?','positionCategory','DEF'],
  ['Am I a midfielder?','positionCategory','MID'],
  ['Do I play just behind the striker, as a number 10?','pos:CAM',true],
  ['Do I have 4-star skill moves or better?','skill>=4',true],
  ['Do I have a perfect 5-star weaker foot?','weak>=5',true]],
 nationality:[
  ['Am I from Europe?','continent:Europe',true],
  ['Am I from the European Union?','euNationality',true],
  ['Am I from Southern Europe?','nationAny:Spain|Italy|Portugal|Greece|Croatia|Serbia|Slovenia|Albania|Bosnia and Herzegovina|Montenegro|North Macedonia|Kosovo|Bulgaria|Romania|Turkey',false],
  ['Am I from Central or Northern Europe, like Germany or France?','nationAny:Germany|Austria|Switzerland|Poland|Czech Republic|Hungary|Slovakia|France|Denmark|Sweden|Norway',false],
  ['Am I from the Low Countries?','nationAny:Belgium|Holland|Luxembourg',true],
  ['Am I Belgian?','nation:Belgium',true]],
 achievements:[
  ['Have I lifted a major trophy?','trophyAny',true],
  ['Have I won La Liga?','trophy:La Liga',false],
  ['Have I won the Premier League?','trophy:Premier League',true],
  ['Have I won a European club trophy?','trophyContinental',true],
  ['Have I won the Europa League?','trophy:Europa League',false],
  ['Have I won an international trophy?','trophyInternational',false]],
 personal:[
  ['Am I over 35?','age>=36',false],
  ['Am I quick?','pac>=73',false],
  ['Am I a good passer?','pas>=67',true],
  ['Am I a good dribbler?','dri>=72',true],
  ['Do I have a good shot?','sho>=64',true],
  ['Am I good in the tackle?','def>=63',true]]
}),wild:wild([
  ['Have I played in three or more different leagues?','leagues>=3',true],
  ['Am I right-footed?','rightFoot',true],
  ['Do I play in France right now?',"curLeague:Ligue 1 McDonald's",false],
  ['Do I play in Spain right now?','curLeague:LALIGA EA SPORTS',false],
  ['Do I play in Germany right now?','curLeague:Bundesliga',false],
  ['Have I played for four or more senior clubs?','clubs>=4',true],
  ['Have I played in two or more leagues?','leagues>=2',true],
  ['Do I play my club football in my home country?','playsAtHome',false]])},
{date:'2026-12-01',no:3,target:'Virgil van Dijk',routes:routes({
 club:[
  ['Do I play my football in England right now?','curLeague:Premier League',true],
  ['Do I play in the south of England, London or the south coast?','curAny:AFC Bournemouth|Arsenal|Brentford|Brighton|Chelsea|Crystal Palace|Fulham|Spurs',false],
  ['Do I play in the North West of England?','curAny:Liverpool|Manchester City|Man Utd|Everton',true],
  ['Do I play on Merseyside?','curAny:Liverpool|Everton',true],
  ['Am I at Liverpool right now?','cur:Liverpool',true],
  ['Have I played for Southampton?','club:Southampton',true]],
 position:[
  ['Do I spend my time up front?','positionCategory','FWD'],
  ['Am I a midfielder?','positionCategory','MID'],
  ['Am I a defender?','positionCategory','DEF'],
  ['Do I play in the middle of the back line?','pos:CB',true],
  ['Am I right-footed?','rightFoot',true],
  ['Do I have a weaker foot rated 4 stars or better?','weak>=4',false]],
 nationality:[
  ['Am I from Europe?','continent:Europe',true],
  ['Am I from the European Union?','euNationality',true],
  ['Am I from Southern Europe?','nationAny:Spain|Italy|Portugal|Greece|Croatia|Serbia|Slovenia|Albania|Bosnia and Herzegovina|Montenegro|North Macedonia|Kosovo|Bulgaria|Romania|Turkey',false],
  ['Am I from Central or Northern Europe, like Germany or France?','nationAny:Germany|Austria|Switzerland|Poland|Czech Republic|Hungary|Slovakia|France|Denmark|Sweden|Norway',false],
  ['Am I from the Low Countries?','nationAny:Belgium|Holland|Luxembourg',true],
  ['Am I Dutch?','nation:Holland',true]],
 achievements:[
  ['Have I lifted a major trophy?','trophyAny',true],
  ['Have I won La Liga?','trophy:La Liga',false],
  ['Have I won the Premier League?','trophy:Premier League',true],
  ['Have I won the Europa League?','trophy:Europa League',false],
  ['Have I won a league title in Scotland?','trophy:Scottish Premiership',true],
  ['Have I won the League Cup?','trophy:League Cup',true]],
 personal:[
  ['Am I over 30?','age>=31',true],
  ['Am I quick?','pac>=73',false],
  ['Am I a good passer?','pas>=67',true],
  ['Am I a good dribbler?','dri>=72',false],
  ['Do I have a good shot?','sho>=64',false],
  ['Am I good in the tackle?','def>=63',true]]
}),wild:wild([
  ['Have I played for three or more senior clubs?','clubs>=3',true],
  ['Have I played in three or more different leagues?','leagues>=3',false],
  ['Do I play in Spain right now?','curLeague:LALIGA EA SPORTS',false],
  ['Do I play in Germany right now?','curLeague:Bundesliga',false],
  ['Do I play in France right now?',"curLeague:Ligue 1 McDonald's",false],
  ['Do I play in Italy right now?','curLeague:Serie A Enilive',false],
  ['Have I played for four or more senior clubs?','clubs>=4',true],
  ['Have I played in two or more leagues?','leagues>=2',true]])},
{date:'2026-12-02',no:4,target:'Eberechi Eze',routes:routes({
 club:[
  ['Do I play my football in England right now?','curLeague:Premier League',true],
  ['Do I play in the north of England?','curAny:Newcastle Utd|Sunderland|Leeds United|Hull City|Liverpool|Manchester City|Man Utd|Everton',false],
  ['Do I play in London?','curAny:Arsenal|Chelsea|Spurs|Crystal Palace|Brentford|Fulham',true],
  ['Do I play in south or west London?','curAny:Chelsea|Fulham|Brentford|Crystal Palace',false],
  ['Am I at Arsenal right now?','cur:Arsenal',true],
  ['Have I played for Crystal Palace?','club:Crystal Palace',true]],
 position:[
  ['Do I spend my time up front?','positionCategory','FWD'],
  ['Am I a defender?','positionCategory','DEF'],
  ['Am I a midfielder?','positionCategory','MID'],
  ['Do I play just behind the striker, as a number 10?','pos:CAM',true],
  ['Do I have 4-star skill moves or better?','skill>=4',true],
  ['Do I have a perfect 5-star weaker foot?','weak>=5',false]],
 nationality:[
  ['Am I from Europe?','continent:Europe',true],
  ['Am I from the European Union?','euNationality',false],
  ['Am I from the British Isles?','nationAny:England|Scotland|Wales|Northern Ireland|Republic of Ireland',true],
  ['Am I Scottish, Welsh or Northern Irish?','nationAny:Scotland|Wales|Northern Ireland',false],
  ['Am I English?','nation:England',true],
  ['Do I play my club football in my home country?','playsAtHome',true]],
 achievements:[
  ['Have I lifted a major trophy?','trophyAny',true],
  ['Have I won the League Cup?','trophy:League Cup',false],
  ['Have I won the FA Cup?','trophy:FA Cup',true],
  ['Have I won the Premier League?','trophy:Premier League',true],
  ['Have I won a European club trophy?','trophyContinental',false],
  ['Have I won an international trophy?','trophyInternational',false]],
 personal:[
  ['Am I over 28?','age>=29',false],
  ['Am I quick?','pac>=73',true],
  ['Am I a good passer?','pas>=67',true],
  ['Am I a good dribbler?','dri>=72',true],
  ['Do I have a good shot?','sho>=64',true],
  ['Am I good in the tackle?','def>=63',false]]
}),wild:wild([
  ['Have I played in three or more different leagues?','leagues>=3',false],
  ['Have I played for three or more senior clubs?','clubs>=3',true],
  ['Do I play in Italy right now?','curLeague:Serie A Enilive',false],
  ['Do I play in Spain right now?','curLeague:LALIGA EA SPORTS',false],
  ['Do I play in Germany right now?','curLeague:Bundesliga',false],
  ['Do I play in France right now?',"curLeague:Ligue 1 McDonald's",false],
  ['Have I played for four or more senior clubs?','clubs>=4',true],
  ['Have I played in two or more leagues?','leagues>=2',true]])},
{date:'2026-12-03',no:5,target:'Lamine Yamal',routes:routes({
 club:[
  ['Do I play my football in Spain right now?','curLeague:LALIGA EA SPORTS',true],
  ['Do I play in the north of Spain?','curAny:Athletic Club|CA Osasuna|Celta|D. Alavés|R. Racing Club|Real Sociedad|RC Deportivo',false],
  ['Do I play in Madrid?','curAny:Real Madrid|Atlético de Madrid|Getafe CF|Rayo Vallecano',false],
  ['Do I play in Catalonia?','curAny:FC Barcelona|RCD Espanyol',true],
  ['Am I at Barcelona right now?','cur:FC Barcelona',true],
  ['Have I played in two or more leagues?','leagues>=2',false]],
 position:[
  ['Do I spend my time up front?','positionCategory','FWD'],
  ['Do I play through the middle as a number 9?','pos:ST',false],
  ['Do I play on the left wing?','pos:LW',false],
  ['Do I play out on the right wing?','pos:RW',true],
  ['Am I left-footed?','leftFoot',true],
  ['Do I have a strong weaker foot?','weak>=4',false]],
 nationality:[
  ['Am I from Europe?','continent:Europe',true],
  ['Am I from the British Isles?','nationAny:England|Scotland|Wales|Northern Ireland|Republic of Ireland',false],
  ['Am I from Southern Europe?','nationAny:Spain|Portugal|Italy|Greece|Croatia|Slovenia|Serbia|Albania|North Macedonia|Montenegro|Bosnia and Herzegovina',true],
  ['Am I Italian or Portuguese?','nationAny:Italy|Portugal',false],
  ['Am I Spanish?','nation:Spain',true],
  ['Have I won an international trophy with my country?','trophyInternational',true]],
 achievements:[
  ['Have I lifted a major trophy?','trophyAny',true],
  ['Have I won the Premier League?','trophy:Premier League',false],
  ['Have I won a European club trophy?','trophyContinental',false],
  ['Have I won La Liga?','trophy:La Liga',true],
  ['Have I won Serie A?','trophy:Serie A',false],
  ['Have I won the League Cup?','trophy:League Cup',false]],
 personal:[
  ['Am I over 25?','age>=26',false],
  ['Am I quick?','pac>=73',true],
  ['Am I a good passer?','pas>=67',true],
  ['Am I a good dribbler?','dri>=72',true],
  ['Do I have a good shot?','sho>=64',true],
  ['Am I good in the tackle?','def>=63',false]]
}),wild:wild([
  ['Am I from a country in the EU?','euNationality',true],
  ['Have I played for three or more senior clubs?','clubs>=3',false],
  ['Do I play my club football in my home country?','playsAtHome',true],
  ['Do I play in Italy right now?','curLeague:Serie A Enilive',false],
  ['Do I play in Germany right now?','curLeague:Bundesliga',false],
  ['Do I play in the Premier League right now?','curLeague:Premier League',false],
  ['Have I played in La Liga?','leagueLaLiga',true],
  ['Have I played in the Bundesliga?','leagueBundesliga',false]])},
{date:'2026-12-04',no:6,target:'Erling Haaland',routes:routes({
 club:[
  ['Do I play my football in England right now?','curLeague:Premier League',true],
  ['Do I play in London?','curAny:Arsenal|Chelsea|Spurs|Crystal Palace|Brentford|Fulham',false],
  ['Do I play in the north of England?','curAny:Manchester City|Man Utd|Liverpool|Everton|Newcastle Utd|Sunderland|Leeds United|Hull City',true],
  ['Do I play in Liverpool or the north-east?','curAny:Liverpool|Everton|Newcastle Utd|Sunderland',false],
  ['Do I play in Manchester?','curAny:Manchester City|Man Utd',true],
  ['Am I at Manchester City right now?','cur:Manchester City',true]],
 position:[
  ['Do I spend my time up front?','positionCategory','FWD'],
  ['Do I play on the wing?','posAny:LW|RW',false],
  ['Am I left-footed?','leftFoot',true],
  ['Do I do a lot of flicks and tricks?','skill>=4',false],
  ['Do I have a strong weaker foot?','weak>=4',false],
  ['Am I among the very best players around?','rating>=86',true]],
 nationality:[
  ['Am I from Europe?','continent:Europe',true],
  ['Am I from the British Isles?','nationAny:England|Scotland|Wales|Northern Ireland|Republic of Ireland',false],
  ['Am I from France, Spain, Italy or Portugal?','nationAny:France|Spain|Italy|Portugal',false],
  ['Am I from Germany or the Low Countries?','nationAny:Germany|Holland|Belgium|Luxembourg',false],
  ['Am I from Scandinavia?','nationAny:Norway|Sweden|Denmark|Finland|Iceland',true],
  ['Am I Norwegian?','nation:Norway',true]],
 achievements:[
  ['Have I lifted a major trophy?','trophyAny',true],
  ['Have I won La Liga?','trophy:La Liga',false],
  ['Have I won the Premier League?','trophy:Premier League',true],
  ['Have I won the Champions League?','trophy:UEFA Champions League',true],
  ['Have I won Serie A?','trophy:Serie A',false],
  ['Have I won the Club World Cup?','trophy:FIFA Club World Cup',true]],
 personal:[
  ['Am I over 28?','age>=29',false],
  ['Am I quick?','pac>=73',true],
  ['Am I an excellent passer?','pas>=77',false],
  ['Am I a good dribbler?','dri>=72',true],
  ['Do I have a good shot?','sho>=64',true],
  ['Am I good in the tackle?','def>=63',false]]
}),wild:wild([
  ['Am I right-footed?','rightFoot',false],
  ['Have I played for three or more senior clubs?','clubs>=3',true],
  ['Have I played in three or more different leagues?','leagues>=3',true],
  ['Do I play in Italy right now?','curLeague:Serie A Enilive',false],
  ['Do I play in Spain right now?','curLeague:LALIGA EA SPORTS',false],
  ['Have I played in the Bundesliga?','leagueBundesliga',true],
  ['Have I played in the Premier League?','leaguePremierLeague',true],
  ['Do I play my club football in my home country?','playsAtHome',false]])},
{date:'2026-12-05',no:7,target:'Michael Olise',routes:routes({
 club:[
  ['Do I play my football in Germany right now?','curLeague:Bundesliga',true],
  ['Do I play in the north of Germany?','curAny:Hamburger SV|SV Werder Bremen|Union Berlin|M\'gladbach|FC Schalke 04|SC Paderborn 07',false],
  ['Do I play in the south of Germany?','curAny:FC Bayern München|VfB Stuttgart|SC Freiburg|TSG Hoffenheim|FC Augsburg',true],
  ['Do I play in Baden-Württemberg?','curAny:VfB Stuttgart|SC Freiburg|TSG Hoffenheim',false],
  ['Am I at Bayern right now?','cur:FC Bayern München',true],
  ['Have I played in the Championship?','leagueChampionship',true]],
 position:[
  ['Do I play in midfield?','positionCategory','MID'],
  ['Do I play through the centre of midfield?','posAny:CM|CDM|CAM',false],
  ['Do I play on the right?','pos:RM',true],
  ['Am I left-footed?','leftFoot',true],
  ['Do I have a strong weaker foot?','weak>=4',false],
  ['Do I do a lot of flicks and tricks?','skill>=4',true]],
 nationality:[
  ['Am I from Europe?','continent:Europe',true],
  ['Am I from the British Isles?','nationAny:England|Scotland|Wales|Northern Ireland|Republic of Ireland',false],
  ['Am I from Spain, Portugal or Italy?','nationAny:Spain|Portugal|Italy',false],
  ['Am I from Germany or the Low Countries?','nationAny:Germany|Holland|Belgium|Luxembourg|Austria|Switzerland',false],
  ['Am I French?','nation:France',true],
  ['Do I play my club football in my home country?','playsAtHome',false]],
 achievements:[
  ['Have I lifted a major trophy?','trophyAny',true],
  ['Have I won the Premier League?','trophy:Premier League',false],
  ['Have I won the Bundesliga?','trophy:Bundesliga',true],
  ['Have I won a European club trophy?','trophyContinental',false],
  ['Have I won the German Cup?','trophy:DFB-Pokal',true],
  ['Have I won an international trophy with my country?','trophyInternational',false]],
 personal:[
  ['Am I over 25?','age>=26',false],
  ['Am I very quick?','pac>=84',false],
  ['Am I an excellent passer?','pas>=77',true],
  ['Am I a top dribbler?','dri>=80',true],
  ['Do I have a thunderous shot?','sho>=76',true],
  ['Am I good in the tackle?','def>=63',false]]
}),wild:wild([
  ['Am I from a country in the EU?','euNationality',true],
  ['Have I played for four or more senior clubs?','clubs>=4',false],
  ['Have I played in three or more different leagues?','leagues>=3',true],
  ['Have I played in the Premier League?','leaguePremierLeague',true],
  ['Have I played in four or more senior clubs?','clubs>=4',false],
  ['Do I play in Italy right now?','curLeague:Serie A Enilive',false],
  ['Do I play in Spain right now?','curLeague:LALIGA EA SPORTS',false],
  ['Have I played in La Liga?','leagueLaLiga',false]])},
{date:'2026-12-06',no:8,target:'Jude Bellingham',routes:routes({
 club:[
  ['Do I play my football in Spain right now?','curLeague:LALIGA EA SPORTS',true],
  ['Do I play in the north of Spain?','curAny:Athletic Club|CA Osasuna|Celta|D. Alavés|R. Racing Club|Real Sociedad|RC Deportivo',false],
  ['Do I play in Catalonia?','curAny:FC Barcelona|RCD Espanyol',false],
  ['Do I play in Madrid?','curAny:Real Madrid|Atlético de Madrid|Getafe CF|Rayo Vallecano',true],
  ['Do I play for one of the two big Madrid clubs?','curAny:Real Madrid|Atlético de Madrid',true],
  ['Am I at Real Madrid right now?','cur:Real Madrid',true]],
 position:[
  ['Do I play in midfield?','positionCategory','MID'],
  ['Do I sit deep in midfield?','pos:CDM',false],
  ['Do I play out wide?','posAny:LM|RM',false],
  ['Do I play as a number 10?','pos:CAM',true],
  ['Am I left-footed?','leftFoot',false],
  ['Do I have a strong weaker foot?','weak>=4',true]],
 nationality:[
  ['Am I from Europe?','continent:Europe',true],
  ['Am I from the EU?','euNationality',false],
  ['Am I from the British Isles?','nationAny:England|Scotland|Wales|Northern Ireland|Republic of Ireland',true],
  ['Am I from Ireland?','nationAny:Republic of Ireland|Northern Ireland',false],
  ['Am I English?','nation:England',true],
  ['Do I play my club football in my home country?','playsAtHome',false]],
 achievements:[
  ['Have I lifted a major trophy?','trophyAny',true],
  ['Have I won the Premier League?','trophy:Premier League',false],
  ['Have I won La Liga?','trophy:La Liga',true],
  ['Have I won the Champions League?','trophy:UEFA Champions League',true],
  ['Have I won the Club World Cup?','trophy:FIFA Club World Cup',true],
  ['Have I won the FA Cup?','trophy:FA Cup',false]],
 personal:[
  ['Am I over 25?','age>=26',false],
  ['Am I very quick?','pac>=84',false],
  ['Am I an excellent passer?','pas>=77',true],
  ['Am I a top dribbler?','dri>=80',true],
  ['Do I have a thunderous shot?','sho>=76',true],
  ['Am I a top tackler?','def>=80',false]]
}),wild:wild([
  ['Am I right-footed?','rightFoot',true],
  ['Have I played for three or more senior clubs?','clubs>=3',true],
  ['Have I played in three or more different leagues?','leagues>=3',true],
  ['Have I played in the Bundesliga?','leagueBundesliga',true],
  ['Do I play in Italy right now?','curLeague:Serie A Enilive',false],
  ['Do I play in Germany right now?','curLeague:Bundesliga',false],
  ['Do I play in the Premier League right now?','curLeague:Premier League',false],
  ['Have I played in Serie A?','leagueSerieA',false]])},
{date:'2026-12-07',no:9,target:'Achraf Hakimi',routes:routes({
 club:[
  ['Do I play my football in France right now?','curLeague:Ligue 1 McDonald\'s',true],
  ['Do I play in the north of France?','curAny:RC Lens|LOSC Lille|ESTAC Troyes|Stade Brestois 29|Havre AC',false],
  ['Do I play in the south or east of France?','curAny:OM|OGC Nice|AS Monaco|Toulouse FC|OL|Strasbourg',false],
  ['Do I play in Paris?','curAny:Paris SG|Paris FC',true],
  ['Do I play for the biggest Paris club?','cur:Paris SG',true],
  ['Have I played in the Premier League?','leaguePremierLeague',false]],
 position:[
  ['Do I mostly defend?','positionCategory','DEF'],
  ['Do I play in the centre of defence?','pos:CB',false],
  ['Do I play on the left of defence?','posAny:LB|LWB',false],
  ['Do I do a lot of flicks and tricks?','skill>=4',false],
  ['Do I have a strong weaker foot?','weak>=4',true],
  ['Am I among the very best players around?','rating>=85',true]],
 nationality:[
  ['Am I from Europe?','continent:Europe',false],
  ['Am I from South America?','continent:South America',false],
  ['Am I from Africa?','continent:Africa',true],
  ['Am I from North Africa?','nationAny:Morocco|Algeria|Tunisia|Egypt',true],
  ['Am I Algerian or Egyptian?','nationAny:Algeria|Egypt',false],
  ['Am I Moroccan?','nation:Morocco',true]],
 achievements:[
  ['Have I lifted a major trophy?','trophyAny',true],
  ['Have I won the Premier League?','trophy:Premier League',false],
  ['Have I won Ligue 1?','trophy:Ligue 1',true],
  ['Have I won the Champions League?','trophy:UEFA Champions League',true],
  ['Have I won the Bundesliga?','trophy:Bundesliga',false],
  ['Have I won the Europa League?','trophy:UEFA Europa League',false]],
 personal:[
  ['Am I over 28?','age>=29',false],
  ['Am I very quick?','pac>=84',true],
  ['Am I an excellent passer?','pas>=77',true],
  ['Am I a top dribbler?','dri>=85',false],
  ['Do I have a thunderous shot?','sho>=76',true],
  ['Am I a top tackler?','def>=80',true]]
}),wild:wild([
  ['Have I played for four or more senior clubs?','clubs>=4',true],
  ['Have I played for three or more senior clubs?','clubs>=3',true],
  ['Have I played in three or more different leagues?','leagues>=3',true],
  ['Have I played in the Bundesliga?','leagueBundesliga',true],
  ['Do I play in Italy right now?','curLeague:Serie A Enilive',false],
  ['Do I play in Spain right now?','curLeague:LALIGA EA SPORTS',false],
  ['Do I play in the Premier League right now?','curLeague:Premier League',false],
  ['Do I play my club football in my home country?','playsAtHome',false]])},
{date:'2026-12-08',no:10,target:'Nicolò Barella',routes:routes({
 club:[
  ['Do I play my football in Italy right now?','curLeague:Serie A Enilive',true],
  ['Do I play in the south of Italy?','curAny:SSC Napoli|AS Roma|SS Lazio|Lecce|Cagliari|Frosinone',false],
  ['Do I play in Rome, Florence or Bologna?','curAny:AS Roma|SS Lazio|Fiorentina|Bologna',false],
  ['Do I play in Lombardy?','curAny:Lombardia FC|Milano FC|Bergamo Calcio|Como|Monza',true],
  ['Do I play in Milan?','curAny:Lombardia FC|Milano FC',true],
  ['Am I at Inter right now?','cur:Lombardia FC',true]],
 position:[
  ['Do I play in midfield?','positionCategory','MID'],
  ['Do I sit deep in midfield?','pos:CDM',false],
  ['Do I play out wide?','posAny:LM|RM|LW|RW',false],
  ['Am I a central midfielder?','pos:CM',true],
  ['Am I left-footed?','leftFoot',false],
  ['Do I have a strong weaker foot?','weak>=4',true]],
 nationality:[
  ['Am I from Europe?','continent:Europe',true],
  ['Am I from the British Isles?','nationAny:England|Scotland|Wales|Northern Ireland|Republic of Ireland',false],
  ['Am I from Germany or the Low Countries?','nationAny:Germany|Holland|Belgium|Luxembourg|Austria|Switzerland',false],
  ['Am I from Southern Europe?','nationAny:Spain|Portugal|Italy|Greece|Croatia|Slovenia|Serbia|Albania|North Macedonia|Montenegro|Bosnia and Herzegovina',true],
  ['Am I Italian?','nation:Italy',true],
  ['Do I play my club football in my home country?','playsAtHome',true]],
 achievements:[
  ['Have I lifted a major trophy?','trophyAny',true],
  ['Have I won the Premier League?','trophy:Premier League',false],
  ['Have I won Serie A?','trophy:Serie A',true],
  ['Have I won La Liga?','trophy:La Liga',false],
  ['Have I won a European club trophy?','trophyContinental',false],
  ['Have I won an international trophy with my country?','trophyInternational',true]],
 personal:[
  ['Am I over 29?','age>=30',false],
  ['Am I very quick?','pac>=84',false],
  ['Am I an excellent passer?','pas>=80',true],
  ['Am I a top dribbler?','dri>=84',true],
  ['Do I have a thunderous shot?','sho>=80',false],
  ['Am I good in the tackle?','def>=63',true]]
}),wild:wild([
  ['Am I right-footed?','rightFoot',true],
  ['Have I played for three or more senior clubs?','clubs>=3',true],
  ['Have I played in two or more leagues?','leagues>=2',true],
  ['Am I from a country in the EU?','euNationality',true],
  ['Do I play in Spain right now?','curLeague:LALIGA EA SPORTS',false],
  ['Do I play in Germany right now?','curLeague:Bundesliga',false],
  ['Have I played in the Premier League?','leaguePremierLeague',false],
  ['Have I played in La Liga?','leagueLaLiga',false]])},
{date:'2026-12-09',no:11,target:'Luis Díaz',routes:routes({
 club:[
  ['Do I play my football in Germany right now?','curLeague:Bundesliga',true],
  ['Do I play in the east of Germany?','curAny:RB Leipzig|Union Berlin',false],
  ['Do I play in the west of Germany?','curAny:Borussia Dortmund|Leverkusen|M\'gladbach|FC Schalke 04|1. FC Köln|1. FSV Mainz 05|Frankfurt|SC Paderborn 07|SV Elversberg',false],
  ['Do I play in the south of Germany?','curAny:FC Bayern München|VfB Stuttgart|SC Freiburg|TSG Hoffenheim|FC Augsburg',true],
  ['Do I play in Baden-Württemberg?','curAny:VfB Stuttgart|SC Freiburg|TSG Hoffenheim',false],
  ['Am I at Bayern right now?','cur:FC Bayern München',true]],
 position:[
  ['Do I play in midfield?','positionCategory','MID'],
  ['Do I play on the left?','pos:LM',true],
  ['Am I left-footed?','leftFoot',false],
  ['Do I have a strong weaker foot?','weak>=4',false],
  ['Do I do a lot of flicks and tricks?','skill>=4',true],
  ['Am I among the very best players around?','rating>=86',true]],
 nationality:[
  ['Am I from Europe?','continent:Europe',false],
  ['Am I from South America?','continent:South America',true],
  ['Am I Brazilian or Argentine?','nationAny:Brazil|Argentina',false],
  ['Am I from northern South America?','nationAny:Colombia|Venezuela|Ecuador|Peru',true],
  ['Am I Ecuadorian or Venezuelan?','nationAny:Ecuador|Venezuela',false],
  ['Am I Colombian?','nation:Colombia',true]],
 achievements:[
  ['Have I lifted a major trophy?','trophyAny',true],
  ['Have I won La Liga?','trophy:La Liga',false],
  ['Have I won the Premier League?','trophy:Premier League',true],
  ['Have I won Serie A?','trophy:Serie A',false],
  ['Have I won the Champions League?','trophy:UEFA Champions League',false],
  ['Have I won the Bundesliga?','trophy:Bundesliga',true]],
 personal:[
  ['Am I over 29?','age>=30',false],
  ['Am I very quick?','pac>=84',false],
  ['Am I an excellent passer?','pas>=77',true],
  ['Am I a top dribbler?','dri>=80',true],
  ['Do I have a good shot?','sho>=64',true],
  ['Am I good in the tackle?','def>=63',false]]
}),wild:wild([
  ['Have I played for four or more senior clubs?','clubs>=4',true],
  ['Have I played for three or more senior clubs?','clubs>=3',true],
  ['Have I played in three or more different leagues?','leagues>=3',true],
  ['Have I played in the Premier League?','leaguePremierLeague',true],
  ['Do I play in Italy right now?','curLeague:Serie A Enilive',false],
  ['Do I play in Spain right now?','curLeague:LALIGA EA SPORTS',false],
  ['Have I played in La Liga?','leagueLaLiga',false],
  ['Do I play my club football in my home country?','playsAtHome',false]])},
{date:'2026-12-10',no:12,target:'Rúben Dias',routes:routes({
 club:[
  ['Do I play my football in England right now?','curLeague:Premier League',true],
  ['Do I play in London?','curAny:Arsenal|Chelsea|Spurs|Crystal Palace|Brentford|Fulham',false],
  ['Do I play in the Midlands?','curAny:Aston Villa|Nott\'m Forest|Coventry City',false],
  ['Do I play in the north-west of England?','curAny:Manchester City|Man Utd|Liverpool|Everton',true],
  ['Do I play in Manchester?','curAny:Manchester City|Man Utd',true],
  ['Am I at Manchester City right now?','cur:Manchester City',true]],
 position:[
  ['Do I mostly defend?','positionCategory','DEF'],
  ['Am I left-footed?','leftFoot',false],
  ['Do I play at full-back?','posAny:LB|RB|LWB|RWB',false],
  ['Do I do a lot of flicks and tricks?','skill>=4',false],
  ['Do I have a strong weaker foot?','weak>=4',true],
  ['Am I among the very best players around?','rating>=85',true]],
 nationality:[
  ['Am I from Europe?','continent:Europe',true],
  ['Am I from the British Isles?','nationAny:England|Scotland|Wales|Northern Ireland|Republic of Ireland',false],
  ['Am I from Germany or the Low Countries?','nationAny:Germany|Holland|Belgium|Luxembourg',false],
  ['Am I from France or Italy?','nationAny:France|Italy',false],
  ['Am I from the Iberian Peninsula?','nationAny:Spain|Portugal',true],
  ['Am I Portuguese?','nation:Portugal',true]],
 achievements:[
  ['Have I lifted a major trophy?','trophyAny',true],
  ['Have I won La Liga?','trophy:La Liga',false],
  ['Have I won the Premier League?','trophy:Premier League',true],
  ['Have I won the Champions League?','trophy:UEFA Champions League',true],
  ['Have I won the Bundesliga?','trophy:Bundesliga',false],
  ['Have I won Serie A?','trophy:Serie A',false]],
 personal:[
  ['Am I over 25?','age>=26',true],
  ['Am I quick?','pac>=73',false],
  ['Am I a good passer?','pas>=67',true],
  ['Am I a good dribbler?','dri>=72',false],
  ['Do I have a good shot?','sho>=64',false],
  ['Am I a top tackler?','def>=77',true]]
}),wild:wild([
  ['Have I played for four or more senior clubs?','clubs>=4',false],
  ['Have I played for three or more senior clubs?','clubs>=3',true],
  ['Have I played in three or more different leagues?','leagues>=3',false],
  ['Have I played in the Premier League?','leaguePremierLeague',true],
  ['Am I from a country in the EU?','euNationality',true],
  ['Do I play in Italy right now?','curLeague:Serie A Enilive',false],
  ['Do I play in Spain right now?','curLeague:LALIGA EA SPORTS',false],
  ['Have I played in Serie A?','leagueSerieA',false]])},
{date:'2026-12-11',no:13,reset:'r1',target:'Harry Kane',routes:routes({
 club:[
  ['Do I play my football in England right now?','curLeague:Premier League',false],
  ['Do I play in Spain right now?','curLeague:LALIGA EA SPORTS',false],
  ['Do I play in Germany right now?','curLeague:Bundesliga',true],
  ['Do I play in the south of Germany?','curAny:FC Bayern München|VfB Stuttgart|SC Freiburg|FC Augsburg|TSG Hoffenheim',true],
  ['Do I play for one of Germany’s two biggest clubs?','curAny:FC Bayern München|Borussia Dortmund',true],
  ['Am I at Bayern Munich right now?','cur:FC Bayern München',true]],
 position:[
  ['Do I spend my time up front?','posAny:ST|CF|LW|RW|LF|RF',true],
  ['Am I left-footed?','leftFoot',false],
  ['Do I play on the wing?','posAny:LW|RW|LM|RM',false],
  ['Do I do a lot of flicks and tricks?','skill>=4',false],
  ['Am I a number 9?','pos:ST',true],
  ['Am I among the very best players around?','rating>=88',true]],
 nationality:[
  ['Am I from Europe?','continent:Europe',true],
  ['Am I from the British Isles?','nationAny:England|Scotland|Wales|Northern Ireland|Republic of Ireland',true],
  ['Am I from Germany or the Low Countries?','nationAny:Germany|Holland|Belgium|Luxembourg',false],
  ['Am I from France or Italy?','nationAny:France|Italy',false],
  ['Am I from the Iberian Peninsula?','nationAny:Spain|Portugal',false],
  ['Am I English?','nation:England',true]],
 achievements:[
  ['Have I lifted a major trophy?','trophyAny',true],
  ['Have I won La Liga?','trophy:La Liga',false],
  ['Have I won the Premier League?','trophy:Premier League',false],
  ['Have I won the Champions League?','trophy:UEFA Champions League',false],
  ['Have I won the German league?','trophy:Bundesliga',true],
  ['Have I won the German cup?','trophy:DFB-Pokal',true]],
 personal:[
  ['Am I over 25?','age>=26',true],
  ['Am I quick?','pac>=73',false],
  ['Am I a good passer?','pas>=67',true],
  ['Am I a good dribbler?','dri>=72',true],
  ['Do I have a good shot?','sho>=64',true],
  ['Am I a top tackler?','def>=63',false]]
}),wild:wild([
  ['Have I played in La Liga?','league:La Liga',false],
  ['Do I have an accent in my name?','nameAccent',false],
  ['Do I play in Italy right now?','curLeague:Serie A Enilive',false],
  ['Have I played in Ligue 1?','league:Ligue 1',false],
  ['Am I a good passer?','pas>=80',true],
  ['Have I played for three or more senior clubs?','clubs>=3',true],
  ['Have I played for four or more senior clubs?','clubs>=4',true],
  ['Have I played in the Bundesliga?','league:Bundesliga',true]])},
{date:'2026-12-12',no:14,target:'Pedri',routes:routes({
 club:[
  ['Do I play my football in England right now?','curLeague:Premier League',false],
  ['Do I play in Spain right now?','curLeague:LALIGA EA SPORTS',true],
  ['Do I play in Madrid?','curAny:Real Madrid|Atlético de Madrid|Rayo Vallecano|Getafe CF',false],
  ['Do I play in Catalonia?','curAny:FC Barcelona|RCD Espanyol',true],
  ['Do I play for one of Spain’s big three?','curAny:Real Madrid|FC Barcelona|Atlético de Madrid',true],
  ['Am I at Barcelona right now?','cur:FC Barcelona',true]],
 position:[
  ['Do I play in midfield?','posAny:CM|CDM|CAM|LM|RM',true],
  ['Am I left-footed?','leftFoot',false],
  ['Do I play in the centre of midfield?','pos:CM',true],
  ['Do I do a lot of flicks and tricks?','skill>=4',true],
  ['Am I more of a defender than a forward?','posAny:CB|LB|RB|LWB|RWB',false],
  ['Am I among the very best players around?','rating>=88',true]],
 nationality:[
  ['Am I from Europe?','continent:Europe',true],
  ['Am I from the British Isles?','nationAny:England|Scotland|Wales|Northern Ireland|Republic of Ireland',false],
  ['Am I from Germany or the Low Countries?','nationAny:Germany|Holland|Belgium|Luxembourg',false],
  ['Am I from France or Italy?','nationAny:France|Italy',false],
  ['Am I from the Iberian Peninsula?','nationAny:Spain|Portugal',true],
  ['Am I Spanish?','nation:Spain',true]],
 achievements:[
  ['Have I lifted a major trophy?','trophyAny',true],
  ['Have I won the Premier League?','trophy:Premier League',false],
  ['Have I won La Liga?','trophy:La Liga',true],
  ['Have I won the Champions League?','trophy:UEFA Champions League',false],
  ['Have I won the Copa del Rey?','trophy:Copa del Rey',true],
  ['Have I won the European Championship?','trophy:UEFA European Championship',true]],
 personal:[
  ['Am I over 25?','age>=26',false],
  ['Am I quick?','pac>=73',true],
  ['Am I a good passer?','pas>=67',true],
  ['Am I a good dribbler?','dri>=72',true],
  ['Do I have a good shot?','sho>=64',true],
  ['Am I a top tackler?','def>=63',true]]
}),wild:wild([
  ['Have I played in La Liga?','league:La Liga',true],
  ['Have I played for four or more senior clubs?','clubs>=4',false],
  ['Have I played in more than one league?','leagues>=2',true],
  ['Have I played for three or more senior clubs?','clubs>=3',false],
  ['Is my surname seven letters or longer?','surnameLen>=7',false],
  ['Do I play in Germany right now?','curLeague:Bundesliga',false],
  ['Have I played in the Bundesliga?','league:Bundesliga',false],
  ['Have I played in three or more different leagues?','leagues>=3',false]])},
{date:'2026-12-13',no:15,target:'Declan Rice',routes:routes({
 club:[
  ['Do I play my football in England right now?','curLeague:Premier League',true],
  ['Do I play in London?','curAny:Arsenal|Chelsea|Spurs|Crystal Palace|Brentford|Fulham',true],
  ['Do I play in the Midlands?','curAny:Aston Villa|Nott\'m Forest|Coventry City',false],
  ['Do I play in the north-west of England?','curAny:Manchester City|Man Utd|Liverpool|Everton',false],
  ['Do I play in north London?','curAny:Arsenal|Spurs',true],
  ['Am I at Arsenal right now?','cur:Arsenal',true]],
 position:[
  ['Do I play in midfield?','posAny:CM|CDM|CAM|LM|RM',true],
  ['Am I left-footed?','leftFoot',false],
  ['Do I mostly defend?','posAny:CB|LB|RB|LWB|RWB',false],
  ['Do I do a lot of flicks and tricks?','skill>=4',false],
  ['Do I sit in front of the defence?','pos:CDM',true],
  ['Am I among the very best players around?','rating>=85',true]],
 nationality:[
  ['Am I from Europe?','continent:Europe',true],
  ['Am I from the British Isles?','nationAny:England|Scotland|Wales|Northern Ireland|Republic of Ireland',true],
  ['Am I from Germany or the Low Countries?','nationAny:Germany|Holland|Belgium|Luxembourg',false],
  ['Am I from France or Italy?','nationAny:France|Italy',false],
  ['Am I from the Iberian Peninsula?','nationAny:Spain|Portugal',false],
  ['Am I English?','nation:England',true]],
 achievements:[
  ['Have I lifted a major trophy?','trophyAny',true],
  ['Have I won La Liga?','trophy:La Liga',false],
  ['Have I won the Premier League?','trophy:Premier League',true],
  ['Have I won the Champions League?','trophy:UEFA Champions League',false],
  ['Have I won the Conference League?','trophy:UEFA Conference League',true],
  ['Have I won the FA Cup?','trophy:FA Cup',false]],
 personal:[
  ['Am I over 25?','age>=26',true],
  ['Am I quick?','pac>=73',false],
  ['Am I a good passer?','pas>=67',true],
  ['Am I a good dribbler?','dri>=72',true],
  ['Do I have a good shot?','sho>=64',true],
  ['Am I a top tackler?','def>=63',true]]
}),wild:wild([
  ['Have I played for three or more senior clubs?','clubs>=3',false],
  ['Have I played for four or more senior clubs?','clubs>=4',false],
  ['Have I played in three or more different leagues?','leagues>=3',false],
  ['Am I a good passer?','pas>=80',true],
  ['Do I have a good shot?','sho>=80',false],
  ['Do I have an accent in my name?','nameAccent',false],
  ['Have I played in more than one league?','leagues>=2',false],
  ['Have I played in the Premier League?','league:Premier League',true]])},
{date:'2026-12-14',no:16,target:'Lautaro Martínez',routes:routes({
 club:[
  ['Do I play my football in England right now?','curLeague:Premier League',false],
  ['Do I play in Spain right now?','curLeague:LALIGA EA SPORTS',false],
  ['Do I play in Italy right now?','curLeague:Serie A Enilive',true],
  ['Do I play in the north of Italy?','curAny:Lombardia FC|Milano FC|Juventus|Bergamo Calcio|Como|Torino|Bologna|Parma|Venezia|Monza|Genoa',true],
  ['Do I play in Milan?','curAny:Lombardia FC|Milano FC',true],
  ['Am I at Inter Milan right now?','cur:Lombardia FC',true]],
 position:[
  ['Do I spend my time up front?','posAny:ST|CF|LW|RW|LF|RF',true],
  ['Am I left-footed?','leftFoot',false],
  ['Do I play on the wing?','posAny:LW|RW|LM|RM',false],
  ['Do I do a lot of flicks and tricks?','skill>=4',true],
  ['Am I a number 9?','pos:ST',true],
  ['Am I among the very best players around?','rating>=86',true]],
 nationality:[
  ['Am I from Europe?','continent:Europe',false],
  ['Am I from South America?','continent:South America',true],
  ['Am I from Brazil or Argentina?','nationAny:Brazil|Argentina',true],
  ['Am I from Brazil?','nation:Brazil',false],
  ['Am I from Uruguay or Colombia?','nationAny:Uruguay|Colombia',false],
  ['Am I Argentinian?','nation:Argentina',true]],
 achievements:[
  ['Have I lifted a major trophy?','trophyAny',true],
  ['Have I won the Premier League?','trophy:Premier League',false],
  ['Have I won La Liga?','trophy:La Liga',false],
  ['Have I won Serie A?','trophy:Serie A',true],
  ['Have I won the World Cup?','trophy:FIFA World Cup',true],
  ['Have I won the Copa América?','trophy:Copa América',true]],
 personal:[
  ['Am I over 25?','age>=26',true],
  ['Am I quick?','pac>=73',true],
  ['Am I a good passer?','pas>=67',true],
  ['Am I a good dribbler?','dri>=72',true],
  ['Do I have a good shot?','sho>=64',true],
  ['Am I a top tackler?','def>=63',false]]
}),wild:wild([
  ['Do I have a good shot?','sho>=80',true],
  ['Have I played in more than one league?','leagues>=2',true],
  ['Have I played in three or more different leagues?','leagues>=3',false],
  ['Do I have an accent in my name?','nameAccent',true],
  ['Have I played in the Premier League?','league:Premier League',false],
  ['Have I played in Serie A?','league:Serie A',true],
  ['Do I play in France right now?','curLeague:Ligue 1 McDonald\'s',false],
  ['Am I from a country in the EU?','euNationality',false]])},
{date:'2026-12-15',no:17,target:'Bruno Fernandes',routes:routes({
 club:[
  ['Do I play my football in England right now?','curLeague:Premier League',true],
  ['Do I play in London?','curAny:Arsenal|Chelsea|Spurs|Crystal Palace|Brentford|Fulham',false],
  ['Do I play in the Midlands?','curAny:Aston Villa|Nott\'m Forest|Coventry City',false],
  ['Do I play in the north-west of England?','curAny:Manchester City|Man Utd|Liverpool|Everton',true],
  ['Do I play in Manchester?','curAny:Manchester City|Man Utd',true],
  ['Am I at Manchester United right now?','cur:Man Utd',true]],
 position:[
  ['Do I play in midfield?','posAny:CM|CDM|CAM|LM|RM',true],
  ['Am I left-footed?','leftFoot',false],
  ['Do I play as a number 10?','pos:CAM',true],
  ['Do I do a lot of flicks and tricks?','skill>=4',true],
  ['Do I have a strong weaker foot?','weak>=4',true],
  ['Am I among the very best players around?','rating>=88',true]],
 nationality:[
  ['Am I from Europe?','continent:Europe',true],
  ['Am I from the British Isles?','nationAny:England|Scotland|Wales|Northern Ireland|Republic of Ireland',false],
  ['Am I from Germany or the Low Countries?','nationAny:Germany|Holland|Belgium|Luxembourg',false],
  ['Am I from France or Italy?','nationAny:France|Italy',false],
  ['Am I from the Iberian Peninsula?','nationAny:Spain|Portugal',true],
  ['Am I Portuguese?','nation:Portugal',true]],
 achievements:[
  ['Have I lifted a major trophy?','trophyAny',true],
  ['Have I won La Liga?','trophy:La Liga',false],
  ['Have I won the Premier League?','trophy:Premier League',false],
  ['Have I won the Champions League?','trophy:UEFA Champions League',false],
  ['Have I won the FA Cup?','trophy:FA Cup',true],
  ['Have I won the League Cup?','trophy:EFL Cup',true]],
 personal:[
  ['Am I over 25?','age>=26',true],
  ['Am I quick?','pac>=73',false],
  ['Am I a good passer?','pas>=67',true],
  ['Am I a good dribbler?','dri>=72',true],
  ['Do I have a good shot?','sho>=64',true],
  ['Am I a top tackler?','def>=63',true]]
}),wild:wild([
  ['Have I played in Serie A?','league:Serie A',true],
  ['Is my surname seven letters or longer?','surnameLen>=7',true],
  ['Have I played in Ligue 1?','league:Ligue 1',false],
  ['Am I over 30?','age>=31',true],
  ['Do I have an accent in my name?','nameAccent',false],
  ['Have I played in the Bundesliga?','league:Bundesliga',false],
  ['Am I from a country in the EU?','euNationality',true],
  ['Do I play in Spain right now?','curLeague:LALIGA EA SPORTS',false]])},
{date:'2026-12-16',no:18,target:'Ousmane Dembélé',routes:routes({
 club:[
  ['Do I play my football in England right now?','curLeague:Premier League',false],
  ['Do I play in Spain right now?','curLeague:LALIGA EA SPORTS',false],
  ['Do I play in France right now?','curLeague:Ligue 1 McDonald\'s',true],
  ['Do I play in the north of France?','curAny:Paris SG|LOSC Lille|RC Lens|Paris FC|Strasbourg|ESTAC Troyes|AJ Auxerre|Havre AC',true],
  ['Do I play in Paris?','curAny:Paris SG|Paris FC',true],
  ['Am I at Paris Saint-Germain right now?','cur:Paris SG',true]],
 position:[
  ['Do I spend my time up front?','posAny:ST|CF|LW|RW|LF|RF',true],
  ['Am I left-footed?','leftFoot',true],
  ['Do I play as a central striker?','pos:ST',true],
  ['Do I do a lot of flicks and tricks?','skill>=4',true],
  ['Do I have a strong weaker foot?','weak>=5',true],
  ['Am I among the very best players around?','rating>=89',true]],
 nationality:[
  ['Am I from Europe?','continent:Europe',true],
  ['Am I from the British Isles?','nationAny:England|Scotland|Wales|Northern Ireland|Republic of Ireland',false],
  ['Am I from Germany or the Low Countries?','nationAny:Germany|Holland|Belgium|Luxembourg',false],
  ['Am I from France or Italy?','nationAny:France|Italy',true],
  ['Am I from the Iberian Peninsula?','nationAny:Spain|Portugal',false],
  ['Am I French?','nation:France',true]],
 achievements:[
  ['Have I lifted a major trophy?','trophyAny',true],
  ['Have I won the Premier League?','trophy:Premier League',false],
  ['Have I won La Liga?','trophy:La Liga',true],
  ['Have I won Ligue 1?','trophy:Ligue 1',true],
  ['Have I won the Champions League?','trophy:UEFA Champions League',true],
  ['Have I won the World Cup?','trophy:FIFA World Cup',true]],
 personal:[
  ['Am I over 25?','age>=26',true],
  ['Am I quick?','pac>=73',true],
  ['Am I a good passer?','pas>=67',true],
  ['Am I a good dribbler?','dri>=72',true],
  ['Do I have a good shot?','sho>=64',true],
  ['Am I a top tackler?','def>=63',false]]
}),wild:wild([
  ['Have I played for three or more senior clubs?','clubs>=3',true],
  ['Have I played for four or more senior clubs?','clubs>=4',true],
  ['Have I played in three or more different leagues?','leagues>=3',true],
  ['Have I played in Serie A?','league:Serie A',false],
  ['Is my surname seven letters or longer?','surnameLen>=7',true],
  ['Do I play in Italy right now?','curLeague:Serie A Enilive',false],
  ['Do I have a good shot?','sho>=80',true],
  ['Do I play in Germany right now?','curLeague:Bundesliga',false]])},
{date:'2026-12-17',no:19,target:'Kylian Mbappé',routes:routes({
 club:[
  ['Do I play my football in England right now?','curLeague:Premier League',false],
  ['Do I play in Spain right now?','curLeague:LALIGA EA SPORTS',true],
  ['Do I play in Madrid?','curAny:Real Madrid|Atlético de Madrid|Rayo Vallecano|Getafe CF',true],
  ['Do I play in Catalonia?','curAny:FC Barcelona|RCD Espanyol',false],
  ['Do I play for one of Spain’s big three?','curAny:Real Madrid|FC Barcelona|Atlético de Madrid',true],
  ['Am I at Real Madrid right now?','cur:Real Madrid',true]],
 position:[
  ['Do I spend my time up front?','posAny:ST|CF|LW|RW|LF|RF',true],
  ['Am I left-footed?','leftFoot',false],
  ['Do I play on the wing?','posAny:LW|RW|LM|RM',false],
  ['Am I extremely quick?','pac>=90',true],
  ['Am I a number 9?','pos:ST',true],
  ['Am I among the very best players around?','rating>=90',true]],
 nationality:[
  ['Am I from Europe?','continent:Europe',true],
  ['Am I from the British Isles?','nationAny:England|Scotland|Wales|Northern Ireland|Republic of Ireland',false],
  ['Am I from Germany or the Low Countries?','nationAny:Germany|Holland|Belgium|Luxembourg',false],
  ['Am I from France or Italy?','nationAny:France|Italy',true],
  ['Am I from the Iberian Peninsula?','nationAny:Spain|Portugal',false],
  ['Am I French?','nation:France',true]],
 achievements:[
  ['Have I lifted a major trophy?','trophyAny',true],
  ['Have I won the Premier League?','trophy:Premier League',false],
  ['Have I won Ligue 1?','trophy:Ligue 1',true],
  ['Have I won La Liga?','trophy:La Liga',false],
  ['Have I won the Champions League?','trophy:UEFA Champions League',false],
  ['Have I won the World Cup?','trophy:FIFA World Cup',true]],
 personal:[
  ['Am I over 25?','age>=26',true],
  ['Am I quick?','pac>=73',true],
  ['Am I a good passer?','pas>=67',true],
  ['Am I a good dribbler?','dri>=72',true],
  ['Do I have a good shot?','sho>=64',true],
  ['Am I a top tackler?','def>=63',false]]
}),wild:wild([
  ['Have I played in La Liga?','league:La Liga',true],
  ['Is my surname seven letters or longer?','surnameLen>=7',false],
  ['Do I play in Italy right now?','curLeague:Serie A Enilive',false],
  ['Have I played in Serie A?','league:Serie A',false],
  ['Have I played for three or more senior clubs?','clubs>=3',true],
  ['Have I played for four or more senior clubs?','clubs>=4',true],
  ['Do I have a good shot?','sho>=80',true],
  ['Have I played in three or more different leagues?','leagues>=3',false]])}
];

module.exports={DAILY,ROUTE_META};
