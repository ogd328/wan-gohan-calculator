import React, { useState } from 'react';
import { Download, Share, PlusSquare, X, Check } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  onInstalledFallbackClick?: () => void;
  fallbackLabel?: string;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  onInstalledFallbackClick,
  fallbackLabel = '結果をコピー',
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    if (!onInstalledFallbackClick) return null;
    return (
      <button
        type="button"
        onClick={onInstalledFallbackClick}
        className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl bg-accent px-4 py-2 text-xs font-bold text-white shadow-sm shadow-accent/20 transition-all duration-150 hover:bg-accent-hover active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer"
      >
        <Check className="h-3.5 w-3.5" aria-hidden="true" />
        {fallbackLabel}
      </button>
    );
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    setShowGuide(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl bg-accent px-4 py-2 text-xs font-bold text-white shadow-sm shadow-accent/20 transition-all duration-150 hover:bg-accent-hover active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer"
      >
        <Download className="h-3.5 w-3.5" aria-hidden="true" />
        ホームに追加
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/45 p-4 backdrop-blur-xs no-print"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-guide-title"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="w-full max-w-md rounded-3xl border border-line bg-surface p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3
                  id="pwa-guide-title"
                  className="font-display text-lg font-extrabold text-ink"
                >
                  ホーム画面に追加して使う
                </h3>
                <p className="mt-1 text-xs text-ink-soft">
                  アプリのようにすぐ開けて、オフラインでも計算・体重記録が使えます。
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="flex h-10 w-10 items-center justify-center rounded-xl text-ink-mute transition-colors hover:bg-surface-soft hover:text-ink cursor-pointer"
                aria-label="閉じる"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {isIOS ? (
              <ol className="mt-5 space-y-3 border-t border-line pt-5 text-sm text-ink">
                <li className="flex items-start gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent-soft font-numeral text-xs font-bold text-accent-deep">
                    1
                  </span>
                  <span>
                    Safari下部の <Share className="mx-0.5 inline h-4 w-4 text-accent" />{' '}
                    <strong>共有ボタン</strong>をタップします。
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent-soft font-numeral text-xs font-bold text-accent-deep">
                    2
                  </span>
                  <span>
                    メニューから <PlusSquare className="mx-0.5 inline h-4 w-4 text-accent" />{' '}
                    <strong>ホーム画面に追加</strong>を選びます。
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent-soft font-numeral text-xs font-bold text-accent-deep">
                    3
                  </span>
                  <span>
                    右上の<strong>「追加」</strong>をタップすると完了です。
                  </span>
                </li>
              </ol>
            ) : (
              <ol className="mt-5 space-y-3 border-t border-line pt-5 text-sm text-ink">
                <li className="flex items-start gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent-soft font-numeral text-xs font-bold text-accent-deep">
                    1
                  </span>
                  <span>
                    ブラウザのアドレスバー右端、またはメニュー（︙）を開きます。
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent-soft font-numeral text-xs font-bold text-accent-deep">
                    2
                  </span>
                  <span>
                    <strong>「アプリをインストール」</strong>または
                    <strong>「ホーム画面に追加」</strong>を選択してください。
                  </span>
                </li>
              </ol>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-6 w-full min-h-[44px] rounded-xl bg-surface-soft py-2.5 text-sm font-bold text-ink transition-colors hover:bg-line cursor-pointer"
            >
              閉じる
            </button>
          </div>
        </div>
      )}
    </>
  );
};
