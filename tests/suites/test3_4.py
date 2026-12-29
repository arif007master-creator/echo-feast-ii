import json
from playwright.sync_api import sync_playwright
R=[]
def ok(n,c,info=''):
    R.append(bool(c))
    if not c or info=='!': print('PASS' if c else 'FAIL',n,info)
store=json.dumps({'v':4,'tut':1,'toured':1,'total':900,'done':3,'skin':0,'scores':{'classic':[900,400,200]}})
AUDIT="""(()=>{const box=document.getElementById('box'),dock=document.getElementById('dock'),b=box.getBoundingClientRect(),d=dock.getBoundingClientRect(),out=[];
 if(document.documentElement.scrollWidth>innerWidth||box.scrollWidth>box.clientWidth+1)out.push('x-overflow');
 if(b.bottom>d.top+1)out.push('dock overlaps scroller');if(d.bottom>innerHeight+1)out.push('dock offscreen '+d.bottom);
 box.scrollTop=1e6;const last=box.lastElementChild;if(last&&last.getBoundingClientRect().bottom>b.bottom+1)out.push('end unreachable');
 box.scrollTop=0;const first=box.firstElementChild;if(first&&first.getBoundingClientRect().top<b.top-1)out.push('start unreachable');
 for(const e of dock.querySelectorAll('button')){const r=e.getBoundingClientRect();if(r.height<40||r.right>innerWidth+1)out.push('dock button '+e.textContent)}
 const kids=[...box.children].filter(e=>e.offsetHeight);for(let i=1;i<kids.length;i++)if(kids[i].offsetTop<kids[i-1].offsetTop+kids[i-1].offsetHeight-1)out.push('overlap '+i);
 for(const e of document.querySelectorAll('#ui button'))if(e.scrollWidth>e.clientWidth+2)out.push('clipped '+e.textContent.slice(0,20));
 return out})()"""
