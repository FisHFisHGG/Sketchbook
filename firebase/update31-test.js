// Update 31: Invite friends (referral). Your invite link; a friend who opens it sees “Ana invited you” when signing up,
// then “You were invited by Ana” with 7 days of Pro free (a card on Stripe's page – a trial); once a friend really pays
// (after the free week), it counts. 3 paying friends → 1 month of Pro, 10 → 1 year. The rules keep it honest.
// Stripe isn't connected in the emulator: the test plays the extension's part (the subscription, the stripeRole claim).
// How to run (from this folder, with Java installed):
//   npm i --no-save playwright firebase-tools
//   npx firebase emulators:exec --only auth,firestore --project sketchbook-b1de1 "node update31-test.js"
const {chromium}=require('playwright');const fs=require('fs'),path=require('path'),crypto=require('crypto');
const SITE=path.join(__dirname,'..'),PID='sketchbook-b1de1',DB='http://127.0.0.1:8080/v1/projects/'+PID+'/databases/(default)/documents',SHOTS=process.env.SHOTS||'';
const mime={'.html':'text/html','.js':'text/javascript','.png':'image/png','.svg':'image/svg+xml','.webmanifest':'application/manifest+json','.woff2':'font/woff2','.json':'application/json'};
let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
const shot=async(p,n)=>{if(SHOTS){fs.mkdirSync(SHOTS,{recursive:true});await p.screenshot({path:path.join(SHOTS,n+'.png')})}};
const admin=(p,body,method='PATCH')=>fetch(DB+'/'+p,{method,headers:{Authorization:'Bearer owner','Content-Type':'application/json'},body:body&&JSON.stringify(body)});
const get=async p=>{const r=await admin(p,null,'GET');return r.status===200?(await r.json()).fields||{}:null};
const claim=(uid,c)=>fetch('http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/projects/'+PID+'/accounts:update',{method:'POST',headers:{Authorization:'Bearer owner','Content-Type':'application/json'},body:JSON.stringify({localId:uid,customAttributes:JSON.stringify(c)})});
const sha=s=>crypto.createHash('sha256').update(s).digest('hex');
const sub=(uid,id,status)=>admin('customers/'+uid+'/subscriptions/'+id,{fields:{status:{stringValue:status},created:{integerValue:String(Math.floor(Date.now()/1000))},current_period_end:{integerValue:String(Math.floor(Date.now()/1000)+30*86400)}}});
(async()=>{
  // ---- the landing page, the terms, the privacy policy
  const land=fs.readFileSync(path.join(SITE,'index.html'),'utf8'),terms=fs.readFileSync(path.join(SITE,'terms.html'),'utf8'),priv=fs.readFileSync(path.join(SITE,'privacy.html'),'utf8');
  ok(/Can I get Pro for free\?/.test(land)&&/class="refl"/.test(land)&&/When 3 of them go Pro, you get a month free – when 10 do, a whole year/.test(land),'landing: “Invite friends, get Pro free” under the plans + FAQ “Can I get Pro for free?”');
  ok(/<h2>6\. Invite friends<\/h2>/.test(terms)&&/7 days of Pro free/.test(terms)&&/<h2>9\. Changes and law<\/h2>/.test(terms),'terms: the Invite friends section (7 free days, 3 → 1 month, 10 → 1 year, no cash value)');
  ok(/<tr id="invite">/.test(priv)&&/one-way hashes of their account IDs/.test(priv)&&/Invite friends: until you delete your account/.test(priv),'privacy: what the invite program keeps, and for how long');
  ok(/sb-v70/.test(fs.readFileSync(path.join(SITE,'app','sw.js'),'utf8')),'sw.js: new cache version');

  require('http').createServer((q,res)=>{let f=decodeURIComponent(new URL(q.url,'http://x').pathname);f=path.join(SITE,f);if(f.endsWith(path.sep))f=path.join(f,'index.html');
    if(f.startsWith(SITE)&&fs.existsSync(f)&&fs.statSync(f).isFile()){res.writeHead(200,{'Content-Type':mime[path.extname(f)]||'application/octet-stream'});res.end(fs.readFileSync(f))}else{res.writeHead(404);res.end('nf')}}).listen(5231,'127.0.0.1');
  const b=await chromium.launch();
  const URL0='http://127.0.0.1:5231/app/?emu=127.0.0.1';
  const page=async(name,url,vp)=>{const ctx=await b.newContext({viewport:vp||{width:1100,height:820},...(vp&&vp.width<500?{hasTouch:true,isMobile:true}:{})});
    await ctx.addInitScript(()=>{try{localStorage.setItem('sb-tour','99')}catch(e){}});await ctx.route(u=>u.hostname!=='127.0.0.1',r=>r.abort());
    const p=await ctx.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(name+': '+e.message));if(process.env.DBG)p.on('console',m=>{if(/warn|error/.test(m.type()))console.log('['+name+'] '+m.text())});await p.goto(url||URL0);return p};
  const ready=p=>p.waitForFunction(()=>ACC.libUid&&!ACC.gate&&data.length,null,{timeout:20000});
  const firstRun=async p=>{await p.waitForSelector('#srv',{timeout:8000});await p.click('#srv .srv-opt[data-v="youtube"]');await p.click('#srv .btn');await p.waitForSelector('#srv',{state:'detached'});
    await p.waitForSelector('#setup',{timeout:8000});await p.click('#setup .su-yn [data-v="0"]');await p.click('#su-go');await p.waitForSelector('#setup',{state:'detached'})};
  const signUp=async(p,em)=>{await p.waitForSelector('#a-em',{timeout:15000});await p.click('.btn2');await p.fill('#a-em',em);await p.fill('#a-pw','secret123');await p.click('#acc-body button[type=submit]');await ready(p);await firstRun(p);await p.waitForTimeout(400)};
  const invited=async p=>{try{await p.waitForSelector('#offer[data-k="ref"]',{timeout:20000})}catch(e){ // on a timeout: what the page was waiting for
    console.log('STATE',JSON.stringify(await p.evaluate(()=>({REF,first:!!FIRST.p,ls:localStorage.getItem('sb-ref:'+ACC.user.uid),refin:localStorage.getItem('sb-refin'),pro:ACC.pro,trial:refTrial(),offer:($('#offer')||{}).outerHTML&&$('#offer').dataset.k,
      modal:[...document.querySelectorAll('[aria-modal="true"],#menu')].filter(d=>d.getClientRects().length&&!d.classList.contains('hidden')).map(d=>d.id||d.className),shelf:$('#shelf').classList.contains('hidden'),boot:$('#boot').classList.contains('hidden')}))));throw e}};
  const reload=async p=>{await p.reload();await ready(p);await p.waitForTimeout(1500)};
  const fs2=(p,fn,arg)=>p.evaluate(async([src,arg])=>{const F=ACC.F,db=ACC.db,uid=ACC.user.uid,h=async s=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)))].map(x=>x.toString(16).padStart(2,'0')).join('');
    try{await (eval(src))(F,db,uid,h,arg);return 'ok'}catch(e){return e.code||e.message}},[fn.toString(),arg]); // runs a write in the page, with the page's Firebase – the rules answer

  // ---- 1. Ana makes her invite link
  const A=await page('Ana');await signUp(A,'ana31@example.com');const aid=await A.evaluate(()=>ACC.user.uid);
  await A.click('#menub');
  ok(await A.evaluate(()=>{const m=$('#mref');return !!m&&/Invite friends/.test(m.textContent)&&/Get Pro free/.test(m.textContent)}),'☰ menu: “Invite friends · Get Pro free”');
  await A.click('#mref');await A.waitForSelector('#refd #ref-make',{timeout:8000});
  const w0=await A.evaluate(()=>({h:$('#refd h2').textContent,t:$('#refd').textContent,n:$('#ref-name').value}));
  ok(w0.h==='Invite friends, get Pro free'&&/When 3 of them pay for Pro, you get 1 month of Pro free – when 10 do, a whole year/.test(w0.t)&&/0 friends pay for Pro/.test(w0.t)&&/3 friends1 month of Pro free/.test(w0.t)&&/10 friends1 year of Pro free/.test(w0.t),'the Invite friends window: what friends get, 3 → 1 month, 10 → 1 year, “0 friends pay for Pro”');
  await shot(A,'invite-first');
  await A.click('#ref-make');await A.waitForTimeout(200);
  ok(await A.evaluate(()=>/Type a name/.test($('#refd .ref-make .off-msg').textContent)),'an empty name: “Type a name, like Ana.”');
  await A.fill('#ref-name','Ana');await A.click('#ref-make');await A.waitForSelector('#ref-url',{timeout:8000});
  const link=await A.evaluate(()=>$('#ref-url').value),code=(link.match(/\?ref=([a-z0-9]+)$/)||[])[1];
  const rc=await get('refcodes/'+code),rs=await get('refstat/'+aid);
  ok(!!code&&link==='http://127.0.0.1:5231/app/?ref='+code&&rc&&rc.u.stringValue===aid&&rc.n.stringValue==='Ana'&&rs&&rs.k.stringValue===code,'“Make my invite link”: <site>/app/?ref=<code>, saved (refcodes + refstat)');
  ok(await A.evaluate(()=>/Friends see: You were invited by Ana/.test($('#refd .ref-nm').textContent)&&!!$('#ref-copy')),'… “Friends see: You were invited by Ana” + Copy');
  await A.click('#ref-chn');await A.waitForSelector('#nm-in');await A.fill('#nm-in','Ana P.');await A.click('#lockc .btn');await A.waitForTimeout(800);
  ok((await get('refcodes/'+code)).n.stringValue==='Ana P.'&&await A.evaluate(()=>/You were invited by Ana P\./.test($('#refd .ref-nm').textContent)),'Change: the name friends see is now “Ana P.”');
  await shot(A,'invite-link');
  await A.keyboard.press('Escape');await A.waitForTimeout(200);
  ok(!(await A.$('#refd')),'Escape closes it');

  // the rules: nobody makes up friends or rewards
  ok(await fs2(A,async(F,db,uid)=>{await F.updateDoc(F.doc(db,'refstat',uid),{c1:F.serverTimestamp()})})==='permission-denied','rules: no reward before 3 paying friends');
  ok(await fs2(A,async(F,db,uid)=>{await F.setDoc(F.doc(db,'pro',uid),{by:'ref',since:F.serverTimestamp(),days:30})})==='permission-denied','rules: no Pro “from inviting friends” without the reward');
  ok(await fs2(A,async(F,db,uid,h,c)=>{const b=F.writeBatch(db);b.set(F.doc(db,'refs',uid),{by:uid,code:c,n:'Ana P.',at:F.serverTimestamp()});b.update(F.doc(db,'refstat',uid),{['jm.'+await h(uid)]:true});await b.commit()},code)==='permission-denied','rules: you can’t invite yourself');
  ok(await fs2(A,async(F,db,uid,h)=>{await F.updateDoc(F.doc(db,'refstat',uid),{['pm.'+await h('someone')]:true})})==='permission-denied','rules: no made-up paying friends');
  ok(await fs2(A,async(F,db,uid,h,c)=>{await F.setDoc(F.doc(db,'refcodes','zzzzzz9'),{u:uid,n:'Ana',at:F.serverTimestamp()})})==='permission-denied','rules: one invite link per account');
  // Ana opens her own link
  await A.goto(URL0+'&ref='+code);await ready(A);
  ok(await A.waitForFunction(()=>/your own invite link/.test($('#sv').textContent),null,{timeout:12000}).then(()=>true,()=>false)&&!(await get('refs/'+aid)),'Ana opens her own link: “That’s your own invite link – send it to your friends.”, nothing saved');

  // ---- 2. Bob opens the link: “Ana P. invited you”, signs up, “You were invited by Ana P.”
  const friend=async(name,em,vp)=>{const p=await page(name,URL0+'&ref='+code,vp);
    await p.waitForSelector('#acc-ref',{timeout:15000});
    const g={t:await p.evaluate(()=>$('#acc-ref').textContent),btn:await p.evaluate(()=>$('#acc-body button[type=submit]').textContent),url:await p.evaluate(()=>location.search)};
    await p.fill('#a-em',em);await p.fill('#a-pw','secret123');await p.click('#acc-body button[type=submit]');await ready(p);await firstRun(p);
    return [p,g]};
  const [B,bg]=await friend('Bob','bob31@example.com');const bid=await B.evaluate(()=>ACC.user.uid);
  ok(/Ana P\. invited you to Foliet\. Create an account and try Pro free for 7 days\./.test(bg.t)&&bg.btn==='Create account'&&!/ref=/.test(bg.url),'the sign-in screen: “🎁 Ana P. invited you to Foliet. Create an account and try Pro free for 7 days.” – ready to create an account (the link leaves the address bar)');
  await invited(B);
  const iw=await B.evaluate(()=>({h:$('#offer h2').textContent,t:$('#offer').textContent,av:$('#offer .ref-av b').textContent,btn:[...document.querySelectorAll('#offer .ref-plans .upb')].map(x=>x.textContent)}));
  ok(iw.h==='You were invited by Ana P.'&&iw.av==='A'&&/Ana P\. invited you to try Foliet Pro – your first 7 days are free/.test(iw.t)&&/Add a card to start\. You pay nothing for 7 days/.test(iw.t),'after the first-run windows: “You were invited by Ana P.” – 7 days free, add a card, nothing to pay for 7 days');
  ok(iw.btn.length===2&&/Start 7 days free.*then €4\.99 a month/.test(iw.btn[0])&&/Start 7 days free – yearly.*then €29\.99 a year · save 50%/.test(iw.btn[1]),'… two plans: 7 days free, then €4.99 a month / €29.99 a year');
  await shot(B,'invited');
  const rb=await get('refs/'+bid),rsa=await get('refstat/'+aid);
  ok(rb&&rb.by.stringValue===aid&&rb.code.stringValue===code&&rb.n.stringValue==='Ana P.'&&rsa.jm.mapValue.fields&&rsa.jm.mapValue.fields[sha(bid)],'saved: refs/{Bob} = invited by Ana; Ana’s jm has Bob’s hashed id (not his id)');
  await B.click('#offer .ref-plans .upb[data-pl="month"]');await B.waitForTimeout(500);
  ok(await B.evaluate(()=>/Pro goes on sale very soon\. Your 7 free days from Ana P\. are saved/.test($('#offer .off-msg').textContent)),'payments not on yet: “Pro goes on sale very soon. Your 7 free days from Ana P. are saved…”');
  await B.click('#offer .fbn-no');await B.waitForTimeout(200);
  await B.evaluate(()=>upsell(''));await B.waitForTimeout(300);
  const up=await B.evaluate(()=>({r:$('#upref').classList.contains('hidden')?'':$('#upref').textContent,btn:[...document.querySelectorAll('#upbuy .upb')].map(x=>x.textContent),n:$('#up .upn').textContent,inv:!$('#upinv').classList.contains('hidden')}));
  ok(/Ana P\.’s invitation: your first 7 days are free/.test(up.r)&&/7 days free.*then €4\.99 a month/.test(up.btn[0])&&/7 days free – yearly/.test(up.btn[1])&&/Your 7 free days are saved on your account/.test(up.n)&&up.inv,'the Pro window: “🎁 Ana P.’s invitation: your first 7 days are free” and the buy buttons start with 7 days free');
  await shot(B,'pro-window-invited');
  await B.click('#upno');
  // payments on: the card page with a 7-day trial
  await admin('config/public',{fields:{pay:{mapValue:{fields:{on:{booleanValue:true},month:{stringValue:'price_m'},year:{stringValue:'price_y'}}}}}});
  await B.evaluate(async()=>{await loadPublic();window.goTo=u=>{window._went=u}});
  await B.evaluate(()=>upsell(''));await B.click('#upbuy .upb >> nth=1');await B.waitForTimeout(1500);
  const ss=await (await admin('customers/'+bid+'/checkout_sessions',null,'GET')).json(),s0=(ss.documents||[])[0];
  ok(s0&&s0.fields.price.stringValue==='price_y'&&s0.fields.trial_period_days.integerValue==='7','payments on: “7 days free – yearly” opens Stripe’s card page with a 7-day trial (trial_period_days 7)');
  await B.evaluate(()=>$('#up').classList.add('hidden'));
  // the rules, for the friend
  ok(await fs2(B,async(F,db,uid)=>{await F.getDoc(F.doc(db,'refstat',(await F.getDoc(F.doc(db,'refs',uid))).data().by))})==='permission-denied','rules: a friend can’t read Ana’s invite numbers');
  ok(await fs2(B,async(F,db,uid,h,a)=>{await F.updateDoc(F.doc(db,'refstat',a),{['jm.'+await h(uid)]:true})},aid)==='permission-denied','rules: a friend joins only once');
  ok(await fs2(B,async(F,db,uid,h,a)=>{const b=F.writeBatch(db);b.update(F.doc(db,'refs',uid),{paid:true,sub:'sub_fake',pa:F.serverTimestamp()});b.update(F.doc(db,'refstat',a),{['pm.'+await h(uid)]:true});await b.commit()},aid)==='permission-denied','rules: “paid” only with a real paid subscription');
  ok(await fs2(B,async(F,db,uid,h,a)=>{await F.updateDoc(F.doc(db,'refstat',a),{c1:F.serverTimestamp()})},aid)==='permission-denied','rules: a friend can’t give Ana a reward');
  ok(await fs2(B,async(F,db,uid)=>{await F.updateDoc(F.doc(db,'refs',uid),{by:'someone-else'})})==='permission-denied','rules: who invited you can’t be changed');
  // the free week (trialing) doesn't count yet; the first real payment does
  await sub(bid,'sub_b','trialing');await claim(bid,{stripeRole:'pro'});await reload(B);
  ok(await B.evaluate(()=>ACC.pro)&&!(await get('refs/'+bid)).paid,'Bob starts the free week (Stripe: trialing): Pro on, not counted yet');
  await sub(bid,'sub_b','active');await reload(B);await B.waitForTimeout(800);
  const rb2=await get('refs/'+bid),rsa2=await get('refstat/'+aid);
  ok(rb2.paid&&rb2.paid.booleanValue===true&&rb2.sub.stringValue==='sub_b'&&rsa2.pm.mapValue.fields&&rsa2.pm.mapValue.fields[sha(bid)],'after the free week Bob pays (active): it counts for Ana (paid + his hashed id in pm)');
  ok(!!(await get('refsub/sub_b')),'… and the subscription is marked as counted (refsub/sub_b)');
  ok(!B.errs.length,'no errors (Bob)'+(B.errs.length?' – '+B.errs.join(' | '):''));

  // ---- 3. Cleo and Dan too; someone who already has Pro isn't invited
  const [C]=await friend('Cleo','cleo31@example.com');const cid=await C.evaluate(()=>ACC.user.uid);await invited(C);
  const [Dn]=await friend('Dan','dan31@example.com',{width:360,height:740});const did=await Dn.evaluate(()=>ACC.user.uid);await invited(Dn);
  ok(await Dn.evaluate(()=>{const c=$('#offer .off-sq').getBoundingClientRect();return c.left>=0&&c.right<=innerWidth&&document.documentElement.scrollWidth<=innerWidth&&[...document.querySelectorAll('#offer .ref-plans .upb')].every(b=>b.scrollWidth<=b.clientWidth+1)}),'360 px phone: “You were invited by …” fits, buttons whole');
  await Dn.waitForTimeout(500);await shot(Dn,'invited-phone');
  const Fr=await page('Frank');await signUp(Fr,'frank31@example.com');const fid=await Fr.evaluate(()=>ACC.user.uid);
  await admin('pro/'+fid,{fields:{by:{stringValue:'admin'},since:{timestampValue:new Date().toISOString()},days:{integerValue:'0'}}});
  await Fr.goto(URL0+'&ref='+code);await ready(Fr);
  ok(await Fr.waitForFunction(()=>/Ana P\. invited you – you already have Pro/.test($('#sv').textContent),null,{timeout:12000}).then(()=>true,()=>false)&&!(await get('refs/'+fid)),'someone with Pro opens the link: “Ana P. invited you – you already have Pro.”, nothing saved');
  ok(await fs2(Fr,async(F,db,uid,h,[a,c])=>{const b=F.writeBatch(db);b.set(F.doc(db,'refs',uid),{by:a,code:c,n:'Ana P.',at:F.serverTimestamp()});b.update(F.doc(db,'refstat',a),{['jm.'+await h(uid)]:true});await b.commit()},[aid,code])==='permission-denied','rules: an account with Pro can’t be counted as invited');
  for(const [P,id,s] of [[C,cid,'sub_c'],[Dn,did,'sub_d']]){await sub(id,s,'active');await claim(id,{stripeRole:'pro'});await reload(P);await P.waitForTimeout(600)}
  const rsa3=await get('refstat/'+aid);
  ok(Object.keys(rsa3.pm.mapValue.fields||{}).length===3&&Object.keys(rsa3.jm.mapValue.fields||{}).length===3,'3 friends joined, 3 pay for Pro');

  // ---- 4. Ana: 3 paying friends → 1 month of Pro
  await reload(A);await A.waitForSelector('#offer[data-k="refwin"]',{timeout:15000});
  const won=await A.evaluate(()=>({h:$('#offer h2').textContent,t:$('#offer').textContent,pro:ACC.pro}));
  const pa=await get('pro/'+aid),rsa4=await get('refstat/'+aid);
  ok(won.h==='3 friends pay for Foliet Pro!'&&/You get 1 month of Pro free – it doesn’t renew and nothing is charged/.test(won.t)&&/You have Pro until/.test(won.t)&&/Invite 10 friends/.test(won.t),'Ana opens Foliet: “3 friends pay for Foliet Pro!” – 1 month of Pro free, until …');
  ok(pa&&pa.by.stringValue==='ref'&&pa.days.integerValue==='30'&&rsa4.c1&&!rsa4.s1&&won.pro,'… pro/{Ana} = 30 days “from inviting friends”, the reward saved once (c1); Ana has Pro');
  await shot(A,'reward-month');
  await A.click('#offer .btn');await A.waitForSelector('#refd .ref-prog',{timeout:8000});
  const w1=await A.evaluate(()=>$('#refd').textContent);
  ok(/3 friends pay for Pro/.test(w1)&&/✓ 1 month of Pro – yours/.test(w1)&&/3 friends joined · 3 pay for Pro/.test(w1)&&/10 friends1 year of Pro free/.test(w1),'“Invite more friends” → the window: 3 pay, ✓ 1 month of Pro – yours, 3 joined · 3 pay');
  await shot(A,'invite-progress');
  await A.keyboard.press('Escape');
  ok(await fs2(A,async(F,db,uid)=>{const b=F.writeBatch(db);b.update(F.doc(db,'refstat',uid),{c1:F.serverTimestamp()});b.update(F.doc(db,'pro',uid),{days:60});await b.commit()})==='permission-denied','rules: the month comes only once');
  await A.evaluate(()=>openPro());await A.waitForSelector('#pw-status',{timeout:8000});
  ok(await A.evaluate(()=>/Pro until/.test($('#pw-status').textContent)&&/From inviting friends – it doesn’t renew and nothing is charged/.test($('#pw-status').textContent)),'the Pro button: “Pro until … · From inviting friends – it doesn’t renew and nothing is charged.”');
  await A.evaluate(()=>proClose());

  // ---- 5. 10 paying friends → a year more (added to the month)
  const pm={};for(let i=0;i<10;i++)pm[sha('friend'+i)]={booleanValue:true};
  await admin('refstat/'+aid+'?updateMask.fieldPaths=pm',{fields:{pm:{mapValue:{fields:pm}}}});
  await reload(A);await A.waitForSelector('#offer[data-k="refwin"]',{timeout:15000});
  const pa2=await get('pro/'+aid),rsa5=await get('refstat/'+aid);
  ok(/10 friends pay for Foliet Pro!/.test(await A.evaluate(()=>$('#offer h2').textContent))&&/You get 1 year of Pro free/.test(await A.evaluate(()=>$('#offer').textContent))&&pa2.days.integerValue==='395'&&pa2.since.timestampValue===pa.since.timestampValue&&rsa5.c2,'10 paying friends: “1 year of Pro free”, added to the month you have (30 + 365 days, same start)');
  await A.click('#offer .fbn-no');
  ok(await fs2(A,async(F,db,uid)=>{await F.updateDoc(F.doc(db,'pro',uid),{days:760})})==='permission-denied','rules: the year comes only once too');

  // ---- 6. a referrer who pays with a Stripe subscription: the free time is taken off in Stripe (admin)
  const E=await page('Eve');await signUp(E,'eve31@example.com');const eid=await E.evaluate(()=>ACC.user.uid);
  ok(await E.evaluate(()=>refMake(ACC.user,'Eve')),'Eve makes her link');
  const pm3={};for(let i=0;i<3;i++)pm3[sha('efriend'+i)]={booleanValue:true};
  await admin('refstat/'+eid+'?updateMask.fieldPaths=pm',{fields:{pm:{mapValue:{fields:pm3}}}});
  await sub(eid,'sub_e','active');await claim(eid,{stripeRole:'pro'});await reload(E);
  await E.waitForSelector('#offer[data-k="refwin"]',{timeout:15000});const rse=await get('refstat/'+eid);
  ok(/We take 1 month off your subscription/.test(await E.evaluate(()=>$('#offer').textContent))&&rse.c1&&rse.s1&&rse.s1.booleanValue===true&&!(await get('pro/'+eid)),'Eve pays with a subscription: “We take 1 month off your subscription” – saved for the admin (s1), no extra Pro document');
  await E.click('#offer .fbn-no');
  // one subscription counts once: someone else (or the same person, joining another link) can't count it again
  const H=await page('Hal',URL0+'&ref='+code);await H.waitForSelector('#acc-ref',{timeout:15000});await H.fill('#a-em','hal31@example.com');await H.fill('#a-pw','secret123');await H.click('#acc-body button[type=submit]');await ready(H);await firstRun(H);
  const hid=await H.evaluate(()=>ACC.user.uid);await invited(H);await H.click('#offer .fbn-no');
  await sub(hid,'sub_b','active');await sub(hid,'sub_h','active');
  ok(await fs2(H,async(F,db,uid,h,a)=>{const b=F.writeBatch(db);b.update(F.doc(db,'refs',uid),{paid:true,sub:'sub_b',pa:F.serverTimestamp()});b.update(F.doc(db,'refstat',a),{['pm.'+await h(uid)]:true});b.set(F.doc(db,'refsub','sub_b'),{at:F.serverTimestamp()});await b.commit()},aid)==='permission-denied','rules: a subscription that already counted can’t count again');
  ok(await fs2(H,async(F,db,uid,h,a)=>{const b=F.writeBatch(db);b.update(F.doc(db,'refs',uid),{paid:true,sub:'sub_h',pa:F.serverTimestamp()});b.update(F.doc(db,'refstat',a),{['pm.'+await h(uid)]:true});b.set(F.doc(db,'refsub','sub_h'),{at:F.serverTimestamp()});await b.commit()},aid)==='ok','… a new real subscription counts');
  // “take it off in Stripe” only for someone who pays with Stripe
  const pm4={};for(let i=0;i<3;i++)pm4[sha('ffriend'+i)]={booleanValue:true};
  await admin('refcodes/frank01',{fields:{u:{stringValue:fid},n:{stringValue:'Frank'},at:{timestampValue:new Date().toISOString()}}});
  await admin('refstat/'+fid,{fields:{k:{stringValue:'frank01'},jm:{mapValue:{fields:{}}},pm:{mapValue:{fields:pm4}},at:{timestampValue:new Date().toISOString()}}});
  ok(await fs2(Fr,async(F,db,uid)=>{await F.updateDoc(F.doc(db,'refstat',uid),{c1:F.serverTimestamp(),s1:true})})==='permission-denied','rules: only a Stripe subscriber can ask for the month to be taken off in Stripe');
  // the admin panel
  await admin('admins/'+aid,{fields:{note:{stringValue:'test'}}});await A.evaluate(()=>checkAdmin(ACC.user));await A.waitForTimeout(400);
  await A.evaluate(()=>openAdmin());await A.waitForSelector('.acats',{timeout:15000});await A.click('.acats >> text=Pro members');await A.waitForTimeout(300);
  const ad=await A.evaluate(()=>({c:$('#adm-ref').textContent,l:$('#adm-reft').textContent}));
  ok(/3Invite links made/.test(ad.c)&&/4Friends who joined/.test(ad.c)&&/4Friends who pay for Pro/.test(ad.c)&&/21 month given/.test(ad.c)&&/11 year given/.test(ad.c),'admin → Pro members → Invite friends: 3 links, 4 joined, 4 pay, 2 months given, 1 year given');
  ok(/eve31@example\.com/.test(ad.l)&&/1 month free · 3 paying friends/.test(ad.l),'… “To take off in Stripe”: eve31@example.com – 1 month free');
  await A.evaluate(()=>$('#adm-ref').previousElementSibling.scrollIntoView());await shot(A,'admin-invite');
  await A.click('#adm-reft .arow .ib');await A.waitForTimeout(1500);
  ok(/Nothing to do/.test(await A.evaluate(()=>$('#adm-reft').textContent))&&(await get('refstat/'+eid)).a1.booleanValue===true,'Done: it leaves the list (a1)');
  await A.evaluate(()=>$('#admin').classList.add('hidden'));

  // ---- 7. phones: the Invite friends window fits (390 and 360 px)
  for(const w of [390,360]){await A.setViewportSize({width:w,height:760});await A.evaluate(()=>openInvite());await A.waitForSelector('#refd .ref-prog',{timeout:8000});
    ok(await A.evaluate(()=>{const c=$('#refd .off-sq').getBoundingClientRect();return c.left>=0&&c.right<=innerWidth&&document.documentElement.scrollWidth<=innerWidth&&$('#refd .off-sq').scrollWidth<=$('#refd .off-sq').clientWidth+1&&$('#ref-url').getBoundingClientRect().right<=c.right}),w+' px: the Invite friends window fits (link, progress, rewards)');
    if(w===360){await A.waitForTimeout(500);await shot(A,'invite-phone')}await A.keyboard.press('Escape')}
  await A.setViewportSize({width:1100,height:820});

  // ---- 8. GDPR: Download my data, Delete my account
  const myA=await A.evaluate(async()=>(await myRecords()).inviteFriends),myB=await B.evaluate(async()=>(await myRecords()).inviteFriends);
  ok(myA.yourInviteLink&&myA.yourInviteLink.link===link&&myA.yourInviteLink.nameFriendsSee==='Ana P.'&&myA.yourInviteLink.friendsPaying===11&&myB.youWereInvited&&myB.youWereInvited.invitedBy==='Ana P.'&&myB.youWereInvited.paidForPro===true,'Download my data: your invite link (numbers only) and who invited you');
  await B.click('#menub');await B.click('#accb');await B.click('.acc-legal >> text=Delete my account');await B.waitForSelector('#del-pw');
  await B.fill('#del-pw','secret123');await B.click('#lockc .btn.danger');await B.waitForTimeout(4000);
  ok(!(await get('refs/'+bid))&&(await get('refstat/'+aid)).pm,'Bob deletes his account: refs/{Bob} is gone; Ana keeps her count');
  await A.click('#menub');await A.click('#accb');await A.click('.acc-legal >> text=Delete my account');await A.waitForSelector('#del-pw');
  await A.fill('#del-pw','secret123');await A.click('#lockc .btn.danger');await A.waitForTimeout(4000);
  ok(!(await get('refstat/'+aid))&&!(await get('refcodes/'+code)),'Ana deletes her account: her invite link and numbers are gone');
  const G=await page('Gus',URL0+'&ref='+code);await G.waitForSelector('#a-em',{timeout:15000});await G.waitForTimeout(1500);
  ok(!(await G.$('#acc-ref')),'… her link no longer shows “invited you”');

  for(const P of [A,C,Dn,Fr,E,G,H])ok(!P.errs.length,'no errors'+(P.errs.length?' – '+P.errs.join(' | '):''));
  await b.close();
  console.log(fails?fails+' FAILED':'ALL PASSED');process.exit(fails?1:0);
})().catch(e=>{console.error(e);process.exit(1)});
