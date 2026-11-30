// Static site generator for mccate.com. No dependencies.
// Reads content/<lang>/*.json (edited via the Decap CMS at /admin) and writes dist/.
const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const PREVIEW = process.argv.includes('--preview');
const OUT = path.join(ROOT, PREVIEW ? 'dist-preview' : 'dist');
const BASE = 'https://www.mccate.com';
const DEFAULT = 'en';
const PAGES = ['home', 'services', 'cases', 'about', 'contact'];

const LANGS = fs.readdirSync(path.join(ROOT, 'content'))
  .filter(d => fs.statSync(path.join(ROOT, 'content', d)).isDirectory())
  .sort((a, b) => (a === DEFAULT ? -1 : b === DEFAULT ? 1 : a.localeCompare(b)));

const read = (lang, name) =>
  JSON.parse(fs.readFileSync(path.join(ROOT, 'content', lang, name + '.json'), 'utf8'));

const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const paras = s => String(s || '').split(/\n\s*\n/).filter(Boolean)
  .map(p => `<p>${esc(p.trim()).replace(/\n/g, '<br>')}</p>`).join('\n');

const data = {};
for (const l of LANGS) {
  data[l] = { site: read(l, 'site') };
  for (const p of PAGES) data[l][p] = read(l, p);
}

// URL of a page in a language: en at root, others under /<lang>/, optional translated slugs.
function urlFor(lang, key) {
  const slug = key === 'home' ? '' : ((data[lang].site.slugs || {})[key] || key);
  const prefix = lang === DEFAULT ? '' : '/' + lang;
  return (prefix + '/' + (slug ? slug + '/' : '')).replace(/\/{2,}/g, '/');
}

const caseSlug = (lang, id) => { const x = ((data[lang].cases || {}).cases || []).find(c => c.id === id); return (x && x.slug) || id; };
const caseUrl = (lang, id) => urlFor(lang, 'cases') + caseSlug(lang, id) + '/';

const ART = {
  rings: {
    tile: `<svg viewBox="0 0 400 500" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g fill="none" stroke="#fff" stroke-width="3"><circle cx="200" cy="200" r="140" stroke-dasharray="720 160"/><circle cx="200" cy="200" r="88" stroke-dasharray="400 153" stroke-opacity=".65"/><circle cx="200" cy="200" r="38" stroke-opacity=".4"/></g><circle cx="200" cy="200" r="12" fill="#fff"/><path d="M338 232 l-14 -22 l30 4z" fill="#fff"/></svg>`,
    wide: `<svg viewBox="0 0 500 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g fill="none" stroke="#fff" stroke-width="3"><circle cx="250" cy="200" r="140" stroke-dasharray="720 160"/><circle cx="250" cy="200" r="88" stroke-dasharray="400 153" stroke-opacity=".65"/><circle cx="250" cy="200" r="38" stroke-opacity=".4"/></g><circle cx="250" cy="200" r="12" fill="#fff"/><path d="M388 232 l-14 -22 l30 4z" fill="#fff"/></svg>`
  },
  plan: {
    tile: `<svg viewBox="0 0 400 500" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g fill="none" stroke="#fff" stroke-width="3"><rect x="50" y="30" width="130" height="100"/><rect x="190" y="30" width="160" height="55"/><rect x="50" y="140" width="90" height="130"/><rect x="150" y="95" width="200" height="175"/></g><rect x="190" y="130" width="110" height="85" fill="#e0241b"/><path d="M80 300 C 160 300, 200 260, 330 260" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="6 7"/></svg>`,
    wide: `<svg viewBox="0 0 500 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g fill="none" stroke="#fff" stroke-width="3"><rect x="100" y="60" width="130" height="110"/><rect x="240" y="60" width="160" height="60"/><rect x="100" y="180" width="90" height="140"/><rect x="200" y="130" width="200" height="190"/></g><rect x="240" y="170" width="110" height="90" fill="#e0241b"/><path d="M130 350 C 210 350, 250 300, 380 300" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="6 7"/></svg>`
  },
  flow: {
    tile: `<svg viewBox="0 0 400 500" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g fill="none" stroke="#fff" stroke-width="3"><path d="M70 120 H200 V230 H330 V340"/><circle cx="70" cy="120" r="16" fill="#fff"/><circle cx="200" cy="120" r="16"/><circle cx="200" cy="230" r="16"/><circle cx="330" cy="230" r="16"/></g><circle cx="330" cy="340" r="22" fill="#000"/><circle cx="330" cy="340" r="9" fill="#fff"/></svg>`,
    wide: `<svg viewBox="0 0 500 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g fill="none" stroke="#fff" stroke-width="3"><path d="M100 110 H240 V200 H380 V290"/><circle cx="100" cy="110" r="16" fill="#fff"/><circle cx="240" cy="110" r="16"/><circle cx="240" cy="200" r="16"/><circle cx="380" cy="200" r="16"/></g><circle cx="380" cy="290" r="22" fill="#000"/><circle cx="380" cy="290" r="9" fill="#fff"/></svg>`
  },
  bars: {
    tile: `<svg viewBox="0 0 400 500" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect x="60" y="250" width="72" height="110" rx="36" fill="#6b6b6b"/><rect x="152" y="195" width="92" height="165" rx="46" fill="#fff"/><rect x="264" y="130" width="80" height="230" rx="40" fill="#e0241b"/><rect x="40" y="360" width="320" height="3" fill="#fff" opacity=".6"/></svg>`,
    wide: `<svg viewBox="0 0 500 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect x="110" y="190" width="72" height="110" rx="36" fill="#6b6b6b"/><rect x="202" y="135" width="92" height="165" rx="46" fill="#fff"/><rect x="314" y="70" width="80" height="230" rx="40" fill="#e0241b"/><rect x="90" y="300" width="320" height="3" fill="#fff" opacity=".6"/></svg>`
  }
};
const artBg = a => ((a === 'rings' || a === 'flow') ? '#e0241b' : '#000');

