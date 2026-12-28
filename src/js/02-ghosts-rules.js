// ===== Echo Feast II: ghosts, specials, bosses, daily challenge, achievements =====
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const KINDS={echo:{n:'Echo',col:'#ff4d6d'},dash:{n:'Dasher',col:'#ff8a1f'},stalk:{n:'Stalker',col:'#e34bd6'},trick:{n:'Trickster',col:'#4dffc3'}};
// Gradual: echoes only at first, Dashers after 6 donuts, Stalkers after 11 (never in Chill).
function kindFor(g){const i=g.made++;if(g.tut!=null)return'echo';if(g.seeds>16&&g.mode!=='chill'&&i%5===4)return'trick';if(g.seeds>11&&g.mode!=='chill'&&i%4===3)return'stalk';if(g.seeds>6&&i%3===2)return'dash';return'echo'}
function announce(g,k){if(g.met[k])return;g.met[k]=1;if(k==='dash')shout(g,'DASHER','Shakes, then lunges','#ff8a1f');if(k==='stalk')shout(g,'STALKER','Cuts off your path','#e34bd6');if(k==='trick')shout(g,'TRICKSTER','Watch for its landing mark','#4dffc3')}
const ramp=g=>g.tut!=null?1:(g.mod==='over'?1.25:1)*.9+Math.min(.34,g.seeds*.006+(g.mode==='classic'?g.frames/36000:0));
function moveGhost(g,q){const M=MODES[g.mode];let v=M.sp*ramp(g);q.age++;
 if(q.k==='dash'&&!g.feast){const c=q.age%150;{const w=c>=80&&c<115;if(w&&!q.wind)sfx('wind');q.wind=w}v*=c<80?.7:q.wind?0:2.1}else q.wind=0;
 // the Trickster skips ahead along its own path, but always shows where it will land first
 if(q.k==='trick'&&!g.feast){const c=q.age%240;if(c===180)q.jump=q.t+60;if(c===230&&q.jump!==undefined){q.t=q.jump;q.jump=undefined;q.landed=18;sfx('spawn')}}else q.jump=undefined;
 if(q.landed)q.landed--;q.t+=v;
 const pv=g.vel||{x:0,y:0};
 if(q.k==='stalk'){const b=base(q),dx=g.p.x+pv.x*28-b.x,dy=g.p.y+pv.y*28-b.y,d=Math.hypot(dx,dy)||1,m=g.feast?0:Math.min(34,d);
  q.ox=(q.ox||0)+(dx/d*m-(q.ox||0))*.02;q.oy=(q.oy||0)+(dy/d*m-(q.oy||0))*.02}}

// special donuts: they turn back into normal donuts when their timer ends
const SPEC={gold:{n:'GOLDEN',col:'#ffd23f',life:420},rainbow:{n:'RAINBOW',col:'#7df9ff',life:420},mystery:{n:'MYSTERY',col:'#c58bff',life:420},rare:{n:'ROYAL',col:'#ff3fa4',life:330}};
function nextDonut(g){const s=g.tut==null?seededSpot(g,'donut',g.seeds,g.seeds%2===0):spot();if(g.tut==null&&g.seeds>=3){const a=roll(g,'item',g.seeds);const k=a<.02?'rare':a<.07?'rainbow':a<.15?'mystery':a<.25?'gold':null;if(k){s.k=k;s.life=SPEC[k].life;s.r=roll(g,'mystery',g.seeds);sfx('rare')}}return s}
function eatSpecial(g,k,roll=rng()){const s=SPEC[k],mul=g.double?2:1;let msg='';g.specials++;
 if(k==='gold'){g.score+=50*mul;msg='+'+50*mul+' points'}
 if(k==='rare'){g.score+=200*mul;g.bonus+=10;msg='+'+200*mul+' points  +10 donuts'}
 if(k==='rainbow'){startFeast(g,Math.max(g.feast,300));msg='All ghosts are edible!'}
 if(k==='mystery'){const r=Math.floor(roll*5);if(r===0){g.score+=100*mul;msg='+'+100*mul+' points'}else if(r===1){g.shield=1;msg='Shield'}else if(r===2){g.magnet=420;msg='Magnet'}else if(r===3){g.freeze=240;msg='Freeze'}else{g.double=480;msg='Double points'}}
 shout(g,s.n+' DONUT',msg,s.col);sfx('special');wave(g.p.x,g.p.y,s.col,100);burst(g.p.x,g.p.y,s.col)}
