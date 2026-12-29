# Changelog

## 3.3 (development, 2026-12-29)

### Fixed
- Leaving a paused run (Home, Restart, Back or the daily button) now keeps a new best score. Before, only donuts and XP were kept.
- Collection: the character name no longer runs into its description.

### Added
- Warning beeps as a feast ends, and a last five seconds countdown in Rush.
- A "new best" message the moment you pass your record (not on mutator runs).
- Close-call chains rise in pitch and give a short vibration.
- The character squashes slightly on each bite. Drawing only; hit sizes are unchanged.
- A seeded autoplay stress test and tests for the changes above.

### Changed
- Settings are grouped: Sound, Controls, Screen, Help and progress.
- The Daily "Play it" button on the results screen is full width.

Not tested: a real Android phone; how the new sounds feel to a player.

## 3.2 (development, 2026-12-27)
### Fixed
- Friend codes now repeat donut and power-up positions in Chill and Classic (they used `Math.random()` before).
- Small canvas labels when the phone is held sideways (8.2px before, at least 10.9px in the tested view).
### Added
- Boss introduction card with portrait, quote and tip. It is drawn behind the action.
- Sound test screen for all character voices and main effects, and a separate voice volume.
- Feast counter shows how many ghosts are left.
- The hero's eyes follow a nearby ghost; a small surprise for standing still.
### Changed
- A ghost sitting where a donut appears now fades briefly instead of the donut moving elsewhere.

## 3.1
Talking characters, "Tables turned", collectable defeats, dare donut, share cards, friend codes, sound pass.
## 3.0.2
Character redesign fixes and performance work.
## 3.0 checkpoint
New hero and ghost cast.
## 2.4
Third boss, rare characters, mutators, medals.
