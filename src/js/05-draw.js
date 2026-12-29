// ===== drawing =====
function hudExtra(g,f){const p=g.p;
 if(g.feast&&g.combo){const s=stage(g.combo);text('STAGE '+'I'.repeat(s)+'  ·  '+g.combo+'x'+(g.ghosts.length&&g.tut==null?'  ·  '+g.ghosts.length+' left':''),W/2,44,['','#4ef0c0','#ffb627','#ff8ad8'][s],'center',13);
  if(s>1&&!calm())for(let i=0;i<s*3;i++){const a=f/9+i*6.283/(s*3);dot(p.x+Math.cos(a)*(20+s*5),p.y+Math.sin(a)*(20+s*5),2.5,SKINS[i%8][1])}}
 if(g.toast&&g.toast.l>0){x.fillStyle='#140c2c';x.fillRect(0,-20,W,16);text(g.toast.t,W/2,-8,'#ffe14d','center',10)}
 if(g.mode==='daily'&&g.frames>=3300&&g.frames<3600&&state==='play'){x.globalAlpha=.35;text(Math.ceil((3600-g.frames)/60),W/2,H/2+30,'#ff8a4c','center',90);x.globalAlpha=1}
 if(g.count){x.fillStyle='#0008';x.fillRect(0,0,W,H);text(Math.ceil(g.count/30),W/2,H/2+25,'#4ef0c0','center',80);dot(p.x,p.y,6,'#fff')}
 if(state==='dying'&&g.killPos)ring(g.killPos.x,g.killPos.y,30+Math.sin(performance.now()/80)*5,1,'#ffe14d')}
