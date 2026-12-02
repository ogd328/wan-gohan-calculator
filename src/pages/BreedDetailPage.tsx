import React from 'react';
import { ArrowRight, Calculator, CheckCircle2, Info } from 'lucide-react';
import { breedById, getNamedBreeds } from '../data/breeds';
import { FOODS } from '../data/foods';
import { computeProfile, fmtInt, fmtKg, sizeMatches } from '../lib/calc';
import { AppLink } from '../lib/router';
import { createStaticDefaultState } from '../lib/storage';
import { AdSlot } from '../components/AdSlot';
import { AffiliateLinks } from '../components/AffiliateLinks';
import type { AgeStage, NeuteredStatus } from '../types/dog';

interface BreedDetailPageProps {
  breedId: string;
}

interface StageScenario {
  label: string;
  age: AgeStage;
  neutered: NeuteredStatus;
  isLoss?: boolean;
}

const SCENARIOS: StageScenario[] = [
  { label: '子犬（〜4ヶ月）', age: 'puppy0', neutered: 'no' },
  { label: '子犬（4ヶ月〜1歳）', age: 'puppy', neutered: 'no' },
  { label: '成犬（避妊・去勢済み）', age: 'adult', neutered: 'yes' },
  { label: '成犬（未避妊・未去勢）', age: 'adult', neutered: 'no' },
  { label: '高齢犬（7歳〜）', age: 'senior', neutered: 'yes' },
  { label: '減量プラン（目標-10%時）', age: 'adult', neutered: 'yes', isLoss: true },
];