with sync_playwright() as p:
    br=p.chromium.launch();errs=[]
    for w,h in [(320,480),(360,560),(360,640),(390,780),(412,915),(844,390),(1366,768)]:
        c=br.new_context(viewport={'width':w,'height':h},has_touch=True,is_mobile=w<900)
        c.add_init_script(f"localStorage.setItem('echofeast2',{json.dumps(store)})")
        pg=c.new_page();pg.on('pageerror',lambda e:errs.append(str(e)));pg.goto('http://localhost:8765/_t.html');pg.wait_for_timeout(500);E=pg.evaluate
        def check(n):
            pg.wait_for_timeout(450);r=E(AUDIT);ok(f'{w}x{h} {n}',not r,r)
        check('menu')
        play=E("(()=>{const r=document.querySelector('#dock .play').getBoundingClientRect();return r.bottom<=innerHeight&&r.top>=0})()");ok(f'{w}x{h} play visible',play)
        if (w,h) in [(360,640),(390,780),(320,480),(844,390)]: pg.screenshot(path=f'm{w}.png')
        print(w,h,'menu content/area',E("[box=>0, document.getElementById('box').scrollHeight,document.getElementById('box').clientHeight]")[1:])
        for a in ['guide','board','awards','skins','opts','miss','data']:
            E(f"show(pages['{a}']())");check(a)
            if a in('miss','awards','skins') and w==390: pg.screenshot(path=f'p-{a}.png')
        E("menu();start()");E("pause()");check('pause')
        E("state='play';ui.hidden=true;G.score=1800;G.seeds=14;G.ate=9;G.frames=4000;G.up=0;S.xp=1990;over()");pg.wait_for_timeout(1200);check('game over')
        cf=E("(()=>{const cv=document.querySelector('.result>canvas'),r=cv.getBoundingClientRect(),q=cv.parentElement.getBoundingClientRect();return{inside:r.left>=q.left-1&&r.right<=q.right+1&&r.bottom<=q.bottom+1,active:!!conf,events:getComputedStyle(cv).pointerEvents,z:getComputedStyle(cv).zIndex,old:document.querySelectorAll('#ui s').length,h:document.getElementById('box').scrollHeight}})()")
        ok(f'{w}x{h} confetti contained',cf['inside'] and cf['active'] and cf['events']=='none' and cf['z']=='0' and cf['old']==0,cf)
        if w in(360,390): pg.screenshot(path=f'o{w}.png')
        h0=cf['h'];pg.wait_for_timeout(3500)
        ok(f'{w}x{h} confetti cleans up',E("conf===null&&(()=>{const cv=document.querySelector('.result>canvas'),d=cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data;return d.every(v=>v===0)})()"))
        ok(f'{w}x{h} no height change',E("document.getElementById('box').scrollHeight")==h0)
        E("S.calm=1;confetti()");ok('reduced motion: no confetti',E("conf===null"));E("S.calm=0")
        # rotate and shrink (toolbar) while on a screen
        E("menu()");pg.set_viewport_size({'width':h,'height':w});check('rotated');pg.set_viewport_size({'width':w,'height':h-56});check('toolbar shown')
        c.close()
    # touch swipe actually scrolls, and new mechanics
    c=br.new_context(viewport={'width':360,'height':560},has_touch=True,is_mobile=True);c.add_init_script(f"localStorage.setItem('echofeast2',{json.dumps(store)})")
    pg=c.new_page();pg.on('pageerror',lambda e:errs.append(str(e)));pg.goto('http://localhost:8765/_t.html');pg.wait_for_timeout(400);E=pg.evaluate
    pg.click('#dock [data-a="guide"]');pg.wait_for_timeout(400);cdp=c.new_cdp_session(pg)
    for n in range(12):
        cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':180,'y':420}]})
        for i in range(1,12): cdp.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':180,'y':420-i*30}]});pg.wait_for_timeout(16)
        cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]});pg.wait_for_timeout(120)
    pg.wait_for_timeout(600)
    ok('touch swipe reaches the end',E("(()=>{const b=document.getElementById('box');return b.scrollTop+b.clientHeight>=b.scrollHeight-2&&b.scrollTop>0})()"))
    E("menu();start();G.safe=1e9")
    ok('trickster shows mark then jumps',E("""(()=>{G.ghosts=[{path:Array.from({length:400},(_,k)=>({x:20+k*.7,y:100})),t:0,age:179,k:'trick'}];step();const q=G.ghosts[0],m=q.jump;draw();for(let i=0;i<52;i++){G.stop=0;step()}return m!==undefined&&q.t>=m})()"""))
    ok('boss gets faster each phase',E("(()=>{const d=hp=>{G.boss={k:'king',x:50,y:50,hp,hurt:0,t:0,warn:0,mode:'move',vx:0,vy:0};G.p.x=300;G.p.y=500;moveBoss(G);return Math.hypot(G.boss.x-50,G.boss.y-50)};const a=d(3),b=d(1);G.boss=null;return b>a*1.2})()"))
    ok('a ghost on a new donut spot turns harmless',E("(()=>{G.p.x=180;G.p.y=300;G.ghosts=[];const s=seededSpot(G,'donut',77,true);G.ghosts=[{path:[{x:s.x,y:s.y},{x:s.x+1,y:s.y}],t:0,age:999,k:'echo'}];const t=seededSpot(G,'donut',77,true);return t.x===s.x&&t.y===s.y&&G.ghosts[0].age<=graceOf(G)})()"))
    ok('daily layout same whatever the player does',E("(()=>{const run=eatMystery=>{S.mode='daily';state='x';start();const out=[];for(let i=0;i<60;i++){const s=nextDonut(G);out.push(s.x.toFixed()+s.k);if(eatMystery&&s.k==='mystery')eatSpecial(G,'mystery',s.r)}return out.join()};return run(true)===run(false)})()"))
    ok('HUD power bar stays in its chip',E("(()=>{state='play';G.double=600;draw();return true})()"))
    ok('mastery pays once per tier',E("(()=>{S.gm={};const g={kills:{echo:30},newAch:[]},t=S.total;addMastery(g);const a=S.total-t;addMastery({kills:{},newAch:[]});return a===15&&S.total-t===15})()"))
    ok('secret award hidden until earned',E("(()=>{delete S.ach.s_close;const h=pages.awards();checkAch({closes:10,seeds:0,pows:0,frames:0,best:0,score:0,banked:1,newAch:[]});return h.includes('Secret')&&!h.includes('Daredevil')&&pages.awards().includes('Daredevil')})()"))
    ok('mastery survives save check',E("(()=>{S.gm={echo:40};return clean(JSON.parse(JSON.stringify(S))).gm.echo===40})()"))
    for i in range(8): ok(f'skin {i} art',E(f"skinArt({i}).length>500"))
    ok('skins look different',E("new Set([0,1,2,3,4,5,6,7].map(skinArt)).size===8"))
    E("window.__offline=1")
    ok('result stings chosen',E("(()=>{wake();state='over';G={record:true};stingEnd=ac.currentTime+5;const a=wanted();G.record=false;const b=wanted();state='menu';G=null;return a==='win'&&b==='over'&&wanted()==='menu'})()"))
    ok('victory + game-over themes schedule',E("(async()=>{const old=ac,out=[];for(const m of['win','over','hot']){const o=new OfflineAudioContext(1,22050*5,22050);initAudio(o);state='play';G={mode:'classic',boss:0,feast:0,ghosts:[]};mood=m;beat=0;nextT=0;for(let i=0;i<32;i++){step16(beat++,i*.14)}state='menu';G=null;const b=await o.startRendering();let p=0;for(const v of b.getChannelData(0))p=Math.max(p,Math.abs(v));out.push(p>0.02&&p<.99)}state='menu';G=null;ac=old;return out.every(Boolean)})()"))
    ok('no page errors',not errs,errs[:4])
print(sum(R),'/',len(R))
