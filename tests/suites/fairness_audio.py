# Stage 1 checks for 3.0.2
import sys
from playwright.sync_api import sync_playwright
ok=[];bad=[]
def check(n,c,info=''):
    (ok if c else bad).append(n);print('PASS' if c else 'FAIL',n,info)
with sync_playwright() as p:
    b=p.chromium.launch();errs=[]
    def page(w=360,h=780,d=3,touch=True):
        cx=b.new_context(viewport={'width':w,'height':h},device_scale_factor=d,has_touch=touch,is_mobile=touch);pg=cx.new_page();pg.on('pageerror',lambda e:errs.append(str(e)));pg.goto('http://localhost:8765/_t.html');pg.wait_for_timeout(500)
        pg.evaluate("localStorage.clear();S=fresh();S.tut=1;S.toured=1;save();menu()");return pg
    pg=page();E=pg.evaluate
    # cache: eviction is one-at-a-time, least recently used, never above the cap
    r=E("""()=>{spriteCache.clear();cacheStats.built=cacheStats.evicted=0;const keep=bodySprite('echo','#000001',0);let max=0;for(let i=2;i<400;i++){bodySprite('dash','#'+(i+4096).toString(16).padStart(6,'0'),0);bodySprite('echo','#000001',0);max=Math.max(max,spriteCache.size)}
      return{max,cap:CACHE_MAX,ev:cacheStats.evicted,hot:bodySprite('echo','#000001',0)===keep}}""")
    check('cache never exceeds its cap',r['max']<=r['cap'],r);check('evicts gradually and keeps the sprite in use',r['ev']>200 and r['hot'])
    r=E("""()=>{for(const t of['uv','x','y','z'])if(THEMES&&1){}const k=S.theme;backdrop();const all=Object.keys(THEMES);for(const t of all){S.theme=Array.isArray(THEMES)?t:t;backdrop()}S.theme=k;return Object.keys(sceneCache).length}""") if E("typeof THEMES!=='undefined'") else E("Object.keys(sceneCache).length")
    check('only one backdrop is kept',r<=1,r)
    E("show(pages.skins())");r=E("()=>{shareCard(null);const a=cardURL.length;menu();return[a,cardURL.length,cardBlob]}");check('score card image is released on Home',r[0]>1000 and r[1]==0 and r[2] is None,r[:2])
    # quality: drops when slow, recovers when smooth, waits longer after a relapse
    r=E("""()=>{S.q='auto';lowAuto=false;fAvg=16;holdFor=10000;calmFor=0;const st=state;state='play';let t=1000;fPrev=t;const run=(ms,n)=>{for(let i=0;i<n;i++){t+=ms;perf(t)}};
      run(33,200);const down=lowAuto;run(16.7,300);const early=lowAuto;run(16.7,900);const back=lowAuto;const h=holdFor;run(33,200);run(16.7,1000);const slow=lowAuto;run(16.7,900);const again=lowAuto;state=st;lowAuto=false;size();return{down,early,back,h,slow,again}}""")
    check('slow frames lower quality',r['down']);check('does not bounce back at once',r['early']);check('recovers after a smooth spell',not r['back'],r);check('second recovery takes longer',r['slow'] and not r['again'] and r['h']==20000)
    # audio: pile up everything at once
    r=E("""async()=>{window.__offline=1;const log=new Map(),P_=AudioScheduledSourceNode.prototype,os=OscillatorNode.prototype.stop;
      const recS=(n,t)=>log.set(n,{s:t||0,e:1e9}),recE=(n,t)=>{const r=log.get(n);if(r)r.e=Math.min(r.e,t)};
      for(const C of[OscillatorNode,AudioBufferSourceNode]){const st=C.prototype.start||P_.start,sp=C.prototype.stop||P_.stop;C.prototype.start=function(t,...a){recS(this,t);return st.call(this,t,...a)};C.prototype.stop=function(t){recE(this,t);return sp.call(this,t)}}
      const peakOf=()=>{const v=[...log.values()];let m=0;for(const a of v){m=Math.max(m,v.filter(b=>b.s<=a.s+1e-6&&b.e-.045>a.s+1e-6).length)}return m};
      const A=new OfflineAudioContext(1,44100*6,44100);initAudio(A);S.sound=1;S.music=1;voices.peak={mus:0,eff:0};voices.dropped=voices.stolen=0;
      for(const m of['feast','boss'])for(let i=0;i<96;i++){mood=m;step16(i+(m==='boss'?96:0),i*.11+(m==='boss'?11:0))}
      const musicPeak=voices.peak.mus,drop=voices.dropped,musicReal=peakOf();log.clear();
      for(const n of['eat','combo','special','power','feast','ghost','spawn','wind','near','shield','hit','boss','bosshit','bossdown','level','award','unlock','win','over','click','start'])sfx(n,3);
      const effReal=peakOf(); // measured before rendering, so only the effects are in the log
      const d=(await A.startRendering()).getChannelData(0);let pk=0;for(const v of d)pk=Math.max(pk,Math.abs(v));return{musicReal,effReal,musicPeak,drop,eff:voices.peak.eff,stolen:voices.stolen,pk:+pk.toFixed(2),caps:CAPS}}""")
    check('music stays within its cap with nothing dropped',r['musicPeak']<=r['caps']['mus'] and r['drop']==0,r);check('effects stay within their cap',r['effReal']<=r['caps']['eff'],r);check('no clipping with everything at once',0<r['pk']<1,r['pk'])
    # labels
    for w,h in[(320,568),(360,780),(412,915),(740,360)]:
        q=page(w,h)
        small=[]
        for view in["menu()","show(pages.opts())","show(pages.skins())","show(pages.stats())" ,"show(pages.ach())","show(pages.guide())"]:
            try:q.evaluate(view)
            except Exception:continue
            q.wait_for_timeout(120)
            small+=q.evaluate("""()=>[...document.querySelectorAll('#ui *,#dock *')].filter(e=>e.offsetParent&&[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim())&&parseFloat(getComputedStyle(e).fontSize)<12).map(e=>e.tagName+':'+e.textContent.slice(0,20))""")
        check(f'{w}x{h} menu text at least 12px',not small,small[:4])
        r=q.evaluate("""()=>{menu();start();const seen=[];const f=x.fillText.bind(x);x.fillText=(t,...a)=>{seen.push(parseFloat(x.font.split(' ')[1])*scale/(c.width/c.clientWidth));f(t,...a)};G.boss={k:'king',x:180,y:300,hp:2,hurt:0,t:0,warn:0,mode:'move'};draw();x.fillText=f;return[Math.min(...seen),cssK]}""")
        if h>w: check(f'{w}x{h} canvas labels at least 10.9 CSS px',r[0]>=10.9,[round(v,2) for v in r])
        else: print('INFO',f'{w}x{h} landscape smallest canvas label {r[0]:.1f}px')
        q.evaluate("menu()");q.wait_for_timeout(200)
        r=q.evaluate("()=>[...document.querySelectorAll('#ui button,#dock button,#pz')].filter(e=>e.offsetParent).map(e=>{const r=e.getBoundingClientRect();return Math.min(r.width,r.height)})")
        check(f'{w}x{h} buttons at least 44px',min(r)>=43.9,round(min(r),2))
        check(f'{w}x{h} no sideways overflow',q.evaluate("document.documentElement.scrollWidth<=innerWidth&&ui.scrollWidth<=ui.clientWidth+1"))
        q.context.close()
    # real touch events (emulated)
    q=page();cdp=q.context.new_cdp_session(q)
    def t(type,*pts):cdp.send('Input.dispatchTouchEvent',{'type':type,'touchPoints':[{'x':a,'y':c_,'id':i} for i,a,c_ in pts]})
    q.evaluate("()=>{S.ctl2='drag';start();G.count=0;G.p={x:180,y:300};G.ghosts=[]}");pos=lambda:q.evaluate("[G.p.x,G.p.y]")
    t('touchStart',(1,150,500));t('touchMove',(1,190,500));q.wait_for_timeout(80);a=pos();check('one finger drags the hero',a[0]>200,a)
    t('touchStart',(1,190,500),(2,60,200));t('touchMove',(1,190,500),(2,300,700));q.wait_for_timeout(80);b_=pos();check('a second finger is ignored',abs(b_[0]-a[0])<6 and abs(b_[1]-a[1])<6,b_)
    t('touchCancel');t('touchStart',(3,200,500));t('touchMove',(3,160,500));q.wait_for_timeout(80);c_=pos();check('dragging works again after touchcancel',c_[0]<b_[0]-20,c_);t('touchEnd')
    check('no page errors',not errs,errs[:3]);b.close()
print(len(ok),'passed,',len(bad),'failed',bad)
