import React, { useState } from 'react';
import { ArrowRight, BookOpen, Calculator, Clock } from 'lucide-react';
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
    <main className="mx-auto max-w-[1160px] px-4 pt-8 pb-6 sm:px-6">
      <nav aria-label="パンくずリスト" className="text-xs font-medium text-ink-mute">
        <ol className="flex flex-wrap items-center gap-1.5">
          <li>
            <AppLink to="/" className="hover:text-accent hover:underline">
              ホーム
            </AppLink>
          </li>
          <li aria-hidden="true">/</li>
          <li className="font-bold text-ink-soft">食事・体重管理コラム一覧</li>
        </ol>
      </nav>

      <header className="mt-4 rounded-3xl border border-line bg-surface p-6 sm:p-8 shadow-[0_8px_24px_rgba(68,42,24,0.05)]">
        <div className="flex items-center gap-2 text-xs font-bold text-accent-deep">
          <BookOpen className="h-4 w-4" aria-hidden="true" />
          獣医栄養ガイドライン準拠の解説コラム
        </div>
        <h1 className="mt-2 font-display text-2xl font-extrabold text-ink sm:text-3xl">
          犬・猫のごはん量と健康的な体重管理コラム（全{COLUMNS.length}記事）
        </h1>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-ink-soft">
          「安全なダイエットペースはどれくらい？」「おやつを多めにあげた日のフード調整はどうする？」「ドライ×ウェット併用や避妊・去勢後はどう変える？」など、日々の食事管理で迷いやすいポイントを WSAVA・AAHA ガイドラインをもとに詳しくまとめました。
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
                className={`min-h-[38px] rounded-xl px-4 py-1.5 text-xs font-bold transition-colors ${
                  active
                    ? 'bg-accent text-white shadow-sm'
                    : 'border border-line bg-surface-soft text-ink-soft hover:border-accent/50 hover:text-accent-deep'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </header>

      <section className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
        {items.map((article) => (
          <article
            key={article.slug}
            className="flex flex-col justify-between rounded-3xl border border-line bg-surface p-6 shadow-[0_8px_24px_rgba(68,42,24,0.04)] transition-colors hover:border-accent/45"
          >
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-bold ${
                    article.targetSpecies === 'cat'
                      ? 'bg-mint-soft text-mint'
                      : 'bg-accent-soft text-accent-deep'
                  }`}
                >
                  {article.category}
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] font-medium text-ink-mute">
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                  読了目安 {article.readMinutes}分
                </span>
              </div>

              <h2 className="mt-3 font-display text-lg font-extrabold leading-snug text-ink">
                <AppLink
                  to={`/columns/${article.slug}/`}
                  className="hover:text-accent transition-colors"
                >
                  {article.title}
                </AppLink>
              </h2>

              <p className="mt-2.5 text-xs leading-relaxed text-ink-soft sm:text-sm">
                {article.summary}
              </p>
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-line-subtle pt-4">
              <span className="font-numeral text-[11px] text-ink-mute">
                更新日：{article.updatedAt}
              </span>
              <AppLink
                to={`/columns/${article.slug}/`}
                className="inline-flex items-center gap-1 text-xs font-bold text-accent-deep hover:underline"
              >
                記事を読む
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </AppLink>
            </div>
          </article>
        ))}
      </section>

      <section className="mt-8 rounded-3xl border border-accent/25 bg-accent-soft/60 p-6 sm:p-8 text-center">
        <h2 className="font-display text-lg font-extrabold text-ink">
          愛犬・愛猫の条件で1日のごはん量を計算してみる
        </h2>
        <p className="mt-2 text-xs text-ink-soft sm:text-sm">
          犬種・猫種・現在体重・目標体重・市販フード・おやつ個数を入力すると、今日から使える計量目安をすぐ算出します。
        </p>
        <div className="mt-4 flex flex-wrap justify-center gap-3">
          <AppLink
            to="/"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl bg-accent px-5 py-2.5 text-xs font-bold text-white shadow-sm shadow-accent/25 hover:bg-accent-hover transition-colors"
          >
            <Calculator className="h-4 w-4" aria-hidden="true" />
            犬のごはん計算機へ
          </AppLink>
          <AppLink
            to="/cat/"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl border-2 border-line bg-surface px-5 py-2.5 text-xs font-bold text-ink hover:bg-surface-soft transition-colors"
          >
            <Calculator className="h-4 w-4" aria-hidden="true" />
            猫のごはん計算機へ
          </AppLink>
        </div>
      </section>
    </main>
  );
};
