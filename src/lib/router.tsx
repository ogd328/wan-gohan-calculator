import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { getSiteUrl, SITE_CONFIG } from '../config/site';
import { breedById, getNamedBreeds } from '../data/breeds';
import { catBreedById, getNamedCatBreeds } from '../data/catBreeds';
import { CAT_FOODS, catFoodBySlug } from '../data/catFoods';
import { COLUMNS, columnBySlug } from '../data/columns';
import { foodBySlug, FOODS } from '../data/foods';

export type RouteMatch =
  | { kind: 'home' }
  | { kind: 'breeds' }
  | { kind: 'breed'; breedId: string }
  | { kind: 'foods' }
  | { kind: 'food'; slug: string }
  | { kind: 'cat' }
  | { kind: 'cat-breeds' }
  | { kind: 'cat-breed'; breedId: string }
  | { kind: 'cat-foods' }
  | { kind: 'cat-food'; slug: string }
  | { kind: 'columns' }
  | { kind: 'column'; slug: string }
  | { kind: 'guide' }
  | { kind: 'privacy' }
  | { kind: 'disclaimer' }
  | { kind: 'about' }
  | { kind: 'contact' }
  | { kind: 'notfound' };

export interface PageMeta {
  title: string;
  description: string;
  canonicalPath: string;
  canonicalUrl: string;
  ogType: 'website' | 'article';
  noindex?: boolean;
  nofollow?: boolean;
  jsonLd: Record<string, unknown>[];
}

export function normalizePath(pathname: string): string {
  const clean = pathname.split('?')[0].split('#')[0].trim();
  if (!clean || clean === '/') return '/';
  const withLeading = clean.startsWith('/') ? clean : `/${clean}`;
  return withLeading.endsWith('/') ? withLeading : `${withLeading}/`;
}

export function splitUrl(url: string): { pathname: string; search: string } {
  const hashClean = url.split('#')[0];
  const qIndex = hashClean.indexOf('?');
  if (qIndex === -1) {
    return { pathname: normalizePath(hashClean), search: '' };
  }
  return {
    pathname: normalizePath(hashClean.slice(0, qIndex)),
    search: hashClean.slice(qIndex),
  };
}

export function matchRoute(pathname: string): RouteMatch {
  const normalized = normalizePath(pathname);

  if (normalized === '/') return { kind: 'home' };
  if (normalized === '/breeds/') return { kind: 'breeds' };
  if (normalized === '/foods/') return { kind: 'foods' };
  if (normalized === '/cat/') return { kind: 'cat' };
  if (normalized === '/cat/breeds/') return { kind: 'cat-breeds' };
  if (normalized === '/cat/foods/') return { kind: 'cat-foods' };
  if (normalized === '/columns/') return { kind: 'columns' };
  if (normalized === '/guide/') return { kind: 'guide' };
  if (normalized === '/privacy/') return { kind: 'privacy' };
  if (normalized === '/disclaimer/') return { kind: 'disclaimer' };
  if (normalized === '/about/') return { kind: 'about' };
  if (normalized === '/contact/') return { kind: 'contact' };

  const breedMatch = /^\/breeds\/([^/]+)\/$/.exec(normalized);
  if (breedMatch) {
    const id = decodeURIComponent(breedMatch[1]);
    const breed = breedById(id);
    if (breed && breed.id !== 'other') {
      return { kind: 'breed', breedId: breed.id };
    }
    return { kind: 'notfound' };
  }

  const foodMatch = /^\/foods\/([^/]+)\/$/.exec(normalized);
  if (foodMatch) {
    const slug = decodeURIComponent(foodMatch[1]);
    const food = foodBySlug(slug);
    if (food) {
      return { kind: 'food', slug: food.slug };
    }
    return { kind: 'notfound' };
  }

  const catBreedMatch = /^\/cat\/breeds\/([^/]+)\/$/.exec(normalized);
  if (catBreedMatch) {
    const id = decodeURIComponent(catBreedMatch[1]);
    const cb = catBreedById(id);
    if (cb && cb.id !== 'cat-other') {
      return { kind: 'cat-breed', breedId: cb.id };
    }
    return { kind: 'notfound' };
  }

  const catFoodMatch = /^\/cat\/foods\/([^/]+)\/$/.exec(normalized);
  if (catFoodMatch) {
    const slug = decodeURIComponent(catFoodMatch[1]);
    const cf = catFoodBySlug(slug);
    if (cf) {
      return { kind: 'cat-food', slug: cf.slug };
    }
    return { kind: 'notfound' };
  }

  const columnMatch = /^\/columns\/([^/]+)\/$/.exec(normalized);
  if (columnMatch) {
    const slug = decodeURIComponent(columnMatch[1]);
    const col = columnBySlug(slug);
    if (col) {
      return { kind: 'column', slug: col.slug };
    }
    return { kind: 'notfound' };
  }

  return { kind: 'notfound' };
}