function startFeast(g,len,fresh){const turn=!g.feast&&g.tut==null;if(!g.feast||fresh){g.combo=0;g.cleared=0}g.feast=len;g.flash=14;sfx('feast');if(turn)reversal(g)}
const stage=c=>c>=5?3:c>=3?2:c>=1?1:0;
function feastEat(g){g.feast=Math.min(Math.max(g.feast,feastLen(g)),g.feast+30);
 if(g.combo===3){shout(g,'FEAST STAGE II','Longer chain, bigger points','#ffb627');sfx('combo',3)}
 if(g.combo===5){shout(g,'FEAST STAGE III','Maximum value per ghost','#ff8ad8');sfx('combo',7)}}
function perfect(g){if(g.cleared||g.combo<3||g.ghosts.length||g.tut!=null)return;g.cleared=1;g.cheer=90;g.perfects++;g.log.push('✨');g.stop=12;say(g,'hero','hero_perfect',2);const pts=100*g.combo*(g.double?2:1);g.score+=pts;g.bonus+=3;
 shout(g,'PERFECT FEAST','+'+pts+'  +3 donuts','#4ef0c0');sfx('perfect');wave(g.p.x,g.p.y,'#4dffc3',260);for(let i=0;i<7;i++)burst(40+i*47,180+(i%2)*90,SKINS[i].at(1));g.feast=Math.min(g.feast,75)}

// bosses: every 15 donuts from the 12th. Three hits, only while a feast is on.
function spawnBoss(g){const k=BORDER[(g.bossN++)%3];g.boss={k,x:g.p.x<W/2?W-50:50,y:g.p.y<H/2?H-70:70,hp:3,hurt:0,t:0,warn:120,vx:0,vy:0,mode:'move'};
 g.ban=null;sfx('boss');g.dare=null;say(g,'boss',k,2)}
function moveBoss(g){const b=g.boss;if(!b)return;if(b.warn){b.warn--;return}if(b.hurt)b.hurt--;if(g.freeze)return;const p=g.p,rage=3-b.hp,sp=MODES[g.mode].sp*(1+rage*.14);b.t++;
 if(g.feast){b.lane=null;const dx=b.x-p.x,dy=b.y-p.y,d=Math.hypot(dx,dy)||1;b.x+=dx/d*.55;b.y+=dy/d*.55;b.mode='move';b.t=0}
 else if(b.k==='warden')wardenStep(g,b,sp,rage);
 else if(b.k==='king'){const c=b.t%(300-rage*40)+rage*40;if(c<200){const dx=p.x-b.x,dy=p.y-b.y,d=Math.hypot(dx,dy)||1;b.x+=dx/d*.62*sp;b.y+=dy/d*.62*sp;b.mode='move'}
  else if(c<260){if(c===200){const d=Math.hypot(p.x-b.x,p.y-b.y)||1;b.vx=(p.x-b.x)/d*5*sp;b.vy=(p.y-b.y)/d*5*sp;sfx('wind')}b.mode='aim'}
  else if(c<290){b.mode='charge';b.x+=b.vx;b.y+=b.vy}else b.mode='move'}
 else{const c=b.t%280;if(c<210){const a=b.t/75,tx=W/2+Math.cos(a)*130,ty=H/2+Math.sin(a*2)*200;b.x+=clamp(tx-b.x,-2,2)*sp;b.y+=clamp(ty-b.y,-2,2)*sp;b.mode='move'}
  else{if(c===210){b.tx=clamp(p.x+(p.x<W/2?90:-90),30,W-30);b.ty=clamp(p.y,30,H-30);sfx('wind')}b.mode='blink';if(c===279){b.x=b.tx;b.y=b.ty}}}
 b.x=clamp(b.x,28,W-28);b.y=clamp(b.y,28,H-28)}
