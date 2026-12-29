let x,lowAuto=false;const W=360,H=600,$=i=>document.getElementById(i),c=$('c'),ui=$('ui'),box=$('box'),dock=$('dock'),pz=$('pz');x=c.getContext('2d');
const MODES={chill:{n:'Chill',i:'🌴',max:8,grace:100,sp:.7,feast:420,pe:4,a:'#4ef0c0',bg:'#10343a',d:'Slow ghosts, long feasts, free shield'},classic:{n:'Classic',i:'👻',max:14,grace:75,sp:1,feast:300,pe:6,a:'#b48cff',bg:'#271850',d:'Endless hunt. How long can you last?'},daily:{n:'Rush',i:'⚡',max:16,grace:50,sp:1.25,feast:240,pe:3,a:'#ff8a4c',bg:'#46182a',d:'60s daily race. Every ghost counts'}};
const SKINS=[['Mint','#4ef0c0',0],['Mango','#ffb627',50],['Bubblegum','#ff8ad8',150],['Sky','#6cc6ff',350],['Lava','#ff5a36',500],['Lime','#b6ff3b',600],['Grape','#a56bff',850],['Phantom','#ffffff',1200]];
const POW={shield:['#6cc6ff','S'],magnet:['#ff8ad8','M'],freeze:['#b8f3ff','F'],double:['#ffe14d','2X']};
const KEY='echofeast2',VER=4;
const fresh=()=>({shake:100,noflash:0,talk:1,obit:{},echo:'classic',core:1,v:VER,mode:'classic',sound:1,buzz:1,sens:1.3,ctl2:'drag',music:1,amb:0,mvol:1,svol:1,vvol:1,calm:matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches?1:0,skin:0,total:0,games:0,scores:{chill:[],classic:[],daily:[]},done:0,day:'',claimed:[],gm:{},bk:{},rare:'',mod:0,medals:[],recent:{},modBest:{},vol:1,xp:0,lvlPaid:1,spent:0,own:[],trail:'neon',theme:'uv',q:'auto',week:{id:'',n:0},wclaimed:[],ach:{},st:{ate:0,boss:0,perfect:0,special:0,long:0,chain:0,score:0,time:0}});
// keeps every good value, replaces only broken ones
function clean(d){const o=fresh();if(!d||typeof d!=='object')return o;
 const num=(v,def,a=0,b=1e9)=>typeof v==='number'&&isFinite(v)?Math.max(a,Math.min(b,v)):def;
 for(const k of['total','games','done','streak','mbest','tut','toured'])if(k in d)o[k]=Math.floor(num(d[k],0));
 if(d.echo==='new')o.echo='new';
 if(d.shake===0||d.shake===50)o.shake=d.shake;if(d.noflash)o.noflash=1;if(d.talk===0)o.talk=0;
 if(d.obit&&typeof d.obit==='object')for(const k in d.obit)if(/^[a-z]{2,8}$/.test(k)){const n=Math.floor(num(d.obit[k],0));if(n)o.obit[k]=n}
 for(const k of['sound','buzz','music','amb','calm','core'])if(k in d)o[k]=d[k]?1:0;
 o.sens=num(d.sens,1.3,.8,2.4);o.mvol=num(d.mvol,1,0,1);o.svol=num(d.svol,1,0,1);o.vvol=num(d.vvol,1,0,1);
 if(['chill','classic','daily'].includes(d.mode))o.mode=d.mode;if(['drag','stick'].includes(d.ctl2))o.ctl2=d.ctl2;
 o.skin=Math.floor(num(d.skin,0,0,7));
 for(const m in o.scores){const l=d.scores&&d.scores[m];if(Array.isArray(l))o.scores[m]=l.filter(v=>Number.isFinite(v)&&v>=0).sort((a,b)=>b-a).slice(0,5)}
 for(const k of['day','last'])if(typeof d[k]==='string')o[k]=d[k].slice(0,10);
 if(Array.isArray(d.claimed))o.claimed=d.claimed.filter(v=>typeof v==='string'&&/^\d{4}-\d\d-\d\d$/.test(v)).slice(-400);
 if(d.ach&&typeof d.ach==='object')for(const k in d.ach)if(/^\w+$/.test(k)&&d.ach[k])o.ach[k]=String(d.ach[k]).replace(/[^\d-]/g,'')||'1';
 for(const k in o.st)o.st[k]=num(d.st&&d.st[k],0);
 o.st.score=Math.max(o.st.score,...o.scores.chill,...o.scores.classic,0);
 if(d.gm&&typeof d.gm==='object')for(const k of['echo','dash','stalk','trick'])o.gm[k]=Math.floor(num(d.gm[k],0));
 for(const k of['king','queen','warden'])if(d.bk&&d.bk[k])o.bk[k]=Math.floor(num(d.bk[k],0));
 if(typeof d.rare==='string'&&/^[a-z]{0,10}$/.test(d.rare))o.rare=d.rare;o.mod=d.mod?1:0;
 if(Array.isArray(d.medals))o.medals=[...new Set(d.medals.filter(v=>/^(chill|classic|daily)[012]$/.test(v)))];
 for(const m in MODES){const r=d.recent&&d.recent[m];if(Array.isArray(r))o.recent[m]=r.filter(v=>Number.isFinite(v)&&v>=0).slice(-10)}
 if(d.modBest&&typeof d.modBest==='object')for(const k in d.modBest)if(/^(over|haunt|bare|blink)-(chill|classic|daily)$/.test(k))o.modBest[k]=Math.floor(num(d.modBest[k],0));
 if(d.week&&typeof d.week.s==='string')o.weekS=d.week.s.slice(0,10);
 o.vol=num(d.vol,1,0,1);if(['auto','high','medium','low'].includes(d.q))o.q=d.q;
 // older saves: XP starts where their donut level already was, so nobody drops a level
 o.xp=Math.floor(num(d.xp,o.total*10));o.lvlPaid=Math.max(Math.floor(Math.sqrt(o.xp/200))+1,Math.floor(num(d.lvlPaid,1)));
 o.spent=Math.floor(num(d.spent,0));if(Array.isArray(d.own))o.own=[...new Set(d.own.filter(v=>typeof v==='string'&&/^[a-z]{2,8}$/.test(v)))].slice(0,30);
 for(const k of['trail','theme'])if(typeof d[k]==='string'&&/^[a-z]{2,8}$/.test(d[k]))o[k]=d[k];
 if(d.week&&typeof d.week.id==='string')o.week={id:d.week.id.slice(0,10),n:num(d.week.n,0)};delete o.weekS;
 if(Array.isArray(d.wclaimed))o.wclaimed=d.wclaimed.filter(v=>typeof v==='string'&&/^\d{4}-\d\d-\d\d$/.test(v)).slice(-120);
 return o}
