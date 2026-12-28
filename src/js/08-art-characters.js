// ===== scenery, trails and effects =====
let fAvg=16,fPrev=0,calmFor=0,holdFor=10000;
const low=()=>S.q==='low'||S.q==='auto'&&lowAuto;
const sceneCache={};
function backdrop(){const k=S.theme;if(sceneCache[k])return sceneCache[k];for(const o in sceneCache)delete sceneCache[o];const t=theme(),cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d');
 const l=g.createLinearGradient(0,0,0,H);l.addColorStop(0,t[0]);l.addColorStop(1,t[1]);g.fillStyle=l;g.fillRect(0,0,W,H);
 for(const[a,b,r,col]of[[60,120,200,t[2]],[320,430,220,t[3]],[120,560,160,'#ff3fb4']]){const n=g.createRadialGradient(a,b,0,a,b,r);n.addColorStop(0,col+'30');n.addColorStop(1,col+'00');g.fillStyle=n;g.fillRect(0,0,W,H)}
 g.strokeStyle=t[2]+'18';g.lineWidth=1;for(let i=0;i<=W;i+=36){g.beginPath();g.moveTo(i,0);g.lineTo(i,H);g.stroke()}for(let i=0;i<=H;i+=36){g.beginPath();g.moveTo(0,i);g.lineTo(W,i);g.stroke()}
 return sceneCache[k]=cv}
function menuScene(ts){const t=theme(),f=calm()?0:ts/16,w=c.width,h=c.height,u=w/360;x.setTransform(1,0,0,1,0,0);
 const l=x.createLinearGradient(0,0,0,h);l.addColorStop(0,t[0]);l.addColorStop(1,t[1]);x.fillStyle=l;x.fillRect(0,0,w,h);
 x.setTransform(u,0,0,u,0,0);const vh=h/u,hor=vh*.68;x.strokeStyle=t[2]+'40';x.lineWidth=1;
 for(let i=-7;i<=7;i++){x.beginPath();x.moveTo(180+i*8,hor);x.lineTo(180+i*90,vh);x.stroke()}
 for(let i=0;i<9;i++){const p=((i+(f/60%1))/9)**2,y=hor+p*(vh-hor);x.beginPath();x.moveTo(0,y);x.lineTo(360,y);x.stroke()}
 for(let i=0;i<(low()?14:40);i++){const a=(i*97+Math.sin(f/90+i)*14)%360,b=((i*151-f*(.2+i%3*.15))%vh+vh)%vh;dot(a,b,1+i%3*.6,i%4?t[3]+'66':'#ff3fb466')}
 const spots=[[34,.17,'#ff4d6d'],[326,.12,'#38e8ff'],[318,.6,'#e34bd6'],[30,.78,'#ff8a1f']];
 spots.forEach((s,i)=>{x.globalAlpha=.55;ghost({x:s[0]+Math.sin(f/70+i*2)*12,y:vh*s[1]+Math.cos(f/50+i)*14},s[2],f+i*9,false,0);x.globalAlpha=1})}
function wave(a,b,col,max=60){if(G&&!calm())G.waves.push({x:a,y:b,r:6,max,col})}
function trail(g){const s=S.trail,p=g.p,tr=g.trail;if(!tr.length||low())return;x.lineCap='round';
 for(let i=1;i<tr.length;i++){const a=i/tr.length,u=tr[i-1],v=tr[i],col=s==='prism'?`hsl(${(g.frames*4+i*18)%360} 95% 65%)`:s==='comet'?'#ffc940':heroCol();
  x.globalAlpha=a*.7;
  if(s==='dust'){if(i%2)dot(v.x+Math.sin(i*7)*6,v.y+Math.cos(i*5)*6,a*3.5,i%3?'#fff':col)}
  else if(s==='glitch'){if(i%2){x.fillStyle=i%4===1?'#38e8ff':'#ff3fb4';x.fillRect(v.x-8*a+(i%3-1)*5,v.y-2,16*a,4)}}
  else{x.strokeStyle=col;x.lineWidth=a*(s==='comet'?20:12);x.beginPath();x.moveTo(u.x,u.y);x.lineTo(v.x,v.y);x.stroke()}}
 x.globalAlpha=1}
function danger(g){if(g.feast||g.safe||low())return 0;let m=999;for(const q of g.ghosts)if(q.age>MODES[g.mode].grace){const v=gpos(q);m=Math.min(m,Math.hypot(v.x-g.p.x,v.y-g.p.y))}return Math.max(0,1-(m-20)/50)}
// distance to the nearest armed ghost, for the hero's face
function watching(g){let m=130,a;for(const q of g.ghosts){const v=gpos(q),d=Math.hypot(v.x-g.p.x,v.y-g.p.y);if(d<m){m=d;a=Math.atan2(v.y-g.p.y,v.x-g.p.x)}}return a}
function threat(g){let m=999;if(!g.feast&&!g.safe&&g.tut==null)for(const q of g.ghosts)if(q.age>graceOf(g)){const v=gpos(q);m=Math.min(m,Math.hypot(v.x-g.p.x,v.y-g.p.y))}return m}
function animate(g){if(g.cheer)g.cheer--;for(const h of g.husks)h.t++;g.husks=g.husks.filter(h=>h.t<(h.boss?70:20));g.shown+=(g.score-g.shown)*.18;if(g.score-g.shown<1)g.shown=g.score;if(g.pop)g.pop--;
 if(state==='play'&&!g.count){g.trail.push({x:g.p.x,y:g.p.y});if(g.trail.length>18)g.trail.shift()}
 if(state==='dying')g.dead++;if(g.rev)g.rev--;if(g.say&&!--g.say.l)g.say=null;
 for(const w of g.waves)w.r+=(w.max-w.r)*.14;g.waves=g.waves.filter(w=>w.max-w.r>2).slice(-12)}
