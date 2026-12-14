// 生成官网：node website/build.mjs → docs/index.html（中文）、docs/en/index.html（英文）。
// 文案在 zh.mjs / en.mjs（一一对应），样式和脚本在 docs/assets/（两页共用，直接改），截图在 docs/images/。
// 改了文案或模板要重新生成；GitHub Pages 发布的是 docs/。
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import zh from './zh.mjs'
import en from './en.mjs'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const site = 'https://www.lifedever.com/NetTick/'
const repo = 'https://github.com/lifedever/NetTick'
const languages = [[zh, '简体中文'], [en, 'English']]

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

const icons = {
  download: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11m0 0-4.5-4.5M12 15l4.5-4.5M5 19h14"/></svg>',
  github: '<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0 0 16 8c0-4.42-3.58-8-8-8z"/></svg>',
  globe: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3Z"/></svg>',
  chevron: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>',
  heart: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 21s-7.5-4.6-9.6-9.3C.9 8.3 3 4.5 6.6 4.5c2.1 0 3.6 1.1 5.4 3.1 1.8-2 3.3-3.1 5.4-3.1 3.6 0 5.7 3.8 4.2 7.2C19.5 16.4 12 21 12 21Z"/></svg>',
  bell: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>',
  layers: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 13 9 5 9-5"/></svg>',
  clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  power: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v8"/><path d="M6.4 6.4a8 8 0 1 0 11.2 0"/></svg>',
  refresh: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 12a8 8 0 0 1-14.3 4.9M4 12a8 8 0 0 1 14.3-4.9"/><path d="M18.5 3v4.2h-4.2M5.5 21v-4.2h4.2"/></svg>',
  trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M5 7l1 13h12l1-13M9 7V4h6v3"/></svg>',
}

// 截图：1x / 2x 两档 WebP（docs/images/<名字>-<宽>.webp），width / height 写 2x 的尺寸
const images = {
  hero: { widths: [1000, 2000], h: 1390, sizes: '(min-width: 1120px) 1040px, 94vw' },
  popover: { widths: [370, 740], h: 1092, sizes: '(min-width: 440px) 370px, 84vw' },
  rank30: { widths: [1194, 2388], h: 1540, sizes: '(min-width: 1120px) 600px, (min-width: 900px) 55vw, 90vw' },
  curve: { widths: [1194, 2388], h: 1540, sizes: '(min-width: 1120px) 600px, (min-width: 900px) 55vw, 90vw' },
  month: { widths: [1194, 2388], h: 1540, sizes: '(min-width: 1120px) 600px, (min-width: 900px) 55vw, 90vw' },
}
function img(base, name, alt, { lcp = false } = {}) {
  const { widths, h, sizes } = images[name]
  const [w1, w2] = widths
  const loading = lcp ? 'fetchpriority="high"' : 'loading="lazy" decoding="async"'
  return `<img src="${base}images/${name}-${w1}.webp"
             srcset="${base}images/${name}-${w1}.webp ${w1}w, ${base}images/${name}-${w2}.webp ${w2}w"
             sizes="${sizes}" width="${w2}" height="${h}" ${loading}
             alt="${esc(alt)}">`
}

// 语言下拉：按钮写当前语言，点开两项、当前那项打勾（PocketDesk 官网同款）。不支持 popover 的浏览器由 site.js 自己开关
function langSwitch(t, base) {
  const items = languages.map(([l, name]) => {
    const current = l === t
    return `<li><a href="${base + l.path || './'}" hreflang="${l.lang}" lang="${l.lang}" data-lang-switch="${l.lang}"${current ? ' aria-current="page"' : ''}><span>${name}</span>${current ? icons.check : ''}</a></li>`
  }).join('')
  return `<div class="lang-switch">
      <button type="button" class="nav-lang" popovertarget="lang-menu" aria-controls="lang-menu" aria-expanded="false" aria-label="${esc(t.nav.langLabel)}">${icons.globe}<span class="nav-lang-text">${t.nav.langCurrent}</span><span class="nav-lang-chev">${icons.chevron}</span></button>
      <ul id="lang-menu" class="lang-menu" popover="auto">${items}</ul>
    </div>`
}

function downloadButton(t) {
  return `<a class="btn btn-primary" data-download href="${repo}/releases/latest">${icons.download}${t.hero.download}</a>`
}

function meta(t) {
  return `<p class="meta"><span data-version="${esc(t.hero.versionFormat)}"></span>${t.hero.meta}</p>
      <p class="wechat-tip" hidden>${t.hero.wechat}</p>`
}

function feature(f, i, base) {
  const flip = i % 2 === 1
  const bullets = f.bullets ? `\n        <ul>${f.bullets.map((b) => `\n          <li>${b}</li>`).join('')}\n        </ul>` : ''
  const board = f.image === 'popover' ? 'board popover-board' : 'board'
  return `
  <section${f.id ? ` id="${f.id}"` : ''}${flip ? ' class="alt"' : ''}>
    <div class="wrap feature${flip ? ' flip' : ''}">
      <div class="feature-text">
        <p class="eyebrow">${f.eyebrow}</p>
        <h2>${f.h2}</h2>
        <p>${f.p}</p>${bullets}
      </div>
      <div class="${board}">
        ${img(base, f.image, f.alt)}
      </div>
    </div>
  </section>`
}

