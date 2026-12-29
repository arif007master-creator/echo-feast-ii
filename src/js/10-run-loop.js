// ===== events, close-call chains, expiry warnings =====
function startRain(g){g.rain=Array.from({length:7},(_,i)=>({x:30+roll(g,'rx',g.seeds,i)*(W-60),y:50+roll(g,'ry',g.seeds,i)*(H-100)}));g.rainT=420;shout(g,'DONUT RAIN','Bonus points. No new ghosts','#ffc940');sfx('special')}
function events(g){if(g.rainT){g.rainT--;for(let i=g.rain.length-1;i>=0;i--)if(near(g.rain[i],20)){const pts=25*(g.double?2:1);g.score+=pts;sfx('eat',7-g.rain.length);burst(g.rain[i].x,g.rain[i].y,'#ffc940','+'+pts);g.rain.splice(i,1);
   if(!g.rain.length){g.score+=150;g.bonus+=3;shout(g,'CLEAN SWEEP','+150  +3 donuts','#4dffc3');sfx('award')}}if(!g.rainT)g.rain=[]}
 for(const k of['magnet','freeze','double'])if(g[k]===120||g[k]===60)sfx('tick')}
function closeCall(g,at){g.closeN=g.frames-(g.closeAt??-999)<180?(g.closeN||0)+1:1;g.closeAt=g.frames;g.closes=(g.closes||0)+1;g.closeBest=Math.max(g.closeBest||0,g.closeN);const pts=Math.min(25,5*g.closeN)*(g.double?2:1);g.score+=pts;sfx('near',g.closeN);if(S.buzz)try{navigator.vibrate(10)}catch(e){}burst(at.x,at.y-12,'#fff',(g.closeN>1?'CLOSE x'+g.closeN:'CLOSE!')+' +'+pts)}

// ===== a run is never lost if the phone closes the game in the background =====
const RUNKEY=KEY+'.run';
const RUNF=['seeds','bonus','ate','bosses','perfects','specials','frames','best','score','pows','closes'];
function checkpoint(){const g=G;if(!g||g.banked||g.tut!=null)return;const r={mode:g.mode,mod:g.mod,day:g.day,kills:g.kills};for(const k of RUNF)r[k]=g[k]||0;try{localStorage.setItem(RUNKEY,JSON.stringify(r))}catch(e){}}
function dropCheckpoint(){try{localStorage.removeItem(RUNKEY)}catch(e){}}
// puts a finished score in the right list; used when a run ends and when one is recovered
function record(g){const md=modOf(g);if(md)g.score=Math.round(g.score*md[3]);
 if(g.mode==='daily'&&S.day!==g.day){if(g.day<S.day)return{md,l:[0],rec:false};S.day=g.day;S.scores.daily=[]}
 const mk=md&&g.mod+'-'+g.mode,l=md?[S.modBest[mk]||0]:S.scores[g.mode],rec=g.score>(l[0]||0);
 if(md){if(rec)S.modBest[mk]=g.score;l[0]=Math.max(l[0],g.score)}else{l.push(g.score);l.sort((a,b)=>b-a);l.length=Math.min(l.length,5)}
 return{md,l,rec}}
// leaving a paused run still files its score
function quit(g){if(!g||g.banked||g.tut!=null)return;if(g.score){record(g);S.games++}bank(g)}
function recover(){let r;try{r=JSON.parse(localStorage.getItem(RUNKEY))}catch(e){}dropCheckpoint();if(!r||typeof r!=='object')return 0;
 const n=k=>Number.isFinite(r[k])&&r[k]>0?Math.min(1e6,Math.floor(r[k])):0;
 const g={mode:MODES[r.mode]?r.mode:'classic',mod:MODS.some(m=>m[0]===r.mod)?r.mod:'',day:/^\d{4}-\d\d-\d\d$/.test(r.day)?r.day:today(),kills:{},newAch:[],tut:null};
 for(const k of RUNF)g[k]=n(k);for(const k in KINDS)g.kills[k]=Math.min(1e4,Math.floor(+(r.kills&&r.kills[k])||0));
 if(MODES[r.mode])record(g);   // 2.4 checkpoints carry no mode, so their score is not filed
 S.games++;bank(g);return g.seeds}
