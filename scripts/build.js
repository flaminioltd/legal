// Builds the public legal pages (GitHub Pages) from the source documents in the triphandy repo.
// Usage: node scripts/build.js <path-to-triphandy-checkout>
// The Markdown in triphandy/docs is the single source of truth; never edit the generated HTML by hand.
const fs = require('fs');
const path = require('path');

const SRC = path.resolve(process.argv[2] || '../triphandy');
const OUT = path.resolve(__dirname, '..');

// Published path -> source document. Links between documents use these paths.
const PAGES = [
  { out: 'tripkal/privacy', file: 'docs/he/tripkal-privacy-policy.md', lang: 'he', app: 'טריפקל' },
  { out: 'tripkal/terms', file: 'docs/he/tripkal-terms-of-use.md', lang: 'he', app: 'טריפקל' },
  { out: 'triphandy/privacy', file: 'docs/privacy-policy.md', lang: 'en', app: 'triphandy' },
];
const LINKS = { './tripkal-privacy-policy.md': '../privacy/', './tripkal-terms-of-use.md': '../terms/' };

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function inline(text) {
  let out = '';
  let last = 0;
  const re = /\*\*(.+?)\*\*|`([^`]+)`|\[([^\]]+)\]\(([^)\s]+)\)|(https:\/\/[^\s)]+)/g;
  for (const m of text.matchAll(re)) {
    out += esc(text.slice(last, m.index));
    if (m[1] !== undefined) out += `<strong>${inline(m[1])}</strong>`;
    else if (m[2] !== undefined) out += `<bdi><code>${esc(m[2])}</code></bdi>`;
    else if (m[3] !== undefined) {
      const href = LINKS[m[4]] ?? (/^https:\/\//.test(m[4]) ? m[4] : null);
      out += href ? `<a href="${esc(href)}">${esc(m[3])}</a>` : esc(m[3]);
    } else {
      const url = m[5].replace(/[.,;:]+$/, '');
      out += `<a href="${esc(url)}">${esc(url)}</a>${esc(m[5].slice(url.length))}`;
    }
    last = m.index + m[0].length;
  }
  return out + esc(text.slice(last));
}

function toHtml(md) {
  const html = [];
  let para = [];
  let list = false;
  let title = '';
  const flushPara = () => { if (para.length) html.push(`<p>${para.map(inline).join('<br>\n')}</p>`); para = []; };
  const closeList = () => { if (list) html.push('</ul>'); list = false; };
  for (const raw of md.split('\n')) {
    const line = raw.trim();
    const h = line.match(/^(#{1,6})\s+(.*)$/);
    if (!line) { flushPara(); closeList(); }
    else if (h) {
      flushPara(); closeList();
      const level = Math.min(h[1].length, 3);
      if (level === 1 && !title) title = h[2];
      html.push(`<h${level}>${inline(h[2])}</h${level}>`);
    } else if (/^[-*]\s+/.test(line)) {
      flushPara();
      if (!list) { html.push('<ul>'); list = true; }
      html.push(`<li>${inline(line.replace(/^[-*]\s+/, ''))}</li>`);
    } else if (line.startsWith('>')) { flushPara(); closeList(); html.push(`<blockquote>${inline(line.replace(/^>\s?/, ''))}</blockquote>`); }
    else { closeList(); para.push(line); }
  }
  flushPara(); closeList();
  return { title, body: html.join('\n') };
}

const page = ({ lang, title, body }) => `<!doctype html>
<html lang="${lang}" dir="${lang === 'he' ? 'rtl' : 'ltr'}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<link rel="stylesheet" href="../../style.css">
</head>
<body>
<main>
${body}
</main>
</body>
</html>
`;

for (const p of PAGES) {
  const md = fs.readFileSync(path.join(SRC, p.file), 'utf8')
    .replace(/^﻿/, '').replace(/^\s*<div[^>]*>\s*/i, '').replace(/\s*<\/div>\s*$/i, '').replace(/\r\n/g, '\n');
  const { title, body } = toHtml(md);
  const dir = path.join(OUT, p.out);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), page({ lang: p.lang, title, body }));
  console.log(`Wrote ${p.out}/index.html (${title})`);
}
