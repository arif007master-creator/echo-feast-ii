// ===== three bosses, each with its own look and attack =====
const BOSSES={king:{n:'King Echo',col:'#ffb627',tip:'Charges along the red line',rare:'crown'},queen:{n:'Phantom Queen',col:'#b48cff',tip:'Blinks to the marked spot',rare:'veil'},warden:{n:'The Warden',col:'#38e8ff',tip:'Leave the dashed lane before it fires',rare:'sentinel'}};
const BORDER=['king','queen','warden'];
function drawHusks(g,f){for(const h of g.husks){const p=g.p;
 if(h.boss){const u=h.t/70;bossBody(h.boss,h.x,h.y-Math.sin(u*3.14)*30,f,{hurt:45,look:p,spin:calm()?0:u*u*9,size:1-u*.85});continue}
 const u=h.t/20,px=h.x+(p.x-h.x)*u*u,py=h.y+(p.y-h.y)*u*u;x.save();x.translate(px,py);x.rotate(calm()?0:u*5);x.scale(1-u*.8,1-u*.8);x.translate(-px,-py);ghost({x:px,y:py},'#3d5bff',f,true,0,h.k);x.restore()}}
function bossIntro(g,f){const b=g.boss;if(!b||!b.warn)return;const B_=BOSSES[b.k],y=g.p.y>H/2?150:H-250,a=Math.min(1,(120-b.warn)/12,b.warn/20);
 x.globalAlpha=a*.85;x.fillStyle='#08031a';x.fillRect(0,y,W,104);x.fillStyle=B_.col;x.fillRect(0,y,W,3);x.fillRect(0,y+101,W,3);x.globalAlpha=a;
 bossBody(b.k,56,y+56,f,{look:g.p,size:.95});
 text(B_.n.toUpperCase(),230,y+36,B_.col,'center',18);text('“'+TALK[b.k][0]+'”',230,y+62,'#fff','center',11);text(B_.tip,230,y+82,'#cfc4f2','center',10);text('Hit 3 times during a feast',230,y+97,'#4ef0c0','center',10);x.globalAlpha=1}
function drawBoss(g,f){const b=g.boss;if(!b)return;const col=BOSSES[b.k].col,rage=3-b.hp;
 if(b.warn){const a=b.warn/120;ring(b.x,b.y,30+a*90,1,col);ring(b.x,b.y,30+a*40,1,'#ff4d6d');if(b.warn%20>8)text('!',b.x,b.y+9,'#ff4d6d','center',28);return}
 if(b.mode==='aim'){x.setLineDash([10,8]);path([b,{x:b.x+b.vx*30,y:b.y+b.vy*30}]);x.strokeStyle='#ff4d6d';x.lineWidth=4;x.stroke();x.setLineDash([])}
 if(b.mode==='blink'){ring(b.tx,b.ty,30,1,'#b48cff');text('!',b.tx,b.ty+8,'#b48cff','center',24)}
 if(b.lane){const l=b.lane,fire=l.t<=0;x.fillStyle=fire?'#38e8ffcc':'#ff4d6d33';if(l.v)x.fillRect(l.at-22,0,44,H);else x.fillRect(0,l.at-22,W,44);
  if(!fire){x.setLineDash([9,7]);x.lineDashOffset=f;x.strokeStyle='#ff4d6d';x.lineWidth=2;for(const e of[-22,22])path(l.v?[{x:l.at+e,y:0},{x:l.at+e,y:H}]:[{x:0,y:l.at+e},{x:W,y:l.at+e}]),x.stroke();x.setLineDash([])}}
 bossBody(b.k,b.x,b.y+Math.sin(f/14)*3,f,{scared:g.feast>0,hurt:b.hurt,rage,lane:b.lane,look:g.p});
 for(let i=0;i<3;i++)dot(b.x-12+i*12,b.y+44,4,i<b.hp?'#ff4d6d':'#ffffff44');text(BOSSES[b.k].n,b.x,b.y+60,col,'center',9)}
