# Kitchen Table Hold'em (early demo)

Cartoon single-player Texas Hold'em for mobile browsers: you and five others at a table, starting with Rae, Ashley, Gretchen and Tara.
Plain HTML, CSS and JavaScript. No backend, no build step, no npm install.

## Run it

From this folder:

```sh
python3 -m http.server 8080 --bind 0.0.0.0     # or: npm run dev
```

Then open <http://localhost:8080>. (`npx serve -l 8080` works too.)
Opening `index.html` straight from disk will not work, because browsers block JavaScript modules on `file://`.

## Test on a phone

1. Put the phone and the computer on the same Wi-Fi.
2. Start the server with the command above (`--bind 0.0.0.0` makes it reachable).
3. Find the computer's local IP: `ipconfig getifaddr en0` (macOS), `hostname -I` (Linux), `ipconfig` (Windows).
4. On the phone, open `http://THAT-IP:8080`. Allow the firewall prompt on the computer if one appears.

If there is no sound on an iPhone, check the ring/silent switch: it mutes web audio.

## Unit tests

Needs Node 20 or newer:

```sh
npm test        # same as: node --test
```

Covers the hand evaluator, betting rules (side pots, short all-ins, heads-up blinds, rotating antes), dialogue, drinks, levels, 200 random games
for chip conservation, and checks that the four friends really do play differently.

## Deploy

There is nothing to build. Upload this folder to any static host. Only `index.html`, `style.css` and `src/`
are needed at runtime. Three.js 0.170.0 loads from `cdn.jsdelivr.net` (set in the import map in `index.html`).

In this repository it is served at `/holdem/`. To embed it in a page:

```html
<iframe src="/holdem/" title="Kitchen Table Hold'em"
        style="width:100%; max-width:520px; height:90vh; height:90dvh; border:0"></iframe>
```

Give the frame most of the screen height; below about 600px the table gets small.
Pages sent with `Cross-Origin-Embedder-Policy: require-corp` can only frame documents that send it too,
which is why the repository's `_headers` file has a `/holdem/*` rule.

## Layout

```
index.html, style.css
src/main.js       entry point, game loop, event animation
src/ui.js         nameplates, bubbles, action bar
src/audio.js      Web Audio sound effects
src/game/         deck, evaluator, betting rules, game state (no DOM)
src/ai/           character profiles, per-hand style, decisions, dialogue (no DOM)
src/scene/        Three.js table, kitchen, skyline, cards, chips, characters, Nigel, tweens
tests/
```

- Personalities, hair, skin and clothing colours: `src/ai/profiles.js`
- Hairstyles, tattoos, jewellery: `src/scene/characters.js`; faces: `src/scene/face.js`
- Everything the characters say: `src/ai/dialogue.js` (keep lines under 72 characters so they fit a phone)
- Table and floor: `src/scene/table.js`

## Characters and tables

Pick who you play (or stay "Me"), then pick a table. Your pick never sits across from you.
Six sit at every table: you and five opponents, two down each side and one at the far end.
You can also choose up to five opponents, at either table. Empty chairs are filled by the rules below.

- **Kitchen Table** (the apartment): Rae, Ashley, Gretchen and Tara, with a random guest at the far end.
  Play as one of them and another guest takes that chair. Win it and you're invited to move on.
- **Mrs. Murphy's:** an Irish pub, dealt on a pool table, against five drawn at random from everyone.
  Any new location outside the apartment should do the same.

The roster is Rae, Ashley, Gretchen, Tara, Tony, Seamus, Austin, Brandon, Timothée, Matt, Sian, Leslie, Megan, John,
Delaney, Kaela, Andy, Casey and Monica. Leslie, Ashley and Seamus are roommates, as are Tara, Rae and Gretchen. Matt and Sian are married, and Tara (who wears a marathon
medal) and Sian are sisters. The family: Aunt Megan and Uncle John are Gretchen's parents; Aunt Kaela and Uncle Andy
live in South Korea and are the parents of Delaney and her twin Teague (who is mentioned but never plays); Uncle Casey
is California sober, so a winner's drink is never poured for him. Megan and Kaela ask you questions between hands, and
when Megan wins a pot she sometimes pours you one too. Monica is Gretchen's best friend, and they have lines for each other like family. Their lines for each other are `KIN` and the family exchanges in
`src/ai/dialogue.js`. Brandon and
Timothée are cartoon parodies of public figures, with invented, non-political lines; the game says they
are not affiliated or endorsed. To rename or remove one, edit `src/ai/profiles.js` (and its lines in
`dialogue.js` and the note in `index.html`).

