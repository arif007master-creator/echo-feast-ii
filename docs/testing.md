# Testing

`python3 tests/run.py` serves a copy of `index.html` and runs every suite in headless Chromium. It takes about five minutes.

| Suite | Covers |
|---|---|
| test_4, test2h_4, test3_4, test4 | Core play, tutorial, saves, layouts, audio graph, 2.4 features |
| bugs | Past bugs |
| fairness_audio | Spawn fairness, cache limit, voice limit, clipping, text and button sizes |
| features31, features32 | Version features, friend-code schedule |
| migration | A 2.4 save upgrades and a backup is kept |

`tests/loudness.py` is a manual measurement (needs ffmpeg).

## Not covered
No real Android phone: frame rate, heat, battery, touch feel, vibration, share sheet, audio after backgrounding.
Nobody has judged the sound by ear or the fun by playing, as part of these runs.

## Known
`features31` "dare expires harmlessly" failed once on 2026-12-27 and passed on every rerun. Cause not found.
