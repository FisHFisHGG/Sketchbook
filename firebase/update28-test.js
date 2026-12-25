// Update 28: the first-run window (theme, font, usage statistics), the handwritten font, usage statistics only with
// consent (GDPR) – rules, Settings, “Download my data”, account deletion –, the admin’s “Behaviour” tab and the Back
// buttons of the Share windows.
// How to run (from this folder, with Java installed):
//   npm i --no-save playwright firebase-tools
//   npx firebase emulators:exec --only auth,firestore --project sketchbook-b1de1 "node update28-test.js"
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const ROOT=path.join(__dirname,'..','app'),PID='sketchbook-b1de1',DB='http://127.0.0.1:8080/v1/projects/'+PID+'/databases/(default)/documents';
const mime={'.html':'text/html','.js':'text/javascript','.png':'image/png','.svg':'image/svg+xml','.webmanifest':'application/manifest+json','.woff2':'font/woff2','.json':'application/json'};
let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
const admin=(p,body,method='PATCH')=>fetch(DB+'/'+p,{method,headers:{Authorization:'Bearer owner','Content-Type':'application/json'},body:body&&JSON.stringify(body)});
const getDoc=async p=>{const r=await admin(p,null,'GET');return r.status===200?r.json():null};
const listDocs=async c=>{const r=await admin(c+'?pageSize=300',null,'GET');const j=await r.json();return j.documents||[]};
const ym=(d=new Date())=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0');
const mapOf=o=>({mapValue:{fields:Object.fromEntries(Object.entries(o).map(([k,v])=>[k,{doubleValue:v}]))}});
(async()=>{
  require('http').createServer((q,res)=>{let f=decodeURIComponent(new URL(q.url,'http://x').pathname);if(!f.startsWith('/app/')){res.writeHead(404);return res.end()}
    f=path.join(ROOT,f.slice(4));if(f.endsWith(path.sep)||f===ROOT)f=path.join(f,'index.html');
    if(f.startsWith(ROOT)&&fs.existsSync(f)&&fs.statSync(f).isFile()){res.writeHead(200,{'Content-Type':mime[path.extname(f)]||'application/octet-stream'});res.end(fs.readFileSync(f))}else{res.writeHead(404);res.end('nf')}}).listen(5228,'127.0.0.1');
  const b=await chromium.launch();
  const URL0='http://127.0.0.1:5228/app/?emu=127.0.0.1';
  const user=async(em,opts={})=>{
    const ctx=await b.newContext({viewport:opts.vp||{width:1100,height:820},acceptDownloads:true,...(opts.touch?{hasTouch:true,isMobile:true}:{})});
    await ctx.addInitScript(()=>{try{localStorage.setItem('sb-tour','99')}catch(e){}});
    await ctx.route(u=>u.hostname!=='127.0.0.1',r=>r.abort());
    const p=await ctx.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(em+': '+e.message));
    await p.goto(URL0);await p.waitForSelector('#a-em',{timeout:15000});
    await p.click('.btn2');await p.fill('#a-em',em);await p.fill('#a-pw','secret123');await p.click('#acc-body button[type=submit]');
    await p.waitForFunction(()=>ACC.libUid&&!ACC.gate,null,{timeout:20000});
    await p.waitForSelector('#srv',{timeout:8000});await p.click('#srv .srv-opt[data-v="youtube"]');await p.click('#srv .btn');await p.waitForSelector('#srv',{state:'detached'});
    p.uid=await p.evaluate(()=>ACC.user.uid);return p;
  };
  const tryWrite=(p,fn,arg)=>p.evaluate(fn,arg).catch(e=>'ERR '+e.message);
  const answer=async(p,st)=>{await p.waitForSelector('#setup',{timeout:8000});await p.click('#setup .su-yn [data-v="'+st+'"]');await p.click('#su-go');await p.waitForSelector('#setup',{state:'detached'})};

  // ---- 1. a new account: after “How did you find Foliet?” comes the first-run window
  const A=await user('ana28@example.com');
  await A.waitForSelector('#setup',{timeout:8000});
  const w=await A.evaluate(()=>{const s=$('#setup');return {t:s.querySelector('h2').textContent,theme:[...s.querySelectorAll('[aria-label="Theme"] .su-opt')].map(x=>x.dataset.v),
    font:[...s.querySelectorAll('[aria-label="Font"] .su-opt')].map(x=>x.dataset.v),yn:[...s.querySelectorAll('.su-yn button')].map(x=>x.getAttribute('aria-checked')),go:$('#su-go').disabled,
    priv:!!s.querySelector('a[href="../privacy.html#stats"]'),modal:s.getAttribute('aria-modal')==='true',x:!!s.querySelector('[aria-label="Close"],.x')}});
  ok(w.t==='Make Foliet yours'&&w.theme.join()==='auto,light,dark'&&w.font.join()==='default,hand'&&w.modal&&!w.x,'a new account, after the survey: “Make Foliet yours” – Theme Auto / Light / Dark (AMOLED: a box under Dark), Font Default / Handwritten, no ✕');
  ok(w.yn.join()==='false,false'&&w.go&&w.priv,'usage statistics: Yes / No with nothing chosen for you, Continue off until you choose, a link to the Privacy Policy');
  await A.keyboard.press('Escape');await A.mouse.click(4,4);await A.waitForTimeout(300);
  ok(await A.evaluate(()=>!!$('#setup')),'Escape and a tap beside it don’t close it');
  await A.click('#setup [aria-label="Theme"] [data-v="dark"]');await A.waitForTimeout(150);
  ok(await A.evaluate(()=>document.documentElement.dataset.theme==='dark'&&getComputedStyle(document.body).backgroundColor!=='rgb(255, 255, 255)'),'tap Dark: the app turns dark at once, behind the window');
  await A.click('#setup [aria-label="Theme"] [data-v="light"]');await A.waitForTimeout(150);
  ok(await A.evaluate(()=>document.documentElement.dataset.theme==='light'),'tap Light: light');
  await A.click('#setup [aria-label="Font"] [data-v="hand"]');await A.waitForTimeout(150);
  const hf=await A.evaluate(async()=>{await document.fonts.load('16px Kalam');await document.fonts.load('bold 16px Kalam');return {cls:document.documentElement.classList.contains('hand'),ff:getComputedStyle(document.body).fontFamily,
    ok:document.fonts.check('16px Kalam')&&document.fonts.check('bold 16px Kalam'),btn:getComputedStyle($('#plan')||document.body).fontFamily}});
  ok(hf.cls&&/^"?Kalam/.test(hf.ff)&&hf.ok&&/Kalam/.test(hf.btn),'tap Handwritten: the whole app is written in Kalam at once (regular and bold, from the app’s own files)');
  // the Kalam files are in the offline list
  const sw=fs.readFileSync(path.join(ROOT,'sw.js'),'utf8');
  ok(['kalam-latin-400','kalam-latin-700','kalam-latin-ext-400','kalam-latin-ext-700'].every(f=>sw.includes('fonts/'+f+'.woff2')&&fs.existsSync(path.join(ROOT,'fonts',f+'.woff2'))),'the 4 Kalam files are in the project and in the offline list (sw.js)');
  await A.click('#su-go',{force:true});await A.waitForTimeout(200);
  ok(await A.evaluate(()=>!!$('#setup')&&$('#su-go').disabled),'Continue without Yes/No does nothing');
  await A.click('#setup .su-yn [data-v="1"]');
  ok(await A.evaluate(()=>!$('#su-go').disabled),'… after Yes, Continue is on');
  await A.click('#su-go');await A.waitForSelector('#setup',{state:'detached'});await A.waitForTimeout(1200);
  const c1=await getDoc('consent/'+A.uid);
  ok(c1&&c1.fields.stats.booleanValue===true&&!!c1.fields.at,'Continue: the window closes, the answer “yes” is saved in the cloud (consent/{uid}, with the server time)');
  ok(await A.evaluate(()=>{const s=JSON.parse(localStorage.getItem('sb-set'));return s.theme==='light'&&s.font==='hand'&&STATS.on}),'… theme and font saved (sb-set), statistics on');
  await A.reload();await A.waitForFunction(()=>ACC.libUid&&!ACC.gate,null,{timeout:20000});await A.waitForTimeout(2500);
  ok(await A.evaluate(()=>!$('#setup')&&document.documentElement.classList.contains('hand')&&document.documentElement.dataset.theme==='light'&&STATS.on),'after a reload: not asked again, light theme and the handwritten font stay, statistics still on');

  // ---- 2. what is counted (only counts) and sent
  await A.evaluate(()=>{STATS.b={};lsSet('sb-use:'+STATS.uid,'');STATS.last=Date.now();statsStart()}); // a visit begins; no flush in the background meanwhile
  await A.click('#grid .cell:not(.add) .book');await A.waitForTimeout(1500);
  await A.evaluate(()=>showEditor(1));await A.waitForTimeout(900);
  const cv=await A.locator('#cv').boundingBox();
  await A.mouse.move(cv.x+60,cv.y+80);await A.mouse.down();for(let i=1;i<=12;i++)await A.mouse.move(cv.x+60+i*12,cv.y+80+i*5);await A.mouse.up();await A.waitForTimeout(300);
  await A.click('#tools [data-g="draw"]');await A.waitForTimeout(150);await A.click('#tools [data-g="draw"]');await A.waitForTimeout(150);
  await A.click('#eye');await A.waitForTimeout(150);await A.click('#eye');await A.waitForTimeout(150);
  await A.click('#lyb');await A.waitForTimeout(300);await A.keyboard.press('Escape');
  await A.evaluate(()=>{STATS.act=Date.now();statsTick();statsTick();upsell('Import a PDF is part of Pro.')});await A.evaluate(()=>$('#up').classList.add('hidden'));
  const buf=await A.evaluate(()=>JSON.parse(JSON.stringify(useBuf())));
  ok(buf.f.page_open>=1&&buf.f.d_pen>=1&&buf.f.layers>=1&&buf.f.pro_win===1&&buf.f.pro_pdf===1&&buf.m>=1&&Object.keys(buf.h).length>=1,'counted on the device: open a page, a pen line, Layers, the Pro window and why (PDF), 1 active minute, the hour');
  ok(!JSON.stringify(buf).match(/Notebook|Welcome|ana28|data:image/),'… only counts: no notebook names, no drawings, no email');
  await A.evaluate(async()=>{STATS.last=0;await useFlush(true)});await A.waitForTimeout(300);
  const u1=await getDoc('use/'+ym()+'_'+A.uid);
  const uf=u1&&u1.fields,num=v=>v?+(v.integerValue??v.doubleValue):0;
  ok(uf&&uf.uid.stringValue===A.uid&&uf.ym.stringValue===ym()&&num(uf.f.mapValue.fields.d_pen)>=1&&num(uf.m)>=1&&num(uf.n)>=1&&uf.dev.stringValue==='computer'&&!!uf.exp.timestampValue,'sent to the cloud: use/{month}_{uid} with the counts, minutes, visits and the kind of device');
  const exp=new Date(uf.exp.timestampValue),now=new Date();
  ok(exp>new Date(now.getFullYear(),now.getMonth()+13,28)&&exp<new Date(now.getFullYear(),now.getMonth()+16,1),'… it carries its end date: about 14 months after that month ('+exp.toISOString().slice(0,10)+')');
  ok(await A.evaluate(()=>{const b=useBuf();return !b.f.d_pen&&!b.m}),'… what was sent is taken off the device');
  await A.evaluate(()=>{use('zoom')});await A.evaluate(async()=>{await useFlush(true)});await A.waitForTimeout(300);
  ok(!num((await getDoc('use/'+ym()+'_'+A.uid)).fields.f.mapValue.fields.zoom),'it is sent at most once an hour (10 minutes when you leave), not on every tap');
  await A.evaluate(async()=>{STATS.last=0;await useFlush(true)});await A.waitForTimeout(300);
  const u2=(await getDoc('use/'+ym()+'_'+A.uid)).fields;
  ok(num(u2.f.mapValue.fields.zoom)===1&&num(u2.f.mapValue.fields.d_pen)>=1,'… the next time the new counts are added to the month');
  await A.evaluate(()=>$('#back').onclick());await A.waitForTimeout(600);

  // ---- 3. the rules
  const B=await user('bea28@example.com');await answer(B,'0');await B.waitForTimeout(900);
  const cb=await getDoc('consent/'+B.uid);
  ok(cb&&cb.fields.stats.booleanValue===false,'Bea says “No, thanks”: saved as no');
  ok(await B.evaluate(()=>{use('zoom');use('d_pen');return !STATS.on&&!lsGet('sb-use:'+STATS.uid)}),'… nothing is counted on her device');
  const mk=(uid,o={})=>{const {Y,...r}=o;return {uid,ym:Y,f:{zoom:1},m:1,n:1,d:{'1':1},h:{'9':1},w:{'1':1},dev:'computer',exp:ACC.F.Timestamp.fromMillis(Date.now()+400*864e5),at:ACC.F.serverTimestamp(),...r}};
  const wr=(p,id,o)=>tryWrite(p,async([id,o,mkS])=>{const mk=eval(mkS);try{await ACC.F.setDoc(ACC.F.doc(ACC.db,'use',id.replace('$',ACC.user.uid)),mk(ACC.user.uid,o));return 'saved!'}catch(e){return e.code||e.message}},[id,{Y:ym(),...o},'('+mk.toString()+')']);
  ok(await wr(B,ym()+'_$',{})==='permission-denied','the rules: someone who said no can’t send statistics');
  ok(await wr(A,ym()+'_'+B.uid,{})==='permission-denied','… nobody writes them for someone else');
  ok(await wr(A,ym()+'_$',{email:'ana28@example.com'})==='permission-denied','… no other fields (an email, a notebook name) can be added');
  ok(await wr(A,ym()+'_$',{m:99999})==='permission-denied','… no impossible numbers');
  ok(await wr(A,'2020-01_$',{})==='permission-denied','… the month in the name must match');
  const rd=await tryWrite(B,async uid=>{try{await ACC.F.getDoc(ACC.F.doc(ACC.db,'use','x_'+uid));return 'read!'}catch(e){return e.code}},A.uid);
  const rl=await tryWrite(B,async()=>{try{await ACC.F.getDocs(ACC.F.collection(ACC.db,'use'));return 'read!'}catch(e){return e.code}});
  const rc=await tryWrite(B,async uid=>{try{await ACC.F.getDoc(ACC.F.doc(ACC.db,'consent',uid));return 'read!'}catch(e){return e.code}},A.uid);
  ok(rd==='permission-denied'&&rl==='permission-denied'&&rc==='permission-denied','… nobody reads someone else’s statistics or answer');
  const cf=await tryWrite(B,async()=>{try{await ACC.F.setDoc(ACC.F.doc(ACC.db,'consent',ACC.user.uid),{stats:true,at:ACC.F.serverTimestamp(),v:1,email:'x'});return 'saved!'}catch(e){return e.code}});
  ok(cf==='permission-denied','… the answer can’t carry anything else');

  // ---- 4. Settings: the font and the statistics switch
  await B.click('#menub');await B.click('#setb');await B.waitForTimeout(300);
  const s1=await B.evaluate(()=>({f:[...document.querySelectorAll('#s-font button')].map(b=>b.getAttribute('aria-pressed')),st:$('#s-stats').checked,vis:!!$('#s-statsl').offsetWidth,pl:!!$('#s-statsl a[href*="privacy.html#stats"]')}));
  ok(s1.f.join()==='true,false'&&s1.st===false&&s1.vis&&s1.pl,'Settings: Font (Default / Handwritten) and “Share usage statistics” (off for Bea, with the Privacy Policy link)');
  await B.click('#s-font [data-v="hand"]');await B.waitForTimeout(150);
  ok(await B.evaluate(()=>document.documentElement.classList.contains('hand')&&JSON.parse(localStorage.getItem('sb-set')).font==='hand'),'… Handwritten in Settings: the app changes and remembers it');
  await B.click('#s-font [data-v="default"]');await B.waitForTimeout(150);
  ok(await B.evaluate(()=>!document.documentElement.classList.contains('hand')),'… and back to Default');
  await B.click('#s-statsl');await B.waitForTimeout(1200);
  ok((await getDoc('consent/'+B.uid)).fields.stats.booleanValue===true&&await B.evaluate(()=>STATS.on),'… she turns the statistics on: saved as yes');
  ok(await wr(B,ym()+'_$',{})==='saved!','… now her app may send them');
  await B.click('#s-statsl');await B.waitForTimeout(1800);
  const leftB=(await listDocs('use')).filter(d=>d.fields.uid.stringValue===B.uid).length;
  ok((await getDoc('consent/'+B.uid)).fields.stats.booleanValue===false&&leftB===0&&await B.evaluate(()=>!STATS.on),'… and off again: saved as no, and what was sent is deleted');
  await B.keyboard.press('Escape');

  // ---- 5. Download my data
  const rec=await A.evaluate(async()=>{const r=await myRecords();return r.usageStatistics});
  ok(rec&&rec.consent&&rec.consent.stats===true&&rec.months.length===1&&rec.months[0].ym===ym()&&rec.months[0].f.d_pen>=1&&!('uid' in rec.months[0]),'“Download my data” has the answer and the monthly counts');

  // ---- 6. the admin: Behaviour
  const C=await user('boss28@example.com');await answer(C,'0');
  await admin('admins/'+C.uid,{fields:{on:{booleanValue:true}}});
  const fake=[['u1',{book_open:4,page_open:9,d_pen:30,d_hl:5,pdf:1,pro_win:2,pro_pdf:2},6.5,3,{'20':4,'21':2.5},{'1':3,'2':3.5},'phone'],
    ['u2',{book_open:2,page_open:3,d_pencil:12,d_eraser:4,store:2,timelapse:1},3,2,{'9':3},{'6':3},'tablet']];
  for(const [u,f,m,n,h,wd,dev] of fake){await admin('use/'+ym()+'_'+u,{fields:{uid:{stringValue:u},ym:{stringValue:ym()},f:mapOf(f),m:{doubleValue:m},n:{integerValue:String(n)},d:mapOf({'1':1,'2':1}),h:mapOf(h),w:mapOf(wd),dev:{stringValue:dev},exp:{timestampValue:new Date(Date.now()+400*864e5).toISOString()}}});
    await admin('consent/'+u,{fields:{stats:{booleanValue:true},v:{integerValue:'1'}}})}
  const oldYm=ym(new Date(new Date().getFullYear(),new Date().getMonth()-16,1));
  await admin('use/'+oldYm+'_u1',{fields:{uid:{stringValue:'u1'},ym:{stringValue:oldYm},f:mapOf({zoom:1}),m:{doubleValue:1},n:{integerValue:'1'}}});
  await C.evaluate(()=>openAdmin());await C.waitForSelector('#adm-body .acats',{timeout:15000});
  await C.click('#adm-body .acats button[data-k="use"]');await C.waitForTimeout(300);
  const ad=await C.evaluate(()=>{const s=document.querySelector('.asec[data-s="use"]');return {vis:!s.hidden,txt:s.innerText,cards:[...s.querySelectorAll('#adm-use .acard')].map(c=>c.querySelector('span').textContent+'='+c.querySelector('b').textContent),
    feat:[...s.querySelectorAll('#adm-feat .auf')].map(r=>r.querySelector('span').textContent+' '+r.querySelector('em').textContent),charts:[...s.querySelectorAll('.achart .ach-h b')].map(x=>x.textContent)}});
  ok(ad.vis&&ad.cards.includes('Said yes=3')&&ad.cards.includes('Said no=2')&&ad.cards.includes('People in this period=3'),'admin → Behaviour: said yes 3, said no 2, 3 people in this period ('+ad.cards.slice(0,4).join(', ')+')');
  ok(ad.feat.includes('Open a page to draw 100% · 13×')&&ad.feat.some(x=>/^Open a notebook 100% · 7×$/.test(x))&&ad.feat.some(x=>/^Import a PDF 33% · 1×$/.test(x)),'… “What people use”: the share of people who used each feature and how many times');
  ok(/Not used by anyone in this period:.*Export PDF/.test(ad.txt),'… and what nobody used');
  ok(['Drawing tools','When people draw','Days of the week','Where people meet Pro','Time by device'].every(t=>ad.charts.includes(t))&&/Pen/.test(ad.txt)&&/Pencil/.test(ad.txt)&&/Import PDF/.test(ad.txt),'… charts: drawing tools, hours, days of the week, where people meet Pro, time by device');
  ok(/Only accounts that said yes/.test(ad.txt)&&/never what is in a notebook/.test(ad.txt)&&/14 months/.test(ad.txt),'… with the note: only those who said yes, only counts, deleted after 14 months');
  ok(!/NaN|undefined|Infinity/.test(ad.txt),'… no NaN / undefined');
  ok(!(await getDoc('use/'+oldYm+'_u1')),'statistics older than 14 months are deleted when the admin panel loads');
  for(const per of ['year','month']){await C.click('#adm-body .aper >> text='+(per==='year'?'This year':'This month'));await C.waitForTimeout(200);
    const t=await C.evaluate(()=>document.querySelector('.asec[data-s="use"]').innerText);ok(!/NaN|undefined|Infinity/.test(t)&&/Said yes/.test(t),'… '+per+': it still shows, no NaN')}
  await C.selectOption('#adm-body .aper select','y2021').catch(()=>{});await C.waitForTimeout(200);
  const em=await C.evaluate(()=>document.querySelector('.asec[data-s="use"]').innerText);
  ok(!/NaN|undefined|Infinity/.test(em),'… an empty period: no NaN');
  // on a phone
  await C.setViewportSize({width:390,height:800});await C.click('#adm-body .aper >> text=All time');await C.waitForTimeout(300);
  ok(await C.evaluate(()=>{const s=document.querySelector('.asec[data-s="use"]');return document.documentElement.scrollWidth<=innerWidth+1&&[...s.querySelectorAll('.auf,.achart')].every(e=>e.getBoundingClientRect().right<=innerWidth+1)}),'… on a phone (390 px): it fits, no sideways scrolling');
  await C.setViewportSize({width:1100,height:820});await C.click('#adm-x');

  // ---- 7. the Share windows: Back to Share, Close away from the main button
  await admin('pro/'+C.uid,{fields:{by:{stringValue:'admin'},since:{timestampValue:new Date().toISOString()},days:{integerValue:'0'}}});
  await C.waitForFunction(()=>ACC.pro,null,{timeout:15000});await C.waitForTimeout(500);
  await C.evaluate(()=>showBrowse(data[0]));await C.waitForTimeout(1500);
  await C.click('#bshare');await C.waitForSelector('#shd:not(.hidden)');await C.click('#sh-live');await C.waitForSelector('#lld:not(.hidden)');
  const g1=await C.evaluate(()=>{const m=$('#ll-make').getBoundingClientRect(),x=$('#ll-x').getBoundingClientRect(),k=$('#ll-back').getBoundingClientRect();return {gap:Math.round(x.top-m.bottom),back:!$('#ll-back').classList.contains('hidden')&&k.width>0,row:Math.abs(k.top-x.top)<2,left:k.left<x.left}});
  ok(g1.back&&g1.row&&g1.left&&g1.gap>=16,'Live link window: “‹ Back” on the left, Close on the right, '+g1.gap+' px under “Make the link”');
  await C.click('#ll-back');await C.waitForTimeout(250);
  ok(await C.evaluate(()=>$('#lld').classList.contains('hidden')&&!$('#shd').classList.contains('hidden')),'… Back: back to the Share window');
  await C.click('#sh-team');await C.waitForSelector('#tmd:not(.hidden)');
  const g2=await C.evaluate(()=>{const m=$('#tm-make').getBoundingClientRect(),x=$('#tm-x').getBoundingClientRect();return {gap:Math.round(x.top-m.bottom),back:!$('#tm-back').classList.contains('hidden')}});
  ok(g2.back&&g2.gap>=16,'Shared notebook window: Back and Close, '+g2.gap+' px under the main button');
  await C.click('#tm-back');await C.waitForTimeout(250);
  ok(await C.evaluate(()=>$('#tmd').classList.contains('hidden')&&!$('#shd').classList.contains('hidden')),'… Back: back to the Share window');
  await C.click('#sh-tl');await C.waitForSelector('#tld:not(.hidden)');
  ok(await C.evaluate(()=>!$('#tl-back').classList.contains('hidden')),'Timelapse video window (from Share): Back too');
  await C.click('#tl-back');await C.waitForTimeout(300);
  ok(await C.evaluate(()=>$('#tld').classList.contains('hidden')&&!$('#shd').classList.contains('hidden')),'… Back: back to the Share window');
  await C.click('#shno');await C.waitForTimeout(200);
  await C.evaluate(()=>showEditor(1));await C.waitForTimeout(800);await C.click('#tlb');await C.waitForSelector('#tld:not(.hidden)');
  ok(await C.evaluate(()=>$('#tl-back').classList.contains('hidden')),'… opened from the editor there is no Back (nothing to go back to)');
  await C.keyboard.press('Escape');await C.waitForTimeout(200);
  // phone
  await C.setViewportSize({width:360,height:740});await C.evaluate(()=>$('#back').onclick());await C.waitForTimeout(600);
  await C.evaluate(()=>openShareWin());await C.click('#sh-live');await C.waitForSelector('#lld:not(.hidden)');
  ok(await C.evaluate(()=>[...document.querySelectorAll('#lld button')].filter(x=>x.offsetWidth).every(x=>{const r=x.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth})),'… on a phone (360 px) Back and Close fit');
  await C.click('#ll-x');

  // ---- 8. the first-run window on a phone
  const P=await user('pia28@example.com',{vp:{width:360,height:740},touch:true});
  await P.waitForSelector('#setup',{timeout:8000});
  ok(await P.evaluate(()=>{const c=$('#setup .card').getBoundingClientRect();return c.left>=0&&c.right<=innerWidth&&document.documentElement.scrollWidth<=innerWidth&&[...document.querySelectorAll('#setup button')].every(b=>{const r=b.getBoundingClientRect();return r.left>=c.left&&r.right<=c.right})}),'the first-run window fits a phone (360 px)');
  await P.locator('#setup [aria-label="Theme"] [data-v="dark"]').tap();await P.locator('#setup .su-yn [data-v="0"]').tap();
  await P.locator('#su-go').scrollIntoViewIfNeeded();await P.locator('#su-go').tap();await P.waitForSelector('#setup',{state:'detached'});
  ok(await P.evaluate(()=>document.documentElement.dataset.theme==='dark'),'… dark chosen with a tap, Continue reachable');

  // ---- 9. deleting the account takes the statistics and the answer with it
  await A.evaluate(()=>{if(cur)closeBook()});await A.waitForTimeout(400);
  await A.click('#menub');await A.click('#accb');await A.click('.acc-legal >> text=Delete my account');await A.waitForSelector('#del-pw');
  await A.fill('#del-pw','secret123');await A.click('#lockc .btn.danger');
  await A.waitForFunction(()=>!ACC.user&&ACC.gate,null,{timeout:20000}).catch(()=>{});
  const leftA=(await listDocs('use')).filter(d=>d.fields.uid.stringValue===A.uid).length;
  ok(!(await getDoc('consent/'+A.uid))&&leftA===0,'Delete my account: the statistics and the answer are gone');

  for(const p of [A,B,C,P])p.errs.forEach(e=>console.log('  ERR',e));
  console.log(fails?fails+' FAILED':'ALL PASSED');await b.close();process.exit(fails?1:0);
})().catch(e=>{console.error(e);process.exit(1)});
