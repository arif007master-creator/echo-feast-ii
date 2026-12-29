# How to change the game

1. Start from the newest branch: `git pull`, then check `git log` and `CHANGELOG.md`.
2. Edit files in `src/` only. Run `python3 tools/build.py`.
3. Run `python3 tests/run.py`. Fix failures; if a test is wrong, say why in the commit.
4. Update `CHANGELOG.md`.
5. Commit on a `dev/x.y` branch. Merge to `main` and tag only after the owner has played it.

Rules: never rename the save key `echofeast2`; never edit files in `releases/`; no trackers or network requests;
do not change hit sizes without testing the gameplay effect; never commit secrets.
