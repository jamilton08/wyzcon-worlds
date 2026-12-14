# Teacher materials

Lecture slides, answer keys and handouts for chapters. They are teacher-only, so they never go in
`public/`: they are built from here and uploaded to R2 under `teachers/<chapter>/`, where the site
serves them only to a signed-in teacher. This folder is in the private repo so they're versioned.

```
materials/
  _shared/theme.css      the low-poly look: colors, square corners, hard shadows
  _shared/facets.js      WYZFacets(el, options): the faceted backdrop, drawn in the browser
  <chapter>/<name>.src.html   one source per file a teacher gets
  out/                   what the build makes (not committed)
```

```
npm run materials                              build every chapter
npm run materials -- upload first-landing-vectors   build and upload one chapter (npx wrangler login once first)
npm run materials -- local first-landing-vectors    build and put in wrangler's local bucket, for testing
```

In a source, `<!-- WYZ THEME -->` becomes the embedded fonts, theme and backdrop script, and
`<!-- WYZ VECTORS -->` becomes the vector board. The build refuses anything loaded from the web, so
every file works offline and inside the site's locked-down viewer (scripts run; the site's storage
can't be reached). List each built file on its chapter as `resources` in `src/data/chapters/`.

When a chapter's numbers change, its answer key changes with it: every number in
`first-landing-vectors/answer-key.src.html` comes from that chapter's HTML file.
