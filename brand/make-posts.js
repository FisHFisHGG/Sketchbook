// Social posts (1080×1080): the landing's notebook, open on a subject, with a headline and the Foliet logo.
// Run from the project folder: node brand/make-posts.js /some/folder  (writes NN-name@2x.png, 2160×2160; resize to 1080×1080)
// Vertical (TikTok, Instagram Stories / Reels, 1080×1920): node brand/make-posts.js /some/folder vertical (2160×3840; resize).
//   Everything stays in the safe area: nothing in the top ~250 px (the app's bar, the profile) or the bottom ~380 px (the
//   caption, the reply box), and the notebook keeps clear of TikTok's buttons on the right.
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const SITE=path.join(__dirname,'..'),OUT=process.argv[2],VERT=process.argv[3]==='vertical',H=VERT?1920:1080;
const mime={'.html':'text/html','.js':'text/javascript','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2','.json':'application/json'};
const srv=require('http').createServer((q,res)=>{let u=decodeURIComponent(new URL(q.url,'http://x').pathname);let f=path.join(SITE,u);if(u.endsWith('/'))f=path.join(f,'index.html');if(f.startsWith(SITE)&&fs.existsSync(f)&&fs.statSync(f).isFile()){res.writeHead(200,{'Content-Type':mime[path.extname(f)]||'application/octet-stream'});return res.end(fs.readFileSync(f))}res.writeHead(404);res.end()}).listen(5305,'127.0.0.1');
const star=w=>`<svg class="hstk" viewBox="0 0 100 100" style="${w}"><path d="M50 8l12 28 30 3-23 20 7 30-26-16-26 16 7-30L8 39l30-3z" fill="#ffd23f" stroke="#e0a800" stroke-width="5" stroke-linejoin="round"/></svg>`;
const heart=w=>`<svg class="hstk" viewBox="0 0 100 100" style="${w}"><path d="M50 88C14 62 6 40 18 24c10-12 26-8 32 4 6-12 22-16 32-4 12 16 4 38-32 64z" fill="#ff5d7a" stroke="#d63a58" stroke-width="5" stroke-linejoin="round"/></svg>`;
const P=(cls,html)=>`<div class="pp ${cls}">${html}</div>`;
// new pages: math, history, Spanish, chemistry
const NEW={
 math:[P('grid',`<h4 class="ab" style="left:10%;top:4%">Algebra</h4><p class="ab s" style="right:9%;top:7%;text-align:right">quadratics<br>12 Nov</p>
   <p class="ab t" style="left:10%;top:25%">x² − 5x + 6 = 0</p>
   <p class="ab t" style="left:10%;top:37%">(x − 2)(x − 3) = 0</p>
   <p class="ab t" style="left:10%;top:49%">x = <span class="hl">2</span> or x = <span class="hl">3</span></p>
   <div class="ab" style="left:9%;top:66%;padding:3% 5%;border:2.5px solid #c0392b;border-radius:8px;color:#c0392b;font-size:calc(var(--pw)*.075)">x = −b ± √(b²−4ac)<br><span style="display:block;text-align:center;border-top:2px solid #c0392b;margin-top:2%">2a</span></div>`),
  P('grid',`<h4 class="ab" style="left:10%;top:4%">The graph</h4>
   <svg class="dw" viewBox="0 0 100 133" style="left:0;top:0;width:100%;height:100%;stroke-width:1.2"><path d="M12 96H90M22 118V28" /><path d="M86 93l4 3-4 3M19 32l3-4 3 4"/><path d="M30 34Q46 166 62 34" stroke="#2a52be" stroke-width="1.8"/><circle cx="42" cy="96" r="1.8" fill="#c0392b" stroke="none"/><circle cx="50" cy="96" r="1.8" fill="#c0392b" stroke="none"/><text x="33" y="106">x=2</text><text x="49" y="106">x=3</text><text x="64" y="40">y = x²−5x+6</text></svg>
   <div class="snt" style="left:64%;top:46%;width:33%;transform:rotate(6deg);background:#ffe9a8;color:#5a4300">test on<br>Monday!</div>`+star('left:70%;top:80%;width:16%'))],
 history:[P('lines',`<h4 class="ab" style="left:10%;top:4%">History</h4><p class="ab s" style="right:10%;top:7%;text-align:right">WW1<br>1914–1918</p>
   <div class="ph" style="left:9%;top:20%;width:58%;transform:rotate(-3deg)"><svg viewBox="0 0 100 78"><rect width="100" height="78" fill="#cfe3ef"/><path d="M8 30q10-14 26-10t20 6q14-8 26 0t14 20q-6 18-22 20T44 62Q28 70 16 60T8 30z" fill="#e9dcb8" stroke="#a48b5a" stroke-width=".8"/><path d="M34 20q6 16-4 30M54 26q-8 18 4 34M70 28q-4 12 8 26" fill="none" stroke="#a48b5a" stroke-width=".7" stroke-dasharray="2 1.5"/><circle cx="44" cy="40" r="2.2" fill="#c0392b"/></svg><b>Europe, 1914</b></div><i class="tape" style="left:26%;top:17%"></i>
   <p class="ab t" style="left:10%;top:66%;line-height:1.24">• 1914 → <span class="hl">war begins</span><br>• 1917 → USA joins<br>• 1918 → armistice</p>`),
  P('dots',`<h4 class="ab" style="left:10%;top:4%">Causes</h4>
   <svg class="dw" viewBox="0 0 100 133" style="left:0;top:0;width:100%;height:100%;stroke-width:1.1"><ellipse cx="50" cy="64" rx="17" ry="10"/><path d="M36 57L22 42M64 57L78 42M36 71L22 88M64 71L78 88"/>
   <text x="50" y="67" text-anchor="middle" style="font-size:10px">WW1</text><text x="20" y="38" text-anchor="middle">Militarism</text><text x="80" y="38" text-anchor="middle">Alliances</text><text x="22" y="96" text-anchor="middle">Imperialism</text><text x="78" y="96" text-anchor="middle">Nationalism</text></svg>
   <div class="snt" style="left:12%;top:76%;width:46%;transform:rotate(-4deg)">M.A.I.N. =<br>the 4 causes</div>`+star('left:68%;top:79%;width:16%'))],
 spanish:[P('lines',`<h4 class="ab" style="left:10%;top:4%">Español</h4><p class="ab s" style="right:10%;top:7%;text-align:right">la comida<br>lesson 6</p>
   <p class="ab t" style="left:10%;top:25%;line-height:1.24">la manzana → apple<br>el pan → bread<br>el queso → cheese<br>la leche → milk<br><span class="hl">tengo hambre</span> → I'm hungry</p>
   <svg class="dw" viewBox="0 0 100 133" style="left:0;top:0;width:100%;height:100%;stroke-width:1.3"><path d="M30 100c-8 0-12 8-11 15s6 13 11 12c3 0 3-1 5-1s3 1 6 1c5-1 10-7 10-13s-4-15-12-14c-3 0-3 1-4 1s-2-1-5-1z" fill="#ff8a7a" stroke="#c0392b"/><path d="M35 101c0-4 1-6 4-8" /><path d="M38 95c4-3 8-2 9 0-3 2-6 2-9 0z" fill="#7cc48a" stroke="#3b8a4a"/>
   <path d="M60 108c0-6 6-9 15-9s15 3 15 9c0 2-2 3-3 3v11H63v-11c-2 0-3-1-3-3z" fill="#f0c27a" stroke="#a3742a"/><path d="M68 106l3 3M74 104l3 3M80 106l3 3" stroke="#a3742a"/></svg>`),
  P('dots',`<h4 class="ab" style="left:10%;top:4%"><span class="hl">comer</span></h4><p class="ab s" style="left:10%;top:17%">to eat</p>
   <div class="ab" style="left:10%;top:28%;display:grid;grid-template-columns:auto auto;gap:calc(var(--pw)*.02) calc(var(--pw)*.1);font-size:calc(var(--pw)*.08)"><span>yo</span><span style="color:#2a52be">como</span><span>tú</span><span style="color:#2a52be">comes</span><span>él / ella</span><span style="color:#2a52be">come</span><span>nosotros</span><span style="color:#2a52be">comemos</span></div>
   <div class="snt" style="left:44%;top:72%;width:46%;transform:rotate(4deg)">10 min<br>a day ✿</div>`+heart('left:14%;top:78%;width:16%'))],
 chemistry:[P('grid',`<h4 class="ab" style="left:10%;top:4%">Chemistry</h4><p class="ab s" style="right:10%;top:7%;text-align:right">water<br>H₂O</p>
   <svg class="dw" viewBox="0 0 100 133" style="left:0;top:0;width:100%;height:100%;stroke-width:1.2"><path d="M50 50L32 66M50 50L68 66"/><circle cx="50" cy="48" r="10" fill="#ff7b6b" stroke="#c0392b"/><circle cx="30" cy="68" r="6.5" fill="#dfe8ff" stroke="#2a52be"/><circle cx="70" cy="68" r="6.5" fill="#dfe8ff" stroke="#2a52be"/><text x="47.2" y="51">O</text><text x="28" y="71">H</text><text x="68" y="71">H</text><text x="44" y="84">104.5°</text></svg>
   <p class="ab t" style="left:10%;top:70%"><span class="hl">2H₂ + O₂ → 2H₂O</span></p><p class="ab s" style="left:10%;top:81%">+ energy (it goes boom!)</p>`),
  P('lines',`<h4 class="ab" style="left:10%;top:4%">pH scale</h4>
   <div class="ab" style="left:10%;right:10%;top:24%;height:7%;border-radius:6px;background:linear-gradient(90deg,#e74c3c,#f39c12,#f1c40f,#2ecc71,#3498db,#8e44ad);box-shadow:0 2px 0 rgba(0,0,0,.15)"></div>
   <p class="ab s" style="left:10%;top:33%">0 acid</p><p class="ab s" style="left:44%;top:33%">7</p><p class="ab s" style="right:10%;top:33%">14 base</p>
   <p class="ab t" style="left:10%;top:46%;line-height:1.24">lemon → 2<br>water → <span class="hl">7</span><br>soap → 10</p>
   <div class="snt" style="left:46%;top:73%;width:44%;transform:rotate(-4deg);background:#d9f2e2;color:#1e5a36">goggles<br>ON!</div>`)],
};
// the posts: [file, the spread (a new one, or one the landing already has – by a word on its pages), background, headline]
const POSTS=[
 ['01-math',{k:'math'},'#e7eef9','Math notes that finally <em>make sense</em>.'],
 ['02-biology',{m:'Biology'},'#e4f1e8','Snap the board. <em>Write around it.</em>'],
 ['03-history',{k:'history'},'#f4ece1','A whole chapter on <em>one page</em>.'],
 ['04-spanish',{k:'spanish'},'#fbe9e2','Learn a language, <em>one page a day</em>.'],
 ['05-chemistry',{k:'chemistry'},'#eeeafa','Chemistry, but make it <em>pretty</em>.'],
 ['06-book',{m:'CHAPTER 3'},'#f3eee4','Import a book. <em>Mark it up</em> like paper.'],
 ['07-bible',{m:'JOHN 3'},'#f7f1de','Your Bible study, <em>in one notebook</em>.'],
 ['08-planner',{m:'This week'},'#f8e8ee','Plan your week. <em>Tick it off.</em>'],
 ['09-sketches',{m:'Sketches'},'#e8eeec','Draw a little <em>every day</em>.'],
];
(async()=>{
  const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1080,height:H},deviceScaleFactor:2});
  await ctx.addInitScript(()=>{try{localStorage.setItem('sb-set',JSON.stringify({theme:'light'}))}catch(e){}});
  const p=await ctx.newPage();p.on('pageerror',e=>console.log('ERR',e.message));
  await p.goto('http://127.0.0.1:5305/');await p.waitForSelector('#hb');
  // collect the landing's spreads as it turns its pages
  const want=POSTS.filter(x=>x[1].m).map(x=>x[1].m),got={};
  const t0=Date.now();
  while(Object.keys(got).length<want.length&&Date.now()-t0<90000){
    const s=await p.evaluate(()=>{const hb=document.getElementById('hb'),lf=hb.querySelector('.hb-leaf');if(lf.className!=='hb-leaf'||hb.classList.contains('closed'))return null;return [hb.querySelector('.hb-l').innerHTML,hb.querySelector('.hb-r').innerHTML]});
    if(s)for(const m of want)if(!got[m]&&(s[0]+s[1]).includes(m))got[m]=s;
    await p.waitForTimeout(150);
  }
  console.log('spreads found:',Object.keys(got).join(', '));
  await p.evaluate(VERT=>{const last=setTimeout(()=>{},0);for(let i=0;i<=last+50;i++){clearTimeout(i);clearInterval(i)}window.setTimeout=()=>0;window.setInterval=()=>0;
    const st=document.querySelector('.stage');const x=document.createElement('div');x.id='post';
    x.innerHTML='<h1 class="ph1"></h1><div class="pnb"></div><div class="pft"><div class="plg"><img src="app/favicon.svg" alt=""><b>Foliet</b><span>Sketchbook</span></div><div class="ptry">Free in your browser · phone · tablet · laptop</div></div>';
    document.body.append(x);x.querySelector('.pnb').append(st);document.getElementById('hb').className='hb';
    const css=document.createElement('style');css.textContent=`
      body{overflow:hidden}
      #post{position:fixed;left:0;top:0;width:1080px;height:1080px;z-index:99999;overflow:hidden;display:grid;grid-template-rows:auto 1fr auto;font-family:"Bricolage Grotesque",system-ui,sans-serif;color:#15202b;
        background:radial-gradient(70% 55% at 50% 58%,rgba(255,255,255,.75),rgba(255,255,255,0) 70%),radial-gradient(circle at 1px 1px,rgba(35,64,122,.12) 1.3px,transparent 1.6px) 0 0/28px 28px,var(--pbg)}
      #post .ph1{max-width:none;margin:0;padding:78px 90px 0;text-wrap:balance;font-size:68px;line-height:1.06;font-weight:800;letter-spacing:-.03em;text-align:center}
      #post .ph1 em{font-style:normal;color:#23407a;background:linear-gradient(transparent 62%,rgba(255,210,63,.7) 62% 90%,transparent 90%);padding:0 4px}
      #post .pnb{display:grid;place-items:center}
      #post .stage{--pw:408px}
      #post .hb{transform:rotateX(9deg)}
      #post *{animation:none!important;transition:none!important}
      #post .pft{display:flex;align-items:center;justify-content:space-between;padding:0 72px 64px}
      #post .plg{display:flex;align-items:center;gap:10px;line-height:1}#post .plg img{width:58px;height:58px;margin:0 -6px 0 -8px}
      #post .plg b{font-size:40px;font-weight:800;letter-spacing:-.03em}#post .plg span{font-size:22px;font-weight:600;color:#23407a;margin-top:10px}
      #post .ptry{font-size:20px;font-weight:600;color:#3d4a5a;background:rgba(255,255,255,.7);border:1px solid rgba(35,64,122,.15);padding:10px 18px;border-radius:999px}`
      +(VERT?`
      #post{height:1920px;background:radial-gradient(70% 40% at 50% 52%,rgba(255,255,255,.8),rgba(255,255,255,0) 70%),radial-gradient(circle at 1px 1px,rgba(35,64,122,.12) 1.3px,transparent 1.6px) 0 0/28px 28px,var(--pbg)}
      #post .ph1{padding:300px 90px 0;font-size:88px;line-height:1.05}#post .ph1 em{white-space:nowrap}
      #post .ph1::after{content:"Draw, write, add photos and mark up PDFs.";display:block;margin-top:30px;font-size:34px;font-weight:600;letter-spacing:-.01em;color:#3d4a5a}
      #post .pnb{padding-right:20px}
      #post .stage{--pw:444px}
      #post .pft{flex-direction:column;justify-content:center;gap:26px;padding:0 96px 400px}
      #post .plg img{width:74px;height:74px}#post .plg b{font-size:54px}#post .plg span{font-size:28px;margin-top:14px}
      #post .ptry{font-size:26px;padding:12px 24px}`:'');
    document.head.append(css);},VERT);
  for(const [f,sp,bg,h] of POSTS){
    const pg=sp.k?NEW[sp.k]:got[sp.m];if(!pg){console.log('missing',f);continue}
    await p.evaluate(([pg,bg,h])=>{const post=document.getElementById('post');post.style.setProperty('--pbg',bg);post.querySelector('.ph1').innerHTML=h;
      const hb=document.getElementById('hb');hb.querySelector('.hb-l').innerHTML=pg[0];hb.querySelector('.hb-r').innerHTML=pg[1]},[pg,bg,h]);
    await p.waitForTimeout(400);await p.screenshot({path:path.join(OUT,f+'@2x.png'),clip:{x:0,y:0,width:1080,height:H}});console.log('made',f);
  }
  await b.close();srv.close();
})().catch(e=>{console.error(e);process.exit(1)});
