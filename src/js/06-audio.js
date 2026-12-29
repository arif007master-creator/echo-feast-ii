// ===== audio: original synthwave score and effects, generated live (no audio files) =====
const calm=()=>S.calm;
let bus=null,nextT=0,beat=0,mood='menu',lastSfx={};
function initAudio(ctx){ac=ctx;const comp=ac.createDynamicsCompressor();comp.threshold.value=-14;comp.ratio.value=6;const loud=ac.createGain(),lid=ac.createWaveShaper(),cur=new Float32Array(2049);for(let i=0;i<2049;i++){const v=i/1024-1,a=Math.abs(v);cur[i]=Math.sign(v)*(a<.6?a:.6+.28*Math.tanh((a-.6)/.28))}loud.gain.value=4.2;lid.curve=cur;comp.connect(loud);loud.connect(lid);lid.connect(ac.destination);
 const master=ac.createGain(),mus=ac.createGain(),eff=ac.createGain(),dl=ac.createDelay(1),fb=ac.createGain(),wet=ac.createGain();
 master.connect(comp);mus.connect(master);eff.connect(master);dl.delayTime.value=.27;fb.gain.value=.33;wet.gain.value=.3;dl.connect(fb);fb.connect(dl);dl.connect(wet);wet.connect(mus);
 const nb=ac.createBuffer(1,ac.sampleRate,ac.sampleRate),d=nb.getChannelData(0);let a=7;for(let i=0;i<d.length;i++){a=a*16807%2147483647;d[i]=a/1073741824-1}
 bus={master,mus,eff,dl,nb};voices.live=[];levels();nextT=0}
function levels(){if(!bus)return;const set=(n,v)=>n.gain.value=v;set(bus.master,S.vol);set(bus.mus,S.music?S.mvol:0);set(bus.eff,S.sound?S.svol:0)}
function wake(){try{if(!ac||ac.state==='closed'){const A=window.AudioContext||window.webkitAudioContext;initAudio(new A())}if(ac.state!=='running'&&!document.hidden)ac.resume()}catch(e){}}
// at most this many notes sound at once; music skips a note, effects cut the oldest
const CAPS={mus:28,eff:14},voices={live:[],peak:{mus:0,eff:0},dropped:0,stolen:0};
function claim(kind,t,end){voices.live=voices.live.filter(v=>v.end>ac.currentTime);const same=voices.live.filter(v=>v.kind===kind&&v.t<end&&v.end>t);let peak=0;
 // check every moment inside this note at which the number of voices can rise
 for(const at of[t,...same.filter(v=>v.t>t).map(v=>v.t).sort((a,b)=>a-b)]){const on=same.filter(v=>v.t<=at&&v.end>at);
  while(on.length>=CAPS[kind]){if(kind==='mus'){voices.dropped++;return null}const v=on.reduce((a,b)=>b.t<a.t?b:a),p=v.g.gain;
   if(p.cancelAndHoldAtTime)p.cancelAndHoldAtTime(at);else p.cancelScheduledValues(at);p.setTargetAtTime(.0001,at,.006);v.s.stop(at+.04);v.end=at;voices.stolen++;on.splice(on.indexOf(v),1)}
  peak=Math.max(peak,on.length+1)}
 voices.peak[kind]=Math.max(voices.peak[kind],peak);const n={kind,t,end};voices.live.push(n);return n}
// one synth note: f start pitch, to glide target, lp low-pass, echo send
function voice(o){const t=o.t??ac.currentTime,d=o.d||.15,slot=claim(o.out===bus.mus?'mus':'eff',t,t+d+.05);if(!slot)return;const s=ac.createOscillator(),g=ac.createGain();s.type=o.w||'triangle';if(!o.out&&!o.det)o={...o,det:(Math.random()-.5)*14};s.frequency.setValueAtTime(o.f,t);if(o.to)s.frequency.exponentialRampToValueAtTime(o.to,t+d);if(o.det)s.detune.value=o.det;
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(o.v||.1,t+(o.a||.006));g.gain.exponentialRampToValueAtTime(.0001,t+d);
 let n=s;if(o.lp){const fl=ac.createBiquadFilter();fl.type='lowpass';fl.frequency.setValueAtTime(o.lp,t);if(o.lpto)fl.frequency.exponentialRampToValueAtTime(o.lpto,t+d);s.connect(fl);n=fl}
 n.connect(g);g.connect(o.out||bus.eff);if(o.echo)g.connect(bus.dl);slot.s=s;slot.g=g;s.start(t);s.stop(t+d+.05)}
