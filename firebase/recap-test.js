// Update 42 (asked by the owner): “Your year in Foliet” – a recap of the year that's ending, from 15 December to 15 January:
// the notebooks started this year, the time in your notebooks each month, when you create, lines, tools and colours, little
// things, the days you showed up, your Foliet style and a picture to save or share. Made on the device, never sent.
// Update 43: until 5 January; every new notebook and the top notebooks, tap them; bars and colours you can tap; tap to
// reveal your style; “vs last year”; a collage of your pages; last month's recap on the 1st–7th of a month.
// Update 44: the year's recap ends with a gift – a sticker with the year (yr-2026 → + → Stickers → Your years); with Pro,
// each device's months go to the cloud (users/{uid}/rc/…) and the recap adds up the time from all your devices.
// How to run (from this folder, with Java installed):
//   npm i --no-save playwright firebase-tools
//   npx firebase emulators:exec --only auth,firestore --project sketchbook-b1de1 "node recap-test.js"
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const SITE=path.join(__dirname,'..'),SHOTS=process.env.SHOTS||'';
const mime={'.html':'text/html','.js':'text/javascript','.png':'image/png','.svg':'image/svg+xml','.webmanifest':'application/manifest+json','.woff2':'font/woff2','.json':'application/json'};
let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
const shot=async(p,n)=>{if(SHOTS){fs.mkdirSync(SHOTS,{recursive:true});await p.screenshot({path:path.join(SHOTS,n+'.png')})}};
const DEC18=new Date(2026,11,18,20,0);
const DB='http://127.0.0.1:8080/v1/projects/sketchbook-b1de1/databases/(default)/documents';
const admin=(p,body,method='PATCH')=>fetch(DB+'/'+p,{method,headers:{Authorization:'Bearer owner','Content-Type':'application/json'},body:body&&JSON.stringify(body)});
// the server's clock is the real one: the gift can be collected only while the real date is in the season
const NOW=new Date(),SY=NOW.getUTCMonth()===11&&NOW.getUTCDate()>=14?NOW.getUTCFullYear():NOW.getUTCMonth()===0&&NOW.getUTCDate()<=6?NOW.getUTCFullYear()-1:0;
(async()=>{
  require('http').createServer((q,res)=>{let f=decodeURIComponent(new URL(q.url,'http://x').pathname);f=path.join(SITE,f);if(f.endsWith(path.sep))f=path.join(f,'index.html');
    if(f.startsWith(SITE)&&fs.existsSync(f)&&fs.statSync(f).isFile()){res.writeHead(200,{'Content-Type':mime[path.extname(f)]||'application/octet-stream'});res.end(fs.readFileSync(f))}else{res.writeHead(404);res.end('nf')}}).listen(5244,'127.0.0.1');
  const b=await chromium.launch();const URL0='http://127.0.0.1:5244/app/?emu=127.0.0.1';const all=[];
  const start=async(o,em,when=DEC18)=>{const ctx=await b.newContext({acceptDownloads:true,...o});await ctx.addInitScript(()=>{try{localStorage.setItem('sb-tour','99')}catch(e){}});await ctx.route(u=>u.hostname!=='127.0.0.1',r=>r.abort());
    const A=await ctx.newPage();A.errs=[];A.on('pageerror',e=>A.errs.push(e.message));all.push(A);await A.clock.install({time:when});await A.goto(URL0);
    await A.waitForSelector('#a-em',{timeout:15000});await A.click('.btn2');await A.fill('#a-em',em);await A.fill('#a-pw','secret123');await A.click('#acc-body button[type=submit]');
    await A.waitForFunction(()=>ACC.libUid&&!ACC.gate&&data.length,null,{timeout:20000});
    await A.waitForSelector('#srv',{timeout:8000});await A.click('#srv .srv-opt[data-v="youtube"]');await A.click('#srv .btn');await A.waitForSelector('#srv',{state:'detached'});
    await A.waitForSelector('#setup',{timeout:8000});await A.click('#setup .su-yn [data-v="0"]');await A.click('#su-go');await A.waitForSelector('#setup',{state:'detached'});await A.waitForTimeout(600);
    return A};
  const A=await start({viewport:{width:1280,height:800}},'recap42@example.com');

  // ----- the season: 15 December – 15 January -----
  ok(await A.evaluate(()=>[rcYear(new Date(2026,11,14)),rcYear(new Date(2026,11,15)),rcYear(new Date(2026,11,31)),rcYear(new Date(2027,0,5)),rcYear(new Date(2027,0,6)),rcYear(new Date(2026,5,1))].join())==='0,2026,2026,2026,0,0',
    'the year’s recap: 15 December to 5 January (in January it looks back at the year before)');
  ok(await A.evaluate(()=>JSON.stringify([rcMonthNow(new Date(2026,11,3)),rcMonthNow(new Date(2026,11,8)),rcMonthNow(new Date(2027,0,3)),rcMonthNow(new Date(2027,1,7))]))==='[{"y":2026,"m":10},null,null,{"y":2027,"m":0}]',
    'last month’s recap: on the 1st–7th of a month (not December’s – the year’s recap covers it)');
  await A.evaluate(()=>renderShelf());
  const sh=await A.evaluate(()=>({bar:!$('#rcbar').classList.contains('hidden'),t:$('#rcbar').textContent,mi:!$('#mrc').classList.contains('hidden'),ml:$('#mrc').textContent}));
  ok(sh.bar&&/Your 2026 in Foliet is ready/.test(sh.t)&&sh.mi&&/Your 2026 in Foliet/.test(sh.ml),'in the season: a strip above the shelf (“Your 2026 in Foliet is ready”) and ☰ → “Your 2026 in Foliet” '+JSON.stringify(sh));
  ok(!(await A.$('#recap')),'… a brand-new account doesn’t get it on its own');

  // ----- the counters: kept on the device, whether or not usage statistics are on -----
  await A.evaluate(()=>{const b=data.find(x=>x.welcome);showBrowse(b);showEditor(2)});await A.waitForTimeout(800);
  await A.evaluate(()=>{selectTool('pen');color='#c0392b';closeTS()});
  const C=await A.evaluate(()=>{const r=$('#cv').getBoundingClientRect();return [r.left,r.top,r.width,r.height]});
  for(let k=0;k<3;k++){await A.mouse.move(C[0]+C[2]*.3,C[1]+C[3]*(.3+k*.1));await A.mouse.down();await A.mouse.move(C[0]+C[2]*.6,C[1]+C[3]*(.32+k*.1),{steps:6});await A.mouse.up();await A.waitForTimeout(150)}
  await A.evaluate(()=>{STATS.act=Date.now();rcTick();rcTick();rcSave(true)});
  const ct=await A.evaluate(()=>{const Y=rcB(),id=String(cur.id),B=Y.b[id]||{},d=JSON.parse(localStorage.getItem('sb-rc:'+ACC.libUid)||'{}');
    return {pen:Y.f.d_pen,col:Y.c['#c0392b'],t:B.t,pg:Object.keys(B.p||{}).length,m:Y.t,e:Y.e,h:Y.h[20],a:Object.keys(Y.a).length,saved:!!(d.v===2&&d.m&&d.m['2026-12']),stats:STATS.on}});
  ok(ct.pen===3&&ct.col===3&&ct.pg===1,'drawing counts for the recap: 3 lines with the pen, in red, on 1 page '+JSON.stringify(ct));
  ok(ct.t===1&&ct.m===1&&ct.e===1&&ct.h===1&&ct.a>=1&&ct.saved,'… and the time with the notebook open (December, 20:00, in the editor), kept on the device, by month (sb-rc, “2026-12”)');
  ok(ct.stats===false,'… although usage statistics are off (“No, thanks”) – the counters never leave the device');
  const sent=await A.evaluate(async()=>{const F=ACC.F;try{const q=await F.getDocs(F.query(F.collection(ACC.db,'use'),F.where('uid','==',ACC.user.uid)));return q.size}catch(e){return -1}});
  ok(sent===0,'… nothing about it is sent to the cloud');
  await A.evaluate(()=>{$('#back').click()});await A.waitForTimeout(500);await A.evaluate(()=>closeBook());await A.waitForTimeout(500);

  // ----- a year of notebooks (and one from last year, and the welcome notebook – not counted) -----
  await A.evaluate(()=>{
    const cols=['#2f5d8a','#c0392b','#2e7d5b','#7a3f66','#e0a526'],names=['Biology','Sketches','Trip to Rome','Journal','Planner'];
    names.forEach((n,k)=>{const b=mk(n,k,'p');b.id=+new Date(2026,[1,3,5,6,8][k],3+k,10)+Math.random();b.color=cols[k];b.pages=[];b.objs=[];b.ps=[];b.bg=[];b.pv=[];b.lay=[];
      const P=[10,20,8,6,4][k];for(let i=0;i<P;i++){b.pages.push(i<P/2?'data:image/png;base64,iVBORw0KGgo=':null);
        b.objs.push(i===0?[{k:'img',src:'data:image/png;base64,x',x:0,y:0,w:9,h:9},{k:'note',c:'#ffe08a',t:'Exam on Friday',x:0,y:0,w:9,h:9},{k:'note',c:'transparent',t:'three little words',x:0,y:0,w:9,h:9}]:[]);
        b.ps.push(n==='Planner'?{p:'tpl',t:'weekly',k:i+1,c:'#fbfbf6'}:null);b.bg.push(n==='Biology'&&i>=6?'data:image/png;base64,x':null)}
      if(n==='Journal')b.lock={t:'pin',s:'x',i:1,h:'x',hn:1};data.push(b)});
    const old=mk('Old notes',2,'p');old.id=+new Date(2025,5,1)+.5;data.push(old);persist();renderShelf();
  });
  let R=await A.evaluate(async()=>{const r=await rcData(2026);return {books:r.books.map(b=>b.title),pages:r.pages,drawn:r.drawn,pdf:r.pdf,tpl:r.tpl,pics:r.pics,notes:r.notes,texts:r.texts,words:r.words,empty:r.empty}});
  ok(R.books.join()==='Biology,Sketches,Trip to Rome,Journal,Planner','the notebooks started in 2026, in order – not last year’s, not the welcome notebook '+JSON.stringify(R.books));
  ok(R.pages===48&&R.drawn===24&&R.pdf===4&&R.tpl===4,'… their pages: 48, 24 drawn or written on, 4 from a PDF, 4 from a template '+JSON.stringify(R));
  ok(R.pics===5&&R.notes===5&&R.words===30,'… what’s in them: 5 photos & stickers, 5 sticky notes, 30 words '+JSON.stringify(R));

  // ----- a year of counters, and the drawing history before they began -----
  await A.evaluate(async()=>{
    const ids=data.filter(b=>!b.welcome).map(b=>String(b.id)),N=rcMo(2026,10,true),D=rcB(); // November, and December (3 red pen lines already)
    N.t=600;D.t+=400;N.h[23]=500;N.h[22]=100;N.h[9]=100;N.w=[300,10,10,10,10,10,600];
    const d0=Math.round(Date.UTC(2026,10,1)/864e5);for(let i=0;i<40;i++){const B=i<30?N:D;B.a[d0+i]=1;B.d[d0+i]=(B.d[d0+i]||0)+20}N.d[d0+14]=200;
    N.b[ids[1]]={t:700,s:900,p:{0:1,1:1}};N.b[ids[0]]={t:200,s:100,p:{}};N.b[ids[2]]={t:90,s:40,p:{1:1}};
    N.f={d_pen:600,d_pencil:300,d_hl:100,photo:2,timelapse:3,pdf:2,undo:40,page_style:4};N.c={'#1d1d1b':500,'#23407a':300,'#c0392b':200};
    RC.d.s=+new Date(2026,10,1); // the counters began on 1 November
    // the timelapse of a page in “Biology”: 20 changes in October, 2 minutes apart → about 38 min of drawing before the counters
    const bio=data.find(b=>b.title==='Biology'),e={id:'rctest',h:'',i:0,n:20,c:20,z:0,u:+new Date(2026,9,20,12),w:900,ht:1200};
    (await tlIdx(bio.id)).push(e);for(let k=0;k<20;k++)await idbSet('tlf:rctest:'+String(k).padStart(5,'0'),{x:0,y:0,w:1,h:1,c:1,t:+new Date(2026,9,20,10)+k*12e4,b:null});
    rcSave(true)});
  R=await A.evaluate(async()=>{const r=await rcData(2026);return {m:r.series.map(Math.round),min:Math.round(r.min),part:r.part,back:r.back,mo:r.peak,lines:r.lines,about:r.about,tools:r.tools.map(t=>t[0]),cols:r.cols.map(c=>c[0]),
    fav:r.fav&&r.fav.b.title,top:r.top.map(t=>t.b.title),col:r.col.pages.map(q=>q.b.title),coln:r.col.n,vs:r.vs,rh:r.rh,wd:r.wd,day:r.day&&rcDate(+r.day),days:r.days,type:r.type,style:rcStyle(r)}});
  ok(R.part&&R.back&&R.m[9]===39&&R.m[10]===600,'before the counters began (1 Nov), the time comes from the drawing history: October ≈ 39 min, November 600 min '+JSON.stringify(R.m));
  ok(R.mo===10&&R.fav==='Sketches'&&R.top.slice(0,3).join()==='Sketches,Biology,Trip to Rome','… the busiest month (November) and your top notebooks, by time: Sketches, Biology, Trip to Rome '+JSON.stringify(R.top));
  ok(R.col.length>=8&&!R.col.includes('Journal')&&R.col.slice(0,3).join()==='Sketches,Biology,Trip to Rome','… the collage: pages from each notebook in turn, the locked one left out '+JSON.stringify(R.col.slice(0,6))+' of '+R.coln);
  ok(R.vs.name==='2025'&&R.vs.books===1&&R.vs.min===null,'… “vs 2025”: last year’s notebooks; no time to compare (the counters didn’t run then) '+JSON.stringify(R.vs));
  ok(R.lines===1023&&R.about&&R.tools.join()==='pen,pencil,hl'&&R.cols.join()==='#1d1d1b,#23407a,#c0392b','… lines: 1,003 counted + 20 from the history (≈), the tools and the colours of the year '+JSON.stringify([R.lines,R.tools,R.cols]));
  ok(R.rh==='owl'&&R.wd===6&&R.day==='15 November'&&R.days>=40,'… when you create: a night owl, Saturdays, the biggest day 15 November, 40+ days in Foliet '+JSON.stringify([R.rh,R.wd,R.day,R.days]));
  ok(/^The Night-Owl /.test(R.style),'… your Foliet style: “'+R.style+'”');

  // ----- the recap itself -----
  await A.evaluate(()=>{$('#menub').click()});await A.waitForTimeout(200);await A.click('#mrc');await A.waitForSelector('#recap');
  await A.waitForFunction(()=>document.querySelectorAll('#recap .rc-sl').length>3,null,{timeout:15000});
  const r0=await A.evaluate(()=>({n:document.querySelectorAll('#recap .rc-sl').length,p:document.querySelectorAll('#recap .rc-prog i').length,modal:$('#recap').getAttribute('aria-modal'),t:$('#recap .rc-sl.on').textContent,
    seen:localStorage.getItem('sb-rcseen:'+ACC.libUid)}));
  ok(r0.n>=9&&r0.p===r0.n&&r0.modal==='true'&&/2026/.test(r0.t)&&/Your year in Foliet/.test(r0.t)&&r0.seen==='2026','☰ → Your 2026 in Foliet: the story opens on “2026 – Your year in Foliet”, with a bar for each of its '+r0.n+' slides');
  await shot(A,'recap-0');
  const seen=[];
  for(let i=0;i<r0.n;i++){const s=await A.evaluate(()=>{const s=$('#recap .rc-sl.on'),c=$('#recap .rc-card').getBoundingClientRect(),r=s.getBoundingClientRect();
      return {l:s.getAttribute('aria-label'),t:s.textContent,fit:s.scrollWidth<=s.clientWidth+1&&r.left>=c.left-1&&r.right<=c.right+1,on:[...document.querySelectorAll('#recap .rc-sl')].filter(x=>x.classList.contains('on')).length}});
    seen.push(s);await A.waitForTimeout(250);await shot(A,'recap-'+(i+1));await A.keyboard.press('ArrowRight')}
  const txt=seen.map(s=>s.t).join(' | ');
  ok(seen.every(s=>s.on===1&&s.fit)&&!/NaN|undefined|Infinity|null/.test(txt),'→ through every slide: one at a time, nothing outside the card, no “NaN/undefined”');
  ok(/This year you started\s*5\s*new notebooks/i.test(txt)&&/▲ 400% vs 2025/.test(txt)&&/Biology\s*Started on 3 February · 10 pages/.test(txt),'… “This year you started 5 new notebooks” (▲ 400% vs 2025), the first one shown: “Biology”, 3 February, 10 pages');
  ok(/48\s*pages/.test(txt)&&/24 drawn or written on/.test(txt)&&/4 from PDFs/.test(txt)&&/4 from templates/.test(txt),'… 48 pages, with what they are');
  ok(/Time in your notebooks/i.test(txt)&&/busiest month: November/.test(txt)&&/drawing history/.test(txt)&&/On this device/.test(txt),'… the time in your notebooks by month (busiest: November), counted on this device, the earlier months from the drawing history');
  ok(/Pro\s*Add up the time from all your devices/.test(txt),'… Free: a Pro button – add up the time from all your devices');
  ok(/One more thing/.test(txt)&&/A gift for your 2026/.test(txt)&&/Tap the sticker to peel it off/.test(txt),'… and at the very end, one more thing: a gift for your 2026 – a sticker to peel off');
  const tt=seen.find(z=>/Your top notebooks/i.test(z.t));ok(tt&&/Nº 1 · 11 hours\s*Sketches/.test(tt.t)&&/2\s*Biology/.test(tt.t),'… your top notebooks: Nº 1 Sketches (11 hours), then Biology… '+(tt?tt.t.slice(0,160):''));
  ok(/night owl/.test(txt)&&/favourite day: Saturdays/.test(txt)&&/biggest day: 15 November/.test(txt),'… when you create: a night owl, Saturdays, the biggest day');
  ok(/~1,023\s*lines drawn/.test(txt)&&/go-to tool: Pen/.test(txt)&&/colours of the year/i.test(txt),'… ~1,023 lines, your go-to tool, your colours');
  ok(/Little things that add up/.test(txt)&&/30\s*words written/.test(txt)&&/timelapse videos/.test(txt)&&/page styles changed/.test(txt),'… the little things (photos, notes, words, PDFs, timelapses, page styles…)');
  ok(/You showed up/i.test(txt)&&/days in Foliet/.test(txt),'… the days you showed up');
  ok(/Your year in pages/i.test(txt)&&/pages you drew or wrote on/.test(txt)&&/Locked notebooks stay out/.test(txt),'… your year in pages: the collage');
  ok(/Your Foliet style/i.test(txt)&&/Tap to reveal your Foliet style/.test(txt)&&/nothing here is sent anywhere/.test(txt),'… your Foliet style – to reveal, made on your device');
  ok(!/Journal/.test(txt),'… a locked notebook with its name hidden is never named');
  // the picture
  await A.waitForFunction(()=>{const im=$('#recap .rc-sc img');return im&&im.naturalWidth>0},null,{timeout:20000});
  await A.keyboard.press('ArrowLeft');await A.waitForTimeout(400); // from the gift back to your style
  ok(await A.evaluate(()=>{const im=$('#recap .rc-sc img');return im.naturalWidth===1080&&im.naturalHeight===1350}),'the collage: a picture of your pages, 1080 × 1350 (a post)');
  const rv0=await A.evaluate(()=>({after:getComputedStyle($('#recap .rc-s9 .rc-after')).display,on:$('#recap .rc-s9 .rc-reveal').classList.contains('on')}));
  await A.click('#recap .rc-s9 .rc-reveal');await A.waitForTimeout(500);
  const rv1=await A.evaluate(()=>({after:getComputedStyle($('#recap .rc-s9 .rc-after')).display,lab:$('#recap .rc-s9 .rc-reveal').getAttribute('aria-label'),still:$('#recap .rc-s9').classList.contains('on')}));
  ok(rv0.after==='none'&&!rv0.on&&rv1.after==='flex'&&/^The Night-Owl /.test(rv1.lab)&&rv1.still,'the last slide: “Tap to reveal your Foliet style” – then '+rv1.lab+', and the picture');
  await A.waitForFunction(()=>{const im=$('#recap .rc-s9 .rc-pic img');return im&&im.naturalWidth>0},null,{timeout:15000});
  const pic=await A.evaluate(()=>{const im=$('#recap .rc-s9 .rc-pic img');return [im.naturalWidth,im.naturalHeight]});
  ok(pic[0]===1080&&pic[1]===1920,'… a picture of your year, 1080 × 1920 (a story) '+pic);
  await shot(A,'recap-last');
  const [dl]=await Promise.all([A.waitForEvent('download',{timeout:10000}),A.click('#recap .rc-s9 .rc-acts .rc-btn')]);
  ok(dl.suggestedFilename()==='foliet-2026-in-foliet.png','… “Save the picture” saves foliet-2026-in-foliet.png');
  // back and forth: arrows, clicks on the sides, Escape
  await A.keyboard.press('ArrowLeft');let at=await A.evaluate(()=>[...document.querySelectorAll('#recap .rc-sl')].findIndex(s=>s.classList.contains('on')));
  ok(at===r0.n-3,'← goes back');
  const cb=await A.evaluate(()=>{const r=$('#recap .rc-card').getBoundingClientRect();return [r.left,r.top,r.width,r.height]});
  await A.mouse.click(cb[0]+cb[2]*.1,cb[1]+cb[3]*.5);await A.waitForTimeout(150);
  at=await A.evaluate(()=>[...document.querySelectorAll('#recap .rc-sl')].findIndex(s=>s.classList.contains('on')));ok(at===r0.n-4,'… a click on the left side goes back');
  await A.mouse.click(cb[0]+cb[2]*.8,cb[1]+cb[3]*.5);await A.waitForTimeout(150);
  at=await A.evaluate(()=>[...document.querySelectorAll('#recap .rc-sl')].findIndex(s=>s.classList.contains('on')));ok(at===r0.n-3,'… on the right side, forward');
  await A.keyboard.press('Escape');await A.waitForTimeout(200);ok(!(await A.$('#recap')),'Escape closes it');
  // ----- the gift: a sticker with the year, peeled off the last slide -----
  const toEnd=P=>P.evaluate(()=>{const n=document.querySelectorAll('#recap .rc-sl').length;for(let k=0;k<n;k++)document.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true}))});
  await A.evaluate(()=>openRecap(2026));await A.waitForFunction(()=>document.querySelectorAll('#recap .rc-sl').length>3,null,{timeout:15000});await toEnd(A);await A.waitForTimeout(700);
  const g0=await A.evaluate(()=>({on:$('#recap .rc-sl.on').classList.contains('rc-sg'),t:$('#recap .rc-sg').textContent,btn:$('#recap .rc-sg .rc-btn').textContent,img:$('#recap .rc-gift img').src.startsWith('data:image/svg+xml'),
    own:ACC.owned.has('yr-2026'),pk:STPK.filter(ownsItem).some(p=>p.id==='stk-years')}));
  ok(g0.on&&/One more thing/.test(g0.t)&&/A gift for your 2026/.test(g0.t)&&g0.btn==='Collect my sticker'&&g0.img&&!g0.own&&!g0.pk,'the last slide: “A gift for your 2026” – the year’s sticker on a sheet, not yours yet '+JSON.stringify(g0));
  await shot(A,'recap-gift');
  await A.click('#recap .rc-gift');
  await A.waitForFunction(()=>{const g=$('#recap .rc-gift');return g&&!g.disabled&&!g.classList.contains('lift')},null,{timeout:20000});await A.waitForTimeout(700);
  const g1=await A.evaluate(async()=>({got:$('#recap .rc-gift').classList.contains('got'),msg:$('#recap .rc-sg .rc-p').textContent,btn:$('#recap .rc-sg .rc-btn').textContent,on:$('#recap .rc-sl.on').classList.contains('rc-sg'),
    own:ACC.owned.has('yr-2026'),srv:await(async()=>{const z=await ACC.F.getDoc(ACC.F.doc(ACC.db,'owned',ACC.user.uid));return z.exists()?z.data():null})()}));
  if(SY===2026){
    ok(g1.got&&g1.on&&/It’s yours/.test(g1.msg)&&/Stickers → Your years/.test(g1.msg)&&g1.btn==='Done'&&g1.own&&g1.srv&&g1.srv.t.includes('yr-2026')&&g1.srv.last==='recap','tap the sticker: it peels off – “It’s yours”, kept on the account (owned: yr-2026, from the recap) '+JSON.stringify(g1.srv));
    await shot(A,'recap-gift-got');
    const pk=await A.evaluate(()=>{const p=STPK.find(x=>x.id==='stk-years');return {own:ownsItem(p),n:p.items.length,first:p.items[0]===yearURL(2026),name:itemName('yr-2026')}});
    ok(pk.own&&pk.n===1&&pk.first&&pk.name==='Sticker · 2026','… the sticker pack “Your years” is yours, with the 2026 sticker '+JSON.stringify(pk));
    await A.click('#recap .rc-sg .rc-btn');await A.waitForTimeout(200);ok(!(await A.$('#recap')),'… Done closes the recap');
    await A.evaluate(()=>openRecap(2026));await A.waitForFunction(()=>document.querySelectorAll('#recap .rc-sl').length>3,null,{timeout:15000});await toEnd(A);await A.waitForTimeout(500);
    ok(await A.evaluate(()=>$('#recap .rc-gift').classList.contains('got')&&/It’s yours/.test($('#recap .rc-sg').textContent)&&$('#recap .rc-sg .rc-btn').textContent==='Done'),'… open the recap again: the sticker is already yours');
    await A.keyboard.press('Escape');
    // in a page: + → Stickers → Your years
    await A.evaluate(()=>{const b=data.find(x=>x.title==='Sketches');showBrowse(b);showEditor(1)});await A.waitForTimeout(800);
    await A.evaluate(()=>pane('stick'));
    const sp=await A.evaluate(()=>{const g=document.querySelector('#spane .eg.st[data-pk="stk-years"]');return g?{n:g.querySelectorAll('button').length,h:g.previousElementSibling.textContent}:null});
    ok(sp&&sp.n===1&&sp.h==='Your years','in a page: + → Stickers → “Your years”, with the sticker '+JSON.stringify(sp));
    const n0=await A.evaluate(()=>(cur.objs[pi]||[]).length);await A.evaluate(()=>document.querySelector('#spane .eg.st[data-pk="stk-years"] button').click());await A.waitForTimeout(700);
    ok(await A.evaluate(n=>(cur.objs[pi]||[]).length===n+1,n0),'… tap it: it goes on the page');
    await A.evaluate(()=>{$('#back').click()});await A.waitForTimeout(500);await A.evaluate(()=>closeBook());await A.waitForTimeout(500);
    await A.evaluate(()=>{showStore(true);SKIND='stk';renderTpl(true)});await A.waitForTimeout(300);
    ok(await A.evaluate(()=>!!document.querySelector('#tpl [data-t="stk-animals"]')&&!document.querySelector('#tpl [data-t="stk-years"]')),'… it isn’t sold: not in the Store');
    await A.evaluate(()=>showStore(false));
  }else ok(/only be collected from 15 December/.test(g1.msg),'(the real date is out of the season, so the server keeps the gift: “'+g1.msg+'”)');
  // the rules: only this season's year, once, alone
  const rr=await A.evaluate(async()=>{const F=ACC.F,r=F.doc(ACC.db,'owned',ACC.user.uid),z=await F.getDoc(r),t=z.exists()?z.data().t:[];const tr=async d=>{try{await F.setDoc(r,d);return 'ok'}catch(e){return e.code}};
    return {y2025:await tr({t:[...t,'yr-2025'],last:'recap'}),y2027:await tr({t:[...t,'yr-2027'],last:'recap'}),twice:await tr({t:[...t,'yr-2026'],last:'recap'}),withPack:await tr({t:[...t,'stk-animals'],last:'recap'}),two:await tr({t:[...t,'yr-2026','stk-animals'],last:'recap'})}});
  ok(SY===2026?Object.values(rr).every(v=>v==='permission-denied'):rr.y2025==='permission-denied','the rules: no other year’s sticker (2025, 2027), not twice, nothing else with it '+JSON.stringify(rr));
  // tap things: a new notebook, a top notebook, a month, a colour – the slide stays
  await A.evaluate(()=>openRecap(2026));await A.waitForFunction(()=>document.querySelectorAll('#recap .rc-sl').length>3,null,{timeout:15000});
  const goTo=cls=>A.evaluate(c=>{const all=[...document.querySelectorAll('#recap .rc-sl')],j=all.findIndex(s=>s.classList.contains(c));for(let k=0;k<j;k++)document.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true}));return j},cls);
  const onIs=c=>A.evaluate(c=>$('#recap .rc-sl.on').classList.contains(c),c);
  await goTo('rc-s1');await A.waitForTimeout(500);await A.click('#recap .rc-s1 .rc-bk:nth-child(2)');await A.waitForTimeout(300);
  ok(await onIs('rc-s1')&&/Sketches/.test(await A.evaluate(()=>$('#recap .rc-s1 .rc-binfo').textContent))&&await A.evaluate(()=>$('#recap .rc-s1 .rc-bk:nth-child(2)').classList.contains('on')),'tap a new notebook: it lifts and its name, start and pages show – the slide stays');
  await A.keyboard.press('ArrowRight');await A.keyboard.press('ArrowRight');await A.waitForTimeout(500);
  await A.click('#recap .rc-s3 .rc-bar:nth-child(10)');await A.waitForTimeout(200);
  ok(await onIs('rc-s3')&&/October · 39 min/.test(await A.evaluate(()=>$('#recap .rc-s3 .rc-tip').textContent)),'tap a month’s bar: “October · 39 min”');
  await A.keyboard.press('ArrowRight');await A.waitForTimeout(500);
  await A.click('#recap .rc-s4 .rc-ri:nth-child(2)');await A.waitForTimeout(400);
  const ft=await A.evaluate(()=>$('#recap .rc-s4 .rc-feat').textContent);ok(await onIs('rc-s4')&&/Nº 2 · 3 h 59 min\s*Biology/.test(ft),'tap your Nº 2 notebook: it comes to the front '+ft.slice(0,80));
  await A.evaluate(()=>{const all=[...document.querySelectorAll('#recap .rc-sl')];const j=all.findIndex(s=>s.classList.contains('rc-s6')),k=all.findIndex(s=>s.classList.contains('on'));for(let q=k;q<j;q++)document.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true}))});await A.waitForTimeout(500);
  await A.click('#recap .rc-s6 .rc-sw button:nth-child(2)');await A.waitForTimeout(200);
  ok(await onIs('rc-s6')&&/#23407A · 30% of your lines/.test(await A.evaluate(()=>$('#recap .rc-s6 .rc-cols').textContent)),'tap a colour: “#23407A · 30% of your lines”');
  await A.keyboard.press('Escape');
  // last month's recap (1–7 December: November)
  await A.clock.setSystemTime(new Date(2026,11,3,12));await A.evaluate(()=>{localStorage.removeItem('sb-rcbar:'+ACC.libUid);renderShelf()});
  const ms=await A.evaluate(()=>({bar:!$('#rcbar').classList.contains('hidden')&&$('#rcbar').textContent,mi:$('#mrc').textContent}));
  ok(/Your November in Foliet is ready/.test(ms.bar)&&/Your November in Foliet/.test(ms.mi),'1–7 December: the strip and the menu offer “Your November in Foliet” '+JSON.stringify(ms));
  await A.click('#rcb-go');await A.waitForFunction(()=>document.querySelectorAll('#recap .rc-sl').length>3,null,{timeout:15000});
  const mt=await A.evaluate(()=>[...document.querySelectorAll('#recap .rc-sl')].map(s=>s.textContent).join(' | '));
  const mb=await A.evaluate(()=>document.querySelectorAll('#recap .rc-s3 .rc-bar').length);
  ok(/November/.test(mt)&&/Your November in Foliet/.test(mt)&&mb===30&&/biggest day: 15 November/.test(mt)&&/Your top notebooks/.test(mt)&&/colours of the month/.test(mt)&&!/NaN|undefined/.test(mt),'… a month’s recap: November – time day by day (30 bars), the biggest day, your top notebooks, the colours of the month');
  await A.keyboard.press('Escape');
  await A.clock.setSystemTime(new Date(2027,0,5,12));await A.evaluate(()=>renderShelf());
  ok(await A.evaluate(()=>/Your 2026 in Foliet/.test($('#mrc').textContent)&&!$('#mrc').classList.contains('hidden')),'5 January: still the year’s recap');
  await A.clock.setSystemTime(new Date(2027,0,6,12));await A.evaluate(()=>renderShelf());
  ok(await A.evaluate(()=>$('#mrc').classList.contains('hidden')&&$('#rcbar').classList.contains('hidden')),'6 January: the strip and the menu item are gone');
  await A.clock.setSystemTime(DEC18);await A.evaluate(()=>renderShelf());
  // the strip: “See it”, then ✕ hides it for this season
  await A.click('#rcb-go');await A.waitForSelector('#recap');await A.click('#recap .rc-x');await A.waitForTimeout(200);
  await A.click('#rcb-x');await A.waitForTimeout(200);
  ok(await A.evaluate(()=>$('#rcbar').classList.contains('hidden')&&localStorage.getItem('sb-rcbar:'+ACC.libUid)==='2026'&&!$('#mrc').classList.contains('hidden')),'the strip: “See it” opens the recap; ✕ hides the strip for this season – the menu still has it');
  // once a season on its own, on the shelf
  await A.evaluate(()=>{localStorage.removeItem('sb-rcseen:'+ACC.libUid);try{Object.defineProperty(ACC.user.metadata,'creationTime',{value:new Date(Date.now()-10*864e5).toUTCString(),configurable:true})}catch(e){}});
  await A.evaluate(()=>rcAuto());await A.waitForSelector('#recap',{timeout:8000});
  ok(true,'an account a few days old with a year in Foliet: the recap opens on its own, on the shelf');
  await A.keyboard.press('Escape');await A.evaluate(()=>rcAuto());await A.waitForTimeout(1200);
  ok(!(await A.$('#recap')),'… only once a season');
  // out of season
  await A.clock.setSystemTime(new Date(2026,10,20,12));await A.evaluate(()=>{localStorage.removeItem('sb-rcseen:'+ACC.libUid);renderShelf();rcAuto()});await A.waitForTimeout(800);
  ok(await A.evaluate(()=>$('#rcbar').classList.contains('hidden')&&$('#mrc').classList.contains('hidden')&&!$('#recap')),'out of season (20 November): no strip, no menu item, nothing opens');
  await A.clock.setSystemTime(DEC18);await A.evaluate(()=>renderShelf());
  // Help, Download my data
  ok(await A.evaluate(()=>GEST.some(g=>g[0]==='Your year in Foliet')),'Help & shortcuts tells where to find it');
  const [dd]=await Promise.all([A.waitForEvent('download',{timeout:15000}),A.evaluate(()=>downloadMyData())]);
  const my=JSON.parse(fs.readFileSync(await dd.path(),'utf8'));
  ok(my.yearInReview&&my.yearInReview.counters&&my.yearInReview.counters.m&&my.yearInReview.counters.m['2026-11'],'Download my data includes the recap’s counters (and says they stay on the device)');
  // reduce motion
  await A.emulateMedia({reducedMotion:'reduce'});await A.evaluate(()=>openRecap(2026));await A.waitForSelector('#recap.still');
  ok(true,'with “reduce motion”: no animations');await A.keyboard.press('Escape');await A.emulateMedia({reducedMotion:'no-preference'});

  // ----- phones -----
  for(const w of [390,360]){
    await A.setViewportSize({width:w,height:w===390?844:740});await A.waitForTimeout(400);
    await A.evaluate(()=>openRecap(2026));await A.waitForFunction(()=>document.querySelectorAll('#recap .rc-sl').length>3,null,{timeout:15000});
    const ph=await A.evaluate(()=>{const c=$('#recap .rc-card').getBoundingClientRect();return {full:Math.abs(c.width-innerWidth)<2&&Math.abs(c.height-innerHeight)<2,nav:getComputedStyle($('#recap .rc-nav')).display}});
    ok(ph.full&&ph.nav==='none','phone '+w+' px: the story fills the screen, no side arrows');
    let fit=true;const n=await A.evaluate(()=>document.querySelectorAll('#recap .rc-sl').length);
    for(let i=0;i<n;i++){fit=fit&&await A.evaluate(()=>{const s=$('#recap .rc-sl.on');return s.scrollWidth<=s.clientWidth+1&&document.documentElement.scrollWidth<=innerWidth});
      if(i===2)await shot(A,'phone'+w+'-time');
      // a swipe to the left = next
      await A.evaluate(()=>{const c=$('#recap .rc-card'),r=c.getBoundingClientRect(),y=r.top+r.height/2,f=(t,x)=>c.dispatchEvent(new PointerEvent(t,{clientX:x,clientY:y,bubbles:true,pointerId:1,pointerType:'touch'}));
        f('pointerdown',r.left+r.width*.8);f('pointerup',r.left+r.width*.2);c.dispatchEvent(new MouseEvent('click',{clientX:r.left+r.width*.2,clientY:y,bubbles:true}))})}
    const last=await A.evaluate(()=>[...document.querySelectorAll('#recap .rc-sl')].findIndex(s=>s.classList.contains('on')));
    ok(fit&&last===n-1,'… swiping left goes through every slide, each one fits the screen');
    await shot(A,'phone'+w+'-last');
    await A.click('#recap .rc-x');
  }
  await A.setViewportSize({width:1280,height:800});

  // ----- Pro: the time from all your devices -----
  const uidA=await A.evaluate(()=>ACC.user.uid);
  const fr=await A.evaluate(async()=>{const F=ACC.F;try{await F.setDoc(F.doc(ACC.db,'users',ACC.user.uid,'rc','2026-12_'+rcDev()),{ym:'2026-12',dev:rcDev(),k:'computer',s:1,m:{t:1},v:2,at:F.serverTimestamp()});return 'ok'}catch(e){return e.code}});
  ok(fr==='permission-denied','Free: the recap’s counters stay on the device – the cloud refuses them');
  const R0=await A.evaluate(async()=>{const r=await rcData(2026);return {min:Math.round(r.min),lines:r.lines,nd:r.nd}});
  await admin('pro/'+uidA,{fields:{by:{stringValue:'admin'},since:{timestampValue:new Date().toISOString()},days:{integerValue:'0'}}});await A.waitForFunction(()=>ACC.pro,null,{timeout:15000});
  await A.evaluate(async()=>{RC.pa=0;await rcPush()});
  const devA=await A.evaluate(()=>rcDev());
  const lst=await (await admin('users/'+uidA+'/rc',null,'GET')).json(),docs=(lst.documents||[]).map(d=>({id:d.name.split('/').pop(),f:d.fields}));
  const d12=docs.find(d=>d.id==='2026-12_'+devA),d11=docs.find(d=>d.id==='2026-11_'+devA);
  ok(/^[a-z0-9]{10}$/.test(devA)&&d12&&d11&&d12.f.k.stringValue==='computer'&&d12.f.ym.stringValue==='2026-12'&&+(d11.f.m.mapValue.fields.t.integerValue??d11.f.m.mapValue.fields.t.doubleValue)>=600&&d12.f.at&&+d12.f.v.integerValue===2,
    'Pro: this computer’s months go to the cloud – users/{uid}/rc/2026-11_'+devA+' and 2026-12_… ('+docs.length+' records)');
  // a phone signs in to the same account and uses Foliet for 2 hours
  const ctxB=await b.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true});await ctxB.addInitScript(()=>{try{localStorage.setItem('sb-tour','99')}catch(e){}});await ctxB.route(u=>u.hostname!=='127.0.0.1',r=>r.abort());
  const B=await ctxB.newPage();B.errs=[];B.on('pageerror',e=>B.errs.push('phone: '+e.message));all.push(B);await B.clock.install({time:DEC18});await B.goto(URL0);
  await B.waitForSelector('#a-em',{timeout:15000});await B.fill('#a-em','recap42@example.com');await B.fill('#a-pw','secret123');await B.click('#acc-body button[type=submit]');
  await B.waitForFunction(()=>ACC.libUid&&!ACC.gate&&ACC.pro,null,{timeout:25000});await B.waitForTimeout(800);
  const pb=await B.evaluate(async()=>{rcUid();const D=rcB(),day=dayNo(Date.now());D.t+=120;D.e+=90;D.h[8]+=120;D.w[5]+=120;D.d[day]=(D.d[day]||0)+120;D.a[day]=1;D.f.d_pen=(D.f.d_pen||0)+50;D.c['#2e7d5b']=50;
    rcSave(true);RC.pa=0;await rcPush();return {k:devKind(),dev:rcDev(),no:RC.no||''}});
  const lst2=await (await admin('users/'+uidA+'/rc',null,'GET')).json();pb.cloud=(lst2.documents||[]).map(d=>d.name.split('/').pop());
  ok(pb.k==='phone'&&pb.dev!==devA&&pb.cloud.includes('2026-12_'+pb.dev),'a phone on the same account (its own device id) keeps its 2 hours in the cloud too '+JSON.stringify(pb));
  await A.evaluate(()=>rcPull(true));
  const R1=await A.evaluate(async()=>{const r=await rcData(2026);return {min:Math.round(r.min),lines:r.lines,nd:r.nd,dv:r.dv,cols:r.cols.map(c=>c[0]),kept:!!(await idbGet('rcx:'+ACC.libUid))}});
  ok(R1.min===R0.min+120&&R1.lines===R0.lines+50&&R1.nd===2&&Math.round(R1.dv.phone)===120&&R1.dv.computer>=600&&R1.cols.includes('#2e7d5b'),'the computer’s recap adds up the phone: +2 hours, +50 lines, its green; 2 devices '+JSON.stringify([R0,R1]));
  ok(R1.kept,'… the other devices’ months are kept on this device too (for offline)');
  await A.evaluate(()=>openRecap(2026));await A.waitForFunction(()=>document.querySelector('#recap .rc-s3'),null,{timeout:15000});
  const ts=await A.evaluate(()=>$('#recap .rc-s3').textContent);
  ok(/From all your devices, added up/.test(ts)&&/📱 Phone · 2 h/.test(ts)&&/💻 Computer · \d+ hours/.test(ts)&&!/Add up the time/.test(ts),'the time slide: “From all your devices, added up” – 📱 Phone · 2 h, 💻 Computer · … '+ts.slice(0,200));
  await A.evaluate(()=>{const all=[...document.querySelectorAll('#recap .rc-sl')],j=all.findIndex(s=>s.classList.contains('rc-s3'));for(let k=0;k<j;k++)document.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true}))});await A.waitForTimeout(600);
  await shot(A,'recap-devices');await A.keyboard.press('Escape');
  const RB=await B.evaluate(async()=>{await rcPull(true);const r=await rcData(2026);return {nd:r.nd,dv:r.dv,min:Math.round(r.min)}});
  ok(RB.nd===2&&RB.dv.computer>=600&&Math.round(RB.dv.phone)===120,'… and the phone’s recap adds up the computer '+JSON.stringify(RB));
  // the rules: only your own, only the counters, with the server's time
  const bad=await A.evaluate(async()=>{const F=ACC.F,u=ACC.user.uid,dev=rcDev(),tr=async(id,d)=>{try{await F.setDoc(F.doc(ACC.db,'users',u,'rc',id),d);return 'ok'}catch(e){return e.code}},ok={ym:'2026-12',dev,k:'computer',s:1,m:{t:1},v:2,at:F.serverTimestamp()};
    return {good:await tr('2026-12_'+dev,{...ok,m:rcLoad().m['2026-12']}),id:await tr('2026-12_AB',ok),extra:await tr('2026-12_'+dev,{...ok,x:1}),mx:await tr('2026-12_'+dev,{...ok,m:{t:1,email:'x'}}),
      time:await tr('2026-12_'+dev,{...ok,at:new Date()}),ym:await tr('2026-11_'+dev,ok),kind:await tr('2026-12_'+dev,{...ok,k:'tv'})}});
  ok(bad.good==='ok'&&['id','extra','mx','time','ym','kind'].every(k=>bad[k]==='permission-denied'),'the rules: the right record is fine; a wrong id, extra fields, the server’s time, another month, another kind of device – refused '+JSON.stringify(bad));
  // older than 24 months: deleted
  await admin('users/'+uidA+'/rc/2024-01_zzzzzzzzzz',{fields:{ym:{stringValue:'2024-01'},dev:{stringValue:'zzzzzzzzzz'},k:{stringValue:'phone'},s:{integerValue:'1'},v:{integerValue:'2'},m:{mapValue:{fields:{t:{integerValue:'5'}}}}}});
  await A.evaluate(()=>rcPull(true));await A.waitForTimeout(800);
  ok((await admin('users/'+uidA+'/rc/2024-01_zzzzzzzzzz',null,'GET')).status===404,'… months older than 2 years are deleted from the cloud');
  const [dd2]=await Promise.all([A.waitForEvent('download',{timeout:15000}),A.evaluate(()=>downloadMyData())]);
  const my2=JSON.parse(fs.readFileSync(await dd2.path(),'utf8')).yearInReview;
  ok(Array.isArray(my2.cloud)&&my2.cloud.some(c=>c.k==='phone'&&c.counters&&c.counters.t>=120)&&my2.cloud.some(c=>c.k==='computer'),'Download my data: the counters in the cloud too, every device');

  // ----- an account with nothing yet -----
  const E=await start({viewport:{width:1280,height:800}},'recap42b@example.com');
  const er=await E.evaluate(async()=>(await rcData(2026)).empty);
  await E.evaluate(()=>openRecap(2026));await E.waitForFunction(()=>document.querySelectorAll('#recap .rc-sl').length>1,null,{timeout:15000});
  const et=await E.evaluate(()=>[...document.querySelectorAll('#recap .rc-sl')].map(s=>s.textContent).join(' | '));
  ok(er&&/Your story is just beginning/.test(et),'an account with nothing yet: “Your story is just beginning”');
  await E.evaluate(()=>{for(let k=0;k<1;k++)document.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true}))});await E.waitForTimeout(400);
  ok(await E.evaluate(()=>$('#recap .rc-sl.on').classList.contains('rc-se')&&$('#recap .rc-se .rc-btn').textContent==='One more thing →'),'… “One more thing →”');
  await E.click('#recap .rc-se .rc-btn');await E.waitForTimeout(500);
  ok(await E.evaluate(()=>$('#recap .rc-sl.on').classList.contains('rc-sg')),'… the gift is for everyone: the 2026 sticker');
  await E.context().setOffline(true);await E.click('#recap .rc-gift');await E.waitForTimeout(800);
  const eo=await E.evaluate(()=>({m:$('#recap .rc-sg .rc-p').textContent,w:localStorage.getItem('sb-rcgift:'+ACC.user.uid),own:ACC.owned.has('yr-2026')}));
  ok(/No connection – your sticker waits for you/.test(eo.m)&&eo.w==='2026'&&!eo.own,'… offline: “your sticker waits for you” '+JSON.stringify(eo));
  await E.keyboard.press('Escape');await E.context().setOffline(false);
  if(SY===2026){await E.waitForFunction(()=>ACC.owned.has('yr-2026'),null,{timeout:20000});
    ok(await E.evaluate(()=>!localStorage.getItem('sb-rcgift:'+ACC.user.uid)),'… back online, it arrives on its own');}
  const xa=await E.evaluate(async u=>{const F=ACC.F;let r,w;try{await F.getDocs(F.collection(ACC.db,'users',u,'rc'));r='ok'}catch(e){r=e.code}
    try{await F.setDoc(F.doc(ACC.db,'users',u,'rc','2026-12_eeeeeeeeee'),{ym:'2026-12',dev:'eeeeeeeeee',k:'phone',s:1,m:{t:900},v:2,at:F.serverTimestamp()});w='ok'}catch(e){w=e.code}return [r,w]},uidA);
  ok(xa[0]==='permission-denied'&&xa[1]==='permission-denied','another account can’t read or write your recap’s counters '+xa);
  await E.evaluate(()=>{localStorage.removeItem('sb-rcseen:'+ACC.libUid);try{Object.defineProperty(ACC.user.metadata,'creationTime',{value:new Date(Date.now()-10*864e5).toUTCString(),configurable:true})}catch(e){}rcAuto()});
  await E.waitForTimeout(1200);ok(!(await E.$('#recap')),'… and it doesn’t open on its own');

  // ----- a live link's viewer counts nothing; removing the app's data removes the counters -----
  const V=await (await b.newContext()).newPage();await V.goto('http://127.0.0.1:5244/app/?view=abcdef1');await V.waitForTimeout(1500);
  ok(await V.evaluate(()=>rcUid()===''),'a live link’s viewer (no account): nothing counted');
  await A.evaluate(async()=>{const u=ACC.libUid;rcSave(true);await wipeLocal(u)});
  ok(await A.evaluate(async()=>!localStorage.getItem('sb-rc:'+ACC.libUid)&&!localStorage.getItem('sb-rcbar:'+ACC.libUid)&&!localStorage.getItem('sb-rcp:'+ACC.libUid)&&!(await idbGet('rcx:'+ACC.libUid))),'removing the app’s data (wipeLocal) removes the counters (and the other devices’ copy)');

  const errs=all.flatMap(p=>p.errs);ok(!errs.length,'no errors in the pages '+JSON.stringify(errs.slice(0,3)));
  console.log(fails?fails+' FAILED':'ALL PASSED');await b.close();process.exit(fails?1:0);
})().catch(e=>{console.error(e);process.exit(1)});
