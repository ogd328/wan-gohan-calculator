import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { getSiteUrl, SITE_CONFIG } from '../config/site';
import { breedById, getNamedBreeds } from '../data/breeds';
import { foodBySlug, FOODS } from '../data/foods';

export type RouteMatch =
  | { kind: 'home' }
  | { kind: 'breeds' }
  | { kind: 'breed'; breedId: string }
  | { kind: 'foods' }
  | { kind: 'food'; slug: string }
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

  return { kind: 'notfound' };
}

export function getAllStaticRoutes(): string[] {
  const routes: string[] = [
    '/',
    '/breeds/',
    ...getNamedBreeds().map((b) => `/breeds/${b.id}/`),
    '/foods/',
    ...FOODS.map((f) => `/foods/${f.slug}/`),
    '/guide/',
    '/privacy/',
    '/disclaimer/',
    '/about/',
    '/contact/',
  ];
  return routes;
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
      title: `${siteName}｜愛犬の体重管理とフード・おやつ給与量`,
      description:
        '愛犬の犬種（純血種・ミックス犬）・現在体重・目標体重から1日にあげていいフード量（1〜4回食）とおやつ上限（10%ルール）を計算。多頭飼い切替・市販フード32商品検索・体重記録グラフ・オフラインPWA対応。',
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
            '愛犬の犬種（純血種・ミックス犬）・現在体重・目標体重から、1日にあげていいフード量とおやつ上限（10%ルール）をWSAVA・AAHA基準で計算し、多頭飼いプロフィール管理と体重グラフ記録ができるWebアプリ。',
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
                text: 'AAHA 2014 ガイドラインに基づき、現在の体重の週1〜2%の減少を安全な目安としています。急激な減量は体調不良や筋肉量低下につながるため避けてください。',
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

  if (match.kind === 'foods') {
    const canonicalUrl = makeUrl('/foods/');
    return {
      title: `市販ドッグフード一覧・カロリー比較（${FOODS.length}商品）｜${siteName}`,
      description: `ロイヤルカナン・ピュリナ プロプラン・ニュートロ・カナガン・アカナ・プロマネージなど市販${FOODS.length}商品の100gあたりカロリー、サイズ・年齢適性、ダイエット向けフードを比較できます。`,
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

  if (match.kind === 'guide') {
    const canonicalUrl = makeUrl('/guide/');
    return {
      title: `犬のカロリー計算とフード量の決め方ガイド（RER/DER・おやつ10%・減量法）｜${siteName}`,
      description:
        '愛犬に必要な1日カロリーの計算式（RER・DER）、フードのグラム換算、おやつ10%ルール、週1〜2%の安全な減量ペース、7〜10日間のフード切り替え手順をわかりやすく解説します。',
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
          headline: '犬のカロリー計算とフード量の決め方完全ガイド',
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
    description: 'お探しのページは見つかりませんでした。トップページから愛犬のごはん量を計算できます。',
    canonicalPath: '/404/',
    canonicalUrl: makeUrl('/404/'),
    ogType: 'website',
    noindex: true,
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
