# Architecture

One canvas (360x600 logical plus a 56px header) with HTML menus on top. Fixed 60Hz `step()`, `draw()` per frame.
All audio is Web Audio synthesis. All art is drawn in code.

`tools/build.py` concatenates the files in this order (one shared scope, no modules, so order matters):
head, css, body, `01-core` (settings, save, menus, main step), `02-ghosts-rules`, `03-talk-reversal-dare`,
`04-defeats-codes-sharing`, `05-draw`, `06-audio`, `07-progression-shop`, `08-art-characters`,
`09-bosses-extras`, `10-run-loop`, tail.
