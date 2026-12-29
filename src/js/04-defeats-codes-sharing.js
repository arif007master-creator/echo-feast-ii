// ===== 3.1: every way to lose is collectable =====
const DEATHS={
 speed:['Speedrun','“That was quick.”','Caught in the first 10 seconds','New ghosts are faded and harmless for a moment.'],
 frozen:['Statue Hug','“I wasn’t even moving.”','Walked into a frozen ghost','Freeze stops ghosts. It does not soften them.'],
 mood:['Mood Swing','“Feast’s over. My turn.”','The feast ended mid-chase','When scared ghosts blink white, back off.'],
 greed:['Snack Attack','“The donut was bait.”','So close to the donut','Lure the ghost away, then swing back for the donut.'],
 dare:['Dared','“You actually went?”','Lost to a dare','Dare donuts are optional. Check the ghost first.'],
 ancient:['Ancient History','“Remember me? No?”','Caught by a very old echo','Old echoes keep looping. Watch the far corners.'],
 fresh:['Self Own','“You walked right into you.”','Caught by your newest echo','Avoid doubling back the way you just came.'],
 dash:['Flattened','“Sorry! Too fast! Not sorry!”','Run over by a Dasher','A Dasher shakes before it lunges. Step sideways.'],
 stalk:['Boo','“i told you i knew.”','Ambushed by a Stalker','Stalkers aim where you are heading. Change direction.'],
 trick:['Fooled','“Ta-da. You’re welcome.”','Tricked by a Trickster','The green ring shows where it lands next.'],
 king:['Royal Snack','“KNEEL, I SAID.”','Trampled by King Echo','He charges along the red line.'],
 queen:['Dismissed','“Do close the door.”','Banished by the Phantom Queen','She blinks to the marked spot.'],
 warden:['Detained','“Violation: being tasty.”','Arrested by the Warden','Leave the dashed lane before it fires.']};
function deathOf(g){const q=g.killQ;if(g.killBoss)return g.killBoss;if(!q)return'fresh';
 if(g.freeze)return'frozen';if(g.frames<600)return'speed';if(g.feastEnd&&g.frames-g.feastEnd<100)return'mood';
 if(g.dare&&Math.hypot(g.p.x-g.dare.x,g.p.y-g.dare.y)<60)return'dare';
 if(Math.hypot(g.p.x-g.seed.x,g.p.y-g.seed.y)<48)return'greed';
 if(q.k&&q.k!=='echo')return q.k;return g.frames-(q.born||0)>1500?'ancient':'fresh'}
function autopsy(g){const id=deathOf(g);g.death=id;g.log.push('💀');g.newDeath=!S.obit[id];S.obit[id]=(S.obit[id]||0)+1;
 if(g.newDeath){g.bonus+=5;g.newAch.push('New oopsie: '+DEATHS[id][0]+' +5')}}
const obitBook=()=>{const ids=Object.keys(DEATHS),n=ids.filter(k=>S.obit[k]).length;return`<h2>Book of oopsies</h2><p>${n} of ${ids.length} found. Each new one pays 5 donuts.</p><div class="book">${ids.map(k=>S.obit[k]?`<div class="got"><b>${DEATHS[k][0]}</b><small>${DEATHS[k][2]}</small><small>×${S.obit[k]}</small></div>`:`<div><b>???</b><small>Not yet</small></div>`).join('')}</div>`};
const KILLERS={king:1,queen:1,warden:1};
function portrait(k,size=96){if(!KILLERS[k])return ghostArt(k);const cv=document.createElement('canvas');cv.width=cv.height=size;const keep=x,kg=G;x=cv.getContext('2d');G=null;x.translate(size/2,size/2+4);x.scale(size/96*1.25,size/96*1.25);bossBody(k,0,0,3,{look:{x:0,y:100},size:1});x=keep;G=kg;return cv.toDataURL()}
const killerKind=g=>g.killBoss||(g.killQ&&g.killQ.k)||'echo';
function killCard(g){if(!g.death)return'';const d=DEATHS[g.death];return`<div class="killer"><img alt="" src="${portrait(killerKind(g))}"><div><b>${d[1]}</b><small>${d[2]}${g.newDeath?'. New in your book!':''}</small><small class="tip">${d[3]}</small></div></div>`}
// ===== 3.1: friend codes. The code carries the run’s item seed, mode, mutator and score. It is not cheat-proof =====
const MCODE={chill:'L',classic:'C',daily:'R'};
const csum=s=>{let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return((h>>>0)%1296).toString(36).toUpperCase().padStart(2,'0')};
function makeCode(g){const key=/^\d{4}-\d\d-\d\d$/.test(g.key)?'D'+g.key.slice(2).replace(/-/g,''):g.key.toUpperCase(),m=g.mod?MODS.findIndex(v=>v[0]===g.mod)+1:0;
 const body='EF2-'+MCODE[g.mode]+m+'-'+key+'-'+Math.min(999999,Math.max(0,Math.round(g.score))).toString(36).toUpperCase();return body+'-'+csum(body)}
