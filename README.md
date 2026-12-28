# Echo Feast II

Arcade game for phones: your past moves come back as ghosts. One self-contained HTML file, no server, no trackers.

**Play:** open `index.html` in a browser. Current version: **3.2** (development branch `dev/3.2`, not yet approved as stable).

| Where | What |
|---|---|
| `index.html` | The playable game (built, do not edit by hand) |
| `src/` | The source you edit |
| `tools/build.py` | Joins `src/` into `index.html` |
| `tests/run.py` | Browser test suites |
| `releases/` | Every kept version, including 2.4 and the 3.1 sound board |
| `docs/` | Architecture, testing, decisions, assets, known issues, roadmap, release checklist |

```sh
python3 tools/build.py
pip install playwright && playwright install chromium
python3 tests/run.py
```

Saves live in the browser under `echofeast2`. Before switching copies of the game, export a backup in Settings and import it in the new one.
