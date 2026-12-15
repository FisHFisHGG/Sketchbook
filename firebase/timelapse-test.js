// Timelapse (Update 20, the notebook opens in Update 21): how a page was drawn is recorded on the device (the rectangle each
// change touched, taken from the undo history), and made into a short vertical video (1080×1920, MP4) for TikTok, Reels and
// Shorts: the notebook opens, its pages turn forwards only, and the drawing comes back.
// Checks: the recording (strokes, undo, a second visit goes on, pages moved before it, a deleted page, when each frame was
// drawn), what it costs while drawing, the window (Share → Timelapse video and the editor's button; one page, the two pages,
// the whole notebook), the preview, the video itself (size, length, what its frames show: the closed cover, the book opening,
// the drawing growing, the end card), a page drawn before recording (reveals itself), an empty page, the whole notebook (only
// forwards, a page changed later drawn in its place, memory), “Hide the other pages”, phones, no errors.
// How to run (from this folder, with Java installed):
//   npm i --no-save playwright firebase-tools
//   npx firebase emulators:exec --only auth,firestore --project sketchbook-b1de1 "node timelapse-test.js"
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const SITE=path.join(__dirname,'..');
const mime={'.html':'text/html','.js':'text/javascript','.png':'image/png','.svg':'image/svg+xml','.webmanifest':'application/manifest+json','.woff2':'font/woff2','.json':'application/json'};
const SHOTS=process.env.SHOTS||'';
const answerSurvey=async(p,v='youtube')=>{try{await p.waitForSelector('#srv',{timeout:4000})}catch(e){return false}await p.click('#srv .srv-opt[data-v="'+v+'"]');await p.click('#srv .btn');await p.waitForSelector('#srv',{state:'detached'});await answerSetup(p);return true};
const answerSetup=async(p,st='0')=>{try{await p.waitForSelector('#setup',{timeout:5000})}catch(e){return false}await p.click('#setup .su-yn [data-v="'+st+'"]');await p.click('#su-go');await p.waitForSelector('#setup',{state:'detached'});return true}; // the first-run window (theme, font, usage statistics)
let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
(async()=>{
  require('http').createServer((q,res)=>{const u=decodeURIComponent(new URL(q.url,'http://x').pathname);if(!u.startsWith('/Sketchbook/')){res.writeHead(404);return res.end()}
    let f=path.join(SITE,u.slice('/Sketchbook/'.length));if(u.endsWith('/'))f=path.join(f,'index.html');
    if(f.startsWith(SITE)&&!/^(firebase|\.git)\b|CLAUDE/.test(path.relative(SITE,f))&&fs.existsSync(f)&&fs.statSync(f).isFile()){res.writeHead(200,{'Content-Type':mime[path.extname(f)]||'application/octet-stream'});return res.end(fs.readFileSync(f))}
    res.writeHead(404,{'Content-Type':'text/html'});res.end(fs.readFileSync(path.join(SITE,'404.html')))}).listen(5198,'127.0.0.1');
  const b=await chromium.launch();
  const URL0='http://127.0.0.1:5198/Sketchbook/app/?emu=127.0.0.1';
  const ctxOf=async(o={})=>{const ctx=await b.newContext({viewport:{width:1100,height:850},...o});await ctx.addInitScript(()=>{try{localStorage.setItem('sb-tour','99')}catch(e){}});return ctx};
  const open=async(ctx,name)=>{const p=await ctx.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(name+': '+e.message));await p.goto(URL0);return p};
  const ready=p=>p.waitForFunction(()=>ACC.libUid&&!ACC.gate&&data.length&&$('#boot').classList.contains('hidden'),null,{timeout:30000});
  const signUp=async(p,em)=>{await p.waitForSelector('#a-em',{timeout:15000});await p.click('.btn2');await p.fill('#a-em',em);await p.fill('#a-pw','secret123');await p.click('#acc-body button[type=submit]');await ready(p);await answerSurvey(p);await p.waitForTimeout(600)};
  const shot=async(p,n)=>{if(SHOTS)await p.screenshot({path:path.join(SHOTS,n+'.png')})};
  // a stroke with the mouse, from (x0,y0) to (x1,y1) as parts of the canvas
  const stroke=async(p,x0,y0,x1,y1,steps=12)=>{const r=await p.evaluate(()=>{const b=cv.getBoundingClientRect();return {x:b.left,y:b.top,w:b.width,h:b.height}});
    await p.mouse.move(r.x+x0*r.w,r.y+y0*r.h);await p.mouse.down();for(let k=1;k<=steps;k++)await p.mouse.move(r.x+(x0+(x1-x0)*k/steps)*r.w,r.y+(y0+(y1-y0)*k/steps)*r.h+Math.sin(k)*2);await p.mouse.up();await p.waitForTimeout(40)};
  const idx=p=>p.evaluate(async()=>{const L=await idbGet('tl:'+P2+cur.id);return (L||[]).map(e=>({id:e.id,n:e.n,c:e.c,z:e.z,h:e.h,i:e.i}))});
  const frames=(p,id)=>p.evaluate(async id=>{const db=await idb();return new Promise(r=>{const t=db.transaction('kv'),q=t.objectStore('kv').getAll(IDBKeyRange.bound('tlf:'+id+':','tlf:'+id+':￿'));t.oncomplete=()=>r(q.result.map(f=>({x:f.x,y:f.y,w:f.w,h:f.h,c:f.c,s:f.b.size,ty:f.b.type,t:f.t})))})},id);

  const CA=await ctxOf(),A=await open(CA,'A');await signUp(A,'tl@example.com');
  // a new notebook, opened at its first page
  await A.evaluate(()=>{const b=mk('Timelapse test',0);data.push(b);persist();showBrowse(b)});await A.waitForTimeout(500);
  await A.evaluate(()=>{cur.pages=[null,null,null,null];persist();showEditor(0)});await A.waitForSelector('#ed:not(.hidden)');await A.waitForTimeout(300);
  ok(await A.evaluate(()=>!!TLS&&TLS.i===0&&!$('#tlb').classList.contains('hidden')),'the editor opens a page: the timelapse is listening, and the editor has the Timelapse button');

  // ======== what it costs while drawing
  await A.evaluate(()=>{const o=tlCatch;window._tlT=[];tlCatch=(a,b)=>{const t=performance.now();o(a,b);_tlT.push(performance.now()-t)};const h=histAdd;window._haT=[];histAdd=()=>{const t=performance.now();h();_haT.push(performance.now()-t)}});
  for(let k=0;k<24;k++)await stroke(A,.1+k*.03,.12,.25+k*.025,.5+(k%5)*.08);
  await A.click('#undo');await A.waitForTimeout(150);
  await stroke(A,.2,.75,.8,.8);
  const cost=await A.evaluate(()=>{const s=a=>a.reduce((x,y)=>x+y,0)/Math.max(1,a.length);return {tl:s(_tlT),ha:s(_haT),max:Math.max(..._tlT),n:_tlT.length}});
  ok(cost.tl<6,'recording costs almost nothing while drawing: '+cost.tl.toFixed(2)+' ms per stroke on average (max '+cost.max.toFixed(1)+' ms), the undo step itself '+cost.ha.toFixed(2)+' ms');
  await A.click('#back');await A.waitForSelector('#bv:not(.hidden)');await A.waitForTimeout(1500);
  let L=await idx(A);const h0=await A.evaluate(()=>tlHash(cur.pages[0]));
  ok(L.length===1&&L[0].n>=25&&L[0].h===h0&&L[0].i===0,'leaving the page: one timelapse with '+(L[0]&&L[0].n)+' frames (24 strokes, the undo, one more), tied to the page by its picture');
  let F=await frames(A,L[0].id);
  ok(F.length===L[0].n&&F.every(f=>f.w>0&&f.h>0&&f.w<=900&&f.h<=1200)&&F.slice(1).every(f=>f.w*f.h<900*1200*.6),'each frame is only the rectangle that changed (the biggest '+Math.max(...F.map(f=>f.w))+'×'+Math.max(...F.map(f=>f.h))+' px), as WebP: '+(L[0].z/1024).toFixed(0)+' KB in all ('+(L[0].z/1024/L[0].n).toFixed(1)+' KB a frame)');
  ok(F[0].c===1&&F.every(f=>f.c>=1),'a new blank page: no starting frame, every frame is one change');
  ok(F.every((f,k)=>f.t>0&&(!k||f.t>=F[k-1].t)),'each frame knows when it was drawn (so two pages play in the order they were drawn)');

  // ======== a second visit goes on; pages added before it don't lose it
  await A.evaluate(()=>showEditor(0));await A.waitForSelector('#ed:not(.hidden)');await A.waitForTimeout(400);
  for(let k=0;k<3;k++)await stroke(A,.15,.9-k*.03,.85,.88-k*.03);
  await A.click('#back');await A.waitForSelector('#bv:not(.hidden)');await A.waitForTimeout(1500);
  const n1=L[0].n;L=await idx(A);
  ok(L.length===1&&L[0].n===n1+3,'the second visit goes on with the same timelapse (+3 frames, no extra starting frame)');
  await A.evaluate(async()=>{await savesDone();cur._sv=(cur._sv||0)+1;PA().forEach(a=>a.splice(0,0,null));persist()}); // a new page before it: it moves to page 2
  ok(await A.evaluate(async()=>{const e=await tlFor(cur,1);return !!e&&e.n>20}),'a page added before it: the drawing (now page 2) still finds its timelapse');

  // ======== the window: Share → Timelapse video
  await A.evaluate(()=>{cur.cs=0;showBrowse(cur)});await A.waitForFunction(()=>!flipping&&cs===0,null,{timeout:15000});await A.waitForTimeout(300);
  await A.click('#bshare');await A.waitForSelector('#shd:not(.hidden)');
  ok(await A.evaluate(()=>/Timelapse video/.test($('#sh-tl').textContent)&&/TikTok, Reels and Shorts/.test($('#sh-tl').textContent)),'Share has “Timelapse video” – for TikTok, Reels and Shorts');
  await A.click('#sh-tl');await A.waitForSelector('#tld:not(.hidden)');
  await A.waitForFunction(()=>/changes recorded/.test($('#tl-meta').textContent),null,{timeout:10000});
  const meta=await A.evaluate(()=>({t:$('#tl-meta').textContent,pages:[...$('#tl-pages').children].map(x=>x.textContent+':'+x.getAttribute('aria-pressed')),hidden:$('#tl-pages').classList.contains('hidden')}));
  ok(/^2[89] changes recorded on these pages · a video of about \d+ seconds\.$/.test(meta.t)&&!meta.hidden&&meta.pages.join()==='Page 1:false,Page 2:false,Pages 1–2:true,Whole notebook:false','the window offers each open page, both, or the whole notebook – both are picked: “'+meta.t+'”');
  await A.waitForTimeout(1200);
  const pv=await A.evaluate(()=>{const c=$('#tl-pc'),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let dark=0;for(let i=0;i<d.length;i+=4)if(d[i]<90&&d[i+1]<90&&d[i+2]<90)dark++;return dark});
  ok(pv>20,'the preview plays the video, small and live, before it is made ('+pv+' dark pixels of ink so far)');
  await shot(A,'tl-1-window');
  // make it
  const t0=Date.now();await A.click('#tl-go');
  await A.waitForFunction(()=>/Your video is ready/.test($('#tl-st').textContent)||/couldn’t/.test($('#tl-st').textContent),null,{timeout:120000});
  const made=Date.now()-t0;
  const v=await A.evaluate(async()=>{const vid=$('#tl-vid');await new Promise(r=>{if(vid.readyState>=1)r();else vid.onloadedmetadata=r;setTimeout(r,4000)});
    const S=await tlSrc(cur,0,'spread');return {st:$('#tl-st').textContent,w:vid.videoWidth,h:vid.videoHeight,d:vid.duration,plan:tlPlan(S).total,shown:!vid.classList.contains('hidden'),save:!$('#tl-save').classList.contains('hidden'),src:vid.src.slice(0,5),can:vid.canPlayType('video/mp4; codecs="avc1.640028"')}});
  ok(/Your video is ready \(\d+\.\d MB\)\. Post it on TikTok, Instagram Reels or YouTube Shorts\./.test(v.st)&&v.shown&&v.save,'the video is made in '+(made/1000).toFixed(1)+' s and plays in the window, with Save video: “'+v.st+'”');
  ok(v.w===1080&&v.h===1920&&Math.abs(v.d-v.plan)<.4,'it is vertical 1080×1920 and '+(v.d||0).toFixed(1)+' s long (planned '+v.plan.toFixed(1)+' s)');
  await shot(A,'tl-2-ready');
  // what its frames show: the closed notebook, the cover opening, the empty page, half drawn, the whole drawing, the end card
  const look=await A.evaluate(async()=>{const vid=$('#tl-vid');vid.pause();const c=document.createElement('canvas');c.width=270;c.height=480;const g=c.getContext('2d');
    const px=(x,y)=>[...g.getImageData(x,y,1,1).data].slice(0,3);
    const at=async t=>{await new Promise(r=>{vid.onseeked=r;vid.currentTime=t;setTimeout(r,3000)});g.drawImage(vid,0,0,270,480);const d=g.getImageData(0,40,270,400).data;let dark=0;for(let i=0;i<d.length;i+=4)if(d[i]<90&&d[i+1]<90&&d[i+2]<90)dark++;return {dark,url:c.toDataURL('image/jpeg',.7),mid:px(135,160)}};
    const A=tlPlan(await tlSrc(cur,0,'spread')).A,dr=A.find(a=>a.k==='draw'),op=A.find(a=>a.k==='open');
    const cl=await at(.65),half=await at(op.t0+(op.t1-op.t0)*.45),a=await at(dr.t0+.2),m=await at((dr.t0+dr.t1)/2),e=await at(dr.t1+.1),o=await at(vid.duration-.2);
    const col=cur.color.match(/\w\w/g).map(h=>parseInt(h,16));
    return {cover:Math.max(...cl.mid.map((v,k)=>Math.abs(v-col[k]))),a:a.dark,m:m.dark,e:e.dark,o:o.dark,urls:[cl.url,half.url,a.url,m.url,e.url,o.url],acts:A.map(a=>a.k).join(' ')}});
  ok(look.cover<40,'it starts with the notebook closed: its cover in the middle of the video (colour off by '+look.cover+')');
  ok(look.acts==='in open draw hold end','then the cover opens, the page draws itself, a pause, the end card ('+look.acts+')');
  ok(look.a<look.m&&look.m<look.e&&look.e>200&&look.o<look.e,'its frames: the open page empty ('+look.a+'), half drawn ('+look.m+'), the whole drawing ('+look.e+'), then the end card ('+look.o+')');
  if(SHOTS)look.urls.forEach((u,k)=>fs.writeFileSync(path.join(SHOTS,'tl-frame-'+k+'.jpg'),Buffer.from(u.split(',')[1],'base64')));
  // one page, or the whole notebook
  await A.evaluate(()=>[...$('#tl-pages').children].find(x=>x.textContent==='Page 2').click());
  await A.waitForFunction(()=>/recorded on this page/.test($('#tl-meta').textContent),null,{timeout:10000});
  await A.evaluate(()=>[...$('#tl-pages').children].find(x=>x.textContent==='Whole notebook').click());
  await A.waitForFunction(()=>/^The whole notebook/.test($('#tl-meta').textContent),null,{timeout:10000});
  ok(await A.evaluate(()=>/^The whole notebook: 1 page with drawings, 2[89] changes recorded · a video of about \d+ seconds\.$/.test($('#tl-meta').textContent)),'“Page 2” makes it about that page; “Whole notebook”: '+await A.evaluate(()=>$('#tl-meta').textContent));
  await A.click('#tl-x');await A.waitForSelector('#tld',{state:'hidden'});

  // ======== the editor's button; a page drawn before recording; an empty page
  await A.evaluate(()=>{const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');g.strokeStyle='#123';g.lineWidth=14;for(let k=0;k<8;k++){g.beginPath();g.moveTo(80,150+k*120);g.lineTo(820,200+k*110);g.stroke()}cur.pages[3]=c.toDataURL('image/webp',.85);persist()});
  await A.evaluate(()=>showEditor(3));await A.waitForSelector('#ed:not(.hidden)');await A.waitForTimeout(300);
  await A.click('#tlb');await A.waitForSelector('#tld:not(.hidden)');
  await A.waitForFunction(()=>/draws its lines one after another/.test($('#tl-meta').textContent),null,{timeout:10000});
  ok(await A.evaluate(()=>[...$('#tl-pages').children].map(x=>x.textContent+':'+x.getAttribute('aria-pressed')).join()==='Page 4:true,Pages 3–4:false,Whole notebook:false'&&/drawn before Foliet recorded/.test($('#tl-meta').textContent)),'a page drawn before recording: the editor’s button picks this page and makes a video that draws its lines one after another');
  await A.click('#tl-go');await A.waitForFunction(()=>/Your video is ready/.test($('#tl-st').textContent),null,{timeout:120000});
  ok(true,'… and the video is made');
  await A.click('#tl-x');
  // drawing on it now: the first frame is the page as it was (a starting frame), then the new strokes
  await stroke(A,.1,.92,.9,.95);await A.click('#back');await A.waitForSelector('#bv:not(.hidden)');await A.waitForTimeout(1500);
  L=await idx(A);const e3=L.find(e=>e.i===3);F=e3?await frames(A,e3.id):[];
  ok(e3&&F.length===2&&F[0].c===0&&F[0].w===900&&F[0].h===1200&&F[1].c===1,'drawing on a page that was drawn before: the timelapse starts with the page as it was (one full frame), then the new stroke');
  await A.evaluate(()=>showEditor(2));await A.waitForSelector('#ed:not(.hidden)');await A.click('#tlb');await A.waitForSelector('#tld:not(.hidden)');
  await A.waitForFunction(()=>/nothing on this page yet/.test($('#tl-meta').textContent),null,{timeout:10000});
  ok(await A.evaluate(()=>$('#tl-go').classList.contains('hidden')),'an empty page: “There’s nothing on this page yet…”, no button to make a video');
  const pvSig=()=>A.evaluate(()=>{const c=$('#tl-pc'),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let s=0;for(let i=0;i<d.length;i+=97)s=(s*31+d[i])%1e9;return s});
  const moving=async()=>{const v=new Set();for(let k=0;k<8;k++){v.add(await pvSig());await A.waitForTimeout(300)}return v.size};
  ok(await moving()>=4,'… but its preview still plays: the notebook opens onto the blank page (before: it froze)');
  for(const t of ['Pages 3–4','Page 3']){await A.evaluate(t=>[...$('#tl-pages').children].find(x=>x.textContent===t).click(),t);await A.waitForTimeout(t==='Page 3'?1500:700)}
  ok(await moving()>=4&&/nothing on this page yet/.test(await A.evaluate(()=>$('#tl-meta').textContent)),'picking the empty page while another preview is playing: no frozen, half-painted picture – it keeps playing');
  await A.click('#tl-x');

  // ======== a deleted page takes its timelapse with it
  await A.evaluate(()=>showEditor(3));await A.waitForSelector('#ed:not(.hidden)');
  await A.click('#delp');await A.click('#delp');await A.waitForSelector('#bv:not(.hidden)');await A.waitForTimeout(1500);
  L=await idx(A);const left=e3?await frames(A,e3.id):[];
  ok(!L.find(e=>e.id===(e3&&e3.id))&&!left.length&&L.length===1,'deleting the page deletes its timelapse (frames too); the other one stays');

  // ======== the whole notebook: spread by spread, forwards only; a page changed later is drawn in its place
  await A.evaluate(()=>showEditor(3));await A.waitForSelector('#ed:not(.hidden)');await A.waitForTimeout(300);
  for(let k=0;k<4;k++)await stroke(A,.15,.2+k*.15,.85,.25+k*.15);
  await A.click('#back');await A.waitForSelector('#bv:not(.hidden)');await A.waitForTimeout(800);
  const n1b=(await A.evaluate(async()=>(await tlFor(cur,1)).n));
  await A.evaluate(()=>showEditor(1));await A.waitForSelector('#ed:not(.hidden)');await A.waitForTimeout(300);
  await stroke(A,.1,.6,.9,.62); // later than page 4 – back on page 2
  await A.click('#back');await A.waitForSelector('#bv:not(.hidden)');await A.waitForTimeout(1500);
  await A.evaluate(()=>{const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');g.strokeStyle='#123';g.lineWidth=12;for(let k=0;k<6;k++){g.beginPath();g.arc(450,600,80+k*60,0,5);g.stroke()}const u=c.toDataURL('image/webp',.85);
    while(cur.pages.length<10)PA().forEach(a=>a.push(null));cur.pages[5]=u;cur.pages[7]=u;cur.pages[9]=u;persist()});
  const bk=await A.evaluate(async()=>{const S=await tlSrc(cur,0,'book'),T=tlPlan(S),e1=await tlFor(cur,1);
    const sp=T.A.filter(a=>a.k!=='in'&&a.k!=='open').map(a=>a.s),turns=T.A.filter(a=>a.k==='turn');
    const c=document.createElement('canvas');c.width=108;c.height=192;const P=tlPlayer(S,c.getContext('2d'),.1);let mx=0;const t0=performance.now();
    for(let f=0;f<P.N;f++){await P.frame(f);mx=Math.max(mx,P.loaded())}
    return {list:S.list.map(x=>x.s).join(),c0:S.list[0].C,e1:e1.c,n1:e1.n,fwd:turns.every(a=>a.o<a.s)&&sp.every((s,k)=>!k||s>=sp[k-1]),turns:turns.length,total:T.total,mx,ms:performance.now()-t0,N:P.N}});
  ok(bk.list==='0,1,2,3,4'&&bk.turns===4&&bk.fwd,'the whole notebook: every spread with a drawing ('+bk.list+'), 4 turns, always forwards');
  ok(bk.n1===n1b+1&&bk.c0===bk.e1,'page 2, changed after page 4, is drawn in full on its own spread ('+bk.c0+' changes) – the book doesn’t turn back');
  ok(bk.mx<=3,'only the spread on screen, the one it came from and the next one are kept in memory (at most '+bk.mx+' of 5)');
  ok(bk.total<60,'a video of '+bk.total.toFixed(1)+' s ('+bk.N+' frames played through in '+(bk.ms/1000).toFixed(1)+' s at preview size)');
  // one or two pages play slower (asked for: “too fast”); the whole notebook keeps its pace
  const pace=await A.evaluate(async()=>{const d=async(m,i)=>{const S=await tlSrc(cur,i,m),T=tlPlan(S),g=k=>{const a=T.A.find(a=>a.k===k);return a?+(a.t1-a.t0).toFixed(2):0};
    return {in:g('in'),open:g('open'),draw:g('draw'),hold:g('hold'),end:g('end'),al:S.tm.al,total:+T.total.toFixed(1)}};return {page:await d('page',5),spread:await d('spread',0),book:await d('book',0)}});
  ok(pace.book.in===.8&&pace.book.open===1.2&&pace.book.hold===.5&&pace.book.end===3.2&&pace.book.al===.13,'the whole notebook keeps its pace: closed '+pace.book.in+' s, cover '+pace.book.open+' s, pause '+pace.book.hold+' s');
  ok(pace.page.in===1.5&&pace.page.open===2&&pace.page.hold===1.5&&pace.page.draw>=9.9&&pace.spread.draw>=9.9&&pace.page.al<pace.book.al,'one page or two: slower – closed '+pace.page.in+' s, cover '+pace.page.open+' s, drawing '+pace.page.draw+' s (page) / '+pace.spread.draw+' s (both), the finished page '+pace.page.hold+' s, the camera glides slower ('+JSON.stringify(pace)+')');
  await A.evaluate(()=>{cur.cs=0;showBrowse(cur)});await A.waitForFunction(()=>!flipping&&cs===0,null,{timeout:15000});
  await A.click('#bshare');await A.click('#sh-tl');await A.waitForSelector('#tld:not(.hidden)');
  await A.evaluate(()=>[...$('#tl-pages').children].find(x=>x.textContent==='Whole notebook').click());
  await A.waitForFunction(()=>/^The whole notebook: 5 pages with drawings/.test($('#tl-meta').textContent)&&!$('#tl-go').classList.contains('hidden'),null,{timeout:10000});
  const t1=Date.now();await A.click('#tl-go');
  await A.waitForFunction(()=>/Your video is ready/.test($('#tl-st').textContent)||/couldn’t/.test($('#tl-st').textContent),null,{timeout:240000});
  const bv=await A.evaluate(async()=>{const vid=$('#tl-vid');await new Promise(r=>{if(vid.readyState>=1)r();else vid.onloadedmetadata=r;setTimeout(r,4000)});return {st:$('#tl-st').textContent,d:vid.duration,w:vid.videoWidth}});
  ok(/Your video is ready/.test(bv.st)&&bv.w===1080&&Math.abs(bv.d-bk.total)<.5,'the whole-notebook video is made in '+((Date.now()-t1)/1000).toFixed(1)+' s: '+bv.d.toFixed(1)+' s long');
  if(SHOTS){const urls=await A.evaluate(async()=>{const vid=$('#tl-vid');vid.pause();const c=document.createElement('canvas');c.width=360;c.height=640;const g=c.getContext('2d'),A=tlPlan(await tlSrc(cur,0,'book')).A,out=[];
    for(const a of A.filter(a=>a.k==='turn').slice(0,2)){for(const t of [a.t0+(a.t1-a.t0)*.3,a.t0+(a.t1-a.t0)*.7]){await new Promise(r=>{vid.onseeked=r;vid.currentTime=t;setTimeout(r,3000)});g.drawImage(vid,0,0,360,640);out.push(c.toDataURL('image/jpeg',.7))}}return out});
    urls.forEach((u,k)=>fs.writeFileSync(path.join(SHOTS,'tl-turn-'+k+'.jpg'),Buffer.from(u.split(',')[1],'base64')))}
  await A.click('#tl-x');

  // ======== “Hide the other pages”: only the cover and the chosen page; the cover opens straight onto it
  const hp=await A.evaluate(async()=>{
    const run=async only=>{const S=await tlSrc(cur,3,'page',only),T=tlPlan(S),op=T.A.find(a=>a.k==='open');
      const c=document.createElement('canvas');c.width=270;c.height=480;const g=c.getContext('2d'),P=tlPlayer(S,g,.25),fe=Math.round((op.t1+.15)*TLV.fps);for(let f=0;f<=fe;f++)await P.frame(f);
      const d=g.getImageData(0,0,135,480).data;let n=0;for(let i=0;i<d.length;i+=4)if(d[i]<70&&d[i+1]<70&&d[i+2]<70)n++; // the left page, just after the cover opened
      return {acts:T.A.map(a=>a.k+a.s).join(' '),left:n,url:c.toDataURL('image/jpeg',.8)}};
    return {off:await run(false),on:await run(true)}});
  ok(/^in0 open0 turn1/.test(hp.off.acts)&&/^in1 open1 draw1/.test(hp.on.acts)&&!/turn/.test(hp.on.acts),'“Hide the other pages”: the cover opens straight onto the chosen page – no pages turn past ('+hp.on.acts+'; without it: '+hp.off.acts+')');
  if(SHOTS){fs.writeFileSync(path.join(SHOTS,'tl-only-off.jpg'),Buffer.from(hp.off.url.split(',')[1],'base64'));fs.writeFileSync(path.join(SHOTS,'tl-only-on.jpg'),Buffer.from(hp.on.url.split(',')[1],'base64'))}
  await A.evaluate(()=>showEditor(3));await A.waitForSelector('#ed:not(.hidden)');await A.click('#tlb');await A.waitForSelector('#tld:not(.hidden)');
  await A.waitForFunction(()=>/changes recorded on this page/.test($('#tl-meta').textContent),null,{timeout:10000});
  const ui=await A.evaluate(()=>({vis:!$('#tl-onlyl').classList.contains('hidden'),t:$('#tl-onlyt').textContent,on:$('#tl-only').checked}));
  await A.click('#tl-only');await A.waitForFunction(()=>/changes recorded on this page/.test($('#tl-meta').textContent),null,{timeout:10000});await A.waitForTimeout(300);
  const keep=await A.evaluate(()=>localStorage.getItem('sb-tlonly'));
  await A.evaluate(()=>[...$('#tl-pages').children].find(x=>x.textContent==='Whole notebook').click());await A.waitForFunction(()=>/^The whole notebook/.test($('#tl-meta').textContent),null,{timeout:10000});
  const inBook=await A.evaluate(()=>$('#tl-onlyl').classList.contains('hidden'));
  ok(ui.vis&&!ui.on&&/Hide the other pages: the video shows only the cover and this page\./.test(ui.t)&&keep==='1'&&inBook,'the video window has the tick box “Hide the other pages…” (not ticked at first, remembered once ticked, not offered for the whole notebook)');
  await A.click('#tl-x');await A.evaluate(()=>localStorage.setItem('sb-tlonly','0'));await A.click('#back');await A.waitForSelector('#bv:not(.hidden)');await A.waitForTimeout(500);

  // ======== a line is drawn along its path, as the pen went – not all at once
  await A.evaluate(()=>showEditor(2));await A.waitForSelector('#ed:not(.hidden)');await A.waitForTimeout(300);
  await stroke(A,.1,.5,.9,.5,30);
  await A.click('#back');await A.waitForSelector('#bv:not(.hidden)');await A.waitForTimeout(1200);
  const ln=await A.evaluate(async()=>{
    const e=await tlFor(cur,2),fr=await tlFrames(e);
    const run=async()=>{ // the line in the video at 30 %, 60 % and the end of the drawing: how far along it is
      const S=await tlSrc(cur,2,'page'),T=tlPlan(S),dr=T.A.find(a=>a.k==='draw');
      const c=document.createElement('canvas');c.width=270;c.height=480;const g=c.getContext('2d'),P=tlPlayer(S,g,.25);
      const dk=d=>(x,y)=>{const i=(y*270+x)*4;return d[i]<80&&d[i+1]<80&&d[i+2]<80};
      const imgs=[],urls=[];let f=0;const L=S.tm.lead,ts=[dr.t0+L+(dr.t1-dr.t0-L)*.3,dr.t0+L+(dr.t1-dr.t0-L)*.6,dr.t1+.05];
      for(const t of ts){const fe=Math.round(t*TLV.fps);for(;f<=fe;f++)await P.frame(f);imgs.push(dk(g.getImageData(0,0,270,480).data));urls.push(c.toDataURL('image/jpeg',.8))}
      // the line's row (in the finished frame), then how far along it each frame has got – inside the page, away from the cover's edge
      let ly=0,best=0;for(let y=60;y<440;y++){let n=0;for(let x=24;x<226;x++)if(imgs[2](x,y))n++;if(n>best){best=n;ly=y}}
      const out=imgs.map(D=>{let lo=999,hi=-1,n=0;for(let y=ly-6;y<=ly+6;y++)for(let x=24;x<226;x++)if(D(x,y)){n++;if(x<lo)lo=x;if(x>hi)hi=x}return {lo,hi,n}});
      const [l1,l2,l3]=out;return {f1:(l1.hi-l3.lo)/(l3.hi-l3.lo),f2:(l2.hi-l3.lo)/(l3.hi-l3.lo),n:out.map(o=>o.n),urls,d:dr.t1-dr.t0};
    };
    const a=await run();
    // a recording from before paths were kept: the same line, without its path, sweeps in
    const db=await idb();await new Promise(r=>{const t=db.transaction('kv','readwrite'),st=t.objectStore('kv');fr.forEach((x,k)=>{const y={...x};delete y.s;st.put(y,'tlf:'+e.id+':'+String(k).padStart(5,'0'))});t.oncomplete=r});
    const b=await run();
    return {s:fr.map(x=>!!(x.s&&x.s.p.length&&x.s.p[0].length>10&&x.s.l[0]>8)),a,b,urls:a.urls.concat(b.urls)}});
  ok(ln.s.length===1&&ln.s[0],'a stroke keeps its path with its frame (the points, how wide)');
  const prog=r=>r.n[0]>0&&r.f1>.1&&r.f1<.55&&r.f2>r.f1+.15&&r.f2<.9&&r.n[2]>r.n[1];
  ok(prog(ln.a),'in the video the line is drawn along its path, as the pen went: '+Math.round(ln.a.f1*100)+'% of it, then '+Math.round(ln.a.f2*100)+'%, then all of it ('+ln.a.d.toFixed(1)+' s)');
  ok(prog(ln.b),'a line recorded before paths were kept draws itself along its ink, from its start, instead of appearing at once: '+Math.round(ln.b.f1*100)+'%, '+Math.round(ln.b.f2*100)+'%, then all of it');
  if(SHOTS)ln.urls.forEach((u,k)=>fs.writeFileSync(path.join(SHOTS,'tl-line-'+k+'.jpg'),Buffer.from(u.split(',')[1],'base64')));

  // ======== a page drawn before recording: its lines are drawn one after another, each from its start (not the page from the top down)
  const fl=await A.evaluate(async()=>{
    const k=document.createElement('canvas');k.width=W;k.height=H;const x=k.getContext('2d');x.strokeStyle='#101418';x.lineWidth=14;x.lineCap='round';
    x.beginPath();x.moveTo(120,350);x.lineTo(780,350);x.stroke();x.beginPath();x.moveTo(120,850);x.lineTo(780,850);x.stroke();cur.pages[6]=k.toDataURL('image/png');persist();
    const S=await tlSrc(cur,6,'page'),T=tlPlan(S),dr=T.A.find(a=>a.k==='draw');
    const c=document.createElement('canvas');c.width=270;c.height=480;const g=c.getContext('2d'),P=tlPlayer(S,g,.25);
    const dk=d=>(xx,y)=>{const i=(y*270+xx)*4;return d[i]<80&&d[i+1]<80&&d[i+2]<80};
    const imgs=[],urls=[];let f=0;const L=S.tm.lead,span=dr.t1-dr.t0-L,ts=[dr.t0+L+span*.25,dr.t0+L+span*.75,dr.t1+.05];
    for(const t of ts){const fe=Math.round(t*TLV.fps);for(;f<=fe;f++)await P.frame(f);imgs.push(dk(g.getImageData(0,0,270,480).data));urls.push(c.toDataURL('image/jpeg',.8))}
    const rows=[];for(let y=40;y<460;y++){let n=0;for(let xx=24;xx<246;xx++)if(imgs[2](xx,y))n++;rows.push([y,n])}
    const top=rows.filter(r=>r[1]>40).map(r=>r[0]),y1=top[0],y2=top[top.length-1]; // the two lines' rows (top one, bottom one)
    const ext=(D,y)=>{let lo=999,hi=-1;for(let yy=y-3;yy<=y+3;yy++)for(let xx=24;xx<246;xx++)if(D(xx,yy)){if(xx<lo)lo=xx;if(xx>hi)hi=xx}return {lo,hi}};
    const full=ext(imgs[2],y1),fr=(D,y)=>{const e=ext(D,y);return e.hi<0?0:(e.hi-full.lo)/(full.hi-full.lo)};
    return {a1:fr(imgs[0],y1),a2:fr(imgs[0],y2),b1:fr(imgs[1],y1),b2:fr(imgs[1],y2),lo0:ext(imgs[0],y1).lo-full.lo,urls}});
  ok(fl.a1>.2&&fl.a1<.9&&fl.a2===0&&Math.abs(fl.lo0)<=3&&fl.b1>.97&&fl.b2>.2&&fl.b2<.9,'a page drawn before recording draws its lines one after another, each from where it begins: at ¼ the top line is '+Math.round(fl.a1*100)+'% drawn from its left end and the bottom one not started; at ¾ the top one is done and the bottom one '+Math.round(fl.b2*100)+'% drawn');
  if(SHOTS)fl.urls.forEach((u,k)=>fs.writeFileSync(path.join(SHOTS,'tl-flood-'+k+'.jpg'),Buffer.from(u.split(',')[1],'base64')));

  // ======== text writes itself letter by letter, stickers & photos pop in one by one (not all at once)
  const wr=await A.evaluate(async()=>{
    const c=document.createElement('canvas');c.width=120;c.height=120;const g0=c.getContext('2d');g0.fillStyle='#e0203a';g0.beginPath();g0.arc(60,60,55,0,7);g0.fill();
    cur.objs[0]=[{k:'note',c:'transparent',tc:'#101820',fm:'sans',b:1,i:0,al:'left',t:'Hello from my sketchbook',x:80,y:120,w:740,h:200,f:64,r:0},{k:'img',src:c.toDataURL(),x:330,y:700,w:240,h:240,r:0}];persist();
    const S=await tlSrc(cur,0,'page'),T=tlPlan(S),rv=T.A.find(a=>a.k==='rev'),cv2=document.createElement('canvas');cv2.width=270;cv2.height=480;const g=cv2.getContext('2d'),P=tlPlayer(S,g,.25);
    const dark=()=>{const d=g.getImageData(0,0,270,480).data;let n=0,r=0;for(let i=0;i<d.length;i+=4){if(d[i]<70&&d[i+1]<70&&d[i+2]<70)n++;if(d[i]>180&&d[i+1]<80&&d[i+2]<100)r++}return [n,r]};
    const L=S.tm.lead,at=[rv.t0+.05,rv.t0+L+.3,rv.t0+L+1,rv.t1-.05],out=[],urls=[];let f=0; // the camera gets to the page first (L)
    for(const t of at){const fe=Math.round(t*TLV.fps);for(;f<=fe;f++)await P.frame(f);out.push(dark());urls.push(cv2.toDataURL('image/jpeg',.8))}
    return {acts:T.A.map(a=>a.k).join(' '),d:rv.t1-rv.t0,R:S.pg[0].R,out,urls}});
  const tx=wr.out.map(q=>q[0]),rd=wr.out.map(q=>q[1]);
  ok(/in open rev hold end/.test(wr.acts)&&wr.d>1.5,'a page with a text box and a sticker: the video gives them '+wr.d.toFixed(1)+' s ('+wr.acts+')');
  const pw=await A.evaluate(async()=>{const o=cur.objs[0][0],c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d'),n=[];
    for(const p of [0,.25,.5,.75,.99,1]){g.clearRect(0,0,W,H);await paintObj(g,o,p);const d=g.getImageData(0,0,W,H).data;let k=0;for(let i=3;i<d.length;i+=4)if(d[i]>128)k++;n.push(k)}return n});
  ok(pw[0]===0&&pw.slice(1).every((v,k)=>v>pw[k])&&Math.abs(pw[4]-pw[5])<pw[5]*.05,'the text writes itself letter by letter: '+pw.join(' → ')+' pixels of letters as it goes');
  ok(tx[3]>tx[1],'… and in the video ('+tx.join(' → ')+' dark pixels)');
  ok(rd[1]===0&&rd[3]>200,'the sticker pops in after the text, on its own ('+rd.join(' → ')+' red pixels)');
  if(SHOTS)wr.urls.forEach((u,k)=>fs.writeFileSync(path.join(SHOTS,'tl-write-'+k+'.jpg'),Buffer.from(u.split(',')[1],'base64')));

  // ======== phones: the window fits
  for(const w of [390,360]){
    await A.setViewportSize({width:w,height:780});await A.evaluate(()=>{cur.cs=0;showBrowse(cur)});await A.waitForFunction(()=>!flipping&&cs===0,null,{timeout:15000});await A.waitForTimeout(300);
    await A.click('#bshare');await A.click('#sh-tl');await A.waitForSelector('#tld:not(.hidden)');await A.waitForTimeout(800);
    ok(await A.evaluate(()=>{const c=$('#tld .card').getBoundingClientRect();return c.left>=0&&c.right<=innerWidth+1&&document.documentElement.scrollWidth<=innerWidth&&$('#tl-pc').getBoundingClientRect().width>100}),'phone '+w+' px: the window fits');
    await shot(A,'tl-phone-'+w);await A.click('#tl-x');
  }
  ok(!A.errs.length,'no errors on the page '+A.errs.join(' | '));
  await b.close();
  console.log(fails?'FAILED: '+fails:'ALL PASSED');process.exit(fails?1:0);
})().catch(e=>{console.error(e);process.exit(1)});
