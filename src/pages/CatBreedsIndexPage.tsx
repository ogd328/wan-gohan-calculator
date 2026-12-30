import React from 'react';
import { ArrowRight, Calculator } from 'lucide-react';
import { SITE_CONFIG } from '../config/site';
import { getNamedCatBreeds } from '../data/catBreeds';
import { computeProfile, fmtInt, fmtKg } from '../lib/calc';
import { AppLink } from '../lib/router';
import { createStaticDefaultCatProfile } from '../lib/storage';
import { AdSlot } from '../components/AdSlot';
import type { CatBreed } from '../types/dog';

function calcCatBreedReference(breed: CatBreed) {
  const base = createStaticDefaultCatProfile();
  const avgWeight =
    breed.min !== null && breed.max !== null
      ? Number(((breed.min + breed.max) / 2).toFixed(1))
      : 4.0;

  const res = computeProfile({
    ...base,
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

export const CatBreedsIndexPage: React.FC = () => {
  const breeds = getNamedCatBreeds();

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
            <AppLink to="/cat/" className="hover:text-accent hover:underline">
              猫のごはん計算機
            </AppLink>
          </li>
          <li aria-hidden="true">/</li>
          <li className="font-bold text-ink-soft">猫種別ごはん量目安</li>
        </ol>
      </nav>

      {/* 犬／猫 切替タブ */}
      <div className="mt-4 inline-flex rounded-2xl border border-line bg-surface p-1 shadow-xs">
        <AppLink
          to="/breeds/"
          className="rounded-xl px-4 py-2 text-xs font-bold text-ink-soft hover:text-ink"
        >
          犬種別一覧（24犬種）
        </AppLink>
        <span className="rounded-xl bg-accent px-4 py-2 text-xs font-bold text-white">
          猫種別一覧（{breeds.length}猫種）
        </span>
      </div>

      <header className="mt-4 rounded-3xl border border-line bg-surface p-6 sm:p-8 shadow-[0_8px_24px_rgba(68,42,24,0.05)]">
        <p className="text-xs font-bold text-accent-deep">全{breeds.length}猫種対応</p>
        <h1 className="mt-1.5 font-display text-2xl font-extrabold text-ink sm:text-3xl">
          猫種別ごはん量・適正カロリー早見表
        </h1>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-ink-soft">
          日本猫（ミックス）からスコティッシュフォールド・マンチカン・アメリカンショートヘア・大型猫種（ラグドール・メインクーン）まで、人気{breeds.length}猫種の成猫体重目安・避妊去勢済み成猫の1日カロリー・標準フード（360kcal/100g換算）の給餌量目安をまとめました。
        </p>
        <div className="mt-4">
          <AppLink
            to="/cat/"
            className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-4 py-2.5 text-xs font-bold text-white shadow-sm shadow-accent/20 hover:bg-accent-hover transition-colors"
          >
            <Calculator className="h-4 w-4" aria-hidden="true" />
            猫のごはん計算機を開く
          </AppLink>
        </div>
      </header>

      <AdSlot slotKey="articleInfeed" format="auto" />

      <section className="mt-6 rounded-3xl border border-line bg-surface p-6 sm:p-7 shadow-[0_8px_24px_rgba(68,42,24,0.04)]">
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {breeds.map((breed) => {
            const ref = calcCatBreedReference(breed);
            const rangeLabel =
              breed.min !== null && breed.max !== null
                ? `約${fmtKg(breed.min)}〜${fmtKg(breed.max)}kg`
                : '個体差あり';

            return (
              <AppLink
                key={breed.id}
                to={
                  SITE_CONFIG.detailPagesEnabled
                    ? `/cat/breeds/${breed.id}/`
                    : `/cat/?breed=${breed.id}`
                }
                className="group flex flex-col justify-between rounded-2xl border border-line bg-[#FFFDFB] p-4 transition-all hover:border-accent/50 hover:bg-accent-soft/30"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-md bg-surface-soft px-2 py-0.5 text-[10px] font-bold text-ink-mute">
                      {breed.sizeLabel}
                    </span>
                    <ArrowRight
                      className="h-4 w-4 text-ink-mute transition-transform group-hover:translate-x-0.5 group-hover:text-accent"
                      aria-hidden="true"
                    />
                  </div>
                  <h2 className="mt-2 font-display text-base font-extrabold text-ink group-hover:text-accent-deep">
                    {breed.name}
                  </h2>
                  <p className="mt-1 text-xs text-ink-mute">
                    成猫体重目安：{rangeLabel}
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
                        {fmtKg(ref.avgWeight)}kg成猫の目安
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
    </main>
  );
};
