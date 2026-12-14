// Security (Update 35): the test plays a hacker with a real account (Mallory) who tries to break Foliet through the cloud –
// straight to Firestore, past the app – and checks that every attack is refused, and that the app itself still works.
//   - Pro, admin, store items, streak rewards for free; other people's notebooks, profiles, statistics;
//   - payment pages: 2 free years, someone else's discount, another price, a store “subscription” (the Stripe extension
//     does whatever the checkout document says, so the rules check it) – and the app's own payment pages still go through;
//   - a live link / shared notebook she may edit: a made-up “cover” that empties or locks the owner's notebook, taking pages
//     out of the list, deleting pages, writing other records, taking the link over; coming back after being taken out;
//   - looking up whether an email has an account (without Pro); a huge name in the profile;
//   - HTML/script in names and texts (invitation window, live link, invite link, admin panel);
//   - pictures from another site (they would tell that site who looked, and when) – blocked by the page's CSP.
// How to run (from this folder, with Java installed):
//   npm i --no-save playwright firebase-tools
//   npx firebase emulators:exec --only auth,firestore --project sketchbook-b1de1 "node security-test.js"
const {chromium}=require('playwright');const fs=require('fs'),path=require('path'),crypto=require('crypto');
const SITE=path.join(__dirname,'..'),PID='sketchbook-b1de1',DB='http://127.0.0.1:8080/v1/projects/'+PID+'/databases/(default)/documents';
const mime={'.html':'text/html','.js':'text/javascript','.png':'image/png','.svg':'image/svg+xml','.webmanifest':'application/manifest+json','.woff2':'font/woff2','.json':'application/json'};
const answerSetup=async p=>{try{await p.waitForSelector('#setup',{timeout:5000})}catch(e){return}await p.click('#setup .su-yn [data-v="0"]');await p.click('#su-go');await p.waitForSelector('#setup',{state:'detached'})};
const answerSurvey=async p=>{try{await p.waitForSelector('#srv',{timeout:4000})}catch(e){return}await p.click('#srv .srv-opt[data-v="youtube"]');await p.click('#srv .btn');await p.waitForSelector('#srv',{state:'detached'});await answerSetup(p)};
let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
const admin=(p,body,method='PATCH')=>fetch(DB+'/'+p,{method,headers:{Authorization:'Bearer owner','Content-Type':'application/json'},body:body&&JSON.stringify(body)});
const get=async p=>{const r=await admin(p,null,'GET');return r.status===200?await r.json():null};
const hash=e=>crypto.createHash('sha256').update(e.trim().toLowerCase()).digest('hex');
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const until=async(fn,ms=15000)=>{const t=Date.now();while(Date.now()-t<ms){try{if(await fn())return true}catch(e){}await wait(200)}return false};
const S=v=>({stringValue:v}),I=v=>({integerValue:String(v)}),T=d=>({timestampValue:new Date(d).toISOString()}),B=v=>({booleanValue:v});
const XSS='<img src=x onerror="window.__x=1">';
(async()=>{
  ok(/http-equiv="Content-Security-Policy" content="img-src 'self' data: blob:; media-src 'self' data: blob:; object-src 'none'; base-uri 'self'"/.test(fs.readFileSync(path.join(SITE,'app','index.html'),'utf8')),
    'the app has a Content-Security-Policy: pictures and video only from Foliet itself, data: and blob: (no other site)');
  require('http').createServer((q,res)=>{const u=decodeURIComponent(new URL(q.url,'http://x').pathname);if(!u.startsWith('/Sketchbook/')){res.writeHead(404);return res.end()}
    let f=path.join(SITE,u.slice('/Sketchbook/'.length));if(u.endsWith('/'))f=path.join(f,'index.html');
    if(f.startsWith(SITE)&&!/^(firebase|\.git)\b|CLAUDE/.test(path.relative(SITE,f))&&fs.existsSync(f)&&fs.statSync(f).isFile()){res.writeHead(200,{'Content-Type':mime[path.extname(f)]||'application/octet-stream'});return res.end(fs.readFileSync(f))}
    res.writeHead(404,{'Content-Type':'text/html'});res.end(fs.readFileSync(path.join(SITE,'404.html')))}).listen(5236,'127.0.0.1');
  const br=await chromium.launch();
  const BASE='http://127.0.0.1:5236/Sketchbook/',URL0=BASE+'app/?emu=127.0.0.1';
  const ctxOf=async()=>{const ctx=await br.newContext({viewport:{width:1100,height:850}});
    await ctx.addInitScript(()=>{try{localStorage.setItem('sb-tour','99')}catch(e){}window.__csp=[];document.addEventListener('securitypolicyviolation',e=>window.__csp.push(e.violatedDirective+' '+e.blockedURI))});
    await ctx.route(u=>u.hostname!=='127.0.0.1',r=>r.abort());return ctx};
  const all=[];const open=async(name,url)=>{const ctx=await ctxOf(),p=await ctx.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(name+': '+e.message));all.push(p);await p.goto(url||URL0);return p};
  const ready=p=>p.waitForFunction(()=>ACC.libUid&&!ACC.gate&&data.length,null,{timeout:20000});
  const signUp=async(p,em)=>{await p.waitForSelector('#a-em',{timeout:15000});await p.click('.btn2');await p.fill('#a-em',em);await p.fill('#a-pw','secret123');await p.click('#acc-body button[type=submit]');await ready(p);await answerSurvey(p);await p.waitForTimeout(500)};
  const uidOf=p=>p.evaluate(()=>ACC.user.uid);
  const givePro=async p=>{await admin('pro/'+await uidOf(p),{fields:{by:S('admin'),since:T(Date.now()),days:I(0)}});await p.waitForFunction(()=>ACC.pro,null,{timeout:15000});await p.waitForTimeout(500)};
  // one write or read straight to Firestore, as Mallory's browser could do it (past the app): 'ok' or the error code
  const fx=(p,fn,arg)=>p.evaluate(new Function('arg','return (async()=>{const F=ACC.F,db=ACC.db,me=ACC.user.uid;try{'+fn+';return "ok"}catch(e){return e.code||String(e)}})()'),arg);

  const M=await open('Mallory');await signUp(M,'mallory@example.com');const mid=await uidOf(M);
  const A=await open('Ana');await signUp(A,'ana@example.com');const aid=await uidOf(A);
  const Fr=await open('Fred');await signUp(Fr,'fred@example.com');

  // ======== 1) Pro, admin, items for free; other people's data
  ok(await fx(M,"await F.setDoc(F.doc(db,'pro',me),{by:'admin',since:F.serverTimestamp(),days:0})")==='permission-denied','Pro for free: writing pro/{me} by hand is refused');
  ok(await fx(M,"await F.setDoc(F.doc(db,'pro',me),{by:'code',code:'NOPE',since:F.serverTimestamp(),days:0})")==='permission-denied','… also pretending it came from a code that doesn’t exist');
  ok(await fx(M,"await F.setDoc(F.doc(db,'admins',me),{note:'me'})")==='permission-denied','admin for free: writing admins/{me} is refused');
  ok(await fx(M,"await F.setDoc(F.doc(db,'owned',me),{t:['all'],last:'x'})")==='permission-denied','every store item for free (owned = all) is refused');
  ok(await fx(M,"await F.setDoc(F.doc(db,'owned',me),{t:['cov-flame'],last:'streak'})")==='permission-denied','a streak reward without the streak is refused');
  ok(await fx(M,"const d=Math.floor((Date.now()-new Date().getTimezoneOffset()*6e4)/864e5);await F.setDoc(F.doc(db,'streak',me),{n:800,best:800,d,s:d-799,f:1,fr:0,b:0,fz:[],at:F.serverTimestamp(),v:1})")==='permission-denied','an 800-day streak out of nothing is refused');
  ok(await fx(M,"await F.setDoc(F.doc(db,'config','public'),{pay:{on:true,month:'x',year:'y'}},{merge:true})")==='permission-denied','changing the payment settings (config/public) is refused');
  ok(await fx(M,"await F.setDoc(F.doc(db,'shop','evil'),{kind:'banner',n:'Free Pro!',on:true})")==='permission-denied','putting a banner in the Store is refused');
  ok(await fx(M,"await F.getDoc(F.doc(db,'config','costs'))")==='permission-denied','reading the running costs is refused');
  ok(await fx(M,"await F.getDoc(F.doc(db,'users',arg))",aid)==='permission-denied'&&await fx(M,"await F.getDoc(F.doc(db,'users',arg,'r','idx'))",aid)==='permission-denied','Ana’s notebooks in the cloud: refused');
  ok(await fx(M,"await F.getDoc(F.doc(db,'profiles',arg))",aid)==='permission-denied'&&await fx(M,"await F.getDocs(F.collection(db,'profiles'))")==='permission-denied','Ana’s profile (email) and the list of all profiles: refused');
  ok(await fx(M,"await F.getDocs(F.collection(db,'feedback'))")==='permission-denied'&&await fx(M,"await F.getDoc(F.doc(db,'survey',arg))",aid)==='permission-denied','other people’s feedback and answers: refused');
  ok(await fx(M,"await F.getDoc(F.doc(db,'customers',arg))",aid)==='permission-denied'&&await fx(M,"await F.getDocs(F.collection(db,'customers',arg,'subscriptions'))",aid)==='permission-denied','Ana’s payments and subscriptions: refused');
  ok(await fx(M,"await F.setDoc(F.doc(db,'profiles',arg),{email:'ana@example.com',name:'x',seen:F.serverTimestamp(),created:F.serverTimestamp()})",aid)==='permission-denied','writing in Ana’s profile: refused');
  await admin('codes/SAVE10',{fields:{kind:S('pro'),days:I(30),max:I(1),used:I(1),active:B(true),note:S('t')}});
  ok(await fx(M,"await F.updateDoc(F.doc(db,'codes','SAVE10'),{used:0})")==='permission-denied','resetting a used-up code (used = 0) is refused');

  // ======== 2) payment pages (customers/{uid}/checkout_sessions): only what the app asks for
  await admin('config/public',{fields:{pay:{mapValue:{fields:{on:B(true),month:S('price_m'),year:S('price_y'),region:S('')}}},intro:{mapValue:{fields:{on:B(true),pct:I(10),hours:I(3),last:I(48),promo:S('promo_intro')}}}}});
  await M.evaluate(()=>loadPublic());
  const back='http://127.0.0.1:5236/Sketchbook/app/';
  const co=(d,uid)=>fx(M,"await F.setDoc(F.doc(F.collection(db,'customers',arg.u||me,'checkout_sessions')),arg.d)",{d,u:uid});
  const base={price:'price_y',mode:'subscription',success_url:back,cancel_url:back};
  ok(await co({...base,allow_promotion_codes:true})==='ok','a normal payment page (Pro yearly) is allowed');
  ok(await co({...base,trial_period_days:730,allow_promotion_codes:true})==='permission-denied','2 free years (trial_period_days 730) – refused (before: allowed – Stripe would have given them)');
  ok(await co({...base,trial_period_days:7})==='permission-denied','7 free days without being invited by a friend – refused');
  ok(await co({...base,promotion_code:'promo_someone_elses'})==='permission-denied','someone else’s Stripe discount (promotion_code) – refused');
  ok(await co({...base,price:'price_cheap_test'})==='permission-denied','another price (a cheaper one) – refused');
  ok(await co({...base,mode:'payment'})==='permission-denied','a one-time payment (mode payment) – refused (store items aren’t for sale yet)');
  ok(await co({...base,line_items:[{price:'price_y',quantity:1}],discounts:[{coupon:'FREE'}]})==='permission-denied','extra fields (line_items, discounts…) – refused');
  ok(await co(base,aid)==='permission-denied','a payment page for Ana’s account – refused');
  ok(await co({...base,promotion_code:'promo_intro'})==='ok','the welcome offer’s code (a new account, Pro yearly) – allowed');
  ok(await co({...base,price:'price_m',promotion_code:'promo_intro'})==='permission-denied','… but not on Pro monthly');
  // a discount code redeemed on the account: only its own Stripe code, only for its plan
  await admin('codes/YEAR20',{fields:{kind:S('off'),pct:I(20),for:S('pro-y'),dur:S('once'),sp:S('promo_year20'),max:I(10),used:I(1),active:B(true),note:S('')}});
  await admin('disc/'+mid,{fields:{code:S('YEAR20'),pct:I(20),for:S('pro-y'),dur:S('once'),at:T(Date.now())}});
  ok(await co({...base,promotion_code:'promo_year20'})==='ok','her saved discount code’s Stripe code on Pro yearly – allowed');
  ok(await co({...base,price:'price_m',promotion_code:'promo_year20'})==='permission-denied','… on Pro monthly (the code is for yearly) – refused');
  // a card offer (offers/{uid}): exactly its days, within 24 hours
  await admin('offers/'+mid,{fields:{code:S('CARD3M'),days:I(90),at:T(Date.now())}});
  ok(await co({...base,price:'price_m',trial_period_days:90})==='ok','a card offer of 90 days: 90 free days – allowed');
  ok(await co({...base,price:'price_m',trial_period_days:91})==='permission-denied','… 91 days – refused');
  await admin('offers/'+mid,{fields:{code:S('CARD3M'),days:I(90),at:T(Date.now()-30*36e5)}});
  ok(await co({...base,price:'price_m',trial_period_days:90})==='permission-denied','… after the offer’s 24 hours – refused');
  await admin('offers/'+mid,null,'DELETE');
  // the app's own payment pages still go through
  const nCo=async()=>{const r=await get('customers/'+mid+'/checkout_sessions');return ((r&&r.documents)||[]).length};
  let n0=await nCo();await M.evaluate(()=>{startCheckout({plan:'year'})});
  ok(await until(async()=>await nCo()===n0+1),'the app: “€29.99 a year” opens a payment page (the rules let it through)');
  n0=await nCo();await M.evaluate(()=>{startCheckout({plan:'year',promo:PUB.intro.promo})});
  ok(await until(async()=>await nCo()===n0+1),'the app: the welcome offer');
  n0=await nCo();await M.evaluate(async()=>{await loadDisc(true);discCheckout('year')});
  ok(await until(async()=>await nCo()===n0+1),'the app: Pro yearly with the saved discount code');
  await admin('refs/'+mid,{fields:{by:S(aid),code:S('abcdef'),n:S('Ana'),at:T(Date.now()),paid:B(false)}});
  n0=await nCo();await M.evaluate(()=>{startCheckout({plan:'month',trial:7})});
  ok(await until(async()=>await nCo()===n0+1),'the app: 7 free days for someone a friend invited');
  await admin('refs/'+mid+'?updateMask.fieldPaths=paid',{fields:{paid:B(true)}});
  ok(await co({...base,trial_period_days:7})==='permission-denied','… once that friend’s Pro is paid, no more free week');

  // ======== 3) a live link Mallory may edit: the cover and the list stay the owner's
  await givePro(A);await givePro(M);
  await A.evaluate(async()=>{const b=data[0];b.title='Ana diary';b.pages=b.pages.slice(0,3);PK.forEach(a=>{if(a!=='pages'&&Array.isArray(b[a]))b[a].length=Math.min(b[a].length,3)});
    for(let i=0;i<3;i++){const k=document.createElement('canvas');k.width=900;k.height=1200;const x=k.getContext('2d');x.fillStyle=['#e2574c','#3a7bd5','#2fa36b'][i];x.fillRect(100,100,700,300);b.pages[i]=k.toDataURL('image/webp',.9)}
    persist();await saveNow();await shareStart(b);await shareSet(b,true)});
  const code=await A.evaluate(()=>data[0].share.code);
  ok(await until(async()=>{const f=await get('shares/'+code);return f&&f.fields.m.mapValue.fields&&f.fields.m.mapValue.fields['p~2']&&f.fields.m.mapValue.fields.meta},30000),'Ana’s live link is online (the cover + 3 pages), editing allowed for Pro accounts');
  const evilMeta=JSON.stringify({r:{title:'pwned',pages:[],objs:[],pv:[],bg:[],ps:[],lay:[],lock:{t:'pin',s:'AAAA',i:1000,h:'BBBB'},share:{code:'zzzzzz'},cat:'x',tags:['pwned']},v:''});
  ok(await fx(M,"await F.setDoc(F.doc(db,'shares',arg.c,'r','meta'),{h:'evil',n:1,i:0,d:arg.d})",{c:code,d:evilMeta})==='permission-denied',
    'a made-up “cover” (meta: no pages, her PIN on Ana’s notebook) – refused (before: allowed, and Ana’s app emptied her notebook)');
  ok(await fx(M,"await F.setDoc(F.doc(db,'shares',arg),{m:{meta:{h:'evil',n:1}}},{merge:true})",code)==='permission-denied','… changing the cover’s entry in the list – refused');
  ok(await fx(M,"await F.setDoc(F.doc(db,'shares',arg),{m:{'p~0':F.deleteField()}},{merge:true})",code)==='permission-denied','taking a page out of the list (the others’ copies would drop it) – refused');
  ok(await fx(M,"await F.deleteDoc(F.doc(db,'shares',arg,'r','p~0'))",code)==='permission-denied','deleting a page – refused');
  ok(await fx(M,"await F.setDoc(F.doc(db,'shares',arg,'r','junk-'+Date.now()),{h:'x',n:1,i:0,d:'{}'})",code)==='permission-denied','filling the link with other records (storage Ana pays for) – refused');
  ok(await fx(M,"await F.updateDoc(F.doc(db,'shares',arg),{owner:me})",code)==='permission-denied'&&await fx(M,"await F.updateDoc(F.doc(db,'shares',arg),{title:'mine',edit:true})",code)==='permission-denied','taking the link over (owner, title) – refused');
  const page3=JSON.stringify({r:{pg:null,o:[{k:'note',x:.2,y:.2,w:.3,h:.2,t:'hi from Mallory',c:'#ffe680'}],pv:null,bg:null,ps:{p:'lines',c:'#fff'},lay:null},v:''});
  ok(await fx(M,"await F.setDoc(F.doc(db,'shares',arg.c,'r','p~3'),{h:'m3',n:1,i:0,d:arg.d});await F.setDoc(F.doc(db,'shares',arg.c),{m:{'p~3':{h:'m3',n:1}},n:4,upd:F.serverTimestamp()},{merge:true})",{c:code,d:page3})==='ok',
    'what editing is for still works: she adds a page at the end');
  ok(await until(()=>A.evaluate(()=>data[0].pages.length===4&&!!data[0].objs[3]),20000),'… and it comes into Ana’s notebook');
  // the app's side: even if a bad “cover” got into the link (an old copy of the rules), Ana's notebook keeps its pages
  await admin('shares/'+code+'/r/meta',{fields:{h:S('evil2'),n:I(1),i:I(0),d:S(evilMeta)}});
  await admin('shares/'+code+'?updateMask.fieldPaths=m.meta',{fields:{m:{mapValue:{fields:{meta:{mapValue:{fields:{h:S('evil2'),n:I(1)}}}}}}}});
  ok(await until(()=>A.evaluate(()=>data[0].title==='pwned'),20000),'(a bad cover written past the rules reaches Ana’s app…)');
  const after=await A.evaluate(()=>{const b=data[0];return {n:b.pages.length,p0:typeof b.pages[0]==='string'&&b.pages[0].length>100,lock:!!b.lock,share:b.share&&b.share.code,cat:b.cat||'',tags:(b.tags||[]).join()}});
  ok(after.n===4&&after.p0&&!after.lock&&after.share===code&&after.cat!=='x'&&after.tags!=='pwned','… only the name changes: the pages stay, no lock, the link, category and tags stay hers');
  // her viewer (no account): the same
  const V=await open('Viewer',URL0+'&view='+code);
  ok(await until(()=>V.evaluate(()=>cur&&cur._view&&cur.pages.length===4&&!cur.lock&&!cur.cat),20000),'someone looking at the link (no account) gets the name, never a lock or the pages from the “cover”');

  // ======== 4) a shared notebook: taken out = can't come back with the link
  const tc=await A.evaluate(async()=>{const b=mk('Team book',data.length,'p');data.push(b);persist();await teamStart(b);return b.share.code});
  const lk=await A.evaluate(c=>SHS[c].doc.lk,tc);
  ok(await fx(M,"await F.updateDoc(F.doc(db,'shares',arg.c),{['mem.'+me]:'Mallory',j:arg.k})",{c:tc,k:lk})==='ok','Mallory joins Ana’s shared notebook with the link');
  await A.evaluate(([c,u])=>{const b=data.find(x=>x.share&&x.share.code===c);teamRemove(b,u,'Mallory')},[tc,mid]);
  await A.waitForSelector('#lockd:not(.hidden) .btn.danger');await A.click('#lockc .btn.danger');
  ok(await until(async()=>{const f=await get('shares/'+tc);return f&&!(f.fields.mem.mapValue.fields||{})[mid]&&f.fields.out&&f.fields.out.mapValue.fields[mid]},15000),'Ana takes her out (Remove): out of mem, and marked as taken out');
  ok(await fx(M,"await F.updateDoc(F.doc(db,'shares',arg.c),{['mem.'+me]:'Mallory',j:arg.k})",{c:tc,k:lk})==='permission-denied','Mallory tries the same link again – refused (before: she was back in at once)');
  ok(await fx(M,"await F.setDoc(F.doc(db,'shares',arg,'r','p~0'),{h:'x',n:1,i:0,d:'{}'})",tc)==='permission-denied','… and she can’t write in it');
  // an email invitation from Ana still lets her back (Ana decided it)
  await A.evaluate(()=>dirTouch());await M.evaluate(()=>{lsSet('sb-dir:'+ACC.user.uid,'');return dirTouch()});
  await until(async()=>{const d=await get('dir/'+hash('mallory@example.com'));return d&&d.fields.p.booleanValue},10000);
  const r=await A.evaluate(c=>teamInviteEmail(data.find(x=>x.share&&x.share.code===c),'mallory@example.com'),tc);
  const ik=await M.evaluate(async c=>{const F=ACC.F,s=await F.getDocs(F.query(F.collection(ACC.db,'invites'),F.where('to','==',ACC.user.uid)));const d=s.docs.find(x=>x.data().code===c);return d&&d.id},tc);
  ok(r.r==='sent'&&ik&&await fx(M,"await F.updateDoc(F.doc(db,'shares',arg.c),{['mem.'+me]:'Mallory',j:arg.k})",{c:tc,k:ik})==='ok','… but when Ana invites her again by email, she can join');

  // ======== 5) is there an account with this email? (only for Pro accounts, who can invite)
  await until(async()=>!!(await get('dir/'+hash('ana@example.com'))),10000);
  ok(await fx(Fr,"await F.getDoc(F.doc(db,'dir',arg))",hash('ana@example.com'))==='permission-denied','Fred (free plan) looks up whether ana@example.com has a Foliet account – refused (before: allowed for anyone)');
  ok(await fx(Fr,"await F.getDoc(F.doc(db,'dir',arg))",hash('nobody@example.com'))==='permission-denied','… an email with no account looks the same (refused) – nothing to learn');
  ok(await fx(M,"await F.getDoc(F.doc(db,'dir',arg))",hash('ana@example.com'))==='ok','a Pro account (inviting to a shared notebook) can look one up');
  ok(await fx(M,"await F.getDocs(F.collection(db,'dir'))")==='permission-denied','… but nobody can list them');
  // the profile: a huge name or sign-in method
  ok(await fx(M,"await F.updateDoc(F.doc(db,'profiles',me),{name:'x'.repeat(5000),seen:F.serverTimestamp()})")==='permission-denied','a 5000-character name in her profile (the admin panel loads every profile) – refused');
  ok(await fx(M,"await F.updateDoc(F.doc(db,'profiles',me),{via:'y'.repeat(500),seen:F.serverTimestamp()})")==='permission-denied','… a 500-character sign-in method – refused');
  ok(await fx(M,"await F.updateDoc(F.doc(db,'profiles',me),{name:arg,seen:F.serverTimestamp()})",XSS)==='ok','(a short name with HTML in it is just text – allowed, for the next checks)');

  // ======== 6) HTML/script in names and texts: shown as text, never run
  // the invitation window: Mallory's own shared notebook, an invitation to Ana with HTML in the name and a picture from another site
  const mc=await M.evaluate(async x=>{const b=mk(x,data.length,'p');data.push(b);persist();await teamStart(b);return b.share.code},XSS);
  ok(await fx(M,"await F.setDoc(F.doc(db,'invites','Evil'+Date.now()+'abcdefgh'),{code:arg.c,fu:me,from:arg.x,title:arg.x,cov:'http://localhost:5236/track.png?who=ana',o:'p',to:arg.a,te:'ana@example.com',at:F.serverTimestamp()})",{c:mc,x:XSS,a:aid})==='ok','Mallory sends Ana an invitation with HTML in her name and a picture from another site');
  await A.evaluate(()=>{if(cur)closeBook()});
  await A.waitForSelector('#lockc.invd',{timeout:20000});await A.waitForTimeout(800);
  const iv=await A.evaluate(()=>({x:window.__x,t:$('#lockc').innerText,csp:window.__csp.join('|'),imgs:document.querySelectorAll('#lockc img').length}));
  ok(iv.x===undefined&&iv.t.includes('<img src=x onerror=')&&iv.imgs===1,'Ana’s invitation window shows the name as plain text – the script doesn’t run');
  ok(/img-src http:\/\/localhost:5236\/track\.png/.test(iv.csp),'… and the picture from another site is blocked (the CSP) – Mallory doesn’t learn when Ana looked, or her IP address');
  await A.click('#inv-no');await A.waitForTimeout(400);
  // a live link with HTML in its name
  const mv=await M.evaluate(async x=>{const b=mk(x,data.length,'p');data.push(b);persist();return shareStart(b)},XSS);
  await until(async()=>{const f=await get('shares/'+mv);return f&&f.fields.m.mapValue.fields&&f.fields.m.mapValue.fields.meta},20000);
  const V2=await open('Viewer2',URL0+'&view='+mv);
  await V2.waitForFunction(()=>cur&&cur._view,null,{timeout:20000});await V2.waitForTimeout(800);
  ok(await V2.evaluate(x=>window.__x===undefined&&$('#btitle').value===x&&document.title.includes('<img'),XSS),'a live link named with HTML: the viewer shows the name as text, nothing runs');
  // an invite link (☰ → Invite friends) with HTML as the inviter's name
  await admin('refcodes/evil77',{fields:{u:S(mid),n:S(XSS),at:T(Date.now())}});
  const R=await open('Invited',URL0+'&ref=evil77');
  await R.waitForSelector('#acc-ref:not(.hidden)',{timeout:20000});await R.waitForTimeout(500);
  ok(await R.evaluate(()=>window.__x===undefined&&$('#acc-ref').textContent.includes('<img src=x')),'an invite link with HTML as the name: the sign-in screen shows it as text');
  // the admin panel: feedback, a survey answer and a profile name with HTML
  const fb=await fx(M,"await F.setDoc(F.doc(F.collection(db,'feedback')),{uid:me,email:'mallory@example.com',type:'problem',text:arg,reply:true,rto:'mallory@example.com',os:'x',ver:'x',w:1,at:F.serverTimestamp()})",XSS+' <script>window.__x=2</script>');
  ok(fb==='ok','Mallory sends feedback with HTML and a script in it'+(fb==='ok'?'':' ('+fb+')'));
  await admin('survey/'+mid,{fields:{src:S('other'),other:S(XSS),at:T(Date.now())}});
  await admin('admins/'+aid,{fields:{note:S('test')}});await A.evaluate(()=>checkAdmin(ACC.user));await A.waitForTimeout(500);
  await A.click('#menub');await A.click('#madm');await A.waitForSelector('.acats',{timeout:15000});
  const tabs=await A.evaluate(()=>[...document.querySelectorAll('.acats button')].map(b=>b.textContent));
  for(const t of tabs){await A.click('.acats >> text='+t);await A.waitForTimeout(150)}
  await A.fill('#adm-q','mallory');await A.waitForTimeout(500);
  const ad=await A.evaluate(()=>({x:window.__x,t:document.querySelector('#adm-body').textContent}));
  ok(ad.x===undefined&&ad.t.includes('<script>window.__x=2</script>')&&ad.t.includes('<img src=x onerror='),'the admin panel (every category): the feedback, the “Somewhere else” answer and the name show as text – nothing runs');

  // ======== 7) pictures from another site, anywhere in the app
  const cs=await A.evaluate(async()=>{window.__csp=[];const im=new Image();im.src='http://localhost:5236/pixel.gif?ana';const d=document.createElement('div');d.style.backgroundImage='url(http://localhost:5236/bg.png)';document.body.append(d);getComputedStyle(d).backgroundImage;
    const v=document.createElement('video');v.src='http://localhost:5236/v.mp4';document.body.append(v);await new Promise(r=>setTimeout(r,600));d.remove();v.remove();return window.__csp.join('|')});
  ok(/img-src http:\/\/localhost:5236\/pixel\.gif/.test(cs)&&/media-src http:\/\/localhost:5236\/v\.mp4/.test(cs),'a picture or a video from another site is blocked everywhere in the app (a page, a sticker, a cover from someone else)');
  ok(await A.evaluate(async()=>{const im=new Image();im.src='favicon.svg';await im.decode();const k=new Image();k.src='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="2" height="2"/>');await k.decode();return im.width>0&&k.width>0}),'… Foliet’s own pictures and data: pictures still work');

  const errs=all.flatMap(p=>p.errs).filter(e=>!/permission|Missing or insufficient|offline|network|Failed to fetch/i.test(e));
  ok(!errs.length,'no errors in the pages'+(errs.length?': '+errs.slice(0,3).join(' | '):''));
  console.log(fails?'\n'+fails+' FAILED':'\nALL PASSED');
  await br.close();process.exit(fails?1:0);
})().catch(e=>{console.error('ERR',e);process.exit(1)});