// tutorial
const TUT=[['1. Move','Touch anywhere and slide your thumb.'],['2. Eat the donut','Follow the arrow and grab it.'],['3. That is your echo','Dodge it for 5 seconds. No damage here.'],['4. Power-up','Grab the blue Shield.'],['5. FEAST!','Ghosts are scared. Eat all 3!']];
function goTut(g,i){g.tut=i;g.tt=0;g.ghosts=[];g.seed={x:-99,y:-99};g.pow=null;g.feast=0;fx(700+i*100,.2,30);
 const line=y=>({path:Array.from({length:120},(_,k)=>({x:40+k*2.3,y})),t:0,age:999});
 if(i===1)g.seed={x:180,y:150};if(i===2)g.ghosts=[line(260)];if(i===3)g.pow={k:'shield',x:180,y:360,life:480};
 if(i===4){g.feast=300;g.ghosts=[line(130),line(240),line(350)]}
 if(i===5){S.tut=1;save();state='over';pz.hidden=true;$('skip').hidden=true;show(`<div class="medal">🎓</div><h1>You’re ready</h1><p>Every 5th donut starts a feast. Finish missions to earn donuts and unlock skins.</p>${btn('menu','Show me around','main')}`)}}
function coach(g){const p=g.p,i=g.tut;g.tt++;if(g.pow)g.pow.life=480;if(i===4)g.feast=300;
 if(i===0){const o=g.path[g.path.length-2];if(o)g.moved=(g.moved||0)+Math.hypot(p.x-o.x,p.y-o.y);if(g.moved>250)goTut(g,1)}
 else if(i===1&&g.seeds)goTut(g,2);else if(i===2&&g.tt>300)goTut(g,3);else if(i===3&&g.shield)goTut(g,4);else if(i===4&&!g.ghosts.length&&g.tt>30)goTut(g,5)}
function lesson(g,f){const i=g.tut;if(i==null||i>4)return;x.fillStyle='#000c';x.fillRect(10,H-132,W-20,80);text(TUT[i][0],W/2,H-106,'#4ef0c0','center',19);x.font='13px system-ui';x.fillStyle='#fff';x.textAlign='center';x.fillText(TUT[i][1],W/2,H-84);
 for(let k=0;k<5;k++)dot(W/2-32+k*16,H-66,4,k<=i?'#ffb627':'#fff4');
 if(i===0){const a=Math.sin(f/25)*70;text('👆',W/2+a,H/2+110,'#fff','center',44);ring(W/2+a,H/2+80,16,1,'#fff')}
 const t=i===1?g.seed:i===3?g.pow:i===4?g.ghosts[0]&&gpos(g.ghosts[0]):null;if(t)text('▼',t.x,t.y-36+Math.sin(f/8)*5,'#ffe14d','center',22)}
function dot(a,b,r,col){x.fillStyle=col;x.beginPath();x.arc(a,b,r,0,7);x.fill()}
function text(t,a,b,col,al='center',sz=18){t=String(t).replace(EMORE,'').trim();x.font='800 '+Math.max(sz*.88,Math.min(11/cssK,22))+'px Display,Impact,sans-serif';x.textAlign=al;x.fillStyle=col;x.fillText(t,a,b,al==='center'?Math.max(40,2*Math.min(a,W-a)-6):W-16)}
function path(q){x.beginPath();q.forEach((u,i)=>i?x.lineTo(u.x,u.y):x.moveTo(u.x,u.y))}
const shout=(g,t,s2,col)=>g.ban={t,s:s2,col,l:70};
function overlay(g,f){const p=g.p;
 if(g.freeze){x.fillStyle='#bfeaff22';x.fillRect(0,0,W,H);x.strokeStyle='#e8fbff88';x.lineWidth=12;x.strokeRect(6,6,W-12,H-12);for(let i=0;i<18;i++)text('❄',i*83%W,(i*137+f/2)%H,'#e8fbff99','center',10+i%3*4)}
 if(g.double){x.strokeStyle='#ffe14d';x.lineWidth=4;x.strokeRect(3,3,W-6,H-6);for(let i=0;i<6;i++){const a=f/14+i*1.05;text('★',p.x+Math.cos(a)*30,p.y+Math.sin(a)*30+4,'#ffe14d','center',11)}}
 if(g.magnet){x.setLineDash([4,8]);x.lineDashOffset=f*2;x.strokeStyle='#ff8ad8';x.lineWidth=3;path([p,g.seed]);x.stroke();x.setLineDash([]);for(let i=0;i<3;i++)ring(g.seed.x,g.seed.y,40-(f+i*10)%30,1,'#ff8ad877')}
 if(g.shield||g.safe){dot(p.x,p.y,23,'#6cc6ff33');x.beginPath();for(let i=0;i<=6;i++){const a=f/30+i*1.047;x.lineTo(p.x+Math.cos(a)*24,p.y+Math.sin(a)*24)}x.strokeStyle='#bfe9ff';x.lineWidth=2.5;x.stroke()}
 if(g.feast){x.strokeStyle=calm()||S.noflash||f%20<10?'#4ef0c0':'#ffe14d';x.lineWidth=6;x.strokeRect(3,3,W-6,H-6)}
 if(g.flash&&!calm()&&!S.noflash){x.globalAlpha=g.flash/30;x.fillStyle='#fff';x.fillRect(0,0,W,H);x.globalAlpha=1}
 const b=g.ban;if(b){x.globalAlpha=Math.min(1,b.l/15);x.fillStyle='#000a';x.fillRect(0,70,W,62);const z=b.l>60?36:30;text(b.t,W/2,106,b.col,'center',z);text(b.s,W/2,124,'#fff','center',11);x.globalAlpha=1}}
