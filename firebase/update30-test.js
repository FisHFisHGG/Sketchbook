// Update 48: any colour – the round rainbow button after the last colour (AMOLED: only the buttons; light/dark: the desk from its hue).
// Update 47 (asked by the owner): the themes are Auto / Light / Dark, and with Dark a box “AMOLED black”; AMOLED has its own colours,
// pure black first, and only the buttons take them; Settings has ‹ and ✕ (and scrolls), the menu a ✕, the phone's Back closes them.
// Update 30: the AMOLED black theme (a pure black background – those pixels switch off on AMOLED/OLED screens) and the
// desk colors in the dark themes (before, they changed only the light theme).
// How to run (from this folder, with Java installed):
//   npm i --no-save playwright firebase-tools
//   npx firebase emulators:exec --only auth,firestore --project sketchbook-b1de1 "node update30-test.js"
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const SITE=path.join(__dirname,'..'),SHOTS=process.env.SHOTS||'';
const mime={'.html':'text/html','.js':'text/javascript','.png':'image/png','.svg':'image/svg+xml','.webmanifest':'application/manifest+json','.woff2':'font/woff2','.json':'application/json'};
let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
const shot=async(p,n)=>{if(SHOTS){fs.mkdirSync(SHOTS,{recursive:true});await p.screenshot({path:path.join(SHOTS,n+'.png')})}};
(async()=>{
  // the site as on GitHub Pages: the landing at /, the app at /app/
  require('http').createServer((q,res)=>{let f=decodeURIComponent(new URL(q.url,'http://x').pathname);f=path.join(SITE,f);if(f.endsWith(path.sep))f=path.join(f,'index.html');
    if(f.startsWith(SITE)&&fs.existsSync(f)&&fs.statSync(f).isFile()){res.writeHead(200,{'Content-Type':mime[path.extname(f)]||'application/octet-stream'});res.end(fs.readFileSync(f))}else{res.writeHead(404);res.end('nf')}}).listen(5230,'127.0.0.1');
  const b=await chromium.launch();
  const URL0='http://127.0.0.1:5230/app/?emu=127.0.0.1';
  const user=async(em,opts={})=>{
    const ctx=await b.newContext({viewport:opts.vp||{width:1100,height:820},colorScheme:opts.scheme||'light',...(opts.touch?{hasTouch:true,isMobile:true}:{})});
    await ctx.addInitScript(()=>{try{localStorage.setItem('sb-tour','99')}catch(e){}});
    await ctx.route(u=>u.hostname!=='127.0.0.1',r=>r.abort());
    const p=await ctx.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(em+': '+e.message));
    await p.goto(URL0);await p.waitForSelector('#a-em',{timeout:15000});
    await p.click('.btn2');await p.fill('#a-em',em);await p.fill('#a-pw','secret123');await p.click('#acc-body button[type=submit]');
    await p.waitForFunction(()=>ACC.libUid&&!ACC.gate,null,{timeout:20000});
    await p.waitForSelector('#srv',{timeout:8000});await p.click('#srv .srv-opt[data-v="youtube"]');await p.click('#srv .btn');await p.waitForSelector('#srv',{state:'detached'});
    return p;
  };
  const look=p=>p.evaluate(()=>{const r=document.documentElement,cs=getComputedStyle(r),bg=e=>e?getComputedStyle(e).backgroundColor:'';
    return {theme:r.getAttribute('data-theme'),amo:r.hasAttribute('data-amoled'),desk:cs.getPropertyValue('--desk').trim(),bar:cs.getPropertyValue('--bar').trim(),
      body:bg(document.body),html:bg(r),shelf:bg($('#shelf')),meta:document.querySelector('meta[name=theme-color]').content,set:SET.theme,dk:SET.dk||''}});
  // the colour of one pixel of a screenshot (so we know what the screen really shows)
  const px=async(p,x,y)=>{const buf=await p.screenshot({clip:{x,y,width:1,height:1}});return p.evaluate(async u=>{const im=new Image();im.src=u;await im.decode();const c=document.createElement('canvas');c.width=c.height=1;
    const g=c.getContext('2d');g.drawImage(im,0,0);return [...g.getImageData(0,0,1,1).data].slice(0,3).join(',')},'data:image/png;base64,'+buf.toString('base64'))};

  // ---- 1. the first-run window: Auto / Light / Dark – and, with Dark, the box “AMOLED black” (Update 47)
  const A=await user('amo30@example.com');
  await A.waitForSelector('#setup',{timeout:8000});
  ok(await A.evaluate(()=>[...$('#setup').querySelectorAll('[aria-label="Theme"] .su-opt')].map(x=>x.dataset.v).join()==='auto,light,dark'&&$('#setup .su-amo').classList.contains('hidden')),'“Make Foliet yours”: Theme Auto / Light / Dark – no AMOLED box yet');
  await A.click('#setup [aria-label="Theme"] [data-v="dark"]');await A.waitForTimeout(150);
  ok(await A.evaluate(()=>!$('#setup .su-amo').classList.contains('hidden')&&!$('#su-amo').checked&&SET.theme==='dark'),'… tap Dark: the box “AMOLED black” shows below');
  await A.click('#su-amo');await A.waitForTimeout(150);
  let L=await look(A);
  ok(L.theme==='dark'&&L.amo&&L.desk==='#000'&&L.body==='rgb(0, 0, 0)'&&L.html==='rgb(0, 0, 0)'&&L.meta==='#000','tick AMOLED black: pure black at once (the page and the phone’s status bar – theme-color #000), it is the dark theme + data-amoled');
  await shot(A,'setup-amoled');
  await A.click('#setup .su-yn [data-v="0"]');await A.click('#su-go');await A.waitForSelector('#setup',{state:'detached'});
  await A.waitForTimeout(300);
  ok(await px(A,6,400)==='0,0,0'&&await px(A,1090,810)==='0,0,0','the shelf: the screen really is black (0,0,0) at the edges');
  await shot(A,'shelf-amoled');

  // ---- 2. Settings: a back and a close button; Dark + the AMOLED box; AMOLED's own colours – black first, only the buttons take them
  await A.click('#menub');await A.click('#setb');await A.waitForTimeout(200);
  const st=await A.evaluate(()=>({btn:[...document.querySelectorAll('#s-theme button')].map(b=>b.dataset.v+(b.getAttribute('aria-pressed')==='true'?'*':'')).join(),
    amo:!$('#s-amol').classList.contains('hidden')&&$('#s-amo').checked,top:!!$('#set .s-top #s-back')&&!!$('#set .s-top #s-x'),lab:$('#s-deskl').textContent,hint:!$('#s-dhint').classList.contains('hidden'),
    sw:[...document.querySelectorAll('#s-desk .sw')].map(b=>getComputedStyle(b).backgroundColor+(b.getAttribute('aria-pressed')==='true'?'*':'')).join('|')}));
  ok(st.btn==='auto,light,dark*'&&st.amo,'Settings → Theme: Auto / Light / Dark – Dark chosen, and below it “AMOLED black”, ticked '+JSON.stringify(st.btn));
  ok(st.top,'… Settings has a back button (‹) and a close button (✕) at the top');
  ok(st.sw==='rgb(0, 0, 0)*|rgb(127, 154, 142)|rgb(255, 138, 31)|rgb(255, 198, 26)|rgb(47, 191, 91)|rgb(23, 184, 171)|rgb(59, 130, 246)|rgb(139, 92, 246)|rgb(255, 79, 154)'&&st.lab==='Color'&&st.hint,'AMOLED: the first colour is pure black (chosen), then the 8 colours; “the background stays pure black – the color goes on the buttons” '+st.sw);
  const card=()=>A.evaluate(()=>getComputedStyle($('#set .card')).backgroundColor);
  const btnB=()=>A.evaluate(()=>getComputedStyle($('#s-tour')).borderTopColor);
  const want={dark:{sage:['rgb(22, 29, 32)','#212b2f'],warm:['rgb(34, 22, 11)','#33210f'],sun:['rgb(32, 28, 8)','#302a0c'],green:['rgb(14, 30, 19)','#162d1d'],teal:['rgb(10, 30, 29)','#112e2c'],blue:['rgb(14, 23, 41)','#15233d'],violet:['rgb(23, 17, 42)','#22193f'],rose:['rgb(35, 16, 26)','#341728']},
    light:{sage:['rgb(228, 233, 230)','#f7f8f6'],warm:['rgb(255, 227, 199)','#fff6ec'],sun:['rgb(255, 240, 179)','#fffbe6'],green:['rgb(212, 241, 218)','#f0fbf2'],teal:['rgb(204, 239, 236)','#edfaf8'],blue:['rgb(217, 231, 255)','#f1f6ff'],violet:['rgb(231, 219, 255)','#f6f1ff'],rose:['rgb(255, 220, 236)','#fff1f7']}};
  // AMOLED: every colour – the background, the panels and the shelf stay black; the buttons (accent, outlines) take the colour
  const am={},bad0=[];
  for(const k of ['black','sage','warm','sun','green','teal','blue','violet','rose']){
    await A.click('#s-desk .sw[data-k="'+k+'"]');await A.waitForTimeout(60);L=await look(A);
    am[k]={acc:await A.evaluate(()=>getComputedStyle(document.documentElement).getPropertyValue('--accent').trim()),b:await btnB()};
    if(L.body!=='rgb(0, 0, 0)'||L.desk!=='#000'||L.bar!=='#0b0c0c'||(await card())!=='rgb(11, 12, 12)')bad0.push(k+': '+L.body+' '+L.bar);
    if(k==='warm')await shot(A,'settings-amoled-warm');
  }
  ok(!bad0.length,'AMOLED: with every colour the background stays pure black and the panels stay the same black'+(bad0.length?' – '+bad0.join('; '):''));
  ok(new Set(Object.values(am).map(x=>x.acc)).size===9&&new Set(Object.values(am).map(x=>x.b)).size===9&&am.warm.acc==='#ff9a3d'&&am.blue.acc==='#5c9dff'&&am.rose.acc==='#ff6fb0'&&am.black.acc==='#e9eceb',
    '… only the buttons change: 9 different button colours and outlines (black = white buttons) '+JSON.stringify(am));
  await A.click('#s-desk .sw[data-k="blue"]');await A.waitForTimeout(60);await shot(A,'settings-amoled-blue');
  // untick AMOLED: the dark theme, its own desk colours (8, no black)
  await A.click('#s-amo');await A.waitForTimeout(100);
  const dk0=await A.evaluate(()=>({set:SET.theme,n:document.querySelectorAll('#s-desk .sw').length,lab:$('#s-deskl').textContent,hint:$('#s-dhint').classList.contains('hidden'),amo:!$('#s-amol').classList.contains('hidden')&&!$('#s-amo').checked}));
  ok(dk0.set==='dark'&&dk0.n===8&&dk0.lab==='Desk color'&&dk0.hint&&dk0.amo,'untick AMOLED black: the grey dark theme, with its 8 desk colours (the box stays, unticked) '+JSON.stringify(dk0));
  const seen={};
  for(const th of ['dark','light']){
    if(th==='light')await A.click('#s-theme [data-v="light"]');
    const bad=[];
    for(const k of ['sage','warm','sun','green','teal','blue','violet','rose']){
      await A.click('#s-desk .sw[data-k="'+k+'"]');await A.waitForTimeout(60);L=await look(A);seen[th+k]=L.body;
      if(L.body!==want[th][k][0]||L.bar!==want[th][k][1])bad.push(k+': '+L.body+' '+L.bar);
      if(th==='dark'&&k==='blue')await shot(A,'settings-dark-blue');
    }
    ok(!bad.length,th+': each desk color changes the app (its own shade)'+(bad.length?' – '+bad.join('; '):''));
  }
  ok(await A.evaluate(()=>$('#s-amol').classList.contains('hidden')),'Light: no AMOLED box');
  ok(new Set(['sage','warm','sun','green','teal','blue','violet','rose'].map(k=>seen['dark'+k])).size===8&&new Set(['sage','warm','sun','green','teal','blue','violet','rose'].map(k=>seen['light'+k])).size===8,'dark and light: the 8 desk colors are 8 different backgrounds');
  // the colours stay apart: the desk colour of light/dark and AMOLED's colour
  await A.click('#s-desk .sw[data-k="green"]');await A.click('#s-theme [data-v="dark"]');await A.waitForTimeout(80);
  ok(await A.evaluate(()=>SET.theme==='dark'&&!$('#s-amo').checked),'… Dark again: the dark look you had last (grey dark)');
  await A.click('#s-amo');await A.waitForTimeout(80);
  ok(await A.evaluate(()=>SET.theme==='amoled'&&SET.adesk==='blue'&&SET.desk==='green'&&document.documentElement.getAttribute('data-desk')==='blue'&&document.querySelector('#s-desk .sw[aria-pressed="true"]').dataset.k==='blue'),'AMOLED keeps its own colour (blue), light/dark keep theirs (green)');
  // ---- any colour (Update 48): after the last colour, the round rainbow button (the device's colour picker)
  const pick=v=>A.evaluate(v=>{const p=$('#s-dpk');p.value=v;p.dispatchEvent(new Event('input',{bubbles:true}));p.dispatchEvent(new Event('change',{bubbles:true}))},v);
  const rgb=h=>'rgb('+[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)).join(', ')+')';
  ok(await A.evaluate(()=>{const b=$('#s-desk'),l=b.lastElementChild;return l.id==='s-dpk'&&l.type==='color'&&l.previousElementSibling.dataset.k==='rose'&&getComputedStyle(l).backgroundImage.includes('conic-gradient')}),'AMOLED: after the last colour (pink), the round rainbow button – any colour');
  await pick('#ff3b30');await A.waitForTimeout(60);L=await look(A);
  const o1=await A.evaluate(()=>({acc:getComputedStyle(document.documentElement).getPropertyValue('--accent').trim(),pk:$('#s-dpk').getAttribute('aria-pressed'),ring:$('#s-dpk').classList.contains('has'),sw:!!document.querySelector('#s-desk .sw[aria-pressed="true"]'),a:SET.adesk,saved:JSON.parse(localStorage.getItem('sb-set')).adesk}));
  ok(L.body==='rgb(0, 0, 0)'&&L.desk==='#000'&&L.bar==='#0b0c0c'&&(await card())==='rgb(11, 12, 12)'&&o1.acc==='#ff3b30'&&(await btnB())!==am.blue.b,'… a red of your own: the background and the panels stay pure black, only the buttons turn red '+JSON.stringify(o1));
  ok(o1.pk==='true'&&o1.ring&&!o1.sw&&o1.a==='#ff3b30'&&o1.saved==='#ff3b30','… the rainbow button is marked (your colour inside it), saved');
  await shot(A,'settings-amoled-own');
  await pick('#1a0033');await A.waitForTimeout(60);
  ok(await A.evaluate(()=>{const a=getComputedStyle(document.documentElement).getPropertyValue('--accent').trim(),h=hexHsl(a);return h[2]>=54&&Math.abs(h[0]-hexHsl('#1a0033')[0])<3}),'… a very dark colour is made lighter (same colour), so the buttons stay visible on black');
  await A.click('#s-desk .sw[data-k="blue"]');await A.waitForTimeout(60);
  ok(await A.evaluate(()=>SET.adesk==='blue'&&document.documentElement.style.getPropertyValue('--accent')===''&&$('#s-dpk').getAttribute('aria-pressed')==='false'&&getComputedStyle(document.documentElement).getPropertyValue('--accent').trim()==='#5c9dff'),'… back to a ready colour (blue): your own colour goes away');
  // dark and light: the desk, the panels and the buttons come from your colour
  await A.click('#s-amo');await A.waitForTimeout(80);
  ok(await A.evaluate(()=>$('#s-desk').lastElementChild.id==='s-dpk'&&$('#s-desk').lastElementChild.previousElementSibling.dataset.k==='rose'),'Dark: the rainbow button after the last desk colour too');
  await pick('#ff3b30');await A.waitForTimeout(60);L=await look(A);
  let dv=await A.evaluate(()=>deskVars('#ff3b30',1));
  ok(L.set==='dark'&&L.body===rgb(dv.desk)&&L.bar===dv.bar&&L.meta===dv.desk&&(await card())===rgb(dv.bar)&&await A.evaluate(()=>SET.adesk==='blue'),'Dark + a red of your own: a dark red desk and panels (and the phone’s status bar), AMOLED keeps its blue '+JSON.stringify(dv));
  await shot(A,'settings-dark-own');
  await A.click('#s-theme [data-v="light"]');await A.waitForTimeout(80);L=await look(A);dv=await A.evaluate(()=>deskVars('#ff3b30',0));
  ok(L.body===rgb(dv.desk)&&L.bar===dv.bar,'Light: the same colour, as a pale desk '+JSON.stringify(dv));
  await pick('#2fa84f');await A.waitForTimeout(60);L=await look(A);dv=await A.evaluate(()=>deskVars('#2fa84f',0));
  ok(L.body===rgb(dv.desk)&&await A.evaluate(()=>getComputedStyle(document.documentElement).getPropertyValue('--accent').trim()===deskVars('#2fa84f',0).accent),'… another colour (green): the desk and the buttons follow it');
  await shot(A,'settings-light-own');
  await A.click('#s-desk .sw[data-k="green"]');await A.waitForTimeout(60);
  ok(await A.evaluate(()=>SET.desk==='green'&&document.documentElement.style.getPropertyValue('--desk')===''&&getComputedStyle(document.body).backgroundColor==='rgb(212, 241, 218)'),'… a ready colour again: the CSS colours come back');
  await A.click('#s-theme [data-v="dark"]');await A.waitForTimeout(60);await A.click('#s-amo');await A.waitForTimeout(80);
  await A.click('#s-desk .sw[data-k="black"]');await A.waitForTimeout(60);
  await A.evaluate(()=>{SET.desk='sage';saveSet();applySet()}); // light/dark back to sage for the checks below
  // the close and back buttons, Escape
  await A.click('#s-x');await A.waitForTimeout(150);
  ok(await A.evaluate(()=>$('#set').classList.contains('hidden')),'✕ closes Settings');
  await A.click('#menub');await A.click('#setb');await A.waitForTimeout(150);await A.click('#s-back');await A.waitForTimeout(150);
  ok(await A.evaluate(()=>$('#set').classList.contains('hidden')&&!$('#menu').classList.contains('hidden')),'‹ goes back from Settings to the ☰ menu');
  await A.click('#setb');await A.waitForTimeout(150);await A.keyboard.press('Escape');await A.waitForTimeout(150);
  ok(await A.evaluate(()=>$('#set').classList.contains('hidden')),'Escape closes Settings');
  // the phone's back button: it closes Settings, then the menu – it doesn't leave the app
  const h0=await A.evaluate(()=>history.length);
  await A.click('#menub');await A.waitForTimeout(150);
  ok(await A.evaluate(()=>history.state&&history.state.fov===1),'the menu open: a step in the history, for the phone’s back button');
  await A.evaluate(()=>history.back());await A.waitForTimeout(300);
  ok(await A.evaluate(()=>$('#menu').classList.contains('hidden')&&location.pathname.endsWith('/app/')),'… Back closes the menu (and stays in the app)');
  await A.click('#menub');await A.click('#setb');await A.waitForTimeout(200);
  await A.evaluate(()=>history.back());await A.waitForTimeout(300);
  ok(await A.evaluate(()=>$('#set').classList.contains('hidden')&&$('#menu').classList.contains('hidden')),'… Back closes Settings');
  await A.click('#menub');await A.waitForTimeout(150);await A.click('#mx');await A.waitForTimeout(300);
  ok(await A.evaluate(h=>$('#menu').classList.contains('hidden')&&!(history.state&&history.state.fov),h0),'the ✕ in the menu closes it, and its history step goes too');

  // ---- 3. the ☰ menu and the sun/moon button
  await A.click('#menub');await A.waitForTimeout(150);
  const mt=await A.evaluate(()=>({b:[...document.querySelectorAll('#mtheme button')].map(b=>(b.getAttribute('aria-label')||b.textContent)+(b.getAttribute('aria-pressed')==='true'?'*':'')).join(),
    amo:!$('#mamol').classList.contains('hidden')&&$('#mamo').checked,x:!!$('#mx').offsetWidth}));
  ok(mt.b==='Auto,Light,Dark*'&&mt.amo&&mt.x,'☰ menu → Theme: Auto ☀ ☾ (Dark pressed), below it “AMOLED black” ticked; a ✕ to close the menu '+JSON.stringify(mt));
  const mm=await A.evaluate(()=>{const m=$('#mtheme'),r=m.getBoundingClientRect(),p=$('#menu').getBoundingClientRect(),a=$('#mamol').getBoundingClientRect();return r.right<=p.right+0.5&&m.scrollWidth<=m.clientWidth+1&&a.right<=p.right+0.5});
  ok(mm,'… the buttons and the box fit in the menu');
  await shot(A,'menu-amoled');
  await A.click('#mtheme [data-v="light"]');await A.waitForTimeout(100);
  ok((await look(A)).body==='rgb(228, 233, 230)'&&await A.evaluate(()=>$('#mamol').classList.contains('hidden')),'menu → ☀: light, the AMOLED box goes away');
  await A.click('#mtheme [data-v="dark"]');await A.waitForTimeout(100);
  ok((await look(A)).desk==='#000'&&await A.evaluate(()=>$('#mamo').checked),'menu → ☾: AMOLED again (the dark look you had last), the box ticked');
  await A.click('#mamo');await A.waitForTimeout(100);L=await look(A);
  ok(!L.amo&&L.set==='dark'&&!await A.evaluate(()=>$('#menu').classList.contains('hidden')),'… untick it in the menu: grey dark, the menu stays open');
  await A.click('#mamo');await A.waitForTimeout(100);
  ok((await look(A)).amo,'… tick it: AMOLED');
  await A.keyboard.press('Escape');await A.mouse.click(550,700);await A.waitForTimeout(150);
  await A.click('#themeb');await A.waitForTimeout(100);L=await look(A);
  ok(!L.amo&&L.body==='rgb(228, 233, 230)','the sun button in AMOLED: light');
  await A.click('#themeb');await A.waitForTimeout(100);L=await look(A);
  ok(L.amo&&L.set==='amoled'&&L.desk==='#000','the moon button brings back AMOLED (it remembers the dark look you chose), not the grey dark');
  await A.click('#menub');await A.click('#mamo');await A.keyboard.press('Escape');await A.mouse.click(550,700);await A.waitForTimeout(100);
  await A.click('#themeb');await A.click('#themeb');await A.waitForTimeout(100);L=await look(A);
  ok(!L.amo&&L.set==='dark'&&L.body==='rgb(22, 29, 32)','… and after unticking AMOLED, the moon button brings back Dark');
  await A.click('#menub');await A.click('#mamo');await A.keyboard.press('Escape');await A.mouse.click(550,700);await A.waitForTimeout(100);

  // ---- 4. an open notebook and the editor: black around the notebook, no glow
  await A.evaluate(()=>{SET.oanim=false;showBrowse(data.find(x=>x.welcome))});await A.waitForSelector('#bv:not(.hidden)');await A.waitForTimeout(1000);
  const bv=await A.evaluate(()=>({img:getComputedStyle($('#bv')).backgroundImage,bg:getComputedStyle($('#bv')).backgroundColor}));
  ok(bv.img==='none'&&bv.bg==='rgb(0, 0, 0)'&&await px(A,8,420)==='0,0,0'&&await px(A,1090,420)==='0,0,0','an open notebook: pure black around it (no glow behind the notebook)');
  await shot(A,'book-amoled');
  await A.evaluate(()=>{setTheme('dark')});await A.waitForTimeout(100);
  ok(await A.evaluate(()=>getComputedStyle($('#bv')).backgroundImage.startsWith('radial-gradient')),'… in the Dark theme the soft glow is still there');
  await A.evaluate(()=>{setTheme('amoled')});
  await A.evaluate(()=>showEditor(1));await A.waitForSelector('#ed:not(.hidden)');await A.waitForTimeout(500);
  ok(await A.evaluate(()=>getComputedStyle($('#ed')).backgroundImage==='none'&&getComputedStyle($('#ed')).backgroundColor==='rgb(0, 0, 0)')&&await px(A,6,300)==='0,0,0','the editor: pure black around the page');
  await shot(A,'editor-amoled');
  ok(await A.evaluate(()=>getComputedStyle($('#paper')).backgroundColor)!=='rgb(0, 0, 0)','… the page itself keeps its paper color');
  await A.click('#back');await A.waitForTimeout(300);

  // ---- 5. it stays after a reload
  await A.reload();await A.waitForFunction(()=>ACC.libUid&&!ACC.gate,null,{timeout:20000});await A.waitForTimeout(300);L=await look(A);
  ok(L.amo&&L.desk==='#000'&&L.body==='rgb(0, 0, 0)','after a reload: still AMOLED');

  // ---- 6. the landing page follows the choice (it is shared, sb-set)
  await A.goto('http://127.0.0.1:5230/');await A.waitForTimeout(300);
  const lp=await A.evaluate(()=>({th:document.documentElement.getAttribute('data-theme'),amo:document.documentElement.hasAttribute('data-amoled'),bg:getComputedStyle(document.body).backgroundColor,meta:document.querySelector('meta[name=theme-color]').content}));
  ok(lp.th==='dark'&&lp.amo&&lp.bg==='rgb(0, 0, 0)'&&lp.meta==='#000','the landing page in AMOLED: pure black too');
  await shot(A,'landing-amoled');
  await A.click('#themeb');await A.waitForTimeout(100);
  ok(await A.evaluate(()=>!document.documentElement.hasAttribute('data-amoled')&&getComputedStyle(document.body).backgroundColor==='rgb(232, 238, 236)'),'the landing’s sun button: light');
  await A.click('#themeb');await A.waitForTimeout(100);
  ok(await A.evaluate(()=>document.documentElement.hasAttribute('data-amoled')&&JSON.parse(localStorage.getItem('sb-set')).theme==='amoled'),'… the moon button: AMOLED again, and the app gets the same choice');
  ok(!A.errs.length,'no errors on the page'+(A.errs.length?' – '+A.errs.join(' | '):''));

  // ---- 7. a dark device with Auto: the desk colors work there too
  const D=await user('dark30@example.com',{scheme:'dark'});
  await D.waitForSelector('#setup',{timeout:8000});await D.click('#setup .su-yn [data-v="0"]');await D.click('#su-go');await D.waitForSelector('#setup',{state:'detached'});
  L=await look(D);ok(L.theme===null&&L.body==='rgb(22, 29, 32)','a phone in dark mode, theme Auto: dark');
  await D.evaluate(()=>{SET.desk='rose';saveSet();applySet()});L=await look(D);
  ok(L.body==='rgb(35, 16, 26)'&&L.bar==='#341728','… the pink desk works in Auto + dark too');
  await D.evaluate(()=>{SET.desk='#ff3b30';saveSet();applySet()});L=await look(D);
  const dd=await D.evaluate(()=>[deskVars('#ff3b30',1).desk,deskVars('#ff3b30',0).desk]);
  ok(L.html&&L.bar===await D.evaluate(()=>deskVars('#ff3b30',1).bar)&&L.desk===dd[0],'… a colour of your own in Auto + dark: the dark shade');
  await D.emulateMedia({colorScheme:'light'});await D.waitForTimeout(150);L=await look(D);
  ok(L.desk===dd[1],'… the phone switches to light: the desk follows at once (the light shade)');
  await D.emulateMedia({colorScheme:'dark'});await D.waitForTimeout(100);
  await D.evaluate(()=>{SET.desk='sage';saveSet();applySet()});
  ok(!D.errs.length,'no errors (dark device)'+(D.errs.length?' – '+D.errs.join(' | '):''));

  // ---- 8. phones: everything fits (390 and 360 px)
  for(const w of [390,360]){
    const P=await user('ph'+w+'@example.com',{vp:{width:w,height:760},touch:true});
    await P.waitForSelector('#setup',{timeout:8000});
    const su=await P.evaluate(()=>{const r=$('#setup [aria-label="Theme"]'),c=$('#setup .card'),cr=c.getBoundingClientRect();
      const rg=document.createRange();
      return [...r.querySelectorAll('.su-opt')].every(o=>{const b=o.getBoundingClientRect(),s=o.querySelector('span');rg.selectNodeContents(s);const t=rg.getBoundingClientRect();
        return b.left>=cr.left-0.5&&b.right<=cr.right+0.5&&s.scrollWidth<=s.clientWidth+1&&t.left>=b.left+5&&t.right<=b.right-5})&&c.scrollWidth<=c.clientWidth+1});
    ok(su,w+' px: the first-run window – the 3 themes fit in the card, every name readable with room around it');
    await P.click('#setup [aria-label="Theme"] [data-v="dark"]');await P.click('#su-amo');if(w===360)await shot(P,'setup-phone');
    ok(await P.evaluate(()=>{const a=$('#setup .su-amo').getBoundingClientRect(),c=$('#setup .card').getBoundingClientRect();return SET.theme==='amoled'&&a.right<=c.right+0.5&&a.height>0}),w+' px: … Dark + the AMOLED box, inside the card');
    await P.click('#setup .su-yn [data-v="0"]');await P.click('#su-go');await P.waitForSelector('#setup',{state:'detached'});
    await P.click('#menub');await P.waitForTimeout(150);
    ok(await P.evaluate(()=>{const m=$('#mtheme'),r=m.getBoundingClientRect(),p=$('#menu').getBoundingClientRect(),x=$('#mx').getBoundingClientRect(),a=$('#mamol').getBoundingClientRect();return r.right<=p.right+0.5&&r.left>=p.left-0.5&&x.right<=p.right&&x.top>=p.top&&a.right<=p.right+0.5}),w+' px: the ☰ menu – the theme buttons, the AMOLED box and the ✕ fit');
    await P.click('#setb');await P.waitForTimeout(200);
    const sf=await P.evaluate(()=>{const c=$('#set .card'),cr=c.getBoundingClientRect();
      return {btn:[...document.querySelectorAll('#s-theme button')].every(b=>{const r=b.getBoundingClientRect();return r.left>=cr.left-0.5&&r.right<=cr.right+0.5&&b.scrollWidth<=b.clientWidth+1}),
        ov:c.scrollWidth<=c.clientWidth+1,page:document.documentElement.scrollWidth<=innerWidth}});
    ok(sf.btn&&sf.ov&&sf.page,w+' px: Settings – Auto / Light / Dark fit, every word whole, no sideways scroll');
    await P.evaluate(()=>{$('#set').scrollTop=99999});await P.waitForTimeout(200);
    const sc=await P.evaluate(()=>{const d=$('#s-ok').getBoundingClientRect(),x=$('#s-x').getBoundingClientRect(),k=$('#s-back').getBoundingClientRect();return {done:d.bottom<=innerHeight+1&&d.top>=0,x:x.top>=0&&x.bottom<=80,back:k.top>=0&&k.bottom<=80,scr:$('#set').scrollTop>0}});
    ok(sc.done&&sc.x&&sc.back&&sc.scr,w+' px: Settings scrolls down to Done, and ‹ and ✕ stay at the top while it scrolls '+JSON.stringify(sc));
    if(w===360)await shot(P,'settings-phone-bottom');
    await P.tap('#s-x');await P.waitForTimeout(200);ok(await P.evaluate(()=>$('#set').classList.contains('hidden')),w+' px: ✕ closes Settings');
    if(w===360)await shot(P,'settings-phone');
    ok(!P.errs.length,w+' px: no errors'+(P.errs.length?' – '+P.errs.join(' | '):''));
  }

  // ---- 9. the offline list is new (the app's files changed)
  ok(+(fs.readFileSync(path.join(SITE,'app','sw.js'),'utf8').match(/sb-v(\d+)/)||[])[1]>=69,'sw.js: new cache version');

  await b.close();console.log(fails?fails+' FAILED':'ALL PASSED');process.exit(fails?1:0);
})().catch(e=>{console.error(e);process.exit(1)});