// the body alone, so it can also play the defeat animation
function bossBody(kind,bx,by,f,{scared,hurt=0,rage=0,lane,look,spin=0,size=1}){const col=BOSSES[kind].col,c=scared?'#3d5bff':col,still=calm(),t=still?0:f,ink='#160a2e';
 x.save();x.translate(bx,by);x.rotate(spin);x.scale(size,size);if(hurt%12>5)x.globalAlpha=.45;
 const tri=(p,cl)=>{x.fillStyle=cl;x.beginPath();p.forEach((q,i)=>i?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1]));x.fill()},line=(a,b,c2,d,cl=ink,w=3)=>{x.strokeStyle=cl;x.lineWidth=w;x.lineCap='round';x.beginPath();x.moveTo(a,b);x.lineTo(c2,d);x.stroke()},
  curve=(a,b,c2,d,e,g,cl=ink)=>{x.strokeStyle=cl;x.lineWidth=2.5;x.beginPath();x.moveTo(a,b);x.quadraticCurveTo(c2,d,e,g);x.stroke()};
 const ex=Math.sign(look.x-bx)*2,ey=Math.sign(look.y-by)*2,hit=hurt>40;dot(0,0,40,col+'22');
 if(kind==='king'){const fix=!scared&&!hit&&t%300>250,slip=hit?1:0;if(scared&&!still)x.translate(Math.sin(t*1.6),0);
  tri([[-30,26],[-28,-8],[-16,-24],[16,-24],[28,-8],[30,26],[18,18],[8,28],[0,18],[-8,28],[-18,18]],c);
  x.save();x.translate(slip*16,(scared?-7-Math.abs(Math.sin(t/4))*6:0)+slip*7-(fix?3:0));x.rotate(slip*.65+(fix?Math.sin(t/4)*.14:0));tri([[-18,-20],[-22,-40],[-9,-30],[0,-44],[9,-30],[22,-40],[18,-20]],'#ffd23f');dot(0,-28,3,'#ff3fb4');x.restore();
  if(fix)dot(20,-30+Math.sin(t/4)*2,6,c);
  tri([[-16,8],[0,30],[16,8],[0,14]],'#fff');
  if(hit){for(const e of[-9,9]){line(e-4,-11,e+4,-3);line(e+4,-11,e-4,-3)}curve(-9,9,0,1,9,9)}
  else if(scared){for(const e of[-9,9]){dot(e,-7,7,'#fff');dot(e-ex,-7,1.8,ink)}dot(0,7,5,ink)}
  else{for(const e of[-9,9]){dot(e,-7,6,'#fff');dot(e+ex,-7+ey,3,rage?'#ff1f5a':ink)}line(-17,-17,-4,-12+rage*2);line(17,-19,4,-14+rage*3);curve(-8,4,3,11+rage,10,1)}}
 else if(kind==='queen'){const a=x.globalAlpha;x.globalAlpha=a*.55;const s=Math.sin(t/11)*6;tri([[-6,-30],[-38-s,30],[-20,22],[-10,34],[0,24],[10,34],[20,22],[38-s,30],[6,-30]],c);x.globalAlpha=a;dot(0,-8,19,c);tri([[-12,0],[-9,30],[0,20],[9,30],[12,0]],c);tri([[-12,-24],[-6,-38],[0,-28],[6,-38],[12,-24]],'#e9dcff');
  if(hit){for(const e of[-9,9]){dot(e,-7,5,'#fff');dot(e+ex,-7,2.4,'#ff1f5a')}line(-17,-18,-3,-10);line(17,-18,3,-10);line(-6,5,6,5)}
  else if(scared){for(const e of[-9,9]){dot(e,-7,6,'#fff');dot(e,-7,2,ink);curve(e-5,-16,e,-20,e+5,-16)}dot(0,4,4,ink);for(const e of[-17,17])dot(e,1,5,'#e9dcff')}
  else{const glance=t%240>180?-ex*2:ex;for(const e of[-9,9]){dot(e,-7,6,'#fff');dot(e+glance,-6,3,rage?'#ff1f5a':ink);x.fillStyle=c;x.fillRect(e-7,-14,14,6);line(e-6,-8,e+6,-8,ink,2);line(e+Math.sign(e)*6,-8,e+Math.sign(e)*10,-12,ink,2)}curve(-6,4,0,7,7,2)}}
 else{tri([[-24,-26],[24,-26],[32,0],[20,28],[-20,28],[-32,0]],c);tri([[-20,-14],[20,-14],[16,2],[-16,2]],'#06121f');
  const spread=hit?22:scared?6+Math.sin(t*1.3)*4:0,step=Math.floor(t/24)*.5236;for(let n=0;n<4;n++){const a=n*1.571+step,r=38+spread,px=Math.cos(a)*r,py=Math.sin(a)*r*.62;tri([[px-4,py-8],[px+5,py],[px-4,py+8]],col)}
  if(hit){line(-9,-10,-1,-2,'#7df9ff');line(-1,-10,-9,-2,'#7df9ff')}else if(scared){dot(Math.sin(t*.9)*9,-6,3,'#fff')}else{const r=lane?6:4+(t%90>80?2:0);dot(ex*4,-6,r,lane?'#ff4d6d':'#7df9ff');dot(ex*4,-6,r*.4,'#06121f')}
  for(let n=-2;n<3;n++)line(n*6,10,n*6,lane?20:14+((t/10+n)%3|0)*2,'#06121f',2.5)}
 if(!scared&&rage&&!still)for(let i=0;i<rage*4;i++){const a=f/11+i*1.6;dot(Math.cos(a)*42,Math.sin(a)*34,2.5,'#ff4d6d')}
 x.restore();x.globalAlpha=1}
