# march-madness-2026

Family March Madness pool. Live at https://natehansen10.github.io/march-madness-2026/

- `index.html` + `css/app.css` + `js/app.js`: the site (standings, bracket, games, rosters, court picker)
- `js/pool-engine.js`: scoring, owners, wildcards. Copied verbatim from the original site; don't change it casually
- `data/snapshot-2026.js`: final 2026 results, used only if ESPN is unreachable
- `court/court-engine.js`: the Marriott Center floor generator, lifted from `Court_Studio.html`
- `Court_Studio.html`: full court editor and 4K export (`?team=Duke` opens a team)
- `tools/verify-standings.js`: run `node tools/verify-standings.js` to prove standings still match the original
