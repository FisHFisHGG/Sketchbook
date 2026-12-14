// Update 36 (asked by the owner, after a video of another notebook app): the open notebook looks like a real album – the
// pages under the open ones are thin sheets on the edges, the cover board in the notebook's colour shows around them (front
// cover on the left, back cover on the right), a soft shadow under the whole book and a shaded gutter – and the tools can
// slide away into the bottom edge (the tab above them) and come back; the page gets their room.
// How to run (from this folder, with Java installed):
//   npm i --no-save playwright firebase-tools
//   npx firebase emulators:exec --only auth,firestore --project sketchbook-b1de1 "node update36-test.js"
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const SITE=path.join(__dirname,'..'),SHOTS=process.env.SHOTS||'';
const mime={'.html':'text/html','.js':'text/javascript','.png':'image/png','.svg':'image/svg+xml','.webmanifest':'application/manifest+json','.woff2':'font/woff2','.json':'application/json'};
let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
const shot=async(p,n)=>{if(SHOTS){fs.mkdirSync(SHOTS,{recursive:true});await p.screenshot({path:path.join(SHOTS,n+'.png')})}};
(async()=>{
  ok(+(fs.readFileSync(path.join(SITE,'app','sw.js'),'utf8').match(/sb-v(\d+)/)||[])[1]>=74,'sw.js: new cache version');
  require('http').createServer((q,res)=>{let f=decodeURIComponent(new URL(q.url,'http://x').pathname);f=path.join(SITE,f);if(f.endsWith(path.sep))f=path.join(f,'index.html');
    if(f.startsWith(SITE)&&fs.existsSync(f)&&fs.statSync(f).isFile()){res.writeHead(200,{'Content-Type':mime[path.extname(f)]||'application/octet-stream'});res.end(fs.readFileSync(f))}else{res.writeHead(404);res.end('nf')}}).listen(5243,'127.0.0.1');
  const b=await chromium.launch();
  const URL0='http://127.0.0.1:5243/app/?emu=127.0.0.1';
  const all=[];
  const start=async(o,em)=>{const ctx=await b.newContext(o);await ctx.addInitScript(()=>{try{localStorage.setItem('sb-tour','99')}catch(e){}});await ctx.route(u=>u.hostname!=='127.0.0.1',r=>r.abort());
    const A=await ctx.newPage();A.errs=[];A.on('pageerror',e=>A.errs.push(e.message));all.push(A);await A.goto(URL0);
    await A.waitForSelector('#a-em',{timeout:15000});await A.click('.btn2');await A.fill('#a-em',em);await A.fill('#a-pw','secret123');await A.click('#acc-body button[type=submit]');
    await A.waitForFunction(()=>ACC.libUid&&!ACC.gate&&data.length,null,{timeout:20000});
    await A.waitForSelector('#srv',{timeout:8000});await A.click('#srv .srv-opt[data-v="youtube"]');await A.click('#srv .btn');await A.waitForSelector('#srv',{state:'detached'});
    await A.waitForSelector('#setup',{timeout:8000});await A.click('#setup .su-yn [data-v="0"]');await A.click('#su-go');await A.waitForSelector('#setup',{state:'detached'});await A.waitForTimeout(600);
    return A};
  const A=await start({viewport:{width:1280,height:800}},'album36@example.com');
  // a notebook of 120 pages with a golden cover
  await A.evaluate(()=>{const nb=mk('Recipes',data.length,'p');nb.color='#c99a2e';nb.pages=[];for(let i=0;i<120;i++){nb.pages.push(null);nb.ps[i]={p:i%2?'lines':'dots',c:'#f6f2e8'}}data.push(nb);persist();SET.oanim=false;showBrowse(nb)});
  await A.waitForTimeout(900);
  const st=()=>A.evaluate(()=>{const pr=$('#pr').style.boxShadow,pl=$('#pl').style.boxShadow,sp=$('#sp'),a=getComputedStyle(sp,'::after'),bf=getComputedStyle(sp,'::before');
    const gold=s=>/rgb\(201, ?154, ?46\)/.test(s);return {pr,pl,shut:sp.classList.contains('shut'),gut:a.display!=='none'&&/gradient/.test(a.backgroundImage),dk:sp.querySelectorAll('.dk').length,
      gr:gold(pr),gl:gold(pl),nr:(pr.match(/px 0px/g)||[]).length,blur:bf.filter,bl:parseFloat(bf.left)/sp.offsetWidth}});
  let s0=await st();
  ok(s0.shut&&!s0.gut&&s0.bl>.4&&s0.dk===0,'closed: no gutter, and the shadow sits only under the cover (not on the empty left half)');
  await shot(A,'closed');
  await A.evaluate(()=>flip(0));await A.waitForTimeout(1500);
  let s1=await st();
  ok(!s1.shut&&s1.gut&&s1.dk===0,'open: the gutter is shaded and there are no slabs fanned out behind the pages (before: big blocks on the side)');
  ok(s1.gr&&s1.gl,'the cover board in the notebook’s colour shows around the pages – the back cover on the right, the inside of the front cover on the left'+(s1.gr&&s1.gl?'':' ['+s1.pr.slice(0,300)+']'));
  await A.evaluate(()=>{cs=30;renderBrowse()});await A.waitForTimeout(400);
  const s2=await st();
  const sheets=x=>(x.match(/rgb\(\d+, ?\d+, ?\d+\)/g)||[]).length;
  ok(s2.gr&&s2.gl&&sheets(s2.pr)>=8&&sheets(s2.pl)>=8,'in the middle: thin sheets on both sides, with the front and back covers under them');
  ok(s2.blur==='none','the shadow under the book has no blur filter (light for tablets)');
  await shot(A,'middle');
  // fitting: the book with its edges still stays between the bars
  ok(await A.evaluate(()=>{const r=$('#sp').getBoundingClientRect(),t=$('#bv .bar').getBoundingClientRect(),bb=$('#bv .bar.bot').getBoundingClientRect(),e=edgeW($('#sp').offsetWidth,cur.pages.length);return r.top>=t.bottom&&r.bottom+e.b<=bb.top+2&&r.left-e.x>=0&&r.right+e.x<=innerWidth}),'the book with its sheets and board fits between the bars');
  // a turn still lands exactly
  await A.evaluate(()=>flip(31,600));await A.waitForTimeout(1300);
  ok(await A.evaluate(()=>cs===31&&!flipping&&$('#fl').style.display==='none'&&!document.querySelector('#sp .dk')),'a page turn works and lands (no slabs come back)');
  await A.evaluate(()=>{cs=59;renderBrowse()});await A.waitForTimeout(300);
  const s3=await st();ok(s3.gr&&sheets(s3.pr)<=4,'the last pages: the right side is the back cover only');

  // ---- the tools slide away
  await A.evaluate(()=>{cs=1;renderBrowse();showEditor(2)});await A.waitForTimeout(900);
  const ed0=await A.evaluate(()=>{const g=$('#dgrab'),d=$('#dock'),gr=g.getBoundingClientRect(),dr=d.getBoundingClientRect();return {ph:$('#paper').getBoundingClientRect().height,ex:g.getAttribute('aria-expanded'),lab:g.getAttribute('aria-label'),
    above:gr.bottom<=dr.top+2&&Math.abs((gr.left+gr.width/2)-(dr.left+dr.width/2))<2,vis:getComputedStyle(d).visibility}});
  ok(ed0.above&&ed0.ex==='true'&&ed0.lab==='Hide the tools'&&ed0.vis==='visible','the editor: a small tab sits on top of the tools, in the middle (“Hide the tools”)');
  ok(await A.evaluate(()=>{const b=$('#ed>.bar.bot.ed').getBoundingClientRect(),d=$('#dock').getBoundingClientRect();return Math.abs(d.top-b.top)<=6}),'… the tab takes no room of its own: the tools, the page and the menus stay where they were');
  await A.click('#dock [data-t="pen"]');await A.waitForSelector('#tsheet:not(.hidden)');
  ok(await A.evaluate(()=>{const t=$('#tsheet').getBoundingClientRect(),d=$('#dock').getBoundingClientRect();return t.bottom<=d.top-4&&t.bottom>=d.top-24}),'… the tool menu opens just above the tools, as before');
  await A.click('#dgrab');await A.waitForTimeout(500);
  const ed1=await A.evaluate(()=>{const g=$('#dgrab'),gr=g.getBoundingClientRect();return {dh:$('#ed').classList.contains('dh'),vis:getComputedStyle($('#dock')).visibility,ph:$('#paper').getBoundingClientRect().height,ts:$('#tsheet').classList.contains('hidden'),
    ex:g.getAttribute('aria-expanded'),lab:g.getAttribute('aria-label'),bottom:innerHeight-gr.bottom,env:JSON.parse(localStorage.getItem('sb-opt')).e.dh}});
  ok(ed1.dh&&ed1.vis==='hidden'&&ed1.ts,'tap the tab: the tools slide away into the bottom edge (and the tool menu closes)');
  ok(ed1.ph>ed0.ph+20,'… the page gets their room ('+Math.round(ed0.ph)+' → '+Math.round(ed1.ph)+' px tall)');
  ok(ed1.ex==='false'&&ed1.lab==='Show the tools'&&ed1.bottom<30,'… the tab stays at the bottom: “Show the tools”');
  ok(ed1.env===true,'… remembered (sb-opt)');
  await shot(A,'tools-away');
  // drawing still works with the tool you had
  const before=await A.evaluate(()=>cv.toDataURL().length);
  const r=await A.evaluate(()=>{const q=$('#cv').getBoundingClientRect();return [q.left,q.top,q.width,q.height]});
  await A.mouse.move(r[0]+r[2]*.3,r[1]+r[3]*.4);await A.mouse.down();await A.mouse.move(r[0]+r[2]*.6,r[1]+r[3]*.45,{steps:8});await A.mouse.up();await A.waitForTimeout(300);
  ok(await A.evaluate(b0=>cv.toDataURL().length!==b0,before),'with the tools away you keep drawing with the pen');
  // another page: still away
  await A.click('#back');await A.waitForTimeout(700);await A.evaluate(()=>showEditor(3));await A.waitForTimeout(700);
  ok(await A.evaluate(()=>$('#ed').classList.contains('dh')&&$('#dgrab').getAttribute('aria-label')==='Show the tools'),'another page: the tools are still away');
  await A.focus('#dgrab');await A.keyboard.press('Enter');await A.waitForTimeout(500);
  const ed2=await A.evaluate(()=>({dh:$('#ed').classList.contains('dh'),vis:getComputedStyle($('#dock')).visibility,ph:$('#paper').getBoundingClientRect().height,lab:$('#dgrab').getAttribute('aria-label')}));
  ok(!ed2.dh&&ed2.vis==='visible'&&Math.abs(ed2.ph-ed0.ph)<2&&ed2.lab==='Hide the tools','Enter on the tab (keyboard): the tools come back, the page as before');
  ok(await A.evaluate(()=>GEST.some(g=>g[0]==='Hide the tools')),'Help & shortcuts says how');
  // writing: the text bar sits above the tools – the tab steps aside so it doesn't cover it
  await A.click('#dock [data-t="text"]');await A.keyboard.press('Escape');
  const r2=await A.evaluate(()=>{const q=$('#cv').getBoundingClientRect();return [q.left+q.width*.4,q.top+q.height*.5]});
  await A.mouse.click(r2[0],r2[1]);await A.waitForTimeout(400);await A.keyboard.type('Hello');await A.waitForTimeout(200);
  ok(await A.evaluate(()=>!$('#tbar').classList.contains('hidden')&&getComputedStyle($('#dgrab')).visibility==='hidden'),'writing: the text bar shows above the tools and the tab steps aside');
  await A.evaluate(()=>{endFloat&&endFloat()});await A.keyboard.press('Escape');await A.waitForTimeout(200);
  // phones: 390 and 360 px, and one turned sideways
  for(const [w,h] of [[390,844],[360,740]]){
    const P=await start({viewport:{width:w,height:h},deviceScaleFactor:1,isMobile:true,hasTouch:true},'album36p'+w+'@example.com');
    await P.evaluate(()=>{showBrowse(data[0])});await P.waitForTimeout(800);await P.evaluate(()=>showEditor(0));await P.waitForTimeout(800);
    const f=await P.evaluate(()=>{const d=$('#dock').getBoundingClientRect(),g=$('#dgrab').getBoundingClientRect();return {fit:d.left>=0&&d.right<=innerWidth&&document.documentElement.scrollWidth<=innerWidth,g:g.width>=56&&g.height>=18}});
    ok(f.fit&&f.g,w+' px phone: the tools and the tab fit (the tab is big enough to tap)');
    await P.tap('#dgrab');await P.waitForTimeout(500);
    ok(await P.evaluate(()=>{const g=$('#dgrab').getBoundingClientRect();return $('#ed').classList.contains('dh')&&getComputedStyle($('#dock')).visibility==='hidden'&&g.bottom<=innerHeight&&g.top>innerHeight-60}),'… tap: the tools go away, the tab waits at the bottom');
    await shot(P,'phone'+w+'-away');
    await P.tap('#dgrab');await P.waitForTimeout(500);
    ok(await P.evaluate(()=>!$('#ed').classList.contains('dh')&&getComputedStyle($('#dock')).visibility==='visible'),'… tap again: they’re back');
    if(w===390){
      await P.setViewportSize({width:844,height:390});await P.waitForTimeout(700);
      const l0=await P.evaluate(()=>$('#paper').getBoundingClientRect().width);
      await P.tap('#dgrab');await P.waitForTimeout(600);
      const l1=await P.evaluate(()=>({w:$('#paper').getBoundingClientRect().width,col:$('#ed>.bar.bot.ed').getBoundingClientRect().width}));
      ok(l1.col<120&&l1.w>=l0,'phone turned sideways: the tools’ column narrows to the tab when they’re away ('+Math.round(l1.col)+' px)');
      await P.tap('#dgrab');await P.waitForTimeout(400);
    }
  }
  const errs=all.flatMap(p=>p.errs);ok(!errs.length,'no errors in the pages'+(errs.length?': '+errs.slice(0,3).join(' | '):''));
  console.log(fails?'\n'+fails+' FAILED':'\nALL PASSED');
  await b.close();process.exit(fails?1:0);
})().catch(e=>{console.error('ERR',e);process.exit(1)});