const PLAN = `<svg class="bg-plan" viewBox="0 0 420 460" aria-hidden="true"><rect class="parcel" x="10" y="10" width="120" height="100"/><rect class="parcel" x="140" y="10" width="130" height="70"/><rect class="parcel" x="280" y="10" width="130" height="150"/><rect class="parcel" x="10" y="120" width="90" height="130"/><rect class="parcel" x="110" y="90" width="160" height="160"/><rect class="target" x="280" y="170" width="130" height="110"/><rect class="parcel" x="10" y="260" width="150" height="110"/><rect class="parcel" x="170" y="260" width="100" height="190"/><rect class="parcel" x="280" y="290" width="130" height="160"/><path class="road" d="M60 330 C 60 230, 190 300, 190 200 S 250 150, 345 225"/></svg>`;

function layout(lang, key, bodyHtml, meta) {
  const d = data[lang];
  const site = d.site;
  const seo = (meta && meta.seo) || d[key].seo || {};
  const urlOf = (meta && meta.urlOf) || (l => urlFor(l, key));
  const self = BASE + urlOf(lang);
  const alts = LANGS.map(l => `  <link rel="alternate" hreflang="${l}" href="${BASE + urlOf(l)}">`).join('\n') +
    `\n  <link rel="alternate" hreflang="x-default" href="${BASE + urlOf(DEFAULT)}">`;
  const nav = PAGES.map(k =>
    `<a href="${urlFor(lang, k)}"${k === key ? ' aria-current="page"' : ''}>${esc(site.nav[k])}</a>`).join('\n        ');
  const switcher = LANGS.length > 1
    ? `<span class="lang">${LANGS.map(l => l === lang
        ? `<span aria-current="true">${l.toUpperCase()}</span>`
        : `<a href="${urlOf(l)}" hreflang="${l}" lang="${l}">${l.toUpperCase()}</a>`).join(' ')}</span>` : '';
  const jsonld = key === 'home' ? `
  <script type="application/ld+json">${JSON.stringify({
    '@context': 'https://schema.org', '@type': 'ProfessionalService', '@id': BASE + '/#org', name: site.brand + ' & Company',
    url: BASE + '/', logo: BASE + '/images/og.jpg', image: BASE + '/images/og.jpg', description: seo.description,
    founder: { '@type': 'Person', name: site.founder, jobTitle: (data[lang].about || {}).role || 'Founder', sameAs: [site.linkedin] },
    areaServed: [{ '@type': 'Country', name: 'Netherlands' }, { '@type': 'Country', name: 'Sweden' }],
    address: { '@type': 'PostalAddress', addressCountry: 'NL' }, telephone: site.phoneRaw, email: site.email,
    vatID: site.vat, identifier: site.kvk ? { '@type': 'PropertyValue', name: 'KvK', value: site.kvk } : undefined,
    sameAs: [site.linkedin], availableLanguage: LANGS, knowsAbout: ['strategy', 'creative problem solving', 'spatial development', 'innovation', 'design']
  })}</script>` : '';
  const firstBand = (bodyHtml.match(/<div class="band">[\s\S]*?<div class="wrap">/) || [''])[0];
  const autoLang = (key === 'home' && lang === DEFAULT) ? `  <script>
  (function () {
    try {
      if (location.pathname !== '/' || /(?:^|; )mc_lang=/.test(document.cookie)) return;
      var l = ((navigator.languages && navigator.languages[0]) || navigator.language || '').slice(0, 2).toLowerCase();
      if (l === 'nl' || l === 'sv') { document.cookie = 'mc_lang=' + l + ';path=/;max-age=31536000;samesite=lax'; location.replace('/' + l + '/'); }
    } catch (e) {}
  })();
  </script>
` : '';
  const light = firstBand !== '' && !/<img /.test(firstBand);
  return `<!doctype html>
<html lang="${lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(seo.title)}</title>
  <meta name="description" content="${esc(seo.description)}">
  <link rel="canonical" href="${self}">
${alts}
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="${esc(site.brand)} &amp; Company">
  <meta property="og:locale" content="${({ en: 'en_GB', nl: 'nl_NL', sv: 'sv_SE' })[lang] || lang}">
  <meta property="og:title" content="${esc(seo.title)}">
  <meta property="og:description" content="${esc(seo.description)}">
  <meta property="og:url" content="${self}">
  <meta property="og:image" content="${BASE}/images/og.jpg">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:image" content="${BASE}/images/og.jpg">
  <meta name="theme-color" content="#e0241b">
  <link rel="icon" href="/favicon.ico" sizes="48x48">
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <link rel="apple-touch-icon" href="/apple-touch-icon.png">
  <link rel="stylesheet" href="/style.css">${jsonld}
${autoLang}${site.analytics ? '  ' + site.analytics + '\n' : ''}</head>
<body${light ? ' class="light"' : ''}>
  <a class="skip" href="#main">${esc(site.skip)}</a>
  <header class="hdr">
    <div class="wrap">
      <a class="brand" href="${urlFor(lang, 'home')}">${esc(site.brand)} <span>&amp; Company</span></a>
      <nav class="nav" aria-label="Main">
        ${nav}
        ${switcher}
      </nav>
    </div>
  </header>

  <main id="main">
${bodyHtml}
  </main>

  <footer class="site-footer">
    <div class="wrap">
      <p class="tagline">${site.tagline.map(esc).join('<br>')}</p>
      <nav class="foot-nav" aria-label="Footer">
        ${PAGES.map(k => `<a href="${urlFor(lang, k)}">${esc(site.nav[k])}</a>`).join('\n        ')}
        <a href="${esc(site.linkedin)}" rel="noopener">LinkedIn</a>
      </nav>
      <p>${esc(site.brand)} &amp; Company<br>${esc(site.location)}<br><a href="mailto:${esc(site.email)}">${esc(site.email)}</a><br><a href="tel:${esc(site.phoneRaw)}">${esc(site.phone)}</a></p>
      <p class="fine">&copy; ${new Date().getFullYear()} ${esc(site.brand)} &amp; Company${site.kvk ? ` &middot; ${esc(site.kvkLabel)} ${esc(site.kvk)} &middot; ${esc(site.vatLabel)} ${esc(site.vat)}` : ''}</p>
    </div>
  </footer>
  <script>
  (function () {
    document.querySelectorAll('.lang a').forEach(function (a) {
      a.addEventListener('click', function () {
        try { document.cookie = 'mc_lang=' + a.getAttribute('hreflang') + ';path=/;max-age=31536000;samesite=lax'; } catch (e) {}
      });
    });
    var form = document.querySelector('form.form');
    if (!form || !window.fetch) return;
    var status = form.querySelector('.form-status'), btn = form.querySelector('button');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var label = btn.textContent; btn.disabled = true; btn.textContent = form.dataset.sending; status.textContent = '';
      fetch(form.action, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(new FormData(form)).toString() })
        .then(function (r) { if (!r.ok) throw new Error(r.status); form.reset(); status.textContent = form.dataset.success; status.className = 'form-status ok'; })
        .catch(function () { status.textContent = form.dataset.error; status.className = 'form-status err'; })
        .then(function () { btn.disabled = false; btn.textContent = label; });
    });
  })();
  </script>
</body>
</html>
`;
}

