# Stage 0.5: each check states the CORRECT behaviour, so 2.4 is expected to fail them
import sys,json
from playwright.sync_api import sync_playwright
F=sys.argv[1];R=[]
def ok(n,c,i=''):
    R.append(bool(c));print('PASS' if c else 'FAIL',n,'' if c else i)
with sync_playwright() as p:
    b=p.chromium.launch();errs=[]
    ctx=b.new_context(viewport={'width':360,'height':740},has_touch=True,is_mobile=True,device_scale_factor=2)
    pg=ctx.new_page();pg.on('pageerror',lambda e:errs.append(str(e)))
    U='http://localhost:8765/'+F;pg.goto(U);E=pg.evaluate
    E("localStorage.clear();S.tut=1;S.toured=1;save();menu()")
    # schedule: same seed, different play
    run="""(a)=>{S.mode='daily';S.mod=0;start();state='pause';const out=[];for(let i=3;i<45;i++){G.p.x=a[0]+(i%a[2]);G.p.y=a[1];G.seeds=i;const s=nextDonut(G);out.push(s.k||'-')}return out.join()}"""
    ok('Rush special schedule same from any position',E(run,[180,300,1])==E(run,[40,60,7]))
    E("state='menu';menu();S.mode='classic';start()")
    k=E("""()=>{G.ghosts=[{path:[{x:180,y:300},{x:180,y:300}],t:0,age:999,k:'echo'}];G.p={x:180,y:300};G.last=null;step();return G.killer}""")
    ok('article before Echo',k=='an Echo',k);pg.wait_for_timeout(1200)
    t=pg.inner_text('.result');ok('no "0 to beat" on a first zero run','0 to beat' not in t,t[:80])
    E("menu();S.mod=1;start();G.score=1000;G.p={x:180,y:300};over()");pg.wait_for_timeout(900)
    name=E("modNow()[1]")
    seen=E("""()=>{const out=[],f=CanvasRenderingContext2D.prototype.fillText;CanvasRenderingContext2D.prototype.fillText=function(s,...a){out.push(String(s));return f.call(this,s,...a)};shareCard(G);CanvasRenderingContext2D.prototype.fillText=f;return out.join('|')}""")
    ok('score card names the mutator',name.upper() in seen.upper(),seen[:80])
    ok('card file ready the moment the card is made',E("(()=>{shareCard(G);return !!cardBlob&&cardBlob.size>1000})()"))
    # message bar stays out of the arena
    ys=E("""()=>{S.mod=0;menu();start();G.toast={t:'Day 9 streak',l:100};const out=[],f=x.fillText.bind(x);x.fillText=(s,a,b)=>{if(String(s).includes('streak'))out.push(b);f(s,a,b)};draw();x.fillText=f;return out}""")
    ok('message bar drawn above the arena',ys and max(ys)<0,ys)
    # Android back during a run
    E("menu()");pg.wait_for_timeout(350);pg.click('[data-a="play"]');pg.wait_for_timeout(300)
    try: pg.go_back(timeout=3000)
    except Exception as e: pass
    pg.wait_for_timeout(300)
    try: st=E("state")
    except Exception: st='left the page'
    ok('Back pauses the run',st=='pause',st)
    # killed in the background: is the whole run kept?
    pg.goto(U);E("localStorage.clear();S=fresh();S.tut=1;S.toured=1;save();S.mode='classic';menu();start();G.score=2222;G.seeds=12;G.ate=7;G.kills={echo:7};G.frames=900;pause()")
    pg.goto(U);s=json.loads(E("JSON.stringify(S)"))
    ok('recovered run keeps best score',s['scores']['classic'][:1]==[2222],s['scores']['classic'])
    ok('recovered run keeps ghost mastery',s['gm'].get('echo')==7,s['gm'])
    ok('recovered run keeps donuts',s['total']>=12,s['total'])
    pg.goto(U);ok('recovered run counted once',E("S.scores.classic.length")<=1 and E("S.gm.echo||0") in(0,7))
    ok('no script errors',not errs,errs)
    print(sum(R),'/',len(R));b.close()
