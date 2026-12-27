// Renders the 1200x630 link-preview image (src/site/img/share-card.png) used by Facebook, LinkedIn, X and messaging apps.
const fs = require('fs'); const path = require('path'); const { chromium } = require('playwright');
const root = path.join(__dirname, '..');
const b64 = f => fs.readFileSync(path.join(root, f)).toString('base64');
const font = (fam, file, w, st = 'normal') => `@font-face{font-family:'${fam}';font-weight:${w};font-style:${st};src:url(data:font/woff2;base64,${b64('src/mobile/vendor/fonts/' + file)}) format('woff2')}`;
const html = `<!doctype html><html><head><meta charset="utf-8"><style>
${font('Newsreader', 'newsreader-latin-600-normal.woff2', 600)}${font('Public Sans', 'public-sans-latin-400-normal.woff2', 400)}${font('Public Sans', 'public-sans-latin-600-normal.woff2', 600)}
html,body{margin:0}body{width:1200px;height:630px;background:#fbfaf7;color:#161614;font-family:'Public Sans';display:grid;grid-template-columns:1fr 430px;box-sizing:border-box}
.t{padding:64px 40px 56px 72px;display:flex;flex-direction:column;gap:22px;border-right:1px solid #d9d6cf}
.k{font-size:20px;letter-spacing:.14em;text-transform:uppercase;color:#1c3f94;font-weight:600}
h1{margin:0;font-family:'Newsreader';font-weight:600;font-size:84px;line-height:.98;letter-spacing:-.015em}
p{margin:0;font-size:30px;line-height:1.35;color:#33332f}
.f{margin-top:auto;font-size:22px;color:#55554f;border-top:2px solid #161614;padding-top:18px}
.g{background:#808080;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px}
.g img{width:350px;height:350px}.g span{font-size:16px;color:#1e1e1e}
</style></head><body>
<div class="t"><div class="k">Free · investigational · not a mould test</div><h1>Visual Contrast Sensitivity</h1><p>Track your contrast vision over time with a short test on your phone.</p><div class="f">visualcontrastsensitivity.com · Dr Cameron Jones, PhD</div></div>
<div class="g"><img src="data:image/png;base64,${b64('src/site/img/figure-grating.png')}" alt=""><span>Illustration, not a test stimulus</span></div>
</body></html>`;
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
  await p.setContent(html); await p.evaluate(() => document.fonts.ready);
  const out = path.join(root, 'src/site/img/share-card.png'); await p.screenshot({ path: out }); await b.close(); console.log('wrote', out, fs.statSync(out).size); })();
