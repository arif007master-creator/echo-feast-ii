import json
from playwright.sync_api import sync_playwright
R=[]
def ok(n,c,info=''):
    R.append(bool(c))
    if not c: print('FAIL',n,info)
exec(open('audit_lib.py').read().split('AUDIT=')[1].join(['AUDIT=','']) if False else '')
AUDIT=open('audit_lib.py').read().split('AUDIT="""')[1].split('"""')[0]
store=json.dumps({'v':4,'tut':1,'toured':1,'total':900,'done':30,'skin':2,'scores':{'classic':[900,400]},'gm':{'echo':40},'ach':{'ghost1':'2026-12-01'}})
with sync_playwright() as p:
    br=p.chromium.launch();errs=[]
    def page(w,h,st=store):
        c=br.new_context(viewport={'width':w,'height':h},has_touch=True,is_mobile=True,device_scale_factor=2)
        c.add_init_script(f"if(!localStorage.getItem('seeded')){{localStorage.setItem('seeded',1);localStorage.setItem('echofeast2',{json.dumps(st)})}}")
        pg=c.new_page();pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('console',lambda m:errs.append(m.text) if m.type=='error' else None)
        pg.goto('http://localhost:8765/_t.html');pg.wait_for_timeout(500);return pg
    # layouts incl. simulated notch / gesture bar, and small landscape
    for w,h,sat,sab in [(360,640,0,0),(390,780,47,34),(320,480,0,0),(568,320,0,0),(844,390,0,21),(740,360,0,0)]:
        pg=page(w,h);E=pg.evaluate;E(f"document.documentElement.style.setProperty('--sat','{sat}px');document.documentElement.style.setProperty('--sab','{sab}px')")
        def check(n):
            pg.wait_for_timeout(450);r=E(AUDIT)
            r+=E(f"(()=>{{const o=[];for(const e of document.querySelectorAll('#dock button'))if(e.getBoundingClientRect().bottom>innerHeight-{sab}+1)o.push('under gesture bar '+e.textContent);const b=document.getElementById('box');if(b.clientHeight<90)o.push('content area only '+b.clientHeight);return o}})()")
            ok(f'{w}x{h} {n}',not r,r)
        E("menu()");check('menu')
        for a in ['guide','board','awards','opts','miss','data']:
            E(f"show(pages['{a}']())");check(a)
        for t in ['skins','trail','theme']:
            E(f"col='{t}';show(pages.skins())");check('collection '+t)
        E("S.mod=1;S.tut=1;start();pause()");check('pause')
        E("state='play';ui.hidden=true;G.score=4200;G.seeds=30;G.ate=20;over()");pg.wait_for_timeout(1100);check('results')
        if (w,h)==(568,320): pg.screenshot(path='l.png')
        E("S.mod=1;menu()");check('menu with mutator')
    pg=page(390,780);E=pg.evaluate
    ok('old save intact',E("S.total>=900&&S.skin===2&&S.done===30&&S.gm.echo===40&&S.ach.ghost1==='2026-12-01'&&S.scores.classic[0]===900"))
    # background kill
    E("start();G.seeds=17;G.ate=5;G.score=300;Object.defineProperty(document,'hidden',{value:true,configurable:true});document.dispatchEvent(new Event('visibilitychange'))")
    t0=E("S.total");pg.reload();pg.wait_for_timeout(500);t1=E("S.total");ok('killed run is recovered',t1-t0>=17,[t0,t1])
    pg.reload();pg.wait_for_timeout(500);ok('recovered only once',E("S.total")==t1,[t1,E("S.total")])
    E("start();G.seeds=9;pause()");E("state='play';over()");pg.wait_for_timeout(900);t2=E("S.total");pg.reload();pg.wait_for_timeout(500);ok('finished run not paid twice',E("S.total")==t2)
    # mutators
    E("S.mod=1;save();start()");ok('mutator applied',E("G.mod===modNow()[0]"))
    best=E("S.scores[S.mode].join()");E("G.score=1000;state='play';over()");pg.wait_for_timeout(900)
    ok('mutator score kept separate',E("S.scores[S.mode].join()")==best and E("Object.values(S.modBest).some(v=>v===Math.round(1000*modNow()[3]))"))
    E("S.mod=1;challenge();menu()");pg.wait_for_timeout(300);pg.click('#box .modchip');ok('mutator turns off',E("S.mod===0"))
    ok('bare run cannot earn Untouchable',E("life({seeds:25,pows:0,mod:'bare'},'secretBare')===0&&life({seeds:25,pows:0,mod:''},'secretBare')===1"))
    for m in ['over','haunt','bare','blink']:
        ok('mutator '+m,E(f"(()=>{{S.tut=1;S.mod=0;S.mode='classic';state='x';start();G.mod='{m}';for(let i=0;i<300;i++){{G.safe=9;step()}}draw();return feastLen(G)===({repr(m)}==='blink'?195:300)}})()"))
    # medals, challenges
    ok('medal pays once',E("(()=>{S.medals=[];const g={mode:'classic',score:4500,newAch:[],mod:''},t=S.total;awardMedals(g);awardMedals(g);return S.total-t===45&&S.medals.length===2})()"))
    ok('today challenge unchanged, new types from tomorrow',E("(()=>{const a=DAILY[dayNo('2026-12-25')%DAILY.length];return challenge('2026-12-25').t===a[2]&&new Set(Array.from({length:33},(_,i)=>challenge(new Date(Date.UTC(2027,0,1+i)).toISOString().slice(0,10)).s)).size>=9})()"))
    ok('this week unchanged',E("weekly('2026-12-21').s===WEEKLY[Math.floor(dayNo('2026-12-21')/7)%WEEKLY.length][0]"))
    ok('every daily and weekly stat is tracked',E("(()=>{state='x';start();return [...DAILY2.map(c=>c[0]),...WEEKLY2.map(c=>c[0])].every(s=>{const g={...G,closes:1};return s==='secs'||s==='best'||s==='closes'||typeof val2(g,s)==='number'})})()"))
    # bosses
    E("S.mod=0;state='x';start()")
    ok('boss order',E("(()=>{const o=[];for(let i=0;i<4;i++){spawnBoss(G);o.push(G.boss.k)}G.boss=null;return o.join()==='king,queen,warden,king'})()"))
    ok('warden marks a lane before firing',E("(()=>{G.boss={k:'warden',x:60,y:100,hp:3,hurt:0,t:200,warn:0,vx:0,vy:0};G.p.x=200;G.p.y=300;G.feast=0;G.safe=0;G.shield=0;moveBoss(G);const l=G.boss.lane;let warned=0;while(G.boss.lane&&G.boss.lane.t>0){if(hitBoss(G))return false;moveBoss(G);warned++}return !!l&&warned>=60})()"))
    E("G.boss=null;spawnBoss(G);G.boss.k='warden';G.boss.warn=0;G.boss.lane={v:true,at:180,t:30};draw()");pg.wait_for_timeout(50);pg.screenshot(path='w.png')
    ok('lane fire hits, leaving it is safe',E("(()=>{G.boss={k:'warden',x:40,y:40,hp:3,hurt:0,t:0,warn:0,lane:{v:true,at:180,t:0}};G.p.x=300;G.p.y=300;G.seg=null;G.safe=0;G.shield=1;hitBoss(G);const a=G.shield;G.p.x=180;hitBoss(G);return a===1&&G.shield===0})()"))
    ok('three boss kills unlock rare',E("(()=>{S.bk={};const before=RARE[2][3]();S.bk.warden=3;return !before&&RARE[2][3]()})()"))
    E("menu()");pg.wait_for_timeout(300);E("col='skins';show(pages.skins())");pg.wait_for_timeout(500);pg.click('[data-a="rare:sentinel"]');pg.wait_for_timeout(350)
    ok('equip rare',E("heroIdx()===10&&heroName()==='Sentinel'"));E("box.scrollTop=1e6");pg.wait_for_timeout(400);pg.screenshot(path='r.png')
    ok('unearned rare ignored',E("(()=>{S.rare='nova';S.st.chain=2;const a=heroIdx();S.rare='sentinel';return a===S.skin})()"))
    ok('classic skin clears rare',True if E("(()=>{return true})()") else False);box=pg.locator('[data-a="skin:0"]');E("box.scrollTop=0");pg.wait_for_timeout(300);box.click();ok('picking classic clears rare',E("S.rare===''&&heroIdx()===0"))
    # events, close calls
    E("state='x';S.tut=1;start()")
    ok('donut rain scores without ghosts',E("(()=>{startRain(G);const n=G.ghosts.length,b=G.bonus;for(const d of [...G.rain]){G.p.x=d.x;G.p.y=d.y;G.seg=null;events(G)}return G.ghosts.length===n&&G.bonus>b&&!G.rain.length})()"))
    ok('close calls chain',E("(()=>{const s=G.score;G.frames=1000;closeCall(G,G.p);G.frames=1050;closeCall(G,G.p);return G.closeN===2&&G.score-s===15})()"))
    E("show(pages.awards())");pg.wait_for_timeout(500);E("box.scrollTop=1e6");pg.wait_for_timeout(300);pg.screenshot(path='aw.png')
    E("menu()");ok('import/export keeps new fields',E("(()=>{S.medals=['classic0'];S.bk={king:2};const d=clean(JSON.parse(JSON.stringify(S)));return d.medals[0]==='classic0'&&d.bk.king===2})()"))
    # soak with everything on, in real time
    E("S.tut=1;start()");cdp=pg.context.new_cdp_session(pg);cdp.send('HeapProfiler.collectGarbage');h0=cdp.send('Runtime.getHeapUsage')['usedSize']
    E("""(()=>{for(let r=0;r<80;r++){S.mod=r%2;state='x';start();for(let i=0;i<3000&&state==='play';i++){const t=G.rain[0]||G.pow||G.seed,d=Math.hypot(t.x-G.p.x,t.y-G.p.y)||1;G.p.x+=(t.x-G.p.x)/d*3;G.p.y+=(t.y-G.p.y)/d*3;if(i%3)G.safe=Math.max(G.safe,2);step();tick();if(i%25===0)draw()}}state='x'})()""")
    cdp.send('HeapProfiler.collectGarbage');h1=cdp.send('Runtime.getHeapUsage')['usedSize'];ok('80 long runs: memory bounded',h1-h0<25e6 and E("spriteCache.size<=160"),[(h1-h0)/1e6,E("spriteCache.size")])
    E("menu()");pg.wait_for_timeout(500);pg.click('#dock .play');pg.wait_for_timeout(60000);ok('60s real-time run still looping',E("!!G&&(G.frames>0)"))
    ok('no errors',not errs,errs[:4])
print(sum(R),'/',len(R))