function donut(v,f){const y=v.y+Math.sin(f/10)*2,s=v.k&&SPEC[v.k],icing=!s?'#ff6fae':v.k==='rainbow'?'hsl('+f*4%360+' 90% 65%)':s.col;if(s){ring(v.x,y,19,v.life/s.life,s.col);text(v.k==='mystery'?'?':s.n,v.x,y-24,s.col,'center',v.k==='mystery'?15:9)}dot(v.x,y,15,s?s.col+'55':'#ffb62733');dot(v.x,y,11,'#e8a35a');dot(v.x,y-1,9,icing);for(let i=0;i<6;i++)dot(v.x+Math.cos(i)*6.5,y-1+Math.sin(i)*6.5,1.3,['#fff','#4ef0c0','#ffe14d'][i%3]);dot(v.x,y,3.5,MODES[G.mode].bg)}
function icon(k,a,b){x.strokeStyle=x.fillStyle='#1d1238';x.lineWidth=3;x.beginPath();
 if(k==='shield'){x.moveTo(a,b-8);x.lineTo(a+7,b-5);x.quadraticCurveTo(a+6,b+5,a,b+9);x.quadraticCurveTo(a-6,b+5,a-7,b-5);x.fill()}
 else if(k==='magnet'){x.lineWidth=5;x.moveTo(a-5,b-7);x.arc(a,b+1,5,Math.PI,0,true);x.lineTo(a+5,b-7);x.stroke()}
 else if(k==='freeze'){for(let i=0;i<3;i++){const t=i*1.047;x.moveTo(a-Math.cos(t)*8,b-Math.sin(t)*8);x.lineTo(a+Math.cos(t)*8,b+Math.sin(t)*8)}x.stroke()}
 else text('2X',a,b+5,'#1d1238','center',13)}
