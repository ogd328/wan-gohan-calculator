import React, { useEffect, useMemo, useState } from 'react';
import { Calculator, ExternalLink, RotateCcw, Search, X } from 'lucide-react';
import { SITE_CONFIG } from '../config/site';
import { FOODS } from '../data/foods';
import { computeProfile, fmtInt, normalizeSearchText } from '../lib/calc';
import { AppLink, useRouter } from '../lib/router';
import { createStaticDefaultState } from '../lib/storage';
import { AdSlot } from '../components/AdSlot';
import { AffiliateLinks } from '../components/AffiliateLinks';
import type { FoodTargetSize, LifeStage } from '../types/dog';

const SIZE_OPTIONS: ('all' | FoodTargetSize)[] = [
  'all',
  '超小型犬',
  '小型犬',
  '中型犬',
  '大型犬',
  '全犬種',
];

const STAGE_OPTIONS: ('all' | LifeStage)[] = [
  'all',
  '子犬',
  '成犬',
  '高齢犬',
  'オールステージ',
];

function representativeWeight(size: FoodTargetSize): number {
  if (size === '超小型犬') return 3;
  if (size === '中型犬') return 10;
  if (size === '大型犬') return 25;
  return 5;
}

export const FoodsIndexPage: React.FC = () => {
  const { search } = useRouter();
  const initialDiet = useMemo(
    () => new URLSearchParams(search).get('diet') === '1',
    [search]
  );

  const [query, setQuery] = useState('');
  const [sizeFilter, setSizeFilter] = useState<'all' | FoodTargetSize>('all');
  const [stageFilter, setStageFilter] = useState<'all' | LifeStage>('all');
  const [dietOnly, setDietOnly] = useState(initialDiet);

  useEffect(() => {
    setDietOnly(initialDiet);
  }, [initialDiet]);

  const baseProfile = useMemo(() => createStaticDefaultState().profiles[0], []);

  const filtered = useMemo(() => {
    const q = normalizeSearchText(query);
    return FOODS.filter((f) => {
      if (sizeFilter !== 'all' && f.size !== sizeFilter) return false;
      if (stageFilter !== 'all' && f.life_stage !== stageFilter) return false;
      if (dietOnly && !f.diet) return false;
      if (q) {
        const hay = normalizeSearchText(
          `${f.brand} ${f.product} ${f.size} ${f.life_stage} ${
            f.diet ? 'ダイエット減量低脂肪ライト' : ''
          } ${(f.features ?? []).join(' ')}`
        );
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [query, sizeFilter, stageFilter, dietOnly]);

  const reset = () => {
    setQuery('');
    setSizeFilter('all');
    setStageFilter('all');
    setDietOnly(false);
  };

  const hasFilter =
    query.trim() !== '' || sizeFilter !== 'all' || stageFilter !== 'all' || dietOnly;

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
          <li className="font-bold text-ink-soft">市販ドッグフード一覧</li>
        </ol>
      </nav>

      <div className="mt-4 flex flex-wrap gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-accent px-4 py-2 text-xs font-bold text-white shadow-sm">
          🐶 ドッグフード一覧
        </span>
        <AppLink
          to="/cat/foods/"
          className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-4 py-2 text-xs font-bold text-ink-soft transition hover:border-accent/50 hover:text-accent-deep"
        >
          🐱 キャットフード一覧を見る
        </AppLink>
      </div>

      <header className="mt-4 rounded-3xl border border-line bg-surface p-6 sm:p-8 shadow-[0_8px_24px_rgba(68,42,24,0.05)]">
        <p className="text-xs font-bold text-mint">メーカー公式数値ベース · {FOODS.length}商品</p>
        <h1 className="mt-1.5 font-display text-2xl font-extrabold text-ink sm:text-3xl">
          市販ドッグフード比較・カロリー一覧
        </h1>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-ink-soft">
          市販の主要ドライフード{FOODS.length}商品の代謝エネルギー（kcal/100g）、対象犬種サイズ、ライフステージ、ダイエット対応を一覧で比較できます。
          {SITE_CONFIG.detailPagesEnabled
            ? '各商品ページでは体重別の1日給与量と1回量（2回食）の早見表を確認できます。'
            : '気になる商品の「計算機にセット」を押すと、その商品のカロリーで愛犬の1日・1回量をすぐ計算できます。'}
        </p>
        <p className="mt-2 text-[11px] text-ink-mute">
          ※比較・掲載順はメーカー公式情報をもとに中立的に並べています。
          {SITE_CONFIG.affiliate.enabled
            ? '各商品のショップリンクには広告（PR）を含みます。'
            : ''}
        </p>
      </header>

      {/* 検索・絞り込み */}
      <section
        aria-label="フード絞り込み"
        className="mt-6 rounded-3xl border border-line bg-surface p-5 sm:p-6 shadow-[0_6px_20px_rgba(68,42,24,0.04)]"
      >
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-mute"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="ブランド・商品名で検索（例：カナガン、プロマネージ、低脂肪）"
              aria-label="ドッグフードを検索"
              className="h-11 w-full rounded-xl border-2 border-line bg-[#FFFDFB] pl-10 pr-10 text-sm text-ink focus:border-accent focus:bg-surface focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="検索をクリア"
                className="absolute right-1.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-ink-mute hover:bg-surface-soft"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="対象サイズ"
              value={sizeFilter}
              onChange={(e) => setSizeFilter(e.target.value as 'all' | FoodTargetSize)}
              className="h-11 rounded-xl border-2 border-line bg-[#FFFDFB] px-3 text-xs font-bold text-ink focus:border-accent focus:outline-none cursor-pointer"
            >
              {SIZE_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt === 'all' ? '全サイズ' : opt}
                </option>
              ))}
            </select>

            <select
              aria-label="年齢区分"
              value={stageFilter}
              onChange={(e) => setStageFilter(e.target.value as 'all' | LifeStage)}
              className="h-11 rounded-xl border-2 border-line bg-[#FFFDFB] px-3 text-xs font-bold text-ink focus:border-accent focus:outline-none cursor-pointer"
            >
              {STAGE_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt === 'all' ? '全年齢区分' : opt}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => setDietOnly((v) => !v)}
              aria-pressed={dietOnly}
              className={`min-h-[44px] rounded-xl border-2 px-3.5 text-xs font-bold transition-colors cursor-pointer ${
                dietOnly
                  ? 'border-mint bg-mint text-white'
                  : 'border-line bg-[#FFFDFB] text-ink-soft hover:border-mint/40'
              }`}
            >
              ダイエット用のみ
            </button>

            {hasFilter && (
              <button
                type="button"
                onClick={reset}
                className="inline-flex min-h-[44px] items-center gap-1 px-2 text-xs font-bold text-ink-mute hover:text-accent cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                リセット
              </button>
            )}
          </div>
        </div>

        <p className="mt-3 font-numeral text-xs font-bold text-ink-mute">
          該当：{filtered.length} / {FOODS.length} 商品
        </p>
      </section>

      <AdSlot slotKey="articleInfeed" format="auto" />

      {/* 商品一覧 */}
      {filtered.length === 0 ? (
        <div className="mt-6 rounded-3xl border border-line bg-surface p-10 text-center text-sm text-ink-soft">
          条件に一致するドッグフードが見つかりませんでした。条件をゆるめて再検索してください。
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
          {filtered.map((food) => {
            const repW = representativeWeight(food.size);
            const calc = computeProfile({
              ...baseProfile,
              breedMode: 'pure',
              breed: 'other',
              age:
                food.life_stage === '子犬'
                  ? 'puppy'
                  : food.life_stage === '高齢犬'
                    ? 'senior'
                    : 'adult',
              neutered: 'yes',
              weight: repW,
              target: repW,
              foodId: food.id,
              foodKcal: food.kcal_per_100g,
              treats: [],
            });
            const repGrams = calc.valid ? calc.foodGramsNoTreat : null;

            return (
              <article
                key={food.id}
                className="flex flex-col justify-between gap-3 rounded-3xl border border-line bg-surface p-5 shadow-[0_6px_20px_rgba(68,42,24,0.04)]"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-bold">
                      <span className="text-ink-soft">{food.brand}</span>
                      <span className="rounded-md bg-surface-soft px-2 py-0.5 text-ink-mute">
                        {food.size}
                      </span>
                      <span className="rounded-md bg-surface-soft px-2 py-0.5 text-ink-mute">
                        {food.life_stage}
                      </span>
                      {food.diet && (
                        <span className="rounded-md bg-mint-soft px-2 py-0.5 text-mint">
                          ダイエット用
                        </span>
                      )}
                    </div>
                    <span className="font-numeral text-sm font-extrabold text-accent-deep">
                      {food.kcal_per_100g} kcal/100g
                    </span>
                  </div>

                  <h2 className="mt-2 font-display text-base font-extrabold leading-snug text-ink">
                    <AppLink
                      to={
                        SITE_CONFIG.detailPagesEnabled
                          ? `/foods/${food.slug}/`
                          : `/?food=${food.id}`
                      }
                      className="hover:text-accent hover:underline"
                    >
                      {food.product}
                    </AppLink>
                  </h2>

                  {food.description && (
                    <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-ink-soft">
                      {food.description}
                    </p>
                  )}

                  {repGrams !== null && (
                    <p className="mt-2.5 rounded-xl bg-surface-soft px-3 py-2 text-xs text-ink-soft">
                      参考（体重{repW}kg維持時）：
                      <strong className="font-numeral font-extrabold text-mint">
                        約{fmtInt(repGrams)}g/日
                      </strong>
                    </p>
                  )}
                </div>

                <div className="space-y-2.5 border-t border-line-subtle pt-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-3">
                      {SITE_CONFIG.detailPagesEnabled && (
                        <AppLink
                          to={`/foods/${food.slug}/`}
                          className="font-bold text-accent-deep hover:underline"
                        >
                          体重別給与量表を見る →
                        </AppLink>
                      )}
                      {food.source && (
                        <a
                          href={food.source}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-medium text-ink-mute hover:text-ink"
                        >
                          公式
                          <ExternalLink className="h-3 w-3" aria-hidden="true" />
                        </a>
                      )}
                    </div>
                    <AppLink
                      to={`/?food=${food.id}`}
                      className="inline-flex items-center gap-1 font-bold text-mint hover:underline"
                    >
                      <Calculator className="h-3.5 w-3.5" aria-hidden="true" />
                      計算機にセット
                    </AppLink>
                  </div>
                  <AffiliateLinks food={food} variant="inline" />
                </div>
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
};
