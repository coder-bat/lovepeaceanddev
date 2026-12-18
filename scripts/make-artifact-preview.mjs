// Turns dist/ into preview-dist/: a copy that works from any folder (relative URLs, in-page routing),
// used for the shareable design preview. The real site deploys dist/ as-is.
import { cpSync, rmSync, readFileSync, writeFileSync, readdirSync, statSync, renameSync } from 'node:fs';
import { join } from 'node:path';

const out = 'preview-dist';
rmSync(out, { recursive: true, force: true });
cpSync('dist', out, { recursive: true });
renameSync(join(out, '_astro'), join(out, 'assets')); // some hosts reserve names starting with _

const walk = (dir) => readdirSync(dir).flatMap((f) => { const p = join(dir, f); return statSync(p).isDirectory() ? walk(p) : [p]; });
for (const f of walk(out)) {
  if (f.endsWith('.css')) writeFileSync(f, readFileSync(f, 'utf8').replaceAll('url(/_astro/', 'url(./'));
}
const idx = join(out, 'index.html');
let html = readFileSync(idx, 'utf8');
html = html
  .replace(/(href|src)="\/_astro\//g, '$1="./assets/')
  .replace(/(href|src)="\/(favicon\.svg|favicon\.ico|apple-touch-icon\.png|site\.webmanifest)/g, '$1="./$2')
  .replace('<head>', '<head><script>window.__PREVIEW__=true</script>')
  .replace(/<title>[^<]*<\/title>/, '<title>Love Peace and Dev cinematic redesign</title><meta name="claude:search" content="Design preview of the reimagined Love Peace and Dev website, a fixed-price web studio in Newcastle NSW. A cinematic dark site with an animated sunrise over the ocean, poster-style service cards with prices, and working navigation between all pages. Website redesign mockup, landing page, portfolio preview.">');
writeFileSync(idx, html);
console.log('preview-dist ready');
