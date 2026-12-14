# Puzzle runway alert

`api/runway.js` counts how many days of new puzzles each game has left after today.
Vercel runs it every day at 07:00 UTC (`vercel.json` → crons). If any game has fewer than 3 days left, it emails an alert.

Check it any time: `https://<your-domain>/api/runway`

## One-off setup (Vercel → Project → Settings → Environment Variables)
| Name | Value |
|---|---|
| `CRON_SECRET` | any long random string (Vercel sends it with the cron call) |
| `RESEND_API_KEY` | your Resend API key (added automatically by the Resend integration) |
| `ALERT_EMAIL` | where alerts go |
| `ALERT_FROM` | optional, e.g. `The Daily Rondo <alerts@thedailyrondo.com>` (needs a verified domain). Without it, mail comes from `onboarding@resend.dev`, which Resend only delivers to your own Resend account email |

Redeploy afterwards. Until the email variables are set, a low-runway warning is written to the function logs instead.

## Adding puzzles
Add days to the lists in `api/_lib` (`puzzles.js`, `crosswords.js`, `cryptics.js`, `trails.js`, `anoraks.js`, `highers.js`), keeping dates in order.