export function getAllStaticRoutes(): string[] {
  const detailEnabled = SITE_CONFIG.detailPagesEnabled;
  return [
    '/',
    '/breeds/',
    ...(detailEnabled ? getNamedBreeds().map((b) => `/breeds/${b.id}/`) : []),
    '/foods/',
    ...(detailEnabled ? FOODS.map((f) => `/foods/${f.slug}/`) : []),
    '/cat/',
    '/cat/breeds/',
    ...(detailEnabled ? getNamedCatBreeds().map((b) => `/cat/breeds/${b.id}/`) : []),
    '/cat/foods/',
    ...(detailEnabled ? CAT_FOODS.map((f) => `/cat/foods/${f.slug}/`) : []),
    '/columns/',
    ...COLUMNS.map((c) => `/columns/${c.slug}/`),
    '/guide/',
    '/privacy/',
    '/disclaimer/',
    '/about/',
    '/contact/',
  ];
}

function makeUrl(path: string): string {
  const siteUrl = getSiteUrl();
  const norm = normalizePath(path);
  return siteUrl ? `${siteUrl}${norm}` : norm;
}

function buildBreadcrumbs(items: { name: string; path: string }[]): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: makeUrl(item.path),
    })),
  };
}

export function getPageMeta(pathname: string): PageMeta {
  const normalized = normalizePath(pathname);
  const match = matchRoute(normalized);
  const siteName = SITE_CONFIG.siteName;

  if (match.kind === 'home') {
    const canonicalUrl = makeUrl('/');
    return {
      title: `${siteName}｜愛犬・愛猫の体重管理とフード・おやつ給与量`,
      description: `犬・猫の犬種/猫種・現在体重・目標体重から1日にあげていいフード量（1〜4回食）・ウェット併用・月額食費・おやつ上限（10%ルール）を計算。市販ドッグフード${FOODS.length}商品・キャットフード${CAT_FOODS.length}商品・多頭飼い対応。`,
      canonicalPath: '/',
      canonicalUrl,
      ogType: 'website',
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: siteName,
          alternateName: 'Shippo-Gohan Calculator',
          url: canonicalUrl,
          applicationCategory: 'LifestyleApplication',
          operatingSystem: 'All',
          inLanguage: 'ja',
          description:
            '愛犬・愛猫の犬種/猫種・現在体重・目標体重から、1日にあげていいフード量・ウェット併用・月額食費・おやつ上限（10%ルール）をWSAVA・AAHA基準で計算し、多頭飼いプロフィール管理と体重グラフ記録ができるWebアプリ。',
          offers: {
            '@type': 'Offer',
            price: '0',
            priceCurrency: 'JPY',
          },
        },
        {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: [
            {
              '@type': 'Question',
              name: '愛犬の1日の適正カロリーはどうやって計算していますか？',
              acceptedAnswer: {
                '@type': 'Answer',
                text: '安静時エネルギー要求量 RER = 70 × 体重(kg)^0.75 を基準に、年齢・避妊去勢・活動量の係数（WSAVA / Ohio State University VMC）を乗算して算出しています。',
              },
            },
            {
              '@type': 'Question',
              name: 'おやつは1日にどれくらいまで与えていいですか？',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'WSAVAの栄養ガイドラインに基づき、1日の総摂取カロリーの10%以内を目安としています。本計算機ではおやつ上限を引いた主食フード量もあわせて算出します。',
              },
            },
            {
              '@type': 'Question',
              name: '安全なダイエット（減量）ペースはどのくらいですか？',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'AAHA 2014 ガイドライン（犬は週1〜2%、猫は週0.5〜2%）を参照し、猫は肝リピドーシス予防のため週0.5〜1%の緩やかな減少を推奨目安としています。',
              },
            },
          ],
        },
      ],
    };
  }

  if (match.kind === 'cat') {
    const canonicalUrl = makeUrl('/cat/');
    return {
      title: `猫のごはん計算機｜愛猫の適正カロリー・キャットフード量・ウェット併用｜${siteName}`,
      description: `愛猫の猫種（16種）・現在体重・目標体重から1日の適正カロリー、キャットフード量（g）、ウェット併用、月額食費、おやつ10%上限を自動計算。市販キャットフード${CAT_FOODS.length}商品・肝リピドーシス安全基準対応。`,
      canonicalPath: '/cat/',
      canonicalUrl,
      ogType: 'website',
      jsonLd: [
        buildBreadcrumbs([
          { name: 'ホーム', path: '/' },
          { name: '猫のごはん計算機', path: '/cat/' },
        ]),
        {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: [
            {
              '@type': 'Question',
              name: '猫の1日の適正カロリーはどうやって計算していますか？',
              acceptedAnswer: {
                '@type': 'Answer',
                text: '安静時エネルギー要求量 RER = 70 × 体重(kg)^0.75 に猫の維持係数（避妊去勢済み成猫 1.2 / 未避妊 1.4 / 子猫 2.0〜2.5 / 高齢猫 1.1）を乗算して算出しています。',
              },
            },
            {
              '@type': 'Question',
              name: '猫のダイエットで気をつけることは何ですか？',
              acceptedAnswer: {
                '@type': 'Answer',
                text: '猫の急激な減量や絶食は肝リピドーシス（脂肪肝）のリスクがあるため危険です。週0.5〜1%の緩やかな減量ペースを守り、1〜2日以上食べないときは動物病院を受診してください。',
              },
            },
          ],
        },
      ],
    };
  }

  if (match.kind === 'breeds') {
    const canonicalUrl = makeUrl('/breeds/');
    return {
      title: `犬種別ごはん量・適正カロリー早見表（全24犬種）｜${siteName}`,
      description:
        'トイプードル・チワワ・柴犬・ダックスフンドなど人気24犬種の標準体重・1日の必要カロリー・フード量の目安をサイズ別に一覧比較できます。',
      canonicalPath: '/breeds/',
      canonicalUrl,
      ogType: 'article',
      jsonLd: [
        buildBreadcrumbs([
          { name: 'ホーム', path: '/' },
          { name: '犬種別ごはん量目安', path: '/breeds/' },
        ]),
      ],
    };
  }

  if (match.kind === 'breed') {
    const breed = breedById(match.breedId)!;
    const path = `/breeds/${breed.id}/`;
    const canonicalUrl = makeUrl(path);
    const weightRange =
      breed.min !== null && breed.max !== null
        ? breed.min === breed.max
          ? `約${breed.min}kg`
          : `約${breed.min}〜${breed.max}kg`
        : '';
    return {
      title: `${breed.name}のごはん量・カロリー目安と体重管理｜${siteName}`,
      description: `${breed.name}（成犬目安 ${weightRange}・${breed.size ?? ''}）の子犬・成犬・シニア・減量期ごとの1日カロリー、フード量（g）、おやつ上限、体重管理のコツを解説。`,
      canonicalPath: path,
      canonicalUrl,
      ogType: 'article',
      noindex: true,
      jsonLd: [
        buildBreadcrumbs([
          { name: 'ホーム', path: '/' },
          { name: '犬種別ごはん量目安', path: '/breeds/' },
          { name: breed.name, path },
        ]),
        {
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: `${breed.name}のごはん量・カロリー目安と体重管理ガイド`,
          inLanguage: 'ja',
          mainEntityOfPage: canonicalUrl,
          author: { '@type': 'Organization', name: SITE_CONFIG.operatorName },
        },
      ],
    };
  }

  if (match.kind === 'cat-breeds') {
    const canonicalUrl = makeUrl('/cat/breeds/');
    return {
      title: `猫種別ごはん量・適正カロリー早見表（全16猫種）｜${siteName}`,
      description:
        '日本猫・スコティッシュフォールド・マンチカン・アメリカンショートヘア・ラグドールなど人気16猫種の標準体重・1日の必要カロリー・フード量目安を一覧比較できます。',
      canonicalPath: '/cat/breeds/',
      canonicalUrl,
      ogType: 'article',
      jsonLd: [
        buildBreadcrumbs([
          { name: 'ホーム', path: '/' },
          { name: '猫のごはん計算機', path: '/cat/' },
          { name: '猫種別ごはん量目安', path: '/cat/breeds/' },
        ]),
      ],
    };
  }

  if (match.kind === 'cat-breed') {
    const cb = catBreedById(match.breedId)!;
    const path = `/cat/breeds/${cb.id}/`;
    const canonicalUrl = makeUrl(path);
    const weightRange =
      cb.min !== null && cb.max !== null ? `約${cb.min}〜${cb.max}kg` : '';
    return {
      title: `${cb.name}のごはん量・カロリー目安と体重管理｜${siteName}`,
      description: `${cb.name}（成猫目安 ${weightRange}）の子猫・成猫・高齢猫・減量期ごとの1日カロリー、キャットフード量（g）、おやつ上限、体重管理のポイントを解説。`,
      canonicalPath: path,
      canonicalUrl,
      ogType: 'article',
      noindex: true,
      jsonLd: [
        buildBreadcrumbs([
          { name: 'ホーム', path: '/' },
          { name: '猫のごはん計算機', path: '/cat/' },
          { name: '猫種別ごはん量目安', path: '/cat/breeds/' },
          { name: cb.name, path },
        ]),
        {
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: `${cb.name}のごはん量・カロリー目安と体重管理ガイド`,
          inLanguage: 'ja',
          mainEntityOfPage: canonicalUrl,
          author: { '@type': 'Organization', name: SITE_CONFIG.operatorName },
        },
      ],
    };
  }

  if (match.kind === 'foods') {
    const canonicalUrl = makeUrl('/foods/');
    return {
      title: `市販ドッグフード一覧・カロリー比較（${FOODS.length}商品）｜${siteName}`,
      description: `モグワン・このこのごはん・ミシュワン・うまか・ココグルメ・ロイヤルカナン・ピュリナなど市販${FOODS.length}商品の100gあたりカロリー、サイズ・年齢適性、ダイエット向けフードを比較できます。`,
      canonicalPath: '/foods/',
      canonicalUrl,
      ogType: 'article',
      jsonLd: [
        buildBreadcrumbs([
          { name: 'ホーム', path: '/' },
          { name: '市販ドッグフード一覧', path: '/foods/' },
        ]),
      ],
    };
  }

  if (match.kind === 'food') {
    const food = foodBySlug(match.slug)!;
    const path = `/foods/${food.slug}/`;
    const canonicalUrl = makeUrl(path);
    return {
      title: `${food.brand} ${food.product}の給与量計算・カロリー（${food.kcal_per_100g}kcal/100g）｜${siteName}`,
      description: `${food.brand}「${food.product}」（${food.kcal_per_100g}kcal/100g・${food.size}・${food.life_stage}）の体重別1日給与量（g）、1回量、1kgあたりの持ち日数を早見表で確認できます。`,
      canonicalPath: path,
      canonicalUrl,
      ogType: 'article',
      noindex: true,
      jsonLd: [
        buildBreadcrumbs([
          { name: 'ホーム', path: '/' },
          { name: '市販ドッグフード一覧', path: '/foods/' },
          { name: `${food.brand} ${food.product}`, path },
        ]),
        {
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: `${food.brand} ${food.product}の給与量計算・カロリー目安`,
          inLanguage: 'ja',
          mainEntityOfPage: canonicalUrl,
          author: { '@type': 'Organization', name: SITE_CONFIG.operatorName },
        },
      ],
    };
  }

  if (match.kind === 'cat-foods') {
    const canonicalUrl = makeUrl('/cat/foods/');
    return {
      title: `市販キャットフード一覧・カロリー比較（${CAT_FOODS.length}商品）｜${siteName}`,
      description: `モグニャン・カナガン・ジャガー・グランツ・犬猫生活・ロイヤルカナン・ピュリナワン・ヒルズ・ニュートロなど人気${CAT_FOODS.length}商品の100gあたりカロリーと給与量目安を比較できます。`,
      canonicalPath: '/cat/foods/',
      canonicalUrl,
      ogType: 'article',
      jsonLd: [
        buildBreadcrumbs([
          { name: 'ホーム', path: '/' },
          { name: '猫のごはん計算機', path: '/cat/' },
          { name: '市販キャットフード一覧', path: '/cat/foods/' },
        ]),
      ],
    };
  }

  if (match.kind === 'cat-food') {
    const food = catFoodBySlug(match.slug)!;
    const path = `/cat/foods/${food.slug}/`;
    const canonicalUrl = makeUrl(path);
    return {
      title: `${food.brand} ${food.product}の給与量計算・カロリー（${food.kcal_per_100g}kcal/100g）｜${siteName}`,
      description: `${food.brand}「${food.product}」（${food.kcal_per_100g}kcal/100g・${food.life_stage}）の体重別1日給与量（g）、1回量、1kgあたりの持ち日数を早見表で確認できます。`,
      canonicalPath: path,
      canonicalUrl,
      ogType: 'article',
      noindex: true,
      jsonLd: [
        buildBreadcrumbs([
          { name: 'ホーム', path: '/' },
          { name: '猫のごはん計算機', path: '/cat/' },
          { name: '市販キャットフード一覧', path: '/cat/foods/' },
          { name: `${food.brand} ${food.product}`, path },
        ]),
        {
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: `${food.brand} ${food.product}の給与量計算・カロリー目安`,
          inLanguage: 'ja',
          mainEntityOfPage: canonicalUrl,
          author: { '@type': 'Organization', name: SITE_CONFIG.operatorName },
        },
      ],
    };
  }

  if (match.kind === 'columns') {
    const canonicalUrl = makeUrl('/columns/');
    return {
      title: `犬・猫のごはん量・ダイエット解説コラム一覧（全${COLUMNS.length}記事）｜${siteName}`,
      description:
        '愛犬・愛猫の安全なダイエットペース、肝リピドーシス予防、おやつ10%ルール、ドライ×ウェット併用計算、BCS判定など獣医栄養ガイドラインに基づく食事管理コラムを一覧で掲載。',
      canonicalPath: '/columns/',
      canonicalUrl,
      ogType: 'website',
      jsonLd: [
        buildBreadcrumbs([
          { name: 'ホーム', path: '/' },
          { name: '食事・体重管理コラム一覧', path: '/columns/' },
        ]),
      ],
    };
  }

  if (match.kind === 'column') {
    const article = columnBySlug(match.slug)!;
    const path = `/columns/${article.slug}/`;
    const canonicalUrl = makeUrl(path);
    return {
      title: `${article.title}｜${siteName}`,
      description: article.summary,
      canonicalPath: path,
      canonicalUrl,
      ogType: 'article',
      jsonLd: [
        buildBreadcrumbs([
          { name: 'ホーム', path: '/' },
          { name: '食事・体重管理コラム一覧', path: '/columns/' },
          { name: article.shortTitle, path },
        ]),
        {
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: article.title,
          description: article.summary,
          ...(article.heroImage
            ? { image: `${getSiteUrl()}${article.heroImage.src}` }
            : {}),
          datePublished: article.publishedAt,
          dateModified: article.updatedAt,
          inLanguage: 'ja',
          mainEntityOfPage: canonicalUrl,
          author: { '@type': 'Organization', name: SITE_CONFIG.operatorName },
          publisher: { '@type': 'Organization', name: siteName },
        },
        ...(article.faqs.length > 0
          ? [
              {
                '@context': 'https://schema.org',
                '@type': 'FAQPage',
                mainEntity: article.faqs.map((faq) => ({
                  '@type': 'Question',
                  name: faq.q,
                  acceptedAnswer: {
                    '@type': 'Answer',
                    text: faq.a,
                  },
                })),
              },
            ]
          : []),
      ],
    };
  }

  if (match.kind === 'guide') {
    const canonicalUrl = makeUrl('/guide/');
    return {
      title: `犬・猫のカロリー計算とフード量の決め方ガイド（RER/DER・おやつ10%・減量法）｜${siteName}`,
      description:
        '愛犬・愛猫に必要な1日カロリーの計算式（RER・DER）、フードのグラム換算、おやつ10%ルール、安全な減量ペース、7〜10日間のフード切り替え手順をわかりやすく解説します。',
      canonicalPath: '/guide/',
      canonicalUrl,
      ogType: 'article',
      jsonLd: [
        buildBreadcrumbs([
          { name: 'ホーム', path: '/' },
          { name: 'カロリー計算ガイド', path: '/guide/' },
        ]),
        {
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: '犬・猫のカロリー計算とフード量の決め方完全ガイド',
          inLanguage: 'ja',
          mainEntityOfPage: canonicalUrl,
          author: { '@type': 'Organization', name: SITE_CONFIG.operatorName },
        },
      ],
    };
  }

  const staticPageMap: Record<
    'privacy' | 'disclaimer' | 'about' | 'contact',
    { title: string; desc: string }
  > = {
    privacy: {
      title: `プライバシーポリシー｜${siteName}`,
      desc: `${siteName}におけるローカル保存データ（localStorage）、Google AdSense広告配信、アフィリエイトプログラム、アクセス解析の取り扱いについて。`,
    },
    disclaimer: {
      title: `免責事項・広告（PR）表記｜${siteName}`,
      desc: `${siteName}の計算結果の取り扱い、獣医療上の免責事項、景品表示法（ステマ規制）に基づくアフィリエイト広告（PR）表記ポリシー。`,
    },
    about: {
      title: `運営者情報｜${siteName}`,
      desc: `${siteName}の運営者情報、サイトの目的、栄養計算・フードデータの確認方針について。`,
    },
    contact: {
      title: `お問い合わせ｜${siteName}`,
      desc: `${siteName}へのフードデータ修正依頼、掲載リクエスト、広告・運営に関するお問い合わせ窓口。`,
    },
  };

  if (
    match.kind === 'privacy' ||
    match.kind === 'disclaimer' ||
    match.kind === 'about' ||
    match.kind === 'contact'
  ) {
    const info = staticPageMap[match.kind];
    const canonicalUrl = makeUrl(normalized);
    return {
      title: info.title,
      description: info.desc,
      canonicalPath: normalized,
      canonicalUrl,
      ogType: 'article',
      jsonLd: [
        buildBreadcrumbs([
          { name: 'ホーム', path: '/' },
          { name: info.title.split('｜')[0], path: normalized },
        ]),
      ],
    };
  }

  return {
    title: `ページが見つかりません｜${siteName}`,
    description: 'お探しのページは見つかりませんでした。トップページから愛犬・愛猫のごはん量を計算できます。',
    canonicalPath: '/404/',
    canonicalUrl: makeUrl('/404/'),
    ogType: 'website',
    noindex: true,
    nofollow: true,
    jsonLd: [],
  };
}