function perf(ts){const d=ts-fPrev;fPrev=ts;if(state==='play'&&d>0&&d<200){fAvg+=(d-fAvg)*.02;if(S.q==='auto'){if(!lowAuto){if(fAvg>24){lowAuto=true;calmFor=0;size()}}
  else{calmFor=fAvg<19?calmFor+d:0;if(calmFor>holdFor){lowAuto=false;fAvg=16;calmFor=0;holdFor=Math.min(160000,holdFor*2);size()}}}}}
// ===== 3.0 hero: Mint the echo sprite. Upright bean body, looping curl, paddling feet (drawing only; hit size unchanged) =====
function drawHero(k,i,px,py,r,mouth,dir,mood='',age=0,look){const t=calm()?0:performance.now()/1000,rare=i>7?i-8:-1,col=rare<0?SKINS[i][1]:RARE[rare][2],ink='#160a2e';
 const fx=Math.cos(dir),fy=Math.sin(dir),open=Math.max(0,Math.min(1,(mouth-.08)/.82));
 const disc=(a,b,s,c)=>{k.fillStyle=c;k.beginPath();k.arc(a,b,s,0,7);k.fill()},oval=(a,b,rx,ry,c)=>{k.fillStyle=c;k.beginPath();k.ellipse(a,b,Math.max(.1,rx),Math.max(.1,ry),0,0,7);k.fill()},
  tri=(p,c)=>{k.fillStyle=c;k.beginPath();p.forEach((q,n)=>n?k.lineTo(q[0],q[1]):k.moveTo(q[0],q[1]));k.fill()},
  line=(p,c,w=1.8)=>{k.strokeStyle=c;k.lineWidth=w;k.lineCap='round';k.beginPath();k.moveTo(p[0],p[1]);p.length>4?k.quadraticCurveTo(p[2],p[3],p[4],p[5]):k.lineTo(p[2],p[3]);k.stroke()};
 k.save();k.translate(px,py);k.scale(r/14,r/14);
 const fear=mood==='fear',joy=mood==='joy',win=mood==='win',down=mood==='defeat',fall=down?Math.min(1,age/26):0;
 let sx=1,sy=1,hop=0;if(!calm()){sx=1+open*.04+Math.sin(t*9)*.015;sy=1-open*.04-Math.sin(t*9)*.02;if(win)hop=-Math.abs(Math.sin(t*11))*5;if(fear)hop=Math.sin(t*46)*.7}
 if(down){sx=1+fall*.45;sy=1-fall*.48}
 k.translate(0,hop+(down?fall*7:0));k.rotate(down?0:fx*.16);k.scale(sx,sy);
 if(rare===0)tri([[-7,-6],[7,-6],[12-fx*5,13],[-12-fx*5,13]],'#d1205c');
 if(rare===1){k.globalAlpha=.4;tri([[-8,-11],[8,-11],[16-fx*18,12+Math.sin(t*5)*3],[-fx*10,7],[-16-fx*18,12-Math.sin(t*5)*3]],col);k.globalAlpha=1}
 if(rare===3)for(let n=0;n<6;n++){const a=n*1.047+t*1.4,c=Math.cos(a),s=Math.sin(a);tri([[c*11-s*3,s*11+c*3],[c*17,s*17],[c*11+s*3,s*11-c*3]],n%2?'#ffc940':col)}
 if(i===7){k.globalAlpha=.35;disc(-fx*5,0,16,'#b48cff');k.globalAlpha=1}
 // feet paddle while moving
 if(!down)for(const e of[-1,1])oval(e*5.5,10.8+(calm()?0:Math.max(0,Math.sin(t*14+e*1.57))*-2.2),4,2.6,col);
 // the curl: trails behind the direction of travel and ends in an echo loop
 const tx=-fx*7+Math.sin(t*4)*.6,ty=down?-12:-13.5+(fear?-1:0);
 if(rare<0&&i!==5){line([0,-11,fx*2,-16.5,tx,ty],col,3);
  if(i===1){oval(tx-2,ty,5,2.6,'#4dffc3')}else if(i===2){tri([[tx,ty],[tx-7,ty-4],[tx-7,ty+4]],'#ff3fb4');tri([[tx,ty],[tx+7,ty-4],[tx+7,ty+4]],'#ff3fb4');disc(tx,ty,2,'#fff')}
  else if(i===4){tri([[tx-4,ty+2],[tx-1,ty-4],[tx+1,ty-1],[tx+4,ty-3],[tx+4,ty+2]],'#ffc940')}
  else{k.strokeStyle=i===7?'#fff':'#ffc940';k.lineWidth=1.8;k.beginPath();k.arc(tx,ty,3,0,7);k.stroke()}}
 if(i===5)for(const e of[-1,1]){line([e*4,-11,e*5,-14,e*8-fx*2,-15],col,2);disc(e*8-fx*2,-15,2.6,'#fff')}
 const gr=k.createLinearGradient(0,-13,0,12);gr.addColorStop(0,'#ffffff');gr.addColorStop(.28,col);gr.addColorStop(1,col);k.fillStyle=gr;
 k.beginPath();k.moveTo(-12,3);k.bezierCurveTo(-13,-9,-7,-13,0,-13);k.bezierCurveTo(7,-13,13,-9,12,3);k.bezierCurveTo(13,10,7,13,0,13);k.bezierCurveTo(-7,13,-13,10,-12,3);k.fill();
 if(i===1)for(const[a,b]of[[-8,3],[-9,7],[8,4]])disc(a,b,1,'#c9781a');
 if(i===6)for(const[a,b,c]of[[-8,-9,-13],[0,-12,-18],[8,-9,-13]])tri([[a-3,b],[a,c],[a+3,b]],'#ffc940');
 // face
 const lx=look===undefined?fx:Math.cos(look),ly=look===undefined?fy:Math.sin(look),ex=fx*2.4,ey=fy*1.6-3,blink=age!==-1&&!calm()&&(t*1000)%3100<110&&!fear;
 for(const e of[-4.6,4.6]){const a=e+ex;
  if(down){line([a-2.4,ey-2.4,a+2.4,ey+2.4],ink);line([a+2.4,ey-2.4,a-2.4,ey+2.4],ink)}
  else if(joy)line([a-3,ey+1,a,ey-4,a+3,ey+1],ink,2);
  else if(win){for(let n=0;n<4;n++){const q=n*.785;line([a-Math.cos(q)*4,ey-Math.sin(q)*4,a+Math.cos(q)*4,ey+Math.sin(q)*4],ink,1.3)}}
  else if(blink)line([a-3,ey,a+3,ey],ink);
  else{oval(a,ey,3.5,fear?4.8:4.2,'#fff');disc(a+lx*1.3,ey+ly*1.6+.4,fear?1.3:2.3,i===7?'#1a6fa8':ink);disc(a+lx*1.3+.8,ey+ly*1.6-.6,.8,'#fff')}
  if(fear)line([a-3.2,ey-6-(e<0?0:2),a+3.2,ey-6-(e<0?2:0)],ink,1.5)}
 if(rare===2){k.fillStyle='#06121f';k.fillRect(-11,ey-6.5,22,4);disc(ex*2,ey-4.5,1.8,'#ff4d6d')}
 if(i===3){k.strokeStyle='#1d4b8f';k.lineWidth=2.4;for(const e of[-4.6,4.6]){k.beginPath();k.arc(e+ex,ey,5,0,7);k.stroke()}line([ex-.6,ey,ex+.6,ey],'#1d4b8f',2.4)}
 const mx=fx*2,my=5+fy;
 if(down)line([mx-4,my+2,mx,my-2,mx+4,my+2],ink);
 else if(fear)oval(mx,my+.5,2.4+open,2.8+open*2,ink);
 else if(open<.14&&!win)line([mx-3.5,my-1,mx,my+2.5,mx+3.5,my-1],ink);
 else{const o=win?1:open;oval(mx,my,3+o*2.8,1.4+o*4,ink);if(o>.35)oval(mx,my+o*2.4,2.2+o,o*1.6,'#ff6fae')}
 for(const e of[-9,9])oval(e+fx,2,2,1.3,'#ff6fae99');
 if(fear&&!calm())oval(11,-8+(t*14)%6,1.6,2.4,'#bfe9ff');
 if(rare===0){tri([[-9,-10],[-10,-18],[-5,-14],[0,-20],[5,-14],[10,-18],[9,-10]],'#fff1a8');disc(0,-13,2,'#ff3fb4')}
 if(rare===1){tri([[-8,-11],[-3,-20],[0,-13],[3,-20],[8,-11]],'#fff')}
 if(rare===2){line([-7,-12,-10,-17],'#fff',1.6);disc(-10,-17,2,'#fff')}
 k.restore()}
