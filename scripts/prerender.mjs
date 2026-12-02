import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');
const ssrDir = path.join(rootDir, 'dist-ssr');

async function loadEnvFiles() {
  for (const name of ['.env', '.env.local', '.env.production', '.env.production.local']) {
    const filePath = path.join(rootDir, name);
    try {
      const content = await fs.readFile(filePath, 'utf-8');
      for (const rawLine of content.split(/\r?\n/)) {
        const line = rawLine.trim();
        if (!line || line.startsWith('#')) continue;
        const eqIdx = line.indexOf('=');
        if (eqIdx <= 0) continue;
        const key = line.slice(0, eqIdx).trim();
        let val = line.slice(eqIdx + 1).trim();
        if (
          (val.startsWith('"') && val.endsWith('"')) ||
          (val.startsWith("'") && val.endsWith("'"))
        ) {
          val = val.slice(1, -1);
        }
        if (!(key in process.env)) {
          process.env[key] = val;
        }
      }
    } catch {
      // Optional env file not present
    }
  }
}

function escapeXml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

async function main() {
  await loadEnvFiles();

  const templatePath = path.join(distDir, 'index.html');
  const template = await fs.readFile(templatePath, 'utf-8');
  const ssrEntryUrl = pathToFileURL(path.join(ssrDir, 'entry-server.js')).href;
  const { render, getAllStaticRoutes } = await import(ssrEntryUrl);

  const routes = getAllStaticRoutes();

  const injectPage = (route) => {
    const { html, headTags } = render(route);
    let out = template.replace(
      /<!--app-head-start-->[\s\S]*?<!--app-head-end-->/,
      headTags
    );
    out = out.replace('<!--app-html-->', html);
    return out;
  };

  for (const route of routes) {
    const htmlOut = injectPage(route);
    if (route === '/') {
      await fs.writeFile(path.join(distDir, 'index.html'), htmlOut, 'utf-8');
    } else {
      const cleanSegs = route.replace(/^\/+|\/+$/g, '');
      const targetDir = path.join(distDir, cleanSegs);
      await fs.mkdir(targetDir, { recursive: true });
      await fs.writeFile(path.join(targetDir, 'index.html'), htmlOut, 'utf-8');
    }
  }

  // 404.html
  const notFoundOut = injectPage('/404/');
  await fs.writeFile(path.join(distDir, '404.html'), notFoundOut, 'utf-8');

  // sitemap.xml & robots.txt
  const configuredSiteUrl = (process.env.VITE_SITE_URL || '').trim().replace(/\/+$/, '');
  const siteUrlForSitemap = configuredSiteUrl || 'https://shippogohan.com';
  const today = new Date().toISOString().slice(0, 10);

  const urlEntries = routes
    .map((route) => {
      const priority =
        route === '/'
          ? '1.0'
          : route === '/breeds/' || route === '/foods/' || route === '/guide/'
            ? '0.8'
            : route.startsWith('/breeds/') || route.startsWith('/foods/')
              ? '0.7'
              : '0.3';
      const changefreq = route === '/' ? 'weekly' : 'monthly';
      return `  <url>
    <loc>${escapeXml(siteUrlForSitemap + route)}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${changefreq}</changefreq>
    <priority>${priority}</priority>
  </url>`;
    })
    .join('\n');

  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urlEntries}
</urlset>
`;
  await fs.writeFile(path.join(distDir, 'sitemap.xml'), sitemapXml, 'utf-8');

  const robotsTxt = `User-agent: *
Allow: /

Sitemap: ${siteUrlForSitemap}/sitemap.xml
`;
  await fs.writeFile(path.join(distDir, 'robots.txt'), robotsTxt, 'utf-8');

  // ads.txt
  const rawPub = (
    process.env.VITE_ADSENSE_PUB_ID ||
    process.env.VITE_ADSENSE_CLIENT_ID ||
    ''
  ).trim();
  const normalizedPub = rawPub.replace(/^ca-/, '');
  const adsTxt = normalizedPub.startsWith('pub-')
    ? `google.com, ${normalizedPub}, DIRECT, f08c47fec0942fa0\n`
    : `# Set VITE_ADSENSE_PUB_ID (e.g. pub-xxxxxxxxxxxxxxxx) or VITE_ADSENSE_CLIENT_ID and rebuild to output Google AdSense ads.txt\n`;
  await fs.writeFile(path.join(distDir, 'ads.txt'), adsTxt, 'utf-8');

  // Clean temporary SSR bundle
  await fs.rm(ssrDir, { recursive: true, force: true });

  console.log(
    `Prerendered ${routes.length} routes + 404.html, sitemap.xml, robots.txt, ads.txt.`
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
