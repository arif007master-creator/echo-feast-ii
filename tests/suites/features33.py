from playwright.sync_api import sync_playwright
URL='http://localhost:8765/_t.html';R=[]
def ok(n,c,info=''):
    R.append(bool(c));print(('PASS ' if c else 'FAIL ')+n+(' '+str(info) if not c else ''))
INIT="if(!sessionStorage.x){sessionStorage.x=1;localStorage.setItem('echofeast2',JSON.stringify({v:4,tut:1,toured:1,total:900,scores:{classic:[100],chill:[],daily:[]}}))}"
with sync_playwright() as p:
    b=p.chromium.launch()
    c=b.new_context(viewport={'width':360,'height':740},device_scale_factor=2,has_touch=True,is_mobile=True);pg=c.new_page();errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)));pg.add_init_script(INIT);pg.goto(URL);pg.wait_for_timeout(700);E=pg.evaluate
    # leaving a paused run keeps its score
    def quit_with(score,how):
        E(f"S.mod=0;S.mode='classic';state='x';G=null;start();G.score={score};G.safe=1e9;pause()")
        E({'home':"shownAt=-999;document.querySelector('[data-a=menu]').click()",'restart':"shownAt=-999;document.querySelector('[data-a=play]').click();G.safe=1e9",'back':"dispatchEvent(new PopStateEvent('popstate'))"}[how])
        pg.wait_for_timeout(100);return E("S.scores.classic.slice()")
    for how,score in [('home',500),('restart',700),('back',900)]:
        l=quit_with(score,how);ok(f'quit by {how} keeps the score',l[0]==score and l.count(score)==1,l)
    E("state='x';G=null");n=E("S.games");quit_with(0,'home');ok('quitting with nothing scored adds no entry or game',E("S.games")==n and 0 not in E("S.scores.classic"),E("[S.games,S.scores.classic]"))
    E("window.heard=[];const o=sfx;sfx=(n,k)=>{heard.push(n+':'+(k??''));o(n,k)};window.go=(m)=>{S.mode=m;S.mod=0;state='x';G=null;start();G.safe=1e9;G.seed={x:-99,y:-99}};0")
    r=E("(()=>{go('classic');G.feast=120;heard.length=0;for(let i=0;i<130;i++){G.safe=1e9;step()}return heard.filter(h=>h.startsWith('warn'))})()")
    ok('feast ending beeps three times, rising',r==['warn:0','warn:1','warn:2'],r)
    r=E("(()=>{go('daily');G.frames=3240;heard.length=0;while(state==='play'&&G.frames<3599){G.safe=1e9;step()}return heard.filter(h=>h.startsWith('warn')).length})()")
    ok('Rush counts down the last five seconds',r==5,r)
    r=E("(()=>{S.scores.classic=[200];go('classic');heard.length=0;G.score=150;step();const a=G.beat;G.score=260;G.safe=1e9;step();G.score=400;step();return[!!a,heard.filter(h=>h.startsWith('record')).length,G.toast&&G.toast.t]})()")
    ok('new best is announced once, only after passing it',r[0]==False and r[1]==1 and 'NEW BEST' in r[2],r)
    r=E("(()=>{S.scores.classic=[];go('classic');heard.length=0;G.score=999;step();return heard.filter(h=>h.startsWith('record')).length})()")
    ok('no new-best banner on a first ever run',r==0,r)
    ok('close-call chain passes its length to the sound',E("(()=>{go('classic');heard.length=0;closeCall(G,{x:1,y:1});closeCall(G,{x:1,y:1});return heard.join()})()")=='near:1,near:2')
    ok('no page errors',not errs,errs[:4]);b.close()
print(sum(R),'/',len(R))
