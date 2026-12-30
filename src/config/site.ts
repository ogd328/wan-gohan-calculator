export interface CustomAffiliateLink {
  label: string;
  url: string;
  pixelUrl?: string;
  badge?: string;
}

function readEnv(key: string): string {
  const metaEnv = (import.meta as unknown as { env?: Record<string, string | undefined> }).env;
  if (metaEnv && typeof metaEnv[key] === 'string') {
    return metaEnv[key]!.trim();
  }
  const procEnv = (
    globalThis as unknown as {
      process?: { env?: Record<string, string | undefined> };
    }
  ).process?.env;
  if (procEnv && typeof procEnv[key] === 'string') {
    return procEnv[key]!.trim();
  }
  return '';
}

const rawOperator = readEnv('VITE_OPERATOR_NAME');
const normalizedOperator =
  !rawOperator || rawOperator.includes('運営事務局')
    ? 'しっぽごはん計算機（個人運営）'
    : rawOperator;

export const SITE_CONFIG = {
  siteName: 'しっぽごはん計算機',
  siteUrl: readEnv('VITE_SITE_URL') || 'https://shippogohan.com',
  operatorName: normalizedOperator,
  contactEmail: readEnv('VITE_CONTACT_EMAIL') || 'info@shippogohan.com',
  contactFormUrl: readEnv('VITE_CONTACT_FORM_URL'),
  detailPagesEnabled: readEnv('VITE_DETAIL_PAGES_ENABLED').toLowerCase() === 'true',
  adsense: {
    clientId: readEnv('VITE_ADSENSE_CLIENT_ID'),
    pubId: readEnv('VITE_ADSENSE_PUB_ID'),
    slots: {
      topBelowHero: readEnv('VITE_ADSENSE_SLOT_TOP'),
      midContent: readEnv('VITE_ADSENSE_SLOT_MID'),
      sidebarResult: readEnv('VITE_ADSENSE_SLOT_SIDEBAR'),
      articleInfeed: readEnv('VITE_ADSENSE_SLOT_ARTICLE'),
    },
  },
  affiliate: {
    enabled: readEnv('VITE_AFFILIATES_ENABLED').toLowerCase() !== 'false',
    amazonAssociateTag: readEnv('VITE_AMAZON_TAG'),
    rakutenAffiliateId: readEnv('VITE_RAKUTEN_ID'),
    yahooSid: readEnv('VITE_YAHOO_SID'),
    yahooPid: readEnv('VITE_YAHOO_PID'),
  },
  gaId: readEnv('VITE_GA_ID'),
} as const;

export type AdSlotKey = keyof typeof SITE_CONFIG.adsense.slots;

export function getSiteUrl(): string {
  if (SITE_CONFIG.siteUrl) {
    return SITE_CONFIG.siteUrl.replace(/\/+$/, '');
  }
  if (typeof window !== 'undefined' && window.location?.origin) {
    return window.location.origin.replace(/\/+$/, '');
  }
  return '';
}

/**
 * ASP（A8.net / もしもアフィリエイト / afb 等）で提携した
 * 個別ペットフード公式通販・定期便の直リンクを foodId ごとに設定できます。
 * 例:
 *   'food-22': {
 *     label: '公式サイト（定期コース）',
 *     url: 'https://px.a8.net/...',
 *     badge: '公式',
 *   },
 */
export const CUSTOM_FOOD_AFFILIATE_LINKS: Record<string, CustomAffiliateLink> = {
  'food-22': {
    label: '公式サイト（定期コース）を見る',
    url: 'https://px.a8.net/svt/ejp?a8mat=4BIHVG+JNBQQ+3J8+64JDWI',
    pixelUrl: 'https://www10.a8.net/0.gif?a8mat=4BIHVG+JNBQQ+3J8+64JDWI',
    badge: '公式',
  },
  'food-40': {
    label: '公式サイト（定期コース）を見る',
    url: 'https://px.a8.net/svt/ejp?a8mat=4BIHVG+K8RCI+3J8+4ASX02',
    pixelUrl: 'https://www10.a8.net/0.gif?a8mat=4BIHVG+K8RCI+3J8+4ASX02',
    badge: '公式',
  },
  'cat-food-2': {
    label: '公式サイト（定期コース）を見る',
    url: 'https://px.a8.net/svt/ejp?a8mat=4BIHVG+JNBQQ+3J8+64LBCI',
    pixelUrl: 'https://www14.a8.net/0.gif?a8mat=4BIHVG+JNBQQ+3J8+64LBCI',
    badge: '公式',
  },
};