const band = (title, sub, image, extra = '') => `    <div class="band">
${image ? `      <img src="${esc(image)}" alt="">\n` : ''}${extra}      <div class="wrap">
        <h1><span class="line"><span style="--i:0">${esc(title)}</span></span></h1>
        ${sub ? `<p class="sub">${esc(sub)}</p>` : ''}
      </div>
    </div>`;

const emailLine = (site, intro, tight) => `    <section${tight ? ' style="padding-top:0"' : ''}>
      <div class="wrap">
        ${intro ? `<p class="cta-sub">${esc(intro)}</p>` : ''}
        <a class="cta-line" href="mailto:${esc(site.email)}">${esc(site.email)}</a>
      </div>
    </section>`;

function caseVisual(c, variant) {
  if (c.image) return `<img src="${esc(c.image)}" alt="${esc(c.imageAlt || c.title)}" loading="lazy">`;
  return (ART[c.art] || {})[variant] || '';
}

const workTile = (lang, c, i) => `          <a class="work w${i % 4}" href="${caseUrl(lang, c.id)}">
            <span class="work-img" style="background:${artBg(c.art)}">${caseVisual(c, 'tile')}</span>
            <span class="work-cap">
              <span class="no">${c.category ? esc(c.category) : 'No. ' + String(i + 1).padStart(2, '0')}</span>
              <h3>${esc(c.title)}</h3>
              <p>${esc(c.summary)}</p>
            </span>
          </a>`;