let S=fresh();
try{const raw=localStorage.getItem(KEY);if(raw){let d;try{d=JSON.parse(raw)}catch(e){localStorage.setItem(KEY+'.corrupt',raw)}
  if(d){if(!localStorage.getItem(KEY+'.before-3.0'))localStorage.setItem(KEY+'.before-3.0',raw);if(d.v!==VER&&!localStorage.getItem(KEY+'.before-v'+VER))localStorage.setItem(KEY+'.before-v'+VER,raw);S=clean(d)}}}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
// missions: text, stat, target (cycle gets harder)
const MS=[['🍩','First Bite','seeds',5],['👻','Ghost Snack','ate',1],['⏱️','Stay Alive','secs',30],['💯','Warm Up','score',200],['⚡','Charged','pows',1],['⛓️','Chain Chomp','best',3],['🍩','Sweet Tooth','seeds',15],['👻','Hunter','ate',6],['⏱️','Survivor','secs',55],['💯','Main Character','score',800],['⚡','Power Trip','pows',3],['⛓️','Frenzy','best',4],['🍩','Donut Boss','seeds',25],['👻','Exorcist','ate',12],['👑','Feast Legend','score',2000]];
const mission=(i=S.done)=>{const m=MS[i%15],tier=Math.floor(i/15),k=1+tier*.4;return{i:m[0],t:m[1],s:m[2],n:Math.min({seeds:40,ate:20,secs:150,score:5000,pows:6,best:6}[m[2]],Math.ceil(m[3]*k)),r:5+(i%15)+tier*5}};
const goal=m=>(({seeds:'Grab '+m.n+' donuts',ate:'Eat '+m.n+' ghosts',secs:'Survive '+m.n+'s',score:'Score '+m.n,pows:'Grab '+m.n+' power-ups',best:'Eat '+m.n+' in one feast'})[m.s]+' in one run').replace(/ 1 (power-up|ghost|donut)s /,' 1 $1 ')+(m.s==='secs'&&m.n>55?' (Chill or Classic)':'');
const today=()=>new Date().toLocaleDateString('en-CA');
let cssK=1;let G=null,state='menu',rng=Math.random,scale=1,ox=0,oy=0,ac,shake=0;
function size(){const z0=Math.ceil(scale*2);const d=Math.min(devicePixelRatio||1,S.q==='low'?1:S.q==='medium'||lowAuto?1.4:2);c.width=c.clientWidth*d;c.height=c.clientHeight*d;scale=Math.min(c.width/W,c.height/(H+56));ox=(c.width-W*scale)/2;oy=(c.height-(H+56)*scale)/2+56*scale;cssK=scale/d||1;if(Math.ceil(scale*2)!==z0&&typeof spriteCache!=='undefined'&&G!==undefined)try{spriteCache.clear()}catch(e){}}
addEventListener('resize',size);if(window.visualViewport)visualViewport.addEventListener('resize',size);
function seeded(str){let a=0;for(const ch of str)a=a*31+ch.charCodeAt(0)|0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t^=t+Math.imul(t^t>>>7,61|t);return((t^t>>>14)>>>0)/4294967296}}
// item rolls are looked up by (run key, kind, progress), so play style cannot shift them
const roll=(g,...k)=>seeded(g.key+':'+k.join(':'))();
// donut and power-up positions come from the run key and donut number only, so a friend code repeats them.
// The one exception: a spot right on top of the player is skipped for the next one in the same fixed list.
// Nothing appears on live danger: a ghost sitting on the spot fades and is harmless for a moment.
function seededSpot(g,kind,n,top){let s;for(let i=0;i<8;i++){s={x:30+roll(g,i,'x',kind,n)*(W-60),y:top===undefined?30+roll(g,i,'y',kind,n)*(H-60):30+roll(g,i,'y',kind,n)*(H/2-50)+(top?0:H/2-10)};if(Math.hypot(s.x-g.p.x,s.y-g.p.y)>=40)break}
 for(const q of g.ghosts)if(q.age>graceOf(g)){const v=gpos(q);if(Math.hypot(v.x-s.x,v.y-s.y)<40){q.age=0;q.grazed=0}}return s}
function spot(){const top=G.n++%2,s={x:30+rng()*(W-60),y:30+rng()*(H/2-50)+(top?0:H/2-10)};if(Math.hypot(s.x-G.p.x,s.y-G.p.y)<60)s.y=H-s.y;return s}
function burst(a,b,col,text){for(let i=0;i<(calm()?3:G.bits.length>150?0:12);i++)G.bits.push({x:a,y:b,vx:Math.random()*6-3,vy:Math.random()*6-3,l:30,col});if(text)G.bits.push({x:a,y:b,vx:0,vy:-1,l:50,col,text})}
function start(vs){quit(state==='pause'?G:null);wake();vs=S.tut&&vs&&vs.score>=0?vs:null;const mode=vs?vs.mode:S.mode;
 const key=vs?vs.key:mode==='daily'?today():(Math.random().toString(36)+'000000').slice(2,8);
 rng=mode==='daily'?seeded(key):Math.random;
 G={key,vs,best0:bestOf(mode),log:[],dares:0,sayAt:300,mode,p:{x:W/2,y:H/2},ghosts:[],path:[],bits:[],n:0,score:0,seeds:0,ate:0,pows:0,frames:0,feast:0,combo:0,shield:mode==='chill'?1:0,magnet:0,freeze:0,double:0,dir:0,chomp:0,safe:0,pow:null,won:false,m:mission(),made:0,bonus:0,bosses:0,bossN:0,perfects:0,specials:0,met:{},kills:{},newAch:[],husks:[],cheer:0,mod:vs?vs.mod:S.tut&&S.mod?modNow()[0]:'',rain:[],rainT:0,day:today(),count:0,skins0:owned(),chain:0,chainT:0,shown:0,pop:0,dead:0,waves:[],trail:[],up:0,xp:0};sfx('start');
 G.seed=S.tut?seededSpot(G,'donut',0,1):spot();G.tut=null;if(!S.tut){G.mode='chill';G.shield=0}state='play';guard();$('skip').hidden=!!S.tut;ui.hidden=true;pz.hidden=false;J=null;shake=0;if(!S.tut){G.day=today();goTut(G,0)}else{const d=today();if(!S.last||d>S.last){S.streak=S.last===new Date(Date.now()-864e5).toLocaleDateString('en-CA')?(S.streak||0)+1:1;S.last=d;const r=5*Math.min(S.streak,7);S.total+=r;G.toast={t:'Day '+S.streak+' streak  +'+r+' donuts',l:180};save()}}}
