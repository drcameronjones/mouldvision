// Information pages: W01 references are complete and every citation resolves; W02 links resolve and pages carry the scope statement.
const test = require('node:test'); const assert = require('node:assert/strict');
const fs = require('fs'); const path = require('path');
const src = f => fs.readFileSync(path.join(__dirname, '..', 'src/site', f), 'utf8');

test('W01 evidence page: every [n] citation has a reference and every reference is cited', () => {
  const html = src('evidence.html');
  const refs = (html.split('<ol class="refs-list">')[1].split('</ol>')[0].match(/<li>/g) || []).length;
  const body = html.split('<h2 id="refs">')[0];
  const cited = new Set();
  for (const m of body.matchAll(/\[(\d+(?:[–,]\s?\d+)*)\]/g)) m[1].split(/,\s?/).forEach(p => { const [a, b] = p.split('–').map(Number); for (let i = a; i <= (b || a); i++) cited.add(i); });
  assert.ok(refs >= 20, 'reference count ' + refs);
  for (const n of cited) assert.ok(n >= 1 && n <= refs, 'citation [' + n + '] has no reference');
  for (let i = 1; i <= refs; i++) assert.ok(cited.has(i), 'reference ' + i + ' is never cited');
});

test('W02 pages: internal links resolve to built files; scope statement present; no result labels used as claims', () => {
  for (const f of ['home.html', 'faq.html', 'evidence.html', 'terms.html', 'privacy.html', 'guide.html']) {
    const html = src(f);
    for (const m of html.matchAll(/href="([^"#:]+)(#[^"]*)?"/g)) {
      const target = m[1];
      if (target === './') continue;
      const ok = ['test/', 'faq.html', 'evidence.html', 'terms.html', 'privacy.html', 'styles.css', 'tokens.css', 'site.css', 'manifest.webmanifest', 'guide.html', 'guide.css', 'VCS-Method.pdf', 'VCS-Evidence-Guide.pdf', 'vendor/fonts/fonts.css'].includes(target) || target.startsWith('icons/');
      assert.ok(ok, f + ' links to unknown ' + target);
    }
    assert.match(html, /does not diagnose any condition/);
    assert.match(html, /not a substitute for an eye examination/);
    assert.match(html, /href="terms\.html"/); assert.match(html, /href="privacy\.html"/);
    assert.ok(!/\b(you have|diagnosed with) (mould|mold|CIRS|biotoxin)/i.test(html));
  }
  const build = fs.readFileSync(path.join(__dirname, '..', 'tools/build.js'), 'utf8');
  for (const f of ['faq.html', 'evidence.html', 'terms.html', 'privacy.html', 'site.css']) assert.ok(build.includes('src/site/' + f), 'build copies ' + f);
  const sw = fs.readFileSync(path.join(__dirname, '..', 'src/mobile/sw.js'), 'utf8');
  for (const f of ['faq.html', 'evidence.html', 'terms.html', 'privacy.html', 'site.css']) assert.ok(sw.includes("'" + f + "'"), 'service worker caches ' + f);
});

test('W03 phone edition and pages load nothing from third-party origins; vendored files match VENDOR.md checksums', () => {
  const crypto = require('crypto');
  const root = path.join(__dirname, '..');
  for (const f of ['src/mobile/index.html', 'src/site/home.html', 'src/site/guide.html', 'src/site/faq.html', 'src/site/evidence.html', 'src/site/terms.html', 'src/site/privacy.html']) {
    const html = fs.readFileSync(path.join(root, f), 'utf8');
    for (const m of html.matchAll(/<(?:script|link)[^>]+(?:src|href)="(https?:[^"]+)"[^>]*>/g)) if (!/rel="canonical"/.test(m[0])) assert.fail(f + ' loads ' + m[1]);   // a canonical link names the page's address; it loads nothing
  }
  const dist = fs.readFileSync(path.join(root, 'src/mobile/distance.js'), 'utf8');
  assert.ok(!/https?:\/\//.test(dist.split('// ---------- Browser sensor')[1].split('class DistanceSensor')[0]), 'model and wasm URLs are same-origin');
  const md = fs.readFileSync(path.join(root, 'src/mobile/vendor/VENDOR.md'), 'utf8');
  const lines = [...md.matchAll(/^([0-9a-f]{64})  \.\/(.+)$/gm)];
  assert.ok(lines.length >= 13);
  for (const [, h, f] of lines) assert.equal(crypto.createHash('sha256').update(fs.readFileSync(path.join(root, 'src/mobile/vendor', f))).digest('hex'), h, f);
});

test('W04 terms and privacy: draft status, versions, urgent-care advice, adults only, ACL not excluded, camera and health information explained', () => {
  const t = src('terms.html'), p = src('privacy.html');
  assert.match(t, /terms-v1-draft/); assert.match(p, /privacy-v1-draft/); assert.match(t + p, /Draft for legal review/);
  assert.match(t, /same-day medical care/); assert.match(t, /18 or over/); assert.match(t, /Australian Consumer Law/); assert.match(t, /fit to drive/);
  assert.match(p, /never stored|No image or video is stored/); assert.match(p, /health information/); assert.match(p, /Australian Privacy Principles/);
  const idx = fs.readFileSync(path.join(__dirname, '..', 'src/mobile/index.html'), 'utf8');
  assert.match(idx, /id="m-ack"/); assert.equal((idx.match(/class="ackbox"/g) || []).length, 3); assert.match(idx, /seek same-day care/);
  const mj = fs.readFileSync(path.join(__dirname, '..', 'src/mobile/mobile.js'), 'utf8');
  assert.match(mj, /ACK_VERSION = 'ack-v1-draft'/); assert.match(mj, /acknowledgement: ackRecord\(\)/);
});

test('W05 answer-button icons lean the same way as the stimulus they name (desktop and phone)', () => {
  // drawGrating: orient 'left' uses theta = -15deg; bars run along (sin|theta|, cos theta) in screen coordinates, so moving down the
  // screen they move right: the top of a "left" bar is further left than its bottom (a backslash). 'right' is the mirror (a slash).
  const theta = -15 * Math.PI / 180, dir = [-Math.sin(theta), Math.cos(theta)];
  const stimulusLeftTopIsLeft = dir[0] > 0;   // x increases as y increases
  assert.equal(stimulusLeftTopIsLeft, true);
  for (const f of ['src/mobile/index.html', 'src/index.html']) {
    const html = fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
    for (const [ans, wantTopLeft] of [['left', true], ['right', false]]) {
      const btn = html.match(new RegExp('<button data-ans="' + ans + '"><svg[^>]*>(.*?)</svg>'))[1];
      for (const m of btn.matchAll(/<line x1="([\d.]+)" y1="([\d.]+)" x2="([\d.]+)" y2="([\d.]+)"\/>/g)) {
        const [x1, y1, x2, y2] = m.slice(1).map(Number); const top = y1 < y2 ? x1 : x2, bottom = y1 < y2 ? x2 : x1;
        assert.equal(top < bottom, wantTopLeft, f + ': ' + ans + ' icon leans the wrong way');
      }
    }
  }
});

test('W06 design tokens: one light theme whatever the device setting; every text colour pairing meets WCAG 2.2 AA (4.5:1)', () => {
  const css = fs.readFileSync(path.join(__dirname, '..', 'src/site/tokens.css'), 'utf8');
  const block = sel => { const m = css.split(sel)[1]; return Object.fromEntries([...m.split('}')[0].matchAll(/--([\w-]+):(#[0-9a-f]{6})/gi)].map(x => [x[1], x[2]])); };
  const light = block(':root{'), dark = block(':root:not([data-theme="light"]),:root[data-theme="dark"]{');
  assert.deepEqual(dark, light, 'dark-mode devices get the same light palette'); assert.ok(!/prefers-color-scheme:\s*dark/.test(css));
  const lum = h => { const c = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(v => v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  const pairs = [['fg', 'bg'], ['body-ink', 'bg'], ['muted', 'bg'], ['muted', 'surface'], ['accent', 'bg'], ['accent', 'surface'], ['accent-fg', 'accent'], ['bg', 'fg'], ['good', 'surface'], ['bad', 'surface'], ['warn', 'bg'], ['tier-none', 'surface'], ['tier-repeat', 'surface'], ['tier-eyecheck', 'surface'], ['fg', 'warn-soft'], ['fg', 'accent-soft'], ['muted', 'surface-2']];
  for (const [name, t] of [['light', light], ['dark', dark]]) for (const [f, b] of pairs) { const r = ratio(t[f], t[b]); assert.ok(r >= 4.5, `${name}: --${f} on --${b} is ${r.toFixed(2)}:1`); }
});

test('W07 renamed to Visual Contrast Sensitivity: the old product name appears nowhere people can read it (pages, app, manifest, report wording)', () => {
  const root = path.join(__dirname, '..');
  const visible = f => fs.readFileSync(path.join(root, f), 'utf8').replace(/<!--[\s\S]*?-->/g, '').replace(/<style[\s\S]*?<\/style>/g, '').replace(/<script[\s\S]*?<\/script>/g, '');
  for (const f of ['src/mobile/index.html', 'src/mobile/manifest.webmanifest', 'src/site/home.html', 'src/site/guide.html', 'src/site/faq.html', 'src/site/evidence.html', 'src/site/terms.html', 'src/site/privacy.html'])
    assert.ok(!/MouldVision/i.test(visible(f)), f + ' still shows the old name');
  const app = fs.readFileSync(path.join(root, 'src/app.js'), 'utf8');
  const strings = [...app.matchAll(/(['`])((?:\\.|(?!\1).)*?)\1/g)].map(m => m[2]).filter(s => /MouldVision/.test(s));
  assert.deepEqual(strings, [], 'report or file-name strings still use the old name');
  assert.match(fs.readFileSync(path.join(root, 'src/site/home.html'), 'utf8'), /not a mould test/);
});

test('W08 sharing and search: every page has a canonical link and link-preview tags pointing at the share image; robots.txt and sitemap.xml list the public pages', () => {
  const root = path.join(__dirname, '..');
  for (const f of ['src/site/home.html', 'src/site/guide.html', 'src/site/faq.html', 'src/site/evidence.html', 'src/site/terms.html', 'src/site/privacy.html', 'src/mobile/index.html']) {
    const h = fs.readFileSync(path.join(root, f), 'utf8');
    for (const re of [/<link rel="canonical" href="https:\/\/visualcontrastsensitivity\.com\//, /property="og:title"/, /property="og:description" content="[^"]{20,}"/, /property="og:image" content="https:\/\/visualcontrastsensitivity\.com\/img\/share-card\.png"/, /name="twitter:card" content="summary_large_image"/, /name="description" content="[^"]{20,}"/])
      assert.match(h, re, f);
    assert.ok(!/MouldVision/i.test((h.match(/<meta[^>]*>/g) || []).join(' ')), f + ' meta tags use the old name');
  }
  assert.ok(fs.existsSync(path.join(root, 'src/site/img/share-card.png')));
  const sm = fs.readFileSync(path.join(root, 'src/site/sitemap.xml'), 'utf8');
  for (const u of ['', 'test/', 'guide.html', 'evidence.html', 'faq.html']) assert.ok(sm.includes(`<loc>https://visualcontrastsensitivity.com/${u}</loc>`), u);
  assert.match(fs.readFileSync(path.join(root, 'src/site/robots.txt'), 'utf8'), /Sitemap: https:\/\/visualcontrastsensitivity\.com\/sitemap\.xml/);
});