const skinArt=(()=>{const m={};return i=>{if(!m[i]){const cv=document.createElement('canvas');cv.width=cv.height=120;drawHero(cv.getContext('2d'),i,60,73,30,.4,0,'',-1);m[i]=cv.toDataURL()}return m[i]}})();
const face=col=>`<img class="face" alt="" src="${skinArt(Math.max(0,SKINS.findIndex(s=>s[1]===col)))}">`;

// ===== ghost cast: each personality has its own body, eyes and reaction =====
// ===== ghost mastery and secret awards =====
const MASTERY=[['echo','Echo',[25,100,400]],['dash','Dasher',[10,50,200]],['stalk','Stalker',[10,40,150]],['trick','Trickster',[5,25,100]]];
function addMastery(g){for(const[k,n,t]of MASTERY){const before=S.gm[k]||0,after=before+(g.kills[k]||0);S.gm[k]=after;t.forEach((need,i)=>{if(before<need&&after>=need){S.total+=15*(i+1);g.newAch.push(n+' mastery '+'I'.repeat(i+1))}})}}
const mastery=()=>`<h2>Bosses</h2>${BORDER.map(k=>`<div class="card mrow"><b style="color:${BOSSES[k].col}">${BOSSES[k].n}</b><em>${S.bk[k]||0} beaten</em></div>`).join('')}<h2>Ghost mastery</h2>${MASTERY.map(([k,n,t])=>{const c=S.gm[k]||0,tier=t.filter(v=>c>=v).length,next=t[tier]||t[2];return`<div class="card mrow"><img class="face" alt="${n}" src="${ghostArt(k)}"><div style="flex:1"><b>${n} ${'★'.repeat(tier)}</b><br><small>${tier<3?c+' / '+next+' eaten · +'+15*(tier+1)+' 🍩':'Mastered · '+c+' eaten'}</small>${bar(c/next,KINDS[k].col)}</div></div>`}).join('')}`;
const ghostArt=(()=>{const m={};return kk=>{const k=kk,id=k+(k==='echo'?S.echo:'');if(!m[id]){const cv=document.createElement('canvas');cv.width=cv.height=96;const keep=x,kg=G;x=cv.getContext('2d');G=null;x.translate(48,52);x.scale(2,2);ghost({x:0,y:0},KINDS[k].col,3,false,0,k);x=keep;G=kg;m[id]=cv.toDataURL()}return m[id]}})();

