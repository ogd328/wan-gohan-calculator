import React from 'react';
import { ExternalLink, ShoppingBag } from 'lucide-react';
import { SITE_CONFIG } from '../config/site';
import { getFoodAffiliateLinks } from '../lib/affiliate';
import type { FoodItem } from '../types/dog';

interface AffiliateLinksProps {
  food: FoodItem;
  variant?: 'inline' | 'card';
  showPrBadge?: boolean;
  className?: string;
}

const PROVIDER_STYLE: Record<
  'custom' | 'amazon' | 'rakuten' | 'yahoo',
  string
> = {
  custom:
    'border-accent bg-accent text-white hover:bg-accent-hover shadow-sm shadow-accent/20',
  amazon:
    'border-[#E7C697] bg-[#FFF8ED] text-[#8B4B00] hover:border-[#D99B38] hover:bg-[#FFF1DB]',
  rakuten:
    'border-[#F0B9B9] bg-[#FFF4F4] text-[#A12323] hover:border-[#D96B6B] hover:bg-[#FFE9E9]',
  yahoo:
    'border-[#B9D5F2] bg-[#F2F8FF] text-[#1D548E] hover:border-[#6BA3DE] hover:bg-[#E5F1FF]',
};

export const AffiliateLinks: React.FC<AffiliateLinksProps> = ({
  food,
  variant = 'inline',
  showPrBadge = true,
  className = '',
}) => {
  if (!SITE_CONFIG.affiliate.enabled) {
    return null;
  }

  const links = getFoodAffiliateLinks(food);

  if (variant === 'card') {
    return (
      <div
        className={`rounded-2xl border border-line bg-surface-soft/70 p-4 no-print ${className}`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-xs font-bold text-ink">
            <ShoppingBag className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
            <span>このフードの価格・在庫を見る</span>
          </div>
          {showPrBadge && (
            <span className="inline-flex items-center rounded-md border border-line bg-surface px-1.5 py-0.5 text-[10px] font-bold text-ink-mute">
              PR・広告
            </span>
          )}
        </div>

        <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
          {links.map((item) => (
            <a
              key={item.provider}
              href={item.url}
              target="_blank"
              rel="sponsored noopener noreferrer"
              className={`inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition-colors ${PROVIDER_STYLE[item.provider]} ${
                item.provider === 'custom' ? 'sm:col-span-3' : ''
              }`}
            >
              {item.badge && (
                <span className="rounded bg-white/25 px-1.5 py-0.5 text-[10px] font-extrabold">
                  {item.badge}
                </span>
              )}
              <span>{item.label}</span>
              <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
            </a>
          ))}
        </div>

        {links.some((item) => Boolean(item.pixelUrl)) && (
          <div className="sr-only" aria-hidden="true">
            {links.map((item) =>
              item.pixelUrl ? (
                <img
                  key={`${item.provider}-px`}
                  src={item.pixelUrl}
                  alt=""
                  width={1}
                  height={1}
                  className="pointer-events-none h-px w-px border-0 opacity-0"
                  loading="lazy"
                />
              ) : null
            )}
          </div>
        )}

        {showPrBadge && (
          <p className="mt-2.5 text-[10.5px] leading-relaxed text-ink-mute">
            ※上記の外部ショップリンクはアフィリエイト広告（PR）を含みます。内容量や価格は各販売店ページでご確認ください。
          </p>
        )}
      </div>
    );
  }

  return (
    <div className={`flex flex-wrap items-center gap-1.5 no-print ${className}`}>
      {showPrBadge && (
        <span className="inline-flex items-center rounded border border-line bg-surface px-1.5 py-0.5 text-[10px] font-bold text-ink-mute">
          PR
        </span>
      )}
      {links.map((item) => (
        <a
          key={item.provider}
          href={item.url}
          target="_blank"
          rel="sponsored noopener noreferrer"
          className={`inline-flex min-h-[30px] items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-bold transition-colors whitespace-nowrap ${PROVIDER_STYLE[item.provider]}`}
        >
          <span>{item.label}</span>
          <ExternalLink className="h-2.5 w-2.5 shrink-0" aria-hidden="true" />
        </a>
      ))}
      {links.map((item) =>
        item.pixelUrl ? (
          <img
            key={`${item.provider}-px`}
            src={item.pixelUrl}
            alt=""
            width={1}
            height={1}
            className="pointer-events-none h-px w-px border-0 opacity-0"
            loading="lazy"
          />
        ) : null
      )}
    </div>
  );
};
