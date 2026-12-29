// ===== icons: one drawn set, so symbols look the same on every phone =====
const P={donut:'M12 3a9 9 0 100 18 9 9 0 000-18zm0 6.500a2.5 2.500 0 110 5 2.5 2.500 0 010-5zM3.500 11c2-1 2.500 2 4.500 1s2 2 4 1.500 2.500-2 4.500-1 2.500-1 4-1.500M8 7l1 1M14 6v1.500M17 8.500l-1 1',ghost:'M5 21V11a7 7 0 0114 0v10l-3-2-2 2-2-2-2 2-2-2zM9 10v2M15 10v2',clock:'M12 3a9 9 0 100 18 9 9 0 000-18zM12 7v5l4 2',bolt:'M13 2L5 14h6l-1 8 9-13h-6z',chain:'M9 15l6-6M8 11l-3 3a3.5 3.5 0 005 5l3-3M16 13l3-3a3.5 3.5 0 00-5-5l-3 3',crown:'M3 7l5 4 4-7 4 7 5-4-2 12H5z',leaf:'M5 19C4 9 11 4 20 4c0 10-6 16-15 15zm0 0l8-8',cup:'M7 4h10v5a5 5 0 01-10 0zM7 6H4c0 3 1 4 3 4M17 6h3c0 3-1 4-3 4M12 14v4M8 20h8',grid:'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',gear:'M12 9a3 3 0 100 6 3 3 0 000-6zM12 2v4M12 18v4M2 12h4M18 12h4M5 5l3 3M16 16l3 3M19 5l-3 3M8 16l-3 3',book:'M4 5c3-1 6 0 8 2 2-2 5-3 8-2v13c-3-1-6 0-8 2-2-2-5-3-8-2zM12 7v13',flame:'M12 3c1 5 7 6 6 12a6 6 0 01-12 0c0-3 2-5 3-6 0 2 1 3 2 3 1-3 0-6 1-9z',star:'M12 3l2.7 5.8 6.3.8-4.6 4.4 1.2 6.3L12 17.2l-5.6 3.1 1.2-6.3L3 9.600l6.3-.8z',target:'M12 3a9 9 0 100 18 9 9 0 000-18zm0 5a4 4 0 100 8 4 4 0 000-8z',lock:'M6 11h12v9H6zM8 11V8a4 4 0 018 0v3',check:'M4 12l5 5L20 6',medal:'M12 9a6 6 0 100 12 6 6 0 000-12zM8 10L5 3h5l2 6 2-6h5l-3 7',touch:'M9 12V5a2 2 0 014 0v7l5 1v4l-2 4H10l-5-7 2-1z',stick:'M12 4a3 3 0 100 6 3 3 0 000-6zM12 10v6M5 16h14v4H5z',note:'M9 18V5l10-2v13M9 18a3 2.5 0 11-3-2.500c2 0 3 1 3 2.500zm10-2a3 2.5 0 11-3-2.500c2 0 3 1 3 2.500z',speaker:'M4 9h4l5-4v14l-5-4H4zM16 9c2 2 2 4 0 6M19 6c4 4 4 8 0 12',mute:'M4 9h4l5-4v14l-5-4H4zM17 9l5 6M22 9l-5 6',wave:'M2 12c3-8 5-8 8 0s5 8 8 0l4-3',save:'M5 4h11l3 3v13H5zM8 4v5h7V4M8 20v-6h8v6',cal:'M4 6h16v15H4zM4 10h16M8 3v5M16 3v5',spark:'M12 2l2 8 8 2-8 2-2 8-2-8-8-2 8-2z',gem:'M7 4h10l5 6-10 11L2 10zM2 10h20M9 4l-1 6 4 11 4-11-1-6',q:'M8 9a4 4 0 117 2c-2 1-3 2-3 4M12 19v1',shield:'M12 3l8 3c0 8-3 12-8 15-5-3-8-7-8-15z',magnet:'M5 4v8a7 7 0 0014 0V4h-4v8a3 3 0 01-6 0V4zM5 8h4M15 8h4',snow:'M12 2v20M3 7l18 10M21 7L3 17',play:'M7 4l13 8-13 8z',redo:'M5 12a7 7 0 107-7H7M10 2L6 5l4 3',chev:'M9 5l7 7-7 7',gift:'M4 10h16v11H4zM3 7h18v3H3zM12 7v14M12 7C8 7 6 3 9 3c2 0 3 4 3 4s1-4 3-4c3 0 1 4-3 4z'};
const ico=n=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${P[n]}"/></svg>`;
const EMO={'🍩':'donut','👻':'ghost','👿':'ghost','😵':'ghost','👀':'ghost','🧛':'ghost','⏱':'clock','🕰':'clock','💯':'target','⚡':'bolt','⛓':'chain','👑':'crown','🌴':'leaf','🏆':'cup','🎨':'grid','⚙':'gear','📖':'book','🔥':'flame','⭐':'star','🌟':'star','🎯':'target','🔒':'lock','✅':'check','✓':'check','🥇':'medal','🥈':'medal','🥉':'medal','🏅':'medal','👆':'touch','🕹':'stick','🎓':'book','🎵':'note','🔊':'speaker','🔇':'mute','📳':'wave','🧘':'leaf','🌌':'wave','💾':'save','📅':'cal','✨':'spark','🌈':'spark','💎':'gem','❓':'q','🛡':'shield','🧲':'magnet','❄':'snow','▶':'play','↻':'redo','›':'chev','🎁':'gift','🏭':'donut','🗡':'crown','💨':'wave','😅':'spark','📱':'touch'};
const EMORE=new RegExp('('+Object.keys(EMO).join('|')+')\uFE0F?','g');
const decorate=h=>h.replace(EMORE,(m,e)=>ico(EMO[e]));

