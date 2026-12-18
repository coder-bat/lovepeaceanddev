// Writes sitemap.xml after each build by reading the built HTML.
// A page is listed when it has a canonical link and is not marked noindex,
// so new pages are picked up, and 404 or noindex pages are left out, with no list to maintain.
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const walk = (dir) =>
  readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? walk(p) : p.endsWith('.html') ? [p] : [];
  });

export default function sitemap() {
  let site = '';
  return {
    name: 'lpd-sitemap',
    hooks: {
      'astro:config:done': ({ config }) => { site = String(config.site ?? '').replace(/\/$/, ''); },
      'astro:build:done': ({ dir, logger }) => {
        const out = fileURLToPath(dir);
        const urls = [];
        for (const file of walk(out)) {
          const html = readFileSync(file, 'utf8');
          const head = html.slice(0, html.indexOf('</head>'));
          if (/<meta name="robots" content="[^"]*noindex/.test(head)) continue;
          const canonical = head.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
          if (canonical && canonical.startsWith(site)) urls.push(canonical);
        }
        // Home first, then shallow pages, then A to Z.
        const depth = (u) => u.replace(site, '').split('/').filter(Boolean).length;
        urls.sort((a, b) => depth(a) - depth(b) || a.localeCompare(b));
        const xml =
          '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
          [...new Set(urls)].map((u) => `  <url><loc>${u.replace(/&/g, '&amp;')}</loc></url>`).join('\n') +
          '\n</urlset>\n';
        writeFileSync(join(out, 'sitemap.xml'), xml);
        logger.info(`sitemap.xml: ${urls.length} pages`);
      },
    },
  };
}
