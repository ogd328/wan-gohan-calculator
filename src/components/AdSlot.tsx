import React, { useEffect, useRef } from 'react';
import { SITE_CONFIG, type AdSlotKey } from '../config/site';

interface AdSlotProps {
  slotKey: AdSlotKey;
  format?: 'auto' | 'rectangle' | 'horizontal';
  className?: string;
}

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

const MIN_HEIGHT_CLASS: Record<NonNullable<AdSlotProps['format']>, string> = {
  auto: 'min-h-[100px]',
  horizontal: 'min-h-[96px]',
  rectangle: 'min-h-[250px]',
};

export const AdSlot: React.FC<AdSlotProps> = ({
  slotKey,
  format = 'auto',
  className = '',
}) => {
  const clientId = SITE_CONFIG.adsense.clientId;
  const slotId = SITE_CONFIG.adsense.slots[slotKey];
  const pushedRef = useRef(false);

  const isConfigured = Boolean(clientId && slotId);

  useEffect(() => {
    if (!isConfigured || pushedRef.current || typeof window === 'undefined') return;
    try {
      window.adsbygoogle = window.adsbygoogle || [];
      window.adsbygoogle.push({});
      pushedRef.current = true;
    } catch {
      // AdSense script not ready or blocked by browser extension
    }
  }, [isConfigured, slotId]);

  if (!isConfigured) {
    if (import.meta.env.DEV) {
      return (
        <aside
          aria-label="広告枠プレビュー"
          className={`my-6 rounded-2xl border-2 border-dashed border-line bg-surface-soft/50 px-4 py-5 text-center no-print ${MIN_HEIGHT_CLASS[format]} flex flex-col items-center justify-center ${className}`}
        >
          <span className="text-[10px] font-bold tracking-wider text-ink-mute">
            スポンサーリンク（開発プレビュー：{slotKey}）
          </span>
          <span className="mt-1 text-[11px] text-ink-mute/80">
            AdSense のクライアントIDとスロットIDを設定するとここに広告が表示されます
          </span>
        </aside>
      );
    }
    return null;
  }

  return (
    <aside
      aria-label="スポンサーリンク"
      className={`my-6 rounded-2xl border border-line-subtle bg-surface/70 px-3 py-3 no-print ${className}`}
    >
      <p className="mb-2 text-center text-[10px] font-bold tracking-wider text-ink-mute">
        スポンサーリンク
      </p>
      <div className={`overflow-hidden ${MIN_HEIGHT_CLASS[format]}`}>
        <ins
          className="adsbygoogle block"
          style={{ display: 'block' }}
          data-ad-client={clientId}
          data-ad-slot={slotId}
          data-ad-format={format}
          data-full-width-responsive="true"
        />
      </div>
    </aside>
  );
};
