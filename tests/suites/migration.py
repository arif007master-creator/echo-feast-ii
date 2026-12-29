import sys,json
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page();E=pg.evaluate;errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('http://localhost:8765/_t24.html')
    E("localStorage.clear();S=fresh();Object.assign(S,{tut:1,toured:1,total:4321,done:22,skin:3,xp:9000,own:['comet'],trail:'comet',mvol:.4,ctl2:'stick',sens:1.8});S.scores.classic=[5000,400];S.gm.echo=80;S.ach.ghost1='2026-12-01';S.claimed=['2026-12-20'];save()")
    old=json.loads(E("localStorage.getItem('echofeast2')"))
    pg.goto('http://localhost:8765/'+sys.argv[1]);new=json.loads(E("JSON.stringify(S)"))
    diff={k:(old[k],new.get(k)) for k in old if old[k]!=new.get(k)}
    print('changed fields after upgrade:',diff)
    print('untouched backup kept:',E("JSON.parse(localStorage.getItem('echofeast2.before-3.0')).total")==4321,'| errors:',errs)
    b.close()
