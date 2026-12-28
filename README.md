# Tend

A campsite for you and each friend. You take turns drawing pixel pictures for each other to guess, and every finished round feeds a fire you can both see.

## What lives where

| Shared between the two of you (Cloudflare) | Only on each person's phone |
| --- | --- |
| First names and how you look | Memories and the night sky |
| Drawings, guesses and whose turn it is | The cabin and everything in it |
| When the fire was last fed, and any little something left for the other | How often you like to talk |
| Whether you're both there right now | Which friends you have camps with |

- **One small store per friendship.** It wakes when someone plays and sleeps the rest of the time.
- **Invites work once.** The secret sits after the `#` in the link, so it never reaches a server log.
- **The word stays on the server** until the round is over, so nobody can peek.
- **One alert when something arrives, never a reminder.** The alert signing key makes itself the first time it's needed, so there are no secrets to set up.
- **How bright the fire looks follows each person's own rhythm**, which the other person never sees.
- **Moving to the Home Screen or a new phone** uses a one-hour code. Everything is locked on the phone first, so the server only holds a sealed box.

## Putting it online

It runs as a Cloudflare Worker named `tend`. From a computer signed in to Cloudflare: `npm install`, then `npm run deploy`.

## Working on it

```
npm install
npm run dev                     # http://localhost:8787
npm test                        # the server's rules, privacy and alerts
python3 test/play.py            # two simulated phones play a few rounds (needs Playwright and Chrome)
python3 test/ideas.py           # the new ideas, switched off and on
python3 test/camps.py           # joining from a camp you already have, and the 12 x 12 board
```

`src/` is the server. `public/` is the game: `app.js` (campsite and sky), `room.js` and `things.js` (cabin), `land.js` (home trail), `play.js` (drawing), `ideas.js` (new ideas behind a switch), `net.js` (friends, invites, alerts).