// ===== menu cast =====
function drawCast(ts){const cv=box.querySelector&&box.querySelector('canvas.cast');if(!cv||!cv.clientHeight)return;const d=Math.min(devicePixelRatio||1,2),w=cv.clientWidth,h=cv.clientHeight;if(cv.width!==Math.round(w*d)){cv.width=Math.round(w*d);cv.height=Math.round(h*d)}
 const f=calm()?1:ts/16,keep=x,sc=Math.min(h/64,w/330);x=cv.getContext('2d');x.setTransform(d,0,0,d,0,0);x.clearRect(0,0,w,h);x.translate(w/2,h/2);x.scale(sc,sc);
 ['trick','stalk','dash','echo'].forEach((k,i)=>ghost({x:-138+i*48,y:Math.sin(f/22+i)*3+2},KINDS[k].col,f+i*31,false,0,k));
 for(let i=0;i<3;i++)dot(92+i*16,4,2.5,'#ffc940');drawHero(x,heroIdx(),66,6,18,.12+Math.abs(Math.sin(f/9))*.6,0);x=keep}

// ===== results: confetti lives on its own canvas inside the score panel, behind the text =====
let conf=null;
function confetti(){const cv=box.querySelector&&box.querySelector('.result>canvas');if(!cv||calm())return;cv.width=cv.clientWidth;cv.height=cv.clientHeight;
 conf={cv,t:0,p:Array.from({length:low()?24:60},(_,i)=>({x:Math.random()*cv.width,y:-Math.random()*cv.height,v:1.2+Math.random()*2,s:Math.random()*6.28,c:SKINS[i%7][1]}))}}
function confettiStep(){if(!conf)return;const{cv,p}=conf,k=cv.getContext('2d');k.clearRect(0,0,cv.width,cv.height);if(++conf.t>170||!cv.isConnected){conf=null;return}
 k.globalAlpha=Math.min(1,(170-conf.t)/40)*.7;for(const q of p){q.y+=q.v;q.x+=Math.sin(q.s+=.08);k.fillStyle=q.c;k.fillRect(q.x,q.y,5,8*Math.abs(Math.cos(q.s))+2)}k.globalAlpha=1}
