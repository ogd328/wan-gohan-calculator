import React from 'react';
import { PWAInstallButton } from './PWAInstallButton';

interface TopBarProps {
  onCopyFallback: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({ onCopyFallback }) => {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-surface/88 backdrop-blur-md no-print">
      <div className="mx-auto flex h-16 max-w-[1160px] items-center justify-between gap-8 px-4 sm:px-6">
        <a
          href="#top"
          className="font-display text-lg font-extrabold tracking-tight text-ink whitespace-nowrap shrink-0"
        >
          わんごはん<span className="text-accent">計算機</span>
        </a>

        <nav
          aria-label="ページ内メニュー"
          className="hidden items-center gap-7 text-sm font-bold text-ink-soft md:flex"
        >
          <a
            href="#dog-section"
            className="whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-accent hover:underline underline-offset-8 decoration-2"
          >
            愛犬情報
          </a>
          <a
            href="#food-section"
            className="whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-accent hover:underline underline-offset-8 decoration-2"
          >
            フード
          </a>
          <a
            href="#treat-section"
            className="whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-accent hover:underline underline-offset-8 decoration-2"
          >
            おやつ
          </a>
          <a
            href="#log-section"
            className="whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-accent hover:underline underline-offset-8 decoration-2"
          >
            体重きろく
          </a>
        </nav>

        <div className="shrink-0">
          <PWAInstallButton
            onInstalledFallbackClick={onCopyFallback}
            fallbackLabel="結果をコピー"
          />
        </div>
      </div>
    </header>
  );
};