function hiss(o){const t=o.t??ac.currentTime,d=o.d||.1,slot=claim(o.out===bus.mus?'mus':'eff',t,t+d+.02);if(!slot)return;const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=bus.nb;s.loop=true;f.type=o.type||'highpass';f.frequency.setValueAtTime(o.f||6000,t);if(o.to)f.frequency.exponentialRampToValueAtTime(o.to,t+d);
 g.gain.setValueAtTime(o.v||.1,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(f);f.connect(g);g.connect(o.out||bus.eff);slot.s=s;slot.g=g;s.start(t,(t*7.31)%.5);s.stop(t+d+.02)}
const hz=m=>440*2**((m-69)/12);
function sfx(name,n=0){if(!bus||!S.sound||(ac.state!=='running'&&!window.__offline))return;const t=ac.currentTime;if(t-(lastSfx[name]||-1)<.035)return;lastSfx[name]=t;
 if(['feast','reversal','perfect','boss','bossdown','level','award','win','over','hit'].includes(name)){const m=bus.mus.gain,v=S.music?S.mvol:0;if(m.setTargetAtTime){m.cancelScheduledValues(t);m.setTargetAtTime(v*.35,t,.03);m.setTargetAtTime(v,t+.6,.25)}}
 const seq=(ms,w='square',gap=.07,v=.07,d=.18)=>ms.forEach((m,i)=>voice({f:hz(m),w,t:t+i*gap,d,v,lp:4200,echo:1}));
 const pent=[0,3,5,7,10,12,15,17,19,22,24];
 switch(name){
 case'click':voice({f:720,to:1080,d:.05,v:.07,w:'sine'});hiss({d:.02,v:.03});break;
 case'start':seq([57,64,69,76],'sawtooth',.06,.06,.25);hiss({f:400,to:9000,d:.4,v:.05});break;
 case'eat':{const m=69+pent[n%pent.length];voice({f:hz(m),to:hz(m+12),d:.09,v:.11,w:'square',lp:3500});voice({f:hz(m+12),t:t+.05,d:.12,v:.08,w:'sine',echo:1});hiss({d:.03,v:.05})}break;
 case'combo':seq([72+n,76+n,79+n,84+n],'square',.045,.06);break;
 case'special':seq([81,85,88,93,97],'triangle',.055,.09,.3);break;
 case'power':voice({f:220,to:880,d:.28,v:.09,w:'sawtooth',lp:600,lpto:6000});seq([76,83,88],'sine',.08,.08);break;
 case'feast':voice({f:110,to:440,d:.45,v:.11,w:'sawtooth',lp:300,lpto:5000});seq([69,73,76,81,85],'square',.07,.05,.25);hiss({f:800,to:10000,d:.5,v:.07});break;
 case'ghost':{const m=60+pent[Math.min(n,10)];voice({f:hz(m+19),to:hz(m),d:.16,v:.1,w:'square',lp:2800});voice({f:hz(m+24),t:t+.08,d:.16,v:.08,echo:1});hiss({type:'bandpass',f:2000,to:300,d:.14,v:.12});voice({f:150,to:50,d:.12,v:.18,w:'sine'})}break;
 case'spawn':voice({f:180,to:520,d:.22,v:.045,w:'sine',echo:1});break;
 case'wind':voice({f:300,to:900,d:.5,v:.05,w:'sawtooth',lp:900,lpto:3000});break;
 case'tick':voice({f:1320,d:.05,v:.05,w:'square',lp:3000});break;
 case'near':{const p=2**(Math.min(Math.max(n-1,0),5)/6);hiss({type:'bandpass',f:5000,to:900,d:.16,v:.24});voice({f:1500*p,to:2100*p,d:.09,v:.09,w:'sine'})}break;
 case'warn':{const f=hz(81+n*3);voice({f,d:.07,v:.09,w:'square',lp:3200});voice({f,t:t+.09,d:.09,v:.07,w:'square',lp:3200})}break;
 case'record':seq([76,81,85,88],'triangle',.065,.1,.28);hiss({t:t+.2,f:7000,d:.25,v:.035});break;
 case'shield':voice({f:900,to:200,d:.35,v:.12,w:'square',lp:2500});hiss({d:.25,v:.1,f:3000});break;
 case'hit':voice({f:160,to:40,d:.3,v:.3,w:'sine'});hiss({type:'lowpass',f:2500,to:200,d:.25,v:.2});break;
 case'boss':[0,.32,.64].forEach(o=>{voice({f:hz(33),t:t+o,d:.3,v:.16,w:'sawtooth',lp:700});voice({f:hz(39),t:t+o,d:.3,v:.09,w:'sawtooth',lp:900})});hiss({type:'lowpass',f:200,to:3000,d:.9,v:.12});break;
 case'bosshit':voice({f:400,to:60,d:.25,v:.2,w:'square',lp:1500});hiss({type:'bandpass',f:1200,d:.2,v:.2});break;
 case'bossdown':hiss({type:'lowpass',f:6000,to:80,d:1,v:.25});voice({f:220,to:30,d:.8,v:.2,w:'sawtooth',lp:1000});seq([69,72,76,81,84,88],'square',.11,.07,.4);break;
 case'level':seq([64,69,73,76,81],'sawtooth',.09,.06,.4);break;
 case'award':seq([79,86,91],'triangle',.09,.1,.35);break;
 case'unlock':seq([72,79,76,84],'sine',.08,.11,.3);hiss({f:7000,d:.3,v:.04});break;
 case'win':seq([69,73,76,81,76,81,85],'square',.12,.06,.35);break;
 case'over':voice({f:620,to:90,d:.16,v:.16,w:'sine'});[[55,0,.26],[54,.3,.26],[53,.6,.26],[50,.9,.45]].forEach(([m,o,d])=>{voice({f:hz(m),to:hz(m-(d>.4?3:.5)),t:t+.18+o,d,a:.03,v:.075,w:'sawtooth',lp:500,lpto:1700});voice({f:hz(m+12),to:hz(m+12-(d>.4?3:.5)),t:t+.18+o,d,a:.03,v:.03,w:'square',lp:1200})});break;
 case'reversal':voice({f:880,to:55,d:.22,v:.14,w:'sawtooth',lp:3000,lpto:300});hiss({type:'lowpass',f:6000,to:200,d:.2,v:.12});voice({f:55,to:220,t:t+.2,d:.3,v:.2,w:'sine'});[57,64,69,73].forEach(m=>voice({f:hz(m),t:t+.22,d:.5,v:.035,w:'sawtooth',lp:900,lpto:5000}));[81,85,88,93].forEach((m,i)=>voice({f:hz(m),t:t+.26+i*.055,d:.2,v:.05,w:'square',lp:4200,echo:1}));break;
 case'chomp':{const p=1+Math.min(n,8)*.07;hiss({type:'bandpass',f:1400*p,to:500,d:.05,v:.26});hiss({t:t+.07,type:'bandpass',f:1000*p,to:350,d:.06,v:.21});voice({f:900*p,to:1900*p,t:t+.02,d:.09,v:.04,w:'sine'});voice({f:1900*p,to:700*p,t:t+.11,d:.1,v:.035,w:'sine'})}break;
 case'perfect':[72,76,79,84].forEach((m,i)=>voice({f:hz(m),t:t+i*.09,d:.16,v:.08,w:'square',lp:4200,echo:1}));[72,76,79,84,88].forEach(m=>voice({f:hz(m),t:t+.4,a:.02,d:.8,v:.04,w:'triangle',echo:1}));hiss({t:t+.4,type:'highpass',f:6000,d:.6,v:.05});voice({f:140,to:45,t:t+.4,d:.25,v:.18,w:'sine'});break;
 case'rare':[96,91,98,103].forEach((m,i)=>voice({f:hz(m),t:t+i*.06,d:.22,v:.035,w:'sine',echo:1}));break;
 case'dare':voice({f:200,to:1400,d:.14,v:.09,w:'sawtooth',lp:2500});[84,91,96].forEach((m,i)=>voice({f:hz(m),t:t+.1+i*.05,d:.2,v:.06,w:'square',lp:4000,echo:1}));break;
 }}
// old call sites: fx(frequency,seconds,vibration)
function fx(f,t=.09,v=0){if(S.buzz&&v)try{navigator.vibrate(v)}catch(e){}}
// music: 16 steps a bar, eight-bar phrases in two alternating sections
const SONG={menu:{bpm:84,drum:0},chill:{bpm:96,drum:1},classic:{bpm:112,drum:2},hot:{bpm:120,drum:3},win:{bpm:120,drum:1},over:{bpm:72,drum:0},daily:{bpm:128,drum:2},feast:{bpm:128,drum:3},boss:{bpm:136,drum:3}};
const CHORDS={c:[[38,0,3,7],[38,0,3,7],[41,0,4,7],[43,0,4,7],[36,0,4,7],[36,0,4,7],[40,0,4,7],[40,0,4,7]],a:[[45,0,3,7],[41,0,4,7],[48,0,4,7],[43,0,4,7],[45,0,3,7],[41,0,4,7],[38,0,3,7],[40,0,4,7]],b:[[41,0,4,7],[43,0,4,7],[40,0,3,7],[45,0,3,7],[38,0,3,7],[43,0,4,7],[48,0,4,7],[40,0,4,7]],boss:[[38,0,3,6],[38,0,3,7],[39,0,4,7],[38,0,3,7],[36,0,3,7],[38,0,3,6],[39,0,4,7],[37,0,3,6]]};
const ARPS=[[0,1,2,1,3,1,2,1],[0,2,1,3,2,1,3,2],[3,2,1,0,1,2,3,2],[0,0,2,1,3,3,2,1]];
const HOOKS=[[12,-1,-1,10,-1,7,-1,-1,12,-1,15,-1,-1,10,7,-1],[7,-1,10,-1,12,-1,-1,-1,15,14,12,-1,10,-1,-1,-1],[19,-1,-1,-1,17,-1,15,-1,12,-1,-1,10,-1,12,-1,-1]];
function step16(i,t){const m=mood,s=i%16,bar=Math.floor(i/16),sec=Math.floor(bar/8),name=m==='boss'?'boss':sec%4===3?'c':sec%4===2?'b':'a',ch=CHORDS[name][bar%8],root=ch[0],dr=SONG[m].drum,out=bus.mus,len=60/SONG[m].bpm/4;
 if(m==='win'||m==='over'){const tune=m==='win'?[69,73,76,81,-1,76,81,85,88,-1,85,81,83,85,88,-1]:[76,-1,-1,74,-1,-1,72,-1,71,-1,-1,69,-1,-1,-1,-1],nt=tune[(Math.floor(i/(m==='win'?1:2)))%16];
  if(nt>0&&(m==='win'||i%2===0))voice({f:hz(nt),w:m==='win'?'square':'triangle',t,d:len*(m==='win'?1.8:5),v:.06,lp:3000,out,echo:1});if(s===0)for(const k of(m==='win'?[57,61,64]:[45,52,57]))voice({f:hz(k),w:'sawtooth',t,a:.2,d:len*15,v:.025,lp:800,out});if(m==='win'&&s%4===0)voice({f:140,to:42,t,d:.17,v:.16,w:'sine',out});return}
 if(s%4<2&&G&&G.ghosts&&state==='play'&&!G.feast&&threat(G)<62){voice({f:s%4?52:64,to:38,t,d:.13,v:s%4?.11:.17,w:'sine',out});if(s%4===0)voice({f:hz(root+37),t,d:.04,v:.018,w:'square',lp:2500,out})}
 if(dr>=1&&bar%8===7&&s>=12)hiss({type:'bandpass',f:900+(s-12)*500,t,d:.09,v:.07,out});
 if(dr>=1&&bar%8===7&&s===0)hiss({type:'bandpass',f:300,to:5000,t,d:len*16,v:.03,out});
 if(dr>=1&&bar%8===0&&s===0&&bar)hiss({type:'highpass',f:4000,t,d:1.1,v:.05,out});
 if(m==='boss'&&G&&G.boss){const riff={king:[0,-1,0,3,-1,0,6,-1],queen:[12,15,19,15,12,-1,11,-1],warden:[0,12,-1,0,12,-1,7,-1]}[G.boss.k],nt=riff[s%8];if(nt>=0)voice({f:hz(root+12+nt),w:G.boss.k==='queen'?'triangle':'square',t,d:len*1.4,v:.035,lp:G.boss.hp<3?3200:1600,out})}
 if(m==='feast'&&s%2===0){const sparkle=[0,4,7,12,7,4,12,16][(s/2+bar*3)%8];voice({f:hz(69+sparkle),w:'triangle',t,d:len*1.5,v:.03,lp:5000,out,echo:1})}
 const note=k=>root+24+(k===3?12:ch[k+1]);if(S.amb&&s===0)hiss({type:'lowpass',f:350,to:1100,t,d:len*16,v:.025,out});
 if(s===0)for(const k of[1,2,3])for(const det of[-7,7])voice({f:hz(root+12+ch[k]),w:'sawtooth',det,t,a:len*3,d:len*17,v:.014,lp:m==='menu'?900:1500,out});
 if(dr>=1&&(dr>1?s%4===0:s%8===0))voice({f:140,to:42,t,d:.17,v:dr>1?.2:.13,w:'sine',out});
 if(dr>=2&&s%8===4){hiss({type:'bandpass',f:1900,t,d:.13,v:.09,out});voice({f:190,to:120,t,d:.08,v:.05,out})}
 if(dr>=1&&s%(dr>2?1:2)===(dr>2?0:0))hiss({t,d:s%4===2?.07:.025,v:s%4===2?.04:.018,f:8000,out});
 if(dr===0?s%8===0:s%2===0){const oct=dr>2&&s%4===2?12:0;voice({f:hz(root+oct),w:dr===0?'sine':'sawtooth',t,d:dr===0?len*7:len*1.7,v:dr===0?.1:.085,lp:m==='boss'?900:520,lpto:180,out})}
 if(s%(dr===0?4:dr>2?1:2)===0&&!(sec%4===0&&bar%8<2&&dr<3)){const k=ARPS[sec%4][Math.floor(s/(dr>2?1:2))%8];voice({f:hz(note(k)),w:m==='boss'?'square':'triangle',t,d:dr===0?.5:.14,v:dr===0?.045:.038,lp:3200,out,echo:1})}
 if(dr>=1&&(sec%2===1||dr>2)){const h=HOOKS[sec%3][(s+(bar%2)*8)%16];if(h>=0&&bar%4!==3)voice({f:hz(root+24+(h===10&&ch[2]===4?11:h===15&&ch[2]===4?16:h)),w:'square',t,d:len*2.6,v:.026,lp:2400,out,echo:1})}}
function schedule(until){while(nextT<until){if(beat%8===0)mood=wanted();step16(beat++,nextT);nextT+=60/(SONG[mood].bpm+(mood==='boss'&&G&&G.boss?(3-G.boss.hp)*8:0))/4}}
let stingEnd=0;
const wanted=()=>state==='over'&&G&&ac.currentTime<stingEnd?(G.record?'win':'over'):state!=='play'&&state!=='pause'&&state!=='dying'||!G?'menu':G.boss?'boss':G.feast?'feast':G.mode==='classic'&&G.ghosts&&G.ghosts.length>=8?'hot':G.mode;
function music(){if(!ac||!bus||ac.state!=='running')return;if(document.hidden||state==='pause'||state==='dying'||!S.music||!S.mvol||!S.vol){nextT=0;return}
 if(nextT<ac.currentTime){nextT=ac.currentTime+.06;mood=wanted()}schedule(ac.currentTime+.18)}
document.addEventListener('visibilitychange',()=>{if(!ac)return;try{if(document.hidden)ac.suspend();else ac.resume()}catch(e){}});
addEventListener('pointerdown',wake);