// returns true when the run has ended
function hitBoss(g){const b=g.boss;if(!b||b.warn||!(near(b,30)||b.lane&&!g.feast&&inLane(g,b.lane)))return false;
 if(g.feast){if(!b.hurt){b.hp--;b.hurt=90;if(b.hp){shout(g,'PHASE '+(4-b.hp),'The boss is faster','#ff3fb4');b.t=0;say(g,'boss',b.k+'_hurt',2)}shake=12;sfx('bosshit');wave(b.x,b.y,'#ffc940',90);burst(b.x,b.y,'#ffb627','HIT!');
   if(!b.hp){S.bk[b.k]=(S.bk[b.k]||0)+1;if(!g.hitTaken)g.flawless=1;const pts=1000*(g.double?2:1);g.score+=pts;g.bonus+=15;g.bosses++;g.log.push('👑');g.husks.push({x:b.x,y:b.y,boss:b.k,t:0});g.cheer=80;g.boss=null;shout(g,'BOSS DOWN','+'+pts+'  +15 donuts','#ffb627');sfx('bossdown');wave(b.x,b.y,'#ffc940',300);wave(b.x,b.y,'#ff3fb4',180);for(let i=0;i<5;i++)burst(b.x,b.y,SKINS[i][1])}}}
 else if(!b.hurt&&!g.safe){if(g.shield){g.shield=0;g.safe=90;b.hurt=90;g.hitTaken=1;shake=10;sfx('shield');burst(g.p.x,g.p.y,'#6cc6ff','SAVED')}else{g.killer=BOSSES[b.k].n.replace(/^The /,'the ');g.killBoss=b.k;g.killQ=null;g.killPos={x:b.x,y:b.y};over();return true}}
 return false}

// daily challenge: chosen from the date only, so the same for everyone on that date
const DAILY=[['seeds',20,'Grab 20 donuts'],['ate',8,'Eat 8 ghosts'],['secs',75,'Survive 75 seconds',['chill','classic']],['score',900,'Score 900'],['pows',3,'Grab 3 power-ups'],['best',4,'Eat 4 ghosts in one feast'],['specials',2,'Eat 2 special donuts']];
const DREWARD=25;
const dayNo=d=>Math.round(Date.parse(d+'T00:00:00Z')/864e5);
const DAILY2=[...DAILY,['closes',6,'Make 6 close calls'],['bosses',1,'Defeat a boss'],['perfects',1,'Finish a Perfect Feast'],['score',2500,'Score 2,500']];
const challenge=(d=today())=>{const list=d<'2026-12-26'?DAILY:DAILY2,c=list[dayNo(d)%list.length];return{s:c[0],n:c[1],t:c[2],m:c[3]}};
const dailyDone=(d=today())=>S.claimed.includes(d);
const val2=(g,s)=>s==='specials'?g.specials:s==='secs'?Math.floor(g.frames/60):s==='best'?(g.best||0):g[s]||0;
function checkDaily(g){const d=g.day,c=challenge(d);if(dailyDone(d)||c.m&&!c.m.includes(g.mode)||val2(g,c.s)<c.n)return;S.claimed.push(d);S.claimed=S.claimed.slice(-400);S.total+=DREWARD;g.dailyWon=1;save();shout(g,'DAILY DONE','+'+DREWARD+' donuts','#4ef0c0');sfx('award')}
const dcard=()=>{const c=challenge(),ok=dailyDone();return`<div class="card dcard ${ok?'done':''}"><b>📅 Daily challenge</b><em>${ok?'✅ Claimed':'+'+DREWARD+' 🍩'}</em><br>${c.t} in one run<br><small>${ok?'New one tomorrow':(c.m?'Chill or Classic':'Any mode')+'. Resets at midnight'}</small>${ok?'':btn('daily','▶ Play it')}</div>`};

