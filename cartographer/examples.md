# Worked Map — sunrise-map

This is one full walk of the territory, done the way `rules.md` and
`reference/walk-order.md` require: a small catalog, then individual cards,
each citing source instead of copying it. This file is the demonstration —
a cold reader can enter here, or a cartographer re-run against the live repo
can regenerate a version of this from scratch by re-walking the same rules.

Territory: `sunrise-map/` — a Vite + React + Leaflet app that renders an
interactive polygon map of residential lots, with fuzzy search and a
per-lot detail sheet.

## Catalog

One line per noun. Full card only where one exists — the rest are named so
you know they exist, not explained here.

| Noun | Type | Status | One line | Card |
|---|---|---|---|---|
| `src/App.jsx` | Component | Live | The whole app: map, search, selection, CSV import, bottom sheet. | [`app-jsx`](#card-app-jsx) |
| `public/lots.geojson` | Data Source | Live | 93 lot polygons, fetched at boot, drawn on the map. | [`lots-geojson`](#card-lots-geojson) |
| `src/data/amenities.js` | Static Module | Live | 10 hardcoded amenity points + nearest-distance helper. | [`amenities-js`](#card-amenities-js) |
| `src/App.css` | Leftover/Ghost | Leftover | Default Vite template CSS. Never imported. | [`app-css`](#card-app-css) |
| PWA icon set (named in `vite.config.js`) | Leftover/Ghost | Ghost | Manifest + `includeAssets` name 5 icon files; none exist in `public/`. | [`pwa-icons`](#card-pwa-icons) |
| `index.html` favicon link (`/vite.svg`) | Leftover/Ghost | Ghost | Points at a `public/vite.svg` that doesn't exist. A sibling ghost to `pwa-icons`, different mechanism (plain `<link>`, not the PWA manifest). Not a full card — see `reference/naming-collisions.md` under "Icon." |
| `public/superstition_sunrise_lots.csv` | Data Source | Leftover | Shipped in `public/`, not fetched at boot, only reachable via the "Import CSV" button — whose expected columns don't match this file. See `reference/naming-collisions.md` under "Lot." |
| `public/favicon.svg`, `public/icons.svg` | Leftover/Ghost | Leftover | Real files in `public/`. Referenced from nowhere in the codebase. |
| `src/assets/{hero.png,react.svg,vite.svg}` | Leftover/Ghost | Leftover | Default Vite template assets. Not imported by any component. |
| `vite.config.js` | Build Config | Live | Vite + `VitePWA` plugin config. Real and wired, but names the ghost icon set above. | *(see `pwa-icons` for the ghost it names)* |

Five nouns below have full cards. That's deliberately fewer than the
catalog lists — the catalog exists so you *don't* need a card for
everything, only for what you're actually touching.

---

## Card: `app-jsx`

**Type:** Component · **Status:** Live
**Location:** `src/App.jsx` (whole file, 423 lines)

**What it is:** The entire application. One component, no router, no state
library — `useState`/`useMemo`/`useCallback` hold search text, the fetched
lot collection, the selected lot, and a bottom-sheet open flag. Renders a
`react-leaflet` `MapContainer` with the lot polygons as a `GeoJSON` layer,
amenity `Marker`s, a search bar backed by `fuse.js`, and a slide-up detail
sheet for the selected lot.

**Why shaped this way:** Small enough that one file carries the whole
interaction loop without a router or global store — search, select, and
detail are all local state transitions off one fetched collection.

**Hits:**
- `public/lots.geojson` — `App.jsx:54` fetches it directly by path at boot;
  the Fuse index (`App.jsx:69-79`) and every render path that reads
  `feature.properties.*` depend on its schema.
- `src/data/amenities.js` — imported at `App.jsx:5`; the amenity markers
  (`App.jsx:263-269`) and the `nearestAmenities` panel
  (`App.jsx:137-143, 396-405`) both read it directly.
- `src/index.css` — imported at `App.jsx:6`; every class name used in the
  JSX (`.search-bar`, `.bottom-sheet`, `.legend`, etc.) has to exist there
  or the UI silently loses styling.

**Does not hit:**
- `src/App.css` — not imported anywhere in this file. Editing it changes
  nothing here (see `app-css` card).
- `public/superstition_sunrise_lots.csv` — not fetched automatically. It
  only enters this component's state if a user manually picks it through
  the "Import CSV" button (`App.jsx:317-338`), and even then the column
  mismatch means it mostly produces empty fields (see
  `reference/naming-collisions.md`).

---

## Card: `lots-geojson`

**Type:** Data Source · **Status:** Live
**Location:** `public/lots.geojson` (93 Features)

**What it is:** A `FeatureCollection` of 93 lot polygons. Each Feature
carries `properties.lotNumber`, `properties.street`, `properties.section`,
`properties.address`, and a `Polygon` geometry.

**Why shaped this way:** Static, pre-built geometry served as a plain
static asset — no backend, no database, fetched once at page load
(`App.jsx:53-67`) and held in component state for the session.

**Hits:**
- `src/App.jsx:73-74` — the Fuse search index is keyed on
  `properties.lotNumber` and `properties.street` directly; renaming either
  property here breaks search silently (Fuse just returns nothing).
- `src/App.jsx:92, 302, 389` — `properties.street` is read three more
  times: building the search-box text on selection, rendering a search
  result row, and rendering the bottom-sheet detail row.
- `src/App.jsx:150` — `properties.address` feeds the "Get Directions" URL.

**Does not hit:**
- `src/data/amenities.js` — a completely separate hardcoded dataset with
  its own `lat`/`lng`/`name` shape. Nothing here flows into it.
- `public/superstition_sunrise_lots.csv` — a different file with a
  different, narrower schema (`lot_number`, `street` only). Editing this
  GeoJSON does not update that CSV, and nothing keeps them in sync.

---

## Card: `amenities-js`

**Type:** Static Module · **Status:** Live
**Location:** `src/data/amenities.js` (32 lines)

**What it is:** A hardcoded array of 10 amenity points (clubhouse, pool,
pickleball, etc., each with `id`/`name`/`type`/`lat`/`lng`), plus
`haversineDistance` and `getNearestAmenities`, a great-circle distance
helper used to rank amenities near a selected lot.

**Why shaped this way:** The amenity set is small and fixed for this one
community, so it's committed as data rather than fetched — no API, no
CMS, just a module.

**Hits:**
- `src/App.jsx:5, 263-269` — imported for the `Marker` loop that draws all
  10 amenities on the map on every render.
- `src/App.jsx:137-143` — `getNearestAmenities` is called inside a
  `useMemo` keyed on `selectedLot`, feeding the "Nearest Amenities" list in
  the bottom sheet (`App.jsx:396-405`).

**Does not hit:**
- `public/lots.geojson` — amenity coordinates are independent, hand-set
  values, not derived from or synced with lot geometry.

---

## Card: `app-css`

**Type:** Leftover/Ghost · **Status:** Leftover
**Location:** `src/App.css` (184 lines)

**What it is:** The default Vite React-template stylesheet —
`.counter` (`App.css:1`), `.hero` (`App.css:20-28`), `.ticks`
(`App.css:164`) — left over from `npm create vite`.

**Why shaped this way:** Never removed after the template was replaced by
the real app. Both `src/App.jsx:6` and `src/main.jsx:3` import
`./index.css`, not `./App.css` — nothing in the source tree imports this
file at all.

**Hits:**
- Nothing. No file references it.

**Does not hit:**
- The rendered app, at all. A reader's instinct on seeing "App.css" next
  to "App.jsx" is to assume it's App.jsx's stylesheet — it isn't. Deleting
  it changes zero pixels.

---

## Card: `pwa-icons`

**Type:** Leftover/Ghost · **Status:** Ghost
**Location:** named in `vite.config.js:10, 21-32`

**What it is:** The `VitePWA` plugin config lists two icon files in its
`manifest.icons` array (`pwa-192x192.png`, `pwa-512x512.png`,
`vite.config.js:21-32`) and three more in `includeAssets`
(`favicon.ico`, `apple-touch-icon.png`, `mask-icon.svg`,
`vite.config.js:10`). None of the five exist anywhere under `public/`.

**Why shaped this way:** `vite.config.js` itself is real, live, and wired
into the build — the PWA plugin runs and generates a manifest. It's the
*targets* the manifest names that were never added, most likely stubbed in
when PWA support was scaffolded and never followed up with actual icon
assets.

**Hits:**
- The generated `manifest.webmanifest` — it will ship with icon URLs that
  404 in production, which is what a browser's "Add to Home Screen" /
  install prompt reads to build its icon.

**Does not hit:**
- The map itself. This is a manifest/build-time concern, not a runtime
  one — the app renders and functions identically whether these five files
  exist or not. Do not confuse this with `index.html`'s separate
  `/vite.svg` favicon reference (also broken, but a different mechanism —
  see `reference/naming-collisions.md`).

---

## One change, and what it hits

**Change:** Rename the `street` property to `streetName` across the lot
data schema (e.g. to disambiguate it from the CSV's own `street` column).

**Hits:**
- `public/lots.geojson` — all 93 features' `properties.street` key.
- `src/App.jsx:74` — the Fuse search key `'properties.street'`.
- `src/App.jsx:92` — search-box text built from `feature.properties.street`
  on selection.
- `src/App.jsx:302` — search result row display.
- `src/App.jsx:389` — bottom-sheet detail row display.
- `src/App.jsx:201-203` — `handleImportCsv`'s constructed feature shape
  (`street: street || 'Unknown'`, and `section`/`address`, which both
  derive from the same local `street` variable).
- `reference/naming-collisions.md` (this cartographer) — the "Lot" entry
  documents `properties.street` by name; it goes stale the moment this
  rename ships and needs a matching edit.

**Does not hit:**
- `src/data/amenities.js` — amenities have no `street` field at all; the
  reader reaching for this file because it's "the other data file" is
  reaching for the wrong noun.
- `public/superstition_sunrise_lots.csv` — its `street` column is already
  disconnected from the live schema (the importer looks for `street_name`,
  not `street` — see `lots-import` in `reference/naming-collisions.md`).
  This rename doesn't make that mismatch better or worse.
- `src/App.css`, `src/assets/*`, `pwa-icons` — none of these read
  lot properties at all.
