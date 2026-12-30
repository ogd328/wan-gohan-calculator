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
  const { render, getAllStaticRoutes, getPageMeta, getAiSeoCatalog } = await import(ssrEntryUrl);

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
  const defaultLastmod = '2026-12-31';
  const aiCatalog = getAiSeoCatalog();
  const columnLastmodMap = new Map();
  let latestColumnDate = defaultLastmod;
  for (const col of aiCatalog.columns || []) {
    if (col.updatedAt) {
      columnLastmodMap.set(`/columns/${col.slug}/`, col.updatedAt);
      if (col.updatedAt > latestColumnDate) latestColumnDate = col.updatedAt;
    }
  }
  const today = defaultLastmod;

  const indexableRoutes = routes.filter((r) => !getPageMeta(r).noindex);
  const indexRoutes = new Set([
    '/breeds/',
    '/foods/',
    '/cat/breeds/',
    '/cat/foods/',
    '/columns/',
    '/guide/',
  ]);

  const urlEntries = indexableRoutes
    .map((route) => {
      const priority =
        route === '/'
          ? '1.0'
          : route === '/cat/'
            ? '0.9'
            : indexRoutes.has(route) || route.startsWith('/columns/')
              ? '0.8'
              : '0.3';
      const changefreq =
        route === '/' || route === '/cat/' || route === '/columns/' ? 'weekly' : 'monthly';
      const lastmod =
        route === '/columns/'
          ? latestColumnDate
          : columnLastmodMap.get(route) || defaultLastmod;
      return `  <url>
    <loc>${escapeXml(siteUrlForSitemap + route)}</loc>
    <lastmod>${lastmod}</lastmod>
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

# AI Search / Citation Bots (Allow)
User-agent: OAI-SearchBot
Allow: /

User-agent: ChatGPT-User
Allow: /

User-agent: Claude-SearchBot
Allow: /

User-agent: PerplexityBot
Allow: /

# AI Model Training Crawlers (Disallow)
User-agent: Google-Extended
Disallow: /

User-agent: GPTBot
Disallow: /

User-agent: CCBot
Disallow: /

Sitemap: ${siteUrlForSitemap}/sitemap.xml
`;
  await fs.writeFile(path.join(distDir, 'robots.txt'), robotsTxt, 'utf-8');

  const baseUrl = (aiCatalog.siteUrl || siteUrlForSitemap).replace(/\/+$/, '');
  const llmsTxt = buildLlmsTxt(aiCatalog, baseUrl, today);
  await fs.writeFile(path.join(distDir, 'llms.txt'), llmsTxt, 'utf-8');

  const webMcpJs = buildWebMcpJs(aiCatalog, baseUrl);
  await fs.writeFile(path.join(distDir, 'webmcp.js'), webMcpJs, 'utf-8');
  console.log(`Generated llms.txt (${aiCatalog.breeds.length} dog breeds, ${aiCatalog.catBreeds.length} cat breeds, ${aiCatalog.foods.length} dog foods, ${aiCatalog.catFoods.length} cat foods) and webmcp.js`);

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
    `Prerendered ${routes.length} routes + 404.html, sitemap.xml, robots.txt, llms.txt, webmcp.js, ads.txt.`
  );
}