// ===== player XP and levels =====
const lvOf=xp=>Math.floor(Math.sqrt(xp/200))+1;
const TITLES=['Nibbler','Snacker','Muncher','Chomper','Ghost Chef','Feast Master','Echo Legend'];
const titleOf=l=>TITLES[Math.min(6,Math.floor((l-1)/2))];
const wallet=()=>Math.max(0,S.total-S.spent);
const level=()=>{const l=lvOf(S.xp),a=200*(l-1)**2,b=200*l*l;return`<div class="card lvl"><em>${l}</em><div><b>${titleOf(l)}</b><small>${b-S.xp} XP to level ${l+1}</small>${bar((S.xp-a)/(b-a),'var(--cy)')}</div></div>`};
function gainXP(n){S.xp+=n;let up=0;while(S.lvlPaid<lvOf(S.xp)){S.lvlPaid++;S.total+=10;up++}return up}

// ===== weekly challenge (adds up over all runs from Monday to Sunday) =====
const WEEKLY=[['ate',60,'Eat 60 ghosts'],['seeds',150,'Collect 150 donuts'],['bosses',3,'Defeat 3 bosses'],['score',8000,'Score 8,000 points in total']],WREWARD=100;
const weekId=(d=today())=>{const t=new Date(d+'T00:00:00Z');t.setUTCDate(t.getUTCDate()-(t.getUTCDay()+6)%7);return t.toISOString().slice(0,10)};
const WEEKLY2=[...WEEKLY,['perfects',5,'Finish 5 Perfect Feasts'],['closes',50,'Make 50 close calls'],['specials',20,'Eat 20 special donuts']];
const weekly=(id=weekId())=>{const list=id<'2026-12-28'?WEEKLY:WEEKLY2,w=list[Math.floor(dayNo(id)/7)%list.length];return{s:w[0],n:w[1],t:w[2]}};
function addWeekly(g){const id=weekId(g.day),w=weekly(id);if(S.week.id!==id)S.week={id,n:0};S.week.n+=g[w.s]||0;if(S.week.n>=w.n&&!S.wclaimed.includes(id)){S.wclaimed.push(id);S.wclaimed=S.wclaimed.slice(-120);S.total+=WREWARD;return 1}return 0}
const wcard=()=>{const id=weekId(),w=weekly(id),n=S.week.id===id?S.week.n:0,ok=S.wclaimed.includes(id);return`<div class="card dcard ${ok?'done':''}"><b>🏆 Weekly challenge</b><em>${ok?'✅ Claimed':'+'+WREWARD+' 🍩'}</em><br>${w.t}${bar(n/w.n,'var(--mg)')}<small>${Math.min(n,w.n)} / ${w.n} · ends Sunday night</small></div>`};