interface RouterContextValue {
  pathname: string;
  search: string;
  match: RouteMatch;
  navigate: (to: string) => void;
}

const RouterContext = createContext<RouterContextValue>({
  pathname: '/',
  search: '',
  match: { kind: 'home' },
  navigate: () => {},
});

function updateClientHeadMeta(pathname: string): void {
  if (typeof document === 'undefined') return;
  const meta = getPageMeta(pathname);
  document.title = meta.title;

  const setMeta = (selector: string, attr: 'name' | 'property', key: string, content: string) => {
    let el = document.querySelector<HTMLMetaElement>(selector);
    if (!el) {
      el = document.createElement('meta');
      el.setAttribute(attr, key);
      document.head.appendChild(el);
    }
    el.content = content;
  };

  setMeta('meta[name="description"]', 'name', 'description', meta.description);
  setMeta('meta[property="og:title"]', 'property', 'og:title', meta.title);
  setMeta('meta[property="og:description"]', 'property', 'og:description', meta.description);
  setMeta('meta[property="og:type"]', 'property', 'og:type', meta.ogType);
  setMeta('meta[name="twitter:title"]', 'name', 'twitter:title', meta.title);
  setMeta('meta[name="twitter:description"]', 'name', 'twitter:description', meta.description);

  const canonicalHref = meta.canonicalUrl.startsWith('http')
    ? meta.canonicalUrl
    : window.location.origin + meta.canonicalPath;

  let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!canonical) {
    canonical = document.createElement('link');
    canonical.rel = 'canonical';
    document.head.appendChild(canonical);
  }
  canonical.href = canonicalHref;

  setMeta('meta[property="og:url"]', 'property', 'og:url', canonicalHref);

  const robotsEl = document.querySelector<HTMLMetaElement>('meta[name="robots"]');
  if (meta.noindex) {
    setMeta('meta[name="robots"]', 'name', 'robots', meta.nofollow ? 'noindex, nofollow' : 'noindex, follow');
  } else if (robotsEl) {
    robotsEl.remove();
  }
}

