import React from 'react';
import { AppLink, useRouter } from '../lib/router';
import { PWAInstallButton } from './PWAInstallButton';

interface TopBarProps {
  onCopyFallback?: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({ onCopyFallback }) => {
  const { pathname } = useRouter();

  const inCat = pathname.startsWith('/cat');
  const navItems = [
    { to: '/', label: '犬の計算機' },
    { to: '/cat/', label: '猫の計算機' },
    { to: inCat ? '/cat/breeds/' : '/breeds/', label: '犬種・猫種' },
    { to: inCat ? '/cat/foods/' : '/foods/', label: 'フード一覧' },
    { to: '/columns/', label: 'コラム' },
    { to: '/guide/', label: '計算ガイド' },
  ] as const;

  const isActive = (to: string) => {
    if (to === '/') return pathname === '/';
    if (to === '/cat/') return pathname === '/cat/';
    if (to === '/breeds/' || to === '/cat/breeds/') {
      return pathname.startsWith('/breeds/') || pathname.startsWith('/cat/breeds/');
    }
    if (to === '/foods/' || to === '/cat/foods/') {
      return pathname.startsWith('/foods/') || pathname.startsWith('/cat/foods/');
    }
    return pathname === to || pathname.startsWith(to);
  };

  const isCalcPage = pathname === '/' || pathname === '/cat/';

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-surface/90 backdrop-blur-md no-print">
      <div className="mx-auto flex h-16 max-w-[1160px] items-center justify-between gap-4 px-4 sm:px-6">
        <AppLink
          to="/"
          className="font-display text-lg font-extrabold tracking-tight text-ink whitespace-nowrap shrink-0"
        >
          しっぽごはん<span className="text-accent">計算機</span>
        </AppLink>

        <nav
          aria-label="メインナビゲーション"
          className="hidden items-center gap-5 text-sm font-bold md:flex"
        >
          {navItems.map((item) => {
            const active = isActive(item.to);
            return (
              <AppLink
                key={item.label}
                to={item.to}
                aria-current={active ? 'page' : undefined}
                className={`whitespace-nowrap shrink-0 transition-colors duration-150 underline-offset-8 decoration-2 ${
                  active
                    ? 'text-accent-deep underline'
                    : 'text-ink-soft hover:text-accent-deep hover:underline'
                }`}
              >
                {item.label}
              </AppLink>
            );
          })}
        </nav>

        <div className="shrink-0">
          <PWAInstallButton
            onInstalledFallbackClick={isCalcPage ? onCopyFallback : undefined}
            fallbackLabel="結果をコピー"
          />
        </div>
      </div>

      {/* Mobile Compact Nav */}
      <nav
        aria-label="モバイルナビゲーション"
        className="no-scrollbar flex items-center gap-1.5 overflow-x-auto border-t border-line-subtle px-4 py-2 md:hidden"
      >
        {navItems.map((item) => {
          const active = isActive(item.to);
          return (
            <AppLink
              key={item.label}
              to={item.to}
              aria-current={active ? 'page' : undefined}
              className={`rounded-xl px-3 py-1.5 text-xs font-bold whitespace-nowrap shrink-0 transition-colors ${
                active
                  ? 'bg-accent-soft text-accent-deep'
                  : 'text-ink-soft hover:bg-surface-soft hover:text-ink'
              }`}
            >
              {item.label}
            </AppLink>
          );
        })}
      </nav>
    </header>
  );
};