function caseDetail(lang, x, i, arr) {
  const c = data[lang].cases, L = c.labels || {}, site = data[lang].site;
  const has = k => (x[k] || '').trim();
  const rows = ['client', 'challenge', 'approach', 'result'].filter(has)
    .map(k => `              <dt>${esc(L[k] || k)}</dt><dd>${esc(x[k])}</dd>`).join('\n');
  const next = arr[(i + 1) % arr.length];
  const logos = (x.logos || []).filter(g => g && g.image);
  const gallery = (x.gallery || []).filter(g => g && g.image);
  return `${band(x.title, x.summary, null)}

    <section class="case-detail" style="padding-top:0">
      <div class="wrap">
        <article class="case-big" id="${esc(x.id)}">
          <div class="art" style="background:${artBg(x.art)}">${caseVisual(x, 'wide')}</div>
          <div>
${rows ? `            <dl>\n${rows}\n            </dl>` : ''}
${logos.length ? `            <div class="logos">${logos.map(g => `<img src="${esc(g.image)}" alt="${esc(g.alt || '')}" loading="lazy">`).join('')}</div>\n` : ''}          </div>
${gallery.length ? `          <div class="gallery${gallery.some(g => g.fit === 'contain') ? ' contain' : ''}">\n${gallery.map(g => `            <img src="${esc(g.image)}" alt="${esc(g.alt || x.title)}" loading="lazy">`).join('\n')}\n          </div>\n` : ''}        </article>
        <nav class="case-nav" aria-label="Cases">
          <a href="${urlFor(lang, 'cases')}">&larr; ${esc(data[lang].home.allCases)}</a>
          ${arr.length > 1 ? `<a class="next" href="${caseUrl(lang, next.id)}"><span>${esc(L.next || 'Next')}</span> ${esc(next.title)} &rarr;</a>` : ''}
        </nav>
      </div>
    </section>

${emailLine(site, data[lang].home.cta)}`;
}

