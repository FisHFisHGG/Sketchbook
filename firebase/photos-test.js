// Update 49 (asked by the owner): what you draw shows above the photos (editor, the notebook's page picture, export, older notebooks).
// Update 43 (asked by the owner): a template for trips and memories – pages with one to six photo frames – where a photo goes
// straight into its frame: + → Photo (one or several at once) fills the empty frames in order, cropped to fit; a “+ Photo” on
// every empty frame starts with that frame.
// How to run (from this folder, with Java installed):
//   npm i --no-save playwright firebase-tools
//   npx firebase emulators:exec --only auth,firestore --project sketchbook-b1de1 "node photos-test.js"
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const SITE=path.join(__dirname,'..'),SHOTS=process.env.SHOTS||'';
const mime={'.html':'text/html','.js':'text/javascript','.png':'image/png','.svg':'image/svg+xml','.webmanifest':'application/manifest+json','.woff2':'font/woff2','.json':'application/json'};
let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
const shot=async(p,n)=>{if(SHOTS){fs.mkdirSync(SHOTS,{recursive:true});await p.screenshot({path:path.join(SHOTS,n+'.png')})}};
(async()=>{
  require('http').createServer((q,res)=>{let f=decodeURIComponent(new URL(q.url,'http://x').pathname);f=path.join(SITE,f);if(f.endsWith(path.sep))f=path.join(f,'index.html');
    if(f.startsWith(SITE)&&fs.existsSync(f)&&fs.statSync(f).isFile()){res.writeHead(200,{'Content-Type':mime[path.extname(f)]||'application/octet-stream'});res.end(fs.readFileSync(f))}else{res.writeHead(404);res.end('nf')}}).listen(5245,'127.0.0.1');
  const b=await chromium.launch();const all=[];
  const start=async(o,em)=>{const ctx=await b.newContext(o);await ctx.addInitScript(()=>{try{localStorage.setItem('sb-tour','99')}catch(e){}});await ctx.route(u=>u.hostname!=='127.0.0.1',r=>r.abort());
    const A=await ctx.newPage();A.errs=[];A.on('pageerror',e=>A.errs.push(e.message));all.push(A);await A.goto('http://127.0.0.1:5245/app/?emu=127.0.0.1');
    await A.waitForSelector('#a-em',{timeout:15000});await A.click('.btn2');await A.fill('#a-em',em);await A.fill('#a-pw','secret123');await A.click('#acc-body button[type=submit]');
    await A.waitForFunction(()=>ACC.libUid&&!ACC.gate&&data.length,null,{timeout:20000});
    await A.waitForSelector('#srv',{timeout:8000});await A.click('#srv .srv-opt[data-v="youtube"]');await A.click('#srv .btn');await A.waitForSelector('#srv',{state:'detached'});
    await A.waitForSelector('#setup',{timeout:8000});await A.click('#setup .su-yn [data-v="0"]');await A.click('#su-go');await A.waitForSelector('#setup',{state:'detached'});await A.waitForTimeout(600);
    await A.evaluate(()=>{SET.oanim=false});return A};
  const A=await start({viewport:{width:1280,height:800}},'photos43@example.com');
  // photos made in the page: landscape, portrait, square…
  const photo=(w,h,hue)=>A.evaluate(([w,h,hue])=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.fillStyle='hsl('+hue+',70%,50%)';x.fillRect(0,0,w,h);
    x.fillStyle='#fff';x.fillRect(w/2-20,h/2-20,40,40);return c.toDataURL('image/jpeg',.9).split(',')[1]},[w,h,hue]).then(s=>({name:'p'+hue+'.jpg',mimeType:'image/jpeg',buffer:Buffer.from(s,'base64')}));
  const P=[await photo(1600,1000,10),await photo(900,1400,60),await photo(1200,1200,120),await photo(1500,1000,180),await photo(1000,1300,240),await photo(1400,900,300)];
  const pick=async(sel,files)=>{const [fc]=await Promise.all([A.waitForEvent('filechooser'),A.click(sel)]);await fc.setFiles(files);await A.waitForTimeout(1200)};
  const objs=()=>A.evaluate(()=>objList().map(o=>({k:o.k,slot:o.slot,x:Math.round(o.x),y:Math.round(o.y),w:Math.round(o.w),h:Math.round(o.h),r:o.r})));
  const slotsOf=(k,o)=>A.evaluate(([k,o])=>tplSlots('photos',k,o).map(s=>({x:Math.round(s.x),y:Math.round(s.y),w:Math.round(s.w),h:Math.round(s.h),r:s.r})),[k,o]);

  // ----- the template -----
  const T=await A.evaluate(()=>{const t=tplById('photos');return {free:t&&t.p===0,g:t&&t.g,n:t&&t.n,mine:myTpls().some(x=>x.id==='photos'),
    counts:[0,1,2,3,4,5,6,7,8,9].map(k=>tplSlots('photos',k,'p').length),land:[0,1,2,3,4].map(k=>tplSlots('photos',k,'l').length),travel:tplSlots('travel',0,'p').length,recipe:tplSlots('recipe',0,'p').length}});
  ok(T.free&&T.g==='create'&&T.n==='Photo memories'&&T.mine,'“Photo memories”: a free template in the Store (Creative)');
  ok(T.counts.join()==='1,2,3,4,6,1,2,3,4,6'&&T.land.join()==='1,2,3,4,6','… page after page: 1, 2, 3, 4, 6 photo frames, then again – in portrait and in landscape '+T.counts);
  ok(T.travel===2&&T.recipe===1,'… the Travel journal’s two frames and the Recipe book’s photo box work the same way');
  const inPage=await A.evaluate(()=>{let ok=true;for(const o of ['p','l']){const W0=o==='l'?1200:900,H0=o==='l'?900:1200;for(let k=0;k<5;k++)for(const s of tplSlots('photos',k,o))if(s.x<40||s.y<180||s.x+s.w>W0-40||s.y+s.h>H0-40)ok=false}return ok});
  ok(inPage,'… every frame is inside the page, under the title');

  // ----- a notebook from it -----
  await A.evaluate(async()=>{await useTpl(tplById('photos'))});await A.waitForTimeout(1200);
  const nb=await A.evaluate(()=>({t:cur&&cur.title,n:cur.pages.length,ps:cur.ps.map(p=>p&&p.t+':'+p.k).join(),bg:cur.bg.filter(Boolean).length}));
  ok(nb.t==='Photo memories'&&nb.n===10&&nb.ps.startsWith('photos:0,photos:1,photos:2')&&nb.bg===10,'a new notebook from it: 10 pages with their frames');
  await A.evaluate(()=>showEditor(0));await A.waitForTimeout(900);
  const e0=await A.evaluate(()=>{const p=$('#paper').getBoundingClientRect(),bs=[...document.querySelectorAll('#slots .slotadd')].map(b=>b.getBoundingClientRect()),s=tplSlots('photos',0,cur.o)[0];
    return {n:bs.length,inside:bs.every(r=>r.left>=p.left&&r.right<=p.right&&r.top>=p.top&&r.bottom<=p.bottom),cx:Math.abs((bs[0].left+bs[0].right)/2-(p.left+(s.x+s.w/2)/W*p.width)),txt:document.querySelector('#slots .slotadd').textContent}});
  ok(e0.n===1&&e0.inside&&e0.cx<3&&e0.txt==='Photo','page 1 (one frame): a “+ Photo” in the middle of the empty frame');
  await shot(A,'empty');
  await pick('#slots .slotadd',[P[0]]);
  let ob=await objs();const s0=(await slotsOf(0,'p'))[0];
  ok(ob.length===1&&ob[0].slot===0&&ob[0].x===s0.x&&ob[0].y===s0.y&&ob[0].w===s0.w&&ob[0].h===s0.h&&ob[0].r===s0.r,'tap it and pick a photo: the photo goes exactly into the frame (same place, size and tilt) '+JSON.stringify(ob[0]));
  const ar=await A.evaluate(async()=>{const o=objList()[0],m=await imgOf(o.src);return {img:m.naturalWidth/m.naturalHeight,frame:o.w/o.h,max:Math.max(m.naturalWidth,m.naturalHeight)}});
  ok(Math.abs(ar.img-ar.frame)<.02&&ar.max<=1280,'… cropped to the frame’s shape (it fills it, nothing stretched), at most 1280 px '+JSON.stringify(ar));
  ok(await A.evaluate(()=>document.querySelectorAll('#slots .slotadd').length===0),'… and its “+ Photo” is gone');
  await A.evaluate(()=>$('#back').click());await A.waitForTimeout(900);
  ok(await A.evaluate(()=>!!cur.pv[0]&&cur.objs[0].length===1),'… saved with the page (the page’s picture has the photo)');

  // ----- Update 49: what you draw shows above the photo -----
  const px=async(x,y)=>{const buf=await A.screenshot({clip:{x:Math.round(x),y:Math.round(y),width:1,height:1}});return A.evaluate(async u=>{const im=new Image();im.src=u;await im.decode();const c=document.createElement('canvas');c.width=c.height=1;
    const g=c.getContext('2d');g.drawImage(im,0,0);return [...g.getImageData(0,0,1,1).data].slice(0,3)},'data:image/png;base64,'+buf.toString('base64'))};
  const dark=c=>c[0]<70&&c[1]<70&&c[2]<70;
  await A.evaluate(()=>showEditor(0));await A.waitForTimeout(900);
  await A.evaluate(()=>{selectTool('pen');color='#000000';cmem.i=color;size=14;opa=1});
  const at=(fx,fy)=>A.evaluate(([fx,fy])=>{const o=objList()[0],p=$('#paper').getBoundingClientRect();return {x:p.left+(o.x+o.w*fx)/W*p.width,y:p.top+(o.y+o.h*fy)/H*p.height}},[fx,fy]);
  let q=await at(.15,.3);await A.mouse.move(q.x,q.y);await A.mouse.down();
  for(let k=1;k<=12;k++){q=await at(.15+.7*k/12,.3);await A.mouse.move(q.x,q.y)}await A.mouse.up();await A.waitForTimeout(400);
  const c1=await at(.5,.3),c2=await at(.5,.7);
  const top=await A.evaluate(()=>{const k=[...$('#paper').children];return {ol:k.indexOf($('#ol')),cv:k.indexOf($('#cv')),bg:k.indexOf($('#bgimg'))}});
  ok(top.bg<top.ol&&top.ol<top.cv,'the editor: the photos lie between the page’s picture and the drawing '+JSON.stringify(top));
  const on=await px(c1.x,c1.y),off=await px(c2.x,c2.y);
  ok(dark(on)&&!dark(off)&&off[0]>150,'… a black line drawn across the photo shows on top of it (the photo still shows where there is no ink) '+JSON.stringify({on,off}));
  await shot(A,'ink-over-photo');
  await A.evaluate(()=>$('#back').click());await A.waitForTimeout(1200);
  const pvAt=(fx,fy)=>A.evaluate(async([fx,fy])=>{const m=await imgOf(cur.pv[0]),o=cur.objs[0][0],c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');g.drawImage(m,0,0);
    return [...g.getImageData(Math.round(o.x+o.w*fx),Math.round(o.y+o.h*fy),1,1).data].slice(0,3)},[fx,fy]);
  ok(dark(await pvAt(.5,.3))&&!dark(await pvAt(.5,.7)),'… and in the notebook: the page’s picture has the line above the photo');
  const ex=await A.evaluate(async()=>{const c=await renderExport(0),o=cur.objs[0][0],k=c.width/W;return [...c.getContext('2d').getImageData(Math.round((o.x+o.w*.5)*k),Math.round((o.y+o.h*.3)*k),1,1).data].slice(0,3)});
  ok(dark(ex),'… and in the exported picture '+JSON.stringify(ex));
  // a notebook from before: its page picture had the photo over the ink – made again when the notebook opens
  await A.evaluate(async()=>{const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d'),b=cur;
    const bg=await imgOf(b.bg[0]);g.drawImage(bg,0,0,W,H);g.drawImage(await imgOf(b.pages[0]),0,0);for(const o of b.objs[0])await paintObj(g,o,1); // the old order
    b.pv[0]=c.toDataURL('image/webp',.8);delete b.pz;persist()});
  ok(!dark(await pvAt(.5,.3)),'(an older page picture: the photo covers the line)');
  await A.evaluate(()=>{const b=cur;closeBook&&closeBook();showBrowse(b)});
  await A.waitForFunction(()=>cur&&cur.pz===1,null,{timeout:15000}).catch(()=>{});
  ok(await A.evaluate(()=>cur.pz===1)&&dark(await pvAt(.5,.3)),'… opening the notebook makes it again in the background: the line is on top, the notebook is marked done');
  // arranging: the photo can still be picked under the drawing
  await A.evaluate(()=>showEditor(0));await A.waitForTimeout(900);await A.click('#eye');await A.waitForTimeout(300);
  q=await at(.5,.7);
  await A.mouse.click(q.x,q.y);await A.waitForTimeout(300);
  ok(await A.evaluate(()=>!!selO&&selO._o.slot===0),'View and arrange: a tap on the photo still picks it (the drawing lets it through)');
  await A.click('#eye');await A.waitForTimeout(200);await A.evaluate(()=>$('#back').click());await A.waitForTimeout(900);

  // ----- several at once: + → Photo -----
  await A.evaluate(()=>showEditor(3));await A.waitForTimeout(900);
  ok(await A.evaluate(()=>document.querySelectorAll('#slots .slotadd').length===4),'page 4 (four frames): four “+ Photo”');
  await A.click('#plus');await A.waitForTimeout(300);await pick('#photo',P.slice(0,3));
  ob=await objs();const s3=await slotsOf(3,'p');
  ok(ob.length===3&&ob.map(o=>o.slot).join()==='0,1,2'&&ob.every((o,j)=>o.x===s3[j].x&&o.y===s3[j].y&&o.w===s3[j].w),'+ → Photo with 3 photos at once: they fill the first three frames, in order');
  ok(await A.evaluate(()=>document.querySelectorAll('#slots .slotadd').length===1&&/3 photos went into the frames/.test($('#sv').textContent)),'… one “+ Photo” left, and “3 photos went into the frames.”');
  await shot(A,'four');
  await pick('#slots .slotadd',P.slice(3,5));
  ob=await objs();
  ok(ob.length===5&&ob[3].slot===3&&ob[4].slot==null&&ob[4].w!==s3[3].w&&/1 photo went into its frame – 1 more is on the page/.test(await A.evaluate(()=>$('#sv').textContent)),'2 photos for the last frame: one goes in, the other goes freely on the page – and it says so');
  // a photo taken out: its frame waits again
  await A.evaluate(()=>{const L=objList();L.splice(L.findIndex(o=>o.slot===1),1);renderObjs()});
  ok(await A.evaluate(()=>document.querySelectorAll('#slots .slotadd').length===1),'take a photo out of its frame: the “+ Photo” comes back there');
  await pick('#slots .slotadd',[P[5]]);ob=await objs();
  ok(ob.filter(o=>o.slot===1).length===1&&ob.filter(o=>o.slot!=null).length===4,'… and a new photo fills it');
  await A.evaluate(()=>$('#back').click());await A.waitForTimeout(700);
  // the frame you tap comes first
  await A.evaluate(()=>showEditor(4));await A.waitForTimeout(900);
  await pick('#slots .slotadd:nth-child(4)',P.slice(0,2));ob=await objs();
  ok(ob.map(o=>o.slot).sort().join()==='3,4','page 5 (six frames): tap the 4th frame’s “+ Photo” with 2 photos – they go into frames 4 and 5');
  await A.evaluate(()=>$('#back').click());await A.waitForTimeout(700);

  // ----- a page without frames: photos go freely, a little apart -----
  await A.evaluate(()=>{const b=mk('Plain',0,'p');data.push(b);persist();showBrowse(b);showEditor(0)});await A.waitForTimeout(900);
  ok(await A.evaluate(()=>document.querySelectorAll('#slots .slotadd').length===0),'a page without frames: no “+ Photo”');
  await A.click('#plus');await A.waitForTimeout(300);await pick('#photo',P.slice(0,2));ob=await objs();
  ok(ob.length===2&&ob.every(o=>o.slot==null)&&ob[1].x-ob[0].x===36&&ob[1].y-ob[0].y===36,'… two photos at once go on the page, one a little after the other');
  // Fill on the paper doesn't paint over the photos (they lie under the ink now)
  const fz=await A.evaluate(()=>{setView(false);selectTool('fill');color='#22aa44';opa=1;const o=objList()[0],p=$('#paper').getBoundingClientRect();
    return {x:p.left+20/W*p.width,y:p.top+(H-20)/H*p.height,ox:Math.round(o.x+o.w*.25),oy:Math.round(o.y+o.h*.25)}});
  await A.mouse.click(fz.x,fz.y);await A.waitForTimeout(500);
  const fr=await A.evaluate(f=>({paper:ctx.getImageData(20,H-20,1,1).data[3],photo:ctx.getImageData(f.ox,f.oy,1,1).data[3]}),fz);
  ok(fr.paper>200&&fr.photo===0,'Fill on the paper: the paper is filled, the photos are left as they are '+JSON.stringify(fr));
  await A.evaluate(()=>$('#undo').click());await A.waitForTimeout(200);
  // Page style → Photo memories: the frames, and their “+ Photo”
  await A.evaluate(async()=>{$('#pall').checked=false;await setPS({p:'tpl',t:'photos'})});await A.waitForTimeout(500);
  ok(await A.evaluate(()=>cur.ps[pi].t==='photos'&&document.querySelectorAll('#slots .slotadd').length===1),'Page style → Photo memories on a plain page: its frame and “+ Photo” appear');
  await A.evaluate(()=>$('#back').click());await A.waitForTimeout(700);

  // ----- landscape -----
  await A.evaluate(async()=>{const t=tplById('photos'),b=mk('Trip',0,'l');await tplFonts();b.pages=Array(5).fill(null);tplPages(b,t,0,5,PAPER);data.push(b);persist();showBrowse(b);showEditor(2)});await A.waitForTimeout(900);
  await pick('#slots .slotadd',P.slice(0,3));ob=await objs();const sl=await slotsOf(2,'l');
  ok(ob.length===3&&ob.every((o,j)=>o.x===sl[j].x&&o.w===sl[j].w)&&ob.every(o=>o.x+o.w<=1200&&o.y+o.h<=900),'a landscape notebook: the frames fit its pages and the photos fill them');
  await shot(A,'landscape');
  await A.evaluate(()=>$('#back').click());await A.waitForTimeout(700);

  // ----- a phone -----
  const M=await start({viewport:{width:390,height:844},isMobile:true,hasTouch:true},'photos43b@example.com');
  await M.evaluate(async()=>{await useTpl(tplById('photos'))});await M.waitForTimeout(1200);await M.evaluate(()=>showEditor(3));await M.waitForTimeout(900);
  const mb=await M.evaluate(()=>[...document.querySelectorAll('#slots .slotadd')].map(b=>{const r=b.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&r.height>=36}));
  ok(mb.length===4&&mb.every(Boolean),'a phone (390 px): four “+ Photo”, inside the screen, big enough to tap');
  const [fc]=await Promise.all([M.waitForEvent('filechooser'),M.tap('#slots .slotadd')]);await fc.setFiles(P.slice(0,4));await M.waitForTimeout(1500);
  ok(await M.evaluate(()=>objList().filter(o=>o.slot!=null).length===4&&document.querySelectorAll('#slots .slotadd').length===0),'… pick 4 photos: all four frames are filled');
  await shot(M,'phone');

  ok(await A.evaluate(()=>GEST.some(g=>g[0]==='Photo frames')),'Help & shortcuts tells how');
  const errs=all.flatMap(p=>p.errs);ok(!errs.length,'no errors in the pages '+JSON.stringify(errs.slice(0,3)));
  console.log(fails?fails+' FAILED':'ALL PASSED');await b.close();process.exit(fails?1:0);
})().catch(e=>{console.error(e);process.exit(1)});
