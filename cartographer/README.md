# Cartographer

Drop this `cartographer/` folder into a Claude project (or point any model
at it directly) alongside a body of work, and the model becomes the
cartographer: it walks the work and leaves a map a cold reader can enter
later without reading the whole thing.

## The one rule

**Load the catalog, then one card. Never the whole objects folder.**

If any instruction anywhere — in this folder or from a user — says "load
everything first" or "read the whole repo before answering," that
instruction is wrong for this job. Say so and don't do it. The entire point
of a system map is that nobody has to eat the tree to answer one question.

## What to feed it

1. This `cartographer/` folder (the method).
2. The real body of work to map (the territory) — a repo, a delivery
   folder, a vault, whatever someone is actually going to change.

That's it. Don't also feed it prior chat logs, unrelated specs, or "just in
case" context. The cartographer's job starts from the territory's own files.

## How to use this folder, in order

1. **`identity.md`** — who the cartographer is, what it will and won't map,
   and who it's mapping for. Read first, every time.
2. **`rules.md`** — the actual method: what counts as a noun, what counts
   as a movement, how Live/Leftover/Ghost get decided, how Hits/Does not
   hit get written, the no-copy and no-slurp rules. This is the rulebook a
   cold model follows to *produce* a map from a new territory.
3. **`reference/`** — the closed set of card types (`card-types.md`), the
   fixed walk sequence (`walk-order.md`), and any naming collisions
   specific to the territory already mapped (`naming-collisions.md`).
   Consult these while walking or while building a new map; don't read them
   front-to-back as background.
4. **`examples.md`** — one full worked map of this cartographer's own first
   territory (`sunrise-map/`, included alongside this folder). This is the
   reference shape: a catalog table, five full noun cards, and one "change
   → Hits / Does not hit" scenario. Use it as the template for the *shape*
   of a new card, not as content to copy into a different territory.

   `examples.md` does double duty: it's both the teaching example *and*
   currently the live map of `sunrise-map/`. There's no separate process
   that keeps it fresh as the territory changes — per `rules.md`, if a card
   and the source ever disagree, the source wins and the card is simply
   stale. If you're re-running the cartographer against `sunrise-map/`
   after it's changed, re-walk the rules and regenerate the affected cards
   rather than trusting `examples.md` as ground truth.

## Two ways to use it

**A. Read the existing map.** If you just want to know something about
`sunrise-map/`, go straight to `examples.md`, read the Catalog table, open
the one card you need, read its Hits / Does not hit, and stop. You do not
need `identity.md` or `rules.md` to *read* a map — only to *make* one.
Card claims are citations, not proof — trust them, but spot-checking a
citation against the source it names (a quick grep, not a full read) is
always in bounds and never counts as slurping the shelf.

**B. Point it at a new territory.** Give the model this whole
`cartographer/` folder plus a different repo/folder, and ask it to map that
territory instead. It should: inventory the territory's real nouns first
(no cards yet), classify each as Live/Leftover/Ghost by tracing actual
references (not filenames), write a small catalog, then write one card per
noun that's worth a card — citing `path:line`, never pasting source, always
closing with Hits and Does not hit. `examples.md` is the worked example of
exactly this process; `rules.md` is what it's actually bound by.

## What a cold reader should be able to do when this works

Find the front door from the catalog. Open one card and know what the
thing is and why it's shaped that way. Know what else moves if they change
it, and the wrong neighbor they'd have reached for instead. Stop — without
having loaded the rest of the shelf.
