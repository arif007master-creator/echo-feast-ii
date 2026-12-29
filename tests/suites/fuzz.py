"""Bug hunt: seeded autoplay runs in every mode and mutator, plus random menu tapping. Fails on any page error or broken number."""
from playwright.sync_api import sync_playwright
URL='http://localhost:8765/_t.html';R=[]
def ok(n,c,info=''):
    R.append(bool(c));print(('PASS ' if c else 'FAIL ')+n+(' '+str(info) if not c else ''))
INIT="""let a=12345;Math.random=()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t^=t+Math.imul(t^t>>>7,61|t);return((t^t>>>14)>>>0)/4294967296};
if(!sessionStorage.x){sessionStorage.x=1;localStorage.setItem('echofeast2',JSON.stringify({v:4,tut:1,toured:1,total:900}))}"""
# one run, stepped directly. god>0 keeps the player safe for that many frames so bosses and feasts are reached
RUN="""([mode,mod,god,frames])=>{S.mode=mode;state='x';start({key:'fz'+mode+mod,mode,mod,score:1});const bad=[];let bosses=0,maxG=0;
 for(let f=0;f<frames;f++){if(state!=='play')break;const p=G.p,t=G.boss&&G.feast?G.boss:G.feast&&G.ghosts.length?gpos(G.ghosts[0]):Math.random()<.2&&G.pow?G.pow:G.seed;
  const dx=t.x-p.x,dy=t.y-p.y,d=Math.hypot(dx,dy)||1,v=Math.min(d,4.2);
  p.x=Math.max(10,Math.min(W-10,p.x+dx/d*v+(Math.random()-.5)*5));p.y=Math.max(10,Math.min(H-10,p.y+dy/d*v+(Math.random()-.5)*5));
  if(f<god)G.safe=Math.max(G.safe,2);step();tick();if(f%7===0)draw();
  if(!isFinite(p.x+p.y+G.score+G.seed.x+G.seed.y)||(G.boss&&!isFinite(G.boss.x+G.boss.y)))bad.push('number@'+f);
  for(const q of G.ghosts){const u=gpos(q);if(!isFinite(u.x+u.y))bad.push('ghost@'+f)}
  maxG=Math.max(maxG,G.ghosts.length);if(G.boss)bosses=Math.max(bosses,G.bossN);if(bad.length)break}
 const r={state,score:G.score,seeds:G.seeds,ate:G.ate,bosses,beaten:G.bosses,maxG,max:MODES[mode].max,bad:bad.slice(0,3)};
 if(state==='play')over();r.end=state;return r}"""
with sync_playwright() as p:
    b=p.chromium.launch()
    c=b.new_context(viewport={'width':360,'height':740},device_scale_factor=2,has_touch=True,is_mobile=True);pg=c.new_page();errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)));pg.add_init_script(INIT);pg.goto(URL);pg.wait_for_timeout(700);E=pg.evaluate
    best=0
    for mode in ['chill','classic','daily']:
        for mod in ['','over','haunt','bare','blink']:
            god=5000 if mod in('','blink') else 600
            r=E(RUN,[mode,mod,god,6000]);best=max(best,r['bosses'])
            ok(f'{mode} {mod or "plain"} run finishes cleanly',not r['bad'] and not errs and r['maxG']<=r['max'] and r['end'] in('dying','over'),(r,errs[:2]))
            pg.wait_for_timeout(1300);ok(f'{mode} {mod or "plain"} reaches the results screen',E("state==='over'&&!ui.hidden&&!!box.querySelector('button')"),E("state"))
    ok('autoplay reached a boss fight',best>=1,best)
    # random taps across every menu, never the destructive ones
    E("state='x';menu()");seen=set()
    for i in range(350):
        acts=E("[...document.querySelectorAll('#ui button:not([disabled])')].map(b=>b.dataset.a).filter(a=>a&&!/^(reset|import|savecard|sharecard|share|tut)/.test(a))")
        if not acts: E("if(state==='play')pause();else{state='x';menu()}");continue
        a=acts[E(f"Math.floor(Math.random()*{len(acts)})")];seen.add(a.split(':')[0])
        E(f"shownAt=-999;const t=document.querySelector('#ui button[data-a=\"{a}\"]');t&&t.click()")
        if i%25==24:pg.go_back() if E("!!(history.state&&history.state.ef)") else None;pg.wait_for_timeout(60)
        if E("state==='play'"):E("for(let k=0;k<200&&state==='play';k++){step();tick()}pause()")
        if E("state==='dying'"):pg.wait_for_timeout(1200)
    ok('menu tapping visits many screens without errors',not errs and len(seen)>=12,(sorted(seen),errs[:3]))
    ok('saved progress is still readable',E("(()=>{const d=JSON.parse(localStorage.getItem('echofeast2'));return d.v===4&&isFinite(clean(d).total)})()"))
    for w,h in [(320,480),(740,360),(360,740)]:
        pg.set_viewport_size({'width':w,'height':h});pg.wait_for_timeout(200);E("state='x';menu()");pg.wait_for_timeout(200)
        ok(f'menu has no sideways scroll at {w}x{h}',E("document.documentElement.scrollWidth<=innerWidth&&ui.scrollWidth<=ui.clientWidth+1"))
    ok('no page errors',not errs,errs[:4]);b.close()
print(sum(R),'/',len(R))
