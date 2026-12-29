// ===== 3.1: characters that talk =====
// Pools are short, plain English, never about the player as a person. Each pool is a shuffled bag, so a line cannot repeat until the rest were used.
const TALK={
 echo:['That was you. Rude.','I do what you did.','Copy. Paste.','Nice route. Mine now.','You again? Me again.'],
 dash:['LEFT! No, right!','Too much donut!','Zoom zoom. Sorry.','What was I doing?','Can’t stop. Won’t.'],
 stalk:['i know where you’re going','hello.','behind you. again.','keep walking.','you blinked.'],
 trick:['Ta-da!','Watch closely!','Nothing up my sleeve.','For my next trick...','Applause, please.'],
 sc_echo:['Wait, that’s ME!','Undo! Undo!','Be nice to yourself!'],sc_dash:['NOPE NOPE NOPE','Legs, do your thing!','Wrong way! Any way!'],
 sc_stalk:['you can’t see me','i was just leaving.','this is not stalking.'],sc_trick:['I was never here.','Poof? POOF?!','Show’s cancelled!'],
 mourn:['Not Dave!','He had a family.','I saw nothing.','Too soon.','Your turn, not mine.'],
 miss:['SO close.','I felt that.','Next time.','Hold still, snack.'],
 hero_close:['BRO. THAT WAS CLOSE.','My life flashed by.','Not the donut!','I meant to do that.','Heart says no.'],
 hero_feast:['Dinner’s reversed.','Oh, NOW you run?','Menu changed.','Hi. I’m hungry.'],
 hero_perfect:['Flawless snacking.','Not a crumb left.','Chef’s kiss.'],
 hero_idle:['Hello? Anyone?','I can wait. Can you?','Snack break.'],
 idle_reply:['psst. wake up.','Are we still playing?','Rude. Chase me.'],
 hero_dare:['Worth it.','Easy money.','Saw that? Nobody saw.'],
 king:['KNEEL, SNACK!','I practiced this entrance.','Fear my slightly big crown.'],king_hurt:['MY CROWN!','That was royal property!','Unfair! I’m the king!'],
 queen:['Oh. It’s you.','How dreadfully round.','Do try to keep up.'],queen_hurt:['How dare you.','You’ll pay for that dress.','Barbaric.'],
 warden:['Processing... snack.','Stay. In. Lane.','Rules are rules.'],warden_hurt:['Warden... annoyed.','Filing complaint.','Ow. Noted.']};
const DUOS=[['Did you see that?','I only watch.'],['Race you!','No.'],['Is it my turn?','It’s never your turn.'],['We look alike.','We ARE alike.'],['I’m the scary one.','You’re the loud one.']];
const bags={};
function line(k){let b=bags[k];if(!b||!b.a.length){const a=TALK[k].map((_,i)=>i).sort(()=>Math.random()-.5);if(b&&a.length>1&&a[a.length-1]===b.last)a.unshift(a.pop());b=bags[k]={a,last:b&&b.last}}b.last=b.a.pop();return TALK[k][b.last]}
// each character has a made-up voice: pitch, wave shape, syllable length and how far it bends
const VOX={echo:[520,'triangle',.07,1.25],dash:[820,'square',.05,1.4],stalk:[230,'sine',.11,.85],trick:[640,'triangle',.08,1.7],king:[150,'sawtooth',.11,.8],queen:[720,'sine',.1,1.15],warden:[190,'square',.09,1],hero:[600,'triangle',.06,1.35]};
function babble(k,text){if(!bus||!S.sound||!S.vvol||(ac.state!=='running'&&!window.__offline))return;const[f,w,d,bend]=VOX[k]||VOX.hero,t=ac.currentTime,n=Math.max(2,Math.min(6,Math.ceil(text.length/5)));
 for(let i=0;i<n&&i*d*1.05+d<.62;i++){const c=text.charCodeAt(i*3%text.length),p=f*(1+(c%7-3)*.06),up=(k==='warden')?1:c&1?bend:1/bend;
  voice({f:p,to:p*up,t:t+i*d*1.05,d,v:(w==='square'||w==='sawtooth'?.028:.055)*S.vvol,w,lp:k==='warden'?900:2600})}}
// who: a ghost, 'hero' or 'boss'. pri 0 idle, 1 reaction, 2 must be heard
function say(g,who,key,pri=0,text){if(!S.talk||g.tut!=null||!who)return;if(pri<2&&g.frames<g.sayAt)return;
 text=text||line(key);const boss=who==='boss'&&g.boss,k=who==='hero'?'hero':boss?g.boss.k:who.k||'echo';
 g.say={who,text,l:100};g.sayAt=g.frames+(pri?220:420);babble(k,text)}
const armed=g=>g.ghosts.filter(q=>q.age>graceOf(g));
const pick=a=>a[Math.floor(Math.random()*a.length)];
function chatter(g){if(g.frames<g.sayAt+120||Math.random()>.35)return;
 if(g.boss&&!g.boss.warn&&!g.feast)return say(g,'boss',g.boss.k);
 const a=armed(g);if(!a.length||g.feast)return;
 if(a.length>1&&Math.random()<.18){const i=Math.floor(Math.random()*a.length),d=pick(DUOS);say(g,a[i],0,1,d[0]);g.duo={q:a[(i+1)%a.length],text:d[1],at:g.frames+75};return}
 const q=pick(a);say(g,q,q.k||'echo')}
function idle(g){const p=g.p,m=g.lastMove;if(!m||Math.hypot(p.x-m.x,p.y-m.y)>2){g.lastMove={x:p.x,y:p.y,t:g.frames};return}
 if(g.idled||g.feast||g.boss||g.frames-m.t<240||!S.talk)return;g.idled=1;say(g,'hero','hero_idle',2);const a=armed(g);if(a.length)g.duo={q:a[0],text:line('idle_reply'),at:g.frames+90}}