const rankOf=s=>s>=3000?['S','Echo legend']:s>=1500?['A','Feast legend']:s>=700?['B','Main character']:s>=300?['C','Cooking']:['D','Warming up'];
function results(g,l,rec,fresh){const[rk,rn]=rankOf(g.score),nx=SKINS.find(k=>k[2]>S.total),list=g.list||[];
 const notes=[];if(g.up)notes.push(['star','Level up! Now level '+S.lvlPaid,'+'+g.up*10+' donuts']);if(fresh)notes.push(['gift','New character unlocked','Wear it in Collection']);if(g.bosses)notes.push(['crown','Boss defeated','+'+g.bosses*15+' donuts']);
 if(g.week)notes.push(['cup','Weekly challenge complete','+'+WREWARD+' donuts']);if(g.dailyWon)notes.push(['cal','Daily challenge complete','+'+DREWARD+' donuts']);
 const hl=notes.shift(),chips=[...notes.map(n=>n[1]),...list.map(t=>t+' cleared'),...g.newAch];
 const tile=(v,t)=>`<div><b>${v}</b><small>${t}</small></div>`;
 return`<div class="result"><canvas></canvas><div class="rank">${rk}</div><h1>${rec?'New best!':g.mode==='daily'&&g.frames>=3600?"Time’s up":'Game over'}</h1><small>${MODES[g.mode].n}${g.mod?' · '+modOf(g)[1]+' x'+modOf(g)[3]:''} · ${rn}${g.killer?' · caught by '+g.killer:''}</small><h2 class="big">0</h2>${rec?'<span class="ribbon">PERSONAL BEST</span>':`<small>${!l[0]?'Grab a donut to set your first score':l[0]===g.score?'You tied your best':l[0]-g.score+' to beat your best'}</small>`}${g.vs?`<div class="vs ${g.score>g.vs.score?'won':''}"><b>${g.score>g.vs.score?'You beat their '+g.vs.score+'!':g.score===g.vs.score?'Dead heat at '+g.score:(g.vs.score-g.score)+' short of their '+g.vs.score}</b></div>`:''}${bar(l[0]?g.score/l[0]:0,'#ffc940')}${g.avg?`<small>${g.score>=g.avg?'▲ '+(g.score-g.avg)+' above':'▼ '+(g.avg-g.score)+' below'} your recent average</small>`:''}</div>
 ${killCard(g)}${hl?`<div class="hl">${ico(hl[0])}<div><b>${hl[1]}</b><small>${hl[2]}</small></div></div>`:''}${chips.length?`<div class="chips">${chips.map(c=>`<span>✓ ${c}</span>`).join('')}</div>`:''}
 <div class="grid3">${tile(g.seeds,'donuts')}${tile(g.ate,'ghosts')}${tile((g.best||0)+'x','best chain')}${tile(g.pows,'power-ups')}${tile(g.specials,'specials')}${tile(g.bosses,'bosses')}${tile(Math.floor(g.frames/60)+'s','time')}${tile(g.bonus,'bonus 🍩')}${tile('+'+g.xp,'XP')}</div>
 ${level()}<h2>Next goal</h2>${mcard()}${nx?`<div class="card">Next character: <b>${nx[0]}</b><em>${nx[2]-S.total} 🍩</em>${bar(S.total/nx[2],nx[1])}</div>`:''}${wcard()}${dcard()}
 ${btn('play',g.vs&&g.score<=g.vs.score?'↻ Rematch':'↻ Run it back','main dockit')}<div class="row acts dockit">${btn('card','🏆Score card')}${btn('share','🎯Copy result')}${btn('skins','🎨Collection')}${btn('menu','▶Home')}</div>`}

// ===== quest cards =====
function quests(){const m=mission(),d=challenge(),ok=dailyDone(),id=weekId(),w=weekly(id),n=S.week.id===id?S.week.n:0,wk=S.wclaimed.includes(id);
 return`<div class="quests">${btn('miss',`🎯<span>Mission</span>${bar((S.mbest||0)/m.n,'#ffc940')}<small>${Math.min(S.mbest||0,m.n)}/${m.n}</small>`,'q-m')}${btn('miss',`📅<span>Daily</span><small>${ok?'✓ Done':'+'+DREWARD+' 🍩'}</small>`,'q-d')}${btn('miss',`🏆<span>Weekly</span>${bar(n/w.n,'#ff3fb4')}<small>${wk?'✓ Done':Math.min(n,w.n)+'/'+w.n}</small>`,'q-w')}</div>`}
// ===== 2.4: cached ghost bodies (faster), expressions, rare characters =====
const spriteCache=new Map();
// the body and glow never change shape except for the skirt, so draw each pose once and reuse it
const CACHE_MAX=96,cacheStats={built:0,evicted:0};
const zoom=()=>Math.min(3,Math.max(1,Math.ceil(scale*2)/2));
// least recently used sprite is dropped first, one at a time
function sprite(key,paint){let s=spriteCache.get(key);if(s){spriteCache.delete(key);spriteCache.set(key,s);return s}
 if(spriteCache.size>=CACHE_MAX){spriteCache.delete(spriteCache.keys().next().value);cacheStats.evicted++}
 const z=zoom();s=document.createElement('canvas');s.width=s.height=Math.round(44*z);const k=s.getContext('2d');k.scale(z,z);k.translate(22,22);paint(k);spriteCache.set(key,s);cacheStats.built++;return s}