function ring(a,b,r,part,col){x.strokeStyle=col;x.lineWidth=3;x.beginPath();x.arc(a,b,r,-1.57,-1.57+6.283*part);x.stroke()}
function draw(){x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,c.width,c.height);if(!G)return;const g=G,M=MODES[g.mode],f=g.frames;
 const sh=calm()?0:shake*S.shake/100;x.setTransform(scale,0,0,scale,ox+(Math.random()-.5)*sh,oy+(Math.random()-.5)*sh);
 // on defeat the view leans in on whoever got you
 let zoom=1;if(state==='dying'&&g.killPos&&!calm()){const u=Math.min(1,g.dead/28);zoom=1+.45*(1-(1-u)**3);const k=g.killPos;x.save();x.beginPath();x.rect(0,0,W,H);x.clip();x.translate(k.x,k.y);x.scale(zoom,zoom);x.translate(-k.x,-k.y)}
 x.drawImage(backdrop(),0,0);bossIntro(g,f);if(g.feast){x.fillStyle='#38e8ff1f';x.fillRect(0,0,W,H)}if(g.boss){x.fillStyle='#ff1f5a1c';x.fillRect(0,0,W,H)}
 for(let i=0;i<(low()?12:40);i++){const a=i*97%W,b=(i*151+(g.mode==='daily'?f*3:g.mode==='chill'?Math.sin(f/40+i)*8+H:f*.2))%H;x.fillStyle=M.a+'40';x.fillRect(a,b,2,g.mode==='daily'?12:2)}
 x.strokeStyle=theme()[2];x.lineWidth=2;x.strokeRect(0,0,W,H);
 text(Math.round(g.shown),4,-30,g.pop?'#ffc940':'#fff','left',24+g.pop*.6);text(g.mode==='daily'?Math.ceil((3600-f)/60)+'s':M.i+' '+M.n,W/2,-32,M.a,'center',15);
 const val=stat(g),part=g.tut!=null?g.tut/5:Math.min(1,val/g.m.n);
 x.fillStyle='#ffffff22';x.fillRect(0,-20,W,16);x.fillStyle='#ffb627';x.fillRect(0,-20,W*part,16);
 text(g.tut!=null?'🎓 TRAINING':g.m.i+' '+g.m.t+'  '+(g.tut!=null?'':Math.min(val,g.m.n)+'/'+g.m.n),W/2,-8,'#fff','center',10);
 if(g.feast){x.fillStyle='#4dffc3';x.fillRect(0,0,W*Math.min(1,g.feast/feastLen(g)),7);text('FEAST! EAT THEM',W/2,26,'#4ef0c0','center',14)}
 if(state==='play')bubbles(g);
 for(const q of g.ghosts){const v=gpos(q),safe=!g.feast&&q.age<=graceOf(g),born=Math.min(1,(f-(q.born??-99))/18);
  x.setLineDash([8,7]);x.lineDashOffset=-f*M.sp*.7;x.globalAlpha=safe?.15:.45;x.strokeStyle=g.feast?'#8fb8ff':'#ff5d73';x.lineWidth=2.5;path(q.path);x.stroke();x.setLineDash([]);
  x.globalAlpha=safe?.35:1;if(q.jump!==undefined){const m=gpos({...q,t:q.jump});ring(m.x,m.y,17,1-((q.age%240)-180)/50,'#4dffc3');text('?',m.x,m.y+5,'#4dffc3','center',15)}if(q.wind&&!safe){v.x+=Math.sin(f*2)*2.5;text('!',v.x,v.y-20,'#ffe14d','center',16)}x.save();x.translate(v.x,v.y);x.scale(born,born);x.translate(-v.x,-v.y);ghost(v,g.freeze?'#9fe4ff':g.feast?(g.feast<80&&f%16<8?'#e8ecff':'#3d5bff'):KINDS[q.k||'echo'].col,f,g.feast,20*2**Math.min(g.combo,5)*(g.double?2:1),q.k||'echo',state==='dying'?'laugh':g.freeze?'frozen':q.shock>f?'shock':q.shock&&q.shock+90>f?'grumpy':'',{d:Math.hypot(v.x-g.p.x,v.y-g.p.y),wind:q.wind,lunge:q.k==='dash'&&q.age%150>=115,bow:q.landed,open:g.chomp?g.chomp/18:0,look:g.seed.k==='rare'&&!g.feast?g.seed:g.p});x.restore();x.globalAlpha=1}
 drawHusks(g,f);donut(g.seed,f);dareArt(g,f);revArt(g,f);for(const d of g.rain){dot(d.x,d.y,11,'#ffc94033');dot(d.x,d.y,7,'#ffc940');dot(d.x,d.y,2.5,'#7a4a00')}drawBoss(g,f);
 if(g.pow&&(g.pow.life>120||g.pow.life%20>9)){const w=g.pow,r=15+Math.sin(f/8)*2;dot(w.x,w.y,r+7,POW[w.k][0]+'33');dot(w.x,w.y,r,POW[w.k][0]);icon(w.k,w.x,w.y);ring(w.x,w.y,r+5,w.life/480,'#fff')}
 let n=0;for(const[k,max,nm]of[['shield',1,'SHIELD'],['magnet',420,'MAGNET'],['freeze',240,'FREEZE'],['double',480,'2X']])if(g[k]){const a=6+n++*88,b=H-42;x.fillStyle='#000b';x.fillRect(a,b,84,36);dot(a+17,b+18,13,POW[k][0]);icon(k,a+17,b+18);text(nm,a+34,b+15,POW[k][0],'left',9);text(k==='shield'?'1 HIT':Math.ceil(g[k]/60)+'s',a+34,b+27,'#fff','left',11);x.fillStyle=POW[k][0];x.fillRect(a,b+33,84*Math.min(1,g[k]/max),3)}
 trail(g);const p=g.p,dying=state==='dying'||state==='over';
 const mouth=dying?Math.min(3.14,.2+g.dead/14):.08+Math.abs(Math.sin(f/(g.chomp?3:7)))*(g.chomp?.9:.6),r=g.chomp?15:13.5;
 const sq=g.chomp&&!dying&&!calm()?Math.sin(g.chomp/18*3.1416)*.16:0;if(sq){x.save();x.translate(p.x,p.y);x.scale(1+sq,1-sq*.7);x.translate(-p.x,-p.y)}
 drawHero(x,heroIdx(),p.x,p.y,r,mouth,g.dir,dying?'defeat':g.cheer?'win':g.chomp?'joy':threat(g)<62?'fear':'',g.dead,dying?undefined:watching(g));if(sq)x.restore();
 if(S.core&&state!=='menu'&&!dying&&(threat(g)<55||(g.boss&&!g.boss.warn&&!g.feast&&Math.hypot(g.boss.x-p.x,g.boss.y-p.y)<75))){dot(p.x,p.y,3.2,'#160a2e');dot(p.x,p.y,2.2,'#ff2f7a')}
  for(const w of g.waves){x.globalAlpha=Math.max(0,1-w.r/w.max);ring(w.x,w.y,w.r,1,w.col)}x.globalAlpha=1;
 if(zoom>1)x.restore();
 const dz=state==='play'?danger(g):0;if(dz){x.strokeStyle='#ff3fb4';for(let i=0;i<4;i++){x.globalAlpha=dz*(.3-i*.06);x.lineWidth=10+i*12;x.strokeRect(0,0,W,H)}x.globalAlpha=1}
 if(g.tut==null&&g.chainT&&g.chain>1){const mul=Math.min(5,1+Math.floor((g.chain-1)/2)),max={chill:240,classic:180,daily:150}[g.mode];text('STREAK '+g.chain+'  x'+mul,6,H-56,'#ffc940','left',11);x.fillStyle='#ffc940';x.fillRect(6,H-50,90*g.chainT/max,4)}
 overlay(g,f);lesson(g,f);hudExtra(g,f);
 if(g.vs){const m=modOf(g),now=Math.round(g.score*(m?m[3]:1));text(now>g.vs.score?'AHEAD +'+(now-g.vs.score):'BEAT '+g.vs.score,W-6,H-56,now>g.vs.score?'#4ef0c0':'#ff8ad8','right',11)}
 if(state==='dying'&&g.death&&g.dead>6){const d=DEATHS[g.death];const top=g.killPos&&g.killPos.y>H*.6?60:H-150;x.fillStyle='#000c';x.fillRect(0,top,W,86);text(d[0].toUpperCase(),W/2,top+34,'#ff4d6d','center',26);x.font='700 '+Math.max(14,Math.min(13/cssK,22))+'px Body,sans-serif';x.textAlign='center';x.fillStyle='#fff';x.fillText(d[1],W/2,top+58,W-20);if(g.dead>24){x.font='700 '+Math.max(11,Math.min(11/cssK,20))+'px Body,sans-serif';x.fillStyle='#cfc4f2';x.fillText('Tap to skip',W/2,top+78)}}
 if(J&&S.ctl2==='stick'&&state==='play'){x.setTransform(c.width/c.clientWidth,0,0,c.width/c.clientWidth,0,0);const t=c.getBoundingClientRect?c.getBoundingClientRect().top:0;ring(J.sx,J.sy-t,40,1,'#ffffff55');dot(J.x,J.y-t,18,'#ffffff66');x.setTransform(scale,0,0,scale,ox,oy)}
 for(const b of g.bits){if(b.text)text(b.text,Math.max(70,Math.min(W-70,b.x)),b.y,b.col);else dot(b.x,b.y,b.l/10,b.col)}}
let prev=0,acc=0;
// particles and shake advance with game time, not with screen refresh rate
function tick(){if(state==='pause'||!G)return;animate(G);shake*=.9;G.bits=G.bits.filter(b=>b.l-->0);for(const b of G.bits){b.x+=b.vx;b.y+=b.vy}}
size();
function loop(t){acc+=Math.min(t-prev,100);prev=t;while(acc>=16.67){step();tick();acc-=16.67}if(state==='menu'){if(t-(loop.m||0)>32){loop.m=t;menuScene(t);drawCast(t)}}else draw();confettiStep();perf(t);music();requestAnimationFrame(loop)}
calmUI();recover();claimFree();if(document.fonts)document.fonts.load('800 20px Display');if(S.tut){checkAch(null);menu()}else show(`${logo()}<div class="hero">${face('#4dffc3')}<i>🍩</i><i>👻</i></div><p>Your past moves come back as ghosts. Learn to eat them in under a minute.</p>${btn('play','▶ Teach me','main')}`);
requestAnimationFrame(loop);
