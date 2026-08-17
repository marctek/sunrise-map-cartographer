# Card Types (closed set)

Every noun card in this territory is one of exactly five types. If a noun
doesn't fit one of these, it isn't a noun yet — narrow it until it does. Do
not invent a sixth type per-map; extend this file instead, deliberately, so
the set stays closed and every reader can rely on it.

| Type | What it marks | Example in this territory |
|---|---|---|
| **Component** | A unit of running UI or interaction logic. | `App.jsx`, `FlyToBounds` |
| **Data Source** | A file the app reads at runtime to get real content. | `public/lots.geojson` |
| **Static Module** | Code-adjacent data or a helper a component imports at build time. | `src/data/amenities.js` |
| **Build Config** | Config that shapes the build/deploy surface, not runtime behavior a user sees directly. | `vite.config.js`, `index.html`, `package.json` |
| **Leftover / Ghost** | A noun with a status problem, not a runtime job. Use this type only for nouns whose main fact *is* their status — a dead file or a broken reference — even if they'd otherwise resemble one of the four above. | `src/App.css` (leftover), the PWA icon set named in `vite.config.js` (ghost) |

A card's type is a tag, not a folder. All five types live in the same
catalog and use the same card shape (see `examples.md` for the shape). Type
answers "what kind of thing is this," status (Live/Leftover/Ghost, see
`rules.md`) answers "is it actually working."
