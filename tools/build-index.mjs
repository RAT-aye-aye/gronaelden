/* Regenerates share/media/manifest.json and sitemap.xml from the media folder.
   Run after adding or removing files:  node tools/build-index.mjs */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const mediaDir = path.join(dir, 'share', 'media');
const MEDIA = /\.(jpe?g|png|gif|webp|avif|mp4|webm)$/i;

const files = fs
  .readdirSync(mediaDir)
  .filter((f) => !f.startsWith('.') && MEDIA.test(f))
  .sort();

const items = files.map((name) => ({
  name,
  size: fs.statSync(path.join(mediaDir, name)).size
}));

/* ---------- manifest: the gallery's first paint, served from the same origin ---------- */

fs.writeFileSync(
  path.join(mediaDir, 'manifest.json'),
  JSON.stringify({ items }, null, 2) + '\n'
);

/* ---------- sitemap ---------- */

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const LAST_MOD = '2026-12-30';

const pages = [
  { loc: 'https://gronaelden.com/', changefreq: 'weekly', images: ['https://gronaelden.com/photo.jpg', 'https://gronaelden.com/bible.jpg'] },
  { loc: 'https://gronaelden.com/share/', changefreq: 'weekly', images: files.map((n) => `https://gronaelden.com/share/media/${esc(n)}`) },
  { loc: 'https://gronaelden.com/Bible/', changefreq: 'monthly', images: ['https://gronaelden.com/bible.jpg'] },
  { loc: 'https://gronaelden.com/watch/', changefreq: 'weekly', images: [] },
  { loc: 'https://gronaelden.com/disclaimer/', changefreq: 'monthly', images: [] },
  { loc: 'https://gronaelden.com/scroller/', changefreq: 'monthly', images: [] }
];

const lines = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"',
  '        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">'
];

for (const page of pages) {
  lines.push(
    '  <url>',
    `    <loc>${page.loc}</loc>`,
    `    <lastmod>${LAST_MOD}</lastmod>`,
    `    <changefreq>${page.changefreq}</changefreq>`
  );
  for (const img of page.images) {
    lines.push('    <image:image>', `      <image:loc>${img}</image:loc>`, '    </image:image>');
  }
  lines.push('  </url>');
}

lines.push('</urlset>', '');

fs.writeFileSync(path.join(dir, 'sitemap.xml'), lines.join('\n'));

console.log(`manifest.json: ${items.length} items`);
console.log(`sitemap.xml: ${pages.length} pages, ${items.length + 3} images`);
