# Tend, campsite version

A campsite for you and each friend: take turns drawing for each other to guess, and keep a shared fire lit. This branch replaces the garden version, which is still on `master`. The product brief in Notion is the source of truth.

## How it's built
- Cloudflare Worker named `tend` (`src/`), with one small SQLite-backed Durable Object per friendship (`Camp`) and one shared desk (`Hub`) for alert keys, moving to a new phone, and rate limits.
- Plain HTML and scripts in `public/`, no build step and no framework. The scripts share one global scope and load in the order listed in `index.html`: room, things, play, ideas, land, app, net, start.
- `ideas.js` holds ideas being tried. They only show when "Try new ideas" is on in Settings (`S.lab`); with it off the game must play exactly as before.
- `npm run dev`, `npm test`, `python3 test/play.py`, `python3 test/ideas.py`, `python3 test/pets.py`, `python3 test/camps.py`, `npm run deploy`.

## Rules to keep
- Never guilt-inducing: no streaks, no punishment for being away, no reminders.
- Real contact always earns more than tapping.
- No image sharing. Drawings are 16 by 16 pixels (12 by 12 with "Try new ideas" on) and made in the app.
- Memories, sky, cabin and how often someone likes to talk never leave their phone. If that has to change, ask James first.
- The word being drawn is never sent to the guesser until the round is over.
- Old saves must keep loading (`upgrade()` in `public/app.js`).
- iPhone first: test text entry, double taps and the Home Screen version.
