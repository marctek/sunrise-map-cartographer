# Sunrise Map Cartographer

A Clief Notes weekly contest entry — the sixth ICM form, the **system
map**. A cartographer that walks a real folder someone will change and
leaves behind a catalog + noun cards a cold reader can wander, without
reading the whole thing.

## What's in this repo

- **[`cartographer/`](cartographer/)** — the deliverable. Five files:
  `identity.md`, `rules.md`, `examples.md`, `reference/`, `README.md`. This
  is what you drop into a Claude project.
- **[`sunrise-map/`](sunrise-map/)** — the territory. A small, real Vite +
  React + Leaflet app (an interactive lot map for a residential
  community) that I actually built and own. Untouched by the mapping
  process — the cartographer cites it, it doesn't rewrite it.

## What body of work this maps, and who it's for

`sunrise-map/` is a working app with real, in-force code: a single-page
component driving a Leaflet map, a fetched GeoJSON data source, a static
amenities dataset, a PWA build config, and — like most real repos — a few
leftovers and a couple of genuine ghosts (a PWA icon set named in config
that was never actually added to `public/`, a favicon link pointing at a
file that doesn't exist). The later reader this cartographer is built for
is **primarily a cold AI model** — a fresh session with no memory of this
repo, dropped into a project and pointed at `sunrise-map/` — though the
same map works for a new human developer inheriting the code. Same map,
same job.

## Skill used

Scaffolded with the `icm-architect` skill
(https://github.com/RinDig/icm-architect), directed explicitly at the
sixth form: the repeating unit given was "a folder someone will change,"
not an organization. The installed skill's local form reference only
covers five forms (Pipeline / Umbrella / Record library / Knowledge bundle
/ Context map) — the closest structural analog is Context map's
node-card-and-edges mechanic, adapted here from organization nouns (team,
job, process) to code-territory nouns (component, data source, config,
ghost), per the contest's own distinction between a system map and a
context map.

## Try it

Open `cartographer/README.md` first — it's the front door and states the
one rule: load the catalog, then one card, never the whole objects folder.