function parseCode(str){const m=String(str).toUpperCase().match(/EF2-([LCR])([0-9])-(D\d{6}|[0-9A-Z]{6})-([0-9A-Z]{1,4})-([0-9A-Z]{2})(?![0-9A-Z])/);if(!m)return null;
 if(csum(m[0].slice(0,-3))!==m[5])return null;const mi=+m[2];if(mi>MODS.length)return null;
 const mode=Object.keys(MCODE).find(k=>MCODE[k]===m[1]),score=parseInt(m[4],36),k=m[3];
 return{mode,mod:mi?MODS[mi-1][0]:'',key:/^D\d{6}$/.test(k)?`20${k.slice(1,3)}-${k.slice(3,5)}-${k.slice(5,7)}`:k.toLowerCase(),score,code:m[0]}}
const codePage=(msg='')=>`<h2>🎯 Friend code</h2><p>Paste a code or the whole message a friend sent you.</p><textarea id="code" placeholder="EF2-..." aria-label="Friend code" autocapitalize="characters"></textarea>${btn('accept','Play their run','main')}<p id="msg" role="status">${msg}</p><p><small>You get the same mode, mutator, special donuts and power-ups. Ghosts still copy your own moves. Scores are compared on this phone only.</small></p>${back()}`;
// ===== 3.1: share pictures and text =====
const trailOf=g=>{const a=g.log;return(a.length>14?[...a.slice(0,6),'…',...a.slice(-7)]:a).join('')};
function shareText(g){if(!g)return`My Echo Feast II collection: level ${lvOf(S.xp)}, ${ACH.filter(a=>S.ach[a[0]]).length} awards, ${Object.keys(S.obit).length} ways to lose.`;
 return`Echo Feast II · ${MODES[g.mode].n}${g.mod?' · '+modOf(g)[1]:''}\n${g.score} pts  🍩${g.seeds} 👻${g.ate}${g.bosses?' 👑'+g.bosses:''}\n${trailOf(g)}\n${g.death?DEATHS[g.death][2]+'.\n':''}Beat it: ${makeCode(g)}`}
