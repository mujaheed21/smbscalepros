// Run with Node and Playwright after editing social.json. Commit the resulting JPEGs.
const { chromium } = require('playwright');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const cards = require('./social.json');
process.chdir(path.resolve(__dirname,'..'));
(async () => {
  const browser = await chromium.launch({executablePath:process.env.CHROME_PATH});
  try {
    const page = await browser.newPage({viewport:{width:1200,height:630}});
    await page.route('https:**', r=>r.abort());
    await page.goto(pathToFileURL(path.resolve('index.html')).href);
    const mark = fs.readFileSync('logo-mark.svg','utf8').match(/<path[\s\S]*<\/svg>/)[0];
    await page.setContent(`<style>
      @font-face{font-family:Outfit;src:url(outfit.woff2)}
      body{margin:0;background:radial-gradient(ellipse at 100% 8%,#144993,transparent 52%),linear-gradient(130deg,#071021,#092538);color:white;font:600 24px Outfit}
      main{padding:68px 78px;position:relative}
      img{width:306px}
      aside{position:absolute;right:0;top:0;width:540px;height:630px;overflow:hidden;background:linear-gradient(#81ceff18 1px,transparent 1px),linear-gradient(90deg,#81ceff18 1px,transparent 1px);background-size:54px 54px;mask-image:linear-gradient(90deg,transparent,#000)}
      svg{position:absolute;width:445px;right:-28px;top:76px;opacity:.58}
      p{margin:68px 0 20px;color:#9accff;font-size:21px;letter-spacing:3px;text-transform:uppercase}
      h1,em{display:block;margin:0;font-size:84px;letter-spacing:-3px;line-height:1.12;white-space:nowrap}
      em{color:#79efdc;font:italic 88px Georgia,serif}
      footer{position:absolute;bottom:52px;left:78px;right:78px;display:flex;align-items:center;gap:28px;font-size:23px}
      footer:after{content:'';height:2px;flex:1;background:linear-gradient(90deg,#4984bd,#5deed7)}
    </style><aside><svg viewBox="0 0 433 350" fill="#398eff">${mark}</aside>
    <main><img src="logo-reverse.svg"><p></p><h1></h1><em></em></main><footer>smbscalepros.com</footer>`);
    await page.evaluate(()=>document.fonts.ready);
    fs.mkdirSync('images/social',{recursive:true});
    for (const [url,fields] of Object.entries(cards)){
      await page.evaluate(lines=>{
        document.querySelectorAll('p,h1,em').forEach((el,i)=>{
          el.textContent=lines[i];
          el.style.fontSize='';
          while(el.scrollWidth>el.clientWidth) el.style.fontSize=(parseFloat(getComputedStyle(el).fontSize)-1)+'px';
        });
      },fields.slice(2));
      await page.screenshot({path:'images/social/'+(url.split('/').filter(Boolean).join('-')||'home')+'.jpg',quality:91});
    }
  } finally {await browser.close()}
})();