const owned=()=>SKINS.filter(s=>S.total>=s[2]).length;
let shownAt=0;
// Android Back: one history entry guards every screen except the main menu
function guard(){try{if(!history.state||!history.state.ef)history.pushState({ef:1},'')}catch(e){}}
addEventListener('popstate',()=>{if(state==='menu'&&box.querySelector('.modes'))return;
 if(state==='play'){pause();guard()}else if(state==='dying')guard();else{if(state==='pause')quit(G);menu();try{if(history.state&&history.state.ef)history.back()}catch(e){}}});
function show(html){shownAt=performance.now();box.innerHTML=decorate(html);dock.innerHTML='';if(box.querySelectorAll)box.querySelectorAll('.dockit').forEach(e=>dock.appendChild(e));conf=null;ui.hidden=false;if(!(state==='menu'&&box.querySelector&&box.querySelector('.modes')))guard();box.scrollTop=0;ui.classList.toggle('solid',state!=='menu'||!box.querySelector('.modes'))}
const btn=(a,t,cl='',extra='')=>`<button data-a="${a}" class="${cl}" ${extra}>${t}</button>`;
const bar=(v,col)=>`<div class="bar"><i style="width:${Math.min(1,v)*100}%;background:${col}"></i></div>`;
const mprog=m=>bar((S.mbest||0)/m.n,'#ffb627')+`<small>Best try ${Math.min(S.mbest||0,m.n)} / ${m.n}</small>`;
const mcard=()=>{const m=mission();return`<button data-a="miss" class="card mis"><b>${m.i} ${m.t}</b><em>+${m.r} 🍩</em><br>${goal(m)}${mprog(m)}<br><small>Mission ${S.done+1}. Tap to see all ›</small></button>`};
const logo=()=>`<div class="logo" role="heading" aria-label="Echo Feast 2"><span>ECHO</span><span>FEAST</span><i>II</i></div>`;
function menu(){cardURL='';cardBlob=null;state='menu';G=null;pz.hidden=true;$('skip').hidden=true;claimFree();const M=MODES[S.mode],l=lvOf(S.xp),a=200*(l-1)**2,p=Math.round((S.xp-a)/(200*l*l-a)*100);ui.style.setProperty('--a',M.a);
 show(`<div class="prof"><div class="ring" style="--p:${p}%"><b>${l}</b></div><div class="who"><b>${titleOf(l)}</b><small>🔥 ${streakNow()} day streak</small></div><span class="coin">${wallet()} 🍩</span></div>
 ${logo()}<canvas class="cast" aria-hidden="true"></canvas>
 <div class="row modes">${Object.entries(MODES).map(([k,v])=>btn('mode:'+k,v.i+v.n,S.mode===k?'on':'')).join('')}</div>
 <p class="best"><small>Best</small><b>${bestOf(S.mode)}</b><small>${M.d}</small></p>${S.tut?btn('code','🎯 Friend code','codelink'):''}${S.mod?btn('mod','🔥 '+modNow()[1]+' is on · tap to turn off','modchip'):''}${quests()}
 ${btn('play','▶ Play','main play dockit')}<div class="row nav dockit">${btn('guide','📖Guide')}${btn('board','🏆Stats')}${btn('awards','🏅Awards')}${btn('skins','🎨Collection')}${btn('opts','⚙️Settings')}</div>`);ui.classList.remove('solid');if(S.tut&&!S.toured)tour(0)}
