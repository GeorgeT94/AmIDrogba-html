// SERVER ONLY. The game rules, copied verbatim from the old client script so answers are identical.
// Everything inside createEngine() can see the hidden player ("target"); nothing here is sent to the browser
// except the small results returned by api/answer.js and api/guess.js.
'use strict';
const rosterData=require('./roster.json');
const {DAILY}=require('./puzzles');

const MAX_GUESSES=6;
const TZ='Europe/London';   // the puzzle changes at midnight in this time zone for everyone

function norm(s){return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9 ]/g,'').trim().replace(/\s+/g,' ')}
const categoryOf=code=>code==='GK'?'Goalkeeper':['CB','LB','RB','LWB','RWB'].includes(code)?'Defender':['CDM','CM','CAM','LM','RM'].includes(code)?'Midfielder':'Forward';
const players=rosterData.map(row=>({...row,name:row.name,nationality:row.nationality,position:categoryOf(row.positionCode),foot:row.preferredFoot}));

// "YYYY-MM-DD" for the current day in TZ. Uses Date.now() so tests can fake the clock.
function todayInTZ(){return new Intl.DateTimeFormat('en-CA',{timeZone:TZ,year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(Date.now()))}
function validDay(d){return typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&!Number.isNaN(Date.parse(d+'T00:00:00Z'))}
// A day is playable if it is today or earlier. Future days are refused so upcoming answers can't be peeked at.
function resolveDay(d){if(d===undefined||d===null||d==='')return todayInTZ();if(!validDay(d))return null;return d<=todayInTZ()?d:null}
function puzzleFor(day){return DAILY.filter(p=>p.date<=day).pop()||DAILY[0]}

const engines=new Map();
function getEngine(day){
  const puzzle=puzzleFor(day);
  if(!engines.has(puzzle.date))engines.set(puzzle.date,createEngine(puzzle));
  return engines.get(puzzle.date);
}

function createEngine(puzzle){
const targetName=puzzle.target,routes=puzzle.routes,wild=puzzle.wild;
const targetPlayer=players.find(p=>p.name===targetName)||players[0];
const EU_COUNTRIES=new Set(['Austria','Belgium','Bulgaria','Croatia','Cyprus','Czechia','Czech Republic','Holland','Republic of Ireland','Denmark','Estonia','Finland','France','Germany','Greece','Hungary','Ireland','Italy','Latvia','Lithuania','Luxembourg','Malta','Netherlands','Poland','Portugal','Romania','Slovakia','Slovenia','Spain','Sweden']);
function attrValue(p,key){const st=p.stats||{},clubs=String(p.clubsPlayedFor||''),leagues=String(p.leaguesRecorded||''),trophies=String(p.majorTrophiesRecorded||'');const mm=String(key).match(/^(age|rating|pac|dri|pas|sho|def|agility|skill|weak|clubs|leagues|trophies|firstLen|surnameLen|nameWords)>=(\d+)$/);
if(mm){const k=mm[1],n=+mm[2],cnt=s=>s?s.split(' | ').length:null;const v=k==='age'?p.age:k==='rating'?p.rating:k==='skill'?p.skillMoves:k==='weak'?p.weakFoot:k==='clubs'?(clubs?new Set(clubs.split(' | ').map(x=>x.replace(/\s*\([^)]*\)\s*$/,'').trim().toLowerCase())).size:null):k==='leagues'?cnt(leagues):k==='trophies'?cnt(trophies):k==='firstLen'?nameInfo(p).first.length:k==='surnameLen'?nameInfo(p).sur.length:k==='nameWords'?nameInfo(p).words:st[k];return v==null?null:v>=n}
const ix=String(key).indexOf(':');
if(ix>0){const t=key.slice(0,ix),a=key.slice(ix+1);if(t==='club')return containsCareerClub(clubs,a);if(t==='league')return containsLeague(leagues,a);if(t==='trophy')return hasTrophy(trophies,a);if(t==='nation')return p.nationality===a;if(t==='cur')return p.club===a;if(t==='curLeague')return p.league===a;if(t==='pos')return p.positionCode===a;if(t==='firstInitial'||t==='surnameInitial'){const n=nameInfo(p),w=t==='firstInitial'?n.first:n.surWord,c=(w[0]||'').toUpperCase();return a.includes('-')?(c>=a[0]&&c<=a[2]):a.toUpperCase().includes(c)}if(t==='nameHas')return [...a.toLowerCase()].some(ch=>nameInfo(p).all.includes(ch));if(t==='continent')return p.continent===a;if(t==='nationAny')return a.split('|').includes(p.nationality);if(t==='curAny')return a.split('|').includes(p.club);if(t==='posAny')return a.split('|').includes(p.positionCode);if(t==='clubAny')return clubs?a.split('|').some(x=>containsCareerClub(clubs,x)===true):null;if(t==='trophyAnyOf')return trophies?a.split('|').some(x=>hasTrophy(trophies,x)===true):null;if(t==='leagueAnyOf')return leagues?a.split('|').some(x=>containsLeague(leagues,x)===true):null}
if(key==='isTarget')return p.name===targetName;if(key==='playsAtHome')return ({'England':'Premier League','Spain':'LALIGA EA SPORTS','Germany':'Bundesliga','France':"Ligue 1 McDonald's",'Italy':'Serie A Enilive'})[p.nationality]===p.league;
if(key==='nameAccent')return /[^\x00-\x7F]/.test(p.name);if(key==='nameDouble')return nameInfo(p).parts.some(w=>/(.)\1/.test(w));if(key==='nationality')return p.nationality;if(key==='euNationality')return EU_COUNTRIES.has(p.nationality);if(key==='firstTVFlatScreen')return p.age<=25;if(key==='pace73Plus')return st.pac>=73;if(key==='positionCode')return p.positionCode;if(key==='positionCategory')return p.position==='Midfielder'?'MID':p.position==='Defender'?'DEF':p.position==='Goalkeeper'?'GK':'FWD';if(key==='league')return p.league;if(key==='ezeCupWinner')return p.name===targetName;if(key==='rightFoot')return p.foot==='Right';if(key==='leftFoot')return p.foot==='Left';if(key==='clubArsenal')return p.club==='Arsenal';if(key==='trophyAny')return Boolean(trophies);if(key==='clubQPR')return containsCareerClub(clubs,'Queens Park Rangers');if(key==='clubs5Plus')return clubs?new Set(clubs.split(' | ').map(x=>x.replace(/\s*\([^)]*\)\s*$/,'').trim().toLowerCase())).size>=5:null;if(key==='clubChelsea')return containsCareerClub(clubs,'Chelsea');if(key==='clubRealMadrid')return containsCareerClub(clubs,'Real Madrid');if(key==='clubPalace')return containsCareerClub(clubs,'Crystal Palace');if(key==='clubWycombe')return containsCareerClub(clubs,'Wycombe Wanderers');if(key==='leagueChampionship')return containsLeague(leagues,'Championship');if(key==='leaguesExact2')return leagues?leagues.split(' | ').length===2:null;if(key==='leaguePremierLeague')return containsLeague(leagues,'Premier League');if(key==='leagueLaLiga')return containsLeague(leagues,'La Liga');if(key==='leagueSerieA')return containsLeague(leagues,'Serie A');if(key==='leagueBundesliga')return containsLeague(leagues,'Bundesliga');if(key==='leagues2Plus')return leagues?leagues.split(' | ').length>=2:null;if(key==='leagueBelowTopFlight')return leagues?leagues.split(' | ').some(x=>/championship|segunda|serie b|2\. bundesliga|ligue 2/i.test(x)):null;if(key==='leagueOutsideEngland')return leagues?leagues.split(' | ').some(x=>/la liga|serie a|bundesliga|ligue 1/i.test(x)):null;if(key==='careerClubs3Plus')return clubs?new Set(clubs.split(' | ').map(x=>x.replace(/\s*\([^)]*\)\s*$/,'').trim().toLowerCase())).size>=3:null;if(key==='careerChampionshipAndPL')return clubs?containsLeague(leagues,'Championship')&&containsLeague(leagues,'Premier League'):null;if(key==='trophyFACup')return hasTrophy(trophies,'FA Cup');if(key==='trophyWorldCup')return hasTrophy(trophies,'FIFA World Cup');if(key==='trophyOutsideEngland')return trophies?/(Ligue 1|La Liga|Serie A|Bundesliga|Champions League|Europa League|Conference League|Copa América|Africa Cup of Nations|AFC Asian Cup|Gold Cup)/i.test(trophies):null;if(key==='trophyContinental')return trophies?/(Champions League|Europa League|Conference League|Copa Libertadores|AFC Champions League|CAF Champions League)/i.test(trophies):null;if(key==='trophyInternational')return trophies?/(FIFA World Cup|European Championship|Copa América|Africa Cup of Nations|AFC Asian Cup|Gold Cup|Confederations Cup)/i.test(trophies):null;if(key==='trophyTopFlight')return hasTopFlightTrophy(trophies);if(key==='trophyDomesticCup')return hasDomesticCup(trophies);if(key==='trophyPremierLeagueClub')return hasTrophy(trophies,'Premier League');if(key==='rating85Plus')return p.rating>=85;if(key==='skillMoves4Plus')return p.skillMoves>=4;return undefined}
function nameInfo(p){const fold=s=>s.toLowerCase().replace(/ø/g,'o').replace(/æ/g,'ae').replace(/œ/g,'oe').replace(/ß/g,'ss').replace(/[đð]/g,'d').replace(/ł/g,'l').replace(/þ/g,'th').replace(/ı/g,'i').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z]/g,'');const raw=String(p.name).trim().split(/\s+/),parts=raw.map(fold),first=parts[0],sur=parts.length>1?parts.slice(1).join(''):first;return {parts,first,sur,all:parts.join(''),words:raw.length,surWord:parts.length>1?parts[1]:first}}
function cleanNorm(s){return norm(String(s||'').replace(/\s*\([^)]*\)\s*$/,''))}function containsCareerClub(records,name){if(!records)return null;const target=cleanNorm(name);return records.split(' | ').some(x=>cleanNorm(x)===target)}function containsLeague(records,name){if(!records)return null;const target=cleanNorm(name);return records.split(' | ').some(x=>cleanNorm(x).includes(target))}function hasTrophy(records,name){if(!records)return null;const target=cleanNorm(name);return records.split(' | ').some(x=>cleanNorm(x).includes(target))}function hasTopFlightTrophy(records){if(!records)return null;return records.split(' | ').some(x=>/\b(league|liga|serie a|bundesliga)\b/i.test(x)&&!/cup|super cup|trophée/i.test(x))}function hasDomesticCup(records){if(!records)return null;return records.split(' | ').some(x=>/cup|copa|coppa|pokal|coupe|taça/i.test(x)&&!/champions league|world cup/i.test(x))}
function triviaValue(q,p){return attrValue(p,q.attribute)}
function questionValue(q,p){const value=q.isTrivia?triviaValue(q,p):attrValue(p,q.attribute);return typeof q.expectedValue==='boolean'?Boolean(value):value===q.expectedValue}function questionMatch(q,p){const value=q.isTrivia?triviaValue(q,p):attrValue(p,q.attribute);if(value===null||value===undefined)return null;return typeof q.expectedValue==='boolean'?Boolean(value):value===q.expectedValue}function fixtureDifficulty(){
  // Simulates 300 games where each round offers 3 random routes plus the day's wildcard and the player picks one at random (seeded, so the label never changes for a given puzzle).
  // Difficulty = the median number of players still in the running after 8 clues (fewer left = easier).
  const target=targetPlayer;let seed=7;const rnd=()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
  const finals=[];
  for(let game=0;game<300;game++){
    let pool=players.slice();const depth={};routes.forEach(r=>depth[r.id]=0);
    for(let clue=0;clue<8;clue++){
      const open=routes.filter(r=>depth[r.id]<r.questions.length);
      const offers=[];while(offers.length<3&&open.length){offers.push(open.splice(Math.floor(rnd()*open.length),1)[0])}
      const pick=Math.floor(rnd()*(offers.length+1));
      const q=pick<offers.length?offers[pick].questions[depth[offers[pick].id]++]:wild[clue];
      const yes=questionValue(q,target);pool=pool.filter(p=>{const m=questionMatch(q,p);return m===null||m===yes})}
    finals.push(pool.length)}
  finals.sort((a,b)=>a-b);const median=finals[150];
  engineFinalPool=median;
  return median<=6?'TRAINING GROUND':median<=15?'LEAGUE FIXTURE':median<=35?'DERBY DAY':'CUP FINAL'}