// the Warden drifts to stay at range, then marks a lane through your position and fires along it
function wardenStep(g,b,sp,rage){const p=g.p;if(b.lane){const l=b.lane;if(l.t-->0)b.mode='aim2';else{b.mode='fire';if(l.t<-18){b.lane=null;b.t=0;b.mode='move'}}return}
 const tx=p.x<W/2?W-60:60,ty=H/2+Math.sin(b.t/50)*150;b.x+=clamp(tx-b.x,-1.2,1.2)*sp;b.y+=clamp(ty-b.y,-1.2,1.2)*sp;b.mode='move';
 if(b.t>150-rage*30){b.v=!b.v;b.lane={v:b.v,at:b.v?p.x:p.y,t:75-rage*8};sfx('wind')}}
const inLane=(g,l)=>l.t<=0&&Math.abs((l.v?g.p.x:g.p.y)-l.at)<30;

// ===== rare characters: earned by skill, each with its own shape and spark =====
const RARE=[['crown','Regent','#ffd23f',()=>(S.bk.king||0)>=3,'Defeat King Echo 3 times'],['veil','Veil','#c9a6ff',()=>(S.bk.queen||0)>=3,'Defeat the Phantom Queen 3 times'],['sentinel','Sentinel','#7df9ff',()=>(S.bk.warden||0)>=3,'Defeat the Warden 3 times'],['nova','Nova','#ff7ad9',()=>S.st.chain>=8,'Eat 8 ghosts in one feast']];
const rareIdx=()=>{const i=RARE.findIndex(r=>r[0]===S.rare);return i>=0&&RARE[i][3]()?i:-1};
const heroIdx=()=>rareIdx()<0?S.skin:8+rareIdx();
const heroCol=()=>rareIdx()<0?SKINS[S.skin][1]:RARE[rareIdx()][2];
const heroName=()=>rareIdx()<0?SKINS[S.skin][0]:RARE[rareIdx()][1];

// ===== mutators: one optional twist each week, with its own record =====
const MODS=[['over','Overdrive','Ghosts 25% faster',1.5],['haunt','Short Fuse','New ghosts arm in half the time',1.4],['bare','Bare Bones','No power-ups',1.5],['blink','Flash Feast','Feasts are 35% shorter',1.4]];
const modNow=(d=today())=>MODS[Math.floor(dayNo(weekId(d))/7)%MODS.length];
const modOf=g=>g.mod?MODS.find(m=>m[0]===g.mod):null;
const feastLen=g=>Math.round(MODES[g.mode].feast*(g.mod==='blink'?.65:1));

// ===== score medals: skill milestones per mode, each paid once =====
const MEDALS={chill:[1000,3000,7000],classic:[1500,4000,10000],daily:[1200,3000,6000]},MNAME=['Bronze','Silver','Gold'],MPAY=[15,30,60];
function awardMedals(g){if(g.mod)return;MEDALS[g.mode].forEach((need,i)=>{const id=g.mode+i;if(g.score>=need&&!S.medals.includes(id)){S.medals.push(id);S.total+=MPAY[i];g.newAch.push(MNAME[i]+' '+MODES[g.mode].n+' medal')}})}
const medalCard=()=>`<h2>Score medals</h2>${Object.keys(MEDALS).map(m=>`<div class="card mrow"><b>${MODES[m].n}</b><em>${MEDALS[m].map((n,i)=>`<span class="pip p${i} ${S.medals.includes(m+i)?'got':''}">${n>=1000?n/1000+'k':n}</span>`).join('')}</em></div>`).join('')}<small>Normal runs only. Each medal pays once.</small>`;
// personal improvement: compare with your own last ten runs of this mode
function trend(g){const l=S.recent[g.mode]||[],avg=l.length>=3?Math.round(l.reduce((a,b)=>a+b,0)/l.length):0;S.recent[g.mode]=[...l,g.score].slice(-10);return avg}

