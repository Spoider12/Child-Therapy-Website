import fs from 'node:fs/promises';
import path from 'node:path';
import { loadEnv } from 'vite';
import { render, publicPaths, adminPaths, metadataFor, siteOrigin } from '../.prerender/entry-prerender.mjs';

const env = { ...loadEnv('production', process.cwd(), 'VITE_'), ...process.env };
const origin = siteOrigin(env.VITE_SITE_URL);
const indexing = env.VITE_ALLOW_INDEXING === 'true';
if (indexing && !origin) throw new Error('Set VITE_SITE_URL to the verified HTTPS website origin before enabling indexing.');
let saved;
if (env.VITE_API_URL && /^https:\/\//.test(env.VITE_API_URL)) {
  try {
    const response = await fetch(env.VITE_API_URL.replace(/\/$/, '') + '/seo', { signal: AbortSignal.timeout(5000) });
    if (response.ok) saved = await response.json();
  } catch { console.warn('Homepage SEO API unavailable; using checked-in defaults.'); }
}
const template = await fs.readFile('dist/index.html', 'utf8');
const escape = s => String(s ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
for (const page of [...publicPaths,...adminPaths,'/404']) {
  const meta = metadataFor(page, saved);
  const description = escape(meta.description);
  const socialTitle = escape(meta.ogTitle || meta.title);
  const socialDescription = escape(meta.ogDescription || meta.description);
  const canonical = origin && publicPaths.includes(page) ? origin + page : '';
  const robots = publicPaths.includes(page) && indexing ? 'index, follow' : 'noindex, follow';
  const head = [
    '<meta name="description" content="' + description + '">',
    '<meta name="robots" content="' + robots + '">',
    '<meta property="og:type" content="website">',
    '<meta property="og:title" content="' + socialTitle + '">',
    '<meta property="og:description" content="' + socialDescription + '">',
    ...(canonical ? ['<link rel="canonical" href="' + escape(canonical) + '">','<meta property="og:url" content="' + escape(canonical) + '">','<meta property="og:image" content="' + escape(origin + '/NewLogo2.png') + '">'] : []),
    ...(page === '/' && canonical ? ['<script type="application/ld+json">' + JSON.stringify({'@context':'https://schema.org','@type':'MedicalClinic',name:'Active Learning Child Development Centre',url:origin,telephone:'+91 78270 68869',address:{'@type':'PostalAddress',streetAddress:'A 295, Sector 46',addressLocality:'Noida',addressRegion:'Uttar Pradesh',postalCode:'201301',addressCountry:'IN'}}).replace(/</g,'\\u003c') + '</script>'] : []),
  ].join('\n    ');
  // Do not render admin routes on the server, nor fetch any private data during build.
  const body = page.startsWith('/admin') ? '' : render(page);
  const html = template.replace(/<title>.*?<\/title>/s, () => '<title>' + escape(meta.title) + '</title>')
    .replace('<!-- PAGE_METADATA -->', () => head)
    .replace('<div id="root"></div>', () => '<div id="root">' + body + '</div>');
  const file = path.join('dist', page === '/' ? 'index.html' : page.slice(1) + '.html');
  await fs.mkdir(path.dirname(file), { recursive:true });
  await fs.writeFile(file, html);
}
const sitemap = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + (origin && indexing ? publicPaths.map(p => '<url><loc>' + escape(origin+p) + '</loc></url>').join('\n') : '') + '</urlset>\n';
await fs.writeFile('dist/sitemap.xml', sitemap);
// Allow crawling of noindex pages so search engines can actually see their noindex metadata.
await fs.writeFile('dist/robots.txt', 'User-agent: *\nAllow: /\n' + (origin && indexing ? 'Sitemap: ' + origin + '/sitemap.xml\n' : ''));
await fs.rm('.prerender', { recursive:true, force:true });
console.log('Generated ' + publicPaths.length + ' public pages, admin noindex shells, 404, sitemap and robots.txt.');