let engineFinalPool=null;

function clubEntries(p){const all=[p.club||'',...(p.clubsPlayedFor||'').split(' | ').map(x=>x.replace(/\s*\([^)]*\)\s*$/,''))];return [...new Set(all.map(x=>x.trim()).filter(Boolean))]}
function trophyEntries(p){return (p.majorTrophiesRecorded||'').split(' | ').map(x=>x.replace(/^\d{4}\s+/,'').replace(/\s*\([^)]*\)\s*$/,'').trim()).filter(Boolean)}
function playerHint(attempt,name){const guess=players.find(x=>x.name===name),target=targetPlayer;if(!guess||!target)return '';const matches=[],mismatches=[],sameClub=(a,b)=>norm(a)===norm(b),article=x=>/^[aeiou]/i.test(x.trim())?'an':'a',targetClubs=clubEntries(target),guessClubs=clubEntries(guess),targetTrophies=trophyEntries(target),guessTrophies=trophyEntries(guess);const sharedClub=targetClubs.find(club=>guessClubs.some(other=>sameClub(club,other)));if(sharedClub)matches.push(`But you have both played for ${sharedClub}.`);else{const unmatchedClub=[guess.club,...guessClubs].find(club=>club&&!targetClubs.some(other=>sameClub(club,other)));if(unmatchedClub)mismatches.push(`You’ve not even played for ${unmatchedClub}.`)}if(guess.position&&target.position){if(target.position===guess.position)matches.push(`But you both play as ${guess.position.toLowerCase()}s.`);else mismatches.push(`You’re not even ${article(guess.position)} ${guess.position.toLowerCase()}.`)}if(Number.isFinite(guess.age)&&Number.isFinite(target.age)){if(guess.age===target.age)matches.push(`But you’re both ${guess.age}.`);else mismatches.push(target.age>guess.age?'You’re looking for someone a bit older.':'You’re looking for someone a bit younger.')}const sharedTrophy=targetTrophies.find(trophy=>guessTrophies.some(other=>norm(trophy)===norm(other)));if(sharedTrophy)matches.push(`But the ${sharedTrophy} is on both honours lists.`);else{const unmatchedTrophy=guessTrophies.find(trophy=>!targetTrophies.some(other=>norm(trophy)===norm(other)));if(unmatchedTrophy)mismatches.push(`You haven’t won the ${unmatchedTrophy}.`)}const hints=matches.length?matches:mismatches;return hints.length?hints[(Math.max(1,attempt)-1)%hints.length]:''}
let _difficulty=null;
function publicQuestion(q){return q?{id:q.id,text:q.text,attribute:q.attribute}:null}
return {
  puzzle,no:puzzle.no,targetName,targetPlayer,routes,players,
  attrValue,questionValue,questionMatch,playerHint,
  difficulty(){return _difficulty||(_difficulty=fixtureDifficulty())},
  finalPool(){this.difficulty();return engineFinalPool},
  questionAt(routeId,step){if(routeId==='wild')return Number.isInteger(step)&&step>=0?wild[step]:undefined;const r=routes.find(x=>x.id===routeId);return r&&Number.isInteger(step)&&step>=0?r.questions[step]:undefined},
  // What the browser may see before the game is played: every route, but only its FIRST question.
  // Deeper questions are handed out one at a time by api/answer.js as earlier ones are answered.
  publicRoutes(){return routes.map(r=>({id:r.id,name:r.name,blurb:r.blurb,length:r.questions.length,next:publicQuestion(r.questions[0])}))},
  publicWild(){return wild.map(publicQuestion)},
  wild,
  publicQuestion
};
}

module.exports={createEngine,getEngine,resolveDay,todayInTZ,puzzleFor,players,norm,MAX_GUESSES,DAILY};