const caseMeta = (lang, x) => {
  const own = x.seo || {};
  let desc = own.description || (x.summary + ' ' + (x.result || '')).replace(/\s+/g, ' ').trim();
  if (desc.length > 155) { desc = desc.slice(0, 155); desc = desc.slice(0, desc.lastIndexOf(' ')).replace(/[,;:.\-]$/, '') + '\u2026'; }
  return { title: own.title || `${x.title} | McCate & Company`, description: desc };
};

const builders = {
  home(lang) {
    const { site, home: h, cases } = data[lang];
    const lines = (h.hero.lines || []).map((l, i) => `          <span class="line"><span style="--i:${i}">${esc(l)}</span></span>`).join('\n');
    const rows = (h.services || []).map(s => `          <a class="index-row" href="${urlFor(lang, 'services')}#${esc(s.anchor)}">
            <h3>${esc(s.title)}</h3>
            <p>${esc(s.text)}</p>
          </a>`).join('\n');
    const tiles = (cases.cases || []).slice(0, 4).map((c, i) => workTile(lang, c, i)).join('\n');
    return `    <div class="cover">
${h.hero.image ? `      <img src="${esc(h.hero.image)}" alt="" fetchpriority="high">\n` : ''}      <div class="wrap">
        <h1>
${lines}
        </h1>
${(h.hero.keywords || []).length ? `        <p class="hero-keys">${h.hero.keywords.map(k => `<span>${esc(k)}</span>`).join(' ')}</p>\n` : ''}        <div class="cover-foot">
          <p>${esc(h.hero.intro)}</p>
          <a class="btn" href="${urlFor(lang, 'contact')}">${esc(h.hero.button)}</a>
        </div>
      </div>
    </div>

    <section>
      <div class="wrap">
        <p class="statement">${esc(h.statement)}</p>
${(h.facts || []).length ? `        <dl class="facts">\n${h.facts.map(f => `          <div><dt>${esc(f.label)}</dt><dd>${esc(f.value)}</dd></div>`).join('\n')}\n        </dl>\n` : ''}      </div>
    </section>

${h.feature && h.feature.image ? `    <figure class="bleed">
      <a href="${h.feature.link ? caseUrl(lang, h.feature.link) : urlFor(lang, 'cases')}"><img src="${esc(h.feature.image)}" alt="${esc(h.feature.alt || '')}" loading="lazy"></a>
      <figcaption class="wrap">${esc(h.feature.caption || '')}</figcaption>
    </figure>

` : ''}    <section style="padding-top:0">
      <div class="wrap">
        <p class="kicker">${esc(h.servicesHeading)}</p>
        <div class="index">
${rows}
        </div>
      </div>
    </section>

    <section style="padding-top:0">
      <div class="wrap">
        <p class="kicker">${esc(h.workHeading)}</p>
        <div class="works">
${tiles}
        </div>
        <p class="more"><a href="${urlFor(lang, 'cases')}">${esc(h.allCases)}</a></p>
      </div>
    </section>

    <section class="mission">
      <div class="wrap">
        <p class="statement">${esc(h.mission)}</p>
      </div>
    </section>

    <section class="signoff">
      <div class="wrap">
        ${data[lang].about.portrait ? `<a class="sign" href="${urlFor(lang, 'about')}"><img src="${esc(data[lang].about.portrait)}" alt="${esc(data[lang].about.portraitAlt || '')}" width="72" height="72" loading="lazy"><span><strong>${esc(site.founder)}</strong><br>${esc(data[lang].about.role || '')}</span></a>` : ''}
      </div>
    </section>

${emailLine(site, h.cta)}`;
  },

  services(lang) {
    const { site, services: s } = data[lang];
    const items = (s.items || []).map((it, i, arr) => {
      const bullets = (it.bullets || []).filter(Boolean);
      return `        <div class="svc" id="${esc(it.id)}"${i === arr.length - 1 ? ' style="border-bottom:2px solid var(--ink)"' : ''}>
          <h2>${esc(it.title)}</h2>
          <div>
            <p>${esc(it.text)}</p>
${bullets.length ? `            <ul>\n${bullets.map(b => `              <li>${esc(b)}</li>`).join('\n')}\n            </ul>` : ''}
          </div>
        </div>`;
    }).join('\n');
    return `${band(s.title, s.sub, s.image, '      ' + PLAN + '\n')}

    <section>
      <div class="wrap">
${items}
      </div>
    </section>

${emailLine(site, s.cta, true)}`;
  },

  cases(lang) {
    const { cases: c } = data[lang];
    const tiles = (c.cases || []).map((x, i) => workTile(lang, x, i)).join('\n');
    return `${band(c.title, c.sub, c.image)}

    <section style="padding-top:0">
      <div class="wrap">
        <div class="works works-all">
${tiles}
        </div>
      </div>
    </section>`;
  },

  about(lang) {
    const { about: a } = data[lang];
    return `${band(a.title, a.sub, a.image)}

    <section>
      <div class="wrap profile">
        <div class="portrait">${a.portrait ? `<img src="${esc(a.portrait)}" alt="${esc(a.portraitAlt || a.name)}" loading="lazy">` : ''}</div>
        <div>
          <h2>${esc(a.name)}</h2>
          <p class="role">${esc(a.role)}</p>
${paras(a.body)}
${a.linkedinLabel ? `          <p><a href="${esc(data[lang].site.linkedin)}" rel="noopener">${esc(a.linkedinLabel)}</a></p>` : ''}
        </div>
      </div>
    </section>

    <section class="mission">
      <div class="wrap">
        <p class="statement">${esc(a.mission)}</p>
      </div>
    </section>`;
  },

  contact(lang) {
    const { site, contact: c } = data[lang];
    const f = c.form || {};
    return `${band(c.title, c.sub, c.image)}

    <section>
      <div class="wrap contact-grid">
        <div class="contact-info">
          ${f.or_ ? `<p class="cta-sub">${esc(f.or_)}</p>` : ''}
          <a class="cta-line" href="mailto:${esc(site.email)}">${esc(site.email)}</a>
          <ul class="contact-list">
            <li><span>${esc(c.phoneLabel)}</span><a href="tel:${esc(site.phoneRaw)}">${esc(site.phone)}</a></li>
            <li><span>LinkedIn</span><a href="${esc(site.linkedin)}" rel="noopener">${esc(site.founder)}</a></li>
            <li><span>${esc(c.basedLabel)}</span>${esc(site.location)}</li>
          </ul>
        </div>
${f.send ? `        <form class="form" name="contact" method="POST" action="/thanks/" data-netlify="true" netlify-honeypot="bot-field" data-sending="${esc(f.sending)}" data-success="${esc(f.success)}" data-error="${esc(f.error)} ${esc(site.email)}">
          <h2>${esc(f.heading)}</h2>
          <input type="hidden" name="form-name" value="contact">
          <input type="hidden" name="language" value="${lang}">
          <p class="hp" aria-hidden="true"><label>Do not fill this in <input name="bot-field" tabindex="-1" autocomplete="off"></label></p>
          <label>${esc(f.name)}<input name="name" type="text" required autocomplete="name"></label>
          <label>${esc(f.email)}<input name="email" type="email" required autocomplete="email"></label>
          <label>${esc(f.company)}<input name="company" type="text" autocomplete="organization"></label>
          <label>${esc(f.message)}<textarea name="message" rows="5" required></textarea></label>
          <button type="submit">${esc(f.send)}</button>
          <p class="form-status" role="status" aria-live="polite"></p>
        </form>` : ''}
      </div>
    </section>`;
  }
};

