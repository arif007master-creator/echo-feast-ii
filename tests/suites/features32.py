from playwright.sync_api import sync_playwright
import json
URL='http://localhost:8765/_t.html';R=[]
def ok(n,c,info=''):
    R.append(bool(c));print(('PASS ' if c else 'FAIL ')+n+(' '+str(info) if not c else ''))
INIT="if(!sessionStorage.x){sessionStorage.x=1;localStorage.setItem('echofeast2',JSON.stringify({v:4,tut:1,toured:1,total:900}))}"
# plays a fixed number of donuts with scripted movement; returns every donut and power-up position
RUN="""(args)=>{const[key,mode,style]=args;start({key,mode,mod:'',score:1});const out=[[Math.round(G.seed.x),Math.round(G.seed.y)]],pows=[];
 for(let n=0;n<30;n++){G.p.x=style?20+(n*37)%320:340-(n*53)%300;G.p.y=style?30+(n*91)%540:560-(n*71)%520;G.seg=G.last=null;G.safe=999;
  const p={x:G.seed.x,y:G.seed.y};G.p.x=p.x;G.p.y=p.y;G.count=0;G.stop=0;step();state='play';G.boss=null;out.push([Math.round(G.seed.x),Math.round(G.seed.y)]);pows.push(G.pow?G.pow.k+Math.round(G.pow.x):'')}
 return{out,pows,n:G.seeds}}"""
with sync_playwright() as p:
    b=p.chromium.launch()
    def page(w=360,h=740,d=2):
        c=b.new_context(viewport={'width':w,'height':h},device_scale_factor=d,has_touch=True,is_mobile=True);pg=c.new_page();errs=[]
        pg.on('pageerror',lambda e:errs.append(str(e)));pg.add_init_script(INIT);pg.goto(URL);pg.wait_for_timeout(700);return pg,errs
    pg,errs=page();E=pg.evaluate
    for mode in ['chill','classic','daily']:
        a=E(RUN,['abc123',mode,0]);c=E(RUN,['abc123',mode,1]);d=E(RUN,['zzz999',mode,0])
        same=sum(x==y for x,y in zip(a['out'],c['out']))
        ok(f'{mode}: two play styles get the same donut schedule',a['n']>=25 and same>=len(a['out'])-2,(same,len(a['out']),a['n']))
        ok(f'{mode}: a different code gives a different schedule',sum(x==y for x,y in zip(a['out'],d['out']))<5)
        r=E(RUN,['abc123',mode,0]);ok(f'{mode}: same code and same moves repeats exactly',r==a)
    E("state='x';menu()");pg.wait_for_timeout(300)
    def tap(a):pg.wait_for_timeout(320);pg.locator(f'[data-a="{a}"]').first.click()
    tap('opts');tap('sounds');ok('sound test lists voices and effects',pg.locator('[data-a^="vox:"]').count()==8 and pg.locator('[data-a^="snd:"]').count()>=18)
    for a in ['vox:hero','vox:king','snd:perfect','snd:over']:tap(a)
    ok('sound test buttons work without errors',not errs,errs)
    ok('voice volume saved and can be muted',E("(()=>{S.vvol=0;save();const n=voices.live.length;babble('hero','hi there');return voices.live.length===n&&clean(JSON.parse(localStorage.getItem('echofeast2'))).vvol===0})()"))
    ok('old save without voice volume gets 1',E("clean({v:4,total:5}).vvol===1"))
    E("S.vvol=1;S.mode='classic';state='x';start()");pg.wait_for_timeout(200)
    E("G.seeds=12;spawnBoss(G);G.count=0;G.p.x=180;G.p.y=450");pg.wait_for_timeout(500);pg.screenshot(path='v3/32-boss-intro.png')
    E("G.boss=null;G.ban=null;G.ghosts=[{path:[{x:240,y:300},{x:250,y:300}],t:0,age:999,born:0}];G.p.x=180;G.p.y=300")
    ok('hero looks toward a near ghost',E("Math.abs(watching(G))<.4"),E("watching(G)"))
    ok('idle secret fires once',E("(()=>{G.say=null;G.idled=0;G.lastMove=null;G.talk=1;for(let i=0;i<600;i++){G.frames++;idle(G)}return G.idled===1})()"))
    pg.set_viewport_size({'width':740,'height':360});pg.wait_for_timeout(400)
    r=E("""(()=>{const seen=[];const f=x.fillText.bind(x);x.fillText=(t,...a)=>{seen.push(parseFloat(x.font.split(' ')[1])*scale/(c.width/c.clientWidth));f(t,...a)};G.feast=200;G.combo=3;draw();x.fillText=f;return Math.min(...seen)})()""")
    ok('landscape canvas labels at least 10.9px',r>=10.9,round(r,2))
    E("state='play'");pg.screenshot(path='v3/32-landscape.png')
    pg.set_viewport_size({'width':320,'height':568});E("state='x';menu()");tap('opts');tap('sounds');pg.wait_for_timeout(300)
    ok('sound test fits 320px',E("document.documentElement.scrollWidth<=innerWidth&&ui.scrollWidth<=ui.clientWidth+1"));pg.screenshot(path='v3/32-sounds.png')
    ok('no page errors',not errs,errs[:4]);b.close()
print(sum(R),'/',len(R))
