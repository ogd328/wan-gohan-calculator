import React from 'react';
import { ArrowRight, Calculator } from 'lucide-react';
import { SITE_CONFIG } from '../config/site';
import { BREEDS, SIZE_ORDER } from '../data/breeds';
import { computeProfile, fmtInt, fmtKg } from '../lib/calc';
import { AppLink } from '../lib/router';
import { createStaticDefaultState } from '../lib/storage';
import { AdSlot } from '../components/AdSlot';
import type { Breed } from '../types/dog';

function calcBreedReference(breed: Breed) {
  const base = createStaticDefaultState().profiles[0];
  const avgWeight =
    breed.min !== null && breed.max !== null
      ? Number(((breed.min + breed.max) / 2).toFixed(1))
      : 5.0;

  const res = computeProfile({
    ...base,
    breedMode: 'pure',
    breed: breed.id,
    age: 'adult',
    neutered: 'yes',
    activity: 'normal',
    weight: avgWeight,
    target: avgWeight,
    foodKcal: 360,
    treats: [],
  });

  if (!res.valid) return null;
  return {
    avgWeight,
    kcal: res.allowance,
    grams360: res.foodGramsNoTreat ?? 0,
  };
}

export const BreedsIndexPage: React.FC = () => {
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
          <li className="font-bold text-ink-soft">犬種別ごはん量目安</li>
        </ol>
      </nav>

      <div className="mt-4 flex flex-wrap gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-accent px-4 py-2 text-xs font-bold text-white shadow-sm">
          🐶 犬種別ガイド
        </span>
        <AppLink
          to="/cat/breeds/"
          className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-4 py-2 text-xs font-bold text-ink-soft transition hover:border-accent/50 hover:text-accent-deep"
        >
          🐱 猫種別ガイドを見る
        </AppLink>
      </div>

      <header className="mt-4 rounded-3xl border border-line bg-surface p-6 sm:p-8 shadow-[0_8px_24px_rgba(68,42,24,0.05)]">
        <p className="text-xs font-bold text-accent-deep">全24犬種対応</p>
        <h1 className="mt-1.5 font-display text-2xl font-extrabold text-ink sm:text-3xl">
          犬種別ごはん量・適正カロリー早見表
        </h1>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-ink-soft">
          超小型犬から大型犬まで、人気24犬種の成犬体重目安・避妊去勢済み成犬の1日必要カロリー・標準フード（360kcal/100g換算）の給餌量目安をまとめました。
          {SITE_CONFIG.detailPagesEnabled
            ? '各犬種ページでは子犬・高齢犬・減量期ごとの早見表と合いそうなフードも確認できます。'
            : '気になる犬種をタップすると、その犬種の目安体重で計算機をすぐ開けます。'}
        </p>
        <div className="mt-4">
          <AppLink
            to="/"
            className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-4 py-2.5 text-xs font-bold text-white shadow-sm shadow-accent/20 hover:bg-accent-hover transition-colors"
          >
            <Calculator className="h-4 w-4" aria-hidden="true" />
            ミックス犬や細かい条件で計算する
          </AppLink>
        </div>
      </header>

      <AdSlot slotKey="articleInfeed" format="auto" />

      <div className="mt-6 space-y-8">
        {SIZE_ORDER.map((size) => {
          const items = BREEDS.filter((b) => b.size === size);
          return (
            <section
              key={size}
              className="rounded-3xl border border-line bg-surface p-6 sm:p-7 shadow-[0_8px_24px_rgba(68,42,24,0.04)]"
            >
              <div className="mb-4 flex items-baseline justify-between gap-2 border-b border-line-subtle pb-3">
                <h2 className="font-display text-lg font-extrabold text-ink">
                  {size}
                </h2>
                <span className="font-numeral text-xs font-bold text-ink-mute">
                  {items.length}犬種
                </span>
              </div>

              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
                {items.map((breed) => {
                  const ref = calcBreedReference(breed);
                  const rangeLabel =
                    breed.min !== null && breed.max !== null
                      ? breed.min === breed.max
                        ? `約${fmtKg(breed.min)}kg`
                        : `約${fmtKg(breed.min)}〜${fmtKg(breed.max)}kg`
                      : '個体差あり';

                  return (
                    <AppLink
                      key={breed.id}
                      to={
                        SITE_CONFIG.detailPagesEnabled
                          ? `/breeds/${breed.id}/`
                          : `/?breed=${breed.id}`
                      }
                      className="group flex flex-col justify-between rounded-2xl border border-line bg-[#FFFDFB] p-4 transition-all hover:border-accent/50 hover:bg-accent-soft/30"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="font-display text-base font-extrabold text-ink group-hover:text-accent-deep">
                            {breed.name}
                          </h3>
                          <ArrowRight
                            className="h-4 w-4 text-ink-mute transition-transform group-hover:translate-x-0.5 group-hover:text-accent"
                            aria-hidden="true"
                          />
                        </div>
                        <p className="mt-1 text-xs text-ink-mute">
                          成犬体重目安：{rangeLabel}
                        </p>
                        {breed.guideSummary && (
                          <p className="mt-2 text-[11.5px] leading-relaxed text-ink-soft">
                            {breed.guideSummary}
                          </p>
                        )}
                      </div>

                      {ref && (
                        <div className="mt-3 grid grid-cols-2 gap-2 rounded-xl bg-surface-soft px-3 py-2.5 text-xs">
                          <div>
                            <span className="block text-[10px] font-bold text-ink-mute">
                              {fmtKg(ref.avgWeight)}kg成犬の目安
                            </span>
                            <strong className="font-numeral font-extrabold text-accent-deep">
                              約{fmtInt(ref.kcal)} kcal
                            </strong>
                          </div>
                          <div>
                            <span className="block text-[10px] font-bold text-ink-mute">
                              360kcalフード換算
                            </span>
                            <strong className="font-numeral font-extrabold text-mint">
                              約{fmtInt(ref.grams360)} g/日
                            </strong>
                          </div>
                        </div>
                      )}
                    </AppLink>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </main>
  );
};
