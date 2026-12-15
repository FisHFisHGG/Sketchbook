// Live link in its own window + “Stop sharing” on a big notebook (phone), and shared notebooks (everyone with Pro, up to 10 people):
// invite by link or by email (only an account that exists and has Pro), the invitation window, joining, drawing together,
// the rules, taking someone out, leaving, stopping. The site is served under /Sketchbook/ with 404.html – like GitHub Pages.
// How to run (from this folder, with Java installed):
//   npm i --no-save playwright firebase-tools
//   npx firebase emulators:exec --only auth,firestore --project sketchbook-b1de1 "node team-test.js"
const {chromium}=require('playwright');const fs=require('fs'),path=require('path'),crypto=require('crypto');
const SITE=path.join(__dirname,'..'),PID='sketchbook-b1de1',DB='http://127.0.0.1:8080/v1/projects/'+PID+'/databases/(default)/documents';
const mime={'.html':'text/html','.js':'text/javascript','.png':'image/png','.svg':'image/svg+xml','.webmanifest':'application/manifest+json','.woff2':'font/woff2','.json':'application/json'};
const answerSurvey=async(p,v='youtube')=>{try{await p.waitForSelector('#srv',{timeout:4000})}catch(e){return false}await p.click('#srv .srv-opt[data-v="'+v+'"]');await p.click('#srv .btn');await p.waitForSelector('#srv',{state:'detached'});await answerSetup(p);return true};
const answerSetup=async(p,st='0')=>{try{await p.waitForSelector('#setup',{timeout:5000})}catch(e){return false}await p.click('#setup .su-yn [data-v="'+st+'"]');await p.click('#su-go');await p.waitForSelector('#setup',{state:'detached'});return true}; // the first-run window (theme, font, usage statistics)
let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
const admin=(p,body,method='PATCH')=>fetch(DB+'/'+p,{method,headers:{Authorization:'Bearer owner','Content-Type':'application/json'},body:body&&JSON.stringify(body)});
const hash=e=>crypto.createHash('sha256').update(e.trim().toLowerCase()).digest('hex');
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const until=async(fn,ms=15000)=>{const t=Date.now();while(Date.now()-t<ms){try{if(await fn())return true}catch(e){}await wait(200)}return false};
(async()=>{
  require('http').createServer((q,res)=>{const u=decodeURIComponent(new URL(q.url,'http://x').pathname);if(!u.startsWith('/Sketchbook/')){res.writeHead(404);return res.end()}
    let f=path.join(SITE,u.slice('/Sketchbook/'.length));if(u.endsWith('/'))f=path.join(f,'index.html');
    if(f.startsWith(SITE)&&!/^(firebase|\.git)\b|CLAUDE/.test(path.relative(SITE,f))&&fs.existsSync(f)&&fs.statSync(f).isFile()){res.writeHead(200,{'Content-Type':mime[path.extname(f)]||'application/octet-stream'});return res.end(fs.readFileSync(f))}
    res.writeHead(404,{'Content-Type':'text/html'});res.end(fs.readFileSync(path.join(SITE,'404.html')))}).listen(5194,'127.0.0.1');
  const b=await chromium.launch();
  const BASE='http://127.0.0.1:5194/Sketchbook/',URL0=BASE+'app/?emu=127.0.0.1';
  const ctxOf=async(o)=>{const ctx=await b.newContext(o||{viewport:{width:1100,height:850}});await ctx.addInitScript(()=>{try{localStorage.setItem('sb-tour','99')}catch(e){}});await ctx.route(u=>u.hostname!=='127.0.0.1',r=>r.abort());return ctx};
  const PH={viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true};
  const all=[];const open=async(ctx,name,url)=>{const p=await ctx.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(name+': '+e.message));all.push(p);await p.goto(url||URL0);return p};
  const ready=p=>p.waitForFunction(()=>ACC.libUid&&!ACC.gate&&data.length,null,{timeout:20000});
  const signUp=async(p,em)=>{await p.waitForSelector('#a-em',{timeout:15000});await p.click('.btn2');await p.fill('#a-em',em);await p.fill('#a-pw','secret123');await p.click('#acc-body button[type=submit]');await ready(p);await answerSurvey(p);await p.waitForTimeout(500)};
  const signIn=async(p,em)=>{await p.waitForSelector('#a-em',{timeout:15000});await p.fill('#a-em',em);await p.fill('#a-pw','secret123');await p.click('#acc-body button[type=submit]');await ready(p);await answerSurvey(p);await p.waitForTimeout(500)};
  const givePro=async p=>{const id=await p.evaluate(()=>ACC.user.uid);await admin('pro/'+id,{fields:{by:{stringValue:'admin'},since:{timestampValue:new Date().toISOString()},days:{integerValue:'0'}}});await p.waitForFunction(()=>ACC.pro,null,{timeout:15000});await p.waitForTimeout(500)};
  const dirOf=async em=>{const r=await admin('dir/'+hash(em),null,'GET');return r.status===200?(await r.json()).fields:null};
  const get=async p=>{const r=await admin(p,null,'GET');return r.status===200?(await r.json()).fields:null};
  const noOverflow=p=>p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1&&[...document.querySelectorAll('#tmd .card,#lld .card,#lockc')].filter(e=>e.getClientRects().length).every(e=>e.getBoundingClientRect().right<=innerWidth+1&&e.getBoundingClientRect().left>=-1));

  // ======== 1) Live link in its own window; “Stop sharing” on a 210-page notebook, on a phone, while the pages go up
  const CA=await ctxOf(PH),A=await open(CA,'A');await signUp(A,'ana@example.com');await givePro(A);
  await A.evaluate(async()=>{const b=mk('Big trip',data.length,'p');b.pages=[];for(let i=0;i<210;i++){b.pages.push(null);b.ps[i]={p:'lines',c:'#fff'}}data.push(b);persist();await saveNow();showBrowse(b)});
  await A.waitForTimeout(800);
  // her laptop: the same account, the notebook comes from her cloud copy
  const CA2=await ctxOf(),A2=await open(CA2,'A2');await signIn(A2,'ana@example.com');
  await A2.waitForFunction(()=>data.some(b=>b.title==='Big trip'&&b.pages.length===210),null,{timeout:60000});
  await A.tap('#bshare');await A.waitForSelector('#shd:not(.hidden)');
  ok(await A.evaluate(()=>['#sh-file','#sh-tl','#sh-live','#sh-team'].every(q=>!$(q).classList.contains('hidden'))&&!$('#sh-livep').closest('#shd')),'Share: four cards – View-only file, Timelapse video, Live link, Shared notebook (the link’s settings aren’t in this window any more)');
  await A.tap('#sh-live');await A.waitForSelector('#lld:not(.hidden)');
  ok(await A.evaluate(()=>$('#shd').classList.contains('hidden')&&!$('#ll-off').classList.contains('hidden')&&$('#sh-livep').classList.contains('hidden')&&/Live link/.test($('#llt').textContent)),'Live link opens its own window, like Timelapse video: what it does + “Make the link”');
  ok(await noOverflow(A),'… it fits a 390 px phone');
  await A.evaluate(()=>{const f0=window._spm=shPushMany;shPushMany=async function(c,items,g,done){ // a phone on a slow connection: 3 pages at a time, with a pause
    for(let i=0;i<items.length;i+=3){if(SHS[c]&&SHS[c].dead){items.slice(i).forEach(it=>done(it.k,undefined,null));return}await new Promise(r=>setTimeout(r,300));await f0.call(this,c,items.slice(i,i+3),g,done)}}});
  await A.tap('#ll-make');await A.waitForSelector('#sh-livep:not(.hidden)',{timeout:30000});
  const code=await A.evaluate(()=>cur.share.code);
  ok(await A.evaluate(()=>/\/big-trip\/[a-z0-9]{6}$/.test($('#sh-url').value)&&getComputedStyle($('#sh-open')).color===getComputedStyle($('#sh-copy')).color),'the link, Copy, Open (a button – not a purple link)');
  await A2.waitForFunction(()=>{const b=data.find(x=>x.title==='Big trip');return b&&b.share&&b.share.code},null,{timeout:30000});
  ok(true,'her laptop gets the notebook with the link too (her cloud copy)');
  await A.waitForFunction(()=>{const S=SHS[cur.share.code];return S&&S.prog&&S.prog.done>5},null,{timeout:30000});
  const up=await A.evaluate(()=>{const S=SHS[cur.share.code];return S.prog.done+' of '+S.prog.total});
  await A.tap('#sh-stop');await A.waitForSelector('#lockd:not(.hidden)');
  ok(await A.evaluate(()=>/Stop sharing\?/.test($('#lockc').textContent)&&!!cur.share),'“Stop sharing” asks first, in a real window (before: tap twice within 3 seconds – on a phone the second tap often came too late)');
  await A.waitForTimeout(4000); // a slow reader: the question waits
  ok(await A.evaluate(()=>!$('#lockd').classList.contains('hidden')&&!!cur.share),'… and it waits as long as needed (4 s later it’s still there)');
  await A.tap('#lockc .btn.danger');const t0=Date.now();
  let off=0;for(let i=0;i<100&&!off;i++){const f=await get('shares/'+code);if(!f||f.on.booleanValue===false)off=Date.now();else await wait(50)}
  ok(off&&off-t0<2500&&await A.evaluate(()=>!cur.share&&!$('#ll-off').classList.contains('hidden')&&$('#shpill').classList.contains('hidden')),'a 210-page notebook still going up ('+up+' pages): the link stops at once ('+((off-t0)/1000).toFixed(1)+' s) and the window shows “Make the link” again');
  ok(await until(()=>A2.evaluate(()=>{const b=data.find(x=>x.title==='Big trip');return b&&!b.share}),30000),'her laptop: the link goes away there too (it saw the link switched off)');
  await A2.evaluate(()=>{const b=data.find(x=>x.title==='Big trip');b.pages[3]=null;b.u=Date.now();persist()});await A2.waitForTimeout(6000);
  ok(await A.evaluate(()=>!data.find(x=>x.title==='Big trip').share),'… and it never comes back from the other device');
  ok(await until(async()=>!(await get('shares/'+code))&&!(await get('shares/'+code+'/r/p~0')),60000),'… and the link’s pages leave the cloud in the background');
  await A.tap('#ll-x');await A.evaluate(()=>{shPushMany=window._spm});

  // ======== 2) shared notebooks
  // Bea has the free plan, Cris and Dan and Flo have Pro; the directory knows each account (and if it has Pro)
  const CB=await ctxOf(),B=await open(CB,'B');await signUp(B,'bea@example.com');
  const CC=await ctxOf(),C=await open(CC,'C');await signUp(C,'cris@example.com');await givePro(C);
  const CD=await ctxOf(),D=await open(CD,'D');await signUp(D,'dan@example.com');await givePro(D);
  const CF=await ctxOf(),Fp=await open(CF,'F');await signUp(Fp,'flo@example.com');await givePro(Fp);
  ok(await until(async()=>{const c=await dirOf('cris@example.com'),bb=await dirOf('bea@example.com');return c&&c.p.booleanValue===true&&bb&&bb.p.booleanValue===false},20000),'each account is in the directory under the hash of its email (Bea: no Pro, Cris: Pro)');
  ok(await B.evaluate(async()=>{const F=ACC.F;try{await F.setDoc(F.doc(ACC.db,'dir',await emailHash('bea@example.com')),{u:ACC.user.uid,p:true,at:F.serverTimestamp()});return false}catch(e){return e.code==='permission-denied'}}),'rules: nobody can say they have Pro when they don’t');
  ok(await B.evaluate(async()=>{const F=ACC.F;try{await F.setDoc(F.doc(ACC.db,'dir',await emailHash('cris@example.com')),{u:ACC.user.uid,p:false,at:F.serverTimestamp()});return false}catch(e){return e.code==='permission-denied'}}),'… or write someone else’s email');
  // making one: New notebook → “Shared notebook”
  await A.evaluate(()=>{if(!$('#bv').classList.contains('hidden'))closeBook()});await A.waitForTimeout(300);
  await A.evaluate(()=>{newNotebook()});await A.waitForSelector('#dlg:not(.hidden)');
  ok(await A.evaluate(()=>!$('#dteam').classList.contains('hidden')&&$('#dtpro').classList.contains('hidden')&&/Shared notebook/.test($('#dteam').textContent)),'New notebook has a “Shared notebook” button (Pro: no badge)');
  await A.tap('#dteam');await A.waitForSelector('#tmd:not(.hidden)');
  await A.waitForFunction(()=>cur&&cur.share&&cur.share.team&&/\?join=[A-Za-z0-9]{24}$/.test($('#tm-url').value),null,{timeout:20000});
  const tcode=await A.evaluate(()=>cur.share.code),jlink=await A.evaluate(()=>$('#tm-url').value);
  await A.evaluate(async()=>{cur.title='Our trip';const k=document.createElement('canvas');k.width=900;k.height=1200;const x=k.getContext('2d');x.fillStyle='#e2574c';x.fillRect(100,100,700,300);cur.pages[0]=k.toDataURL('image/webp',.9);cur.pages.push(null);persist()});
  ok(await A.evaluate(()=>!$('#tm-on').classList.contains('hidden')&&/\(0 of 10 added\)/.test($('#tm-cnt').textContent)&&/you/.test($('#tm-ppl').textContent)),'it’s shared at once: the invitation link, invite by email, the people (“0 of 10 added”)');
  ok(await noOverflow(A),'… the window fits a 390 px phone');
  ok(await until(async()=>{const f=await get('shares/'+tcode);return f&&f.team.booleanValue&&f.m.mapValue.fields&&f.m.mapValue.fields['p~1']},20000),'its copy is in the cloud (the cover and the pages)');
  // invite by email
  const inv=async em=>{await A.fill('#tm-em',em);await A.tap('#tm-inv');await A.waitForFunction(()=>$('#tm-inv').textContent==='Invite'&&$('#tm-msg').textContent,null,{timeout:15000});return A.evaluate(()=>$('#tm-msg').textContent)};
  ok(/no Foliet account with this email/.test(await inv('nobody@example.com')),'an email without an account: “There’s no Foliet account with this email…”');
  ok(/The person you’re trying to invite doesn’t have Foliet Pro/.test(await inv('Bea@Example.com')),'Bea (free plan): “The person you’re trying to invite doesn’t have Foliet Pro”');
  ok(/Invitation sent to cris@example.com/.test(await inv('cris@example.com')),'Cris (Pro): “Invitation sent”');
  await A.waitForFunction(()=>/cris@example\.com/.test($('#tm-ppl').textContent)&&/waiting/.test($('#tm-ppl').textContent),null,{timeout:10000});
  ok(true,'… she shows as “Invited – waiting for a yes”');
  const ckey=await A.evaluate(()=>TMINV.find(v=>v.te==='cris@example.com').k);
  ok(/already invited/.test(await inv('cris@example.com')),'inviting her twice: “They’re already invited”');
  // Cris sees the invitation: only who, the notebook's name and its cover
  await C.waitForSelector('#lockc.invd',{timeout:20000});
  const iw=await C.evaluate(()=>({t:$('#lockc').innerText,img:$('#lockc img.inv-cov').src,n:$('#lockc').querySelectorAll('img').length}));
  ok(/ana@example\.com wants to share a notebook with you/.test(iw.t)&&/“Our trip”|“Notebook/.test(iw.t)&&/^data:image\/jpeg/.test(iw.img)&&iw.n===1,'Cris (signed in) gets a window: “ana@example.com wants to share a notebook with you”, the notebook’s name and its cover – only that');
  await C.click('#inv-yes');
  await C.waitForFunction(c=>data.some(b=>b.share&&b.share.code===c&&b.share.mem),tcode,{timeout:20000});
  await C.waitForFunction(c=>{const b=data.find(x=>x.share&&x.share.code===c);return b&&b.title==='Our trip'&&b.pages.length===2&&!!b.pages[0]&&!PEND.has(String(b.id))},tcode,{timeout:30000});
  ok(await C.evaluate(c=>{const b=data.find(x=>x.share&&x.share.code===c);return !$('#grid').classList.contains('hidden')&&/Shared · 2 pages/.test($('#grid').textContent)},tcode),'Join → “Our trip” is on her shelf (“Shared · 2 pages”), with its pages');
  ok(!await get('invites/'+ckey),'… and her invitation is gone');
  await A.waitForFunction(()=>/Cris|cris/.test($('#tm-ppl').textContent)&&/\(1 of 10 added\)/.test($('#tm-cnt').textContent),null,{timeout:15000}).catch(()=>{});
  ok(await A.evaluate(()=>/\(1 of 10 added\)/.test($('#tm-cnt').textContent)&&!/waiting/.test($('#tm-ppl').textContent)),'Ana’s window: Cris is in it (1 of 10 added)');
  // drawing together
  await A.tap('#tm-x');
  await A.evaluate(async()=>{const k=document.createElement('canvas');k.width=900;k.height=1200;const x=k.getContext('2d');x.fillStyle='#2e9aa2';x.fillRect(200,600,500,400);cur.pages[0]=k.toDataURL('image/webp',.9);persist()});
  const a0=await A.evaluate(()=>cur.pages[0]);
  ok(await until(()=>C.evaluate(([c,a])=>data.find(x=>x.share&&x.share.code===c).pages[0]===a,[tcode,a0]),25000),'Ana draws on page 1: it comes to Cris');
  await C.evaluate(c=>showBrowse(data.find(x=>x.share&&x.share.code===c)),tcode);await C.waitForTimeout(600);
  await C.evaluate(async()=>{const k=document.createElement('canvas');k.width=900;k.height=1200;const x=k.getContext('2d');x.fillStyle='#8a66d6';x.fillRect(150,150,600,600);cur.pages[1]=k.toDataURL('image/webp',.9);PK.forEach(a=>{if(a==='pages')cur.pages.push(null)});persist()});
  const c1=await C.evaluate(()=>cur.pages[1]);
  ok(await until(()=>A.evaluate(c=>{const b=data.find(x=>x.title==='Our trip');return b.pages.length===3&&b.pages[1]===c},c1),25000),'Cris draws on page 2 and adds a page: they come to Ana’s notebook');
  ok(await C.evaluate(()=>$('#btitle').readOnly&&$('#block').classList.contains('hidden')===false),'Cris can’t rename it (only the owner can) – she can still lock her own copy');
  await C.evaluate(()=>showEditor(-1));
  ok(await C.evaluate(()=>$('#ed').classList.contains('hidden')),'… and can’t change the cover');
  // a new cover / name from the owner comes to everyone
  await A.evaluate(()=>{const b=data.find(x=>x.title==='Our trip');b.title='Our big trip';b.color='#2e7d5b';persist()});
  ok(await until(()=>C.evaluate(c=>{const b=data.find(x=>x.share&&x.share.code===c);return b.title==='Our big trip'&&b.color==='#2e7d5b'},tcode),25000),'Ana renames it and changes the cover colour: it comes to Cris too');
  // the rules
  ok(await B.evaluate(c=>ACC.F.getDoc(shRef(c)).then(()=>'read',e=>e.code),tcode)==='permission-denied','rules: someone who isn’t in it can’t open it');
  ok(await B.evaluate(c=>ACC.F.getDoc(shRef(c,'r','meta')).then(()=>'read',e=>e.code),tcode)==='permission-denied','… nor its pages');
  ok(await Fp.evaluate(c=>ACC.F.setDoc(shRef(c,'r','p~0'),{h:'x',n:1,i:0,d:'{}'}).then(()=>'ok',e=>e.code),tcode)==='permission-denied','… someone with Pro who isn’t in it can’t change it');
  ok(await Fp.evaluate(c=>ACC.F.updateDoc(shRef(c),{['mem.'+ACC.user.uid]:'Flo',j:'nokeynokeynokeynokey00'}).then(()=>'ok',e=>e.code),tcode)==='permission-denied','… nor add herself without an invitation');
  ok(await A.evaluate(c=>ACC.F.updateDoc(shRef(c),{'mem.someoneelse':'X'}).then(()=>'ok',e=>e.code),tcode)==='permission-denied','… the owner can’t add someone who didn’t say yes');
  ok(await C.evaluate(c=>ACC.F.updateDoc(shRef(c),{title:'Mine now'}).then(()=>'ok',e=>e.code),tcode)==='permission-denied','… someone in it can’t rename it');
  const lk=jlink.split('join=')[1];
  ok(await B.evaluate(([c,k])=>ACC.F.updateDoc(shRef(c),{['mem.'+ACC.user.uid]:'Bea',j:k}).then(()=>'ok',e=>e.code),[tcode,lk])==='permission-denied','… with the link but without Pro, nobody can join');
  // the link: Bea (free) is told it needs Pro; Dan and Flo (Pro) join
  await B.goto(URL0+'&join='+lk);await ready(B);await B.waitForSelector('#lockc.invd',{timeout:20000});
  ok(await B.evaluate(()=>/wants to share a notebook with you/.test($('#lockc').textContent)),'the invitation link opens the same window');
  await B.click('#inv-yes');await B.waitForFunction(()=>/Shared notebooks are part of Pro/.test($('#lockc').textContent),null,{timeout:10000});
  ok(true,'Bea (free plan) → “Shared notebooks are part of Pro – everyone in a shared notebook needs Foliet Pro”');
  for(const [P,nm] of [[D,'Dan'],[Fp,'Flo']]){await P.goto(URL0+'&join='+lk);await ready(P);await P.waitForSelector('#lockc.invd',{timeout:20000});await P.click('#inv-yes');
    await P.waitForFunction(c=>{const b=data.find(x=>x.share&&x.share.code===c);return b&&b.pages.length===3&&!PEND.has(String(b.id))},tcode,{timeout:30000})}
  ok(true,'Dan and Flo (Pro) join with the link: the notebook comes to their shelves, all 3 pages');
  await A.evaluate(()=>{showBrowse(data.find(x=>x.title==='Our big trip'))});await A.waitForTimeout(400);await A.evaluate(()=>openTeam(cur));
  await A.waitForFunction(()=>/\(3 of 10 added\)/.test($('#tm-cnt').textContent),null,{timeout:15000}).catch(()=>{});
  ok(await A.evaluate(()=>/\(3 of 10 added\)/.test($('#tm-cnt').textContent)&&$('#tm-ppl').querySelectorAll('.tm-p').length===4),'Ana sees 3 people in it (+ herself)');
  // ten at most: fill it up (from the console), then nobody else can join
  const mem=(await get('shares/'+tcode)).mem.mapValue.fields;const full={...mem};for(let i=0;i<7;i++)full['x'+i]={stringValue:'P'+i};
  await admin('shares/'+tcode+'?updateMask.fieldPaths=mem',{fields:{mem:{mapValue:{fields:full}}}});
  const CG=await ctxOf(),G=await open(CG,'G');await signUp(G,'gil@example.com');await givePro(G);
  ok(await G.evaluate(([c,k])=>ACC.F.updateDoc(shRef(c),{['mem.'+ACC.user.uid]:'Gil',j:k}).then(()=>'ok',e=>e.code),[tcode,lk])==='permission-denied','rules: 10 people at most');
  await admin('shares/'+tcode+'?updateMask.fieldPaths=mem',{fields:{mem:{mapValue:{fields:mem}}}});
  // a new link: the old one stops working
  await A.click('#tm-relink');await A.click('#lockc .btn.danger');await A.waitForFunction(o=>$('#tm-url').value!==o,jlink,{timeout:15000});
  await G.goto(URL0+'&join='+lk);await ready(G);await G.waitForTimeout(2500);
  ok(await G.evaluate(()=>!$('#lockc').classList.contains('invd')||$('#lockd').classList.contains('hidden')),'“New link”: the old link doesn’t work any more');
  // Dan leaves; Ana takes Flo out; then Ana stops sharing – Cris keeps her copy
  await D.evaluate(c=>{teamLeave(data.find(x=>x.share&&x.share.code===c))},tcode);await D.waitForSelector('#lockd:not(.hidden)');await D.click('#lockc .btn.danger');
  await D.waitForFunction(()=>!data.some(x=>x.title==='Our big trip')&&TRASH.some(t=>t.title==='Our big trip'),null,{timeout:15000});
  ok(true,'Dan leaves: it leaves his shelf (his copy waits in Recently deleted)');
  await A.waitForFunction(()=>/\(2 of 10 added\)/.test($('#tm-cnt').textContent),null,{timeout:15000}).catch(()=>{});
  const fr=await A.evaluate(()=>[...$('#tm-ppl').querySelectorAll('.tm-p')].findIndex(r=>/flo@/.test(r.textContent)));
  await A.evaluate(i=>$('#tm-ppl').querySelectorAll('.tm-p')[i].querySelector('button').click(),fr);await A.click('#lockc .btn.danger');
  await Fp.waitForFunction(()=>{const b=data.find(x=>x.title==='Our big trip');return b&&!b.share},null,{timeout:20000}).catch(()=>{});
  ok(await Fp.evaluate(()=>{const b=data.find(x=>x.title==='Our big trip');return !!b&&!b.share&&b.pages.length===3&&!!b.pages[1]}),'Ana takes Flo out: Flo keeps her copy (all its pages), it just isn’t shared any more');
  ok(await Fp.evaluate(c=>ACC.F.getDoc(shRef(c)).then(()=>'read',e=>e.code),tcode)==='permission-denied','… and she can’t open the shared copy any more');
  // “Download my data”
  const ra=await A.evaluate(()=>myRecords()),rc=await C.evaluate(()=>myRecords());
  ok(ra.sharedNotebooks.made.length===1&&ra.sharedNotebooks.made[0].people.length===1&&rc.sharedNotebooks.joined[0].title==='Our big trip'&&rc.inviteByEmail&&rc.inviteByEmail.hasPro===true,'“Download my data”: the shared notebooks you made and joined, and the invitation directory');
  await A.click('#tm-stop');await A.click('#lockc .btn.danger');
  await C.waitForFunction(()=>{const b=data.find(x=>x.title==='Our big trip');return b&&!b.share},null,{timeout:20000}).catch(()=>{});
  ok(await C.evaluate(()=>{const b=data.find(x=>x.title==='Our big trip');return !!b&&!b.share&&b.pages.length===3}),'Ana stops sharing: Cris keeps her copy');
  ok(await until(async()=>!(await get('shares/'+tcode)),30000),'… the shared copy leaves the cloud');
  ok(await until(async()=>{const r=await A.evaluate(()=>invMine());return !r.length},15000),'… and its invitations too');
  // free plan: the Shared notebook button has a Pro badge and opens the Pro window
  await B.evaluate(()=>{$('#lockd').classList.add('hidden');newNotebook()});await B.waitForSelector('#dlg:not(.hidden)');
  ok(await B.evaluate(()=>!$('#dtpro').classList.contains('hidden')),'free plan: “Shared notebook” has a Pro badge');
  await B.click('#dteam');await B.waitForTimeout(300);
  ok(await B.evaluate(()=>!$('#up').classList.contains('hidden')&&/Shared notebooks are part of Pro/.test($('#upm').textContent)),'… and opens the Pro window');
  // phone, 360 px: the windows fit
  await A.setViewportSize({width:360,height:740});await A.evaluate(()=>{const b=data.find(x=>x.title==='Our big trip');showBrowse(b);openTeam(b)});await A.waitForTimeout(400);
  ok(await noOverflow(A),'360 px phone: the Shared notebook window fits');
  await A.evaluate(()=>{$('#tmd').classList.add('hidden');openLive()});await A.waitForTimeout(300);
  ok(await noOverflow(A),'… and the Live link window');

  all.forEach(p=>p.errs.forEach(e=>console.log('  ERR',e)));
  const errs=all.reduce((n,p)=>n+p.errs.length,0);ok(!errs,'no errors on the pages');
  console.log(fails?fails+' FAILED':'ALL PASSED');await b.close();process.exit(fails?1:0);
})().catch(e=>{console.error(e);process.exit(1)});
