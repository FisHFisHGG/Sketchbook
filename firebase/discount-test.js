// A discount code saved on the account: typed in the account window, it is saved (disc/{uid}); the Pro window then shows
// the lower price with the buy buttons, the account window shows it, and so does the landing page's Pro card.
// At checkout the code's Stripe promotion code (codes/{COD}.sp, set in the admin panel) is applied.
// Stripe isn't connected in the emulator: the test plays the extension's part (it adds the checkout url, the stripeRole claim).
// How to run (from this folder, with Java installed):
//   npm i --no-save playwright firebase-tools
//   npx firebase emulators:exec --only auth,firestore --project sketchbook-b1de1 "node discount-test.js"
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const SITE=path.join(__dirname,'..'),PID='sketchbook-b1de1',DB='http://127.0.0.1:8080/v1/projects/'+PID+'/databases/(default)/documents';
const mime={'.html':'text/html','.js':'text/javascript','.png':'image/png','.svg':'image/svg+xml','.webmanifest':'application/manifest+json','.woff2':'font/woff2'};
const answerSurvey=async(p,v='youtube')=>{try{await p.waitForSelector('#srv',{timeout:4000})}catch(e){return false}await p.click('#srv .srv-opt[data-v="'+v+'"]');await p.click('#srv .btn');await p.waitForSelector('#srv',{state:'detached'});await answerSetup(p);return true};
const answerSetup=async(p,st='0')=>{try{await p.waitForSelector('#setup',{timeout:5000})}catch(e){return false}await p.click('#setup .su-yn [data-v="'+st+'"]');await p.click('#su-go');await p.waitForSelector('#setup',{state:'detached'});return true}; // the first-run window (theme, font, usage statistics)
let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
const admin=(p,body,method='PATCH')=>fetch(DB+'/'+p,{method,headers:{Authorization:'Bearer owner','Content-Type':'application/json'},body:body&&JSON.stringify(body)});
const getDoc=async p=>{const r=await admin(p,null,'GET');return r.status===200?(await r.json()).fields:null};
const claim=(uid,c)=>fetch('http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/projects/'+PID+'/accounts:update',{method:'POST',headers:{Authorization:'Bearer owner','Content-Type':'application/json'},body:JSON.stringify({localId:uid,customAttributes:JSON.stringify(c)})});
const code=(id,f)=>admin('codes/'+id,{fields:{kind:{stringValue:'off'},pct:{integerValue:String(f.pct)},for:{stringValue:f.for},dur:{stringValue:f.dur},max:{integerValue:'10'},used:{integerValue:'0'},active:{booleanValue:true},note:{stringValue:''},...(f.sp?{sp:{stringValue:f.sp}}:{})}});
(async()=>{
  // the whole site, at / (the landing page) and /app/ – the same origin, like the real site
  const PUBLIC=['index.html','privacy.html','terms.html','404.html','og.png'];
  require('http').createServer((q,res)=>{let f=decodeURIComponent(new URL(q.url,'http://x').pathname).slice(1);if(f===''||f.endsWith('/'))f+='index.html';
    const full=path.join(SITE,f);const okf=(PUBLIC.includes(f)||f.startsWith('app/'))&&full.startsWith(SITE)&&fs.existsSync(full)&&fs.statSync(full).isFile();
    if(okf){res.writeHead(200,{'Content-Type':mime[path.extname(full)]||'application/octet-stream'});res.end(fs.readFileSync(full))}else{res.writeHead(404);res.end('nf')}}).listen(5194,'127.0.0.1');
  const b=await chromium.launch();
  const HOST='http://127.0.0.1:5194/',URL0=HOST+'app/?emu=127.0.0.1';
  const ctxOf=async(vp)=>{const ctx=await b.newContext({viewport:vp||{width:1100,height:820}});await ctx.addInitScript(()=>{try{localStorage.setItem('sb-tour','99')}catch(e){}});await ctx.route(u=>u.hostname!=='127.0.0.1',r=>r.abort());await ctx.grantPermissions(['clipboard-read','clipboard-write'],{origin:HOST.slice(0,-1)});return ctx};
  const open=async(ctx,name,url)=>{const p=await ctx.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(name+': '+e.message));await p.goto(url||URL0);return p};
  const ready=p=>p.waitForFunction(()=>ACC.libUid&&!ACC.gate&&data.length,null,{timeout:20000});
  const signUp=async(p,em)=>{await p.waitForSelector('#a-em',{timeout:15000});await p.click('.btn2');await p.fill('#a-em',em);await p.fill('#a-pw','secret123');await p.click('#acc-body button[type=submit]');await ready(p);await answerSurvey(p);await p.waitForTimeout(500)};
  const reload=async p=>{await p.reload();await ready(p);await p.waitForTimeout(1500)};
  const sessions=async uid=>{const j=await (await admin('customers/'+uid+'/checkout_sessions',null,'GET')).json();return (j.documents||[]).map(d=>({name:d.name,f:d.fields}))};
  const upInfo=p=>p.evaluate(()=>({open:!$('#up').classList.contains('hidden'),disc:$('#updisc').classList.contains('hidden')?'':$('#updisc').textContent,
    price:$('#up .upp').textContent,old:[...$('#up .upp').querySelectorAll('s')].map(s=>s.textContent),note:$('#up .upn').classList.contains('hidden')?'':$('#up .upn').textContent,
    btns:$('#upbuy').classList.contains('hidden')?[]:[...document.querySelectorAll('#upbuy .upb')].map(x=>x.textContent),msg:($('#upbuy .off-msg')||{}).textContent||''}));

  // ---- the admin makes a discount code, with its Stripe promotion code ID
  const CA=await ctxOf(),A=await open(CA,'A');await signUp(A,'boss-d@example.com');
  const aid=await A.evaluate(()=>ACC.user.uid);await admin('admins/'+aid,{fields:{note:{stringValue:'test'}}});
  await A.evaluate(()=>checkAdmin(ACC.user));await A.waitForTimeout(400);
  await A.click('#menub');await A.click('#madm');await A.waitForSelector('.acats',{timeout:15000});await A.click('.acats >> text=Codes & discounts');
  ok(await A.evaluate(()=>$('#adm-sp').closest('label').classList.contains('hidden')),'admin: the “Stripe promotion code ID” field is hidden for a Pro code');
  await A.selectOption('#adm-kind','off');
  ok(await A.evaluate(()=>!$('#adm-sp').closest('label').classList.contains('hidden')),'… and shown for a discount code');
  await A.fill('#adm-cf input[placeholder="CODE"]','SAVE20');await A.fill('#adm-pct','20');await A.selectOption('#adm-for','pro-y');await A.selectOption('#adm-dur','once');await A.fill('#adm-max','10');
  await A.fill('#adm-sp','abc');await A.click('#adm-cf >> text=Create code');await A.waitForTimeout(500);
  ok(await A.evaluate(()=>/starts with promo_/.test($('#adm-cf .cmsg').textContent))&&!(await getDoc('codes/SAVE20')),'a wrong Stripe ID is refused (“starts with promo_”)');
  await A.fill('#adm-sp','promo_Test1234');await A.click('#adm-cf >> text=Create code');await A.waitForSelector('#adm-codes >> text=SAVE20',{timeout:10000});
  const sd=await getDoc('codes/SAVE20');
  ok(sd&&sd.sp.stringValue==='promo_Test1234'&&sd.pct.integerValue==='20'&&sd.for.stringValue==='pro-y'&&await A.evaluate(()=>/SAVE20.*20% off Pro yearly – the first payment · Stripe promo_Test1234/.test($('#adm-codes').textContent)),'code SAVE20: 20% off Pro yearly, with its Stripe ID (shown in the list)');
  await code('ALL30',{pct:30,for:'pro',dur:'ever'});await code('STORE10',{pct:10,for:'store',dur:'once'});
  await admin('codes/GIFT-1M',{fields:{kind:{stringValue:'pro'},days:{integerValue:'30'},max:{integerValue:'5'},used:{integerValue:'0'},active:{booleanValue:true},note:{stringValue:''}}});
  await A.click('#adm-x').catch(()=>{});await A.evaluate(()=>{const x=$('#adm');if(x)x.classList.add('hidden')});
  await A.evaluate(()=>openAdmin());await A.waitForSelector('.acats',{timeout:15000});await A.click('.acats >> text=Codes & discounts');await A.waitForSelector('#adm-codes >> text=ALL30',{timeout:10000});
  ok(await A.evaluate(()=>/ALL30.*no Stripe ID yet/.test($('#adm-codes').textContent)),'a code without a Stripe ID says “no Stripe ID yet”');
  const row=A.locator('#adm-codes > div',{hasText:'ALL30'}).first();
  ok(await row.locator('.asp').isVisible()&&!(await A.locator('#adm-codes > div',{hasText:'GIFT-1M'}).first().locator('.asp').isVisible()),'… with a “Stripe ID” button (only on discount codes)');
  await row.locator('.asp').click();await A.waitForSelector('#nm-in');await A.fill('#nm-in','promo_All30xyz');await A.click('#lockc .btn:not(.sec)');await A.waitForTimeout(800);
  ok((await getDoc('codes/ALL30')).sp.stringValue==='promo_All30xyz','“Stripe ID” saves it on the code');
  await A.locator('#adm-codes > div',{hasText:'ALL30'}).first().locator('.asp').click();await A.waitForSelector('#nm-in');await A.fill('#nm-in','');await A.click('#lockc .btn:not(.sec)');await A.waitForTimeout(800);
  ok(!(await getDoc('codes/ALL30')).sp,'… and emptying it takes it away');
  await A.evaluate(()=>{const x=$('#adm');if(x)x.classList.add('hidden')});

  // ---- Bea types SAVE20 in the account window (payments not on yet)
  const CB=await ctxOf(),B=await open(CB,'B');await signUp(B,'bea-d@example.com');const bid=await B.evaluate(()=>ACC.user.uid);
  await B.click('#menub');await B.click('#accb');await B.waitForSelector('#a-code');await B.fill('#a-code','save20');await B.click('.codebox .btn');
  await B.waitForFunction(()=>!$('#up').classList.contains('hidden'),null,{timeout:10000}).catch(()=>{});
  let u=await upInfo(B);
  ok(u.open&&await B.evaluate(()=>$('#acct').classList.contains('hidden')),'Bea types SAVE20: the account window closes and the Pro window opens');
  ok(/Your code SAVE20/.test(u.disc)&&/20% off Pro yearly – the first payment/.test(u.disc),'… with her code: “🎟️ Your code SAVE20 · 20% off Pro yearly – the first payment”');
  ok(u.old.join()==='€29.99'&&/€4\.99 a month or €29\.99 €23\.99 a year/.test(u.price),'… the yearly price crossed out, €23.99 instead, the monthly one as it was ('+u.price+')');
  ok(u.btns.length===2&&/^€4\.99 a month/.test(u.btns[0])&&/€29\.99 €23\.99 your first year/.test(u.btns[1])&&/then €29\.99 a year · 20% off with your code/.test(u.btns[1]),'… and the buy buttons: “€29.99 €23.99 your first year – then €29.99 a year · 20% off with your code” ('+u.btns.join(' | ')+')');
  ok(/isn’t on sale yet\. Your discount is saved on your account/.test(u.note),'… and a note: Pro isn’t on sale yet, the discount is saved on her account');
  ok(await B.evaluate(()=>/discount is saved on your account/.test($('#up').textContent)),'… and the message at the top says it is saved');
  const dd=await getDoc('disc/'+bid),cu=await getDoc('codes/SAVE20'),rd=await getDoc('redeem/'+bid+'_SAVE20');
  ok(dd&&dd.code.stringValue==='SAVE20'&&dd.pct.integerValue==='20'&&dd.for.stringValue==='pro-y'&&dd.dur.stringValue==='once'&&cu.used.integerValue==='1'&&!!rd,'saved on her account (disc), one use counted on the code, the redeem record written');
  await B.locator('#upbuy .upb').nth(1).click();await B.waitForTimeout(400);
  ok(/Pro goes on sale very soon\. Your 20% discount is saved on your account/.test((await upInfo(B)).msg),'a click on it: “Pro goes on sale very soon. Your 20% discount is saved…”');
  ok(await B.evaluate(u=>{const d=JSON.parse(localStorage.getItem('sb-disc'));return d.u===u&&d.code==='SAVE20'&&d.pct===20},bid),'kept on the device too (for the landing page and offline)');
  await B.evaluate(()=>$('#up').classList.add('hidden'));
  // the account window shows it
  await B.click('#menub');await B.click('#accb');await B.waitForSelector('#acc-disc');
  ok(await B.evaluate(()=>/Discount\s*20% off · SAVE20/.test($('#acc-body').textContent)&&/20% off Pro yearly – the first payment\./.test($('.acc-disc').textContent)),'the account window: “Discount 20% off · SAVE20” and what it gives');
  await B.click('#acc-disc');await B.waitForTimeout(300);u=await upInfo(B);
  ok(u.open&&/SAVE20/.test(u.disc)&&await B.evaluate(()=>$('#acct').classList.contains('hidden')),'“See your price ›” opens the Pro window with it');
  await B.evaluate(()=>$('#up').classList.add('hidden'));
  // after a reload it is still there (from the cloud)
  await B.evaluate(()=>localStorage.setItem('sb-disc',''));await reload(B);
  await B.evaluate(()=>upsell(''));await B.waitForTimeout(1200);u=await upInfo(B);
  ok(/SAVE20/.test(u.disc)&&/€23\.99/.test(u.price),'after a reload (and without the copy on the device) the Pro window still shows it – from her account');
  await B.evaluate(()=>$('#up').classList.add('hidden'));
  // typing it again
  const again=await B.evaluate(()=>redeemCode('SAVE20'));
  ok(!again.ok&&/already saved on your account/.test(again.msg),'typing it again: “This code is already saved on your account…”');
  // the rules: no fake discount, no second use, not from another kind of code
  const rules=await B.evaluate(async uid=>{const F=ACC.F,db=ACC.db,r={};const t=p=>p.then(()=>'ok',e=>e.code);
    r.alone=await t(F.setDoc(F.doc(db,'disc',uid),{code:'ALL30',pct:30,for:'pro',dur:'ever',at:F.serverTimestamp()}));
    const fake=F.writeBatch(db);fake.update(F.doc(db,'codes','ALL30'),{used:1});fake.set(F.doc(db,'redeem',uid+'_ALL30'),{uid,code:'ALL30',at:F.serverTimestamp()});fake.set(F.doc(db,'disc',uid),{code:'ALL30',pct:90,for:'pro',dur:'ever',at:F.serverTimestamp()});r.pct=await t(fake.commit());
    const twice=F.writeBatch(db);twice.update(F.doc(db,'codes','SAVE20'),{used:2});twice.set(F.doc(db,'redeem',uid+'_SAVE20'),{uid,code:'SAVE20',at:F.serverTimestamp()});twice.set(F.doc(db,'disc',uid),{code:'SAVE20',pct:20,for:'pro-y',dur:'once',at:F.serverTimestamp()});r.twice=await t(twice.commit());
    const pro=F.writeBatch(db);pro.update(F.doc(db,'codes','GIFT-1M'),{used:1});pro.set(F.doc(db,'redeem',uid+'_GIFT-1M'),{uid,code:'GIFT-1M',at:F.serverTimestamp()});pro.set(F.doc(db,'disc',uid),{code:'GIFT-1M',pct:30,for:'pro',dur:'once',at:F.serverTimestamp()});r.pro=await t(pro.commit());
    r.other=await t(F.getDoc(F.doc(db,'disc','someone-else')));
    return r},bid);
  ok(rules.alone==='permission-denied'&&rules.pct==='permission-denied'&&rules.twice==='permission-denied'&&rules.pro==='permission-denied'&&rules.other==='permission-denied','rules: no discount without using a code, no other percent, no second use, not from a Pro code, nobody reads another account’s ('+JSON.stringify(rules)+')');
  ok((await getDoc('codes/ALL30')).used.integerValue==='0'&&(await getDoc('disc/'+bid)).code.stringValue==='SAVE20','… nothing changed');

  // ---- the landing page shows it (the account signed in last on this device)
  const L=await B.context().newPage();L.errs=[];L.on('pageerror',e=>L.errs.push('landing: '+e.message));await L.goto(HOST);await L.waitForTimeout(400);
  const lp=()=>L.evaluate(()=>({pp:$('#pp').textContent,old:($('#pp s')||{}).textContent||'',pe:$('#pe').textContent,pd:$('#pdisc').hidden?'':$('#pdisc').textContent,btn:$('#pbtn').textContent,on:!$('#pbtn').disabled}));
  let l=await lp();
  ok(l.old==='€29.99'&&l.pp==='€29.99€23.99'&&l.pe==='Your first year, then €29.99 a year.'&&/Your code SAVE20: 20% off/.test(l.pd)&&l.btn==='Use your discount'&&l.on,'landing → Pro: €29.99 crossed out, €23.99, “Your first year, then €29.99 a year.”, “🎟️ Your code SAVE20: 20% off”, “Use your discount” ('+JSON.stringify(l)+')');
  await L.click('#b-month');l=await lp();
  ok(l.pp==='€4.99'&&!l.pd&&!l.on&&l.btn==='Pro is coming soon','… monthly: her code is for the yearly plan only, so the usual price');
  await L.click('#b-year');let went='';L.on('request',r=>{if(r.isNavigationRequest()&&!went)went=r.url()});
  await L.click('#pbtn');await L.waitForTimeout(800);
  ok(/\/app\/\?pro=buy$/.test(went),'“Use your discount” goes to the app (app/?pro=buy) ('+went+')');
  await L.goto(URL0+'&pro=buy');await ready(L);await L.waitForFunction(()=>!$('#up').classList.contains('hidden'),null,{timeout:10000}).catch(()=>{});
  u=await upInfo(L);ok(u.open&&/SAVE20/.test(u.disc)&&!/pro=buy/.test(await L.evaluate(()=>location.search)),'… which opens the Pro window with her price (and tidies the address)');
  await L.goto(HOST);await L.evaluate(()=>localStorage.setItem('sb-last-uid','someone-else'));await L.reload();await L.waitForTimeout(300);l=await lp();
  ok(l.pp==='€29.99'&&!l.pd&&!l.on,'if another account signed in last on the device, the landing page doesn’t show her code');
  await L.evaluate(u=>localStorage.setItem('sb-last-uid',u),bid);await L.close();

  // ---- a phone: the Pro window with the code fits
  for(const w of [390,360]){
    await B.setViewportSize({width:w,height:780});await B.evaluate(()=>upsell(''));await B.waitForTimeout(500);
    const fit=await B.evaluate(()=>{const c=$('#up').firstElementChild,r=c.getBoundingClientRect(),W=innerWidth;const outs=[...c.querySelectorAll('#updisc,.upp,.upb,.upb *')].filter(e=>{const q=e.getBoundingClientRect();return q.width&&(q.left<-1||q.right>W+1)}).length;
      return {outs,card:r.left>=-1&&r.right<=W+1,scroll:document.documentElement.scrollWidth<=W}});
    ok(fit.outs===0&&fit.card&&fit.scroll,'phone '+w+' px: the Pro window with the code fits ('+JSON.stringify(fit)+')');
    await B.evaluate(()=>$('#up').classList.add('hidden'));
  }
  await B.setViewportSize({width:1100,height:820});

  // ---- payments on: checkout applies the Stripe promotion code
  await admin('config/public',{fields:{pay:{mapValue:{fields:{on:{booleanValue:true},month:{stringValue:'price_m'},year:{stringValue:'price_y'}}}}}});
  await reload(B);await B.evaluate(()=>{window._went='';window.goTo=u=>{window._went=u}});
  await B.evaluate(()=>loadPublic&&loadPublic(true));await B.waitForTimeout(500);
  await B.evaluate(()=>upsell(''));await B.waitForTimeout(800);u=await upInfo(B);
  ok(u.btns.length===2&&/€23\.99 your first year/.test(u.btns[1])&&!u.note,'payments on: the Pro window has the same buttons (no “not on sale” note)');
  await B.locator('#upbuy .upb').nth(1).click();
  let ss=[];for(let i=0;i<30&&!ss.length;i++){await B.waitForTimeout(200);ss=await sessions(bid)}
  ok(ss.length===1&&ss[0].f.price.stringValue==='price_y'&&ss[0].f.promotion_code&&ss[0].f.promotion_code.stringValue==='promo_Test1234'&&!ss[0].f.allow_promotion_codes,'Bea pays the yearly plan: checkout gets her code’s Stripe promotion code (promo_Test1234)');
  await admin(ss[0].name.split('/documents/')[1],{fields:{...ss[0].f,url:{stringValue:'https://checkout.stripe.test/b'}}});
  await B.waitForFunction(()=>window._went,null,{timeout:10000}).catch(()=>{});
  ok(await B.evaluate(()=>window._went==='https://checkout.stripe.test/b'),'… and she goes to the payment page');
  await B.evaluate(()=>{window._went='';$('#up').classList.add('hidden');upsell('')});await B.waitForTimeout(400);
  await B.locator('#upbuy .upb').nth(0).click();
  ss=[];for(let i=0;i<30&&ss.length<2;i++){await B.waitForTimeout(200);ss=await sessions(bid)}
  const sm=ss.find(s=>s.f.price.stringValue==='price_m');
  ok(sm&&!sm.f.promotion_code&&sm.f.allow_promotion_codes&&sm.f.allow_promotion_codes.booleanValue===true,'the monthly plan (her code is only for yearly): the usual checkout');

  // ---- Cris: a code for any Pro plan, every payment, without a Stripe ID yet
  const CC=await ctxOf(),C=await open(CC,'C');await signUp(C,'cris-d@example.com');const cid=await C.evaluate(()=>ACC.user.uid);
  await C.evaluate(()=>{window._went='';window.goTo=u=>{window._went=u}});
  await C.click('#menub');await C.click('#accb');await C.waitForSelector('#a-code');await C.fill('#a-code','all30');await C.click('.codebox .btn');
  await C.waitForFunction(()=>!$('#up').classList.contains('hidden'),null,{timeout:10000}).catch(()=>{});u=await upInfo(C);
  if(!u.open)console.log('  (Cris: '+await C.evaluate(()=>JSON.stringify({m:($('.codebox .cmsg')||{}).textContent,acct:!$('#acct').classList.contains('hidden'),D:DISC,dlg:[...document.querySelectorAll('[role=dialog]:not(.hidden),[aria-modal=true]')].map(x=>x.id)}))+')');
  ok(/30% off Pro \(monthly or yearly\) – every payment/.test(u.disc)&&u.old.join()==='€4.99,€29.99'&&/€3\.49 a month/.test(u.btns[0])&&/€20\.99 a year/.test(u.btns[1]),'Cris types ALL30 (30% off any Pro plan, every payment): both prices lower – €3.49 a month, €20.99 a year ('+u.btns.join(' | ')+')');
  await C.locator('#upbuy .upb').nth(0).click();
  ss=[];for(let i=0;i<30&&!ss.length;i++){await C.waitForTimeout(200);ss=await sessions(cid)}
  const cm=await C.evaluate(()=>$('#upbuy .off-msg').textContent),clip=await C.evaluate(()=>navigator.clipboard.readText().catch(()=>''));
  ok(ss.length===1&&ss[0].f.price.stringValue==='price_m'&&ss[0].f.allow_promotion_codes&&ss[0].f.allow_promotion_codes.booleanValue===true,'without a Stripe ID: the payment page lets her add a code');
  ok(/Your code ALL30 is copied – add it on the payment page/.test(cm)&&clip==='ALL30','… and the app copies her code and says so ("'+cm+'")');
  // a code for the Store: saved, but the Pro window has no discount
  await C.evaluate(()=>$('#up').classList.add('hidden'));
  await C.click('#menub');await C.click('#accb');await C.waitForSelector('#a-code');await C.fill('#a-code','store10');await C.click('.codebox .btn');await C.waitForTimeout(1500);
  ok(await C.evaluate(()=>$('#up').classList.contains('hidden')&&/10% off Store items/.test($('#acc-body').textContent)&&!$('#acc-disc')),'a Store code (STORE10): saved and shown in the account window, no Pro price');
  ok((await getDoc('disc/'+cid)).code.stringValue==='STORE10','… it replaces the one before');
  await C.evaluate(()=>{$('#acct').classList.add('hidden');upsell('')});await C.waitForTimeout(400);u=await upInfo(C);
  ok(!u.disc&&!u.old.length,'… and the Pro window shows the usual prices');
  await C.evaluate(()=>$('#up').classList.add('hidden'));
  // your data (GDPR)
  const rec=await C.evaluate(()=>myRecords());
  ok(rec.discount&&rec.discount.code==='STORE10','“Download my data” has the saved discount');
  await C.click('#menub');await C.click('#accb');await C.click('.acc-legal >> text=Delete my account');await C.waitForSelector('#del-pw');
  await C.fill('#del-pw','secret123');await C.click('#lockc .btn.danger');await C.waitForFunction(()=>!ACC.user,null,{timeout:20000}).catch(()=>{});await C.waitForTimeout(800);
  ok(!(await getDoc('disc/'+cid))&&await C.evaluate(()=>!localStorage.getItem('sb-disc')),'“Delete my account” removes it');

  // ---- Bea pays: Pro (Stripe's role) uses the discount up
  await claim(bid,{stripeRole:'pro'});await reload(B);await B.waitForFunction(()=>ACC.pro,null,{timeout:15000}).catch(()=>{});
  await B.evaluate(()=>loadDisc(true));await B.waitForTimeout(800);
  ok(!(await getDoc('disc/'+bid))&&await B.evaluate(()=>!DISC&&!localStorage.getItem('sb-disc')),'once Bea has Pro, the discount is used up (taken off her account)');

  for(const p of [A,B,C])p.errs.forEach(e=>console.log('  ERR',e));
  console.log(fails?fails+' FAILED':'ALL PASSED');await b.close();process.exit(fails?1:0);
})().catch(e=>{console.error(e);process.exit(1)});