// achievements: id, icon, name, description, stat, target, donut reward
const ACH=[['ghost1','👻','First Bite Back','Eat your first ghost','ate',1,5],['ghost100','🧛','Ghost Buster','Eat 100 ghosts in total','ate',100,30],['surv60','⏱️','One Minute','Survive 60s in one run','long',60,10],['surv180','🕰️','Marathon','Survive 3 minutes in one run','long',180,40],
 ['chain3','⛓️','Chain Gang','3x chain in one feast','chain',3,10],['chain6','🔥','Unstoppable','6x chain in one feast','chain',6,35],['don100','🍩','Box of 100','Collect 100 donuts','total',100,10],['don1000','🏭','Donut Factory','Collect 1,000 donuts','total',1000,50],
 ['boss1','👑','Regicide','Defeat a boss','boss',1,25],['boss10','🗡️','Boss Hunter','Defeat 10 bosses','boss',10,75],['perf1','✨','Clean Plate','Finish a Perfect Feast','perfect',1,15],['spec25','🌈','Collector','Eat 25 special donuts','special',25,30],['sc3000','💎','Legendary','Score 3,000 in one run','score',3000,50]];
ACH.push(['s_close','❓','Secret','Hidden award','secretClose',1,20],['s_shield','❓','Secret','Hidden award','secretBare',1,20],['s_boss','❓','Secret','Hidden award','secretBoss',1,30],['s_graze','❓','Secret','Hidden award','secretGraze',1,25],['s_ice','❓','Secret','Hidden award','secretIce',1,20]);
const SECRET={s_close:['Daredevil','10 close calls in one run'],s_shield:['Untouchable','Reach 20 donuts without a power-up'],s_boss:['Flawless','Beat a boss without ever being hit'],s_graze:['Threading','Chain 4 close calls'],s_ice:['Cold Cuts','Eat 4 ghosts while they are frozen']};
const life=(g,k)=>k==='secretClose'?+!!(g&&g.closes>=10):k==='secretBare'?+!!(g&&g.seeds>=20&&!g.pows&&g.mod!=='bare'):k==='secretBoss'?+!!(g&&g.flawless):k==='secretGraze'?+!!(g&&g.closeBest>=4):k==='secretIce'?+!!(g&&g.iced>=4):lifeBase(g,k);
const lifeBase=(g,k)=>{const a=S.st,live=g&&!g.banked;return k==='total'?S.total+(live?g.seeds+g.bonus:0):k==='ate'?a.ate+(live?g.ate:0):k==='boss'?a.boss+(live?g.bosses:0):k==='perfect'?a.perfect+(live?g.perfects:0):k==='special'?a.special+(live?g.specials:0):k==='long'?Math.max(a.long,g?Math.floor(g.frames/60):0):k==='chain'?Math.max(a.chain,g?g.best||0:0):Math.max(a.score,g?g.score:0)};
function checkAch(g){for(const a of ACH){if(S.ach[a[0]]||life(g,a[4])<a[5])continue;if(SECRET[a[0]]){a[2]=SECRET[a[0]][0];a[3]=SECRET[a[0]][1]}S.ach[a[0]]=today();S.total+=a[6];save();if(g&&g.newAch)g.newAch.push(a[2]);
 if(g&&state==='play'){g.toast={t:a[1]+' '+a[2]+'  +'+a[6]+' 🍩',l:150};sfx('award')}}}
// adds a run to lifetime progress, once
function bank(g){if(!g||g.banked||g.tut!=null)return;dropCheckpoint();S.total+=g.seeds+g.bonus;g.xp=g.seeds*10+g.ate*8+g.bosses*150+Math.floor(g.score/20);g.up=gainXP(g.xp);addMastery(g);awardMedals(g);g.week=addWeekly(g);const a=S.st;a.ate+=g.ate;a.boss+=g.bosses;a.perfect+=g.perfects;a.special+=g.specials;a.long=Math.max(a.long,Math.floor(g.frames/60));a.chain=Math.max(a.chain,g.best||0);a.score=Math.max(a.score,g.score);a.time+=Math.floor(g.frames/60);g.banked=1;checkAch(g);save()}
const bestOf=m=>m==='daily'&&S.day!==today()?0:S.scores[m][0]||0;
const streakNow=()=>S.last>=today()||S.last===new Date(Date.now()-864e5).toLocaleDateString('en-CA')?S.streak||0:0;

