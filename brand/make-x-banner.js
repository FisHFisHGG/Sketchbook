// Makes the X (Twitter) banner: 1500×500, the landing's notebook on its "Sketches" spread + the name and what it is.
// Run from the project folder: node brand/make-x-banner.js /some/folder/banner@2x.png  (3000×1000; resize to 1500×500)
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const SITE='/home/user/Sketchbook',OUT=process.argv[2];
const mime={'.html':'text/html','.js':'text/javascript','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2','.json':'application/json'};
const srv=require('http').createServer((q,res)=>{let u=decodeURIComponent(new URL(q.url,'http://x').pathname);let f=path.join(SITE,u);if(u.endsWith('/'))f=path.join(f,'index.html');if(f.startsWith(SITE)&&fs.existsSync(f)&&fs.statSync(f).isFile()){res.writeHead(200,{'Content-Type':mime[path.extname(f)]||'application/octet-stream'});return res.end(fs.readFileSync(f))}res.writeHead(404);res.end()}).listen(5303,'127.0.0.1');
(async()=>{
  const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1500,height:900},deviceScaleFactor:2});
  await ctx.addInitScript(()=>{try{localStorage.setItem('sb-set',JSON.stringify({theme:'light'}))}catch(e){}});
  const p=await ctx.newPage();p.on('pageerror',e=>console.log('ERR',e.message));
  await p.goto('http://127.0.0.1:5303/');await p.waitForSelector('#hb');
  // wait for the Sketches spread, standing still
  await p.waitForFunction(()=>{const r=document.querySelector('#hb .hb-r'),lf=document.querySelector('#hb .hb-leaf');return r&&/draw a little/.test(r.innerHTML)&&lf.className==='hb-leaf'},null,{timeout:60000,polling:100});
  await p.evaluate(()=>{const last=setTimeout(()=>{},0);for(let i=0;i<=last+50;i++)clearTimeout(i);window.setTimeout=()=>0;}); // the notebook stops turning its pages (the next turn was already waiting)
  await p.waitForTimeout(2500); // the drawings finish drawing themselves
  await p.evaluate(()=>{
    const st=document.querySelector('.stage');
    const x=document.createElement('div');x.id='xb';
    x.innerHTML=`<div class="xt">
        <div class="xl"><i class="xi"></i><b>Foliet</b><span>Sketchbook</span></div>
        <p class="xs">A digital <em>sketchbook</em> that opens in your browser.</p>
        <p class="xd">Draw, write and mark up PDFs – on phone, tablet and laptop.</p>
      </div><div class="xr"></div>`;
    document.body.append(x);x.querySelector('.xr').append(st);
    const css=document.createElement('style');css.textContent=`
      body{overflow:hidden}
      #xb{position:fixed;left:0;top:0;width:1500px;height:500px;z-index:99999;overflow:hidden;display:grid;grid-template-columns:1fr 620px;align-items:center;
        background:radial-gradient(60% 90% at 78% 52%,#f6f8f4 0%,rgba(246,248,244,0) 70%),radial-gradient(circle at 1px 1px,rgba(35,64,122,.13) 1.3px,transparent 1.6px) 0 0/26px 26px,#e6ebe8;font-family:inherit;color:#15202b}
      #xb .xt{padding:0 0 120px 100px;display:flex;flex-direction:column;gap:14px}
      #xb .xl{display:flex;align-items:center;gap:20px;line-height:1}
      #xb .xl b{font-size:112px;font-weight:800;letter-spacing:-.035em;color:#15202b}
      #xb .xl span{font-size:56px;font-weight:600;letter-spacing:-.02em;color:#23407a;margin:26px 0 0 2px}
      #xb .xi{width:70px;height:94px;flex:none;border-radius:8px 12px 12px 8px;background:linear-gradient(90deg,#15295a 0 16px,#0f1e40 16px 19px,#23407a 19px);box-shadow:0 8px 18px rgba(21,41,90,.35);position:relative;margin-top:6px}
      #xb .xi::after{content:'';position:absolute;left:31px;top:20px;width:30px;height:16px;border-radius:3px;background:#fbf8ef}
      #xb .xs{margin:10px 0 0;font-size:42px;font-weight:600;letter-spacing:-.015em;line-height:1.15;max-width:640px;color:#15202b}
      #xb .xs em{font-style:normal;background:linear-gradient(transparent 58%,rgba(255,210,63,.75) 58%,rgba(255,210,63,.75) 92%,transparent 92%);padding:0 2px}
      #xb .xd{margin:0;font-size:25px;line-height:1.35;color:#4b5866;white-space:nowrap}
      #xb .xr{display:grid;place-items:center;height:500px;padding-right:40px}
      #xb .stage{--pw:262px}
      #xb .hb{transform:rotateX(7deg) rotateZ(-2deg)}`;
    document.head.append(css);
  });
  await p.waitForTimeout(600);
  await p.screenshot({path:OUT,clip:{x:0,y:0,width:1500,height:500}});
  await b.close();srv.close();
})().catch(e=>{console.error(e);process.exit(1)});
