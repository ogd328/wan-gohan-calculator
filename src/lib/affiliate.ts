import { CUSTOM_FOOD_AFFILIATE_LINKS, SITE_CONFIG } from '../config/site';
import type { FoodItem } from '../types/dog';

export interface AffiliateLinkItem {
  provider: 'custom' | 'amazon' | 'rakuten' | 'yahoo';
  label: string;
  url: string;
  pixelUrl?: string;
  badge?: string;
}

export function getAmazonSearchUrl(keyword: string): string {
  const encoded = encodeURIComponent(keyword.trim());
  const base = `https://www.amazon.co.jp/s?k=${encoded}`;
  const tag = SITE_CONFIG.affiliate.amazonAssociateTag;
  return tag ? `${base}&tag=${encodeURIComponent(tag)}` : base;
}

export function getRakutenSearchUrl(keyword: string): string {
  const encodedKeyword = encodeURIComponent(keyword.trim());
  const searchUrl = `https://search.rakuten.co.jp/search/mall/${encodedKeyword}/`;
  const rakutenId = SITE_CONFIG.affiliate.rakutenAffiliateId;
  if (!rakutenId) return searchUrl;
  const encodedUrl = encodeURIComponent(searchUrl);
  return `https://hb.afl.rakuten.co.jp/hgc/${encodeURIComponent(
    rakutenId
  )}/?pc=${encodedUrl}&m=${encodedUrl}`;
}

export function getYahooSearchUrl(keyword: string): string {
  const encodedKeyword = encodeURIComponent(keyword.trim());
  const searchUrl = `https://shopping.yahoo.co.jp/search?p=${encodedKeyword}`;
  const { yahooSid, yahooPid } = SITE_CONFIG.affiliate;
  if (!yahooSid || !yahooPid) return searchUrl;
  return `https://ck.jp.ap.valuecommerce.com/servlet/referral?sid=${encodeURIComponent(
    yahooSid
  )}&pid=${encodeURIComponent(yahooPid)}&vc_url=${encodeURIComponent(searchUrl)}`;
}

export function getFoodAffiliateLinks(food: FoodItem): AffiliateLinkItem[] {
  const keyword = food.searchKeyword || `${food.brand} ${food.product}`;
  const links: AffiliateLinkItem[] = [];

  const custom = CUSTOM_FOOD_AFFILIATE_LINKS[food.id];
  if (custom && custom.url) {
    links.push({
      provider: 'custom',
      label: custom.label,
      url: custom.url,
      pixelUrl: custom.pixelUrl,
      badge: custom.badge || '公式',
    });
  }

  links.push(
    {
      provider: 'amazon',
      label: 'Amazonで見る',
      url: getAmazonSearchUrl(keyword),
    },
    {
      provider: 'rakuten',
      label: '楽天市場で見る',
      url: getRakutenSearchUrl(keyword),
    },
    {
      provider: 'yahoo',
      label: 'Yahoo!で見る',
      url: getYahooSearchUrl(keyword),
    }
  );

  return links;
}
