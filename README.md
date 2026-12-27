# Speak Bollese

Interactive lessons and conversations for Bollese, the language of the Bolle in the Roblox game
Deep Void Megastructure Showcase. Plain HTML, CSS and JavaScript with no build step.

## Adding words
1. Add a row to `js/lexicon.js`: `[id, spelling, English, optional note]`. Never change an id once it is live, because saved progress uses it.
2. Add the id to a lesson in `js/course.js`, or make a new lesson.
3. Update the word count in `tests/engine.test.mjs` and run `npm test`.

Quiz sentences live in `js/lexicon.js`, conversations in `js/talks.js`. Every new word needs a quiz sentence in its group: the tests check. The lexicon page stays locked until every lesson is done.

## Running it
`python -m http.server 8123`, then open http://localhost:8123.

`tools/make_textures.py` generates the art in `assets/` (needs numpy and Pillow).
On release, bump every `v=` number in `index.html`.
Design rules are in `DESIGN.md`. Fonts are Bebas Neue and Barlow (SIL Open Font License) from Google Fonts.
