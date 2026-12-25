// Update 36 + 40 (asked by the owner, after a video of another notebook app; Update 40: the notebook drawn in 3D, WebGL 2): the open notebook looks like a real album – the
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
  ok(+(fs.readFileSync(path.join(SITE,'app','sw.js'),'utf8').match(/sb-v(\d+)/)||[])[1]>=78,'sw.js: new cache version');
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
  // Update 40: the whole notebook is drawn in 3D by the graphics card (WebGL 2): read the pixels of its canvas, at points of
  // the notebook (book coordinates, projected like the shader does)
  const look=(pts)=>A.evaluate(pts=>{b3Draw();const sp=$('#sp'),W=sp.offsetWidth,H=sp.offsetHeight,c=B3.cv,P=cur.pages.length,G=b3Geo(W,H,P);
    const k=document.createElement('canvas');k.width=c.width;k.height=c.height;const x=k.getContext('2d');x.drawImage(c,0,0);const sc=c.width/c.clientWidth;
    const vr=$('#bv').getBoundingClientRect(),mr=$('#bmain').getBoundingClientRect(),O=[mr.left+mr.width/2-vr.left,mr.top+mr.height/2-vr.top],D=parseFloat($('#bmain').style.perspective);
    const m=(sp.style.transform||'').match(/translateX\((-?[\d.]+)%\)/),spT=m?W*parseFloat(m[1])/100:0;
    const at=q=>{const s=b3Proj(q,B3.c,D,O,spT);return [...x.getImageData(Math.round(s[0]*sc),Math.round(s[1]*sc),1,1).data]};
    const raw=(X,Y)=>[...x.getImageData(Math.round(X*sc),Math.round(Y*sc),1,1).data];
    // the first drawn pixel from the top, down a column (at a notebook point's x)
    const topAt=q=>{const s=b3Proj(q,B3.c,D,O,spT);for(let y=0;y<c.clientHeight;y+=.5)if(raw(s[0],y)[3]>200)return y;return -1};
    const gold=q=>q[3]>200&&q[0]>q[1]+20&&q[1]>q[2]+40;
    const r={W,H,G,m:{L:B3.L,R:B3.R},b3:$('#bv').classList.contains('b3'),hid:getComputedStyle($('#pr').firstChild||$('#pr')).visibility,css:$('#pr').style.boxShadow};
    const board=sd=>{const st=sd>0?B3.R:B3.L,m=b3Sheets(st.n),s1=G.pw+m*G.sx+G.bw*.5,p=b3Prof(s=>{const b=b3Beta(G,s,0,1);return sd>0?b:Math.PI-b},s1,0,-G.tb/2),i=B3_N,a=p.A[i],o=sd>0?G.tb/2:-G.tb/2;
      return [p.X[i]-o*Math.sin(a),0,p.Z[i]+o*Math.cos(a)]}; // the middle of a cover board's edge, on its top face
    for(const [n,q] of Object.entries(pts)){if(q[0]==='top')r[n]=topAt(q.slice(1));else{const v=at(q[0]==='bd'?board(q[1]):q);r[n]=v;r[n+'G']=gold(v)}}
    return r},pts);
  const g=await A.evaluate(()=>{const sp=$('#sp');return b3Geo(sp.offsetWidth,sp.offsetHeight,cur.pages.length)});
  const pw=g.pw,H2=g.H/2,PHI=11*Math.PI/180;
  let s0=await look({cov:[pw*.5,H2*.6,g.Tc+g.tb],left:[-pw*.5,0,0]});
  ok(s0.b3&&s0.m.R.m===2&&s0.m.L.m===0&&s0.hid==='hidden'&&s0.css==='none','closed: the notebook is drawn in 3D (WebGL 2), the HTML pages are there but invisible');
  ok(s0.covG&&s0.left[3]<8,'… a closed block: the golden cover on top, nothing on the empty left half '+JSON.stringify([s0.cov,s0.left]));
  await shot(A,'closed');
  await A.evaluate(()=>flip(0));await A.waitForTimeout(1500);
  let s1=await look({bl:['bd',-1],br:['bd',1]});
  ok(s1.m.L.m===1&&s1.m.L.n===0&&s1.m.R.m===1,'open on pages 1–2: the front cover on the left (with page 1 on it), the pages on the right');
  ok(s1.blG&&s1.brG,'… the cover boards show around the pages, in the notebook’s colour, on both sides');
  await A.evaluate(()=>{showBrowse(data.find(x=>x.welcome));cs=2;renderBrowse()});await A.waitForTimeout(1200); // the welcome notebook at pages 5–6, as in the photo: few pages under the left one, none under the right one
  // reported by the owner (with a photo): a thin light strip by the spine, between the two pages, gone while a page turned – the
  // left page lay under its own sheets there. Paint the sheets red and count red pixels by the spine: there must be none.
  const spine=await A.evaluate(()=>{const o=b3Side,src=o.toString().replace('col=K.pa.map(v=>v*(1-.011*k))','col=[1,0,0]');if(src===o.toString())return {err:1};
    window.b3Side=(0,eval)('('+src+')');b3Draw();
    const c=B3.cv,k=document.createElement('canvas');k.width=c.width;k.height=c.height;const x=k.getContext('2d');x.drawImage(c,0,0);const sc=c.width/c.clientWidth;
    const vr=$('#bv').getBoundingClientRect(),sr=$('#sp').getBoundingClientRect(),cx=(sr.left+sr.width/2-vr.left)*sc,y0=(sr.top+sr.height*.15-vr.top)*sc,y1=(sr.top+sr.height*.85-vr.top)*sc;
    const d=x.getImageData(Math.round(cx-30*sc),Math.round(y0),Math.round(60*sc),Math.round(y1-y0)).data;let red=0,n=0;
    for(let i=0;i<d.length;i+=4){n++;if(d[i]>180&&d[i+1]<80&&d[i+2]<80&&d[i+3]>200)red++}
    window.b3Side=o;b3Draw();return {red,n,L:B3.L.n,R:B3.R.n}});
  ok(!spine.err&&spine.L>0&&spine.red<=spine.n*.001,'by the spine: each page lies over its own sheets – no light strip between the two pages ('+spine.red+' of '+spine.n+' px)');
  await A.evaluate(()=>{showBrowse(data.find(x=>x.pages.length===120));cs=30;renderBrowse()});await A.waitForTimeout(900);
  const n2=await A.evaluate(()=>[b3Sheets(B3.L.n),b3Sheets(B3.R.n)]);
  // a row of pixels just past the right page: the sheets one by one, apart
  const row=await A.evaluate(()=>{b3Draw();const sp=$('#sp'),W=sp.offsetWidth,H=sp.offsetHeight,G=b3Geo(W,H,cur.pages.length),c=B3.cv,k=document.createElement('canvas');k.width=c.width;k.height=c.height;const x=k.getContext('2d');x.drawImage(c,0,0);const sc=c.width/c.clientWidth;
    const vr=$('#bv').getBoundingClientRect(),mr=$('#bmain').getBoundingClientRect(),O=[mr.left+mr.width/2-vr.left,mr.top+mr.height/2-vr.top],D=parseFloat($('#bmain').style.perspective);
    const a=b3Proj([G.pw*Math.cos(B3_PHI)-2,0,G.pw*Math.sin(B3_PHI)],B3.c,D,O,0),out=[];for(let X=a[0];X<a[0]+60;X+=.5){const q=x.getImageData(Math.round(X*sc),Math.round(a[1]*sc),1,1).data;out.push([(q[0]+q[1]+q[2])/3,q[3]])}return out});
  let dips=0;for(let i=1;i<row.length-1;i++)if(row[i][1]>200&&row[i][0]<row[i-1][0]-4&&row[i][0]<=row[i+1][0])dips++;
  ok(n2[0]>=4&&n2[1]>=4&&dips>=n2[1]-2,'in the middle: sheets on both sides ('+n2[0]+' / '+n2[1]+'), each one apart – a fine line between them ('+dips+' lines)');
  // the soft V: the open pages rise from the spine, so their outer corners stand higher than the spine's top
  const v=await look({spine:['top',0,-H2,0],outer:['top',pw*.92,-H2,pw*.92*Math.sin(PHI)]});
  ok(v.outer>=0&&v.spine>=0&&v.spine-v.outer>=3,'… the pages rise from the spine: a soft V, like a real notebook lying open (outer corner '+v.outer+' px, spine '+v.spine+' px from the top)');
  // the shadow on the desk: under the notebook, soft, fading out
  const sh=await look({near:[0,H2+g.H*.07,-g.tb-g.hf],far:[0,H2+g.H*.42,-g.tb-g.hf]});
  ok(sh.near[3]>40&&sh.far[3]<12,'… it floats: a soft shadow under it on the desk, fading out (alpha '+sh.near[3]+' → '+sh.far[3]+')');
  await shot(A,'middle');
  // fitting: everything drawn (pages, sheets, boards – not the soft shadow) stays between the bars
  const box=await A.evaluate(()=>{b3Draw();const c=B3.cv,k=document.createElement('canvas');k.width=c.width;k.height=c.height;const x=k.getContext('2d');x.drawImage(c,0,0);const d=x.getImageData(0,0,c.width,c.height).data,sc=c.width/c.clientWidth;
    let t=1e9,b=-1,l=1e9,r=-1;for(let y=0;y<c.height;y+=2)for(let X=0;X<c.width;X+=2)if(d[(y*c.width+X)*4+3]>215){t=Math.min(t,y);b=Math.max(b,y);l=Math.min(l,X);r=Math.max(r,X)}
    const vr=$('#bv').getBoundingClientRect();return {t:t/sc+vr.top,b:b/sc+vr.top,l:l/sc,r:r/sc,top:$('#bv .bar').getBoundingClientRect().bottom,bot:$('#bv .bar.bot').getBoundingClientRect().top,w:innerWidth}});
  ok(box.t>=box.top-1&&box.b<=box.bot+2&&box.l>=0&&box.r<=box.w,'the notebook, with its sheets and boards, fits between the bars '+JSON.stringify(box));
  // a turn still lands exactly
  await A.evaluate(()=>flip(31,600));await A.waitForTimeout(1300);
  ok(await A.evaluate(()=>cs===31&&!flipping&&$('#fl').style.display==='none'&&!document.querySelector('#sp .dk')),'a page turn works and lands');
  // the page in the air: drawn in 3D, and its shadow falls on the page under it (worked out from the light)
  const q0=[pw*.93,H2*.2,pw*.93*Math.sin(PHI)];
  const lf0=await look({p:q0});
  await A.evaluate(()=>{flipping=true;prep(32);fs.hand=false;setAng(38)});await A.waitForTimeout(150);
  const lf1=await look({p:q0,leaf:[pw*.45*Math.cos(.66),0,pw*.45*Math.sin(.66)]});
  const lum=q=>(q[0]+q[1]+q[2])/3;
  ok(lf1.leaf[3]>200&&lum(lf1.p)<lum(lf0.p)-6,'a page in the air is a sheet in 3D, and it throws its shadow on the page under it ('+Math.round(lum(lf0.p))+' → '+Math.round(lum(lf1.p))+')');
  await shot(A,'turning');
  const bd=await A.evaluate(async()=>{fs.hand=true;for(let i=0;i<30;i++)b3Draw();const a=B3.bend;fs.hand=false;for(let i=0;i<30;i++)b3Draw();return [a,B3.bend]});
  ok(bd[0]>.2&&bd[1]<-.2,'… it bends a little: pulled by its corner its free edge leads, let go it lags behind '+JSON.stringify(bd.map(x=>+x.toFixed(2))));
  await A.evaluate(()=>endFlip(false));await A.waitForTimeout(700);
  await A.evaluate(()=>{cs=59;renderBrowse()});await A.waitForTimeout(300);
  ok(await A.evaluate(()=>B3.R.m===1&&B3.R.n===0&&b3Sheets(B3.L.n)>=6),'the last pages: the right side is the back cover only');
  // Update 46 (reported by the owner with a photo): turning onto the last pages, the “+” of the empty page after the last one
  // showed through the turning page (it's HTML, over the 3D notebook) – now it waits until the page has landed
  const gh=await A.evaluate(async()=>{if(cur.pages.length%2===0){PA().forEach(a=>a.push(null));cur.pages[cur.pages.length-1]=null}
    let ts=-1;for(let t=0;t<=SM();t++)if(typeof R(t)==='number'&&R(t)>=cur.pages.length){ts=t;break}if(ts<1)return {ts};
    cs=ts-1;renderBrowse();await new Promise(r=>setTimeout(r,300));
    const op=()=>+getComputedStyle($('#pr'),'::after').opacity;
    flipping=true;prep(ts);fs.hand=false;setAng(30);const g=$('#pr').classList.contains('ghost'),a30=op();setAng(60);const a60=op();
    setAng(150);await new Promise(r=>setTimeout(r,400));const a150=op();await endFlip(true);await new Promise(r=>setTimeout(r,400));
    return {ts,g,a30,a60,a150,end:op(),cls:$('#sp').className}});
  ok(gh.g&&gh.a30===0&&gh.a60===0&&gh.a150>.3&&gh.end>.3&&!/lv[LR]/.test(gh.cls),'turning onto the last page: the “+” of the empty page under the turning page stays hidden while the page is over it, then comes back '+JSON.stringify(gh));
  // the pictures of the pages: made at the size they show, kept while they're used
  const tx=await A.evaluate(()=>{const e=[...B3.tex.values()].filter(x=>x.t);return {n:e.length,w:Math.max(...e.map(x=>x.w)),tw:B3.tw}});
  ok(tx.n>=1&&tx.w<=2048&&tx.w>=256,'the pages’ pictures are made at the size they show ('+tx.w+' px wide, '+tx.n+' kept)');
  // zoomed in: the pictures are made sharper, and the notebook moves to the page (the translate works again)
  await A.click('#bzoom');await A.waitForTimeout(700);
  const zk=await A.evaluate(()=>{b3Draw();return {k:CAM.k,tw:B3.tw,tr:$('#tilt').style.translate,zs}});
  ok(zk.k>1.1&&zk.tw>tx.tw&&zk.tr!=='','zoomed in: the notebook comes closer, its pages are drawn sharper '+JSON.stringify(zk));
  await A.evaluate(()=>resetZoom());await A.waitForTimeout(300);
  // opened from the shelf: it flies from its place to the middle
  await A.evaluate(()=>closeBook());await A.waitForTimeout(400);
  ok(await A.evaluate(()=>B3.tex.size===0),'back on the shelf: the pages’ pictures are freed');
  const cell=await A.evaluate(()=>{const c=[...document.querySelectorAll('#grid .cell')].find(x=>x.textContent.includes('Recipes')),r=c.querySelector('.front').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]});
  await A.evaluate(()=>{SET.oanim=true});await A.mouse.click(cell[0],cell[1]);
  const fl0=await A.evaluate(()=>({fly:!!B3.fly,cx:B3.fly&&B3.fly.cx,cy:B3.fly&&B3.fly.cy,fade:$('#shelf').classList.contains('fade'),bv:$('#bv').classList.contains('fly')}));
  ok(fl0.fly&&Math.abs(fl0.cx-cell[0])<3&&Math.abs(fl0.cy-cell[1])<3&&fl0.fade&&fl0.bv,'opened from the shelf: the notebook flies from its place on the shelf (the shelf fades out, the desk fades in) '+JSON.stringify(fl0));
  await A.waitForTimeout(2600);
  ok(await A.evaluate(()=>!B3.fly&&!$('#shelf').classList.contains('fade')&&getComputedStyle($('#shelf')).display==='none'&&!$('#bv').classList.contains('fly')&&!document.querySelector('#bvbg')),'… and lands in the middle; the shelf is gone');
  // the graphics card resets: the notebook stays, drawn by CSS as before
  const lost=await A.evaluate(async()=>{B3.gl.getExtension('WEBGL_lose_context').loseContext();await new Promise(r=>setTimeout(r,300));return {ok:B3.ok,b3:$('#bv').classList.contains('b3'),cv:!!document.querySelector('#b3'),n:($('#pr').style.boxShadow.match(/px/g)||[]).length}});
  ok(lost.ok===false&&!lost.b3&&!lost.cv&&lost.n>=20,'if the graphics card resets: the same notebook with the CSS edges, nothing lost '+JSON.stringify(lost));
  // without WebGL: the same notebook with the CSS edges (box-shadows), as before
  const B=await (await b.newContext({viewport:{width:1100,height:760}})).newPage();B.errs=[];B.on('pageerror',e=>B.errs.push(e.message));all.push(B);
  await B.route(u=>u.hostname!=='127.0.0.1',r=>r.abort());await B.goto(URL0+'&gl=0');
  await B.waitForSelector('#a-em',{timeout:15000});await B.fill('#a-em','album36@example.com');await B.fill('#a-pw','secret123');await B.click('#acc-body button[type=submit]');
  await B.waitForFunction(()=>ACC.libUid&&!ACC.gate&&data.length,null,{timeout:20000});await B.waitForTimeout(800);
  const fb=await B.evaluate(()=>{const nb=mk('Recipes',data.length,'p');nb.color='#c99a2e';nb.pages=[];for(let i=0;i<120;i++){nb.pages.push(null);nb.ps[i]={p:'lines',c:'#f6f2e8'}}data.push(nb);SET.oanim=false;showBrowse(nb);cs=30;renderBrowse();return {ok:B3.ok,canvas:!!document.querySelector('#b3'),sh:$('#pr').style.boxShadow}});
  ok(fb.ok===false&&!fb.canvas&&/rgb\(201, ?154, ?46\)/.test(fb.sh)&&(fb.sh.match(/px/g)||[]).length>=20,'without WebGL 2: the same notebook drawn by CSS – box-shadow edges, nothing missing'+' '+JSON.stringify({ok:fb.ok,c:fb.canvas,n:(fb.sh.match(/px/g)||[]).length}));
  // a new session for the tools (the graphics card was reset above)
  await A.reload();await A.waitForFunction(()=>ACC.libUid&&!ACC.gate&&data.length,null,{timeout:20000});await A.waitForTimeout(600);
  await A.evaluate(()=>{SET.oanim=false;showBrowse(data.find(b=>b.title==='Recipes'))});await A.waitForTimeout(600);
  // ---- the tools slide away (a screen taller than wide: the tools at the bottom)
  await A.setViewportSize({width:900,height:1100});await A.waitForTimeout(300);
  await A.evaluate(()=>{cs=1;renderBrowse();showEditor(2)});await A.waitForTimeout(900);
  const ed0=await A.evaluate(()=>{const g=$('#dgrab'),d=$('#dock'),gr=g.getBoundingClientRect(),dr=d.getBoundingClientRect();return {ph:$('#paper').getBoundingClientRect().height,ex:g.getAttribute('aria-expanded'),lab:g.getAttribute('aria-label'),
    above:gr.bottom<=dr.top+4&&Math.abs((gr.left+gr.width/2)-(dr.left+dr.width/2))<2,vis:getComputedStyle(d).visibility}});
  ok(ed0.above&&ed0.ex==='true'&&ed0.lab==='Hide the tools'&&ed0.vis==='visible','the editor: a small bar sits on top of the tools, in the middle (“Hide the tools”)');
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
  // pull the bar down: away; pull it up: back
  const gb=await A.evaluate(()=>{const r=$('#dgrab').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]});
  await A.mouse.move(gb[0],gb[1]);await A.mouse.down();await A.mouse.move(gb[0],gb[1]+40,{steps:5});await A.mouse.up();await A.waitForTimeout(500);
  ok(await A.evaluate(()=>$('#ed').classList.contains('dh')),'pull the bar down: the tools go away');
  const gb2=await A.evaluate(()=>{const r=$('#dgrab').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]});
  await A.mouse.move(gb2[0],gb2[1]);await A.mouse.down();await A.mouse.move(gb2[0],gb2[1]-40,{steps:5});await A.mouse.up();await A.waitForTimeout(500);
  ok(await A.evaluate(()=>!$('#ed').classList.contains('dh')),'pull it up: they come back');
  ok(await A.evaluate(()=>GEST.some(g=>g[0]==='Hide the tools')),'Help & shortcuts says how');
  // writing: the text bar sits above the tools – the tab steps aside so it doesn't cover it
  await A.click('#dock [data-t="text"]');await A.keyboard.press('Escape');
  const r2=await A.evaluate(()=>{const q=$('#cv').getBoundingClientRect();return [q.left+q.width*.4,q.top+q.height*.5]});
  await A.mouse.click(r2[0],r2[1]);await A.waitForTimeout(400);await A.keyboard.type('Hello');await A.waitForTimeout(200);
  ok(await A.evaluate(()=>!$('#tbar').classList.contains('hidden')&&getComputedStyle($('#dgrab')).visibility==='hidden'),'writing: the text bar shows above the tools and the tab steps aside');
  await A.evaluate(()=>{endFloat&&endFloat()});await A.keyboard.press('Escape');await A.waitForTimeout(200);
  // Update 41 (asked by the owner): a wide screen – a computer, a tablet held sideways – has the tools on the left side (on the right at first; the owner asked for the left)
  await A.setViewportSize({width:1280,height:800});await A.waitForTimeout(700);
  await A.evaluate(()=>{dockHide(false,true)});await A.click('#dock [data-t="pen"]');await A.evaluate(()=>closeTS());await A.waitForTimeout(800);
  const sd=await A.evaluate(()=>{const d=$('#dock').getBoundingClientRect(),g=$('#dgrab').getBoundingClientRect(),p=$('#paper').getBoundingClientRect(),t=$('#ed>.bar').getBoundingClientRect(),bb=$('#ed>.bar.bot').getBoundingClientRect();
    return {side:SIDE.matches,left:d.left,mid:Math.abs((d.top+d.bottom)/2-(innerHeight+t.bottom)/2),tall:d.height>d.width*4,grab:g.left>=d.right-4&&Math.abs((g.top+g.bottom)/2-(d.top+d.bottom)/2)<3,clear:p.left>=d.right+8,
      ph:p.height,room:innerHeight-t.bottom,bot:bb.height}});
  ok(sd.side&&sd.left>=4&&sd.left<=40&&sd.mid<=40&&sd.tall,'a wide screen (computer, tablet held sideways): the tools stand in a bar on the left side, in the middle '+JSON.stringify(sd));
  ok(sd.clear&&sd.ph>=sd.room-60&&sd.bot<30,'… the page takes the whole height, clear of the tools ('+Math.round(sd.ph)+' of '+Math.round(sd.room)+' px)');
  ok(sd.grab,'… the small bar to put them away is on the right of the tools');
  await A.click('#dock [data-t="pen"]');await A.waitForSelector('#tsheet:not(.hidden)');
  ok(await A.evaluate(()=>{const t=$('#tsheet').getBoundingClientRect(),d=$('#dock').getBoundingClientRect(),b=$('#dock [data-t="pen"]').getBoundingClientRect(),c=b.top+b.height/2;return t.left>=d.right+4&&t.top<=c&&t.bottom>=c&&t.top>=0&&t.bottom<=innerHeight}),'… a tool’s menu opens to the right of the bar, level with its tool');
  await shot(A,'side-menu');
  await A.click('#dgrab');await A.waitForTimeout(600);
  const sa=await A.evaluate(()=>{const g=$('#dgrab').getBoundingClientRect();return {dh:$('#ed').classList.contains('dh'),vis:getComputedStyle($('#dock')).visibility,ts:$('#tsheet').classList.contains('hidden'),edge:g.left,lab:$('#dgrab').getAttribute('aria-label')}});
  ok(sa.dh&&sa.vis==='hidden'&&sa.ts&&sa.edge<=40&&sa.lab==='Show the tools','… tap the small bar: the tools slide into the left edge, the tab waits there '+JSON.stringify(sa));
  await shot(A,'side-away');
  const gr=await A.evaluate(()=>{const r=$('#dgrab').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]});
  await A.mouse.move(gr[0],gr[1]);await A.mouse.down();await A.mouse.move(gr[0]+40,gr[1],{steps:5});await A.mouse.up();await A.waitForTimeout(500);
  ok(await A.evaluate(()=>!$('#ed').classList.contains('dh')&&getComputedStyle($('#dock')).visibility==='visible'),'… pull it to the right: the tools come back');
  const gr2=await A.evaluate(()=>{const r=$('#dgrab').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]});
  await A.mouse.move(gr2[0],gr2[1]);await A.mouse.down();await A.mouse.move(gr2[0]-40,gr2[1],{steps:5});await A.mouse.up();await A.waitForTimeout(500);
  ok(await A.evaluate(()=>$('#ed').classList.contains('dh')),'… pull it to the left: they go away');
  await A.evaluate(()=>dockHide(false,true));await A.waitForTimeout(300);
  await A.click('#dock [data-t="text"]');await A.keyboard.press('Escape');
  const r3=await A.evaluate(()=>{const q=$('#cv').getBoundingClientRect();return [q.left+q.width*.3,q.top+q.height*.8]});
  await A.mouse.click(r3[0],r3[1]);await A.waitForTimeout(400);await A.keyboard.type('Side');await A.waitForTimeout(200);
  ok(await A.evaluate(()=>{const t=$('#tbar').getBoundingClientRect(),d=$('#dock').getBoundingClientRect();return !$('#tbar').classList.contains('hidden')&&t.bottom>innerHeight-90&&t.left>=d.right&&t.right<=innerWidth}),'… writing: the text bar shows at the bottom, clear of the tools');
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
      // Update 45 (asked by the owner, with a photo): sideways, the tools stand in ONE straight line on the left – it scrolls when they don't all fit
      for(const [vw,vh] of [[844,390],[760,270]]){
        await P.setViewportSize({width:vw,height:vh});await P.waitForTimeout(700);await P.evaluate(()=>{$('#dock').scrollTop=0;selectTool('pen');closeTS()});await P.waitForTimeout(300);
        const ln=await P.evaluate(()=>{const bs=[...document.querySelectorAll('#dock button')],xs=bs.map(b=>Math.round(b.getBoundingClientRect().left)),d=$('#dock'),r=d.getBoundingClientRect(),top=$('#ed>.bar').getBoundingClientRect().bottom,
          col=$('#ed>.bar.bot.ed').getBoundingClientRect(),m=$('#main').getBoundingClientRect(),pa=$('#paper').getBoundingClientRect();
          return {one:Math.max(...xs)-Math.min(...xs)<=1,n:bs.length,left:r.left,w:col.width,inT:r.top>=top-1&&r.bottom<=innerHeight+1,over:d.scrollHeight>d.clientHeight+2,oy:getComputedStyle(d).overflowY,fd:d.classList.contains('fd'),fu:d.classList.contains('fu'),ph:pa.height,mh:m.height}});
        ok(ln.one&&ln.n===9&&ln.left<=20&&ln.w<=90&&ln.inT&&ln.ph>=ln.mh*.85,vw+'×'+vh+' sideways: the 9 tools stand in one straight line on the left, the column is narrow ('+Math.round(ln.w)+' px), the page keeps the height '+JSON.stringify(ln));
        if(vh===270){
          ok(ln.over&&ln.oy==='auto'&&ln.fd&&!ln.fu,'… they don’t all fit: the line scrolls, and its bottom edge fades (there’s more)');
          await shot(P,'side-phone-'+vw);
          await P.evaluate(()=>{$('#dock').scrollTop=999});await P.waitForTimeout(300);
          const sc=await P.evaluate(()=>{const d=$('#dock'),q=d.getBoundingClientRect(),e=$('#eye').getBoundingClientRect();return {in:e.top>=q.top-1&&e.bottom<=q.bottom+1,fu:d.classList.contains('fu'),fd:d.classList.contains('fd')}});
          ok(sc.in&&sc.fu&&!sc.fd,'… scrolled down: the last ones show, and now the top edge fades');
          await P.tap('#tools [data-t="sel"]');await P.waitForTimeout(300);
          ok(await P.evaluate(()=>$('#tools [data-t="sel"]').getAttribute('aria-pressed')==='true'),'… a tool you scrolled to works with a tap');
          await P.evaluate(()=>{closeTS();$('#dock').scrollTop=0;selectTool('text');closeTS()});await P.waitForTimeout(200);
          ok(await P.evaluate(()=>{const q=$('#dock').getBoundingClientRect(),r=$('#tools [data-t="text"]').getBoundingClientRect();return r.top>=q.top-1&&r.bottom<=q.bottom+1}),'… a tool chosen another way (a shortcut, the text box) scrolls into sight');
          await P.evaluate(()=>selectTool('pen'));
          await P.tap('#dgrab');await P.waitForTimeout(600);
          const hd=await P.evaluate(()=>{const g=$('#dgrab').getBoundingClientRect(),c=$('#ed>.bar.bot.ed').getBoundingClientRect();return {dh:$('#ed').classList.contains('dh'),mid:Math.abs((g.top+g.bottom)/2-(c.top+c.bottom)/2),left:g.left}});
          ok(hd.dh&&hd.mid<12&&hd.left<=24,'… put away: the tab waits on the left edge, in the middle '+JSON.stringify(hd));
          await P.tap('#dgrab');await P.waitForTimeout(400);
        }
      }
    }
  }
  const errs=all.flatMap(p=>p.errs);ok(!errs.length,'no errors in the pages'+(errs.length?': '+errs.slice(0,3).join(' | '):''));
  console.log(fails?'\n'+fails+' FAILED':'\nALL PASSED');
  await b.close();process.exit(fails?1:0);
})().catch(e=>{console.error('ERR',e);process.exit(1)});