function duo(g){const d=g.duo;if(!d||g.frames<d.at)return;g.duo=null;if(!g.feast&&g.ghosts.includes(d.q))say(g,d.q,0,2,d.text)}
function bubbles(g){const s=g.say;if(!s)return;let at;
 if(s.who==='hero')at=g.p;else if(s.who==='boss'){if(!g.boss){g.say=null;return}at=g.boss}else{if(!g.ghosts.includes(s.who)){g.say=null;return}at=gpos(s.who)}
 x.font='700 '+Math.max(12,Math.min(12/cssK,22))+'px Body,sans-serif';const w=Math.min(W-12,x.measureText(s.text).width+16),h=22,off=s.who==='boss'?52:40;
 const bx=Math.max(6,Math.min(W-6-w,at.x-w/2));let by=at.y-off-h/2;const hit=y=>[g.p,g.seed].some(o=>o!==at&&o.x>bx-18&&o.x<bx+w+18&&o.y>y-18&&o.y<y+h+18);
 const under=y=>g.ban&&y+h>66&&y<136;if(by<30||hit(by)||under(by))by=at.y+off-h/2;if(by>H-70||hit(by)||under(by))return;
 x.globalAlpha=Math.min(1,s.l/12)*.92;x.fillStyle=s.who==='hero'?'#d9fff1':'#fff';x.beginPath();x.roundRect?x.roundRect(bx,by,w,h,9):x.rect(bx,by,w,h);x.fill();
 const tx=Math.max(bx+10,Math.min(bx+w-10,at.x)),below=by>at.y;x.beginPath();x.moveTo(tx-5,below?by:by+h);x.lineTo(tx,below?by-7:by+h+7);x.lineTo(tx+5,below?by:by+h);x.fill();
 x.fillStyle='#160a2e';x.textAlign='center';x.textBaseline='middle';x.fillText(s.text,bx+w/2,by+h/2+1,w-10);x.textBaseline='alphabetic';x.globalAlpha=1}
// ===== 3.1: The Reversal, the moment the hunted starts hunting =====
function reversal(g){g.rev=48;g.stop=Math.max(g.stop||0,10);g.log.push('🟦');shake=Math.max(shake,7);
 for(const q of g.ghosts)q.shock=g.frames+36;
 wave(g.p.x,g.p.y,'#38e8ff',260);sfx('reversal');if(S.buzz)try{navigator.vibrate([30,30,60])}catch(e){}
 const a=g.ghosts.length&&g.ghosts[g.ghosts.length-1];if(a&&Math.random()<.65)say(g,a,'sc_'+(a.k||'echo'),2);else say(g,'hero','hero_feast',2)}
function revArt(g,f){if(!g.rev)return;const u=1-g.rev/48;
 if(!calm()){x.globalAlpha=(1-u)*.22;x.fillStyle='#4dffc3';const d=u*H*1.3;x.beginPath();x.arc(g.p.x,g.p.y,d+10,0,7);x.arc(g.p.x,g.p.y,Math.max(0,d-10),0,7,true);x.fill();x.globalAlpha=1}
 for(const q of g.ghosts){const v=gpos(q),k=q.k||'echo';text(k==='stalk'?'...':'!',v.x+11,v.y-18-Math.min(1,u*3)*6,'#ffe14d','center',15);
  if(k==='trick'){x.strokeStyle='#e8d9c0';x.lineWidth=2;x.beginPath();x.moveTo(v.x-12,v.y+6);x.lineTo(v.x-18,v.y-18);x.stroke();x.fillStyle='#fff';x.fillRect(v.x-30,v.y-20+Math.sin(f/3),12,9)}
  if(k==='dash'){x.fillStyle='#bfe9ff';for(let i=0;i<2;i++){x.beginPath();x.arc(v.x-15+i*30,v.y-10+u*14,2.5,0,7);x.fill()}}}}
// ===== 3.1: Dare donut, an optional risk for a bigger prize. Ignoring it costs nothing =====
function startDare(g){const a=armed(g).map(gpos).filter(v=>Math.hypot(v.x-g.p.x,v.y-g.p.y)>110);if(!a.length)return;const v=a[Math.floor(roll(g,'dare',g.seeds)*a.length)];
 const t=roll(g,'daredir',g.seeds)*6.283,d={x:clamp(v.x+Math.cos(t)*42,26,W-26),y:clamp(v.y+Math.sin(t)*42,40,H-70),life:300};if(Math.hypot(d.x-g.p.x,d.y-g.p.y)<70)return;g.dare=d;sfx('rare')}
function dareStep(g){const d=g.dare;if(!d)return;if(near(d,22)){const pts=75*(g.double?2:1);g.score+=pts;g.bonus+=1;g.dares++;g.chomp=18;g.pop=10;sfx('dare');wave(d.x,d.y,'#ff5a36',70);burst(d.x,d.y,'#ff5a36','DARE +'+pts);say(g,'hero','hero_dare',1);g.dare=null}else if(!--d.life)g.dare=null}
function dareArt(g,f){const d=g.dare;if(!d)return;const y=d.y+Math.sin(f/6)*2;dot(d.x,y,17,'#ff5a3633');dot(d.x,y,10,'#e8a35a');dot(d.x,y-1,8,'#ff5a36');dot(d.x,y,3,MODES[g.mode].bg);ring(d.x,y,17,d.life/300,'#ff8a1f');text('DARE',d.x,y-23,'#ff8a1f','center',9)}
