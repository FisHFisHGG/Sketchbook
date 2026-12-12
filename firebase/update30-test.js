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

  // ---- 1. the first-run window: Auto / Light / Dark / AMOLED
  const A=await user('amo30@example.com');
  await A.waitForSelector('#setup',{timeout:8000});
  ok(await A.evaluate(()=>[...$('#setup').querySelectorAll('[aria-label="Theme"] .su-opt')].map(x=>x.dataset.v).join())==='auto,light,dark,amoled','“Make Foliet yours”: Theme Auto / Light / Dark / AMOLED');
  await A.click('#setup [aria-label="Theme"] [data-v="amoled"]');await A.waitForTimeout(150);
  let L=await look(A);
  ok(L.theme==='dark'&&L.amo&&L.desk==='#000'&&L.body==='rgb(0, 0, 0)'&&L.html==='rgb(0, 0, 0)'&&L.meta==='#000','tap AMOLED: pure black at once (the page and the phone’s status bar – theme-color #000), it is the dark theme + data-amoled');
  await shot(A,'setup-amoled');
  await A.click('#setup .su-yn [data-v="0"]');await A.click('#su-go');await A.waitForSelector('#setup',{state:'detached'});
  await A.waitForTimeout(300);
  ok(await px(A,6,400)==='0,0,0'&&await px(A,1090,810)==='0,0,0','the shelf: the screen really is black (0,0,0) at the edges');
  await shot(A,'shelf-amoled');

  // ---- 2. Settings: 4 themes, desk colors that work in every theme
  await A.click('#menub');await A.click('#setb');await A.waitForTimeout(200);
  const st=await A.evaluate(()=>({btn:[...document.querySelectorAll('#s-theme button')].map(b=>b.dataset.v+(b.getAttribute('aria-pressed')==='true'?'*':'')).join(),
    sw:[...document.querySelectorAll('#s-desk .sw')].map(b=>getComputedStyle(b).backgroundColor).join('|')}));
  ok(st.btn==='auto,light,dark,amoled*','Settings → Theme: Auto / Light / Dark / AMOLED, AMOLED chosen');
  ok(st.sw==='rgb(127, 154, 142)|rgb(255, 138, 31)|rgb(255, 198, 26)|rgb(47, 191, 91)|rgb(23, 184, 171)|rgb(59, 130, 246)|rgb(139, 92, 246)|rgb(255, 79, 154)','8 desk colors – sage, orange, yellow, green, teal, blue, purple, pink – the swatches are bright, the same in every theme');
  const card=()=>A.evaluate(()=>getComputedStyle($('#set .card')).backgroundColor);
  const want={amoled:{sage:['rgb(0, 0, 0)','#121515'],warm:['rgb(0, 0, 0)','#130b04'],sun:['rgb(0, 0, 0)','#110f04'],green:['rgb(0, 0, 0)','#07110a'],teal:['rgb(0, 0, 0)','#051110'],blue:['rgb(0, 0, 0)','#060b16'],violet:['rgb(0, 0, 0)','#0c0817'],rose:['rgb(0, 0, 0)','#12070d']},
    dark:{sage:['rgb(22, 29, 32)','#212b2f'],warm:['rgb(34, 22, 11)','#33210f'],sun:['rgb(32, 28, 8)','#302a0c'],green:['rgb(14, 30, 19)','#162d1d'],teal:['rgb(10, 30, 29)','#112e2c'],blue:['rgb(14, 23, 41)','#15233d'],violet:['rgb(23, 17, 42)','#22193f'],rose:['rgb(35, 16, 26)','#341728']},
    light:{sage:['rgb(228, 233, 230)','#f7f8f6'],warm:['rgb(255, 227, 199)','#fff6ec'],sun:['rgb(255, 240, 179)','#fffbe6'],green:['rgb(212, 241, 218)','#f0fbf2'],teal:['rgb(204, 239, 236)','#edfaf8'],blue:['rgb(217, 231, 255)','#f1f6ff'],violet:['rgb(231, 219, 255)','#f6f1ff'],rose:['rgb(255, 220, 236)','#fff1f7']}};
  const seen={};
  for(const th of ['amoled','dark','light']){
    await A.click('#s-theme [data-v="'+th+'"]');
    const bad=[];
    for(const k of ['sage','warm','sun','green','teal','blue','violet','rose']){
      await A.click('#s-desk .sw[data-k="'+k+'"]');await A.waitForTimeout(60);L=await look(A);seen[th+k]=L.body;
      if(L.body!==want[th][k][0]||L.bar!==want[th][k][1])bad.push(k+': '+L.body+' '+L.bar);
      if(th==='amoled'&&k==='warm')await shot(A,'settings-amoled-warm');
      if(th==='dark'&&k==='blue')await shot(A,'settings-dark-blue');
    }
    ok(!bad.length,th+': each desk color changes the app ('+(th==='amoled'?'the background stays pure black, the buttons and panels take the color':'its own shade')+')'+(bad.length?' – '+bad.join('; '):''));
  }
  ok(new Set(['sage','warm','sun','green','teal','blue','violet','rose'].map(k=>seen['dark'+k])).size===8&&new Set(['sage','warm','sun','green','teal','blue','violet','rose'].map(k=>seen['light'+k])).size===8,'dark and light: the 8 desk colors are 8 different backgrounds');
  ok(await A.evaluate(()=>[...document.querySelectorAll('#s-desk .sw')].map(b=>getComputedStyle(b).backgroundColor).join('|'))==='rgb(127, 154, 142)|rgb(255, 138, 31)|rgb(255, 198, 26)|rgb(47, 191, 91)|rgb(23, 184, 171)|rgb(59, 130, 246)|rgb(139, 92, 246)|rgb(255, 79, 154)','back in the light theme the swatches stay the same bright colors');
  // the accent color (selected buttons, tabs, links, the Pro badge) follows the desk color too – vivid on black
  const acc={};
  for(const th of ['amoled','light']){await A.click('#s-theme [data-v="'+th+'"]');
    for(const k of ['sage','warm','blue','rose']){await A.click('#s-desk .sw[data-k="'+k+'"]');await A.waitForTimeout(40);
      acc[th+k]=await A.evaluate(()=>getComputedStyle(document.documentElement).getPropertyValue('--accent').trim())}}
  ok(acc.amoledwarm==='#ff9a3d'&&acc.amoledblue==='#5c9dff'&&acc.amoledrose==='#ff6fb0'&&acc.lightwarm==='#c45500'&&acc.lightblue==='#1d5bd0'&&acc.lightrose==='#cc2a74'&&acc.amoledsage!==acc.amoledwarm,'the accent color changes with the desk: bright orange / blue / pink on black, deeper shades on light – '+JSON.stringify(acc));
  await A.click('#s-theme [data-v="amoled"]');await A.click('#s-desk .sw[data-k="rose"]');await A.waitForTimeout(60);await shot(A,'settings-amoled-pink');
  await A.click('#s-desk .sw[data-k="blue"]');await A.waitForTimeout(60);await shot(A,'settings-amoled-blue');
  await A.click('#s-theme [data-v="light"]');await A.click('#s-desk .sw[data-k="warm"]');await A.waitForTimeout(60);await shot(A,'settings-light-orange');
  await A.click('#s-theme [data-v="dark"]');await A.click('#s-desk .sw[data-k="green"]');await A.waitForTimeout(60);await shot(A,'settings-dark-green');
  await A.click('#s-theme [data-v="amoled"]');await A.click('#s-desk .sw[data-k="sage"]');await A.click('#s-ok');

  // ---- 3. the ☰ menu and the sun/moon button
  await A.click('#menub');await A.waitForTimeout(150);
  const mt=await A.evaluate(()=>[...document.querySelectorAll('#mtheme button')].map(b=>(b.getAttribute('aria-label')||b.textContent)+(b.getAttribute('aria-pressed')==='true'?'*':'')).join());
  ok(mt==='Auto,Light,Dark,AMOLED black*','☰ menu → Theme: Auto ☀ ☾ and a black dot (AMOLED black), pressed');
  const mm=await A.evaluate(()=>{const m=$('#mtheme'),r=m.getBoundingClientRect(),p=$('#menu').getBoundingClientRect();return r.right<=p.right+0.5&&m.scrollWidth<=m.clientWidth+1});
  ok(mm,'… the four buttons fit in the menu');
  await shot(A,'menu-amoled');
  await A.click('#mtheme [data-v="light"]');await A.waitForTimeout(100);
  ok((await look(A)).body==='rgb(228, 233, 230)','menu → ☀: light');
  await A.click('#mtheme [data-v="amoled"]');await A.waitForTimeout(100);
  ok((await look(A)).desk==='#000','menu → black dot: AMOLED');
  await A.keyboard.press('Escape');await A.mouse.click(550,700);await A.waitForTimeout(150);
  await A.click('#themeb');await A.waitForTimeout(100);L=await look(A);
  ok(!L.amo&&L.body==='rgb(228, 233, 230)','the sun button in AMOLED: light');
  await A.click('#themeb');await A.waitForTimeout(100);L=await look(A);
  ok(L.amo&&L.set==='amoled'&&L.desk==='#000','the moon button brings back AMOLED (it remembers the dark look you chose), not the grey dark');
  await A.click('#menub');await A.click('#mtheme [data-v="dark"]');await A.keyboard.press('Escape');await A.mouse.click(550,700);await A.waitForTimeout(100);
  await A.click('#themeb');await A.click('#themeb');await A.waitForTimeout(100);L=await look(A);
  ok(!L.amo&&L.set==='dark'&&L.body==='rgb(22, 29, 32)','… and after choosing Dark, the moon button brings back Dark');
  await A.click('#menub');await A.click('#mtheme [data-v="amoled"]');await A.keyboard.press('Escape');await A.mouse.click(550,700);await A.waitForTimeout(100);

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
    ok(su,w+' px: the first-run window – the 4 themes fit in the card, every name readable with room around it');
    await P.click('#setup [aria-label="Theme"] [data-v="amoled"]');if(w===360)await shot(P,'setup-phone');
    await P.click('#setup .su-yn [data-v="0"]');await P.click('#su-go');await P.waitForSelector('#setup',{state:'detached'});
    await P.click('#menub');await P.waitForTimeout(150);
    ok(await P.evaluate(()=>{const m=$('#mtheme'),r=m.getBoundingClientRect(),p=$('#menu').getBoundingClientRect();return r.right<=p.right+0.5&&r.left>=p.left-0.5}),w+' px: the ☰ menu – the four theme buttons fit');
    await P.click('#setb');await P.waitForTimeout(200);
    const sf=await P.evaluate(()=>{const c=$('#set .card'),cr=c.getBoundingClientRect();
      return {btn:[...document.querySelectorAll('#s-theme button')].every(b=>{const r=b.getBoundingClientRect();return r.left>=cr.left-0.5&&r.right<=cr.right+0.5&&b.scrollWidth<=b.clientWidth+1}),
        ov:c.scrollWidth<=c.clientWidth+1,page:document.documentElement.scrollWidth<=innerWidth}});
    ok(sf.btn&&sf.ov&&sf.page,w+' px: Settings – Auto / Light / Dark / AMOLED fit, every word whole, no sideways scroll');
    if(w===360)await shot(P,'settings-phone');
    ok(!P.errs.length,w+' px: no errors'+(P.errs.length?' – '+P.errs.join(' | '):''));
  }

  // ---- 9. the offline list is new (the app's files changed)
  ok(+(fs.readFileSync(path.join(SITE,'app','sw.js'),'utf8').match(/sb-v(\d+)/)||[])[1]>=69,'sw.js: new cache version');

  await b.close();console.log(fails?fails+' FAILED':'ALL PASSED');process.exit(fails?1:0);
})().catch(e=>{console.error(e);process.exit(1)});