export const BreedDetailPage: React.FC<BreedDetailPageProps> = ({ breedId }) => {
  const breed = breedById(breedId);
  if (!breed || breed.id === 'other') return null;

  const baseProfile = createStaticDefaultState().profiles[0];
  const avgWeight =
    breed.min !== null && breed.max !== null
      ? Number(((breed.min + breed.max) / 2).toFixed(1))
      : 5.0;

  const stageRows = SCENARIOS.map((sc) => {
    const target = sc.isLoss ? Math.max(0.5, Number((avgWeight * 0.9).toFixed(1))) : avgWeight;
    const res = computeProfile({
      ...baseProfile,
      breedMode: 'pure',
      breed: breed.id,
      age: sc.age,
      neutered: sc.neutered,
      activity: 'normal',
      mealsPerDay: 2,
      weight: avgWeight,
      target,
      foodKcal: 360,
      treats: [],
    });
    return {
      label: sc.label,
      res: res.valid ? res : null,
    };
  });

  const matchingFoods = FOODS.filter(
    (f) => !breed.size || sizeMatches(f.size, breed.size)
  ).slice(0, 6);

  const sameSizeBreeds = getNamedBreeds().filter(
    (b) => b.size === breed.size && b.id !== breed.id
  );

  const weightRangeText =
    breed.min !== null && breed.max !== null
      ? breed.min === breed.max
        ? `約${fmtKg(breed.min)}kg`
        : `約${fmtKg(breed.min)}〜${fmtKg(breed.max)}kg`
      : '個体差あり';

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
            <AppLink to="/breeds/" className="hover:text-accent hover:underline">
              犬種別ごはん量目安
            </AppLink>
          </li>
          <li aria-hidden="true">/</li>
          <li className="font-bold text-ink-soft">{breed.name}</li>
        </ol>
      </nav>

      <header className="mt-4 rounded-3xl border border-line bg-surface p-6 sm:p-8 shadow-[0_8px_24px_rgba(68,42,24,0.05)]">
        <div className="flex flex-wrap items-center gap-2">
          {breed.size && (
            <span className="rounded-lg bg-accent-soft px-2.5 py-1 text-xs font-bold text-accent-deep">
              {breed.size}
            </span>
          )}
          <span className="rounded-lg bg-surface-soft px-2.5 py-1 font-numeral text-xs font-bold text-ink-soft">
            成犬体重目安：{weightRangeText}
          </span>
        </div>

        <h1 className="mt-3 font-display text-2xl font-extrabold text-ink sm:text-3xl">
          {breed.name}のごはん量・カロリー目安と体重管理ガイド
        </h1>

        {breed.guideSummary && (
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-ink-soft">
            {breed.guideSummary}
          </p>
        )}

        <div className="mt-5 flex flex-wrap gap-3">
          <AppLink
            to={`/?breed=${breed.id}`}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl bg-accent px-5 py-2.5 text-xs font-bold text-white shadow-sm shadow-accent/25 hover:bg-accent-hover transition-colors"
          >
            <Calculator className="h-4 w-4" aria-hidden="true" />
            {breed.name}の設定で計算機を開く
          </AppLink>
          <AppLink
            to="/foods/"
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl border-2 border-line bg-surface px-4 py-2.5 text-xs font-bold text-ink hover:bg-surface-soft transition-colors"
          >
            市販フードのカロリーを比較
          </AppLink>
        </div>
      </header>

      {/* ライフステージ別早見表 */}
      <section className="mt-6 rounded-3xl border border-line bg-surface p-6 sm:p-7 shadow-[0_8px_24px_rgba(68,42,24,0.04)]">
        <h2 className="font-display text-lg font-extrabold text-ink">
          {breed.name}（体重 {fmtKg(avgWeight)}kg 目安）のライフステージ別ごはん量表
        </h2>
        <p className="mt-1 text-xs text-ink-mute">
          標準的なドライフード（360kcal/100g）・おやつなし時／おやつ上限（10%）目安での算出値です。お手持ちのフードのkcalに合わせて上のボタンから個別計算できます。
        </p>

        <div className="mt-4 overflow-x-auto rounded-2xl border border-line">
          <table className="w-full min-w-[560px] border-collapse text-left text-xs">
            <thead className="bg-surface-soft text-[11px] font-bold text-ink-soft">
              <tr>
                <th className="px-4 py-3">ライフステージ・状態</th>
                <th className="px-4 py-3 text-right">1日の適正カロリー</th>
                <th className="px-4 py-3 text-right">1日のフード量（360kcal換算）</th>
                <th className="px-4 py-3 text-right">1回量（1日2回食）</th>
                <th className="px-4 py-3 text-right">おやつ上限（10%）</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line-subtle">
              {stageRows.map(({ label, res }) =>
                res ? (
                  <tr key={label} className="hover:bg-surface-soft/40">
                    <td className="px-4 py-3 font-bold text-ink">{label}</td>
                    <td className="px-4 py-3 text-right font-numeral font-extrabold text-accent-deep tabular-nums">
                      {fmtInt(res.allowance)} kcal
                    </td>
                    <td className="px-4 py-3 text-right font-numeral font-bold text-ink tabular-nums">
                      {fmtInt(res.foodGramsNoTreat ?? 0)} g
                    </td>
                    <td className="px-4 py-3 text-right font-numeral font-bold text-mint tabular-nums">
                      約{fmtInt(res.perMealNoTreat ?? 0)} g
                    </td>
                    <td className="px-4 py-3 text-right font-numeral text-ink-soft tabular-nums">
                      {fmtInt(res.treatLimit)} kcal
                    </td>
                  </tr>
                ) : null
              )}
            </tbody>
          </table>
        </div>
      </section>

      <AdSlot slotKey="articleInfeed" format="auto" />

      {/* 体重管理・フード選びのコツ */}
      <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
        {breed.weightTip && (
          <section className="rounded-3xl border border-line bg-surface p-6 shadow-[0_8px_24px_rgba(68,42,24,0.04)]">
            <div className="flex items-center gap-2 text-accent-deep">
              <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
              <h2 className="font-display text-base font-extrabold text-ink">
                {breed.name}の体重管理・体型チェックのコツ
              </h2>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-ink-soft sm:text-sm">
              {breed.weightTip}
            </p>
          </section>
        )}

        {breed.foodTip && (
          <section className="rounded-3xl border border-line bg-surface p-6 shadow-[0_8px_24px_rgba(68,42,24,0.04)]">
            <div className="flex items-center gap-2 text-mint">
              <Info className="h-5 w-5 shrink-0" aria-hidden="true" />
              <h2 className="font-display text-base font-extrabold text-ink">
                {breed.name}に合うフード選びのポイント
              </h2>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-ink-soft sm:text-sm">
              {breed.foodTip}
            </p>
          </section>
        )}
      </div>

      {/* 合いそうな市販フード */}
      <section className="mt-6 rounded-3xl border border-line bg-surface p-6 sm:p-7 shadow-[0_8px_24px_rgba(68,42,24,0.04)]">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2 className="font-display text-lg font-extrabold text-ink">
              {breed.name}（{breed.size}）に合いそうな市販フード候補
            </h2>
            <p className="mt-1 text-xs text-ink-mute">
              体重 {fmtKg(avgWeight)}kg の成犬（避妊去勢済み）を想定した1日給与量目安も表示しています（一部リンクにPRを含みます）
            </p>
          </div>
          <AppLink
            to="/foods/"
            className="text-xs font-bold text-mint hover:underline"
          >
            全商品一覧を見る →
          </AppLink>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          {matchingFoods.map((food) => {
            const foodCalc = computeProfile({
              ...baseProfile,
              breedMode: 'pure',
              breed: breed.id,
              age: 'adult',
              neutered: 'yes',
              weight: avgWeight,
              target: avgWeight,
              foodId: food.id,
              foodKcal: food.kcal_per_100g,
              treats: [],
            });
            const dailyG = foodCalc.valid ? foodCalc.foodGramsNoTreat : null;

            return (
              <article
                key={food.id}
                className="flex flex-col justify-between gap-3 rounded-2xl border border-line bg-[#FFFDFB] p-4"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] font-bold text-ink-mute">
                      {food.brand} · {food.life_stage}
                    </span>
                    <span className="font-numeral text-xs font-extrabold text-accent-deep">
                      {food.kcal_per_100g} kcal/100g
                    </span>
                  </div>
                  <h3 className="mt-1 font-display text-sm font-extrabold text-ink">
                    <AppLink
                      to={`/foods/${food.slug}/`}
                      className="hover:text-accent hover:underline"
                    >
                      {food.product}
                    </AppLink>
                  </h3>
                  {dailyG !== null && (
                    <p className="mt-1.5 text-xs text-ink-soft">
                      {fmtKg(avgWeight)}kg成犬の1日目安：
                      <strong className="font-numeral font-extrabold text-mint">
                        約{fmtInt(dailyG)}g/日
                      </strong>
                    </p>
                  )}
                </div>

                <div className="space-y-2 border-t border-line-subtle pt-3">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <AppLink
                      to={`/foods/${food.slug}/`}
                      className="inline-flex items-center gap-1 font-bold text-accent-deep hover:underline"
                    >
                      体重別給与量表を見る
                      <ArrowRight className="h-3 w-3" aria-hidden="true" />
                    </AppLink>
                    <AppLink
                      to={`/?breed=${breed.id}&food=${food.id}`}
                      className="font-bold text-mint hover:underline"
                    >
                      計算機にセット
                    </AppLink>
                  </div>
                  <AffiliateLinks food={food} variant="inline" />
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* 同じサイズ帯の他犬種 */}
      {sameSizeBreeds.length > 0 && (
        <section className="mt-6 rounded-3xl border border-line bg-surface p-6 shadow-[0_8px_24px_rgba(68,42,24,0.04)]">
          <h2 className="font-display text-sm font-extrabold text-ink">
            同じ{breed.size}の犬種ガイド
          </h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {sameSizeBreeds.map((b) => (
              <AppLink
                key={b.id}
                to={`/breeds/${b.id}/`}
                className="rounded-xl border border-line bg-[#FFFDFB] px-3 py-1.5 text-xs font-bold text-ink-soft hover:border-accent/50 hover:text-accent-deep"
              >
                {b.name}
              </AppLink>
            ))}
          </div>
        </section>
      )}
    </main>
  );
};
