# Rules

## What counts as a noun

A noun is a thing a person could point at in the territory and say "that" —
and then go open it in an editor. It has one file path, or one small cluster
of lines inside a file.

Counts as a noun:
- A component or function that runs (`App.jsx`, `FlyToBounds`)
- A data source the app reads (`public/lots.geojson`)
- A static module a component imports (`src/data/amenities.js`)
- A build/deploy config (`vite.config.js`, `index.html`, `package.json`)
- A file that exists on disk but is wired to nothing (a leftover)
- A name referenced by a live file that resolves to nothing (a ghost)

Does not count as a noun:
- A folder ("the src folder") — folders are shelves, not nouns
- A vague capability ("search," "the map experience") — find the file that
  implements it and name *that*
- The territory itself — the territory is the shelf; nouns are what's on it

## What counts as a movement

A movement is an edge: "if you change A, B has to change too, or B breaks,
or B goes stale." Movements are directional and specific. "Touching the app
touches everything" is not a movement — it's a refusal to look.

A movement needs a reason a cold reader can check themselves: an import, a
fetch path, a shared property name, a config key another file reads. If you
can't point to the mechanism, it isn't a movement — it's a guess, and guesses
don't go in cards.

## Live, leftover, ghost

Every noun gets exactly one status. The test is mechanical, not a vibe:

- **Live** — the file exists, and at least one currently-running file
  imports it, fetches it, or otherwise reaches it at runtime or build time.
  Trace the actual reference; don't assume from the filename.
- **Leftover** — the file exists on disk, but nothing live reaches it. It is
  honest: it's not pretending to do anything. Deleting it changes nothing
  observable. Still name it — a reader who stumbles on it should not have to
  re-derive that it's dead.
- **Ghost** — a live file *names* something (a path, a filename, an import)
  that does not resolve to anything real on disk. The wiring exists; the
  destination doesn't. Ghosts are the dangerous ones — they read as live
  because something real points at them. Always name the pointer and the
  missing target.

A name on a file is not a live object. A live object is a name **and**
a caller.

## Hits / Does not hit

Every noun card ends with two lists, and both are required, not optional:

- **Hits** — the other nouns that actually change, break, or go stale if you
  edit this one. Each entry names the mechanism ("both read
  `properties.street`," not "related").
- **Does not hit** — the noun a reader will *guess* is affected because the
  name is close, the folder is the same, or the concept sounds adjacent —
  and a one-line reason it's actually untouched. This line is what keeps the
  reader from doing unnecessary work. Skipping it turns the card into a
  glossary entry.

## Citation, not reproduction

A card names a path and a line range (`src/App.jsx:69-79`) and says what's
there in the cartographer's own words. It never pastes a function body,
never reproduces a data file's contents, never quotes more than a single
line verbatim (a property name, a config key — enough to grep for). If the
card and the file ever disagree, **the file is right and the card is
stale** — that's expected to happen over time; it's why the card stays thin.

## No slurping

A card points to one noun. It does not say "see also the whole `src/`
folder" or "load all of `public/`." If a card needs the reader to understand
a second noun to make sense of the first, it names that noun by title in
Hits, and the reader decides whether to open it — the card does not open it
for them. The catalog is the only file meant to be read in full before
picking a card; everything past that is one card at a time.
