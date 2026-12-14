// Update 32: a locked notebook can hide itself on the shelf – “Hide the cover” (a blurred cover with a big padlock in the
// middle) and “Hide the name and page count” (“Locked notebook”, no pages, no tags, not found by search) – chosen when you
// set the PIN, changed later in Notebook lock, kept when you change the PIN, saved with the notebook.
// How to run (from this folder, with Java installed):
//   npm i --no-save playwright firebase-tools
//   npx firebase emulators:exec --only auth,firestore --project sketchbook-b1de1 "node update32-test.js"
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const SITE=path.join(__dirname,'..'),SHOTS=process.env.SHOTS||'';
const mime={'.html':'text/html','.js':'text/javascript','.png':'image/png','.svg':'image/svg+xml','.webmanifest':'application/manifest+json','.woff2':'font/woff2','.json':'application/json'};
let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
const shot=async(p,n)=>{if(SHOTS){fs.mkdirSync(SHOTS,{recursive:true});await p.screenshot({path:path.join(SHOTS,n+'.png')})}};
(async()=>{
  const land=fs.readFileSync(path.join(SITE,'index.html'),'utf8');
  ok(/hide its cover and name on your shelf/.test(land),'landing: “Private notebooks” says you can hide its cover and name');
  ok(+(fs.readFileSync(path.join(SITE,'app','sw.js'),'utf8').match(/sb-v(\d+)/)||[])[1]>=71,'sw.js: new cache version');
  require('http').createServer((q,res)=>{let f=decodeURIComponent(new URL(q.url,'http://x').pathname);f=path.join(SITE,f);if(f.endsWith(path.sep))f=path.join(f,'index.html');
    if(f.startsWith(SITE)&&fs.existsSync(f)&&fs.statSync(f).isFile()){res.writeHead(200,{'Content-Type':mime[path.extname(f)]||'application/octet-stream'});res.end(fs.readFileSync(f))}else{res.writeHead(404);res.end('nf')}}).listen(5232,'127.0.0.1');
  const b=await chromium.launch();
  const URL0='http://127.0.0.1:5232/app/?emu=127.0.0.1';
  const ctx=await b.newContext({viewport:{width:1100,height:820}});await ctx.addInitScript(()=>{try{localStorage.setItem('sb-tour','99')}catch(e){}});await ctx.route(u=>u.hostname!=='127.0.0.1',r=>r.abort());
  const A=await ctx.newPage();A.errs=[];A.on('pageerror',e=>A.errs.push(e.message));await A.goto(URL0);
  await A.waitForSelector('#a-em',{timeout:15000});await A.click('.btn2');await A.fill('#a-em','lock32@example.com');await A.fill('#a-pw','secret123');await A.click('#acc-body button[type=submit]');
  await A.waitForFunction(()=>ACC.libUid&&!ACC.gate&&data.length,null,{timeout:20000});
  await A.waitForSelector('#srv',{timeout:8000});await A.click('#srv .srv-opt[data-v="youtube"]');await A.click('#srv .btn');await A.waitForSelector('#srv',{state:'detached'});
  await A.waitForSelector('#setup',{timeout:8000});await A.click('#setup .su-yn [data-v="0"]');await A.click('#su-go');await A.waitForSelector('#setup',{state:'detached'});await A.waitForTimeout(600);
  // the notebook: “My Diary”, with a tag
  await A.evaluate(()=>{const w=data[0];w.title='My Diary';w.tags=['secret'];persist();renderShelf()});
  const cellOf=()=>A.evaluate(()=>{const c=document.querySelector('.cw .cell:not(.add)'),f=c.querySelector('.front'),r=f.getBoundingClientRect(),k=f.querySelector('.lkbig'),kr=k&&k.getBoundingClientRect(),bg=f.querySelector('.lkbg');
    return {text:c.textContent,cap:c.querySelector('.cap').firstChild.textContent,sm:c.querySelector('.cap small').textContent,tags:!!c.querySelector('.cap .tg'),big:!!k,small:!!f.querySelector('.lkb'),lbl:(f.querySelector('.lbl')||{}).textContent||'',
      blur:bg?getComputedStyle(bg).filter:'',center:kr?[Math.abs(kr.left+kr.width/2-(r.left+r.width/2)),Math.abs(kr.top+kr.height/2-(r.top+r.height/2)),kr.width/r.width]:null,aria:c.parentNode.querySelector('.del').getAttribute('aria-label')}});
  // ---- 1. set the lock: the two options
  await A.click('.cw .cell:not(.add)');await A.waitForFunction(()=>!$('#bv').classList.contains('hidden'));await A.waitForTimeout(600);
  await A.click('#block');await A.waitForSelector('#lockd:not(.hidden) #lk-hc');
  const d0=await A.evaluate(()=>({t:$('#lockc .lk-opts').textContent,hc:$('#lk-hc').checked,hn:$('#lk-hn').checked,order:[...document.querySelectorAll('#lockc > *')].map(x=>x.className)}));
  ok(/On your shelf/.test(d0.t)&&/Hide the coverA blurred cover with a big padlock/.test(d0.t)&&/Hide the name and page countIt shows as “Locked notebook”/.test(d0.t)&&!d0.hc&&!d0.hn,'Lock this notebook: “On your shelf” – Hide the cover / Hide the name and page count, both off at first');
  ok(d0.order.indexOf('lk-opts')>d0.order.indexOf('lk-box')&&d0.order.indexOf('lk-opts')<d0.order.indexOf('acts2'),'… under the PIN boxes, above the buttons');
  const pins=await A.$$('#lockc .lk-in');await pins[0].fill('1234');await pins[1].fill('1234');await A.click('#lk-hc');
  ok(await A.evaluate(()=>getComputedStyle($('#lk-hc').closest('.lk-opt')).borderColor!==getComputedStyle($('#lk-hn').closest('.lk-opt')).borderColor),'a ticked option is highlighted');
  await shot(A,'lock-dialog');
  await A.click('text=Lock notebook');await A.waitForFunction(()=>cur.lock&&cur.lock.t==='pin',null,{timeout:10000});
  ok(await A.evaluate(()=>cur.lock.hc===1&&!cur.lock.hn),'locked with the cover hidden (b.lock.hc = 1)');
  await A.click('#bclose');await A.waitForTimeout(600);
  // ---- 2. the shelf: blurred cover, big padlock in the middle; name and pages still there
  let c1=await cellOf();
  ok(c1.big&&!c1.small&&/blur\(14px\)/.test(c1.blur)&&c1.center[0]<1.5&&c1.center[1]<1.5&&c1.center[2]>.3,'the shelf: the cover is blurred and a big padlock sits in the middle (no small corner padlock)');
  ok(c1.cap==='My Diary'&&c1.sm==='6 pages'&&c1.tags,'… the name, the page count and the tags still show');
  await shot(A,'shelf-hidden-cover');
  // ---- 3. Notebook lock: hide the name too
  await A.click('.cw .cell:not(.add)');await A.waitForSelector('#lk-open');await A.fill('#lk-open','1234');await A.waitForFunction(()=>!$('#bv').classList.contains('hidden'));await A.waitForTimeout(500);
  ok(await A.evaluate(()=>$('#btitle').value==='My Diary'),'opened with the PIN: its real name inside');
  await A.click('#block');await A.waitForSelector('#lockd:not(.hidden) #lk-hn');
  ok(await A.evaluate(()=>/Notebook lock/.test($('#lockc h2').textContent)&&$('#lk-hc').checked&&!$('#lk-hn').checked),'Notebook lock shows the options as they are');
  await A.click('#lk-hn');await A.waitForTimeout(200);
  ok(await A.evaluate(()=>cur.lock.hn===1&&cur.lock.hc===1&&/name and page count are hidden/.test($('#sv').textContent)),'ticking “Hide the name and page count” saves it at once');
  await shot(A,'lock-settings');
  await A.click('#lockc .btn');await A.click('#bclose');await A.waitForTimeout(600);
  c1=await cellOf();
  ok(c1.cap==='Locked notebook'&&c1.sm==='Locked'&&!c1.tags&&!/My Diary|6 pages|secret/.test(c1.text)&&c1.aria==='Options for Locked notebook'&&c1.lbl==='','the shelf: “Locked notebook · Locked” – no name, no page count, no tags (not even for screen readers)');
  await shot(A,'shelf-hidden-all');
  ok(await A.evaluate(()=>!/secret/.test(($('#tagrow')||{}).textContent||'')),'… and its tag isn’t in the tag filters above the shelf');
  await A.fill('#q','Diary');await A.waitForTimeout(400);
  ok(await A.evaluate(()=>!document.querySelector('.cw .cell:not(.add)')),'search: its name doesn’t find it');
  await A.fill('#q','');await A.waitForTimeout(300);
  await A.click('.cw .del');await A.waitForSelector('.pop');
  ok(await A.evaluate(()=>$('.pop .pop-h').textContent==='Locked notebook'),'the ⋯ menu says “Locked notebook”');
  await A.keyboard.press('Escape');
  ok(await A.evaluate(()=>[...bookSelect(data).options].map(o=>o.textContent).join('|')==='🔒 Locked notebook'),'the “Add to” lists (templates, PDF import) say “🔒 Locked notebook”, without the page count');
  await A.click('.cw .cell:not(.add)');await A.waitForSelector('#lk-open');
  ok(await A.evaluate(()=>$('#lockc h2').textContent==='This notebook is locked'),'the PIN window: “This notebook is locked” (no name)');
  await A.click('#lockc .acts2 .ib');await A.waitForTimeout(200);
  // ---- 4. after a reload it stays hidden
  await A.reload();await A.waitForFunction(()=>ACC.libUid&&!ACC.gate&&data.length,null,{timeout:20000});await A.waitForTimeout(1200);
  c1=await cellOf();
  ok(c1.big&&c1.cap==='Locked notebook'&&!/My Diary/.test(c1.text),'after a reload: still hidden (saved with the notebook)');
  // ---- 5. a new PIN keeps the options
  await A.click('.cw .cell:not(.add)');await A.waitForSelector('#lk-open');await A.fill('#lk-open','1234');await A.waitForFunction(()=>!$('#bv').classList.contains('hidden'));await A.waitForTimeout(400);
  await A.click('#block');await A.waitForSelector('#lockd:not(.hidden) #lk-hn');await A.click('#lockc .acts2 >> text=Change PIN');
  await A.waitForSelector('#lockd:not(.hidden) #lockc .lk-box');
  ok(await A.evaluate(()=>/Lock this notebook/.test($('#lockc h2').textContent)&&$('#lk-hc').checked&&$('#lk-hn').checked),'Change PIN: both options stay ticked');
  const p2=await A.$$('#lockc .lk-in');await p2[0].fill('5678');await p2[1].fill('5678');await A.click('text=Lock notebook');await A.waitForTimeout(600);
  ok(await A.evaluate(()=>cur.lock.hc===1&&cur.lock.hn===1),'… and the new lock keeps them');
  await A.click('#bclose');await A.waitForTimeout(400);
  await A.click('.cw .cell:not(.add)');await A.waitForSelector('#lk-open');await A.fill('#lk-open','5678');await A.waitForFunction(()=>!$('#bv').classList.contains('hidden'));
  ok(true,'the new PIN opens it');
  // ---- 6. list view
  await A.click('#bclose');await A.waitForTimeout(400);await A.click('#vw button[data-v="list"]');await A.waitForTimeout(300);
  c1=await cellOf();
  ok(c1.big&&c1.center[0]<1.5&&c1.cap==='Locked notebook'&&!/ago/.test(c1.sm),'list view: the padlock fits the small cover, still “Locked notebook” (no date)');
  await shot(A,'shelf-list');
  await A.click('#vw button[data-v="grid"]');await A.waitForTimeout(300);
  // ---- 7. untick both: the usual locked look
  await A.click('.cw .cell:not(.add)');await A.waitForSelector('#lk-open');await A.fill('#lk-open','5678');await A.waitForFunction(()=>!$('#bv').classList.contains('hidden'));await A.waitForTimeout(300);
  await A.click('#block');await A.waitForSelector('#lockd:not(.hidden) #lk-hn');await A.click('#lk-hc');await A.click('#lk-hn');await A.click('#lockc .btn');await A.click('#bclose');await A.waitForTimeout(500);
  c1=await cellOf();
  ok(!c1.big&&c1.small&&c1.cap==='My Diary'&&c1.sm==='6 pages'&&c1.lbl==='My Diary','both off: the small padlock, the name and the page count, as before');
  // ---- 8. phones: the lock window fits, the padlock is in the middle
  for(const w of [390,360]){await A.setViewportSize({width:w,height:700});
    await A.click('.cw .cell:not(.add)');await A.waitForSelector('#lk-open');await A.fill('#lk-open','5678');await A.waitForFunction(()=>!$('#bv').classList.contains('hidden'));await A.waitForTimeout(300);
    await A.click('#block');await A.waitForSelector('#lockd:not(.hidden) #lk-hn');
    if(w===360){await A.click('#lockc .acts2 >> text=Remove lock');await A.waitForTimeout(200);await A.click('#block');await A.waitForSelector('#lockd:not(.hidden) .lk-box')}
    ok(await A.evaluate(()=>{const c=$('#lockc').getBoundingClientRect();return c.left>=0&&c.right<=innerWidth&&c.top>=0&&c.bottom<=innerHeight+1&&document.documentElement.scrollWidth<=innerWidth&&[...document.querySelectorAll('.lk-opt')].every(o=>o.scrollWidth<=o.clientWidth+1&&o.getBoundingClientRect().right<=c.right)}),w+' px: the lock window fits (it scrolls inside if needed)');
    if(w===360){await shot(A,'lock-dialog-phone');const pp=await A.$$('#lockc .lk-in');await pp[0].fill('1234');await pp[1].fill('1234');await A.click('#lk-hc');await A.click('#lk-hn');await A.click('text=Lock notebook')}
    else await A.click('#lockc .btn');
    await A.waitForTimeout(300);await A.click('#bclose');await A.waitForTimeout(500);}
  c1=await cellOf();
  ok(c1.big&&c1.center[0]<1.5&&c1.center[1]<1.5&&c1.cap==='Locked notebook','360 px: the shelf shows the blurred cover, the big padlock in the middle and “Locked notebook”');
  await shot(A,'shelf-phone');
  ok(!A.errs.length,'no errors'+(A.errs.length?' – '+A.errs.join(' | '):''));
  await b.close();
  console.log(fails?fails+' FAILED':'ALL PASSED');process.exit(fails?1:0);
})().catch(e=>{console.error(e);process.exit(1)});
