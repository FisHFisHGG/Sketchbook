// Update 29: on the free plan, Pro comes right before the moment you want it – “… is ready, but first…”:
// Import PDF (the file is read, its pages shown, the import runs until the last pages), new pages (also a tap on the
// blank page after the last one and Duplicate in All pages), a new notebook (also from a template). A promo code in
// the window turns Pro on and what was waiting goes ahead at once. Phone 390/360 px.
// How to run (from this folder, with Java installed):
//   npm i --no-save playwright firebase-tools
//   npx firebase emulators:exec --only auth,firestore --project sketchbook-b1de1 "node update29-test.js"
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const ROOT=path.join(__dirname,'..','app'),PID='sketchbook-b1de1',DB='http://127.0.0.1:8080/v1/projects/'+PID+'/databases/(default)/documents';
const mime={'.html':'text/html','.js':'text/javascript','.png':'image/png','.svg':'image/svg+xml','.webmanifest':'application/manifest+json','.woff2':'font/woff2','.json':'application/json','.mjs':'text/javascript'};
let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
const admin=(p,body,method='PATCH')=>fetch(DB+'/'+p,{method,headers:{Authorization:'Bearer owner','Content-Type':'application/json'},body:body&&JSON.stringify(body)});
const SHOTS=process.env.SHOTS||'';
(async()=>{
  require('http').createServer((q,res)=>{let f=decodeURIComponent(new URL(q.url,'http://x').pathname);if(!f.startsWith('/app/')){res.writeHead(404);return res.end()}
    f=path.join(ROOT,f.slice(4));if(f.endsWith(path.sep)||f===ROOT)f=path.join(f,'index.html');
    if(f.startsWith(ROOT)&&fs.existsSync(f)&&fs.statSync(f).isFile()){res.writeHead(200,{'Content-Type':mime[path.extname(f)]||'application/octet-stream'});res.end(fs.readFileSync(f))}else{res.writeHead(404);res.end('nf')}}).listen(5229,'127.0.0.1');
  const b=await chromium.launch();
  const URL0='http://127.0.0.1:5229/app/?emu=127.0.0.1';
  const user=async(em,opts={})=>{
    const ctx=await b.newContext({viewport:opts.vp||{width:1100,height:820},...(opts.touch?{hasTouch:true,isMobile:true}:{})});
    await ctx.addInitScript(()=>{try{localStorage.setItem('sb-tour','99')}catch(e){}});
    await ctx.route(u=>u.hostname!=='127.0.0.1',r=>r.abort());
    const p=await ctx.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(em+': '+e.message));
    await p.goto(URL0);await p.waitForSelector('#a-em',{timeout:15000});
    await p.click('.btn2');await p.fill('#a-em',em);await p.fill('#a-pw','secret123');await p.click('#acc-body button[type=submit]');
    await p.waitForFunction(()=>ACC.libUid&&!ACC.gate,null,{timeout:20000});
    await p.waitForSelector('#srv',{timeout:8000});await p.click('#srv .srv-opt[data-v="youtube"]');await p.click('#srv .btn');await p.waitForSelector('#srv',{state:'detached'});
    await p.waitForSelector('#setup',{timeout:8000});await p.click('#setup .su-yn [data-v="0"]');await p.click('#su-go');await p.waitForSelector('#setup',{state:'detached'});
    await p.waitForFunction(()=>typeof proReady==='function'&&plan!=='pro');
    p.uid=await p.evaluate(()=>ACC.user.uid);return p;
  };
  const shot=async(p,n)=>{if(SHOTS){await p.waitForTimeout(450);await p.screenshot({path:path.join(SHOTS,n+'.png')})}};
  const wall=p=>p.evaluate(()=>{const r=$('#rdy');if(!r)return null;const q=s=>r.querySelector(s);
    return {h:q('h2').textContent,p:q('.rdy-p').textContent,ok:q('.rdy-ok').textContent,buy:[...r.querySelectorAll('.upb')].map(x=>x.innerText.replace(/\s+/g,' ').trim()),
      note:q('.rdy-note').textContent,code:!!q('#rdy-cb'),no:!!q('#rdy-no'),z:+getComputedStyle(r).zIndex}});
  const pics=p=>p.evaluate(()=>[...document.querySelectorAll('#rdy .rdy-pdf .rdy-pg')].map(g=>{const im=g.querySelector('img.pv'),c=document.createElement('canvas');c.width=c.height=1;let hue=-1;
    if(im&&im.complete&&im.naturalWidth){const x=c.getContext('2d');x.drawImage(im,im.naturalWidth*.1,im.naturalHeight*.1,1,1,0,0,1,1);const [r,gg,bb]=x.getImageData(0,0,1,1).data,mx=Math.max(r,gg,bb),mn=Math.min(r,gg,bb),d=mx-mn;
      if(d>8){hue=mx===r?((gg-bb)/d+6)%6:mx===gg?(bb-r)/d+2:(r-gg)/d+4;hue=Math.round(hue*60)}}
    return {n:g.querySelector('small').textContent,cover:g.classList.contains('cv')&&!!g.querySelector('.rdy-book'),label:!!g.querySelector('.rdy-bl'),w:im?im.naturalWidth:0,hue}}));
  const near=(h,t)=>h>=0&&Math.min(Math.abs(h-t),360-Math.abs(h-t))<=12; // the test PDF's page i has the hue (i-1)*30
  const code=async(c,days)=>admin('codes/'+c,{fields:{kind:{stringValue:'pro'},days:{integerValue:String(days)},max:{integerValue:'5'},used:{integerValue:'0'},active:{booleanValue:true},note:{stringValue:'test'}}});
  // a PDF of 12 pages
  const mk=await b.newPage();
  await mk.setContent('<style>@page{size:600px 800px;margin:0}body{margin:0}div{width:600px;height:800px;page-break-after:always;font:60px serif;display:grid;place-items:center}</style>'+[...Array(12).keys()].map(i=>'<div style="background:hsl('+i*30+',60%,80%)">Lecture page '+(i+1)+'</div>').join(''));
  const pdfPath=path.join(require('os').tmpdir(),'u29-lecture.pdf');fs.writeFileSync(pdfPath,await mk.pdf({width:'600px',height:'800px',printBackground:true}));await mk.close();

  // ---- 1. a new notebook on the free plan, when both of its notebooks are used
  const A=await user('ana29@example.com');
  const own=()=>A.evaluate(()=>ownBooks());
  for(let k=await own();k<2;k++){await A.evaluate(()=>{$('#storeb')&&showStore(false);renderShelf()});await A.click('#grid .cell.add');await A.waitForSelector('#dlg:not(.hidden)');await A.click('#dyes');await A.waitForSelector('#bv:not(.hidden)');await A.evaluate(()=>closeBook());await A.waitForTimeout(200)}
  const n0=await A.evaluate(()=>data.length);
  ok(await own()===2,'a free account with its 2 notebooks');
  await A.click('#grid .cell.add');await A.waitForSelector('#dlg:not(.hidden)',{timeout:3000}).catch(()=>{});
  ok(await A.evaluate(()=>!$('#dlg').classList.contains('hidden')&&$('#up').classList.contains('hidden')),'New notebook: the window to choose it opens as usual (no Pro window yet)');
  await A.click('#dlg .opts button[data-o="l"]');await A.click('#dpats [data-p="grid"]');await A.click('#dyes');
  await A.waitForSelector('#rdy',{timeout:4000});let w=await wall(A);
  ok(w&&w.h==='Your new notebook is ready, but first…'&&/includes 2 notebooks/.test(w.p)&&/opens right away/.test(w.p)&&w.ok==='✓ Ready to open','… Create → “Your new notebook is ready, but first…” ('+(w&&w.p)+')');
  ok(await A.evaluate(()=>{const k=$('#rdy .rdy-book');return !!k&&k.classList.contains('l')&&/Notebook/.test(k.textContent)&&!!getComputedStyle(k.querySelector('.rdy-bc')).backgroundColor}),'… with its cover, landscape as chosen, and its name');
  ok(w.buy.length===2&&/€4\.99 a month/.test(w.buy[0])&&/€29\.99 a year/.test(w.buy[1])&&/Save 50%/.test(w.buy[1])&&/very soon/.test(w.note)&&w.code&&w.no,'… the two plans with their prices, “Have a promo code?” and “Not now” ('+w.buy.join(' | ')+')');
  await shot(A,'wall-book');
  await A.click('#rdy .upb');await A.waitForTimeout(300);
  ok(await A.evaluate(()=>/goes on sale very soon/.test($('#rdy .off-msg').textContent)),'… a plan, before payments open: “Pro goes on sale very soon – at these prices”');
  await A.click('#rdy-no');await A.waitForTimeout(300);
  ok(await A.evaluate(n=>!$('#rdy')&&data.length===n&&ownBooks()===2,n0),'Not now: the window closes and no notebook is made');
  // from a template
  await A.evaluate(()=>{showStore(true)});await A.waitForTimeout(300);await A.click('#tpl .tcardx[data-t="cornell"]');await A.waitForSelector('#t-new');await A.click('#t-new');
  await A.waitForSelector('#rdy',{timeout:4000});w=await wall(A);
  ok(w&&w.h==='Your new notebook is ready, but first…'&&/Cornell/.test(await A.evaluate(()=>$('#rdy .rdy-bl').textContent)),'a template → New notebook: the same window, with the template’s notebook');
  await A.keyboard.press('Escape');await A.waitForTimeout(200);
  ok(await A.evaluate(n=>!$('#rdy')&&data.length===n,n0),'… Escape closes it, nothing made');
  await A.evaluate(()=>showStore(false));

  // ---- 2. new pages, when a notebook has all 20 pages
  await A.evaluate(async()=>{const b=data.find(x=>!x.welcome);showBrowse(b);await new Promise(r=>setTimeout(r,300));while(cur.pages.length<20)cur.pages.push(null);cur.ps[19]={p:'lines',c:'#faf1d7'};persist();flip(9)});
  await A.waitForTimeout(900);
  await A.click('#badd');await A.waitForSelector('#npd:not(.hidden)');
  ok(await A.evaluate(()=>[...document.querySelectorAll('#npn button')].every(b=>!b.disabled)&&$('#up').classList.contains('hidden')),'New pages with 20 of 20: the window opens as usual, 1 or 2 pages');
  await A.click('#npn [data-n="2"]');await A.click('#npw [data-k="end"], #npw [data-k="after"]');await A.click('#npats [data-p="grid"]');await A.click('#npyes'); // (open at the last pages, “After these pages” is the end)
  await A.waitForSelector('#rdy',{timeout:4000});w=await wall(A);
  const pg=await A.evaluate(()=>[...document.querySelectorAll('#rdy .rdy-pg')].map(g=>({c:g.querySelector('.mini').className,bg:getComputedStyle(g.querySelector('.mini')).backgroundColor,n:g.querySelector('small').textContent})));
  ok(w.h==='Your 2 new pages are ready, but first…'&&w.ok==='✓ 2 pages ready'&&/20 pages in a notebook/.test(w.p)&&/page 21 is waiting/.test(w.p),'… Add pages → “Your 2 new pages are ready, but first…” ('+w.p+')');
  ok(pg.length===2&&pg.every(x=>/pt-grid/.test(x.c)&&x.bg==='rgb(250, 241, 215)')&&pg[0].n==='Page 21'&&pg[1].n==='Page 22','… the pages as chosen (grid, on the notebook’s paper colour), numbered 21 and 22');
  await shot(A,'wall-pages');
  await A.click('#rdy-no');await A.waitForTimeout(200);
  ok(await A.evaluate(()=>!$('#rdy')&&cur.pages.length===20),'Not now: still 20 pages');
  // the blank page after the last one (a notebook of 21 pages, from when it had Pro)
  await A.evaluate(()=>{cur.pages.push(null);cur.ps[20]={p:'lines',c:'#faf1d7'};persist();flip(10)});await A.waitForTimeout(1200);
  const box=await A.evaluate(()=>{const r=$('#sp').getBoundingClientRect();return {x:r.left+r.width*.75,y:r.top+r.height/2,cs}});
  await A.mouse.click(box.x,box.y);await A.waitForSelector('#rdy',{timeout:4000}).catch(()=>{});w=await wall(A);
  ok(w&&w.h==='Your new page is ready, but first…'&&w.ok==='✓ Page 22 is ready'&&await A.evaluate(()=>/pt-lines/.test($('#rdy .mini').className)),'a tap on the blank page after the last one → “Your new page is ready, but first…”, like the last page (lined) (cs '+box.cs+')');
  await A.click('#rdy-no');await A.waitForTimeout(200);
  ok(await A.evaluate(()=>cur.pages.length===21&&$('#ed').classList.contains('hidden')),'… Not now: no page, the editor stays closed');
  // All pages → Duplicate
  await A.evaluate(()=>flip(0));await A.waitForTimeout(900);await A.click('#bgrid');await A.waitForSelector('#ovg .th');await A.click('#ovg .th:nth-child(3)');await A.click('#ov-dup');
  await A.waitForSelector('#rdy',{timeout:4000});w=await wall(A);
  ok(w&&/^Your copy of page \d+ is ready, but first…$/.test(w.h),'All pages → Duplicate → “'+(w&&w.h)+'”');
  // a promo code in the window: Pro starts and the page goes ahead at once
  await code('PAGEPRO',30);
  await A.click('#rdy-cb');await A.fill('#rdy-ci','pagepro');await A.click('#rdy .rdy-code .btn');
  await A.waitForFunction(()=>/You have Pro now/.test(($('#rdy h2')||{}).textContent||''),null,{timeout:10000}).catch(()=>{});
  ok(await A.evaluate(()=>/Adding your new page/.test($('#rdy .rdy-p').textContent)),'a promo code in the window: “✓ You have Pro now – Adding your new page…”');
  await A.waitForSelector('#rdy',{state:'detached',timeout:5000});await A.waitForTimeout(400);
  ok(await A.evaluate(()=>plan==='pro'&&cur.pages.length===22),'… the window closes by itself and the copy is in the notebook (22 pages)');
  ok(!A.errs.length,'no errors on the page ('+A.errs.join(' | ')+')');

  // ---- 3. Import PDF on the free plan
  const B=await user('ben29@example.com');
  ok(await B.evaluate(()=>!!document.querySelector('#pdfb .soon:not(.hidden)')),'free plan: the button still says “Import PDF  Pro”');
  const nb=await B.evaluate(()=>data.length);
  const [fc]=await Promise.all([B.waitForEvent('filechooser',{timeout:4000}),B.click('#pdfb')]);await fc.setFiles(pdfPath);
  await B.waitForSelector('#pi-grid .pd-pg.ok',{timeout:15000});
  ok(await B.evaluate(()=>$('#up').classList.contains('hidden')&&document.querySelectorAll('#pi-grid .pd-pg').length===12&&/12 pages/.test($('#pdfd .pd-sub').textContent)),'a tap on Import PDF: you choose the file and it opens – all 12 pages, as on Pro');
  await B.click('#pi-go');
  const seen=[];for(let t=0;t<60&&!(await B.$('#rdy'));t++){const x=await B.evaluate(()=>{const b=$('#pdfd .pd-load b');return b?b.textContent:''});if(x&&seen[seen.length-1]!==x)seen.push(x);await B.waitForTimeout(80)}
  ok(seen.some(x=>x==='Importing the cover…')&&seen.some(x=>/^Importing page \d+ of 11…$/.test(x)),'Import: “Importing the cover…”, then “Importing page N of 11…” ('+seen.slice(0,3).join(' / ')+' … '+seen.slice(-1)+')');
  await B.waitForSelector('#rdy',{timeout:8000});w=await wall(B);
  const bh=await B.evaluate(()=>({t:$('#pdfd .pd-load b').textContent,bar:parseFloat($('#pdfd .pd-bar i').style.width),imgs:document.querySelectorAll('#rdy .rdy-pdf img').length}));
  const at=+(/page (\d+) of 11/.exec(bh.t)||[])[1];
  ok(at>=8&&at<11&&bh.bar>=60&&bh.bar<100,'… it stops right before the last pages: “'+bh.t+'” ('+bh.bar+'%)');
  ok(w.h==='Your PDF is ready to open, but first…'&&w.ok==='✓ 12 pages ready'&&/PDF import is part of Foliet Pro/.test(w.p)&&/all 12 pages open in a new notebook/.test(w.p)&&bh.imgs===3,'… then “Your PDF is ready to open, but first…” with its first pages ('+w.p+')');
  let pc=await pics(B);
  ok(pc.length===3&&pc[0].cover&&!pc[0].label&&pc[0].n==='Cover'&&near(pc[0].hue,0)&&pc[0].w>=300,'… the picture: the notebook with the PDF’s own cover on it, nothing else ('+JSON.stringify(pc[0])+')');
  ok(pc[1]&&pc[2]&&!pc[1].cover&&pc[1].n==='Page 1'&&near(pc[1].hue,30)&&pc[2].n==='Page 2'&&near(pc[2].hue,60)&&pc[1].w>=200,'… next to it, the PDF’s next pages as they are, numbered Page 1 and Page 2 ('+JSON.stringify(pc.slice(1))+')');
  ok(w.z>+(await B.evaluate(()=>getComputedStyle($('#pdfd')).zIndex))&&w.buy.length===2,'… over the import window, with the two plans');
  await shot(B,'wall-pdf');
  ok(await B.evaluate(n=>data.length===n&&!data.some(b=>/u29-lecture/.test(b.title)),nb),'… nothing has been imported (the free plan)');
  await B.click('#rdy-no');await B.waitForTimeout(300);
  ok(await B.evaluate(n=>!$('#rdy')&&!$('#pdfd')&&data.length===n,nb),'Not now: both windows close, nothing imported');
  // New pages → Add pages from a PDF, then Stop while it imports
  await B.evaluate(async()=>{showBrowse(data[0]);await new Promise(r=>setTimeout(r,400))});await B.click('#badd');await B.waitForSelector('#npd:not(.hidden)');
  const [fc2]=await Promise.all([B.waitForEvent('filechooser',{timeout:4000}),B.click('#nppdf')]);await fc2.setFiles(pdfPath);await B.waitForSelector('#pi-grid .pd-pg',{timeout:15000});
  ok(await B.evaluate(()=>$('#pi-to').value===String(cur.id)&&$('#up').classList.contains('hidden')),'New pages → “Add pages from a PDF”: the file opens too, into this notebook');
  // pages 3–5 only, after the open pages: the picture shows those pages, numbered where they will go
  await B.fill('#pi-range','3-5');await B.press('#pi-range','Tab');const ex=await B.evaluate(()=>(P=>(P.find(p=>p.k==='after')||P.find(p=>p.k==='end')).at)(pdfPlaces(cur))+1);
  await B.click('#pi-go');await B.waitForSelector('#rdy',{timeout:10000});await B.waitForTimeout(300);pc=await pics(B);w=await wall(B);
  ok(pc.length===3&&!pc.some(x=>x.cover)&&pc.map(x=>x.n).join()===['Page '+ex,'Page '+(ex+1),'Page '+(ex+2)].join()&&near(pc[0].hue,60)&&near(pc[1].hue,90)&&near(pc[2].hue,120)&&/in “Welcome to Foliet”/.test(w.p)&&w.ok==='✓ 3 pages ready','… into this notebook: its 3 chosen pages, numbered where they go (Page '+ex+'…), no cover ('+JSON.stringify(pc)+')');
  await shot(B,'wall-pdf-add');await B.click('#rdy-no');await B.waitForTimeout(300);
  await B.click('#badd');await B.waitForSelector('#npd:not(.hidden)');
  const [fc2b]=await Promise.all([B.waitForEvent('filechooser',{timeout:4000}),B.click('#nppdf')]);await fc2b.setFiles(pdfPath);await B.waitForSelector('#pi-grid .pd-pg',{timeout:15000});
  await B.click('#pi-go');await B.waitForTimeout(250);await B.click('#pi-no');await B.waitForTimeout(400);
  ok(await B.evaluate(()=>!$('#pdfd')&&!$('#rdy')),'… Stop while it imports: the window closes, no Pro window');
  // again, and a promo code: Pro starts and the PDF is imported for real
  await code('PDFPRO',30);
  await B.evaluate(()=>closeBook());
  const [fc3]=await Promise.all([B.waitForEvent('filechooser',{timeout:4000}),B.click('#pdfb')]);await fc3.setFiles(pdfPath);await B.waitForSelector('#pi-grid .pd-pg',{timeout:15000});
  await B.click('#pi-go');await B.waitForSelector('#rdy',{timeout:10000});
  await B.click('#rdy-cb');await B.fill('#rdy-ci','PDFPRO');await B.click('#rdy .rdy-code .btn');
  await B.waitForFunction(()=>/You have Pro now/.test(($('#rdy h2')||{}).textContent||''),null,{timeout:10000}).catch(()=>{});
  ok(await B.evaluate(()=>/Importing your PDF/.test($('#rdy .rdy-p').textContent)),'a promo code: “✓ You have Pro now – Importing your PDF…”');
  await B.waitForFunction(n=>data.length===n+1&&!$('#pdfd'),nb,{timeout:30000}).catch(()=>{});
  ok(await B.evaluate(n=>{const k=data.find(b=>/u29-lecture/.test(b.title));return data.length===n+1&&!!k&&k.pages.length===11&&!!k.cbg&&k.bg.filter(Boolean).length===11},nb),'… the import finishes for real: a new notebook with the cover and 11 pages');
  ok(!B.errs.length,'no errors on the page ('+B.errs.join(' | ')+')');

  // ---- 4. the window on a phone
  for(const wd of [390,360]){
    const P=await user('ph'+wd+'@example.com',{vp:{width:wd,height:760},touch:true});
    await P.evaluate(async()=>{const b=data[0];showBrowse(b);await new Promise(r=>setTimeout(r,300));while(cur.pages.length<20)cur.pages.push(null);persist();flip(9)});await P.waitForTimeout(800);
    await P.tap('#badd');await P.waitForSelector('#npd:not(.hidden)');await P.tap('#npw [data-k="end"], #npw [data-k="after"]');await P.tap('#npyes');await P.waitForSelector('#rdy',{timeout:4000});
    const f=await P.evaluate(()=>{const c=$('#rdy .rdy-sq').getBoundingClientRect(),vw=innerWidth;const all=[...document.querySelectorAll('#rdy .rdy-sq > :not(.hidden)')];
      return {fit:c.left>=0&&c.right<=vw,inside:all.filter(e=>e.getClientRects().length).every(e=>{const r=e.getBoundingClientRect();return r.left>=c.left-1&&r.right<=c.right+1}),hs:document.documentElement.scrollWidth<=vw,
        btn:[...document.querySelectorAll('#rdy .upb')].every(x=>x.getBoundingClientRect().width>=200)}});
    ok(f.fit&&f.inside&&f.hs&&f.btn,'phone '+wd+' px: the window fits, nothing sticks out, the plan buttons are wide ('+JSON.stringify(f)+')');
    if(wd===390)await shot(P,'wall-phone');
    await P.tap('#rdy-no');ok(await P.evaluate(()=>!$('#rdy')&&cur.pages.length===20),'… Not now on the phone');
    await P.evaluate(()=>closeBook());await P.waitForTimeout(300);
    const [fp]=await Promise.all([P.waitForEvent('filechooser',{timeout:4000}),P.tap('#pdfb')]);await fp.setFiles(pdfPath);await P.waitForSelector('#pi-grid .pd-pg',{timeout:15000});
    await P.tap('#pi-go');await P.waitForSelector('#rdy',{timeout:10000});await P.waitForTimeout(700);
    const g=await P.evaluate(()=>{const c=$('#rdy .rdy-sq').getBoundingClientRect(),a=[...document.querySelectorAll('#rdy .rdy-pdf .rdy-pg')].map(e=>e.getBoundingClientRect());
      const ok=$('#rdy .rdy-ok').getBoundingClientRect(),lb=[...document.querySelectorAll('#rdy .rdy-pdf small')].map(e=>e.getBoundingClientRect()),x=$('#rdy .fbn-x').getBoundingClientRect();
      return {n:a.length,inside:a.every(r=>r.left>=c.left&&r.right<=c.right&&r.width>=60),hs:document.documentElement.scrollWidth<=innerWidth,
        chip:lb.every(r=>ok.top>=r.bottom-1),x:a.every(r=>r.top>=x.bottom||r.right<=x.left)}});
    ok(g.n===3&&g.inside&&g.hs&&g.chip&&g.x,'phone '+wd+' px: the PDF window – the cover and both pages fit side by side, below the ✕, the green chip under their labels ('+JSON.stringify(g)+')');
    if(wd===360)await shot(P,'wall-pdf-phone');
    await P.tap('#rdy-no');await P.waitForTimeout(300);
    ok(!P.errs.length,'no errors ('+P.errs.join(' | ')+')');
  }
  await b.close();console.log(fails?'\n'+fails+' FAILED':'\nALL PASSED');process.exit(fails?1:0);
})().catch(e=>{console.error(e);process.exit(1)});
