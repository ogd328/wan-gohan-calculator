import React from 'react';
import {
  TrendingDown,
  TrendingUp,
  Scale,
  Copy,
  Printer,
  AlertTriangle,
  Info,
  ChevronDown,
  PackageCheck,
  Sparkles,
  Coins,
} from 'lucide-react';
import { catFoodById } from '../data/catFoods';
import { foodById } from '../data/foods';
import {
  CAT_KCAL_PER_KG,
  SIZE_KCAL_PER_KG,
  currentBreedLabel,
  fmt,
  fmtInt,
  fmtKg,
  statusLabel,
} from '../lib/calc';
import { AppLink } from '../lib/router';
import { AffiliateLinks } from './AffiliateLinks';
import type { CalcResult, CalcValidResult, DogProfile } from '../types/dog';

interface ResultPanelProps {
  profile: DogProfile;
  calc: CalcResult;
  onCopy: (c: CalcValidResult) => void;
  onPrint: () => void;
}

function formatWeeks(a: number, b: number): string {
  const f = (x: number) => (x < 1 ? '1週間未満' : `${Math.ceil(x)}週間`);
  const fa = f(a);
  const fb = f(b);
  return fa === fb ? fa : `${fa}〜${fb}`;
}

function formatMonths(d1: Date, d2: Date): string {
  const f = (d: Date) => `${d.getFullYear()}年${d.getMonth() + 1}月`;
  const a = f(d1);
  const b = f(d2);
  if (a === b) return `${a}頃`;
  if (d1.getFullYear() === d2.getFullYear()) {
    return `${a}〜${d2.getMonth() + 1}月頃`;
  }
  return `${a}〜${b}頃`;
}