// ===== shop: cosmetics only, bought with donuts you earned =====
const TRAILS=[['neon','Neon',0],['comet','Comet',150],['dust','Stardust',300],['glitch','Glitch',500],['prism','Prism',0,()=>S.st.chain>=6,'Reach a 6x chain']];
const THEMES=[['uv','Ultraviolet',0,null,'',['#160a33','#090414','#8b5cff','#38e8ff']],['abyss','Abyss',200,null,'',['#06223a','#030a14','#38e8ff','#4dffc3']],['sunset','Synth Sunset',400,null,'',['#35093a','#12030f','#ff3fb4','#ffc940']],['mint','Mint Grid',600,null,'',['#04261f','#020b09','#4dffc3','#38e8ff']],['frost','Frostfall',0,()=>['12','01'].includes(today().slice(5,7)),'Seasonal: free in Dec and Jan',['#14294d','#070d1f','#bfe9ff','#8b5cff']],['royal','Royal',0,()=>S.st.boss>=10,'Defeat 10 bosses',['#2b1a05','#0e0802','#ffc940','#ff3fb4']]];
const theme=()=>(THEMES.find(t=>t[0]===S.theme)||THEMES[0])[5];
const have=it=>(!it[2]&&!it[3])||S.own.includes(it[0]);
function claimFree(){for(const it of[...TRAILS,...THEMES])if(it[3]&&it[3]()&&!S.own.includes(it[0])){S.own.push(it[0]);save()}}
function buy(id){const it=[...TRAILS,...THEMES].find(i=>i[0]===id);if(!it||have(it)||it[3]||wallet()<it[2])return false;S.spent+=it[2];S.own.push(id);save();sfx('unlock');return true}
let col='skins';
const shopList=(list,key)=>list.map(it=>{const on=S[key]===it[0],h=have(it),sw=key==='theme'?`<span class="sw8" style="background:linear-gradient(135deg,${it[5][0]},${it[5][2]},${it[5][3]})"></span>`:ico(it[0]==='prism'?'spark':it[0]==='glitch'?'bolt':it[0]==='dust'?'star':it[0]==='comet'?'flame':'wave');
 return`<button data-a="${h?'equip:'+key+':'+it[0]:'buy:'+it[0]}" class="card shop ${on?'on':''}" ${!h&&(it[3]||wallet()<it[2])?'disabled':''}>${sw}<span><b>${it[1]}</b><small>${on?'Equipped':h?'Tap to equip':it[3]?it[4]:it[2]+' donuts'}</small></span></button>`}).join('');

// ===== share card =====
let cardURL='',cardBlob=null;
function shareCard(g){const cv=document.createElement('canvas');cv.width=1080;cv.height=1350;const k=cv.getContext('2d'),t=theme();
 const gr=k.createLinearGradient(0,0,0,1350);gr.addColorStop(0,t[0]);gr.addColorStop(1,t[1]);k.fillStyle=gr;k.fillRect(0,0,1080,1350);
 k.strokeStyle=t[2]+'55';k.lineWidth=2;for(let i=-8;i<=8;i++){k.beginPath();k.moveTo(540,880);k.lineTo(540+i*220,1350);k.stroke()}for(let y=900;y<1350;y+=(y-870)*.35){k.beginPath();k.moveTo(0,y);k.lineTo(1080,y);k.stroke()}
 const put=(s,y,sz,col,font='Display')=>{k.font=`${font==='Display'?800:700} ${sz}px ${font},sans-serif`;k.textAlign='center';k.fillStyle=col;k.fillText(s,540,y,1000)};
 put('ECHO FEAST II',150,82,'#fff');put((g?MODES[g.mode].n+' run'+(g.mod?' · '+modOf(g)[1]+' x'+modOf(g)[3]:''):'My collection').toUpperCase(),230,40,t[3],'Body');
 drawHero(k,heroIdx(),540,450,90,.6,0,'',-1);
 put(g?String(g.score):String(ACH.filter(a=>S.ach[a[0]]).length)+' / '+ACH.length,700,190,t[3]);put(g?(g.record?'NEW PERSONAL BEST':'SCORE'):'AWARDS UNLOCKED',770,40,'#ffc940','Body');
 const rows=g?[['Donuts',g.seeds],['Ghosts eaten',g.ate],['Best chain',(g.best||0)+'x'],['Bosses',g.bosses]]:[['Best score',S.st.score],['Highest chain',S.st.chain+'x'],['Ghosts eaten',S.st.ate],['Bosses',S.st.boss]];
 rows.forEach((r,i)=>{const y=890+i*78;k.fillStyle='#ffffff12';k.fillRect(140,y-52,800,66);k.font='700 38px Body,sans-serif';k.textAlign='left';k.fillStyle='#cfc4f2';k.fillText(r[0],170,y-6);k.textAlign='right';k.fillStyle='#fff';k.fillText(r[1],910,y-6)});
 put(`Level ${lvOf(S.xp)} ${titleOf(lvOf(S.xp))} · ${heroName()} · ${today()}`,1260,32,'#cfc4f2','Body');
 cardURL=cv.toDataURL('image/png');cardBlob=toBlob(cardURL);return cardURL}
function toBlob(u){const d=atob(u.split(',')[1]),a=new Uint8Array(d.length);for(let i=0;i<d.length;i++)a[i]=d.charCodeAt(i);return new Blob([a],{type:'image/png'})}
async function sendCard(b){try{const f=new File([cardBlob],'echo-feast-score.png',{type:'image/png'});if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:'Echo Feast II',text:shareText(cardG)});return}}catch(e){if(e.name==='AbortError')return}saveCard();b.textContent='Saved to downloads'}
function saveCard(){const a=document.createElement('a');a.href=cardURL;a.download='echo-feast-score.png';document.body.appendChild(a);a.click();a.remove()}
