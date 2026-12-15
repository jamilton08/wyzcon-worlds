# Teacher materials

Lecture slides, answer keys and handouts for chapters. They are teacher-only, so they never go in
`public/`: they are built from here and uploaded to R2 under `teachers/<chapter>/`, where the site
serves them only to a signed-in teacher. This folder is in the private repo so they're versioned.

```
materials/
  _shared/theme.css      the low-poly look: colors, square corners, hard shadows
  _shared/facets.js      WYZFacets(el, options): the faceted backdrop, drawn in the browser
  _shared/deck.css, deck.js   WYZDeck: the slide deck (keys, steps, notes), the plane helper and live Python boxes
  <chapter>/<name>.src.html   one source per file a teacher gets
  out/                   what the build makes (not committed)
```

```
npm run materials                              build every chapter
npm run materials -- upload first-landing-vectors   build and upload one chapter (npx wrangler login once first)
npm run materials -- local first-landing-vectors    build and put in wrangler's local bucket, for testing
```

In a source, `<!-- WYZ THEME -->` becomes the embedded fonts, theme and backdrop script,
`<!-- WYZ DECK -->` the slide deck, `<!-- WYZ VECTORS -->` the vector board, `<!-- WYZ PY -->` the
small Python, and `<!-- WYZ TOOL name -->` any toolbox piece (`<!-- WYZ TOOL wyz-balance -->` puts the
balance scale's rules in, so a slide's scale follows the world's rules exactly). A lecture is its slides plus a `WIDGETS` object, ending with
`WYZDeck.start({ widgets: WIDGETS })`; the header of `_shared/deck.js` lists the helpers. A
`data-widget="py"` around a `<textarea>` of code is a Python box that really runs. The build refuses anything loaded from the web, so
every file works offline and inside the site's locked-down viewer (scripts run; the site's storage
can't be reached). List each built file on its chapter as `resources` in `src/data/chapters/`.

When a chapter's numbers change, its answer key changes with it: every number in an answer key
comes from that chapter's HTML file. Slides use different numbers from the world on purpose, so
they teach the idea without handing out the world's answers. First Landing, Rover Trials and
Terms that move are the examples.