// ---- build ----
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });

const sitemap = [];
const emit = (url, html) => {
  const dir = path.join(OUT, url);
  fs.mkdirSync(dir, { recursive: true });
  if (PREVIEW) {
    const depth = url.split('/').filter(Boolean).length;
    html = html.replace(/(href|src)="\/([^"]*)"/g, (m, a, p) => {
      const [pth, hash] = p.split('#');
      const file = (pth === '' || pth.endsWith('/')) ? pth + 'index.html' : pth;
      return `${a}="${'../'.repeat(depth)}${file}${hash !== undefined ? '#' + hash : ''}"`;
    });
  }
  fs.writeFileSync(path.join(dir, 'index.html'), html);
};
for (const lang of LANGS) {
  for (const key of PAGES) {
    const url = urlFor(lang, key);
    emit(url, layout(lang, key, builders[key](lang)));
    sitemap.push({ loc: BASE + url, urlOf: l => urlFor(l, key) });
  }
  const list = data[lang].cases.cases || [];
  list.forEach((x, i, arr) => {
    const url = caseUrl(lang, x.id);
    emit(url, layout(lang, 'cases', caseDetail(lang, x, i, arr), { seo: caseMeta(lang, x), urlOf: l => caseUrl(l, x.id) }));
    sitemap.push({ loc: BASE + url, urlOf: l => caseUrl(l, x.id) });
  });
}