try{const h=decodeURIComponent(location.hash);if(/EF2-/i.test(h))setTimeout(()=>{if(state==='menu'&&S.tut&&parseCode(h)){show(codePage('Code loaded. Tap to play.'));$('code').value=parseCode(h).code}},50)}catch(e){}
const chips=(a,l)=>`<div class="row">${l}</div>`;let tab='classic';
const back=()=>btn('menu','Back','back dockit');
const item=(ic,col,t,d)=>`<div class="card item" style="--k:${col}"><i>${ic}</i><div><b>${t}</b><br><small>${d}</small></div></div>`;
const tog=(k,t)=>btn(k,`${t}<span class="sw ${S[k]?'up':''}"></span>`,'tog');
const pages={
 miss:()=>{const m=mission(),d=challenge(),ok=dailyDone(),id=weekId(),w=weekly(id),n=S.week.id===id?S.week.n:0,wk=S.wclaimed.includes(id),row=(i,cls,tag)=>{const k=mission(i);return`<div class="card mrow ${cls}"><i>${tag||k.i}</i><div><b>${k.t}</b><br><small>${goal(k)}</small></div><em>+${k.r}🍩</em></div>`};
  return`<h2>Quests</h2><div class="card ticket"><b>${m.i} ${m.t}</b><em>+${m.r} 🍩</em><br>${goal(m)}${mprog(m)}<br><small>Mission ${S.done+1} · Tier ${Math.floor(S.done/15)+1}</small></div>
  <div class="card cal ${ok?'done':''}"><div>${today().slice(8)}<small>TODAY</small></div><div><b>Daily challenge</b><em>${ok?'✓':'+'+DREWARD+'🍩'}</em><br>${d.t} in one run<br><small>${ok?'New one tomorrow':d.m?'Chill or Classic':'Any mode'}</small>${ok?'':btn('daily','▶ Play it')}</div></div>
  <div class="card meter ${wk?'done':''}"><b>Weekly challenge</b><em>${wk?'✓':'+'+WREWARD+'🍩'}</em><br>${w.t}<div class="seg">${Array.from({length:10},(_,i)=>`<i class="${n/w.n*10>=i+1?'f':''}"></i>`).join('')}</div><small>${Math.min(n,w.n)} / ${w.n} · all modes · ends Sunday</small></div>
  <h2>This week’s mutator</h2>${(()=>{const md=modNow(),mb=S.modBest[md[0]+'-'+S.mode]||0;return`<button data-a="mod" class="mod ${S.mod?'on':''}"><span><b>${md[1]} · ${S.mod?'ON':'OFF'}</b><small>${md[2]}. Own record: ${mb}</small></span><em>x${md[3]}</em></button>`})()}<h2>Up next</h2>${[1,2,3].map(k=>row(S.done+k,'lock','🔒')).join('')}${S.done?'<h2>Cleared</h2>'+Array.from({length:Math.min(S.done,8)},(_,k)=>row(S.done-1-k,'done','✅')).join(''):''}${btn('play','▶ Play mission','main dockit')}${back()}`},
 guide:()=>`<h2>📖 How to feast</h2><p>1. Grab donuts. 2. Dodge your echoes. 3. Feast and eat them.</p>${item('🍩','#ff6fae','Donut','+10 and leaves a ghost of your path')}${item('👿','#ff4d6d','Angry ghost','One touch ends the run. Faded is safe')}${item('😵','#3d5bff','Scared ghost','Every 5th donut. Eat for 20 up to 640')}${item('🛡️','#6cc6ff','Shield','Survive one hit')}${item('🧲','#ff8ad8','Magnet','Pulls the donut to you, 7s')}${item('❄️','#b8f3ff','Freeze','Stops every ghost, 4s')}${item('⭐','#ffe14d','Double','2X points, 8s')}<h2>Ghost types</h2>${item('👿','#ff4d6d','Echo','Replays your path back and forth')}${item('💨','#ff8a1f','Dasher','After 6 donuts. Shakes, then lunges')}${item('👀','#e34bd6','Stalker','After 11 donuts (not in Chill). Heads where you are going')}${item('❓','#4dffc3','Trickster','After 16 donuts (not in Chill). Jumps to the marked spot')}<h2>Special donuts</h2>${item('🌟','#ffd23f','Golden','+50 points')}${item('🌈','#7df9ff','Rainbow','Starts a 5s feast')}${item('❓','#c58bff','Mystery','Random reward')}${item('💎','#ff3fa4','Royal (rare)','+200 points, +10 donuts')}<h2>Feast and bosses</h2>${item('⛓️','#ffb627','Stages','3x chain is Stage II, 5x is Stage III. Each ghost adds 0.5s')}${item('✨','#4ef0c0','Perfect Feast','Eat every ghost (3 or more) for a bonus')}${item('👑','#ffb627','Bosses','At 12 donuts, then every 15. Hit 3 times during a feast')}${item('😅','#fff','Close call','Brush past an angry ghost for +5')}${back()}`,
 board:()=>{const l=tab==='daily'&&S.day!==today()?[]:S.scores[tab];return`<h2>🏆 Hall of feast</h2><div class="row">${Object.entries(MODES).map(([k,v])=>btn('tab:'+k,v.i+' '+v.n,tab===k?'on':'')).join('')}</div>
  <div class="podium">${[1,0,2].map(i=>`<div style="height:${[110,85,65][i]}px"><b>${['🥇','🥈','🥉'][i]}</b><br>${l[i]||'-'}</div>`).join('')}</div>${l.slice(3).map((v,i)=>`<div class="card">#${i+4} <b style="float:right">${v}</b></div>`).join('')}
  <div class="row"><div class="card tile"><b>${S.games}</b><br><small>games</small></div><div class="card tile"><b>${S.total}</b><br><small>donuts</small></div><div class="card tile"><b>${S.done}</b><br><small>missions</small></div></div><div class="card">${[['Best score (any mode)',S.st.score],['Longest survival',S.st.long+'s'],['Highest chain',S.st.chain+'x'],['Ghosts eaten',S.st.ate],['Bosses defeated',S.st.boss],['Perfect feasts',S.st.perfect],['Special donuts',S.st.special],['Daily challenges',S.claimed.length]].map(r=>`<div class="stat"><span>${r[0]}</span><b>${r[1]}</b></div>`).join('')}<small>Records are stored on this device only.</small></div>${medalCard()}${level()}${back()}`},
 skins:()=>{const nx=SKINS.find(k=>k[2]>S.total),tabs=`<div class="row tabs">${[['skins','Characters'],['trail','Trails'],['theme','Themes']].map(t=>btn('col:'+t[0],t[1],col===t[0]?'on':'')).join('')}</div>`;claimFree();
  const head=`<h2>Collection</h2><p><b>${wallet()}</b> 🍩 to spend</p>${tabs}`;
  if(col!=='skins')return`${head}${shopList(col==='trail'?TRAILS:THEMES,col)}<p><small>Cosmetic only. No real money. Spending does not affect character unlocks.</small></p>${back()}`;
  return`${head}<div class="card stage"><div class="hero"><img class="face" alt="" src="${skinArt(heroIdx())}"></div><b class="hname">${heroName()}</b><small>${HERO_P[heroIdx()][0]}. ${HERO_P[heroIdx()][1]}</small>${nx?bar(S.total/nx[2],nx[1])+`<small>${nx[2]-S.total} more donuts earned to unlock ${nx[0]}</small>`:''}</div>
  <div class="row two">${SKINS.map((k,i)=>btn('skin:'+i,face(k[1])+'<br>'+k[0]+'<br><small>'+(S.total<k[2]?'🔒 '+k[2]:S.skin===i&&rareIdx()<0?'✓ Wearing':'Wear')+'</small>',S.skin===i&&rareIdx()<0?'on':'',S.total<k[2]?'disabled':'')).join('')}</div><h2>Rare</h2><div class="rares">${RARE.map((r,i)=>{const h=r[3](),on=rareIdx()===i;return`<button data-a="rare:${r[0]}" class="${on?'on':''}" ${h?'':'disabled'}><img class="face" alt="" src="${skinArt(8+i)}">${r[1]}<small>${on?'✓ Wearing':h?'Wear':r[4]}</small></button>`}).join('')}</div>${back()}`},
 awards:()=>(ACH.forEach(a=>{if(SECRET[a[0]]&&S.ach[a[0]]){a[2]=SECRET[a[0]][0];a[3]=SECRET[a[0]][1]}}),`<h2>🏅 Awards</h2><p>${ACH.filter(a=>S.ach[a[0]]).length} of ${ACH.length} unlocked</p>${btn('card','🏅 Share my collection')}${mastery()}${obitBook()}<h2>Awards</h2><div class="medals">${ACH.map(a=>{const v=Math.min(a[5],life(null,a[4])),ok=S.ach[a[0]];return`<div class="${ok?'got':''}"><div class="hex">${a[1]}</div><b>${a[2]}</b><small>${a[3]}</small>${ok?`<small>✓ +${a[6]} 🍩</small>`:`${bar(v/a[5],'#ffc940')}<small>${v}/${a[5]} · +${a[6]} 🍩</small>`}</div>`}).join('')}</div>${back()}`),
 opts:()=>`<h2>⚙️ Options</h2><small>Echo Feast II · version 3.3</small>
  <h2>Sound</h2><div class="card"><small>Master volume</small>${range('vol','Master volume',0,1,.1)}</div>${tog('music','🎵 Music')}${slider('mvol','Music volume',0,1,.1)}${tog('sound','🔊 Effects')}${slider('svol','Effects volume',0,1,.1)}${slider('vvol','Voice volume',0,1,.1)}${tog('amb','🌌 Ambience')}${btn('sounds','🔊 Sound test')}
  <h2>Controls</h2><div class="card"><div class="row">${btn('ctl:drag','👆 Drag',S.ctl2==='drag'?'on':'')}${btn('ctl:stick','🕹️ Stick',S.ctl2==='stick'?'on':'')}</div><br><b>Sensitivity</b>${range('sens','Sensitivity',.8,2.4,.1)}<small>Higher is faster.</small></div>${tog('buzz','📳 Vibration')}
  <h2>Screen</h2><div class="card"><b>Screen shake</b><div class="row">${[[0,'Off'],[50,'Low'],[100,'Full']].map(e=>btn('shake:'+e[0],e[1],S.shake===e[0]?'on':'')).join('')}</div></div>${tog('noflash','✨ Reduce flashing')}${tog('calm','🧘 Reduced motion')}${tog('core','❤️ Show hit point when in danger')}${tog('talk','💬 Character chatter')}<div class="card"><b>Echo ghost look</b><div class="row">${[['classic','Classic'],['new','New (preview)']].map(e=>btn('echo:'+e[0],e[1],S.echo===e[0]?'on':'')).join('')}</div></div><div class="card"><b>Visual quality</b><div class="row">${['auto','high','medium','low'].map(q=>btn('q:'+q,q[0].toUpperCase()+q.slice(1),S.q===q?'on':'')).join('')}</div></div>
  <h2>Help and progress</h2>${btn('tut','🎓 Replay tutorial')}${btn('data','💾 Backup and reset')}${back()}`,
 sounds:()=>`<h2>Sound test</h2><p>${S.sound?'Tap to hear. Volumes are set in Settings.':'Sound is off. Turn on Effects in Settings.'}</p><h2>Voices</h2><div class="row two">${VOICES.map(v=>btn('vox:'+v[0],v[1])).join('')}</div><h2>Effects</h2><div class="row two">${SOUNDS.map(v=>btn('snd:'+v[0],v[1])).join('')}</div>${btn('opts','Back','back dockit')}`,
 data:()=>`<h2>💾 Your progress</h2><div class="card"><b>Export</b><br><small>Copy this text and keep it somewhere safe.</small><textarea id="exp" readonly>${JSON.stringify(S)}</textarea>${btn('copy','Copy backup')}</div><div class="card"><b>Import</b><br><small>Paste a backup. It replaces the progress on this device.</small><textarea id="imp" placeholder="Paste backup here"></textarea>${btn('import','Import')}<p id="msg"></p></div>${btn('reset','Reset all progress','danger')}${btn('opts','Back','back dockit')}`};
const VOICES=[['hero','You','Not the donut!'],['echo','Echo','Copy. Paste.'],['dash','Dasher','LEFT! No, right!'],['stalk','Stalker','behind you. again.'],['trick','Trickster','For my next trick...'],['king','King Echo','KNEEL, SNACK!'],['queen','Phantom Queen','How dreadfully round.'],['warden','The Warden','Stay. In. Lane.']];
const SOUNDS=[['eat','Donut'],['spawn','New ghost'],['near','Close call'],['feast','Feast'],['reversal','Tables turned'],['ghost','Ghost eaten'],['chomp','Chomp'],['combo','Combo'],['perfect','Perfect'],['power','Power-up'],['rare','Rare donut'],['dare','Dare'],['shield','Shield'],['warn','Feast ending'],['record','New best'],['boss','Boss arrives'],['bosshit','Boss hit'],['bossdown','Boss down'],['over','Defeat'],['win','Record']];
const range=(k,l,a,b,st)=>`<input type="range" data-k="${k}" min="${a}" max="${b}" step="${st}" value="${S[k]}" aria-label="${l}">`;
const slider=(k,l,a,b,st)=>`<div class="card"><small>${l}</small>${range(k,l,a,b,st)}</div>`;
const calmUI=()=>document.body.classList&&document.body.classList.toggle('calm',!!S.calm);
box.oninput=e=>{const k=e.target.dataset&&e.target.dataset.k;if(k){S[k]=+e.target.value;save();levels()}};
function pause(){if(state!=='play')return;state='pause';checkpoint();J=null;pz.hidden=true;show(`<h2>Paused</h2><div class="card stage"><small>${MODES[G.mode].n} score</small><h2>${G.score}</h2>${G.tut==null?`<small>${G.m.t}: ${goal(G.m)}</small>`:''}</div>${btn('resume','Resume','main dockit')}${btn('play','Restart')}${btn('menu','Home')}<div class="row two">${btn('mute:music',S.music?'🎵 Music on':'🎵 Music off')}${btn('mute:sound',S.sound?'🔊 Sound on':'🔇 Sound off')}</div>`)}
function over(){const timeUp=G.mode==='daily'&&G.frames>=3600;state='dying';J=null;pz.hidden=true;shake=timeUp?0:18;if(S.buzz)try{navigator.vibrate(200)}catch(e){}sfx(timeUp?'tick':'over');
 const g=G;g.ban=null;g.say=null;if(timeUp)g.log.push('⏱️');else autopsy(g);const{l,rec}=record(g);g.record=rec;g.avg=g.mod?0:trend(g);
 S.games++;bank(g);
 const fresh=owned()>g.skins0;
 const reveal=()=>{if(G!==g||state!=='dying')return;state='over';skipDeath=null;if(rec||g.mode==='daily'&&g.frames>=3600)sfx('win');else if(g.up)sfx('level');
  if(ac){stingEnd=ac.currentTime+(rec?4.2:6.5);nextT=0;beat=0}show(results(g,l,rec,fresh));if(rec||g.up||fresh)confetti();
  let t=0;const el=box.querySelector&&box.querySelector('.big');if(el){const up=()=>{t++;el.textContent=Math.round(g.score*Math.min(1,t/40));if(t<40)requestAnimationFrame(up)};up()}};skipDeath=()=>{if(g.dead>18)reveal()};setTimeout(reveal,timeUp?700:1100)}
let skipDeath=null;
const TOUR=[['.modes','Pick a mode. Chill is easy, Classic is endless, Rush is a 60s race.'],['.quests','Mission, daily and weekly challenges. Tap one to see them all.'],['.nav','Guide, Stats, Awards, Collection and Settings live here. In Settings you can change control, speed, music, sound, vibration or replay the tutorial.'],['.main','Tap Play. Good luck!']];
function tour(i){const t=$('tour');ui.querySelectorAll&&ui.querySelectorAll('.hi').forEach(e=>e.classList.remove('hi'));
 if(i>=TOUR.length||i<0){t.hidden=true;S.toured=1;save();box.scrollTop=0;return}
 const el=ui.querySelector&&ui.querySelector(TOUR[i][0]);if(el){el.classList.add('hi');if(box.contains(el))el.scrollIntoView({block:'nearest'});t.classList.toggle('top',dock.contains(el))}
 t.hidden=false;t.innerHTML=`<p>${TOUR[i][1]}</p><div class="row"><button data-i="-1">Skip</button><button class="main" data-i="${i+1}">${i===TOUR.length-1?'Done':'Next '+(i+1)+'/4'}</button></div>`}
$('tour').onclick=e=>{const b=e.target.closest('button');if(b)tour(+b.dataset.i)};
$('skip').onclick=()=>{S.tut=1;save();menu()};
ui.onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled||performance.now()-shownAt<250)return;if(S.tut&&!$('tour').hidden)tour(-1);const[a,v,w]=b.dataset.a.split(':');wake();if(a!=='snd'&&a!=='vox')sfx('click');
 if(a==='play')start(state!=='menu'&&G&&G.vs);
 else if(a==='code')show(codePage());
 else if(a==='snd')sfx(v,2);else if(a==='vox'){const o=VOICES.find(o=>o[0]===v);if(o)babble(v,o[2])}
 else if(a==='accept'){const v=parseCode($('code').value);if(!v){$('msg').textContent='That code does not work. Copy it again, including EF2.';return}start(v)}
 else if(a==='cardstyle'){cardStyle=v;makeCard()}
 else if(a==='copytext')copyOut(shareText(cardG),b);
 else if(a==='shake'){S.shake=+v;save();const y=ui.scrollTop;show(pages.opts());ui.scrollTop=y}else if(a==='menu'){if(state==='pause')quit(G);menu()}else if(a==='resume'){state='play';ui.hidden=true;pz.hidden=false;J=null;G.count=90}
 else if(a==='mute'){S[v]=S[v]?0:1;save();levels();b.innerHTML=decorate(v==='music'?(S.music?'🎵 Music on':'🎵 Music off'):(S.sound?'🔊 Sound on':'🔇 Sound off'))}
 else if(a==='daily'){const c=challenge();S.mod=0;if(c.m&&!c.m.includes(S.mode))S.mode=c.m[0];if(state==='pause')quit(G);save();start()}
 else if(a==='col'){col=v;show(pages.skins())}
 else if(a==='buy'){if(buy(v))show(pages.skins())}
 else if(a==='equip'){S[v]=w;save();show(pages.skins())}
 else if(a==='echo'){S.echo=v==='new'?'new':'classic';save();show(pages.opts())}
 else if(a==='q'){S.q=v;lowAuto=false;fAvg=16;calmFor=0;holdFor=10000;save();size();show(pages.opts())}
 else if(a==='card'){cardG=state==='over'?G:null;cardStyle=cardG&&cardG.death&&!cardG.record?'roast':'flex';makeCard()}
 else if(a==='sharecard')sendCard(b);else if(a==='savecard'){saveCard();b.textContent='Saved to downloads'}
 else if(a==='copy'){const t=$('exp');const no=()=>{t.select();b.textContent='Select all and copy'};try{navigator.clipboard.writeText(t.value).then(()=>b.textContent='Copied!',no)}catch(err){no()}}
 else if(a==='import'){let d=null;try{d=JSON.parse($('imp').value)}catch(err){}
  if(!d||typeof d!=='object'||!d.scores||typeof d.total!=='number'){$('msg').textContent='That is not a valid Echo Feast backup. Nothing was changed.';return}
  if(!b.dataset.sure){b.dataset.sure=1;b.textContent='Tap again to replace';return}
  try{localStorage.setItem(KEY+'.before-import',JSON.stringify(S))}catch(err){}S=clean(d);dropCheckpoint();save();calmUI();levels();menu()}
 else if(a==='reset'){if(!b.dataset.sure){b.dataset.sure=1;b.textContent='Tap again to erase everything';return}try{localStorage.setItem(KEY+'.before-reset',JSON.stringify(S))}catch(err){}S=fresh();dropCheckpoint();save();calmUI();levels();menu()}
 else if(pages[a])show(pages[a]());
 else if(a==='tut'){S.tut=0;S.toured=0;save();start()}
 else if(a==='tab'){tab=v;show(pages.board())}
 else if(a==='mode'){S.mode=v;save();menu()}
 else if(a==='rare'){const r=RARE.find(r=>r[0]===v);if(r&&r[3]()){S.rare=v;save();sfx('unlock')}show(pages.skins())}
 else if(a==='mod'){S.mod=S.mod?0:1;save();if(state==='menu'&&box.querySelector('.modes'))menu();else show(pages.miss())}
 else if(a==='skin'){S.rare='';S.skin=+v;save();show(pages.skins())}
 else if(a==='share')copyOut(shareText(G),b);
 else{if(a==='ctl')S.ctl2=v;else S[a]=S[a]?0:1;save();calmUI();levels();const y=ui.scrollTop;show(pages.opts());ui.scrollTop=y}};
pz.onclick=pause;document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
let J=null;
c.onpointerdown=e=>{if(state==='dying'&&skipDeath)return skipDeath();if(J)return;try{c.setPointerCapture(e.pointerId)}catch(err){}J={id:e.pointerId,x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY}};
c.onpointermove=e=>{if(!J||e.pointerId!==J.id)return;if(state==='play'&&!G.count&&S.ctl2==='drag'){const k=S.sens*c.width/c.clientWidth/scale,p=G.p;p.x=Math.max(10,Math.min(W-10,p.x+(e.clientX-J.x)*k));p.y=Math.max(10,Math.min(H-10,p.y+(e.clientY-J.y)*k))}J.x=e.clientX;J.y=e.clientY;
 const dx=J.x-J.sx,dy=J.y-J.sy,d=Math.hypot(dx,dy);if(d>40){J.sx=J.x-dx/d*40;J.sy=J.y-dy/d*40}};
c.onpointerup=c.onpointercancel=c.onlostpointercapture=e=>{if(J&&e.pointerId===J.id)J=null};
c.oncontextmenu=e=>e.preventDefault();addEventListener('pagehide',()=>{pause();save()});addEventListener('blur',()=>{J=null});
// smooth position between recorded points
const base=q=>{const n=q.path.length-1,m=q.t%(2*n),u=m>n?2*n-m:m,i=Math.min(n-1,Math.floor(u)),f=u-i,a=q.path[i],b=q.path[i+1];return{x:a.x+(b.x-a.x)*f,y:a.y+(b.y-a.y)*f}};
const gpos=q=>{const v=base(q);if(q.ox){v.x+=q.ox;v.y+=q.oy}return v};
// swept test: checks the whole line moved since the last step, so fast swipes cannot tunnel
const graceOf=g=>MODES[g.mode].grace*(g.mod==='haunt'?.5:1);
const near=(a,r)=>{const p=G.p,l=G.seg||p,dx=p.x-l.x,dy=p.y-l.y,L=dx*dx+dy*dy,t=L?Math.max(0,Math.min(1,((a.x-l.x)*dx+(a.y-l.y)*dy)/L)):0;return Math.hypot(l.x+dx*t-a.x,l.y+dy*t-a.y)<r};
function step(){if(state!=='play')return;const g=G,p=g.p,M=MODES[g.mode];
 if(g.flash)g.flash--;if(g.chainT)g.chainT--;if(g.ban&&!--g.ban.l)g.ban=null;if(g.stop){g.stop--;return}
 if(g.count){g.count--;return}
 g.frames++;if(g.toast)g.toast.l--;g.path.push({x:p.x,y:p.y});if(g.path.length>600)g.path.shift();
 if(g.safe)g.safe--;if(g.double)g.double--;if(g.chomp)g.chomp--;
 if(J&&S.ctl2==='stick'){const dx=J.x-J.sx,dy=J.y-J.sy,d=Math.hypot(dx,dy);if(d>6){const v=Math.min(d,40)/40*3.6*S.sens/1.3;p.x=Math.max(10,Math.min(W-10,p.x+dx/d*v));p.y=Math.max(10,Math.min(H-10,p.y+dy/d*v))}}
 g.seg=g.last||{x:p.x,y:p.y};{const v=g.vel||{x:0,y:0};g.vel={x:v.x*.85+Math.max(-4,Math.min(4,p.x-g.seg.x))*.15,y:v.y*.85+Math.max(-4,Math.min(4,p.y-g.seg.y))*.15}}g.last={x:p.x,y:p.y};
 const o=g.path[g.path.length-2];if(o&&Math.hypot(p.x-o.x,p.y-o.y)>.3)g.dir=Math.atan2(p.y-o.y,p.x-o.x);
 if(g.mode==='daily'&&g.frames>=3600)return over();if(g.mode==='daily'&&g.frames===3000){g.double=600;shout(g,'FINAL RUSH','Double points for 10 seconds','#ffc940');sfx('feast')}if(g.freeze)g.freeze--;
 if(g.mode==='daily'&&g.frames>=3300&&g.frames%60===0)sfx('warn',(g.frames-3300)/60>>1);
 if(g.feast&&!--g.feast){g.feastEnd=g.frames;g.ghosts.forEach(q=>{q.age=0;q.grazed=0});if(g.boss)g.boss.hurt=90}
 if(g.tut==null&&(g.feast===80||g.feast===53||g.feast===26))sfx('warn',g.feast===26?2:g.feast===53?1:0);
 if(g.seed.k&&!--g.seed.life)g.seed.k=null;
 if(g.magnet){g.magnet--;const d=Math.hypot(p.x-g.seed.x,p.y-g.seed.y);if(d<170&&d>1){g.seed.x+=(p.x-g.seed.x)/d*3;g.seed.y+=(p.y-g.seed.y)/d*3}}
 if(near(g.seed,23)){const sk=g.seed.k,sr=g.seed.r;g.seeds++;g.chain=g.chainT?g.chain+1:1;g.chainT={chill:240,classic:180,daily:150}[g.mode];const mul=g.tut!=null?1:Math.min(5,1+Math.floor((g.chain-1)/2)),pts=10*mul*(g.double?2:1);g.score+=pts;g.chomp=18;g.pop=10;sfx('eat',g.chain-1);if(S.buzz)try{navigator.vibrate(15)}catch(e){}wave(g.seed.x,g.seed.y,'#ffc940',44);burst(g.seed.x,g.seed.y,'#ffc940','+'+pts);
  if(g.tut==null&&(g.chain===5||g.chain===9)){shout(g,'STREAK x'+mul,'Keep grabbing fast','#ffc940');sfx('combo',g.chain)}
  if(g.mode==='chill'&&g.tut==null&&g.seeds%10===0&&!g.shield){g.shield=1;shout(g,'SHIELD BACK','Chill bonus every 10 donuts','#38e8ff');sfx('power')}
  if(g.path.length>1){const k=kindFor(g);g.ghosts.push({path:g.path,t:0,age:0,k,born:g.frames});sfx('spawn');wave(g.path[0].x,g.path[0].y,KINDS[k].col,36)}if(g.ghosts.length>M.max)g.ghosts.shift();
  g.path=[];g.seed=nextDonut(g);if(sk)eatSpecial(g,sk,sr);const nk=g.ghosts.length&&g.ghosts[g.ghosts.length-1].k;if(nk)announce(g,nk);
  if(g.tut==null&&g.seeds%15===12&&!g.boss)spawnBoss(g);if(g.tut==null&&g.seeds%15===8&&!g.boss)startRain(g);if(g.tut==null&&g.seeds%7===3&&!g.boss&&!g.feast&&g.seeds%5)startDare(g);if(g.seeds%5===0)g.log.push('🍩');
  if(g.seeds%5===0){startFeast(g,feastLen(g),true);shout(g,'TABLES TURNED','Eat the blue ghosts!','#4ef0c0');burst(W/2,H/2,'#4ef0c0','FEAST!')}
  if(g.seeds%M.pe===0&&g.mod!=='bare'){const k=Object.keys(POW)[Math.floor(roll(g,'power',g.seeds)*4)];g.pow={k,...seededSpot(g,'power',g.seeds),life:480}}}
 if(g.pow){if(near(g.pow,25)){const k=g.pow.k;g.pows++;if(k==='shield')g.shield=1;else g[k]={magnet:420,freeze:240,double:480}[k];sfx('power');wave(g.pow.x,g.pow.y,POW[k][0],80);shout(g,...{shield:['SHIELD UP','Blocks one hit'],magnet:['MAGNET','Donuts fly to you'],freeze:['DEEP FREEZE','Ghosts cannot move'],double:['DOUBLE','2X every point']}[k],POW[k][0]);g.flash=10;burst(g.pow.x,g.pow.y,POW[k][0],k.toUpperCase());g.pow=null}else if(!--g.pow.life)g.pow=null}
 for(let i=g.ghosts.length-1;i>=0;i--){const q=g.ghosts[i];if(!g.freeze)moveGhost(g,q);
  const at=gpos(q);if(q.landed&&!g.feast)continue;if(!near(at,18)){if(g.tut==null&&!g.feast&&!g.safe&&!q.grazed&&q.age>graceOf(g)&&near(at,30)){q.grazed=1;q.shock=g.frames+40;closeCall(g,at);if(Math.random()<.6)say(g,'hero','hero_close',1);else say(g,q,'miss',1)}continue}
  if(g.feast){const pts=20*2**Math.min(g.combo++,5);g.score+=g.double?pts*2:pts;g.chomp=18;g.ate++;g.best=Math.max(g.best||0,g.combo);g.stop=5;g.flash=8;shake=9;shout(g,['CHOMP!','TASTY!','COMBO!','INSANE!','GODLIKE!'][Math.min(g.combo,5)-1],g.combo+'x chain  +'+pts,'#ffe14d');sfx('ghost',g.combo);if(S.buzz)try{navigator.vibrate(25)}catch(e){}wave(at.x,at.y,'#38e8ff',50+g.combo*12);burst(at.x,at.y,'#38e8ff','+'+pts);g.husks.push({x:at.x,y:at.y,k:q.k||'echo',t:0});g.ghosts.splice(i,1);if(g.freeze)g.iced=(g.iced||0)+1;g.kills[q.k||'echo']=(g.kills[q.k||'echo']||0)+1;sfx('chomp',g.combo);if(g.ghosts.length&&Math.random()<.4)say(g,pick(g.ghosts),'mourn',1);feastEat(g);perfect(g)}
  else if(q.age>graceOf(g)&&!g.safe){if(g.tut!=null&&!g.shield){g.safe=60;shake=8;sfx('hit');burst(p.x,p.y,'#ff4d6d','OUCH! Dodge it');g.tt=0;continue}if(g.shield){g.shield=0;g.safe=90;g.hitTaken=1;g.log.push('🛡️');g.ghosts.splice(i,1);shake=10;sfx('shield');wave(p.x,p.y,'#38e8ff',90);burst(p.x,p.y,'#6cc6ff','SAVED')}else{g.killer=(g.freeze?'a frozen ':q.k&&q.k!=='echo'?'a ':'an ')+KINDS[q.k||'echo'].n;g.killPos=at;g.killQ=q;sfx('hit');return over()}}}
 if(g.tut!=null)return coach(g);
 moveBoss(g);if(hitBoss(g))return;events(g);dareStep(g);duo(g);idle(g);if(g.frames%90===0)chatter(g);if(g.frames%15===0)checkAch(g);checkDaily(g);
 if(!g.beat&&g.best0&&!g.mod&&g.score>g.best0){g.beat=1;g.toast={t:'★ NEW BEST  past '+g.best0,l:180};sfx('record')}
 const val=stat(g);if(val>(S.mbest||0))S.mbest=val;
 if(val>=g.m.n){S.done++;S.mbest=0;g.won=(g.won||0)+1;(g.list=g.list||[]).push(g.m.t);g.score+=100;S.total+=g.m.r;save();sfx('award');shout(g,'MISSION CLEAR',g.m.t+'  +100 and '+g.m.r+' donuts','#ffb627');g.m=mission()}}
const stat=g=>({seeds:g.seeds,ate:g.ate,secs:Math.floor(g.frames/60),score:g.score,pows:g.pows,best:g.best||0})[g.m.s];
