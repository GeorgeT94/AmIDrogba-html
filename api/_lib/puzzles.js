// SERVER ONLY. Holds every day's question routes and the hidden player. Never import this from index.html.
// Format and rules: see the am-i-drogba-questions skill. Questions live here, not in the page.
//
// A puzzle is 6 routes (Fun, Club, Position, Nationality, Achievements, Personal).
// Each route is a ladder of 6 questions that start broad and get more specific.
// The player picks a route, answers come back one at a time, and the next rung of THAT route unlocks.
// Each rung is [text, attribute, expectedValue]; "yes" means the hidden player's value equals expectedValue.
'use strict';

const ROUTE_META=[
  {id:'fun',name:'Fun',blurb:'Just for fun',prefix:'f'},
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
{date:'2026-11-29',no:44,target:'Emiliano Martínez',routes:routes({
 fun:[
  ['Do I have an accent or a squiggle somewhere in my name?','nameAccent',true],
  ['Is my name three words or more?','nameWords>=3',false],
  ['Is my first name longer than six letters?','firstLen>=7',true],
  ['Is my first name longer than eight letters?','firstLen>=9',false],
  ['Is my surname longer than seven letters?','surnameLen>=8',true],
  ['Do I play in London right now?','curAny:Arsenal|Chelsea|Spurs|Crystal Palace|Brentford|Fulham|West Ham United',false]],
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
{date:'2026-11-30',no:45,target:'Kevin De Bruyne',routes:routes({
 fun:[
  ['Do I have an accent or a squiggle somewhere in my name?','nameAccent',false],
  ['Is my name three words or more?','nameWords>=3',true],
  ['Does my first name start with a letter from A to M?','firstInitial:A-M',true],
  ['Does my first name start with a vowel?','firstInitial:AEIOU',false],
  ['Does my name have a Y in it?','nameHas:y',true],
  ['Do I play in London right now?','curAny:Arsenal|Chelsea|Spurs|Crystal Palace|Brentford|Fulham|West Ham United',false]],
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
{date:'2026-12-01',no:46,target:'Virgil van Dijk',routes:routes({
 fun:[
  ['Do I have an accent or a squiggle somewhere in my name?','nameAccent',false],
  ['Does my first name start with a letter from A to M?','firstInitial:A-M',false],
  ['Do I play in London right now?','curAny:Arsenal|Chelsea|Spurs|Crystal Palace|Brentford|Fulham|West Ham United',false],
  ['Is my first name longer than five letters?','firstLen>=6',true],
  ['Does my name have a K in it?','nameHas:k',true],
  ['Is my name three words or more?','nameWords>=3',true]],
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
{date:'2026-12-02',no:47,target:'Eberechi Eze',routes:routes({
 fun:[
  ['Do I have an accent or a squiggle somewhere in my name?','nameAccent',false],
  ['Does my first name start with a letter from A to M?','firstInitial:A-M',true],
  ['Does my first name start with a vowel?','firstInitial:AEIOU',true],
  ['Is my first name longer than eight letters?','firstLen>=9',false],
  ['Is my surname longer than three letters?','surnameLen>=4',false],
  ['Do I play in London right now?','curAny:Arsenal|Chelsea|Spurs|Crystal Palace|Brentford|Fulham|West Ham United',true]],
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
{date:'2026-12-03',no:48,target:'Lamine Yamal',routes:routes({
 fun:[
  ['Do I have an accent or a squiggle somewhere in my name?','nameAccent',false],
  ['Does my first name start with a letter from A to M?','firstInitial:A-M',true],
  ['Is my first name longer than five letters?','firstLen>=6',true],
  ['Is my first name longer than six letters?','firstLen>=7',false],
  ['Is my surname longer than five letters?','surnameLen>=6',false],
  ['Does my name have a double letter in it?','nameDouble',false]],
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
  ['Am I nimble, quick to turn?','agility>=70',true],
  ['Have I played for three or more senior clubs?','clubs>=3',false],
  ['Do I play my club football in my home country?','playsAtHome',true],
  ['Do I play in Italy right now?','curLeague:Serie A Enilive',false],
  ['Do I play in Germany right now?','curLeague:Bundesliga',false],
  ['Do I play in the Premier League right now?','curLeague:Premier League',false],
  ['Have I played in La Liga?','leagueLaLiga',true],
  ['Have I played in the Bundesliga?','leagueBundesliga',false]])}
];

module.exports={DAILY,ROUTE_META};
