// When Pro ends: no new notebooks in your own categories (the ones there stay and open), someone else's shared notebook
// doesn't open (a window that can't be closed, with the plans and prices), and the Pro window shows the plans and the
// prices in the app – “Compare plans” no longer opens the landing page.
// How to run (from this folder, with Java installed):
//   npm i --no-save playwright firebase-tools
//   npx firebase emulators:exec --only auth,firestore --project sketchbook-b1de1 "node proend-test.js"
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const SITE=path.join(__dirname,'..'),PID='sketchbook-b1de1',DB='http://127.0.0.1:8080/v1/projects/'+PID+'/databases/(default)/documents';
const mime={'.html':'text/html','.js':'text/javascript','.png':'image/png','.svg':'image/svg+xml','.webmanifest':'application/manifest+json','.woff2':'font/woff2','.json':'application/json'};
const answerSurvey=async(p,v='youtube')=>{try{await p.waitForSelector('#srv',{timeout:4000})}catch(e){return false}await p.click('#srv .srv-opt[data-v="'+v+'"]');await p.click('#srv .btn');await p.waitForSelector('#srv',{state:'detached'});await answerSetup(p);return true};
const answerSetup=async(p,st='0')=>{try{await p.waitForSelector('#setup',{timeout:5000})}catch(e){return false}await p.click('#setup .su-yn [data-v="'+st+'"]');await p.click('#su-go');await p.waitForSelector('#setup',{state:'detached'});return true}; // the first-run window (theme, font, usage statistics)
let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
const admin=(p,body,method='PATCH')=>fetch(DB+'/'+p,{method,headers:{Authorization:'Bearer owner','Content-Type':'application/json'},body:body&&JSON.stringify(body)});
(async()=>{
  const PUBLIC=['index.html','404.html'];
  require('http').createServer((q,res)=>{let f=decodeURIComponent(new URL(q.url,'http://x').pathname).slice(1);if(f===''||f.endsWith('/'))f+='index.html';
    const full=path.join(SITE,f);const okf=(PUBLIC.includes(f)||f.startsWith('app/'))&&full.startsWith(SITE)&&fs.existsSync(full)&&fs.statSync(full).isFile();
    if(okf){res.writeHead(200,{'Content-Type':mime[path.extname(full)]||'application/octet-stream'});res.end(fs.readFileSync(full))}else{res.writeHead(404);res.end('nf')}}).listen(5195,'127.0.0.1');
  const b=await chromium.launch();
  const URL0='http://127.0.0.1:5195/app/?emu=127.0.0.1';
  const ctxOf=async()=>{const ctx=await b.newContext({viewport:{width:1100,height:850}});await ctx.addInitScript(()=>{try{localStorage.setItem('sb-tour','99')}catch(e){}});await ctx.route(u=>u.hostname!=='127.0.0.1',r=>r.abort());return ctx};
  const open=async(ctx,name)=>{const p=await ctx.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(name+': '+e.message));await p.goto(URL0);return p};
  const ready=p=>p.waitForFunction(()=>ACC.libUid&&!ACC.gate&&data.length,null,{timeout:20000});
  const signUp=async(p,em)=>{await p.waitForSelector('#a-em',{timeout:15000});await p.click('.btn2');await p.fill('#a-em',em);await p.fill('#a-pw','secret123');await p.click('#acc-body button[type=submit]');await ready(p);await answerSurvey(p);await p.waitForTimeout(500)};
  const givePro=async p=>{const id=await p.evaluate(()=>ACC.user.uid);await admin('pro/'+id,{fields:{by:{stringValue:'admin'},since:{timestampValue:new Date().toISOString()},days:{integerValue:'0'}}});await p.waitForFunction(()=>ACC.pro,null,{timeout:15000});await p.waitForTimeout(500)};
  const takePro=async p=>{const id=await p.evaluate(()=>ACC.user.uid);await admin('pro/'+id,null,'DELETE');await p.waitForFunction(()=>!ACC.pro&&plan!=='pro',null,{timeout:15000});await p.waitForTimeout(600)};
  const upOpen=p=>p.evaluate(()=>!$('#up').classList.contains('hidden'));
  const upClose=p=>p.evaluate(()=>$('#up').classList.add('hidden'));

  // ---- Ana (Pro) makes a shared notebook; Bea (Pro) joins it and makes her own category
  const CA=await ctxOf(),A=await open(CA,'A');await signUp(A,'ana-p@example.com');await givePro(A);
  await A.evaluate(()=>{newNotebook()});await A.waitForSelector('#dteam');await A.click('#dteam');await A.waitForSelector('#tmd:not(.hidden)');
  await A.waitForFunction(()=>cur&&cur.share&&cur.share.team&&/\?join=[A-Za-z0-9]{24}$/.test($('#tm-url').value),null,{timeout:20000});
  const tcode=await A.evaluate(()=>cur.share.code),lk=await A.evaluate(()=>$('#tm-url').value.split('join=')[1]);
  await A.evaluate(()=>{cur.title='Our trip';cur.pages.push(null);persist()});await A.waitForTimeout(3500);
  const CB=await ctxOf(),B=await open(CB,'B');await signUp(B,'bea-p@example.com');await givePro(B);
  await B.goto(URL0+'&join='+lk);await ready(B);await B.waitForSelector('#lockc.invd',{timeout:20000});await B.click('#inv-yes');
  await B.waitForFunction(c=>{const x=data.find(y=>y.share&&y.share.code===c);return x&&x.title==='Our trip'&&!PEND.has(String(x.id))},tcode,{timeout:30000});
  await B.evaluate(()=>{addCat()});await B.waitForSelector('#nm-in');await B.fill('#nm-in','Study');await B.click('#lockc .btn');await B.waitForTimeout(400);
  const sid=await B.evaluate(()=>LIB.cat);
  await B.evaluate(()=>{const x=mk('Study notes',data.length,'p');catNew(x);data.push(x);persist();renderShelf()});
  ok(await B.evaluate(id=>data.find(x=>x.title==='Study notes').cat===id,sid)&&!!sid,'Bea (Pro): a category “Study” with a notebook in it, and Ana’s shared notebook “Our trip” on her shelf');

  // ---- the admin takes Pro away from Bea
  await takePro(B);
  await B.evaluate(id=>{LIB.cat=id;renderShelf()},sid);await B.waitForTimeout(300);
  ok(await B.evaluate(()=>/Study notes/.test($('#grid').textContent)),'Pro ends: the notebooks already in “Study” stay there');
  await B.click('#grid .cw:has-text("Study notes") .book');await B.waitForTimeout(900);
  ok(await B.evaluate(()=>!$('#bv').classList.contains('hidden')&&cur&&cur.title==='Study notes'),'… and still open');
  await B.evaluate(()=>closeBook());await B.waitForTimeout(300);
  const tile=await B.evaluate(()=>{const a=document.querySelector('#grid .cell.add');return a&&a.querySelector('.cap').textContent});
  ok(/New notebook\s*Pro/.test(tile),'in “Study” the “New notebook” tile has the Pro badge');
  const n0=await B.evaluate(()=>data.length);
  await B.click('#grid .cell.add');await B.waitForTimeout(400);
  ok(await upOpen(B)&&await B.evaluate(()=>/Adding notebooks to your own categories is part of Pro/.test($('#upm').textContent))&&await B.evaluate(n=>data.length===n&&!$('#dlg:not(.hidden)'),n0),'… a tap on it: “Adding notebooks to your own categories is part of Pro…” – no new notebook');
  await upClose(B);
  // moving a notebook into the category
  const mv=await B.evaluate(id=>{const x=data.find(y=>y.welcome)||data.find(y=>!y.cat&&!y.share);moveToCat(x,id);return {cat:x.cat||'',up:!$('#up').classList.contains('hidden')}},sid);
  ok(mv.cat===''&&mv.up,'moving a notebook into “Study” (⋯ or dragging it onto the tab) opens the Pro window, the notebook stays in Notebooks');
  await upClose(B);
  await B.evaluate(()=>{const x=data.find(y=>y.welcome)||data.find(y=>!y.cat&&!y.share);LIB.cat='';renderShelf();bookMenu(x,document.querySelector('#grid .cw .book'))});await B.waitForTimeout(200);
  await B.click('.pop >> text=Move to category');await B.waitForTimeout(200);
  ok(await B.evaluate(()=>{const it=[...document.querySelectorAll('.pop button')].find(x=>/Study/.test(x.textContent));return it&&/Pro/.test(it.textContent)}),'… ⋯ → Move to category shows “Study” with the Pro badge');
  await B.keyboard.press('Escape');
  const out=await B.evaluate(id=>{const x=data.find(y=>y.title==='Study notes');moveToCat(x,'');return {cat:x.cat||'',up:!$('#up').classList.contains('hidden')}},sid);
  ok(out.cat===''&&!out.up,'… moving one out, back to Notebooks, still works');
  await B.evaluate(id=>{const x=data.find(y=>y.title==='Study notes');x.cat=id;persist()},sid);
  ok(await B.evaluate(id=>{LIB.cat=id;const x={};catNew(x);const r=[x.cat||'',LIB.cat];LIB.cat=id;return r[0]===''&&r[1]===''},sid),'a notebook made elsewhere (a template from the Store) while “Study” is open goes in Notebooks');

  // ---- the shared notebook doesn't open without Pro
  await B.evaluate(()=>{LIB.cat='';renderShelf()});await B.waitForTimeout(200);
  const card=B.locator('#grid .cw',{hasText:'Our trip'}).first();
  ok(/Shared · \d+ pages\s*Pro/.test(await card.innerText()),'“Our trip” on her shelf: “Shared · 2 pages” with the Pro badge');
  await card.locator('.book').click();await B.waitForSelector('#tmpro',{timeout:10000});
  const lw=await B.evaluate(()=>({t:$('#tmpro').innerText,bv:!$('#bv').classList.contains('hidden'),x:!!$('#tmpro [aria-label="Close"],#tmpro .x')}));
  ok(/You need Pro to use this notebook/.test(lw.t)&&/“Our trip” is a shared notebook from/.test(lw.t)&&/Everyone in a shared notebook needs Foliet Pro/.test(lw.t)&&!lw.bv&&!lw.x,'a tap on it: “You need Pro to use this notebook” – the notebook doesn’t open, no ✕');
  await B.keyboard.press('Escape');await B.mouse.click(4,4);await B.waitForTimeout(300);
  ok(await B.evaluate(()=>!!$('#tmpro')&&$('#bv').classList.contains('hidden')),'… Escape and a tap beside it don’t close it');
  await B.click('#tmp-go');await B.waitForTimeout(300);
  const pw=await B.evaluate(()=>({up:!$('#up').classList.contains('hidden'),z:+getComputedStyle($('#up')).zIndex>+getComputedStyle($('#tmpro')).zIndex,m:$('#upm').textContent,tiles:[...document.querySelectorAll('#upbuy .upb')].map(x=>x.textContent)}));
  ok(pw.up&&pw.z&&/Shared notebooks are part of Pro/.test(pw.m)&&pw.tiles.length===2&&/€4\.99 a month/.test(pw.tiles[0])&&/€29\.99 a year/.test(pw.tiles[1])&&/Save 50% · €2\.50 a month/.test(pw.tiles[1]),'“See plans and prices” opens the plans above it: €4.99 a month, €29.99 a year (save 50% · €2.50 a month)');
  await B.click('#upno');await B.waitForTimeout(200);
  ok(await B.evaluate(()=>!!$('#tmpro')),'… closing the plans goes back to the same window – it stays');
  await B.click('#tmp-back');await B.waitForTimeout(200);
  ok(await B.evaluate(()=>!$('#tmpro')&&$('#bv').classList.contains('hidden')&&!$('#shelf').classList.contains('hidden')),'“Back to my notebooks”: back on the shelf, the notebook still closed');
  await B.evaluate(c=>{const x=data.find(y=>y.share&&y.share.code===c);bookMenu(x,document.querySelector('#grid .cw .book'))},tcode);await B.click('.pop >> text=Open');await B.waitForTimeout(400);
  ok(await B.evaluate(()=>!!$('#tmpro')&&$('#bv').classList.contains('hidden')),'⋯ → Open: the same window');
  await B.click('#tmp-back');
  // phone
  for(const w of [390,360]){await B.setViewportSize({width:w,height:780});await B.evaluate(c=>teamLocked(data.find(y=>y.share&&y.share.code===c)),tcode);await B.waitForTimeout(300);
    ok(await B.evaluate(()=>{const r=$('#tmpro .card').getBoundingClientRect(),W=innerWidth;return r.left>=0&&r.right<=W&&[...$('#tmpro .card').children].every(e=>e.getBoundingClientRect().right<=W+1)}),'phone '+w+' px: the window fits');await B.click('#tmp-back')}
  await B.setViewportSize({width:1100,height:850});

  // ---- the Pro window: the plans and prices in the app
  await B.click('#plan');await B.waitForTimeout(300);
  ok(await upOpen(B)&&await B.evaluate(()=>document.querySelectorAll('#upbuy .upb').length===2&&$('#up .upp').classList.contains('hidden')),'the Pro button: the Pro window with the two plans and their prices');
  ok(await B.evaluate(()=>$('#upgo').tagName==='BUTTON'&&!document.querySelector('#up a[href*="pricing"]')),'“Compare plans” is a button – it doesn’t open the landing page');
  await B.click('#upgo');await B.waitForTimeout(300);
  const cmp=await B.evaluate(()=>({on:!$('#upcmp').classList.contains('hidden'),h:$('#upcmp thead').innerText.replace(/\s+/g,' '),rows:[...document.querySelectorAll('#upcmp tbody tr')].map(r=>r.innerText.replace(/\s+/g,' ')),btn:$('#upgo').textContent,ex:$('#upgo').getAttribute('aria-expanded')}));
  ok(cmp.on&&/Free €0/.test(cmp.h)&&/Pro €4\.99 a month, or €29\.99 a year/.test(cmp.h)&&cmp.rows.some(r=>/Notebooks 2 Unlimited/.test(r))&&cmp.rows.some(r=>/Shared notebooks.*– ✓/.test(r))&&cmp.rows.some(r=>/Deleted notebooks kept 2 days 30 days/.test(r))&&cmp.btn==='Hide the comparison'&&cmp.ex==='true','“Compare plans”: Free and Pro side by side in the window, with the prices ('+cmp.rows.length+' rows)');
  await B.click('#upgo');ok(await B.evaluate(()=>$('#upcmp').classList.contains('hidden')&&$('#upgo').textContent==='Compare plans'),'… and hides it again');
  await B.click('#upgo');await upClose(B);await B.evaluate(()=>upsell(''));
  ok(await B.evaluate(()=>$('#upcmp').classList.contains('hidden')),'the next time the window opens, the comparison starts closed');
  await B.locator('#upbuy .upb').nth(1).click();await B.waitForTimeout(300);
  ok(await B.evaluate(()=>/Pro goes on sale very soon – at these prices/.test($('#upbuy .off-msg').textContent)),'a plan, while payments aren’t on: “Pro goes on sale very soon – at these prices…”');
  await upClose(B);
  for(const w of [390,360]){await B.setViewportSize({width:w,height:780});await B.evaluate(()=>upsell(''));await B.click('#upgo');await B.waitForTimeout(300);
    ok(await B.evaluate(()=>{const W=innerWidth;return document.documentElement.scrollWidth<=W&&[...document.querySelectorAll('#up .card *')].every(e=>{const r=e.getBoundingClientRect();return !r.width||(r.left>=-1&&r.right<=W+1)})}),'phone '+w+' px: the plans and the comparison fit');await upClose(B)}
  await B.setViewportSize({width:1100,height:850});

  // ---- Pro again: it opens; Pro ends while it is open: it closes and the window comes
  await givePro(B);await B.evaluate(()=>{LIB.cat='';renderShelf()});await B.waitForTimeout(300);
  ok(!/Pro/.test(await B.locator('#grid .cw',{hasText:'Our trip'}).first().locator('small').innerText()),'Pro again: the badge is gone');
  await B.locator('#grid .cw',{hasText:'Our trip'}).first().locator('.book').click();await B.waitForTimeout(900);
  ok(await B.evaluate(()=>!$('#bv').classList.contains('hidden')&&cur&&cur.title==='Our trip'&&!$('#tmpro')),'… and “Our trip” opens');
  ok(await B.evaluate(id=>{LIB.cat=id;renderShelf();const a=document.querySelector('#grid .cell.add .soon');LIB.cat='';return !a},sid),'… and “New notebook” in “Study” has no badge');
  await takePro(B);
  ok(await B.evaluate(()=>!!$('#tmpro')&&$('#bv').classList.contains('hidden')&&!cur),'Pro ends while “Our trip” is open: it closes and the window comes');
  await B.click('#tmp-back');

  for(const p of [A,B])p.errs.forEach(e=>console.log('  ERR',e));
  console.log(fails?fails+' FAILED':'ALL PASSED');await b.close();process.exit(fails?1:0);
})().catch(e=>{console.error(e);process.exit(1)});