Levels and seating are in `src/levels.js`, the pub and pool table in `src/scene/pub.js`. Lines that
mention someone or something that isn't in the room are skipped.

## Drinks, set pieces and Nigel

- **Drinks:** winning a pot pours that player one (up to 6). Opponents play looser and pushier, misread their
  hands, slur and sway. Drink up yourself and the view starts to rock, your hand hint gets vague and the
  raise slider no longer starts at the minimum. Drinks reset on restart. The sway is off if your device
  asks for reduced motion. Rules are in `src/ai/drinks.js`.
- **Tara** asks for your star sign every few hands, angrier as the hand number climbs.
- **Gretchen** sometimes explains Omegaverse lore, kept family friendly.
- **Nigel**, a gray cat with white stripes, walks the kitchen counter. Tap him.
- The kitchen's three windows show a painted Chicago skyline (`src/scene/skyline.js`).

## Dealer and antes

The deal moves one seat clockwise every hand; the deck and the D button move with it, and cards are dealt from
that seat. The dealer pays one ante for the whole table, equal to the small blind, so the ante rotates too.
It is dead money in the pot, not a bet. A dealer who cannot cover the ante plus a big blind is let off.

## Tournament and leaderboard

Kitchen, Mrs. Murphy's, the lake boat, then the casino, against the clock. Busting ends the run. Blinds rise every
3 hands, and opponents are not picked. A reload resumes the run; anything put into an unfinished hand is forfeited.
The timer runs only while the game is on screen.

Chips carry over. Everyone starts the kitchen with 1,000. Win a table and every chip on it comes with you, so you sit
down at Mrs. Murphy's with 6,000. At each later table the five opponents bring half of what you bring each
(`RIVAL_SHARE` in `src/tournament.js`, a placeholder to tune), and the blinds and ante are multiplied by the same
factor as the chips on the table (rounded), so a table takes about as many hands as the kitchen: 6,000 against
3,000s with blinds ×4, then 21,000 against 10,500s (×12), then 73,500 against 36,750s (×43) at the casino. Chip piles are drawn
to the same scale, so they look the same size at every table. Your chip count is saved with the run and shown on the
resume button. Runs saved before this change carry on with 1,000 each, and a table saved with four opponents finishes with four.

**Today's chips** ranks what each name has won today: the amount each winning hand adds to your stack, at any
table. It resets at midnight Chicago time. The total is reported by the player's phone, so treat it as friendly
competition. Entries are in the table `chips`.

Tony always sits at Mrs. Murphy's (unless you pick five opponents without him) and elsewhere only if picked.

The leaderboard is `../worker/` (a Cloudflare Worker with a SQLite Durable Object, set up by `../wrangler.jsonc`).
Run it locally from the repository root with `npx wrangler dev`. It checks that a time is plausible, but the game
runs in the player's browser, so a determined person can cheat. To delete an entry: Cloudflare dashboard >
Durable Objects > Data Studio > table `times`.

## How to read the opponents

Spoilers. Each character picks a style every hand, weighted toward their personality.

- A thought bubble (💭) with a sway means they may have changed style. It does not say to what.
- Each has a bluff tell: Rae 💅 and a finger tap, Ashley 🙈 and a shiver, Gretchen 🎵 and a sway, Tara 🤷 and a shrug.
- Listen, too. Bluffs usually come with shiftier lines, but honest bets sometimes do as well.
- Tells are unreliable on purpose: about two in three bluffs leak, and honest hands occasionally do.

## Simplified or skipped

- **Tournament:** see below.
- **AI** judges its odds against one random hand, adjusted roughly for the number of opponents. It does not
  track your habits or put you on a range.
- **Dealer button** moves to the next player still in; there is no dead-button rule.
- **Blinds** and the ante rise every 5 hands.
- **Saving:** single tables are not saved; a tournament run is.
- **Dialogue** is a fixed script of lines picked by situation, without voice audio.
- **Art** is simple 3D shapes, canvas textures and emoji, so emoji look differs between phones.
  Chip stacks show rough size, not exact denominations.
- **No music**, only short synthesised effects.
- Cards are dealt face up to you automatically; tap them to hide or show them.
- Portrait is the design target. On a landscape phone the far players' nameplates partly cover their cards.
- Needs WebGL and import maps (iOS 16.4+, or a current Android Chrome).