{
  const body = band('Page not found', 'Deze pagina bestaat niet (meer). This page does not exist. Try the menu, or go back to the home page.', null) +
    `\n    <section style="padding-top:0"><div class="wrap"><a class="cta-line" href="/">mccate.com</a></div></section>`;
  let html = layout(DEFAULT, 'home', body);
  html = html.replace(/<link rel="(canonical|alternate)"[^>]*>\n?/g, '').replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/, '')
    .replace(/<title>[^<]*<\/title>/, '<title>Page not found | McCate &amp; Company</title>').replace('</head>', '  <meta name="robots" content="noindex">\n</head>');
  fs.writeFileSync(path.join(OUT, '404.html'), html);
}
{
  fs.mkdirSync(path.join(OUT, 'thanks'), { recursive: true });
  const body = band('Thank you', 'Bedankt. Tack. We will reply within a couple of working days.', null) +
    `\n    <section style="padding-top:0"><div class="wrap"><a class="cta-line" href="/">mccate.com</a></div></section>`;
  let html = layout(DEFAULT, 'home', body);
  html = html.replace(/<link rel="(canonical|alternate)"[^>]*>\n?/g, '').replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/, '')
    .replace(/<title>[^<]*<\/title>/, '<title>Thank you | McCate &amp; Company</title>').replace('</head>', '  <meta name="robots" content="noindex">\n</head>');
  fs.writeFileSync(path.join(OUT, 'thanks', 'index.html'), html);
}
const copy = (src, dst) => { if (fs.existsSync(src)) fs.cpSync(src, dst, { recursive: true }); };
copy(path.join(ROOT, 'style.css'), path.join(OUT, 'style.css'));
copy(path.join(ROOT, 'images'), path.join(OUT, 'images'));
copy(path.join(ROOT, 'admin'), path.join(OUT, 'admin'));
copy(path.join(ROOT, 'robots.txt'), path.join(OUT, 'robots.txt'));
copy(path.join(ROOT, 'favicon.svg'), path.join(OUT, 'favicon.svg'));
copy(path.join(ROOT, 'favicon.ico'), path.join(OUT, 'favicon.ico'));
copy(path.join(ROOT, 'apple-touch-icon.png'), path.join(OUT, 'apple-touch-icon.png'));
copy(path.join(ROOT, '_redirects'), path.join(OUT, '_redirects'));
fs.writeFileSync(path.join(OUT, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${sitemap.map(u => `  <url>\n    <loc>${u.loc}</loc>\n${LANGS.map(l => `    <xhtml:link rel="alternate" hreflang="${l}" href="${BASE + u.urlOf(l)}"/>`).join('\n')}\n    <xhtml:link rel="alternate" hreflang="x-default" href="${BASE + u.urlOf(DEFAULT)}"/>\n  </url>`).join('\n')}\n</urlset>\n`);

console.log(`Built ${sitemap.length} pages in ${LANGS.join(', ')} -> dist/`);