function bodySprite(kind,col,pose,classic){return sprite(kind+col+pose+(classic?'c':'')+zoom(),k=>{const wob=[0,1,0,-1][pose];
 const halo=k.createRadialGradient(0,0,8,0,0,22);halo.addColorStop(0,col+'55');halo.addColorStop(1,col+'00');k.fillStyle=halo;k.fillRect(-22,-22,44,44);
 const gr=k.createLinearGradient(0,-18,0,14);gr.addColorStop(0,'#fff');gr.addColorStop(.3,col);gr.addColorStop(1,col);k.fillStyle=gr;k.beginPath();
 const skirt=(n,depth)=>{for(let i=1;i<=n;i++){const w=28/n;k.quadraticCurveTo(14-i*w+w/2,12-depth+wob*(i%2?2:-1),14-i*w,12)}};
 if(kind==='dash'){k.moveTo(-14,12);k.lineTo(-13,-6);k.lineTo(-17,-19);k.lineTo(-6,-13);k.quadraticCurveTo(0,-15,6,-13);k.lineTo(17,-19);k.lineTo(13,-6);k.lineTo(14,12);for(let i=1;i<=4;i++){k.lineTo(14-i*7+3.5,5+wob);k.lineTo(14-i*7,12)}}
 else if(kind==='stalk'){k.moveTo(-11,14);k.lineTo(-11,-7);k.arc(0,-7,11,Math.PI,0);k.lineTo(11,14);k.quadraticCurveTo(6,7+wob,3,15);k.quadraticCurveTo(0,8-wob,-4,15);k.quadraticCurveTo(-7,7+wob,-11,14)}
 else if(kind==='trick'){k.moveTo(-14,12);k.lineTo(-13,-3);k.quadraticCurveTo(-20,-19,-6+wob,-20);k.quadraticCurveTo(-6,-13,0,-12);k.quadraticCurveTo(6,-13,6-wob,-20);k.quadraticCurveTo(20,-19,13,-3);k.lineTo(14,12);skirt(3,7)}
 else if(classic){k.moveTo(-14,12);k.lineTo(-14,-1);k.arc(0,-1,14,Math.PI,0);k.lineTo(14,12);skirt(4,6)}
 else{k.moveTo(-14,-1);k.arc(0,-2,14,Math.PI,0);k.bezierCurveTo(14,8,9,11,4,11);k.quadraticCurveTo(8,15,13+wob,12);k.quadraticCurveTo(8,22,-3+wob,16);k.quadraticCurveTo(-14,10,-14,-1)}
 k.fill();if(kind==='trick')for(const e of[-6+wob,6-wob]){k.fillStyle='#ffc940';k.beginPath();k.arc(e,-20,2.6,0,7);k.fill()}})}
function classicEcho(v,col,f,scared,pts,mood,o={}){const kind='echo',look=o.look?o.look:G?G.p:{x:W/2,y:H/2},lx=Math.sign(look.x-v.x)*1.5,ly=Math.sign(look.y-v.y)*1.5,blink=!calm()&&(f+Math.floor(v.y)*7)%190<7,laugh=mood===true||mood==='laugh',pose=calm()?0:Math.floor(f/(scared?4:9)+v.x/40)&3;
 x.save();x.translate(v.x+(scared&&!calm()?Math.sin(f*1.7)*.8:0),v.y+Math.sin(f/8+v.y)*2+(laugh?Math.abs(Math.sin(f/4))*-7:0));x.drawImage(bodySprite(kind,col,pose,true),-22,-22,44,44);
 x.lineWidth=2;x.lineCap='round';const line=(a,b,c,d,cl)=>{x.strokeStyle=cl;x.beginPath();x.moveTo(a,b);x.lineTo(c,d);x.stroke()},ink='#160a2e';
 if(mood==='frozen'){x.fillStyle='#ffffff55';x.fillRect(-13,-9,26,4);for(const e of[-5,5]){const s=e<0?1:-1;line(e-3*s,-6,e+2*s,-3,ink);line(e+2*s,-3,e-3*s,0,ink)}line(-4,6,4,6,ink)}
 else if(scared){for(const e of[-5,5]){line(e-3,-7,e+3,-1,'#fff');line(e+3,-7,e-3,-1,'#fff')}x.fillStyle='#14204d';x.beginPath();x.ellipse(0,5,5,3+pose%2,0,0,7);x.fill();dot(10,-9+f%20/3,2,'#bfe9ff')}
 else if(laugh){for(const e of[-5,5]){line(e-3,-2,e,-6,ink);line(e,-6,e+3,-2,ink)}x.fillStyle=ink;x.beginPath();x.arc(0,3,5,0,Math.PI);x.fill()}
 else if(mood==='shock'){for(const e of[-5,5]){dot(e,-4,4.5,'#fff');dot(e,-4,1.4,ink)}dot(0,6,3,ink);text('!',0,-21,'#fff','center',12)}
 else if(kind==='stalk'){if(blink)line(-6,-6,6,-6,ink);else{dot(0,-6,7,'#fff');dot(lx*1.6,-6+ly*1.6,3.6,ink);dot(lx*1.6+1,-7+ly*1.6,1.1,'#fff')}line(-4,4,4,4,ink)}
 else{for(const e of[-5,5]){const s=kind==='trick'&&e>0?5:kind==='dash'?3:4;if(blink)line(e-3,-3,e+3,-3,ink);else{dot(e,-3,s,'#fff');dot(e+lx,-3+ly,s*.55,ink)}}
  if(kind==='trick'){x.strokeStyle=ink;x.beginPath();x.arc(0,1,6,.25,2.9);x.stroke()}else{const br=kind==='dash'?3:0;line(-10,-10-br,-2,-7,ink);line(10,-10-br,2,-7,ink);x.strokeStyle=ink;x.beginPath();x.moveTo(-5,6);x.lineTo(-2,4);x.lineTo(0,7);x.lineTo(2,4);x.lineTo(5,6);x.stroke()}}
 x.restore();
 if(scared){x.setLineDash([6,5]);x.lineDashOffset=f;ring(v.x,v.y,22+Math.sin(f/6)*2,1,'#ffe14d');x.setLineDash([]);if(pts)text('+'+pts,v.x,v.y-27,'#ffe14d','center',11)}}

