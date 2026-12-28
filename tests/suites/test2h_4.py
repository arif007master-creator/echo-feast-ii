import json,base64,wave,struct
from playwright.sync_api import sync_playwright
R=[]
def ok(n,c,info=''): R.append(c); print('PASS' if c else 'FAIL',n,info)
with sync_playwright() as p:
    br=p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required']);errs=[]
    def page(store=None,w=390,h=780):
        ctx=br.new_context(viewport={'width':w,'height':h},has_touch=True,is_mobile=True,device_scale_factor=2)
        if store: ctx.add_init_script(f"if(!localStorage.getItem('seeded')){{localStorage.setItem('seeded',1);localStorage.setItem('echofeast2',{json.dumps(json.dumps(store))})}}")
        pg=ctx.new_page();pg.on('pageerror',lambda e:errs.append(str(e)+' | '+str(e.stack)[:300]));pg.on('console',lambda m:errs.append(m.text) if m.type=='error' else None)
        pg.goto('http://localhost:8765/_t.html');pg.wait_for_timeout(600);return pg
    def tap(a,i=0): pg.wait_for_timeout(330);pg.locator(f'#ui [data-a="{a}"]').nth(i).click()
    old={'v':3,'total':700,'games':9,'done':4,'skin':4,'tut':1,'toured':1,'scores':{'chill':[500],'classic':[900],'daily':[]}}
    pg=page(old);E=pg.evaluate
    ok('fonts embedded and loaded',E("document.fonts.check('800 20px Display')&&[...document.fonts].filter(f=>f.status==='loaded').length>=2"))
    ok('v3 save keeps level',E("lvOf(S.xp)===Math.floor(Math.sqrt(700/20))+1&&S.total>=700"),E("[S.total,S.xp,lvOf(S.xp)]"))
    ok('pre-upgrade copy kept',E("!!localStorage.getItem('echofeast2.before-v4')"))
    pg.screenshot(path='n-menu.png')
    ok('daily goals fit their modes',E("DAILY.every(c=>!(c[0]==='secs'&&c[1]>=60&&(!c[3]||c[3].includes('daily'))))"))
    ok('75s daily does not count in Rush, counts in Classic',E("""(()=>{const L=DAILY2,i=L.findIndex(c=>c[0]==='secs');let d;for(let k=1;k<20;k++){d='2030-01-'+String(k).padStart(2,'0');if(dayNo(d)%L.length===i)break}const g={day:d,mode:'daily',frames:5000};checkDaily(g);const a=dailyDone(d);g.mode='classic';state='x';G={};checkDaily(g);const b=dailyDone(d);S.claimed=[];G=null;state='menu';return !a&&b})()"""))
    ok('mission targets capped',E("Array.from({length:600},(_,i)=>mission(i)).every(m=>!(m.s==='best'&&m.n>6||m.s==='secs'&&m.n>150))"))
    ok('weekly pays once',E("""(()=>{const g={day:today(),ate:9999,seeds:9999,bosses:99,score:99999,perfects:99,closes:999,specials:99};const t=S.total;const a=addWeekly(g),b=addWeekly(g);return a===1&&b===0&&S.total===t+100})()"""))
    ok('streak not paid again after clock rollback',E("(()=>{S.last='2999-01-01';S.streak=3;const t=S.total;start();const r=S.total===t;pause();return r})()")); tap('menu')
    w0=E("wallet()");tap('skins');tap('col:trail');tap('buy:comet');ok('buy trail',E("S.own.includes('comet')")and E("wallet()")==w0-150)
    tap('equip:trail:comet');ok('equip trail',E("S.trail==='comet'"));tap('col:theme');tap('buy:abyss');tap('equip:theme:abyss');ok('buy + equip theme',E("S.theme==='abyss'"))
    w1=E("wallet()");ok('no double charge',E("buy('abyss')===false") and E("wallet()")==w1)
    ok('earned-only items cannot be bought',E("buy('prism')===false&&buy('royal')===false"))
    ok('seasonal free in December',E("S.own.includes('frost')") or E("!['12','01'].includes(today().slice(5,7))"))
    ok('characters unaffected by spending',E("S.total>=700"));pg.screenshot(path='n-shop.png');tap('menu')
    pg.reload();pg.wait_for_timeout(500);ok('purchases survive reload',E("S.theme==='abyss'&&S.trail==='comet'&&S.spent===350"),E("[S.theme,S.trail,S.spent,S.own,S.total]"))
    tap('play')
    E("""window.run=(n)=>{for(let i=0;i<n&&state==='play';i++){const t=G.pow||G.seed,d=Math.hypot(t.x-G.p.x,t.y-G.p.y)||1;G.p.x+=(t.x-G.p.x)/d*Math.min(3.4,d);G.p.y+=(t.y-G.p.y)/d*Math.min(3.4,d);G.safe=Math.max(G.safe,2);step();tick()}}""")
    E("run(1500)");ok('donut streak multiplier builds',E("G.chain>=1&&G.score>G.seeds*10"),E("[G.seeds,G.score,G.chain]"))
    E("G.safe=0");pg.wait_for_timeout(100);pg.screenshot(path='n-play.png')
    E("G.safe=0;G.shield=0;G.record=1;over()");pg.wait_for_timeout(1300);ok('XP granted on game over',E("G.xp>0&&state==='over'"),E("[G.xp,G.up]"));pg.screenshot(path='n-over.png')
    tap('card');pg.wait_for_timeout(500);ok('score card renders',E("cardURL.length>20000&&!!cardBlob"));open('card.png','wb').write(base64.b64decode(E("cardURL").split(',')[1]))
    with pg.expect_download() as d: tap('savecard')
    ok('score card downloads',d.value.suggested_filename=='echo-feast-score.png');tap('menu')
    # rush ends on time with final rush
    tap('mode:daily');tap('play');E("while(G.frames<3010&&state==='play')run(1)");ok('final rush doubles',E("G.double>0"));E("while(state==='play')run(1)");pg.wait_for_timeout(1000);ok('rush ends at 60s',E("state==='over'&&G.frames===3600"),E("[G.seeds,G.ate,G.best]"))
    # achievability: invulnerable bot, straight lines, 3.4px/step
    stats=E("""(()=>{const out={};for(const m of['chill','classic','daily']){S.mode=m;state='x';start();let best=0;for(let i=0;i<(m==='daily'?3599:4600)&&state==='play';i++){const gh=G.feast&&G.ghosts[0]?gpos(G.ghosts[0]):null;const t=gh||G.pow||G.seed,d=Math.hypot(t.x-G.p.x,t.y-G.p.y)||1;G.p.x+=(t.x-G.p.x)/d*Math.min(3.4,d);G.p.y+=(t.y-G.p.y)/d*Math.min(3.4,d);G.safe=9;step();tick()}out[m]={seeds:G.seeds,ate:G.ate,best:G.best,pows:G.pows,specials:G.specials,score:G.score}}state='x';return out})()""")
    print(stats); ok('bot reaches daily goals in every mode',all(v['seeds']>=20 and v['ate']>=8 and v['best']>=4 and v['pows']>=3 and v['score']>=900 for v in stats.values()))
    # long session
    cdp=pg.context.new_cdp_session(pg);cdp.send('HeapProfiler.collectGarbage');h0=cdp.send('Runtime.getHeapUsage')['usedSize']
    lens=E("""(()=>{let m=[0,0,0];for(let r=0;r<150;r++){state='x';start();for(let i=0;i<1500&&state==='play';i++){const t=G.seed;G.p.x+=Math.sign(t.x-G.p.x)*3;G.p.y+=Math.sign(t.y-G.p.y)*3;if(i%2)G.safe=9;step();tick();if(i%50===0)draw()}m=[Math.max(m[0],G.ghosts.length),Math.max(m[1],G.bits.length),Math.max(m[2],G.path.length)]}state='x';return m})()""")
    cdp.send('HeapProfiler.collectGarbage');h1=cdp.send('Runtime.getHeapUsage')['usedSize']
    ok('150-run session stays bounded',lens[0]<=16 and lens[1]<600 and lens[2]<=600 and h1-h0<15e6,[lens,round((h1-h0)/1e6,1)])
    # audio: render offline and measure
    pg=page(old);E=pg.evaluate
    res=E("""(async()=>{window.__offline=1;const out={};for(const m of['menu','classic','feast','boss','sfx']){const o=new OfflineAudioContext(1,22050*(m==='sfx'?8:20),22050);const old=ac;initAudio(o);lastSfx={};
      if(m==='sfx'){const names=['click','start','eat','power','feast','ghost','shield','boss','bossdown','level','award','unlock','win','over'];names.forEach((n,i)=>o.suspend(i*.5+.05).then(()=>{sfx(n,2);o.resume()}))}
      else{state=m==='menu'?'menu':'play';G=m==='menu'?null:{mode:'classic',boss:m==='boss'?{k:'warden',hp:2}:null,feast:m==='feast'};beat=m==='menu'?0:128;nextT=0;mood=wanted();schedule(20);state='menu';G=null}
      const b=await o.startRendering(),d=b.getChannelData(0);let pk=0,sq=0;for(const v of d){pk=Math.max(pk,Math.abs(v));sq+=v*v}out[m]=[+pk.toFixed(2),+Math.sqrt(sq/d.length).toFixed(3)];
      if(m!=='sfx'){const i16=new Int16Array(d.length);d.forEach((v,i)=>i16[i]=Math.max(-1,Math.min(1,v))*32767);let s='';const u=new Uint8Array(i16.buffer);for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode(...u.subarray(i,i+8192));out['pcm_'+m]=btoa(s)}}
      state='menu';G=null;return out})()""")
    pcm=b''
    for m in ['menu','classic','feast','boss']: pcm+=base64.b64decode(res.pop('pcm_'+m))
    with wave.open('preview.wav','wb') as f: f.setnchannels(1);f.setsampwidth(2);f.setframerate(22050);f.writeframes(pcm)
    ok('music and effects are audible and do not clip',all(pk<0.99 and rms>0.005 for pk,rms in res.values()),res)
    pg=page(old);E=pg.evaluate;pg.mouse.click(5,5);pg.wait_for_timeout(500)
    ok('audio starts after first tap',E("ac&&ac.state==='running'&&beat>0"))
    E("S.vol=0;levels()");ok('master mute',E("bus.master.gain.value===0"))
    E("Object.defineProperty(document,'hidden',{value:true,configurable:true});document.dispatchEvent(new Event('visibilitychange'))");pg.wait_for_timeout(300);ok('audio suspends in background',E("ac.state==='suspended'"))
    for w,h in [(320,568),(360,640)]:
        pg=page(old,w,h);bad=pg.evaluate("[...document.querySelectorAll('#box button,#box .card')].filter(b=>b.scrollWidth>b.clientWidth+1).map(b=>b.textContent.slice(0,30))");ok(f'no clipped text {w}',not bad,bad);pg.screenshot(path=f'n-{w}.png')
    ok('no console errors',not errs,errs[:4])
print(sum(R),'/',len(R))
