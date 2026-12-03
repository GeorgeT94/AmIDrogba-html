// UNUSED. The old "6 rounds x 4 questions" puzzles, kept only for reference. The game now reads puzzles.js (routes format).
// SERVER ONLY. Holds every day's questions and the hidden player. Never import this from index.html.
// Format and rules: see the am-i-drogba-questions skill. Questions live here, not in the page.
'use strict';
const mk=(...sets)=>sets.map((s,si)=>s.map((r,i)=>({id:'s'+(si+1)+'q'+(i+1),text:r[0],attribute:r[1],expectedValue:r[2],isTrivia:i===3})));
const DAILY=[
{date:'2026-12-02',no:47,target:'Eberechi Eze',Q:[
[
{id:'s1q1',text:'Would my first family TV have been a flatscreen?',attribute:'firstTVFlatScreen',expectedValue:false,isTrivia:false},
{id:'s1q2',text:'Have I lifted a major trophy?',attribute:'trophyAny',expectedValue:true,isTrivia:false},
{id:'s1q3',text:'Have I played for five or more senior clubs?',attribute:'clubs5Plus',expectedValue:false,isTrivia:false},
{id:'s1q4',text:'Do I usually pull the strings in midfield?',attribute:'positionCategory',expectedValue:'MID',isTrivia:true}],
[
{id:'s2q1',text:'Am I from a European Union country?',attribute:'euNationality',expectedValue:false,isTrivia:false},
{id:'s2q2',text:'Have I got a pace rating of 73 or higher on my FIFA card?',attribute:'pace73Plus',expectedValue:true,isTrivia:false},
{id:'s2q3',text:'Have I played in the Premier League?',attribute:'leaguePremierLeague',expectedValue:true,isTrivia:false},
{id:'s2q4',text:'Have I taken the scenic route through exactly two leagues?',attribute:'leaguesExact2',expectedValue:true,isTrivia:true}],
[
{id:'s3q1',text:'Have I played for Crystal Palace?',attribute:'clubPalace',expectedValue:true,isTrivia:false},
{id:'s3q2',text:'Have I played in Serie A?',attribute:'leagueSerieA',expectedValue:false,isTrivia:false},
{id:'s3q3',text:'Am I currently at Arsenal?',attribute:'clubArsenal',expectedValue:true,isTrivia:false},
{id:'s3q4',text:'Have I won a major trophy outside England?',attribute:'trophyOutsideEngland',expectedValue:false,isTrivia:true}],
[
{id:'s4q1',text:'Have I played in more than one league?',attribute:'leagues2Plus',expectedValue:true,isTrivia:false},
{id:'s4q2',text:'Have I played in the Bundesliga?',attribute:'leagueBundesliga',expectedValue:false,isTrivia:false},
{id:'s4q3',text:'Am I left-footed?',attribute:'leftFoot',expectedValue:false,isTrivia:false},
{id:'s4q4',text:'Have I had a taste of life outside the top flight?',attribute:'leagueBelowTopFlight',expectedValue:true,isTrivia:true}],
[
{id:'s5q1',text:'Have I been rated 85 or higher on my FIFA card?',attribute:'rating85Plus',expectedValue:false,isTrivia:false},
{id:'s5q2',text:'Am I listed as a central attacking midfielder?',attribute:'positionCode',expectedValue:'CAM',isTrivia:false},
{id:'s5q3',text:'Have I won a trophy with a Premier League club?',attribute:'trophyPremierLeagueClub',expectedValue:true,isTrivia:false},
{id:'s5q4',text:'Have I won a continental club trophy?',attribute:'trophyContinental',expectedValue:false,isTrivia:true}],
[
{id:'s6q1',text:'Am I listed as a midfielder?',attribute:'positionCategory',expectedValue:'MID',isTrivia:false},
{id:'s6q2',text:'Have I played for a club outside England?',attribute:'leagueOutsideEngland',expectedValue:false,isTrivia:false},
{id:'s6q3',text:'Have I played for Wycombe Wanderers?',attribute:'clubWycombe',expectedValue:true,isTrivia:false},
{id:'s6q4',text:'Did I score the winner in Crystal Palace’s first FA Cup final victory?',attribute:'ezeCupWinner',expectedValue:true,isTrivia:true}]
]},
{date:'2026-11-27',no:42,target:'Harry Kane',Q:mk(
[['Am I 30 or older?','age>=30',true],['Have I played for five or more senior clubs?','clubs5Plus',true],['Am I from England?','nation:England',true],['Do I usually lead the line up front?','positionCategory','FWD']],
[['Am I currently playing in the Bundesliga?','curLeague:Bundesliga',true],['Have I got a pace rating of 73 or higher on my FIFA card?','pace73Plus',false],['Am I from a European Union country?','euNationality',false],['Have I done a proper tour of three leagues?','leagues>=3',true]],
[['Have I played for Tottenham Hotspur?','club:Tottenham Hotspur',true],['Have I played for Chelsea?','clubChelsea',false],['Have I played for Leicester City?','club:Leicester City',true],['Did I have a loan spell at Millwall?','club:Millwall',true]],
[['Have I played in the Premier League?','leaguePremierLeague',true],['Have I played in La Liga?','leagueLaLiga',false],['Am I left-footed?','leftFoot',false],['Have I had a taste of life outside the top flight?','leagueBelowTopFlight',true]],
[['Have I been rated 90 or higher on my FIFA card?','rating>=90',true],['Have I won the Premier League?','trophy:Premier League',false],['Have I won the Bundesliga?','trophy:Bundesliga',true],['Have I won a continental club trophy?','trophyContinental',false]],
[['Am I listed as a striker?','pos:ST',true],['Have I got a shooting rating of 90 or higher on my FIFA card?','sho>=90',true],['Am I currently at Bayern Munich?','cur:FC Bayern München',true],['Am I Tottenham’s all-time record goalscorer?','isTarget',true]])},
{date:'2026-11-28',no:43,target:'Luka Modrić',Q:mk(
[['Am I 35 or older?','age>=35',true],['Have I lifted a major trophy?','trophyAny',true],['Am I from a European Union country?','euNationality',true],['Do I usually pull the strings in midfield?','positionCategory','MID']],
[['Have I got a pace rating of 73 or higher on my FIFA card?','pace73Plus',false],['Have I played in the Premier League?','leaguePremierLeague',true],['Am I currently playing in Italy?','curLeague:Serie A Enilive',true],['Have I played in four or more leagues?','leagues>=4',true]],
[['Have I played for Real Madrid?','clubRealMadrid',true],['Have I played for Tottenham Hotspur?','club:Tottenham Hotspur',true],['Have I played for Chelsea?','clubChelsea',false],['Did I once go out on loan to Zrinjski Mostar?','club:Zrinjski Mostar',true]],
[['Have I played in La Liga?','leagueLaLiga',true],['Have I played in the Bundesliga?','leagueBundesliga',false],['Am I left-footed?','leftFoot',false],['Have I played in the Croatian league?','league:Croatian Football League',true]],
[['Have I been rated 90 or higher on my FIFA card?','rating>=90',false],['Have I won the Champions League?','trophy:UEFA Champions League',true],['Have I won more than ten major trophies?','trophies>=11',true],['Have I won the Premier League?','trophy:Premier League',false]],
[['Am I listed as a central midfielder?','pos:CM',true],['Have I won the FIFA Club World Cup?','trophy:Club World Cup',true],['Am I currently at AC Milan?','cur:Milano FC',true],['Did I win the Ballon d’Or in 2018, ending the Messi–Ronaldo run?','isTarget',true]])},
{date:'2026-11-29',no:44,target:'Emiliano Martínez',Q:mk(
[['Would I remember Greece winning Euro 2004?','age>=27',true],['Am I from a European Union country?','euNationality',false],['Have I lifted a major trophy?','trophyAny',true],['Would my first family TV have been a flatscreen?','firstTVFlatScreen',false]],
[['Have I played for five or more senior clubs?','clubs5Plus',true],['Have I played in Serie A?','leagueSerieA',false],['Do I have a 3-star skill-moves rating or better on my FIFA card?','skill>=3',false],['Have I taken the scenic route through three or more leagues?','leagues>=3',true]],
[['Would I remember 9/11?','age>=30',true],['Do I play in the Premier League right now?','curLeague:Premier League',true],['Have I played in the Bundesliga?','leagueBundesliga',false],['Am I listed as a centre-back?','pos:CB',false]],
[['Have I played in La Liga?','leagueLaLiga',true],['Have I had a taste of life outside the top flight?','leagueBelowTopFlight',true],['Am I left-footed?','leftFoot',false],['Have I played in Ligue 1?','league:Ligue 1',false]],
[['Have I won a domestic cup?','trophyDomesticCup',true],['Have I won a European club trophy?','trophyContinental',true],['Have I won the Premier League?','trophyPremierLeagueClub',false],['Have I won the Champions League?','trophy:Champions League',false]],
[['Do I wear gloves for a living?','positionCategory','GK'],['Am I from Argentina?','nation:Argentina',true],['Am I from England?','nation:England',false],['Am I listed as a striker?','pos:ST',false]])},
{date:'2026-11-30',no:45,target:'Kevin De Bruyne',Q:mk(
[['Am I 30 or older?','age>=30',true],['Am I from a European Union country?','euNationality',true],['Would my first family TV have been a flatscreen?','firstTVFlatScreen',false],['Do I usually pull the strings in midfield?','positionCategory','MID']],
[['Have I got a pace rating of 73 or higher on my FIFA card?','pace73Plus',false],['Have I played in the Premier League?','leaguePremierLeague',true],['Am I currently playing in Italy?','curLeague:Serie A Enilive',true],['Have I played in four or more leagues?','leagues>=4',true]],
[['Have I played for Chelsea?','clubChelsea',true],['Have I played for Manchester City?','club:Manchester City',true],['Have I played for Liverpool?','club:Liverpool',false],['Did I spend time at Werder Bremen?','club:Werder Bremen',true]],
[['Have I played in the Bundesliga?','leagueBundesliga',true],['Have I played in La Liga?','leagueLaLiga',false],['Am I left-footed?','leftFoot',false],['Have I played in the Belgian Pro League?','league:Belgian Pro League',true]],
[['Have I won the Premier League?','trophy:Premier League',true],['Have I won the FA Cup?','trophyFACup',true],['Have I been rated 90 or higher on my FIFA card?','rating>=90',false],['Have I won 15 or more major trophies?','trophies>=15',true]],
[['Have I got a five-star weak foot on my FIFA card?','weak>=5',true],['Am I listed as a central attacking midfielder?','pos:CAM',true],['Am I currently at Napoli?','cur:SSC Napoli',true],['Did I equal the Premier League record for assists in a season?','isTarget',true]])},
{date:'2026-12-01',no:46,target:'Virgil van Dijk',Q:mk(
[['Am I 30 or older?','age>=30',true],['Have I played for five or more senior clubs?','clubs5Plus',false],['Have I lifted a major trophy?','trophyAny',true],['Do I usually hold the back line together?','positionCategory','DEF']],
[['Have I got a pace rating of 73 or higher on my FIFA card?','pace73Plus',false],['Have I played in the Premier League?','leaguePremierLeague',true],['Have I played in Scotland?','league:Scottish Premiership',true],['Have I taken the scenic route through exactly two leagues?','leaguesExact2',true]],
[['Have I played for Liverpool?','club:Liverpool',true],['Have I played for Manchester United?','club:Manchester United',false],['Have I played for Southampton?','club:Southampton',true],['Did I begin my senior career at Groningen?','club:Groningen',true]],
[['Have I played in La Liga?','leagueLaLiga',false],['Have I played in the Bundesliga?','leagueBundesliga',false],['Am I left-footed?','leftFoot',false],['Have I had a taste of life outside the top flight?','leagueBelowTopFlight',false]],
[['Have I been rated 85 or higher on my FIFA card?','rating>=85',true],['Have I won the Premier League?','trophy:Premier League',true],['Have I won the FA Cup?','trophyFACup',true],['Have I won a continental club trophy?','trophyContinental',true]],
[['Am I listed as a centre-back?','pos:CB',true],['Have I won a trophy in Scotland?','trophy:Scottish Premiership',true],['Am I currently at Liverpool?','cur:Liverpool',true],['Was I the PFA Players’ Player of the Year in 2019?','isTarget',true]])}
];
DAILY.sort((a,b)=>a.date<b.date?-1:1);
module.exports={DAILY};
