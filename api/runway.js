// How many days of fresh puzzles are left in each game, and an alert when any game is running low.
//   GET /api/runway            -> JSON status (public; dates only, no answers)
//   GET /api/runway?notify=1   -> same, and emails an alert if any game has fewer than MIN_DAYS left.
//                                 Only honoured for the daily Vercel cron call (Authorization: Bearer CRON_SECRET).
// Env vars for the email: CRON_SECRET, RESEND_API_KEY, ALERT_EMAIL, optional ALERT_FROM.
const { todayInTZ, DAILY } = require('./_lib/engine');
const { PUZZLES: CW } = require('./_lib/crosswords');
const { CLUES } = require('./_lib/cryptics');
const { TRAILS } = require('./_lib/trails');
const { DAYS } = require('./_lib/anoraks');
const { DAYS: HIGHER_DAYS } = require('./_lib/highers');

const MIN_DAYS = 3;   // alert when fewer than this many days of new puzzles remain after today
const GAMES = [
  { game: 'Am I … Drogba?', list: DAILY },
  { game: 'Crossbar Challenge', list: CW },
  { game: 'Cryptic Corner', list: CLUES },
  { game: 'Football Heritage', list: TRAILS },
  { game: 'Are You an Anorak?', list: DAYS },
  { game: 'Higher or Lower', list: HIGHER_DAYS },
];
const dayMs = d => Date.parse(d + 'T00:00:00Z');

function runway(today) {
  return GAMES.map(g => {
    const last = g.list.map(p => p.date).sort().pop();
    const daysLeft = Math.round((dayMs(last) - dayMs(today)) / 86400000);   // days after today that still have a new puzzle
    return { game: g.game, lastPuzzle: last, daysLeft: Math.max(0, daysLeft), low: daysLeft < MIN_DAYS };
  });
}

async function sendAlert(rows, today) {
  const low = rows.filter(r => r.low);
  const lines = low.map(r => `• ${r.game}: ${r.daysLeft} day${r.daysLeft === 1 ? '' : 's'} left (last new puzzle ${r.lastPuzzle})`).join('\n');
  const text = `These The Daily Rondo games are running out of new puzzles (checked ${today}):\n\n${lines}\n\nAfter the last date the games stop showing new puzzles (Am I … Drogba? repeats its last player; the others cycle back to the first). Add more days to the files in api/_lib.`;
  const { RESEND_API_KEY, ALERT_EMAIL, ALERT_FROM } = process.env;
  if (!RESEND_API_KEY || !ALERT_EMAIL) { console.warn('[runway] LOW but email not configured:\n' + text); return 'not-configured'; }
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + RESEND_API_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: ALERT_FROM || 'The Daily Rondo <onboarding@resend.dev>', to: [ALERT_EMAIL], subject: `Puzzles running low: ${low.map(l => l.game).join(', ')}`, text }),
  });
  if (!r.ok) { console.error('[runway] email failed', r.status, await r.text()); return 'failed'; }
  return 'sent';
}

module.exports = async (req, res) => {
  const today = todayInTZ();
  const rows = runway(today);
  const out = { today, minDays: MIN_DAYS, games: rows, alert: rows.some(r => r.low) };
  const url = new URL(req.url, 'http://x');
  if (url.searchParams.get('notify') === '1') {
    const secret = process.env.CRON_SECRET;
    if (!secret || req.headers.authorization !== 'Bearer ' + secret) { res.status(401).json({ error: 'unauthorized' }); return; }
    if (out.alert) out.email = await sendAlert(rows, today);
  }
  res.setHeader('Cache-Control', 'no-store');
  res.status(200).json(out);
};
module.exports.runway = runway;
