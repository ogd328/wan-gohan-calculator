import React from 'react';
import { ArrowRight, Calculator, ExternalLink } from 'lucide-react';
import { foodBySlug, FOODS } from '../data/foods';
import { computeProfile, fmtInt } from '../lib/calc';
import { AppLink } from '../lib/router';
import { createStaticDefaultState } from '../lib/storage';
import { AdSlot } from '../components/AdSlot';
import { AffiliateLinks } from '../components/AffiliateLinks';
import type { FoodTargetSize } from '../types/dog';

interface FoodDetailPageProps {
  slug: string;
}

function getWeightSteps(size: FoodTargetSize): number[] {
  if (size === '超小型犬' || size === '小型犬') return [2, 3, 4, 5, 7, 10];
  if (size === '中型犬') return [7, 10, 12, 15, 20];
  if (size === '大型犬') return [15, 20, 25, 30, 35, 40];
  return [3, 5, 8, 12, 20, 30];
}

export const FoodDetailPage: React.FC<FoodDetailPageProps> = ({ slug }) => {
  const food = foodBySlug(slug);
  if (!food) return null;

  const baseProfile = createStaticDefaultState().profiles[0];
  const weights = getWeightSteps(food.size);

  const tableRows = weights.map((w) => {
    const adultRes = computeProfile({
      ...baseProfile,
      breedMode: 'pure',
      breed: 'other',
      age: food.life_stage === '子犬' ? 'puppy' : 'adult',
      neutered: 'yes',
      mealsPerDay: 2,
      weight: w,
      target: w,
      foodId: food.id,
      foodKcal: food.kcal_per_100g,
      bag: 1000,
      treats: [],
    });

    const lossTarget = Math.max(0.5, Number((w * 0.9).toFixed(1)));
    const lossRes = computeProfile({
      ...baseProfile,
      breedMode: 'pure',
      breed: 'other',
      age: 'adult',
      neutered: 'yes',
      mealsPerDay: 2,
      weight: w,
      target: lossTarget,
      foodId: food.id,
      foodKcal: food.kcal_per_100g,
      treats: [],
    });

    const seniorRes = computeProfile({
      ...baseProfile,
      breedMode: 'pure',
      breed: 'other',
      age: 'senior',
      neutered: 'yes',
      mealsPerDay: 2,
      weight: w,
      target: w,
      foodId: food.id,
      foodKcal: food.kcal_per_100g,
      treats: [],
    });

    return {
      weight: w,
      adultGrams: adultRes.valid ? adultRes.foodGramsNoTreat : null,
      adultPerMeal: adultRes.valid ? adultRes.perMealNoTreat : null,
      adultKcal: adultRes.valid ? adultRes.allowance : null,
      bagDays1kg: adultRes.valid ? adultRes.bagDays : null,
      lossGrams: lossRes.valid ? lossRes.foodGramsNoTreat : null,
      seniorGrams: seniorRes.valid ? seniorRes.foodGramsNoTreat : null,
    };
  });

  const similarFoods = FOODS.filter(
    (f) =>
      f.id !== food.id &&
      (f.diet === food.diet || f.size === food.size || f.life_stage === food.life_stage)
  ).slice(0, 4);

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
          <li>
            <AppLink to="/foods/" className="hover:text-accent hover:underline">
              市販ドッグフード一覧
            </AppLink>
          </li>
          <li aria-hidden="true">/</li>
          <li className="font-bold text-ink-soft">
            {food.brand} {food.product}
          </li>
        </ol>
      </nav>

      <header className="mt-4 rounded-3xl border border-line bg-surface p-6 sm:p-8 shadow-[0_8px_24px_rgba(68,42,24,0.05)]">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-lg bg-accent-soft px-2.5 py-1 text-xs font-bold text-accent-deep">
            {food.brand}
          </span>
          <span className="rounded-lg bg-surface-soft px-2.5 py-1 text-xs font-bold text-ink-soft">
            {food.size}
          </span>
          <span className="rounded-lg bg-surface-soft px-2.5 py-1 text-xs font-bold text-ink-soft">
            {food.life_stage}
          </span>
          {food.diet && (
            <span className="rounded-lg bg-mint-soft px-2.5 py-1 text-xs font-bold text-mint">
              ダイエット・体重管理
            </span>
          )}
        </div>

        <h1 className="mt-3 font-display text-2xl font-extrabold leading-snug text-ink sm:text-3xl">
          {food.brand} {food.product}の給与量計算・カロリー（{food.kcal_per_100g}kcal/100g）
        </h1>

        {food.description && (
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-ink-soft">
            {food.description}
          </p>
        )}

        {food.features && food.features.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {food.features.map((feat) => (
              <span
                key={feat}
                className="rounded-xl border border-line bg-[#FFFDFB] px-3 py-1 text-xs font-bold text-ink-soft"
              >
                {feat}
              </span>
            ))}
          </div>
        )}

        <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-[1fr_auto] lg:items-start">
          <AffiliateLinks food={food} variant="card" />

          <div className="flex flex-col gap-2.5">
            <AppLink
              to={`/?food=${food.id}`}
              className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-2xl bg-accent px-5 py-2.5 text-xs font-bold text-white shadow-sm shadow-accent/25 hover:bg-accent-hover transition-colors whitespace-nowrap"
            >
              <Calculator className="h-4 w-4" aria-hidden="true" />
              このフードで愛犬の正確な量を計算する
            </AppLink>
            {food.source && (
              <a
                href={food.source}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-2xl border-2 border-line bg-surface px-4 py-2 text-xs font-bold text-ink-soft hover:bg-surface-soft transition-colors"
              >
                メーカー公式商品ページを確認
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            )}
          </div>
        </div>
      </header>

      {/* 体重別給与量早見表 */}
      <section className="mt-6 rounded-3xl border border-line bg-surface p-6 sm:p-7 shadow-[0_8px_24px_rgba(68,42,24,0.04)]">
        <h2 className="font-display text-lg font-extrabold text-ink">
          体重別の1日給与量・1回量・1kg袋の日数早見表
        </h2>
        <p className="mt-1 text-xs text-ink-mute">
          {food.kcal_per_100g} kcal/100g（
          {food.confidence === 'high' ? 'メーカー公表値' : '参考目安値'}
          ）をもとに、おやつなし・1日2回食で算出した目安です。おやつを与える場合は計算機から10%分を差し引いてください。
        </p>

        <div className="mt-4 overflow-x-auto rounded-2xl border border-line">
          <table className="w-full min-w-[640px] border-collapse text-left text-xs">
            <thead className="bg-surface-soft text-[11px] font-bold text-ink-soft">
              <tr>
                <th className="px-4 py-3">体重</th>
                <th className="px-4 py-3 text-right">
                  {food.life_stage === '子犬' ? '子犬期の目安' : '成犬維持（避妊去勢済）'}
                </th>
                <th className="px-4 py-3 text-right">1回量（2回食）</th>
                <th className="px-4 py-3 text-right">減量プラン目安（-10%目標）</th>
                <th className="px-4 py-3 text-right">高齢犬（7歳〜）目安</th>
                <th className="px-4 py-3 text-right">1kg袋の持ち日数</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line-subtle">
              {tableRows.map((row) => (
                <tr key={row.weight} className="hover:bg-surface-soft/40">
                  <td className="px-4 py-3 font-numeral font-extrabold text-ink tabular-nums">
                    {row.weight} kg
                  </td>
                  <td className="px-4 py-3 text-right font-numeral font-extrabold text-accent-deep tabular-nums">
                    {row.adultGrams !== null ? `${fmtInt(row.adultGrams)} g/日` : '—'}
                    {row.adultKcal !== null && (
                      <span className="ml-1 text-[10.5px] font-normal text-ink-mute">
                        ({fmtInt(row.adultKcal)}kcal)
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right font-numeral font-bold text-mint tabular-nums">
                    {row.adultPerMeal !== null ? `約${fmtInt(row.adultPerMeal)} g` : '—'}
                  </td>
                  <td className="px-4 py-3 text-right font-numeral font-bold text-ink tabular-nums">
                    {row.lossGrams !== null ? `${fmtInt(row.lossGrams)} g/日` : '—'}
                  </td>
                  <td className="px-4 py-3 text-right font-numeral text-ink-soft tabular-nums">
                    {row.seniorGrams !== null ? `${fmtInt(row.seniorGrams)} g/日` : '—'}
                  </td>
                  <td className="px-4 py-3 text-right font-numeral font-bold text-ink-soft tabular-nums">
                    {row.bagDays1kg !== null ? `約 ${row.bagDays1kg} 日` : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className="mt-3 text-[11px] leading-relaxed text-ink-mute">
          ※商品の改定により代謝エネルギー値が変更される場合があります。実際にお手元にあるパッケージ記載の「代謝エネルギー」を確認のうえ、必要に応じて計算機の手入力欄で微調整してください。
        </p>
      </section>

      <AdSlot slotKey="articleInfeed" format="auto" />

      {/* 同カテゴリの比較フード */}
      {similarFoods.length > 0 && (
        <section className="mt-6 rounded-3xl border border-line bg-surface p-6 sm:p-7 shadow-[0_8px_24px_rgba(68,42,24,0.04)]">
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="font-display text-lg font-extrabold text-ink">
              あわせて比較したい市販フード
            </h2>
            <AppLink to="/foods/" className="text-xs font-bold text-mint hover:underline">
              全商品一覧へ →
            </AppLink>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {similarFoods.map((item) => (
              <AppLink
                key={item.id}
                to={`/foods/${item.slug}/`}
                className="group flex items-center justify-between gap-3 rounded-2xl border border-line bg-[#FFFDFB] p-4 transition-colors hover:border-accent/50 hover:bg-accent-soft/30"
              >
                <div className="min-w-0 flex-1">
                  <span className="text-[11px] font-bold text-ink-mute">
                    {item.brand} · {item.size} · {item.life_stage}
                  </span>
                  <p className="mt-0.5 truncate text-xs font-bold text-ink group-hover:text-accent-deep">
                    {item.product}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="font-numeral text-xs font-extrabold text-accent-deep">
                    {item.kcal_per_100g} kcal
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 text-ink-mute" aria-hidden="true" />
                </div>
              </AppLink>
            ))}
          </div>
        </section>
      )}
    </main>
  );
};