function safeJsonEmbed(value) {
  return JSON.stringify(value)
    .replace(/</g, '\\u003c')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

function formatWeightRange(min, max) {
  if (typeof min === 'number' && typeof max === 'number') return `${min}〜${max}kg`;
  return '個体差あり';
}

function buildLlmsTxt(catalog, baseUrl, today) {
  const {
    siteName,
    operatorName,
    contactEmail,
    detailPagesEnabled = false,
    breeds,
    catBreeds,
    foods,
    catFoods,
    columns = [],
  } = catalog;
  const lines = [
    `# ${siteName}（Shippo-Gohan Calculator）`,
    '',
    `> 犬・猫の犬種/猫種・現在体重・目標体重・年齢・避妊去勢・活動量から、1日の適正エネルギー要求量（DER）、フード給与量（g/日・1食あたり・ウェット併用・月額食費）、おやつ上限（WSAVA 10%ルール / 1日の個数指定）を計算できる無料Webアプリ。`,
    '',
    `- 最終更新: ${today}`,
    `- 運営: ${operatorName}`,
    `- お問い合わせ: ${contactEmail}`,
    `- AIエージェント向けツール定義（WebMCP / read-only）: ${baseUrl}/webmcp.js`,
    '',
    '## 主要ページ',
    `- [犬のごはん計算機（トップ）](${baseUrl}/): 犬種別（${breeds.length}犬種 + ミックス犬対応）・目標体重別の1日カロリー・フード量（1〜4回食）・おやつ10%上限・月額食費を計算`,
    `- [猫のごはん計算機](${baseUrl}/cat/): 猫種別（${catBreeds.length}猫種）・キャットフード給与量・ウェット併用・肝リピドーシス安全基準対応のダイエット計算`,
    `- [計算の根拠・ガイド](${baseUrl}/guide/): WSAVA / Ohio State University VMC / AAHA 2014 ガイドラインに基づくRER・DER・減量ペースの算出仕様`,
    `- [食事・体重管理コラム一覧（${columns.length}記事）](${baseUrl}/columns/): ダイエット安全ペース、肝リピドーシス予防、おやつ10%調整、ウェット併用、BCS判定、避妊・去勢後やシニア期の食事管理`,
    `- [犬種別ご飯・体重ガイド一覧（${breeds.length}犬種）](${baseUrl}/breeds/)`,
    `- [市販ドッグフード一覧（${foods.length}商品）](${baseUrl}/foods/)`,
    `- [猫種別ご飯・体重ガイド一覧（${catBreeds.length}猫種）](${baseUrl}/cat/breeds/)`,
    `- [市販キャットフード一覧（${catFoods.length}商品）](${baseUrl}/cat/foods/)`,
    '',
    `## 解説コラム（${columns.length}記事）`,
    ...columns.map(
      (c) => `- [${c.title}](${baseUrl}/columns/${c.slug}/): ${c.summary}`
    ),
    '',
    '## 計算仕様（獣医栄養ガイドライン準拠）',
    '- 安静時エネルギー要求量: RER = 70 × 体重(kg)^0.75',
    '- 詳細モード（WSAVA / Ohio State University VMC係数 × 活動量係数 low 0.9 / normal 1.0 / high 1.15）:',
    '  - 犬: 子犬期(~4ヶ月) 3.0 / 成長期(4〜12ヶ月) 2.0 / 成犬・避妊去勢済 1.6 / 成犬・未避妊未去勢 1.8 / シニア期 1.4',
    '  - 猫: 子猫期(~4ヶ月) 2.5 / 成長期(4〜12ヶ月) 2.0 / 成猫・避妊去勢済 1.2 / 成猫・未避妊未去勢 1.4 / シニア期 1.1',
    '- かんたんモード体重あたり目安: 犬（超小型犬 80 / 小型犬 68 / 中型犬 57 / 大型犬 48 kcal/kg）、猫（55 kcal/kg）',
    '- 減量基準（AAHA 2014）: 犬は週1〜2%（通常減量目安 RER(目標)×1.0、最小安全下限 0.8×RER(目標)）、猫は肝リピドーシス予防のため週0.5〜1%（通常減量目安 RER(目標)×0.8、最小安全下限 0.7×RER(目標)）',
    '- おやつ上限: WSAVA基準に基づき1日総許容カロリーの10%以内（おやつ個数指定モードで主食フードとの配分調整にも対応）',
    '',
    `## 犬種別ガイド（${breeds.length}犬種）`,
    ...breeds.map(
      (b) =>
        `- [${b.name}](${detailPagesEnabled ? `${baseUrl}/breeds/${b.id}/` : `${baseUrl}/?breed=${b.id}`}): ${b.size || '犬'} / 成犬体重目安 ${formatWeightRange(b.min, b.max)}${b.guideSummary ? ` — ${b.guideSummary}` : ''}`
    ),
    '',
    `## 猫種別ガイド（${catBreeds.length}猫種）`,
    ...catBreeds.map(
      (cb) =>
        `- [${cb.name}](${detailPagesEnabled ? `${baseUrl}/cat/breeds/${cb.id}/` : `${baseUrl}/cat/?breed=${cb.id}`}): ${cb.sizeLabel || '猫'} / 成猫体重目安 ${formatWeightRange(cb.min, cb.max)}${cb.guideSummary ? ` — ${cb.guideSummary}` : ''}`
    ),
    '',
    `## 市販ドッグフード（${foods.length}商品）`,
    ...foods.map(
      (f) =>
        `- [${f.brand} ${f.product}](${detailPagesEnabled ? `${baseUrl}/foods/${f.slug}/` : `${baseUrl}/?food=${f.id}`}): ${f.kcal_per_100g}kcal/100g（${f.life_stage} / ${f.size}${f.diet ? ' / ダイエット対応' : ''}）`
    ),
    '',
    `## 市販キャットフード（${catFoods.length}商品）`,
    ...catFoods.map(
      (f) =>
        `- [${f.brand} ${f.product}](${detailPagesEnabled ? `${baseUrl}/cat/foods/${f.slug}/` : `${baseUrl}/cat/?food=${f.id}`}): ${f.kcal_per_100g}kcal/100g（${f.life_stage} / ${f.form === 'wet' ? 'ウェット' : 'ドライ'}${f.diet ? ' / ダイエット対応' : ''}）`
    ),
    '',
    '## 運営情報・ポリシー',
    `- [運営者情報](${baseUrl}/about/)`,
    `- [お問い合わせ](${baseUrl}/contact/)`,
    `- [プライバシーポリシー・アフィリエイト開示](${baseUrl}/privacy/)`,
    `- [免責事項](${baseUrl}/disclaimer/)`,
    '',
  ];
  return lines.join('\n');
}

function buildWebMcpJs(catalog, baseUrl) {
  const payload = {
    siteName: catalog.siteName,
    siteUrl: baseUrl,
    operatorName: catalog.operatorName,
    standards: {
      rerFormula: '70 * Math.pow(weightKg, 0.75)',
      guidelines: ['WSAVA Nutritional Assessment Guidelines', 'OSU VMC DER Factors', 'AAHA 2014 Weight Management Guidelines'],
      treatRule: '10% of daily allowance kcal (WSAVA)',
    },
    routes: {
      dogCalculator: `${baseUrl}/`,
      catCalculator: `${baseUrl}/cat/`,
      columns: `${baseUrl}/columns/`,
      guide: `${baseUrl}/guide/`,
      dogBreeds: `${baseUrl}/breeds/`,
      dogFoods: `${baseUrl}/foods/`,
      catBreeds: `${baseUrl}/cat/breeds/`,
      catFoods: `${baseUrl}/cat/foods/`,
      llmsTxt: `${baseUrl}/llms.txt`,
    },
    breeds: catalog.breeds.map((b) => ({
      id: b.id,
      species: 'dog',
      name: b.name,
      size: b.size,
      minWeightKg: b.min,
      maxWeightKg: b.max,
      guideSummary: b.guideSummary || '',
      url: catalog.detailPagesEnabled ? `${baseUrl}/breeds/${b.id}/` : `${baseUrl}/?breed=${b.id}`,
    })),
    catBreeds: catalog.catBreeds.map((cb) => ({
      id: cb.id,
      species: 'cat',
      name: cb.name,
      size: cb.sizeLabel,
      minWeightKg: cb.min,
      maxWeightKg: cb.max,
      guideSummary: cb.guideSummary || '',
      url: catalog.detailPagesEnabled ? `${baseUrl}/cat/breeds/${cb.id}/` : `${baseUrl}/cat/?breed=${cb.id}`,
    })),
    foods: catalog.foods.map((f) => ({
      id: f.id,
      slug: f.slug,
      species: 'dog',
      form: f.form || 'dry',
      brand: f.brand,
      product: f.product,
      kcal_per_100g: f.kcal_per_100g,
      size: f.size,
      life_stage: f.life_stage,
      diet: Boolean(f.diet),
      url: catalog.detailPagesEnabled ? `${baseUrl}/foods/${f.slug}/` : `${baseUrl}/?food=${f.id}`,
    })),
    catFoods: catalog.catFoods.map((f) => ({
      id: f.id,
      slug: f.slug,
      species: 'cat',
      form: f.form || 'dry',
      brand: f.brand,
      product: f.product,
      kcal_per_100g: f.kcal_per_100g,
      size: f.size,
      life_stage: f.life_stage,
      diet: Boolean(f.diet),
      url: catalog.detailPagesEnabled ? `${baseUrl}/cat/foods/${f.slug}/` : `${baseUrl}/cat/?food=${f.id}`,
    })),
  };

  return `'use strict';
(function () {
  const mc =
    (typeof document !== 'undefined' && document.modelContext) ||
    (typeof navigator !== 'undefined' && navigator.modelContext);
  if (!mc || typeof mc.registerTool !== 'function') return;

  function freezeDeep(obj) {
    if (!obj || typeof obj !== 'object' || Object.isFrozen(obj)) return obj;
    Object.freeze(obj);
    for (const value of Object.values(obj)) {
      if (value && typeof value === 'object') freezeDeep(value);
    }
    return obj;
  }

  const DATA = freezeDeep(${safeJsonEmbed(payload)});

  const SIZE_KCAL_PER_KG = Object.freeze({
    超小型犬: 80,
    小型犬: 68,
    中型犬: 57,
    大型犬: 48,
  });
  const CAT_KCAL_PER_KG = 55;
  const ACTIVITY_MULT = Object.freeze({
    low: 0.9,
    normal: 1.0,
    high: 1.15,
  });

  function round(n, digits) {
    const d = typeof digits === 'number' ? digits : 0;
    const p = Math.pow(10, d);
    return Math.round(n * p) / p;
  }

  function rer(weightKg) {
    return 70 * Math.pow(weightKg, 0.75);
  }

  function sizeFromWeight(weightKg) {
    if (weightKg < 4) return '超小型犬';
    if (weightKg < 10) return '小型犬';
    if (weightKg < 25) return '中型犬';
    return '大型犬';
  }

  function getMaintainFactor(species, age, neutered, activity) {
    let f;
    if (species === 'cat') {
      if (age === 'puppy0') f = 2.5;
      else if (age === 'puppy') f = 2.0;
      else if (age === 'senior') f = 1.1;
      else f = neutered === 'no' ? 1.4 : 1.2;
    } else {
      if (age === 'puppy0') f = 3.0;
      else if (age === 'puppy') f = 2.0;
      else if (age === 'senior') f = 1.4;
      else f = neutered === 'no' ? 1.8 : 1.6;
    }
    const mult = Object.prototype.hasOwnProperty.call(ACTIVITY_MULT, activity)
      ? ACTIVITY_MULT[activity]
      : 1.0;
    return f * mult;
  }

  function textResult(obj) {
    return {
      content: [{ type: 'text', text: JSON.stringify(obj, null, 2) }],
    };
  }

  mc.registerTool({
    name: 'get_site_info',
    description:
      'しっぽごはん計算機（犬・猫の適正カロリー・フード給与量・おやつ上限計算サイト）の概要、計算基準（WSAVA / AAHA）、登録データベース件数、主要URLを返します。',
    inputSchema: {
      type: 'object',
      properties: {},
    },
    annotations: { readOnlyHint: true },
    execute: function () {
      return textResult({
        siteName: DATA.siteName,
        siteUrl: DATA.siteUrl,
        operatorName: DATA.operatorName,
        standards: DATA.standards,
        counts: {
          dogBreeds: DATA.breeds.length,
          catBreeds: DATA.catBreeds.length,
          dogFoods: DATA.foods.length,
          catFoods: DATA.catFoods.length,
        },
        routes: DATA.routes,
        tools: ['get_site_info', 'calculate_pet_food', 'search_pet_foods', 'search_pet_breeds'],
      });
    },
  });

  mc.registerTool({
    name: 'calculate_pet_food',
    description:
      '犬または猫の現在体重・目標体重・年齢・避妊去勢・活動量・フードkcal/100g（またはfoodId）から、1日の適正カロリー（kcal）、主食フード量（g/日・1食あたり）、おやつ上限カロリー、減量/増量ペースを算出します。',
    inputSchema: {
      type: 'object',
      properties: {
        species: {
          type: 'string',
          enum: ['dog', 'cat'],
          description: '動物種（dog または cat。省略時は dog）',
        },
        weightKg: {
          type: 'number',
          description: '現在の体重（kg）。0より大きく120以下。',
        },
        targetWeightKg: {
          type: 'number',
          description: '目標体重（kg）。省略時は weightKg と同じ維持計算。',
        },
        size: {
          type: 'string',
          enum: ['超小型犬', '小型犬', '中型犬', '大型犬'],
          description: '犬種サイズ区分（かんたんモードや犬種サイズ目安に使用。省略時は体重から判定）',
        },
        age: {
          type: 'string',
          enum: ['puppy0', 'puppy', 'adult', 'senior'],
          description: '年齢区分（puppy0: ~4ヶ月, puppy: 4〜12ヶ月, adult: 成犬/成猫, senior: シニア。省略時は adult）',
        },
        neutered: {
          type: 'string',
          enum: ['yes', 'no'],
          description: '避妊・去勢済みかどうか（省略時は yes）',
        },
        activity: {
          type: 'string',
          enum: ['low', 'normal', 'high'],
          description: '活動量（low / normal / high。省略時は normal）',
        },
        mode: {
          type: 'string',
          enum: ['full', 'simple'],
          description: '計算モード（full: RER×係数詳細計算, simple: 体重×kcal目安。省略時は full）',
        },
        foodId: {
          type: 'string',
          description: 'データベース掲載フードの id または slug（指定するとそのフードの kcal/100g を自動適用）',
        },
        kcalPer100g: {
          type: 'number',
          description: 'フードの100gあたりカロリー（kcal/100g）。foodId未指定かつ省略時は犬360 / 猫370で計算。',
        },
        mealsPerDay: {
          type: 'number',
          description: '1日の食事回数（1〜4。省略時は 2）',
        },
        treatShareRatio: {
          type: 'number',
          description: 'おやつに割り当てる比率（0〜0.3。省略時は WSAVA基準 0.10 = 10%）',
        },
        targetWeeks: {
          type: 'number',
          description: '減量目標期間（週、1〜104。減量時のみ任意指定）',
        },
      },
      required: ['weightKg'],
    },
    annotations: { readOnlyHint: true },
    execute: function (args) {
      const input = args && typeof args === 'object' ? args : {};
      const species = input.species === 'cat' ? 'cat' : 'dog';
      const isCat = species === 'cat';
      const weightKg = Number(input.weightKg);
      if (!Number.isFinite(weightKg) || weightKg <= 0 || weightKg > 120) {
        return textResult({
          error: 'invalid_weight',
          message: 'weightKg は 0 より大きく 120 以下の数値で指定してください。',
        });
      }

      const rawTarget =
        input.targetWeightKg !== undefined ? Number(input.targetWeightKg) : weightKg;
      const targetWeightKg =
        Number.isFinite(rawTarget) && rawTarget > 0 && rawTarget <= 120 ? rawTarget : weightKg;

      const age = ['puppy0', 'puppy', 'adult', 'senior'].includes(input.age) ? input.age : 'adult';
      const neutered = input.neutered === 'no' ? 'no' : 'yes';
      const activity = ['low', 'normal', 'high'].includes(input.activity) ? input.activity : 'normal';
      const mode = input.mode === 'simple' ? 'simple' : 'full';
      const size =
        !isCat && Object.prototype.hasOwnProperty.call(SIZE_KCAL_PER_KG, input.size)
          ? input.size
          : sizeFromWeight(weightKg);

      const mealsRaw = Number(input.mealsPerDay);
      const mealsPerDay = [1, 2, 3, 4].includes(mealsRaw) ? mealsRaw : 2;

      const treatRatioRaw =
        input.treatShareRatio !== undefined ? Number(input.treatShareRatio) : 0.1;
      const treatShareRatio = Number.isFinite(treatRatioRaw)
        ? Math.min(0.3, Math.max(0, treatRatioRaw))
        : 0.1;

      const foodList = isCat ? DATA.catFoods : DATA.foods;
      const matchedFood =
        typeof input.foodId === 'string' && input.foodId.trim()
          ? foodList.find(
              (f) =>
                f.id === input.foodId.trim() ||
                f.slug === input.foodId.trim()
            ) || null
          : null;

      const kcalPer100g =
        Number.isFinite(Number(input.kcalPer100g)) && Number(input.kcalPer100g) > 0
          ? Number(input.kcalPer100g)
          : matchedFood
            ? matchedFood.kcal_per_100g
            : isCat
              ? 370
              : 360;

      const rerCurrent = rer(weightKg);
      const rerTarget = rer(targetWeightKg);
      const factor = getMaintainFactor(species, age, neutered, activity);
      const sizeFactor = isCat ? CAT_KCAL_PER_KG : SIZE_KCAL_PER_KG[size];
      const mainCurrent = mode === 'full' ? rerCurrent * factor : weightKg * sizeFactor;
      const diff = round(targetWeightKg - weightKg, 2);
      const planStatus = Math.abs(diff) < 0.1 ? 'maintain' : diff < 0 ? 'loss' : 'gain';

      let allowance = mainCurrent;
      let clampedToSafeFloor = false;
      const targetWeeksRaw = Number(input.targetWeeks);
      if (planStatus === 'loss') {
        if (Number.isFinite(targetWeeksRaw) && targetWeeksRaw >= 1 && targetWeeksRaw <= 104) {
          const targetWeeks = Math.round(targetWeeksRaw);
          const dailyDeficit = (Math.abs(diff) * 7700) / (targetWeeks * 7);
          const desired = mainCurrent - dailyDeficit;
          const safeFloor = isCat ? rerTarget * 0.7 : rerTarget * 0.8;
          if (desired < safeFloor) {
            allowance = safeFloor;
            clampedToSafeFloor = true;
          } else {
            allowance = Math.min(mainCurrent * 0.98, desired);
          }
        } else {
          allowance = isCat ? rerTarget * 0.8 : rerTarget;
        }
      } else if (planStatus === 'gain') {
        const mainTarget = mode === 'full' ? rerTarget * factor : targetWeightKg * sizeFactor;
        allowance = mainTarget * 1.15;
      }

      const treatBudgetKcal = allowance * treatShareRatio;
      const mainFoodKcal = Math.max(0, allowance - treatBudgetKcal);
      const foodGramsWithTreatDeduction = (mainFoodKcal / kcalPer100g) * 100;
      const foodGramsFullAllowance = (allowance / kcalPer100g) * 100;

      let paceInfo = null;
      if (planStatus !== 'maintain') {
        const absDiff = Math.abs(diff);
        const paceSlowKgPerWeek = isCat ? weightKg * 0.005 : weightKg * 0.01;
        const paceFastKgPerWeek = isCat ? weightKg * 0.01 : weightKg * 0.02;
        paceInfo = {
          weightDeltaKg: round(diff, 2),
          safeWeeklyPaceKg: {
            slow: round(paceSlowKgPerWeek, 3),
            fast: round(paceFastKgPerWeek, 3),
          },
          estimatedWeeks: {
            min: round(absDiff / paceFastKgPerWeek, 1),
            max: round(absDiff / paceSlowKgPerWeek, 1),
          },
          clampedToSafeFloor,
        };
      }

      return textResult({
        input: {
          species,
          weightKg,
          targetWeightKg,
          size: isCat ? '猫' : size,
          age,
          neutered,
          activity,
          mode,
          mealsPerDay,
          treatShareRatio,
          kcalPer100g,
          matchedFood: matchedFood
            ? { id: matchedFood.id, brand: matchedFood.brand, product: matchedFood.product, url: matchedFood.url }
            : null,
        },
        result: {
          planStatus,
          rerCurrentKcal: round(rerCurrent, 0),
          maintenanceCurrentKcal: round(mainCurrent, 0),
          dailyAllowanceKcal: round(allowance, 0),
          treatBudgetKcal: round(treatBudgetKcal, 0),
          mainFoodKcal: round(mainFoodKcal, 0),
          foodGramsPerDay: round(foodGramsWithTreatDeduction, 1),
          gramsPerMeal: round(foodGramsWithTreatDeduction / mealsPerDay, 1),
          foodGramsIfZeroTreatsPerDay: round(foodGramsFullAllowance, 1),
          paceInfo,
        },
        calculatorUrl: isCat ? DATA.routes.catCalculator : DATA.routes.dogCalculator,
      });
    },
  });

  mc.registerTool({
    name: 'search_pet_foods',
    description:
      'しっぽごはん計算機に登録された市販ドッグフード・キャットフードを検索し、100gあたりカロリー（kcal/100g）、ライフステージ、対象サイズ、詳細ページURLを返します。',
    inputSchema: {
      type: 'object',
      properties: {
        species: {
          type: 'string',
          enum: ['all', 'dog', 'cat'],
          description: '動物種フィルタ（省略時は all）',
        },
        query: {
          type: 'string',
          description: 'ブランド名・商品名・ID・スラッグの部分一致検索語（例: モグワン, カナガン, ロイヤルカナン）',
        },
        lifeStage: {
          type: 'string',
          description: '対象ライフステージの部分一致（例: 成犬, 成猫, オールステージ, シニア）',
        },
        dietOnly: {
          type: 'boolean',
          description: 'true の場合、ダイエット/体重管理向けフードのみ返す',
        },
        limit: {
          type: 'number',
          description: '最大取得件数（省略時 10、最大 30）',
        },
      },
    },
    annotations: { readOnlyHint: true },
    execute: function (args) {
      const input = args && typeof args === 'object' ? args : {};
      const species = ['dog', 'cat', 'all'].includes(input.species) ? input.species : 'all';
      const query = typeof input.query === 'string' ? input.query.trim().toLowerCase() : '';
      const lifeStage =
        typeof input.lifeStage === 'string' ? input.lifeStage.trim().toLowerCase() : '';
      const dietOnly = Boolean(input.dietOnly);
      const limitRaw = Number(input.limit);
      const limit = Number.isFinite(limitRaw) && limitRaw > 0 ? Math.min(30, Math.floor(limitRaw)) : 10;

      const pool =
        species === 'dog'
          ? DATA.foods
          : species === 'cat'
            ? DATA.catFoods
            : DATA.foods.concat(DATA.catFoods);

      const matches = pool.filter((f) => {
        if (dietOnly && !f.diet) return false;
        if (lifeStage && !String(f.life_stage).toLowerCase().includes(lifeStage)) return false;
        if (query) {
          const hay = [f.brand, f.product, f.id, f.slug].join(' ').toLowerCase();
          if (!hay.includes(query)) return false;
        }
        return true;
      });

      return textResult({
        totalMatched: matches.length,
        items: matches.slice(0, limit),
      });
    },
  });

  mc.registerTool({
    name: 'search_pet_breeds',
    description:
      'しっぽごはん計算機に登録された犬種・猫種ガイドを検索し、標準体重範囲（kg）、体格区分、ガイド要約、詳細ページURLを返します。',
    inputSchema: {
      type: 'object',
      properties: {
        species: {
          type: 'string',
          enum: ['all', 'dog', 'cat'],
          description: '動物種フィルタ（省略時は all）',
        },
        query: {
          type: 'string',
          description: '犬種名・猫種名・IDの部分一致検索語（例: トイプードル, 柴犬, スコティッシュ）',
        },
        size: {
          type: 'string',
          description: '体格区分の部分一致（例: 超小型犬, 小型犬, 中型犬, 大型犬）',
        },
        limit: {
          type: 'number',
          description: '最大取得件数（省略時 10、最大 30）',
        },
      },
    },
    annotations: { readOnlyHint: true },
    execute: function (args) {
      const input = args && typeof args === 'object' ? args : {};
      const species = ['dog', 'cat', 'all'].includes(input.species) ? input.species : 'all';
      const query = typeof input.query === 'string' ? input.query.trim().toLowerCase() : '';
      const size = typeof input.size === 'string' ? input.size.trim().toLowerCase() : '';
      const limitRaw = Number(input.limit);
      const limit = Number.isFinite(limitRaw) && limitRaw > 0 ? Math.min(30, Math.floor(limitRaw)) : 10;

      const pool =
        species === 'dog'
          ? DATA.breeds
          : species === 'cat'
            ? DATA.catBreeds
            : DATA.breeds.concat(DATA.catBreeds);

      const matches = pool.filter((b) => {
        if (size && !String(b.size || '').toLowerCase().includes(size)) return false;
        if (query) {
          const hay = [b.name, b.id, b.guideSummary || ''].join(' ').toLowerCase();
          if (!hay.includes(query)) return false;
        }
        return true;
      });

      return textResult({
        totalMatched: matches.length,
        items: matches.slice(0, limit),
      });
    },
  });
})();
`;
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
