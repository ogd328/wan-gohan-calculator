import React, { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { COLUMNS, type ColumnCategory } from '../data/columns';
import { AppLink } from '../lib/router';

type CategoryFilter = 'all' | ColumnCategory;

const FILTER_TABS: { value: CategoryFilter; label: string }[] = [
  { value: 'all', label: 'すべて' },
  { value: '犬の食事管理', label: '犬の食事管理' },
  { value: '猫の食事管理', label: '猫の食事管理' },
  { value: '犬・猫共通', label: '犬・猫共通' },
];

export const ColumnsIndexPage: React.FC = () => {
  const [filter, setFilter] = useState<CategoryFilter>('all');

  const items =
    filter === 'all' ? COLUMNS : COLUMNS.filter((c) => c.category === filter);

  return (
    <main className="mx-auto max-w-[960px] px-4 pt-8 pb-8 sm:px-6">
      <nav aria-label="パンくずリスト" className="text-xs font-medium text-ink-mute">
        <ol className="flex flex-wrap items-center gap-1.5">
          <li>
            <AppLink to="/" className="hover:text-accent-deep hover:underline">
              ホーム
            </AppLink>
          </li>
          <li aria-hidden="true">/</li>
          <li className="font-bold text-ink-soft">コラム一覧</li>
        </ol>
      </nav>

      <header className="mt-4 border-b border-line pb-6">
        <h1 className="font-display text-2xl font-extrabold text-ink sm:text-3xl">
          ごはん量・体重管理の読みもの
        </h1>
        <p className="mt-2.5 max-w-2xl text-sm leading-[1.8] text-ink-soft">
          減量ペース、おやつの差し引き、計量カップとの誤差、ウェット併用など、毎日ごはんをはかるときに迷いやすい話をまとめました（全{COLUMNS.length}記事）。
        </p>

        <div
          role="tablist"
          aria-label="コラムカテゴリ絞り込み"
          className="mt-5 flex flex-wrap gap-2"
        >
          {FILTER_TABS.map((tab) => {
            const active = filter === tab.value;
            return (
              <button
                key={tab.value}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(tab.value)}
                className={`min-h-[38px] rounded-xl px-4 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                  active
                    ? 'bg-accent text-white'
                    : 'border border-line bg-surface text-ink-soft hover:border-accent/40 hover:text-accent-deep'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </header>

      <section className="mt-2 divide-y divide-line">
        {items.map((article) => (
          <article key={article.slug} className="py-6">
            <div className="flex flex-wrap items-center gap-3 text-xs text-ink-mute">
              <span
                className={`rounded-md px-2 py-0.5 font-bold ${
                  article.targetSpecies === 'cat'
                    ? 'bg-mint-soft text-mint-deep'
                    : 'bg-accent-soft text-accent-deep'
                }`}
              >
                {article.category}
              </span>
              <span className="font-numeral tabular-nums">
                {article.updatedAt}
              </span>
            </div>

            <h2 className="mt-2 font-display text-lg font-extrabold leading-snug text-ink sm:text-[19px]">
              <AppLink
                to={`/columns/${article.slug}/`}
                className="transition-colors hover:text-accent-deep"
              >
                {article.title}
              </AppLink>
            </h2>

            <p className="mt-2 max-w-[44em] text-sm leading-[1.8] text-ink-soft">
              {article.summary}
            </p>

            <AppLink
              to={`/columns/${article.slug}/`}
              className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-accent-deep hover:underline"
            >
              読む
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </AppLink>
          </article>
        ))}
      </section>
    </main>
  );
};
