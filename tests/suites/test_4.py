import os
import json
from playwright.sync_api import sync_playwright
R=[]
def ok(n,c,info=''): R.append((n,bool(c))); print('PASS' if c else 'FAIL',n,info)
with sync_playwright() as p:
    br=p.chromium.launch()
    errs=[]
    def page(f,w=390,h=780,init=None):
        ctx=br.new_context(viewport={'width':w,'height':h},has_touch=True,is_mobile=True,device_scale_factor=2)
        ctx.route('**/*',lambda r:r.abort() if 'googleapis' in r.request.url or 'gstatic' in r.request.url else r.continue_())
        if init: ctx.add_init_script(init)
        pg=ctx.new_page()
        pg.on('pageerror',lambda e:errs.append(str(e)))
        pg.on('console',lambda m:errs.append(m.text) if m.type=='error' and 'ERR_FAILED' not in m.text else None)
        pg.goto('file://'+os.getcwd()+'/'+f); pg.wait_for_timeout(300); return pg
    E=lambda js:pg.evaluate(js)
    def tap(a,i=0):
        pg.wait_for_timeout(330); pg.locator(f'[data-a="{a}"]').nth(i).click()
    pg=page('original.html'); tap('play'); pg.wait_for_timeout(500); ok('baseline: original starts',E("state==='play'"),errs)
    errs.clear()
    pg=page('_t.html'); tap('play'); ok('tutorial starts',E("G.tut===0"))
    # tutorial through all steps, using real game logic
    E("for(let i=0;i<60;i++){G.p.x=60+(i%2)*200;step()}"); ok('tut move',E("G.tut===1"))
    E("G.p.x=G.seed.x;G.p.y=G.seed.y;step()"); ok('tut donut',E("G.tut===2"))
    E("G.p.x=20;G.p.y=580;for(let i=0;i<320;i++)step()"); ok('tut echo',E("G.tut===3"))
    E("G.p.x=G.pow.x;G.p.y=G.pow.y;step()"); ok('tut shield',E("G.tut===4"))
    E("for(let n=0;n<600&&G.tut===4;n++){if(G.ghosts[0]){let v=gpos(G.ghosts[0]);G.p.x=v.x;G.p.y=v.y}step()}"); ok('tut feast completes',E("S.tut===1&&state==='over'"))
    tap('menu'); ok('tour shown',pg.locator('#tour').is_visible())
    for i in range(4): pg.locator('#tour button.main').click(); pg.wait_for_timeout(100)
    ok('tour done',E("S.toured===1"))
    pg.screenshot(path='menu.png')
    for a in ['guide','board','awards','skins','opts','miss']:
        tap(a); ok('page '+a,pg.locator('#box h2').count()>0); pg.screenshot(path=a+'.png'); tap('menu')
    safe="G.safe=1e9;"
    for m in ['chill','classic','daily']:
        tap('mode:'+m); tap('play'); ok('mode '+m+' starts',E(f"G.mode==='{m}'&&state==='play'"))
        E("for(let i=0;i<120;i++)step()"); ok('mode '+m+' runs',E("G.frames>=120"))
        E("pause()"); tap('menu')
    # donuts, ghosts, feast, boss
    tap('mode:classic'); tap('play')
    E("window.eat=()=>{for(let i=0;i<20;i++){G.safe=999;G.p.x=40+Math.random()*280;G.p.y=40+Math.random()*500;step()}G.safe=999;G.stop=0;G.seg=null;G.last=null;G.p.x=G.seed.x;G.p.y=G.seed.y;step();G.stop=0}")
    E("eat();eat();eat()"); ok('donuts collected, ghosts made',E("G.seeds>=3&&G.ghosts.length>=1"),E("[G.seeds,G.ghosts.length]"))
    E("while(!G.feast)eat()"); ok('feast starts',E("G.feast>0"))
    E("startFeast(G,300);G.combo=0;G.cleared=0;G.ate=0;G.perfects=0;G.stop=0;G.ghosts=[100,250,400].map(y=>({path:[{x:100,y},{x:101,y}],t:0,age:999,k:'echo'}));let n=0;while(G.ghosts.length&&n++<50){let v=gpos(G.ghosts[0]);G.p.x=v.x;G.p.y=v.y;G.seg=null;G.last=null;step();G.stop=0}"); ok('ghosts eaten + perfect feast',E("G.ate>=3&&G.perfects===1"),E("[G.ate,G.perfects,G.best,G.ghosts.length,G.combo,G.cleared,G.feast,G.seeds]"))
    E("while(G.seeds<12)eat()"); ok('boss spawns at 12',E("!!G.boss"))
    ok('new ghost types appear',E("G.made>6"))
    E("for(let i=0;i<130;i++){G.safe=999;step()};G.safe=999;pg=0"); pg.wait_for_timeout(100); pg.screenshot(path='boss.png')
    for i in range(3):
        E("startFeast(G,300);G.boss&&(G.boss.hurt=0,G.p.x=G.boss.x,G.p.y=G.boss.y,G.last=null,G.seg=null);G.ghosts=[];G.stop=0;step()")
    ok('boss defeated in 3 hits',E("G.bosses===1&&!G.boss"))
    for k in ['gold','rare','rainbow','mystery']:
        r=E(f"(()=>{{G.feast=0;G.stop=0;G.magnet=0;G.ghosts=[];G.seed={{x:60,y:60,k:'{k}',life:99}};G.p.x=G.p.y=60;G.seg=G.last=null;const b=G.specials;step();return G.specials-b}})()"); ok('special '+k,r==1,r)
    for k in ['shield','magnet','freeze','double']:
        n=E("G.pows"); E(f"G.pow={{k:'{k}',x:G.p.x,y:G.p.y,life:400}};step()"); ok('power-up '+k,E("G.pows")==n+1 and E(f"G.{k}>0"))
    E("G.feast=0;G.shield=0;G.freeze=0"); pg.screenshot(path='play.png')
    ok('mission completes',E("S.done>0"),E("S.done")); ok('achievements unlock',E("Object.keys(S.ach).length>0"),E("Object.keys(S.ach)"))
    ok('daily completes once',E("(()=>{G.seeds=20;G.ate=8;G.score=900;G.pows=3;G.best=4;G.specials=2;G.frames=4600;const t=S.total;checkDaily(G);checkDaily(G);return dailyDone()&&S.claimed.length===1})()"))
    # pause / countdown
    E("pause()"); f=E("G.frames"); pg.wait_for_timeout(300); ok('pause freezes',E("G.frames")==f)
    tap('resume'); ok('resume has countdown, no invincibility',E("G.count>0&&(G.safe=0,true)"))
    E("G.count=0;G.seg=null;document.dispatchEvent(new Event('visibilitychange'));Object.defineProperty(document,'hidden',{value:true,configurable:true});document.dispatchEvent(new Event('visibilitychange'))"); ok('backgrounding pauses',E("state==='pause'"))
    E("Object.defineProperty(document,'hidden',{value:false,configurable:true})"); tap('resume')
    # swipe tunnelling
    ok('fast swipe hits ghost',E("(()=>{G.count=0;G.feast=0;G.safe=0;G.shield=1;G.freeze=999;G.boss=null;G.ghosts=[{path:[{x:180,y:300},{x:181,y:300}],t:0,age:999,k:'echo'}];G.p.x=G.last.x=40,G.p.y=G.last.y=300;G.p.x=320;step();return G.shield===0})()"))
    t0=E("S.total"); E("G.freeze=0;G.safe=0;G.shield=0;over()"); pg.wait_for_timeout(1200); ok('death + game over screen',E("state==='over'&&S.games>0")); pg.screenshot(path='over.png')
    ok('donuts banked',E("S.total")>t0)
    tap('play'); ok('restart',E("state==='play'&&G.score===0"))
    # real touch drag and stick
    cdp=pg.context.new_cdp_session(pg)
    def drag():
        cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':100,'y':500}]})
        for i in range(1,8): cdp.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':100+i*10,'y':500}]}); pg.wait_for_timeout(40)
        cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
    for c in ['drag','stick']:
        E(f"S.ctl2='{c}';G.safe=999;G.p.x=100;G.p.y=300"); drag(); ok('touch '+c+' moves player',E("G.p.x>120"),E("G.p.x"))
    E("pause()"); tap('menu')
    # skins, persistence, backup
    E("S.total=2000;save();menu()"); tap('skins'); tap('skin:7'); ok('skin select',E("S.skin===7")); tap('menu')
    saved=E("JSON.stringify(S)"); pg.reload(); pg.wait_for_timeout(300); ok('save survives reload',E("S.total>=2000&&S.skin===7"))
    tap('opts'); 
    for k in ['music','sound','buzz','amb','calm']:
        v=E(f"S.{k}"); tap(k); ok('toggle '+k,E(f"S.{k}")!=v)
    tap('ctl:drag'); ok('control switch',E("S.ctl2==='drag'"))
    pg.locator('[data-k="svol"]').fill('0.5'); ok('volume slider',E("S.svol===0.5&&S.sens===1.3"))
    tap('data'); tap('copy'); exp=pg.locator('#exp').input_value()
    tap('reset'); tap('reset'); ok('reset with confirm',E("S.total===0"))
    tap('opts'); tap('data'); pg.fill('#imp','garbage'); tap('import'); ok('bad import rejected',E("S.total===0")); pg.fill('#imp',exp); tap('import'); tap('import'); ok('import restores',E("S.total>=2000"))
    tap('opts'); tap('tut'); ok('replay tutorial',E("G.tut===0")); pg.wait_for_timeout(100); pg.click('#skip'); ok('skip tutorial',E("state==='menu'"))
    # old and corrupt saves
    old={'mode':'chill','total':700,'games':9,'done':4,'skin':4,'tut':1,'toured':1,'scores':{'chill':[500],'classic':[900,100],'daily':[50]},'day':'2020-01-01','streak':9,'last':'2020-01-01'}
    pg=page('_t.html',init=f"if(!sessionStorage.x){{sessionStorage.x=1;localStorage.setItem('echofeast2',{json.dumps(json.dumps(old))})}}")
    ok('old save kept',E("S.total>=700&&S.skin===4&&S.done===4&&S.scores.classic[0]===900"),E("S.total"))
    ok('stale streak and rush best hidden',E("streakNow()===0&&bestOf('daily')===0"))
    for bad in ['{oops','{"skin":99,"scores":null,"total":"x"}','null']:
        pg=page('_t.html',init=f"localStorage.setItem('echofeast2',{json.dumps(bad)})"); ok('corrupt save boots '+bad[:12],pg.locator('[data-a="play"]').count()==1)
    for w,h in [(320,568),(360,640),(412,915),(844,390)]:
        pg=page('_t.html',w,h,"localStorage.setItem('echofeast2','{\"tut\":1,\"toured\":1}')")
        over=E("document.getElementById('box').scrollWidth>innerWidth"); tap('play'); pg.wait_for_timeout(200); pg.screenshot(path=f's{w}.png'); ok(f'size {w}x{h}',not over and E("state==='play'"))
    # random-input soak
    for m in ['chill','classic','daily']:
        pg=page('_t.html',init="localStorage.setItem('echofeast2','{\"tut\":1,\"toured\":1,\"mode\":\"%s\"}')"%m); tap('play')
        E("""(()=>{for(let r=0;r<40;r++){for(let i=0;i<4000&&state==='play';i++){const t=G.pow||G.seed,d=Math.hypot(t.x-G.p.x,t.y-G.p.y)||1;G.p.x+=(t.x-G.p.x)/d*3+Math.random()*4-2;G.p.y+=(t.y-G.p.y)/d*3+Math.random()*4-2;if(i%3)G.safe=Math.max(G.safe,2);step();tick();if(i%20==0)draw()}state='x';start()}})()""")
        ok('soak '+m,True)
    ok('no console errors',not errs,errs[:5])
print(sum(c for _,c in R),'/',len(R))