function page(t) {
  const base = t.path ? '../' : ''
  const url = site + t.path
  const alternates = languages.map(([l]) => `<link rel="alternate" hreflang="${l.lang}" href="${site}${l.path}">`).join('\n')
  // 中文页：第一次来、系统语言不是中文时跳到英文页（只跳一次；手动选过语言就按选的来）
  const redirect = t === zh ? `
<script>
  try {
    var chosen = localStorage.getItem('nettick-lang');
    var zh = (navigator.languages || [navigator.language]).some(function (l) { return /^zh\\b/i.test(l); });
    if (!chosen && !zh && !/bot|crawl|spider/i.test(navigator.userAgent)) location.replace('${en.path}' + location.hash);
  } catch (e) {}
</script>` : ''
  return `<!doctype html>
<html lang="${t.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(t.title)}</title>
<meta name="description" content="${esc(t.description)}">
<meta name="color-scheme" content="light">
<meta name="theme-color" content="#ffffff">
<link rel="icon" href="${base}images/icon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="${base}images/apple-touch-icon.png">
<link rel="canonical" href="${url}">
${alternates}
<link rel="alternate" hreflang="x-default" href="${site}">
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(t.title)}">
<meta property="og:description" content="${esc(t.description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${site}images/og.jpg">
<link rel="stylesheet" href="${base}assets/site.css">
<script>
  // 不支持 popover 的浏览器（旧版微信内置浏览器等）：语言下拉由 site.js 自己开关
  if (!Object.prototype.hasOwnProperty.call(HTMLElement.prototype, 'popover')) document.documentElement.classList.add('no-popover');
</script>${redirect}
<script src="${base}assets/site.js" defer></script>
</head>
<body>

<header class="site-header">
  <div class="wrap header-inner">
    <a class="brand" href="${base + t.path || './'}">
      <img src="${base}images/icon.svg" alt="" width="28" height="28">
      NetTick
    </a>
    <nav class="site-nav" aria-label="${esc(t.nav.label)}">
      <ul class="nav-links">
        <li><a href="#features">${t.nav.features}</a></li>
        <li><a href="#faq">${t.nav.faq}</a></li>
        <li><a href="${repo}">GitHub</a></li>
        <li class="nav-sponsor"><a href="https://www.lifedever.com">${t.nav.sponsor}</a></li>
      </ul>
      ${langSwitch(t, base)}
    </nav>
    <a class="btn btn-primary header-download" href="#download">${t.nav.download}</a>
  </div>
</header>

<main>
  <div class="hero">
    <div class="wrap">
      <img class="hero-icon" src="${base}images/icon.svg" alt="" width="88" height="88">
      <span class="pill">${t.hero.pill}</span>
      <h1>${t.hero.h1}</h1>
      <p class="lead">${t.hero.lead}</p>
      <div class="actions">
        ${downloadButton(t)}
        <a class="btn btn-secondary" href="${repo}">${icons.github}${t.hero.source}</a>
      </div>
      ${meta(t)}
      <div class="hero-shot">
        ${img(base, 'hero', t.hero.alt, { lcp: true })}
      </div>
      <ul class="points">${t.points.map(([a, b]) => `\n        <li><strong>${a}</strong><span>${b}</span></li>`).join('')}
      </ul>
    </div>
  </div>
${t.features.map((f, i) => feature(f, i, base)).join('\n')}

  <section>
    <div class="wrap">
      <div class="section-head">
        <p class="eyebrow">${t.more.eyebrow}</p>
        <h2>${t.more.h2}</h2>
      </div>
      <div class="cards">${t.more.cards.map(([icon, title, text]) => `
        <div class="card">
          <div class="card-icon">${icons[icon]}</div>
          <h3>${title}</h3>
          <p>${text}</p>
        </div>`).join('')}
      </div>
    </div>
  </section>

  <section id="faq" class="alt">
    <div class="wrap faq">
      <h2>${t.faq.h2}</h2>${t.faq.items.map(([q, a]) => `
      <details>
        <summary>${q}</summary>
        <div class="answer">${a}</div>
      </details>`).join('')}
    </div>
  </section>

  <section id="download" class="download">
    <div class="wrap">
      <h2>${t.download.h2}</h2>
      <p class="lead">${t.download.lead}</p>
      <div class="actions">
        ${downloadButton(t)}
      </div>
      ${meta(t)}
      <p class="install-hint">${t.download.hint} <a href="${repo}/releases">${t.download.allVersions}</a></p>
      <div class="sponsor">
        <p>${t.download.sponsorText}</p>
        <a href="https://www.lifedever.com">${icons.heart}${t.download.sponsor}</a>
      </div>
    </div>
  </section>
</main>

<footer class="site-footer">
  <div class="wrap footer-inner">
    <span>${t.footer.license}</span>
    <nav aria-label="${esc(t.nav.footerLabel)}">
      <a href="${repo}">${t.footer.github}</a>
      <a href="${repo}/releases">${t.footer.releases}</a>
      <a href="https://www.lifedever.com">${t.footer.sponsor}</a>
    </nav>
  </div>
</footer>
</body>
</html>
`
}

for (const [t] of languages) {
  const file = join(root, 'docs', t.path, 'index.html')
  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, page(t))
  console.log('  docs/' + t.path + 'index.html')
}
