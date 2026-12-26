import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import App from './App';
import { getSiteUrl, SITE_CONFIG } from './config/site';
import { getNamedBreeds } from './data/breeds';
import { getNamedCatBreeds } from './data/catBreeds';
import { CAT_FOODS } from './data/catFoods';
import { COLUMNS } from './data/columns';
import { FOODS } from './data/foods';
import { getAllStaticRoutes, getPageMeta, splitUrl } from './lib/router';

export { getAllStaticRoutes, getPageMeta };

export function getAiSeoCatalog() {
  return {
    siteUrl: getSiteUrl(),
    siteName: SITE_CONFIG.siteName,
    operatorName: SITE_CONFIG.operatorName,
    contactEmail: SITE_CONFIG.contactEmail,
    detailPagesEnabled: SITE_CONFIG.detailPagesEnabled,
    breeds: getNamedBreeds(),
    catBreeds: getNamedCatBreeds(),
    foods: FOODS,
    catFoods: CAT_FOODS,
    columns: COLUMNS,
  };
}

function escapeAttr(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeText(str: string): string {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export function render(url: string) {
  const { pathname, search } = splitUrl(url);
  const meta = getPageMeta(pathname);
  const siteUrl = getSiteUrl();
  const ogImageUrl = siteUrl ? `${siteUrl}/og-image.png` : '/og-image.png';

  const html = renderToString(
    <StrictMode>
      <App initialPath={pathname} initialSearch={search} />
    </StrictMode>
  );

  const lines: string[] = [
    `<title>${escapeText(meta.title)}</title>`,
    `<meta name="description" content="${escapeAttr(meta.description)}" />`,
    `<link rel="canonical" href="${escapeAttr(meta.canonicalUrl)}" />`,
  ];

  if (meta.noindex) {
    lines.push(
      `<meta name="robots" content="${meta.nofollow ? 'noindex, nofollow' : 'noindex, follow'}" />`
    );
  }

  lines.push(
    '<meta property="og:type" content="' + escapeAttr(meta.ogType) + '" />',
    '<meta property="og:locale" content="ja_JP" />',
    `<meta property="og:site_name" content="${escapeAttr(SITE_CONFIG.siteName)}" />`,
    `<meta property="og:title" content="${escapeAttr(meta.title)}" />`,
    `<meta property="og:description" content="${escapeAttr(meta.description)}" />`,
    `<meta property="og:image" content="${escapeAttr(ogImageUrl)}" />`,
    '<meta property="og:image:width" content="1200" />',
    '<meta property="og:image:height" content="630" />',
    `<meta property="og:url" content="${escapeAttr(meta.canonicalUrl)}" />`,
    '<meta name="twitter:card" content="summary_large_image" />',
    `<meta name="twitter:title" content="${escapeAttr(meta.title)}" />`,
    `<meta name="twitter:description" content="${escapeAttr(meta.description)}" />`,
    `<meta name="twitter:image" content="${escapeAttr(ogImageUrl)}" />`
  );

  for (const ld of meta.jsonLd) {
    const json = JSON.stringify(ld).replace(/<\/script/gi, '<\\/script');
    lines.push(`<script type="application/ld+json">${json}</script>`);
  }

  const llmsHref = `${getSiteUrl().replace(/&/g, '&amp;').replace(/"/g, '&quot;')}/llms.txt`;
  lines.push(`<link rel="alternate" type="text/plain" title="LLMs.txt" href="${llmsHref}" />`);
  lines.push('<script defer src="/webmcp.js"></script>');

  if (SITE_CONFIG.adsense.clientId && !meta.noindex) {
    lines.push(
      `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(
        SITE_CONFIG.adsense.clientId
      )}" crossorigin="anonymous"></script>`
    );
  }

  if (SITE_CONFIG.gaId) {
    const gaId = encodeURIComponent(SITE_CONFIG.gaId);
    lines.push(
      `<script async src="https://www.googletagmanager.com/gtag/js?id=${gaId}"></script>`,
      `<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${escapeAttr(
        SITE_CONFIG.gaId
      )}');</script>`
    );
  }

  return {
    html,
    headTags: lines.join('\n  '),
    meta,
  };
}