interface RouterProviderProps {
  initialPath?: string;
  initialSearch?: string;
  children: React.ReactNode;
}

export const RouterProvider: React.FC<RouterProviderProps> = ({
  initialPath = '/',
  initialSearch = '',
  children,
}) => {
  const [locationState, setLocationState] = useState<{ pathname: string; search: string }>(() => {
    if (typeof window !== 'undefined') {
      return {
        pathname: normalizePath(window.location.pathname),
        search: window.location.search || '',
      };
    }
    return {
      pathname: normalizePath(initialPath),
      search: initialSearch,
    };
  });

  useEffect(() => {
    const onPopState = () => {
      const nextPath = normalizePath(window.location.pathname);
      setLocationState({
        pathname: nextPath,
        search: window.location.search || '',
      });
      updateClientHeadMeta(nextPath);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((to: string) => {
    if (typeof window === 'undefined') return;
    if (to.startsWith('#')) {
      const id = to.slice(1);
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
      return;
    }

    const hashIdx = to.indexOf('#');
    const hash = hashIdx >= 0 ? to.slice(hashIdx) : '';
    const { pathname, search } = splitUrl(to);
    const nextFullUrl = `${pathname}${search}${hash}`;

    window.history.pushState({}, '', nextFullUrl);
    setLocationState({ pathname, search });
    updateClientHeadMeta(pathname);

    if (hash) {
      window.setTimeout(() => {
        document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth' });
      }, 40);
    } else {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, []);

  const match = useMemo(() => matchRoute(locationState.pathname), [locationState.pathname]);

  const value = useMemo<RouterContextValue>(
    () => ({
      pathname: locationState.pathname,
      search: locationState.search,
      match,
      navigate,
    }),
    [locationState.pathname, locationState.search, match, navigate]
  );

  return <RouterContext.Provider value={value}>{children}</RouterContext.Provider>;
};

export function useRouter(): RouterContextValue {
  return useContext(RouterContext);
}

export function useNavigate(): (to: string) => void {
  return useContext(RouterContext).navigate;
}

interface AppLinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  to: string;
}

export const AppLink: React.FC<AppLinkProps> = ({ to, onClick, children, ...rest }) => {
  const { navigate } = useRouter();

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (onClick) onClick(e);
    if (
      e.defaultPrevented ||
      e.button !== 0 ||
      e.metaKey ||
      e.ctrlKey ||
      e.shiftKey ||
      e.altKey ||
      rest.target === '_blank'
    ) {
      return;
    }
    e.preventDefault();
    navigate(to);
  };

  return (
    <a href={to} onClick={handleClick} {...rest}>
      {children}
    </a>
  );
};
