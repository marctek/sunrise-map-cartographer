# Naming Collisions

Same word, different things. Written down once here so no card has to
re-disambiguate it, and so a reader who sees the word "icon" or "lot" in two
places doesn't assume they're the same noun.

## "Icon" — three unrelated things

1. **Leaflet's default marker icon** — hardcoded CDN image URLs set in
   `src/App.jsx:8-13` (`iconRetinaUrl`, `iconUrl`, `shadowUrl`, all pointing
   at `cdnjs.cloudflare.com`). This is what actually renders as a pin on the
   map. Live.
2. **The PWA manifest's icon set** — filenames listed in
   `vite.config.js:21-32` (`pwa-192x192.png`, `pwa-512x512.png`) and
   `vite.config.js:10` (`includeAssets`: `favicon.ico`,
   `apple-touch-icon.png`, `mask-icon.svg`). None of these files exist
   anywhere in `public/`. Ghost.
3. **`public/icons.svg`** — a real file on disk, a sprite sheet of unrelated
   social-media icons (Bluesky, etc.). Not a marker icon, not a PWA icon,
   not referenced by any of the app's own code. Leftover.

If someone says "fix the icon," ask which of the three — the answer changes
which file you open and whether the fix is "swap a URL," "add missing PNGs,"
or "delete a file nothing uses."

## "Lot" — two different objects, same word

1. **A GeoJSON Feature** in `public/lots.geojson` — the live shape drawn on
   the map, with `properties.lotNumber`, `properties.street`,
   `properties.section`, `properties.address`, and a `Polygon` geometry.
   This is what `App.jsx` fetches, searches, and renders.
2. **A CSV row** in `public/superstition_sunrise_lots.csv` — two columns,
   `lot_number` and `street`. Only reachable through the manual "Import CSV"
   button (`src/App.jsx:154-215`), whose column-name expectations don't
   match this file: it looks up `street_name` (`src/App.jsx:163`), not
   `street`, so on the shipped file `idxStreet` resolves to `-1` and every
   imported street falls back to `'Unknown'`; it also looks up
   `bbox_x`/`bbox_y`/`bbox_w`/`bbox_h` (`src/App.jsx:164-167`), which this
   file has none of, so every imported lot gets `geometry: null` (see the
   `lots-import` card in `examples.md`). Leftover, with a latent mismatch if
   it's ever actually imported through that button.

"The lot data" is ambiguous in this repo. "The lot data the map draws from"
means #1. "The lot data shipped alongside it but not wired to boot" means #2.