const CARDS=[['flex','Flex'],['roast','Roast'],['dare','Challenge']];
let cardG=null,cardStyle='flex';
function cardArt(k,draw,px,py,sc){const keep=x,kg=G;x=k;G=null;k.save();k.translate(px,py);k.scale(sc,sc);draw();k.restore();x=keep;G=kg}
function styledCard(g,style){const cv=document.createElement('canvas');cv.width=1080;cv.height=1350;const k=cv.getContext('2d'),t=theme();
 const bg=style==='roast'?['#3d0a1c','#12040c','#ff4d6d']:['#2a1606','#10070f','#ffc940'];
 const gr=k.createLinearGradient(0,0,0,1350);gr.addColorStop(0,bg[0]);gr.addColorStop(1,bg[1]);k.fillStyle=gr;k.fillRect(0,0,1080,1350);
 k.fillStyle=bg[2]+'14';for(let i=0;i<18;i++){k.save();k.translate(540,620);k.rotate(i*6.283/18);k.beginPath();k.moveTo(0,0);k.lineTo(1100,-70);k.lineTo(1100,70);k.fill();k.restore()}
 const put=(s,y,sz,col,font='Display',w=980)=>{k.font=`${font==='Display'?800:700} ${sz}px ${font},sans-serif`;k.textAlign='center';k.fillStyle=col;k.fillText(s,540,y,w)};
 put('ECHO FEAST II',120,62,'#fff');const kk=killerKind(g),boss=KILLERS[kk];
 if(style==='roast'){const d=DEATHS[g.death]||DEATHS.fresh;put(d[0].toUpperCase(),260,104,bg[2]);put(d[2],330,44,'#fff','Body');
  cardArt(k,()=>boss?bossBody(kk,0,0,3,{look:{x:0,y:100},size:1}):ghost({x:0,y:0},KINDS[kk].col,3,false,0,kk,'laugh'),boss?540:640,boss?640:610,boss?7:11);
  drawHero(k,heroIdx(),boss?250:300,850,80,3,0,'defeat',40);
  k.fillStyle='#fff';k.beginPath();k.roundRect?k.roundRect(90,960,900,110,40):k.rect(90,960,900,110);k.fill();put(d[1],1032,50,'#160a2e','Body',860);
  put(g.score+' points · '+Math.floor(g.frames/60)+'s',1160,52,'#ffc940','Body')}
 else{put('BEAT THIS',290,130,'#ffc940');put(String(g.score),500,210,'#fff');put(MODES[g.mode].n+(g.mod?' · '+modOf(g)[1]:'')+' · '+g.seeds+' donuts · '+g.ate+' ghosts',570,40,'#ffe9bd','Body');
  drawHero(k,heroIdx(),330,790,105,.7,0,'win',0);['dash','echo','trick'].forEach((n,i)=>cardArt(k,()=>ghost({x:0,y:0},KINDS[n].col,3+i*9,false,0,n),620+i*135,780+(i%2)*50,4.4));
  k.fillStyle='#000a';k.fillRect(70,950,940,180);k.strokeStyle='#ffc940';k.lineWidth=5;k.setLineDash([22,14]);k.strokeRect(70,950,940,180);k.setLineDash([]);
  put('FRIEND CODE',1010,34,'#ffc940','Body');put(makeCode(g),1090,60,'#fff','Body',900);put('Paste it under “Friend code” in the game',1190,36,'#cfc4f2','Body')}
 put(`Level ${lvOf(S.xp)} ${titleOf(lvOf(S.xp))} · ${heroName()} · ${today()}`,1290,30,'#cfc4f2','Body');
 return cv.toDataURL('image/png')}
function makeCard(){const g=cardG;if(g&&cardStyle!=='flex'&&(cardStyle!=='roast'||g.death)){cardURL=styledCard(g,cardStyle);cardBlob=toBlob(cardURL)}else shareCard(g);
 const tabs=cardG?`<div class="row tabs">${CARDS.filter(c=>c[0]==='roast'?cardG.death:c[0]!=='dare'||cardG.score>0).map(c=>btn('cardstyle:'+c[0],c[1],cardStyle===c[0]?'on':'')).join('')}</div>`:'';
 show(`${tabs}<img class="shot" src="${cardURL}" alt="Score card">${btn('sharecard','Share','main dockit')}<div class="row two dockit">${btn('savecard','Save picture')}${btn('copytext','Copy text')}</div>${btn('menu','Home','dockit')}`)}
function copyOut(t,b){const no=()=>{box.insertAdjacentHTML('beforeend','<textarea readonly></textarea>');const a=box.querySelectorAll('textarea'),e=a[a.length-1];e.value=t;e.select();b.textContent='Select and copy below'};try{navigator.clipboard.writeText(t).then(()=>b.textContent='Copied!',no)}catch(e){no()}}
// which voice line each character brings, shown in the collection
const HERO_P=[['Common','Cheerful. Treats every ghost like a snack.'],['Common','Sunny. Never once worried.'],['Common','Dramatic about every crumb.'],['Common','Calm, until the feast.'],['Uncommon','Hot-headed and hungry.'],['Uncommon','Fresh out of patience.'],['Uncommon','Thinks it is royalty.'],['Epic','Has seen the other side.'],['Legendary','Took the King’s crown. Keeps it.'],['Legendary','Borrowed the Queen’s manners.'],['Legendary','Enforces snack law.'],['Legendary','Eight ghosts in one bite.']];