export const ResultPanel: React.FC<ResultPanelProps> = ({
  profile,
  calc,
  onCopy,
  onPrint,
}) => {
  if (!calc.valid) {
    return (
      <section
        aria-label="計算結果"
        className="rounded-3xl border border-line bg-surface p-8 text-center shadow-[0_12px_32px_rgba(68,42,24,0.07)] print-card"
      >
        <p className="font-display text-base font-extrabold text-ink">
          現在の体重と目標体重を入力してください
        </p>
        <p className="mt-1.5 text-xs text-ink-mute">
          0.5〜120kgの範囲で1日の適正カロリーと給与量を計算します
        </p>
      </section>
    );
  }

  const isCat = calc.species === 'cat';

  const StatusIcon =
    calc.status === 'loss'
      ? TrendingDown
      : calc.status === 'gain'
        ? TrendingUp
        : Scale;

  const statusAccentClass =
    calc.status === 'loss'
      ? 'text-accent-deep'
      : calc.status === 'gain'
        ? 'text-sky-brand'
        : 'text-mint';

  const activeTreats = calc.treatResults
    .map((r, i) => ({
      r,
      name: profile.treats[i]?.name?.trim() || `おやつ${i + 1}`,
      id: profile.treats[i]?.id ?? String(i),
    }))
    .filter((item) => item.r.perPiece > 0);

  const detailLines: string[] = [];
  detailLines.push(
    `対象：${profile.name}（${currentBreedLabel(profile)}${
      !isCat && profile.breedMode === 'mix' ? ' · ミックス犬' : ''
    }）`
  );
  if (!isCat && profile.breedMode === 'mix') {
    detailLines.push('ミックス犬の体重目安：両親の成犬体重レンジの平均から推定（個体差大）');
  }
  detailLines.push(`現在体重 ${fmtKg(calc.w)}kg のRER：${fmtInt(calc.rerCurrent)} kcal`);
  if (calc.full && calc.factor !== null) {
    let factorTxt = `RER × ${calc.factor.toFixed(2)}`;
    if (Math.abs(calc.activityMult - 1) > 0.001) {
      factorTxt += `（活動量 ×${calc.activityMult.toFixed(2)}）`;
    }
    detailLines.push(`維持カロリー：${fmtInt(calc.mainCurrent)} kcal（${factorTxt}）`);
  } else {
    detailLines.push(
      `維持カロリー：${fmtInt(calc.mainCurrent)} kcal（体重 × ${
        isCat ? CAT_KCAL_PER_KG : SIZE_KCAL_PER_KG[calc.size]
      } kcal/kg）`
    );
  }
  if (calc.status === 'loss') {
    if (calc.plan?.custom) {
      const cp = calc.plan.custom;
      detailLines.push(
        `減量中の給与カロリー：${fmtInt(calc.allowance)} kcal（目標期間 ${
          cp.targetWeeks
        }週間 · 1日あたり約${fmtInt(cp.dailyDeficit)}kcal減${
          cp.clampedToFloor ? '・安全下限適用' : ''
        }）`
      );
    } else {
      detailLines.push(
        `減量中の給与カロリー：${fmtInt(calc.allowance)} kcal（目標体重のRER${
          isCat ? '×0.8' : ''
        } ${fmtInt(calc.rerTarget * (isCat ? 0.8 : 1))} kcal）`
      );
    }
  } else if (calc.status === 'gain') {
    detailLines.push(
      `増量中の給与カロリー：${fmtInt(calc.allowance)} kcal（目標体重の維持カロリー × 1.15）`
    );
  }
  if (calc.isCustomTreatMode) {
    detailLines.push(
      `おやつ調整合計：${fmtInt(calc.treatBudget)} kcal（1日の約${calc.treatPct}% · 10%目安 ${fmtInt(
        calc.treatLimit
      )} kcal）`
    );
  } else {
    detailLines.push(`おやつ上限（10%）：${fmtInt(calc.treatLimit)} kcal`);
  }
  if (calc.wetKcalUsed > 0) {
    detailLines.push(
      `ウェット併用：1日 ${fmtInt(calc.wetGrams)}g（${fmtInt(calc.wetKcalUsed)} kcal 差し引き）`
    );
  }
  if (calc.foodKcal > 0 && calc.foodGrams !== null) {
    detailLines.push(
      `主食フード：${fmt(calc.foodKcal, 1)} kcal/100g → 1日 ${fmtInt(
        calc.foodGrams
      )} g（1日${calc.mealsPerDay}回 · 1回約${fmt(calc.perMeal ?? 0, 1)} g）`
    );
  }
  activeTreats.forEach(({ r, name }) => {
    if (calc.isCustomTreatMode) {
      detailLines.push(
        r.giveCount !== null
          ? `${name}：${r.giveCount}個（約${fmtInt(r.givenKcal)} kcal · 1個 ${fmt(
              r.perPiece,
              1
            )} kcal）`
          : `${name}：未指定（1個 ${fmt(r.perPiece, 1)} kcal · 10%上限 ${r.pieces} 個）`
      );
    } else {
      detailLines.push(
        `${name}：1個 ${fmt(r.perPiece, 1)} kcal → 上限 ${r.pieces} 個`
      );
    }
  });
  if (calc.bagDays !== null) {
    detailLines.push(`フード残り：${fmtInt(calc.bag)} g → 約${calc.bagDays}日分`);
  }
  if (calc.monthlyCostYen !== null && calc.dailyCostYen !== null) {
    detailLines.push(
      `主食の食費目安：1日 約${fmtInt(calc.dailyCostYen)}円 ／ 月額 約${fmtInt(
        calc.monthlyCostYen
      )}円`
    );
  }

  const treatKcalShare = Math.round(
    calc.isCustomTreatMode ? calc.treatBudget : calc.treatLimit
  );
  const foodKcalShare = Math.max(0, Math.round(calc.allowance - treatKcalShare));
  const selectedFood = isCat
    ? catFoodById(profile.foodId)
    : foodById(profile.foodId);
  const showRestockReminder =
    calc.bagDays !== null && calc.bagDays <= 10 && Boolean(selectedFood);
  const showDietSuggestion =
    calc.status === 'loss' && (!selectedFood || !selectedFood.diet);
  const dietCompareUrl = isCat ? '/cat/foods/?diet=1' : '/foods/?diet=1';

  return (
    <section
      id="result-section"
      aria-label="計算結果"
      aria-live="polite"
      className="overflow-hidden rounded-3xl border border-line bg-surface shadow-[0_12px_36px_rgba(68,42,24,0.08)] print-card"
    >
      {/* サニー・ヒーローカロリーエリア */}
      <div className="bg-gradient-to-br from-[#FFF4EA] via-[#FFF8F2] to-[#EEF9F4] p-6 sm:p-7 border-b border-line-subtle">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-xs">
            <StatusIcon
              className={`h-4 w-4 shrink-0 ${statusAccentClass}`}
              aria-hidden="true"
            />
            <span className={`font-display font-extrabold ${statusAccentClass}`}>
              {statusLabel(calc.status)}
            </span>
            <span className="text-ink-mute" aria-hidden="true">·</span>
            <span className="font-bold text-ink">{profile.name}</span>
          </div>
          <span className="font-numeral tabular-nums text-xs font-bold text-ink-soft">
            {fmtKg(calc.w)}kg → {fmtKg(calc.t)}kg
          </span>
        </div>

        <p className="mt-4 text-xs font-bold text-ink-soft">
          1日にあげていいカロリー
        </p>
        <div className="mt-1 flex items-baseline gap-2">
          <span className="font-numeral tabular-nums text-[54px] font-extrabold leading-none tracking-tight text-accent-deep sm:text-[60px]">
            {fmtInt(calc.allowance)}
          </span>
          <span className="font-numeral text-base font-bold text-ink-soft">
            kcal / 日
          </span>
        </div>

        {/* 配分ビジュアルバー */}
        <div className="mt-5">
          <div
            className="flex h-2.5 w-full overflow-hidden rounded-full bg-surface shadow-inner"
            aria-hidden="true"
          >
            <div className="h-full bg-mint transition-all duration-200" style={{ width: `${calc.foodPct}%` }} />
            <div
              className={`h-full transition-all duration-200 ${
                calc.treatPct > 20 ? 'bg-amber-brand' : 'bg-accent-bright'
              }`}
              style={{ width: `${calc.treatPct}%` }}
            />
          </div>
          <div className="mt-2 flex items-center justify-between gap-2 text-[11px] text-ink-soft">
            <span className="tabular-nums">
              主食 {calc.foodPct}% ·{' '}
              <strong className="font-numeral font-bold text-mint">
                {fmtInt(foodKcalShare)} kcal
              </strong>
            </span>
            <span className="tabular-nums">
              {calc.isCustomTreatMode ? `おやつ ${calc.treatPct}%` : 'おやつ上限 10%'} ·{' '}
              <strong
                className={`font-numeral font-bold ${
                  calc.treatPct > 20 ? 'text-amber-brand' : 'text-accent-deep'
                }`}
              >
                {fmtInt(treatKcalShare)} kcal
              </strong>
            </span>
          </div>
        </div>
      </div>

      {/* メインボディ */}
      <div className="p-6 sm:p-7">
        {/* キッチン計量用 2-Up プライマリハイライト */}
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-2xl bg-accent-soft p-4">
            <span className="block text-[11px] font-bold text-ink-soft">
              {calc.wetKcalUsed > 0 ? '1日のドライ量' : '1日のフード量'}
            </span>
            <div className="mt-1.5 flex items-baseline gap-1">
              <strong className="font-numeral tabular-nums text-3xl font-extrabold leading-none text-accent-deep">
                {calc.foodGrams === null ? '—' : fmtInt(calc.foodGrams)}
              </strong>
              <span className="text-xs font-bold text-ink-soft">g/日</span>
            </div>
            <span className="mt-1 block text-[10.5px] text-ink-mute">
              {calc.isCustomTreatMode
                ? calc.treatBudget === 0
                  ? calc.wetKcalUsed > 0
                    ? 'ウェット込み・おやつなし'
                    : 'おやつなし'
                  : `${calc.wetKcalUsed > 0 ? 'ウェット・' : ''}おやつ${fmtInt(
                      calc.treatBudget
                    )}kcal差引`
                : calc.wetKcalUsed > 0
                  ? 'ウェット・おやつ上限込み'
                  : 'おやつ上限込み'}
            </span>
          </div>

          <div className="rounded-2xl bg-mint-soft p-4">
            <span className="block text-[11px] font-bold text-ink-soft">
              1回あたり（1日{calc.mealsPerDay}回）
            </span>
            <div className="mt-1.5 flex items-baseline gap-1">
              <strong className="font-numeral tabular-nums text-3xl font-extrabold leading-none text-mint">
                {calc.perMeal === null ? '—' : fmt(calc.perMeal, 1)}
              </strong>
              <span className="text-xs font-bold text-ink-soft">g/回</span>
            </div>
            <span className="mt-1 block text-[10.5px] text-ink-mute">
              1日 {calc.mealsPerDay} 回に分けて給与
            </span>
          </div>
        </div>

        {/* ウェット併用サマリー */}
        {calc.wetKcalUsed > 0 && (
          <div className="mt-3 rounded-2xl bg-mint-soft/60 px-4 py-2.5 text-xs text-ink-soft">
            混ぜるウェット／フレッシュフード：{' '}
            <strong className="font-numeral font-extrabold text-mint">
              1日 {fmtInt(calc.wetGrams)} g（{fmtInt(calc.wetKcalUsed)} kcal）
            </strong>
          </div>
        )}

        {/* 月額・日額の食費目安 */}
        {calc.monthlyCostYen !== null && calc.dailyCostYen !== null && (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-line bg-surface-soft px-4 py-3 text-xs">
            <div className="flex items-center gap-1.5 font-bold text-ink">
              <Coins className="h-4 w-4 text-accent" aria-hidden="true" />
              <span>主食の食費目安</span>
            </div>
            <div className="font-numeral tabular-nums text-right">
              <span className="text-ink-soft">1日 約{fmtInt(calc.dailyCostYen)}円</span>
              <span className="mx-1.5 text-ink-mute" aria-hidden="true">·</span>
              <strong className="text-sm font-extrabold text-accent-deep">
                月額 約{fmtInt(calc.monthlyCostYen)}円
              </strong>
              {calc.fullBagDays !== null && (
                <span className="ml-1.5 text-[11px] text-ink-mute">
                  （1袋 約{calc.fullBagDays}日分）
                </span>
              )}
            </div>
          </div>
        )}

        {/* 詳細リスト */}
        <dl className="mt-5 divide-y divide-line-subtle text-xs">
          {activeTreats.length > 0 ? (
            activeTreats.map(({ r, name, id }) => (
              <div
                key={id}
                className="flex items-baseline justify-between gap-3 py-3"
              >
                <dt className="truncate font-medium text-ink-soft">
                  おやつ：{name}
                </dt>
                <dd className="font-numeral tabular-nums text-right font-bold text-ink shrink-0">
                  {calc.isCustomTreatMode
                    ? r.giveCount !== null
                      ? `${r.giveCount}個 (${fmtInt(r.givenKcal)}kcal)`
                      : `未指定 (10%目安${r.pieces}個)`
                    : r.pieces === 0
                      ? '1個で上限超え'
                      : `${r.pieces}個まで (${fmt(r.perPiece, 1)}kcal)`}
                </dd>
              </div>
            ))
          ) : (
            <div className="flex items-baseline justify-between gap-3 py-3">
              <dt className="font-medium text-ink-soft">おやつ</dt>
              <dd className="text-ink-mute">カロリーを入力すると個数を計算</dd>
            </div>
          )}

          <div className="flex items-baseline justify-between gap-3 py-3">
            <dt className="font-medium text-ink-soft">
              {calc.wetKcalUsed > 0 ? 'ドライ（おやつなし時）' : 'フード（おやつなし時）'}
            </dt>
            <dd className="font-numeral tabular-nums text-right font-bold text-ink">
              {calc.foodGramsNoTreat === null
                ? '—'
                : `${fmtInt(calc.foodGramsNoTreat)}g/日 (1回${fmt(
                    calc.perMealNoTreat ?? 0,
                    1
                  )}g)`}
            </dd>
          </div>

          {calc.bagDays !== null && (
            <div className="flex items-baseline justify-between gap-3 py-3">
              <dt className="tabular-nums font-medium text-ink-soft">
                フード残り {fmtInt(calc.bag)}g
              </dt>
              <dd className="font-numeral tabular-nums text-right font-bold text-accent-deep">
                {calc.bagDays > 0 ? `約 ${calc.bagDays} 日分` : '1日分未満'}
              </dd>
            </div>
          )}
        </dl>

        {/* 減量・増量・維持プラン */}
        <div className="mt-5 border-t border-line-subtle pt-5">
          <div className="flex items-baseline justify-between gap-2">
            <h3 className="font-display text-sm font-extrabold text-ink">
              体重プラン
            </h3>
            {calc.plan && (
              <span className="font-numeral tabular-nums text-xs font-bold text-ink-soft">
                {calc.status === 'loss' ? '-' : '+'}
                {Math.abs(calc.diff).toFixed(1)}kg (
                {Math.round((Math.abs(calc.diff) / calc.w) * 100)}%)
              </span>
            )}
          </div>

          {calc.status === 'maintain' || !calc.plan ? (
            <p className="mt-2.5 text-xs leading-relaxed text-ink-soft">
              現在の体重{' '}
              <strong className="font-numeral tabular-nums font-bold text-mint">
                {fmtKg(calc.w)}kg
              </strong>{' '}
              をキープする設定です。体調や便の状態を見ながら微調整してください。
            </p>
          ) : calc.plan.custom ? (
            <>
              <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-3 rounded-2xl bg-surface-soft p-4">
                <div>
                  <span className="block text-[10.5px] font-bold text-ink-mute">
                    設定した目標期間
                  </span>
                  <strong className="font-numeral tabular-nums mt-0.5 block text-sm font-extrabold text-accent-deep">
                    {calc.plan.custom.targetWeeks}週間
                  </strong>
                </div>
                <div>
                  <span className="block text-[10.5px] font-bold text-ink-mute">
                    必要な減量ペース
                  </span>
                  <strong className="font-numeral tabular-nums mt-0.5 block text-sm font-extrabold text-ink">
                    -{fmtInt(calc.plan.custom.requiredPaceKg * 1000)}g/週
                  </strong>
                </div>
                <div className="col-span-2 flex flex-wrap items-baseline justify-between gap-2 border-t border-line pt-2.5">
                  <div>
                    <span className="block text-[10.5px] font-bold text-ink-mute">
                      到達予定日
                    </span>
                    <strong
                      suppressHydrationWarning
                      className="tabular-nums mt-0.5 block text-xs font-bold text-ink"
                    >
                      {calc.plan.custom.targetDate.getFullYear()}年
                      {calc.plan.custom.targetDate.getMonth() + 1}月
                      {calc.plan.custom.targetDate.getDate()}日頃
                    </strong>
                  </div>
                  <span
                    className={`text-[11px] font-bold ${
                      calc.plan.custom.paceStatus === 'too_fast'
                        ? 'text-amber-brand'
                        : 'text-mint'
                    }`}
                  >
                    {calc.plan.custom.paceStatus === 'too_fast'
                      ? `週${calc.plan.custom.requiredPacePct.toFixed(1)}% · 上限超え`
                      : calc.plan.custom.paceStatus === 'gentle'
                        ? `週${calc.plan.custom.requiredPacePct.toFixed(1)}% · ゆるやか`
                        : `週${calc.plan.custom.requiredPacePct.toFixed(1)}% · 安全範囲`}
                  </span>
                </div>
              </div>
              <p className="mt-2.5 text-[11px] leading-relaxed text-ink-mute">
                維持カロリーから1日約{fmtInt(calc.plan.custom.dailyDeficit)}
                kcal差し引いて算出（脂肪1kg≒7,700kcal換算）。
                {isCat
                  ? '当サイトの推奨目安は週0.5〜1%'
                  : '安全目安は週1〜2%'}
                （約{formatWeeks(calc.plan.weeksFast, calc.plan.weeksSlow)}）です。
              </p>
            </>
          ) : (
            <>
              <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-3 rounded-2xl bg-surface-soft p-4">
                <div>
                  <span className="block text-[10.5px] font-bold text-ink-mute">
                    安全なペース
                  </span>
                  <strong className="font-numeral tabular-nums mt-0.5 block text-xs font-extrabold text-ink">
                    週 {calc.status === 'loss' ? '-' : '+'}
                    {fmtInt(calc.plan.paceSlow * 1000)}〜
                    {fmtInt(calc.plan.paceFast * 1000)}g
                  </strong>
                </div>
                <div>
                  <span className="block text-[10.5px] font-bold text-ink-mute">
                    かかる期間
                  </span>
                  <strong className="tabular-nums mt-0.5 block text-xs font-extrabold text-ink">
                    約{formatWeeks(calc.plan.weeksFast, calc.plan.weeksSlow)}
                  </strong>
                </div>
                <div className="col-span-2 border-t border-line pt-2.5">
                  <span className="block text-[10.5px] font-bold text-ink-mute">
                    到達の目安
                  </span>
                  <strong
                    suppressHydrationWarning
                    className="tabular-nums mt-0.5 block text-xs font-extrabold text-accent-deep"
                  >
                    {formatMonths(calc.plan.dateFast, calc.plan.dateSlow)}
                  </strong>
                </div>
              </div>
              <p className="mt-2.5 text-[11px] leading-relaxed text-ink-mute">
                {isCat
                  ? '猫は肝リピドーシス予防のため週0.5〜1%の緩やかなペースを推奨目安としています（AAHA 2014原典は週0.5〜2%）。'
                  : '体重の1〜2%／週の安全ペース（AAHA 2014 Weight Management Guidelines）。'}
                {calc.status === 'loss'
                  ? isCat
                    ? '減量時は目標体重のRER×0.8を基準に設定しています。'
                    : '減量時は目標体重の安静時カロリー（RER）を基準にしています。'
                  : '増量時は目標体重の維持カロリーの15%増を基準にしています。'}
              </p>
            </>
          )}
        </div>

        {/* 獣医学的注意アラート */}
        {calc.warnings.length > 0 && (
          <ul className="mt-4 space-y-2">
            {calc.warnings.map((w, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2 rounded-2xl bg-amber-soft px-3.5 py-2.5 text-xs font-medium leading-relaxed text-amber-brand"
              >
                <AlertTriangle
                  className="mt-0.5 h-4 w-4 shrink-0 text-amber-brand"
                  aria-hidden="true"
                />
                <span>{w}</span>
              </li>
            ))}
          </ul>
        )}

        {/* 子犬・子猫・シニア補足メモ */}
        {calc.notes.length > 0 && (
          <ul className="mt-3 space-y-2">
            {calc.notes.map((n, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2 rounded-2xl bg-sky-soft px-3.5 py-2.5 text-xs font-medium leading-relaxed text-sky-brand"
              >
                <Info
                  className="mt-0.5 h-4 w-4 shrink-0 text-sky-brand"
                  aria-hidden="true"
                />
                <span>{n}</span>
              </li>
            ))}
          </ul>
        )}

        {/* 計算内訳アコーディオン */}
        <details className="group mt-5 border-t border-line-subtle pt-4">
          <summary className="flex min-h-[36px] cursor-pointer list-none items-center justify-between gap-2 text-xs font-bold text-ink-soft hover:text-accent-deep">
            <span>計算のくわしい内訳を見る</span>
            <ChevronDown
              className="h-4 w-4 text-ink-mute transition-transform duration-150 group-open:rotate-180"
              aria-hidden="true"
            />
          </summary>
          <div className="mt-3 space-y-2 text-xs leading-relaxed text-ink-soft">
            <ul className="list-disc space-y-1 pl-4 tabular-nums">
              {detailLines.map((line, i) => (
                <li key={i}>{line}</li>
              ))}
            </ul>
            <p className="text-[11px] text-ink-mute">
              RER＝70×体重(kg)^0.75。
              {calc.full
                ? '年齢・避妊/去勢・活動量の係数を乗算しています。'
                : isCat
                  ? 'かんたんモードは成猫標準 55 kcal/kg で算出しています。'
                  : 'かんたんモードはサイズ別 kcal/kg の標準値で算出しています。'}
            </p>
          </div>
        </details>

        {/* アクションボタン */}
        <div className="mt-5 flex flex-col gap-2.5 sm:flex-row no-print">
          <button
            type="button"
            onClick={() => onCopy(calc)}
            className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-1.5 rounded-2xl bg-accent px-4 py-2.5 text-xs font-bold text-white shadow-sm shadow-accent/25 transition-all duration-150 hover:bg-accent-hover active:scale-[0.98] cursor-pointer"
          >
            <Copy className="h-4 w-4" aria-hidden="true" />
            結果をコピー
          </button>
          <button
            type="button"
            onClick={onPrint}
            className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-1.5 rounded-2xl border-2 border-line bg-surface px-4 py-2.5 text-xs font-bold text-ink transition-colors duration-150 hover:bg-surface-soft cursor-pointer"
          >
            <Printer className="h-4 w-4" aria-hidden="true" />
            印刷・PDF保存
          </button>
        </div>

        {/* 買い替えリマインド（残量10日以下＆フード選択時） */}
        {showRestockReminder && selectedFood && (
          <div className="mt-4 rounded-2xl border border-accent/30 bg-accent-soft/75 p-4 no-print">
            <div className="flex items-start gap-2.5">
              <PackageCheck
                className="mt-0.5 h-4 w-4 shrink-0 text-accent-deep"
                aria-hidden="true"
              />
              <div className="min-w-0 flex-1 space-y-2">
                <p className="text-xs font-bold text-ink">
                  フード残り{' '}
                  <span className="font-numeral text-accent-deep">
                    {calc.bagDays && calc.bagDays > 0 ? `約${calc.bagDays}日分` : '1日分未満'}
                  </span>{' '}
                  — そろそろ買い替え時期です
                </p>
                <p className="text-[11px] leading-relaxed text-ink-soft">
                  {selectedFood.brand} {selectedFood.product} の在庫・価格を各ショップで確認できます。
                </p>
                <AffiliateLinks food={selectedFood} variant="inline" />
              </div>
            </div>
          </div>
        )}

        {/* 減量時のダイエットフード提案 */}
        {showDietSuggestion && (
          <div className="mt-4 rounded-2xl border border-mint/30 bg-mint-soft/75 p-4 no-print">
            <div className="flex items-start gap-2.5">
              <Sparkles
                className="mt-0.5 h-4 w-4 shrink-0 text-mint"
                aria-hidden="true"
              />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-ink">
                  減量中は低カロリー（ダイエット用）フードも選択肢
                </p>
                <p className="mt-1 text-[11px] leading-relaxed text-ink-soft">
                  100gあたり305〜340kcal前後のダイエット用フードに切り替えると、同じカロリーでもごはんの量（g）を増やして満足感を保ちやすくなります。
                </p>
                <AppLink
                  to={dietCompareUrl}
                  className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-mint hover:underline"
                >
                  ダイエット用フードを比較する →
                </AppLink>
              </div>
            </div>
          </div>
        )}

        {/* 注記 */}
        <div className="mt-5 space-y-1.5 border-t border-line-subtle pt-4 text-[11px] leading-relaxed text-ink-mute">
          <p>
            ※ 一般的な目安です。持病・妊娠・授乳中・成長期は獣医師へご相談ください。
          </p>
          {profile.treats.length > 1 && (
            <p>
              ※ 複数のおやつを与える際は、合計が {fmtInt(calc.treatLimit)}kcal 以内に収まるよう調整してください。
            </p>
          )}
          {!isCat && profile.breedMode === 'mix' && (
            <p>
              ※ ミックス犬の成犬体重目安は両親レンジの平均推定です。実測体重を優先してください。
            </p>
          )}
        </div>
      </div>
    </section>
  );
};
