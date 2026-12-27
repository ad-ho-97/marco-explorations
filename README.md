# Marco explorations

Two ways for people to meet Ask Marco on a mobile ticket page. Both give the same answers, from the tickets on the page. They differ in how you start, and in what happens after you ask.

| | Always there | Command bar |
| --- | --- | --- |
| The idea | Going to Marco for help | Getting help while you browse |
| Where it starts | A card after the second ticket, then a slim rail above the menu | One text field above the menu, once the first Check availability has been seen |
| After you ask | A sheet over nearly the whole screen | The field grows into an answer card, and the page stays live beside it |
| Version | v1 | v1 |

## Run it

```
python3 serve.py
```

Then open http://127.0.0.1:4878. There is nothing to install or build.

| Page | What it shows |
| --- | --- |
| `/` | Both directions side by side |
| `/phone.html?v=row-rail` | Always there, on its own |
| `/phone.html?v=bar-cta` | Command bar, on its own |
| `/phone.html?v=bar-now` | Command bar, there from the start. For comparing timing only |
| `/states.html` | All 18 states of Always there, one below the other |
| `/tune.html` | Controls for Always there |
| `/tune-command-bar.html` | Controls for Command bar |

On a computer, add `&keys=1` to a phone page for a stand-in keyboard. Add `&fail=1` to see Always there with no connection.

The type is Halyard, which isn't included. See [fonts/README.md](fonts/README.md).

## Versions

See [CHANGELOG.md](CHANGELOG.md). Each direction has its own version and its own git tag, such as `always-there-v1`. To look at one later:

```
git checkout always-there-v1
```

## Where things are

| | Files |
| --- | --- |
| Always there | `js/rail.js`, `js/examples.js`, `js/sheet.js`, `js/glow.js`, `css/glow.css` |
| Command bar | `js/command.js` |
| Both | `js/entries.js` (which direction does what), `js/ask.js` (the answers), `js/phone.js` (puts it together), `js/settings.js` (every number you can tune), `css/entries.css` |
| The ticket page | `js/page.js`, `js/native.js`, `js/vatican.js`, `css/page.css` |

Tuned values are saved in your own browser until you use Copy settings. The light for Always there goes in `LOOK` in `js/glow.js`, and everything else in `DEFAULTS` in `js/settings.js`.

## Checks

They need Node 22 or later, and Playwright's headless Chromium on a Mac. Start the server first.

```
node tools/check-final.mjs
node tools/check-beside.mjs
node tools/check-glow.mjs
node tools/check-tune.mjs
node tools/check-tune-bar.mjs
```

This is a prototype. Answers are samples and prices aren't live.

The light uses [glimm](vendor/glimm-LICENSE), under the MIT licence.
