#!/usr/bin/env python3
"""Run every browser suite against index.html.
Needs: pip install playwright && playwright install chromium
Usage: python3 tests/run.py [suite ...]"""
import functools, http.server, pathlib, re, shutil, subprocess, sys, threading
ROOT = pathlib.Path(__file__).resolve().parent.parent
TMP = ROOT / 'tests' / '.tmp'
SUITES = ['test_4', 'test2h_4', 'test3_4', 'test4', 'bugs', 'fairness_audio', 'features31', 'features32', 'fuzz', 'features33', 'migration']

shutil.rmtree(TMP, ignore_errors=True)
(TMP / 'v3').mkdir(parents=True)
shutil.copy(ROOT / 'index.html', TMP / '_t.html')
shutil.copy(ROOT / 'releases' / 'echo-feast-2.4.html', TMP / '_t24.html')
shutil.copy(ROOT / 'releases' / 'echo-feast-original.html', TMP / 'original.html')
for f in (ROOT / 'tests' / 'suites').glob('*.py'):
    shutil.copy(f, TMP / f.name)

class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
http.server.ThreadingHTTPServer.allow_reuse_address = True
srv = http.server.ThreadingHTTPServer(('localhost', 8765), functools.partial(Quiet, directory=str(TMP)))
threading.Thread(target=srv.serve_forever, daemon=True).start()

bad = []
for name in sys.argv[1:] or SUITES:
    if not (TMP / f'{name}.py').exists():
        continue
    args = ['_t.html'] if name in ('bugs', 'migration') else []
    try:
        r = subprocess.run([sys.executable, f'{name}.py', *args], cwd=TMP, capture_output=True, text=True, timeout=600)
        out, code = r.stdout + r.stderr, r.returncode
    except subprocess.TimeoutExpired:
        out, code = 'TIMEOUT', 1
    fails = [l for l in out.splitlines() if re.match(r'\s*FAIL', l) or 'Error:' in l]
    counts = re.findall(r'(\d+) / (\d+)', out)
    done = re.findall(r'(\d+) passed, (\d+) failed', out)
    ok = code == 0 and not fails
    if name == 'migration':
        ok = ok and 'untouched backup kept: True | errors: []' in out
        summary = 'old save kept' if ok else out[-600:]
    elif done:
        ok = ok and done[-1][1] == '0'; summary = f'{done[-1][0]} passed, {done[-1][1]} failed'
    elif counts:
        ok = ok and counts[-1][0] == counts[-1][1]; summary = ' / '.join(counts[-1])
    else:
        ok, summary = False, out[-600:]
    print(f"{'ok  ' if ok else 'FAIL'} {name}: {summary}")
    for l in fails[:8]:
        print('     ', l[:200])
    if not ok:
        bad.append(name)
srv.shutdown()
print('all suites passed' if not bad else 'failed: ' + ', '.join(bad))
sys.exit(1 if bad else 0)