// ===== 3.0 ghosts: each kind has its own habits, chase pose, panic and defeat =====
// mood: laugh (caught you), shock (you slipped past), grumpy (missed), frozen.  o: {d:distance to you, wind, lunge, bow, open:your mouth, look, hide}
function ghost(v,col,f,scared,pts,kind='echo',mood,o={}){if(kind==='echo'&&S.echo!=='new')return classicEcho(v,col,f,scared,pts,mood,o);
 const look=o.look||(G?G.p:{x:W/2,y:H/2}),ang=Math.atan2(look.y-v.y,look.x-v.x),lx=Math.cos(ang)*1.6,ly=Math.sin(ang)*1.6,still=calm();
 const seed=(v.x*7+v.y*3|0)&127,blink=!still&&(f+seed)%190<7,laugh=mood===true||mood==='laugh',chase=o.d<115,idle=!(o.d<170),beat=still?0:f+seed,pose=still?0:Math.floor(f/(scared?4:9)+v.x/40)&3;
 let dx=0,dy=Math.sin(f/8+v.y)*2,rot=0,sx=1,sy=1;
 if(!still){
  if(scared){if(kind==='dash'){dx=Math.sin(beat*1.9)*2.2;rot=-.16*Math.sign(lx)}else if(kind==='stalk'){sx=1.07;sy=.86+Math.sin(beat/5)*.04}else if(kind==='trick'){rot=(beat%120<84?1:0)*1.25+Math.sin(beat/3)*.05}else{dx=Math.sin(beat*1.7)*1.3;sy=1+Math.sin(beat/3)*.09;sx=2-sy}}
  else if(mood!=='frozen'){
   if(kind==='dash'){dx=Math.sin(beat*2.4)*(o.wind?1.2:.3);rot=.2*Math.sign(lx)*(chase?1.5:1);if(o.wind){sx=1;sy=.8}if(o.lunge){sx=1;sy=.88}}
   else if(kind==='stalk'){rot=chase?.14*Math.sign(lx):Math.sin(beat/55)*.08;sy=chase?1.04:1;sx=2-sy;dy*=.4}
   else if(kind==='trick'){rot=Math.sin(beat/13)*.17;if(o.bow){rot=Math.sin(o.bow/18*3.14)*.8*Math.sign(lx||1)}}
   else{sy=1+Math.sin(beat/7)*.05;sx=Math.min(1,2-sy);rot=chase?.16*Math.sign(lx):Math.sin(beat/30)*.1}
   if(mood==='grumpy')sy*=.9}
  if(laugh)dy=-Math.abs(Math.sin(f/4))*7}
 const body=bodySprite(kind,col,pose);x.save();x.translate(v.x+dx,v.y+dy);
 if(Math.abs(rot)>.35){x.rotate(rot);x.scale(sx,sy);x.drawImage(body,-22,-22,44,44)}else{x.drawImage(body,-22*sx,-22*sy,44*sx,44*sy);x.rotate(rot);x.scale(sx,sy)}
 x.lineWidth=2;x.lineCap='round';const line=(a,b,c,d,cl='#160a2e')=>{x.strokeStyle=cl;x.beginPath();x.moveTo(a,b);x.lineTo(c,d);x.stroke()},ink='#160a2e',oval=(a,b,rx,ry,cl)=>{x.fillStyle=cl;x.beginPath();x.ellipse(a,b,rx,ry,0,0,7);x.fill()},
  eye=(e,y,rx,ry,p=.55,cl=ink)=>{if(blink){line(e-rx,y,e+rx,y);return}oval(e,y,rx,ry,'#fff');dot(e+lx*rx/4,y+ly*ry/4,rx*p,cl);dot(e+lx*rx/4+rx*.2,y+ly*ry/4-ry*.25,rx*.18,'#fff')},
  curve=(a,b,c,d,e,g,cl=ink)=>{x.strokeStyle=cl;x.beginPath();x.moveTo(a,b);x.quadraticCurveTo(c,d,e,g);x.stroke()};
 if(mood==='frozen'){x.fillStyle='#ffffff55';x.fillRect(-13,-9,26,4);for(const e of kind==='stalk'?[0]:[-5,5]){const s=e<0?1:-1;line(e-3*s,-6,e+2*s,-3);line(e+2*s,-3,e-3*s,0)}line(-4,6,4,6)}
 else if(scared){const w='#fff';
  if(kind==='dash'){for(const e of[-5,5]){oval(e,-4,3.8,4.6,w);dot(e-lx,-4,1.2,ink)}line(-10,-11,-3,-9,w);line(10,-11,3,-9,w);x.fillStyle=w;x.fillRect(-6,3,12,4);for(let n=-3;n<6;n+=3)line(n,3,n,7,'#14204d');
   const s=still?0:beat/2;for(const e of[-6,6])line(e,13,e+Math.sin(s+e)*6,18+Math.cos(s+e)*2,col);for(let n=0;n<3;n++)line(-18-n*2,-4+n*7,-24-n*2,-4+n*7,'#ffffff99')}
  else if(kind==='stalk'){const peek=beat%70>52;for(const e of[-6,6]){oval(e+(peek?e*.55:0),-6,5.6,4.6,col);curve(e-4,-6,e,-9,e+4,-6,w)}if(peek){oval(0,-6,3,4,w);dot(-lx,-6,1.3,ink)}curve(-4,6,0,3,4,6,w)}
  else if(kind==='trick'){const peek=beat%120>=70&&beat%120<84;line(-8,-6,-2,0,w);line(-2,-6,-8,0,w);if(peek)eye(5,-3,3.6,3.6);else{line(2,-6,8,0,w);line(8,-6,2,0,w)}curve(-6,4,0,8,6,4,w);oval(3,9,2.4,3.4,'#ff6fae')}
  else{for(const e of[-5,5]){oval(e,-4,4.4,5,w);dot(e,-4+Math.sin(beat/2+e),1.1,ink)}line(-9,-12,-3,-10,w);line(9,-12,3,-10,w);oval(0,6,3.4,4+pose%2,'#14204d')}
  if(!still)oval(12,-11+(beat%24)/3,1.8,2.6,'#bfe9ff')}
 else if(laugh){for(const e of kind==='stalk'?[0]:[-5,5]){line(e-3,-2,e,-6);line(e,-6,e+3,-2)}x.fillStyle=ink;x.beginPath();x.arc(0,2,6,0,Math.PI);x.fill();oval(0,6,3,1.6,'#ff6fae')}
 else if(mood==='shock'){for(const e of kind==='stalk'?[0]:[-5,5]){const s=kind==='stalk'?7:4.5;dot(e,-4,s,'#fff');dot(e,-4,1.4,ink)}dot(0,7,3,ink);text('!',0,-21,'#fff','center',12)}
 else if(kind==='stalk'){const lid=mood==='grumpy'?.55:chase?0:beat%260>170?.5:.15;
  if(blink)line(-6,-6,6,-6);else{oval(0,-6,7.5,7.5,'#fff');dot(lx*1.9,-6+ly*1.9,chase?2.2:3.6,ink);dot(lx*1.9+1,-7+ly*1.9,1,'#fff');if(lid){x.fillStyle=col;x.fillRect(-8,-14,16,lid*13+1);line(-7,-13+lid*13,7,-13+lid*13)}}
  chase?curve(-5,5,0,8,5,4):line(-3,5,3,5)}
 else if(kind==='dash'){const away=idle&&beat%210>150,a=away?(beat%42<21?-2:2):0;
  for(const e of[-5,5]){if(blink)line(e-3,-3,e+3,-3);else{oval(e,-3,3.6,3.2,'#fff');dot(e+(away?a:lx),-3+(away?-1:ly),1.8,ink)}}
  if(mood==='grumpy'){line(-10,-10,-2,-6);line(10,-10,2,-6);curve(-5,7,0,3,5,7)}else{line(-10,-11,-2,-6);line(9,-8,3,-7);x.fillStyle=ink;x.beginPath();x.moveTo(-6,3);x.quadraticCurveTo(0,o.wind?12:9,7,2);x.fill();line(-4,4,4,3.6,'#fff')}}
 else if(kind==='trick'){if(!chase&&beat%150>128&&!blink){curve(-8,-2,-5,-6,-2,-2);eye(5,-3,5,5)}else{eye(-5,-3,4,4);eye(5,-3,5,5)}
  if(mood==='grumpy')curve(-5,7,0,4,5,7);else{curve(-7,3,0,chase?13:9,7,2);if(chase){line(-3,7,-3,9,'#fff');line(3,7,3,9,'#fff')}}
  oval(-10,3,2,1.3,'#ff6fae99');oval(10,3,2,1.3,'#ff6fae99')}
 else{for(const e of[-5,5])eye(e,-3,4.2,4.8,.58);
  if(mood==='grumpy'){line(-10,-11,-2,-8);line(10,-11,2,-8);curve(-4,7,0,4,4,7)}
  else{chase?(line(-9,-11,-2,-9),line(9,-11,2,-9)):(curve(-9,-10,-6,-13,-2,-11),curve(2,-11,6,-13,9,-10));
   const open=o.open||0;open>.25?oval(0,6,2.5+open*2,1+open*3.6,ink):curve(-3,5,0,8,3,5)}}
 x.restore();
 if(scared){x.setLineDash([6,5]);x.lineDashOffset=f;ring(v.x,v.y,22+Math.sin(f/6)*2,1,'#ffe14d');x.setLineDash([]);if(pts)text('+'+pts,v.x,v.y-27,'#ffe14d','center',11)}}

