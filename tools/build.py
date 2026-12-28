#!/usr/bin/env python3
"""Join src/ into the single playable file index.html. No dependencies.
Usage: python3 tools/build.py          (write index.html)
       python3 tools/build.py --check  (fail if index.html is out of date)"""
import pathlib, sys
ROOT = pathlib.Path(__file__).resolve().parent.parent
PARTS = [
    'src/head.html',
    'src/css/reset.css',
    'src/css/fonts.css',
    'src/css/main.css',
    'src/body.html',
    'src/js/01-core.js',
    'src/js/02-ghosts-rules.js',
    'src/js/03-talk-reversal-dare.js',
    'src/js/04-defeats-codes-sharing.js',
    'src/js/05-draw.js',
    'src/js/06-audio.js',
    'src/js/07-progression-shop.js',
    'src/js/08-art-characters.js',
    'src/js/09-bosses-extras.js',
    'src/js/10-run-loop.js',
    'src/tail.html',
]
out = b''.join((ROOT / p).read_bytes() for p in PARTS)
target = ROOT / 'index.html'
if '--check' in sys.argv:
    sys.exit(0 if target.read_bytes() == out else 'index.html does not match src/. Run tools/build.py')
target.write_bytes(out)
print('built', target.name, len(out), 'bytes')
