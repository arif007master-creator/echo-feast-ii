# renders every effect through the real output chain and measures peak and length
import subprocess,base64,re
from playwright.sync_api import sync_playwright
names=['click','start','eat','combo','special','power','feast','reversal','ghost','chomp','spawn','wind','tick','near','rare','dare','shield','hit','boss','bosshit','bossdown','level','award','unlock','perfect','win','over','warn','record']
with sync_playwright() as pw:
    b=pw.chromium.launch();pg=b.new_page();pg.goto('http://localhost:8765/_t.html');pg.wait_for_timeout(600)
    r=pg.evaluate("""async names=>{window.__offline=1;S.sound=1;S.music=0;S.vol=1;S.svol=1;const out={};
     const render=async(fn,len)=>{const o=new OfflineAudioContext(1,44100*len,44100);const old=ac;initAudio(o);lastSfx={};state='menu';G=null;fn();const d=(await o.startRendering()).getChannelData(0);ac=old;let pk=0,last=0;for(let i=0;i<d.length;i++){const v=Math.abs(d[i]);if(v>pk)pk=v;if(v>.006)last=i}return{peak:+(20*Math.log10(pk||1e-6)).toFixed(1),secs:+(last/44100).toFixed(2)}};
     for(const n of names)out[n]=await render(()=>sfx(n,2),3.5);
     for(const k of Object.keys(VOX))out['voice '+k]=await render(()=>babble(k,'For my next trick, applause please'),2);
     out['all at once']=await render(()=>{for(const n of names){lastSfx={};sfx(n,2)}},3.5);return out}""",names)
    for k,v in r.items(): print(f"{k:14} peak {v['peak']:6} dBFS  {v['secs']} s")
    # a mixed minute of play-like audio for loudness
    d=pg.evaluate("""async()=>{const o=new OfflineAudioContext(1,44100*30,44100);S.music=1;S.mvol=1;initAudio(o);lastSfx={};state='play';G={mode:'classic',boss:null,feast:0,ghosts:[],p:{x:0,y:0},frames:0};beat=64;nextT=0;mood='classic';
      const ev=[[2,'eat'],[4,'spawn'],[5,'eat'],[8,'reversal'],[9,'chomp'],[10,'chomp'],[11,'perfect'],[15,'near'],[18,'boss'],[21,'dare'],[25,'over']];ev.forEach(([t,n])=>o.suspend(t).then(()=>{lastSfx={};sfx(n,2);o.resume()}));
      schedule(24);const d=(await o.startRendering()).getChannelData(0);const i16=new Int16Array(d.length);d.forEach((v,i)=>i16[i]=Math.max(-1,Math.min(1,v))*32767);let s='';const u=new Uint8Array(i16.buffer);for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode(...u.subarray(i,i+8192));state='menu';G=null;return btoa(s)}""")
    open('v3/mix31.raw','wb').write(base64.b64decode(d));b.close()
o=subprocess.run(['ffmpeg','-hide_banner','-nostats','-f','s16le','-ar','44100','-ac','1','-i','v3/mix31.raw','-af','ebur128=peak=true:framelog=quiet','-f','null','-'],capture_output=True,text=True).stderr
print(o[o.index('Summary'):])
