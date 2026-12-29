import json,sys,base64
from playwright.sync_api import sync_playwright
URL='http://localhost:8765/_t.html'
res=[]
def ok(n,c,x=''):
    res.append(bool(c));print(('PASS ' if c else 'FAIL ')+n,'' if c else x)
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
    ctx=b.new_context(viewport={'width':360,'height':740},has_touch=True,is_mobile=True,device_scale_factor=2)
    ctx.grant_permissions(['clipboard-read','clipboard-write'])
    pg=ctx.new_page();errs=[];reqs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('console',lambda m:m.type=='error' and errs.append(m.text))
    pg.on('request',lambda r:reqs.append(r.url))
    pg.add_init_script("""if(!sessionStorage.getItem('seeded')){sessionStorage.setItem('seeded','1');localStorage.clear();localStorage.setItem('echofeast2',JSON.stringify({v:4,tut:1,toured:1,total:700,games:5,xp:3000,scores:{classic:[400],chill:[],daily:[]},echo:'classic'}))}""");pg.goto(URL);pg.wait_for_timeout(700)
    E=pg.evaluate
    def tap(a):
        pg.wait_for_timeout(300);pg.locator(f'[data-a="{a}"]').first.tap();pg.wait_for_timeout(150)
    E("window.go=(m)=>{S.mode=m||'classic';S.mod=0;state='x';start()};window.tick1=(n)=>{for(let i=0;i<n;i++){step();tick()}}")
    ok('old save keeps progress and gains defaults',E("S.total>=700&&S.scores.classic[0]===400&&S.shake===100&&S.talk===1&&S.noflash===0&&typeof S.obit==='object'"))
    # reversal
    r=E("""(()=>{go();tick1(5);G.ghosts=[0,1,2].map(i=>({path:[{x:40,y:80+i*60},{x:90,y:80+i*60}],t:0,age:999,k:['dash','stalk','trick'][i],born:0}));startFeast(G,300,true);return[G.rev,G.stop,G.ghosts.every(q=>q.shock>G.frames),!!G.say,G.log.join('')]})()""")
    ok('reversal: freeze, reactions, one line',r[0]==48 and r[1]==10 and r[2] and r[3] and '🟦' in r[4],r)
    E("tick1(3);draw()");pg.screenshot(path='v3/31-reversal.png')
    ok('no second reversal while feasting',E("(()=>{G.rev=0;startFeast(G,400);return G.rev===0})()"))
    ok('input still moves during the freeze',E("(()=>{const x0=G.p.x;c.onpointerdown({pointerId:7,clientX:100,clientY:400});G.stop=10;c.onpointermove({pointerId:7,clientX:130,clientY:400});c.onpointerup({pointerId:7});return G.p.x>x0})()"))
    # chatter
    ok('lines never repeat back to back',E("(()=>{let p='';for(let i=0;i<300;i++){const l=line('echo');if(l===p)return false;p=l}return true})()"))
    ok('chatter off means silent',E("(()=>{S.talk=0;G.say=null;G.sayAt=0;say(G,'hero','hero_close',2);const r=!G.say;S.talk=1;return r})()"))
    ok('idle lines respect the cooldown',E("(()=>{G.say=null;G.sayAt=G.frames+100;say(G,'hero','hero_close',1);return !G.say})()"))
    # deaths: every type reachable
    setups={'speed':"G.frames=100;G.killQ={k:'echo',born:90}",'frozen':"G.freeze=9;G.killQ={k:'echo'}",'mood':"G.frames=900;G.feastEnd=880;G.killQ={k:'echo'}",
     'greed':"G.frames=900;G.seed={x:G.p.x+20,y:G.p.y};G.killQ={k:'echo'}",'dare':"G.frames=900;G.seed={x:0,y:0};G.dare={x:G.p.x+10,y:G.p.y,life:9};G.killQ={k:'echo'}",
     'ancient':"G.frames=2500;G.seed={x:0,y:0};G.killQ={k:'echo',born:10}",'fresh':"G.frames=900;G.seed={x:0,y:0};G.killQ={k:'echo',born:800}",
     'dash':"G.frames=900;G.seed={x:0,y:0};G.killQ={k:'dash'}",'stalk':"G.frames=900;G.seed={x:0,y:0};G.killQ={k:'stalk'}",'trick':"G.frames=900;G.seed={x:0,y:0};G.killQ={k:'trick'}",
     'king':"G.killBoss='king'",'queen':"G.killBoss='queen'",'warden':"G.killBoss='warden'"}
    got={k:E(f"(()=>{{go();{v};return deathOf(G)}})()") for k,v in setups.items()}
    ok('all 13 death types reachable',all(k==v for k,v in got.items()),got)
    b0=E("(()=>{S.obit={};return S.total})()")
    E("go();G.frames=900;G.seed={x:0,y:0};G.killQ={k:'dash'};G.killPos={x:G.p.x+14,y:G.p.y};over()")
    pg.wait_for_timeout(500);pg.screenshot(path='v3/31-dying.png')
    ok('new death pays 5 once and is saved',E("S.obit.dash===1&&G.newDeath&&G.bonus===5&&JSON.parse(localStorage.getItem(KEY)).obit.dash===1"))
    pg.touchscreen.tap(180,500);pg.wait_for_timeout(200)
    ok('tap skips to results',E("state==='over'"))
    pg.wait_for_timeout(400);ok('results show the killer',E("!!document.querySelector('.killer img')"));pg.screenshot(path='v3/31-results.png')
    E("go();G.frames=900;G.seed={x:0,y:0};G.killQ={k:'dash'};G.killPos={x:100,y:100};over()");pg.wait_for_timeout(1400)
    ok('repeat death pays nothing',E("state==='over'&&!G.newDeath&&G.bonus===0&&S.obit.dash===2"))
    E("go();G.killBoss='queen';G.frames=900;G.killPos={x:100,y:100};over()");pg.wait_for_timeout(1400)
    ok('boss portrait renders',E("document.querySelector('.killer img').src.length>3000"))
    # share cards
    E("G.score=1240;G.seeds=23;G.ate=11;G.log=['🍩','🟦','✨','💀']")
    tap('card')
    for st in ['roast','flex','dare']:
        tap('cardstyle:'+st)
        u=E("cardURL");ok(f'{st} card renders',len(u)>40000 and E("!!cardBlob"))
        open(f'v3/31-card-{st}.png','wb').write(base64.b64decode(u.split(',')[1]))
    tap('copytext');t=E("navigator.clipboard.readText()")
    ok('copy text has score, strip and a code','Beat it: EF2-' in t and 'pts' in t and '💀' in t,t)
    tap('menu')
    # codes
    ok('code round trip, all modes and mutators',E("""(()=>{for(const m of['chill','classic','daily'])for(const md of['',...MODS.map(v=>v[0])])for(const sc of[0,37,1240,999999]){const key=m==='daily'?today():'ab12cd';const c=parseCode('hey beat this '+makeCode({mode:m,mod:md,key,score:sc})+' lol');if(!c||c.mode!==m||c.mod!==md||c.key!==key||c.score!==sc)return false}return true})()"""))
    ok('damaged codes rejected',E("""(()=>{const good=makeCode({mode:'classic',mod:'',key:'ab12cd',score:500});let bad=0;for(let i=4;i<good.length;i++){const ch=good[i];if(ch==='-')continue;const s=good.slice(0,i)+(ch==='A'?'B':'A')+good.slice(i+1);if(parseCode(s))bad++}return bad===0&&!parseCode('')&&!parseCode('EF2-X0-ABCDEF-1-00')&&!parseCode(good+'9')})()"""))
    ok('same code, same items',E("""(()=>{const seq=()=>{state='x';start({mode:'classic',mod:'',key:'qq11zz',score:10});const o=[];for(let s=3;s<60;s++){G.seeds=s;o.push(nextDonut(G).k||'-')}return o.join()};const a=seq(),b=seq();return a===b})()"""))
    code=E("makeCode({mode:'chill',mod:'',key:'zz99aa',score:50})")
    E("menu()");tap('code');pg.fill('#code','nonsense');tap('accept')
    ok('bad code shows a message',E("document.querySelector('#msg').textContent.includes('does not work')"))
    pg.screenshot(path='v3/31-code.png')
    pg.fill('#code',code);tap('accept')
    ok('good code starts that run',E("state==='play'&&G.vs.score===50&&G.mode==='chill'&&G.key==='zz99aa'&&S.mode!=='x'"))
    E("tick1(2);draw()");E("G.score=20;G.frames=900;G.killQ={k:'echo'};over()");pg.wait_for_timeout(1400)
    ok('results compare with friend',E("document.querySelector('.vs').textContent.includes('short of their 50')"))
    tap('play');ok('rematch keeps the challenge',E("state==='play'&&G.vs&&G.key==='zz99aa'"))
    E("pause()");tap('menu');tap('play');ok('home clears the challenge',E("state==='play'&&!G.vs"))
    # dare donut
    r=E("""(()=>{go();tick1(2);G.ghosts=[{path:[{x:60,y:90},{x:70,y:90}],t:0,age:999,born:0}];startDare(G);if(!G.dare)return'none';const d=G.dare,far=Math.hypot(d.x-G.p.x,d.y-G.p.y),s0=G.score,seeds=G.seeds;G.p.x=d.x;G.p.y=d.y;G.seg=null;dareStep(G);return[far,G.score-s0,G.dares,G.seeds-seeds,!G.dare]})()""")
    ok('dare donut: spawns away, pays 75, adds no ghost',r!='none' and r[0]>=70 and r[1]==75 and r[2]==1 and r[3]==0 and r[4],r)
    ok('dare expires harmlessly',E("(()=>{G.dare={x:5,y:45,life:2};G.p.x=200;G.p.y=300;G.seg=null;const s=G.score;dareStep(G);dareStep(G);return !G.dare&&G.score===s&&state==='play'})()"))
    # settings and menus
    E("pause()");tap('menu');tap('opts');tap('shake:0');tap('noflash');tap('talk')
    ok('new settings persist',E("(()=>{const d=clean(JSON.parse(localStorage.getItem(KEY)));return d.shake===0&&d.noflash===1&&d.talk===0})()"))
    pg.screenshot(path='v3/31-opts.png');tap('menu');tap('awards')
    ok('oopsie book lists 13',E("document.querySelectorAll('.book>div').length===13"));pg.screenshot(path='v3/31-book.png');tap('menu');tap('skins')
    ok('collection shows personality',E("document.querySelector('.stage small').textContent.length>10"));tap('menu')
    pg.screenshot(path='v3/31-menu.png')
    E("S.talk=1;S.shake=100;S.noflash=0;save()")
    for w,h in [(320,568),(360,740),(412,915),(740,360)]:
        pg.set_viewport_size({'width':w,'height':h});E("menu()");pg.wait_for_timeout(300)
        o=[]
        for page in ['','code','awards','opts']:
            if page: E(f"show({'codePage()' if page=='code' else 'pages.'+page+'()'})");pg.wait_for_timeout(100)
            o+=E("[...document.querySelectorAll('#ui button,#ui .killer,#ui .book>div')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&(r.right>innerWidth+1||r.left<-1||e.scrollWidth>e.clientWidth+2)}).map(e=>e.textContent.slice(0,30))")
        E("go();G.frames=900;G.seed={x:0,y:0};G.killQ={k:'stalk'};G.killPos={x:100,y:100};over()");pg.wait_for_timeout(1400)
        o+=E("[...document.querySelectorAll('#ui button,#ui .killer')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&(r.right>innerWidth+1||e.scrollWidth>e.clientWidth+2)}).map(e=>e.textContent.slice(0,30))")
        pg.screenshot(path=f'v3/31-results-{w}.png')
        ok(f'no overflow at {w}x{h}',not o,o)
    pg.set_viewport_size({'width':360,'height':740})
    # random play: many runs with erratic input, checking for errors and runaway lists
    m=E("""(()=>{let mx={bits:0,waves:0,ghosts:0},deaths={},n=0;for(let r=0;r<90;r++){go(['chill','classic','daily'][r%3]);if(r%5===0){G.vs={score:100,mode:G.mode,mod:'',key:G.key}}
      let tx=180,ty=300;for(let i=0;i<5000&&state==='play';i++){if(i%20===0){const t=r%2?(G.dare||G.pow||G.seed):G.feast&&G.ghosts[0]?gpos(G.ghosts[0]):G.seed;tx=t.x+(Math.random()-.5)*90;ty=t.y+(Math.random()-.5)*90}
      G.p.x=Math.max(10,Math.min(350,G.p.x+Math.sign(tx-G.p.x)*3));G.p.y=Math.max(10,Math.min(590,G.p.y+Math.sign(ty-G.p.y)*3));if(r%3===0&&i%3)G.safe=5;step();tick();if(i%40===0)draw();
      mx.bits=Math.max(mx.bits,G.bits.length);mx.waves=Math.max(mx.waves,G.waves.length);mx.ghosts=Math.max(mx.ghosts,G.ghosts.length)}
      if(G.death){deaths[G.death]=(deaths[G.death]||0)+1;draw();makeCode(G);shareText(G)}n++;state='x'}return{mx,deaths,n}})()""")
    print(m)
    ok('90 erratic runs, lists stay bounded',m['n']==90 and m['mx']['bits']<400 and m['mx']['waves']<=30 and m['mx']['ghosts']<=16,m)
    ok('no external requests',all(u.startswith(('http://localhost','data:','blob:')) for u in reqs),[u for u in reqs if not u.startswith(('http://localhost','data:','blob:'))])
    ok('no page or console errors',not errs,errs[:5])
    b.close()
print(sum(res),'/',len(res))
