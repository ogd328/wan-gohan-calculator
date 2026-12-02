import React from 'react';
import { BREEDS, SIZE_ORDER, breedById } from '../data/breeds';
import { CAT_BREEDS, catBreedById } from '../data/catBreeds';
import { currentBreedLabel, fmtKg, mixAdultRange } from '../lib/calc';
import type {
  ActivityLevel,
  AgeStage,
  CalcResult,
  DogProfile,
  MealsPerDay,
  NeuteredStatus,
} from '../types/dog';

interface DogInfoSectionProps {
  profile: DogProfile;
  calc: CalcResult;
  onChange: (patch: Partial<DogProfile>) => void;
}

export const DogInfoSection: React.FC<DogInfoSectionProps> = ({
  profile,
  calc,
  onChange,
}) => {
  const simple = profile.mode === 'simple';
  const isCat = profile.species === 'cat';

  const mealOptions: { value: MealsPerDay; label: string; sub: string }[] = [
    { value: 1, label: '1回', sub: '1日1食' },
    { value: 2, label: '2回', sub: '朝・夕' },
    { value: 3, label: '3回', sub: '朝・昼・夕' },
    { value: 4, label: '4回', sub: isCat ? '子猫・分食' : '子犬・分食' },
  ];

  const groupedBreeds = SIZE_ORDER.map((size) => ({
    size,
    items: BREEDS.filter((b) => b.size === size),
  }));
  const otherBreeds = BREEDS.filter((b) => !b.size);

  const renderBreedOptions = () => (
    <>
      {groupedBreeds.map((g) => (
        <optgroup key={g.size} label={g.size}>
          {g.items.map((b) => (
            <option key={b.id} value={b.id}>
              {b.name}
            </option>
          ))}
        </optgroup>
      ))}
      {otherBreeds.length > 0 && (
        <optgroup label="その他">
          {otherBreeds.map((b) => (
            <option key={b.id} value={b.id}>
              {b.name}
            </option>
          ))}
        </optgroup>
      )}
    </>
  );

  let breedHintText = isCat
    ? '成猫の体格目安をもとに体重プランをチェックします'
    : '体重からサイズ（超小型〜大型）を判定して計算します';

  if (isCat) {
    const cb = catBreedById(profile.breed);
    if (cb?.min !== null && cb?.max !== null && cb) {
      breedHintText = `成猫の体重目安：約${cb.min}〜${cb.max}kg（${cb.sizeLabel}）`;
    }
  } else if (profile.breedMode === 'mix') {
    const range = mixAdultRange(breedById(profile.mixA), breedById(profile.mixB));
    if (range) {
      const txt =
        range.min === range.max
          ? `約${fmtKg(range.min)}kg`
          : `約${fmtKg(range.min)}〜${fmtKg(range.max)}kg`;
      breedHintText = `ミックス犬の成犬体重目安（推定）：${txt}（${currentBreedLabel(
        profile
      )} · 個体差大）`;
    } else {
      breedHintText = 'ミックス犬は体重からサイズ（超小型〜大型）を判定して計算します';
    }
  } else {
    const b = breedById(profile.breed);
    if (b?.min !== null && b?.max !== null && b) {
      breedHintText =
        b.min === b.max
          ? `成犬の体重目安：約${b.min}kg（個体差あり · ${b.size}）`
          : `成犬の体重目安：約${b.min}〜${b.max}kg（${b.size}）`;
    }
  }

  const handleNumberChange = (key: 'weight' | 'target', rawValue: string) => {
    if (rawValue === '') {
      onChange({ [key]: null });
      return;
    }
    const parsed = parseFloat(rawValue);
    onChange({ [key]: Number.isFinite(parsed) ? parsed : null });
  };

  return (
    <div className="space-y-5">
      {/* 計算モード切替 */}
      <section
        aria-label="計算モード"
        className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-line bg-surface px-5 py-4 shadow-[0_6px_22px_rgba(68,42,24,0.05)] no-print"
      >
        <div className="min-w-0 flex-1">
          <h2 className="font-display text-sm font-extrabold text-ink">
            計算モード
          </h2>
          <p className="mt-0.5 text-xs text-ink-soft">
            {simple
              ? isCat
                ? 'かんたん：避妊・去勢済み成猫の標準値（55 kcal/kg）でサッと計算します。'
                : 'かんたん：避妊・去勢済み成犬の標準値（サイズ別 kcal/kg）でサッと計算します。'
              : 'しっかり：年齢・避妊/去勢・活動量から RER×係数 で細かく計算します。'}
          </p>
        </div>
        <div
          className="inline-flex rounded-xl bg-surface-soft p-1"
          role="group"
          aria-label="計算モードの切り替え"
        >
          <button
            type="button"
            onClick={() => onChange({ mode: 'simple' })}
            aria-pressed={simple}
            className={`min-h-[38px] rounded-lg px-4 py-1.5 text-xs font-bold transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
              simple
                ? 'bg-surface text-accent-deep shadow-xs'
                : 'text-ink-soft hover:text-ink'
            }`}
          >
            かんたん
          </button>
          <button
            type="button"
            onClick={() => onChange({ mode: 'full' })}
            aria-pressed={!simple}
            className={`min-h-[38px] rounded-lg px-4 py-1.5 text-xs font-bold transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
              !simple
                ? 'bg-surface text-accent-deep shadow-xs'
                : 'text-ink-soft hover:text-ink'
            }`}
          >
            しっかり
          </button>
        </div>
      </section>

      {/* STEP 1: 愛犬・愛猫のこと */}
      <section
        id="dog-section"
        className="scroll-mt-20 rounded-3xl border border-line bg-surface p-6 sm:p-7 shadow-[0_8px_28px_rgba(68,42,24,0.05)] print-card"
      >
        <div className="mb-6 flex items-center gap-3">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#FF954D] to-[#EB6824] font-numeral text-sm font-bold text-white shadow-sm shadow-accent/25">
            1
          </span>
          <div>
            <h2 className="font-display text-lg font-extrabold leading-snug text-ink">
              {isCat ? '愛猫のことをおしえてね' : '愛犬のことをおしえてね'}
            </h2>
            <p className="text-xs text-ink-mute">
              {isCat
                ? 'ミックス・日本猫から人気の純血猫種まで16種対応しています'
                : '純血種・ミックス犬どちらも対応しています'}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {/* 犬種 / 猫種 */}
          <div className="sm:col-span-2">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor={profile.breedMode === 'pure' || isCat ? 'breed' : 'mixA'}
                className="text-xs font-bold text-ink-soft"
              >
                {isCat ? '猫種' : '犬種'}
              </label>
              {!isCat && (
                <div
                  className="inline-flex rounded-xl bg-surface-soft p-1"
                  role="group"
                  aria-label="犬種タイプ"
                >
                  <button
                    type="button"
                    onClick={() => onChange({ breedMode: 'pure' })}
                    aria-pressed={profile.breedMode === 'pure'}
                    className={`min-h-[34px] rounded-lg px-3 py-1 text-xs font-bold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                      profile.breedMode === 'pure'
                        ? 'bg-surface text-accent-deep shadow-xs'
                        : 'text-ink-soft hover:text-ink'
                    }`}
                  >
                    純血種
                  </button>
                  <button
                    type="button"
                    onClick={() => onChange({ breedMode: 'mix' })}
                    aria-pressed={profile.breedMode === 'mix'}
                    className={`min-h-[34px] rounded-lg px-3 py-1 text-xs font-bold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                      profile.breedMode === 'mix'
                        ? 'bg-surface text-accent-deep shadow-xs'
                        : 'text-ink-soft hover:text-ink'
                    }`}
                  >
                    ミックス犬
                  </button>
                </div>
              )}
            </div>

            {isCat ? (
              <select
                id="breed"
                value={profile.breed}
                onChange={(e) => onChange({ breed: e.target.value })}
                className="h-12 w-full rounded-xl border-2 border-line bg-[#FFFDFB] px-3.5 text-sm font-bold text-ink transition-colors focus:border-accent focus:bg-surface focus:outline-none cursor-pointer"
              >
                {CAT_BREEDS.map((cb) => (
                  <option key={cb.id} value={cb.id}>
                    {cb.name}
                  </option>
                ))}
              </select>
            ) : profile.breedMode === 'pure' ? (
              <select
                id="breed"
                value={profile.breed}
                onChange={(e) => onChange({ breed: e.target.value })}
                className="h-12 w-full rounded-xl border-2 border-line bg-[#FFFDFB] px-3.5 text-sm font-bold text-ink transition-colors focus:border-accent focus:bg-surface focus:outline-none cursor-pointer"
              >
                {renderBreedOptions()}
              </select>
            ) : (
              <div className="grid grid-cols-1 items-end gap-2.5 sm:grid-cols-[1fr_auto_1fr]">
                <div>
                  <span className="mb-1 block text-[11px] font-bold text-ink-mute">
                    犬種 A
                  </span>
                  <select
                    id="mixA"
                    value={profile.mixA}
                    onChange={(e) => onChange({ mixA: e.target.value })}
                    aria-label="ミックス犬の犬種A"
                    className="h-12 w-full rounded-xl border-2 border-line bg-[#FFFDFB] px-3 text-sm font-bold text-ink focus:border-accent focus:bg-surface focus:outline-none cursor-pointer"
                  >
                    {renderBreedOptions()}
                  </select>
                </div>
                <span
                  className="hidden pb-3 text-center font-numeral text-base font-bold text-accent sm:block"
                  aria-hidden="true"
                >
                  ×
                </span>
                <div>
                  <span className="mb-1 block text-[11px] font-bold text-ink-mute">
                    犬種 B
                  </span>
                  <select
                    id="mixB"
                    value={profile.mixB}
                    onChange={(e) => onChange({ mixB: e.target.value })}
                    aria-label="ミックス犬の犬種B"
                    className="h-12 w-full rounded-xl border-2 border-line bg-[#FFFDFB] px-3 text-sm font-bold text-ink focus:border-accent focus:bg-surface focus:outline-none cursor-pointer"
                  >
                    {renderBreedOptions()}
                  </select>
                </div>
              </div>
            )}
            <p className="mt-1.5 text-xs text-ink-mute">{breedHintText}</p>
          </div>

          {/* 現在体重 */}
          <div>
            <label
              htmlFor="weight"
              className="mb-1.5 block text-xs font-bold text-ink-soft"
            >
              現在の体重
            </label>
            <div className="relative">
              <input
                id="weight"
                type="number"
                inputMode="decimal"
                step="0.1"
                min="0.5"
                max="120"
                value={profile.weight ?? ''}
                onChange={(e) => handleNumberChange('weight', e.target.value)}
                placeholder={isCat ? '4.0' : '3.5'}
                className="font-numeral tabular-nums h-12 w-full rounded-xl border-2 border-line bg-[#FFFDFB] pl-3.5 pr-11 text-base font-bold text-ink transition-colors focus:border-accent focus:bg-surface focus:outline-none"
              />
              <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-ink-mute">
                kg
              </span>
            </div>
          </div>

          {/* 目標体重 */}
          <div>
            <label
              htmlFor="target"
              className="mb-1.5 block text-xs font-bold text-ink-soft"
            >
              目標体重
            </label>
            <div className="relative">
              <input
                id="target"
                type="number"
                inputMode="decimal"
                step="0.1"
                min="0.5"
                max="120"
                value={profile.target ?? ''}
                onChange={(e) => handleNumberChange('target', e.target.value)}
                placeholder={isCat ? '4.0' : '3.0'}
                className="font-numeral tabular-nums h-12 w-full rounded-xl border-2 border-line bg-[#FFFDFB] pl-3.5 pr-11 text-base font-bold text-ink transition-colors focus:border-accent focus:bg-surface focus:outline-none"
              />
              <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-ink-mute">
                kg
              </span>
            </div>
          </div>

          {/* 年齢区分 */}
          <div className="sm:col-span-2">
            <label
              htmlFor="age"
              className="mb-1.5 block text-xs font-bold text-ink-soft"
            >
              年齢区分
            </label>
            <select
              id="age"
              value={profile.age}
              onChange={(e) => onChange({ age: e.target.value as AgeStage })}
              className="h-12 w-full rounded-xl border-2 border-line bg-[#FFFDFB] px-3.5 text-sm font-bold text-ink focus:border-accent focus:bg-surface focus:outline-none cursor-pointer"
            >
              <option value="puppy0">{isCat ? '子猫（〜4ヶ月）' : '子犬（〜4ヶ月）'}</option>
              <option value="puppy">{isCat ? '子猫（4ヶ月〜1歳）' : '子犬（4ヶ月〜1歳）'}</option>
              <option value="adult">{isCat ? '成猫（1〜7歳）' : '成犬（1〜7歳）'}</option>
              <option value="senior">{isCat ? '高齢猫（7歳〜）' : '高齢犬（7歳〜）'}</option>
            </select>
            {simple && (
              <p className="mt-1.5 text-xs text-ink-mute">
                ※かんたんモードでは計算に使いません（フード候補の絞り込みに使います）
              </p>
            )}
          </div>

          {/* しっかりモード専用 */}
          {!simple && (
            <>
              <div>
                <label
                  htmlFor="neuter"
                  className="mb-1.5 block text-xs font-bold text-ink-soft"
                >
                  避妊・去勢
                </label>
                <select
                  id="neuter"
                  value={profile.neutered}
                  onChange={(e) =>
                    onChange({ neutered: e.target.value as NeuteredStatus })
                  }
                  className="h-12 w-full rounded-xl border-2 border-line bg-[#FFFDFB] px-3.5 text-sm font-bold text-ink focus:border-accent focus:bg-surface focus:outline-none cursor-pointer"
                >
                  <option value="yes">済み</option>
                  <option value="no">していない</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="activity"
                  className="mb-1.5 block text-xs font-bold text-ink-soft"
                >
                  活動量
                </label>
                <select
                  id="activity"
                  value={profile.activity}
                  onChange={(e) =>
                    onChange({ activity: e.target.value as ActivityLevel })
                  }
                  className="h-12 w-full rounded-xl border-2 border-line bg-[#FFFDFB] px-3.5 text-sm font-bold text-ink focus:border-accent focus:bg-surface focus:outline-none cursor-pointer"
                >
                  <option value="low">
                    {isCat ? '少なめ（のんびり室内）' : '少なめ（お散歩短め）'}
                  </option>
                  <option value="normal">ふつう</option>
                  <option value="high">
                    {isCat ? '活発（よく遊び走る）' : '活発（よく走る）'}
                  </option>
                </select>
              </div>
            </>
          )}

          {/* 1日の給餌回数（1〜4回） */}
          <div className="sm:col-span-2">
            <div className="mb-2 flex items-baseline justify-between gap-2">
              <span className="text-xs font-bold text-ink-soft">
                1日のごはん回数
              </span>
              <span className="text-[11px] text-ink-mute">
                1回あたりの計量目安に反映されます
              </span>
            </div>
            <div
              className="grid grid-cols-4 gap-2"
              role="group"
              aria-label="1日のごはん回数"
            >
              {mealOptions.map((opt) => {
                const active = profile.mealsPerDay === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => onChange({ mealsPerDay: opt.value })}
                    aria-pressed={active}
                    className={`flex min-h-[54px] flex-col items-center justify-center rounded-xl border-2 px-2 py-1.5 transition-all duration-150 cursor-pointer ${
                      active
                        ? 'border-accent bg-accent-soft text-accent-deep'
                        : 'border-line bg-[#FFFDFB] text-ink-soft hover:border-accent/40 hover:text-ink'
                    }`}
                  >
                    <span className="font-display tabular-nums text-sm font-extrabold leading-tight whitespace-nowrap">
                      {opt.label}
                    </span>
                    <span
                      className={`text-[10.5px] whitespace-nowrap ${
                        active ? 'text-accent-deep/80 font-medium' : 'text-ink-mute'
                      }`}
                    >
                      {opt.sub}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* 目標体重との差 */}
        <div className="mt-5 rounded-2xl bg-accent-soft px-4 py-3 text-xs text-ink-soft">
          {!calc.valid ? (
            <span>
              現在の体重と目標体重（0.5〜120kg）を入れると、減量・増量のペースまで計算します。
            </span>
          ) : calc.status === 'maintain' ? (
            <span>
              目標との差はほとんどありません。
              <strong className="font-bold text-mint">今の体重をキープ</strong>
              する給与量を計算します。
            </span>
          ) : calc.status === 'loss' ? (
            <span>
              現在より{' '}
              <strong className="font-numeral tabular-nums font-bold text-accent-deep">
                {Math.abs(calc.diff).toFixed(1)}kg 少ない
              </strong>{' '}
              目標です。無理のないペースで減量しましょう。
            </span>
          ) : (
            <span>
              現在より{' '}
              <strong className="font-numeral tabular-nums font-bold text-sky-brand">
                {Math.abs(calc.diff).toFixed(1)}kg 多い
              </strong>{' '}
              目標です。少しずつ増やしていきましょう。
            </span>
          )}
        </div>

        {/* 減量目標期間（減量プランのときのみ表示） */}
        {calc.valid && calc.status === 'loss' && calc.plan && (() => {
          const safeMinWeeks = Math.max(1, Math.ceil(calc.plan.weeksFast));
          const safeMaxWeeks = Math.max(safeMinWeeks, Math.ceil(calc.plan.weeksSlow));
          const custom = calc.plan.custom;

          return (
            <div className="mt-5 border-t border-line-subtle pt-5">
              <div className="mb-2.5 flex flex-wrap items-baseline justify-between gap-2">
                <label
                  htmlFor="targetWeeks"
                  className="text-xs font-bold text-ink-soft"
                >
                  減量目標期間（任意）
                </label>
                <span className="font-numeral tabular-nums text-[11px] font-semibold text-mint">
                  安全目安 {safeMinWeeks}
                  {safeMaxWeeks > safeMinWeeks ? `〜${safeMaxWeeks}` : ''}週間
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => onChange({ targetWeeks: null })}
                  aria-pressed={profile.targetWeeks === null}
                  className={`min-h-[40px] rounded-xl border-2 px-3 py-1.5 text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    profile.targetWeeks === null
                      ? 'border-accent bg-accent text-white'
                      : 'border-line bg-[#FFFDFB] text-ink-soft hover:border-accent/40 hover:text-ink'
                  }`}
                >
                  おまかせ
                </button>

                <button
                  type="button"
                  onClick={() => onChange({ targetWeeks: safeMinWeeks })}
                  aria-pressed={profile.targetWeeks === safeMinWeeks}
                  className={`tabular-nums min-h-[40px] rounded-xl border-2 px-3 py-1.5 text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    profile.targetWeeks === safeMinWeeks
                      ? 'border-accent bg-accent text-white'
                      : 'border-line bg-[#FFFDFB] text-ink-soft hover:border-accent/40 hover:text-ink'
                  }`}
                >
                  しっかり（{safeMinWeeks}週）
                </button>

                {safeMaxWeeks !== safeMinWeeks && (
                  <button
                    type="button"
                    onClick={() => onChange({ targetWeeks: safeMaxWeeks })}
                    aria-pressed={profile.targetWeeks === safeMaxWeeks}
                    className={`tabular-nums min-h-[40px] rounded-xl border-2 px-3 py-1.5 text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      profile.targetWeeks === safeMaxWeeks
                        ? 'border-accent bg-accent text-white'
                        : 'border-line bg-[#FFFDFB] text-ink-soft hover:border-accent/40 hover:text-ink'
                    }`}
                  >
                    ゆっくり（{safeMaxWeeks}週）
                  </button>
                )}

                <div className="relative ml-auto min-w-[126px] flex-1 sm:flex-initial">
                  <input
                    id="targetWeeks"
                    type="number"
                    inputMode="numeric"
                    min="1"
                    max="104"
                    step="1"
                    value={profile.targetWeeks ?? ''}
                    onChange={(e) => {
                      const raw = e.target.value;
                      if (raw === '') {
                        onChange({ targetWeeks: null });
                        return;
                      }
                      const v = parseInt(raw, 10);
                      if (Number.isFinite(v) && v >= 1) {
                        onChange({ targetWeeks: Math.min(104, v) });
                      }
                    }}
                    placeholder="週数を指定"
                    aria-label="減量目標期間（週間）"
                    className="font-numeral tabular-nums h-10 w-full rounded-xl border-2 border-line bg-[#FFFDFB] pl-3 pr-11 text-sm font-bold text-ink placeholder:font-sans placeholder:font-normal placeholder:text-ink-mute/80 focus:border-accent focus:bg-surface focus:outline-none"
                  />
                  <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[11px] font-bold text-ink-mute">
                    週間
                  </span>
                </div>
              </div>

              {custom ? (
                <div
                  className={`mt-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl px-4 py-2.5 text-xs ${
                    custom.paceStatus === 'too_fast'
                      ? 'bg-amber-soft text-amber-brand'
                      : 'bg-mint-soft text-mint'
                  }`}
                >
                  <span suppressHydrationWarning className="tabular-nums leading-relaxed">
                    目標日 {custom.targetDate.getFullYear()}年
                    {custom.targetDate.getMonth() + 1}月
                    {custom.targetDate.getDate()}日頃
                    <span className="mx-1.5" aria-hidden="true">·</span>
                    <span className="font-numeral font-bold">
                      -{Math.round(custom.requiredPaceKg * 1000)}g/週（
                      {custom.requiredPacePct.toFixed(1)}%）
                    </span>
                    <span className="mx-1.5" aria-hidden="true">·</span>
                    <strong className="font-bold">
                      {custom.paceStatus === 'too_fast'
                        ? 'ペースが速すぎます'
                        : custom.paceStatus === 'gentle'
                          ? 'ゆるやかペース'
                          : '安全ペース'}
                    </strong>
                  </span>

                  {custom.paceStatus === 'too_fast' && (
                    <button
                      type="button"
                      onClick={() => onChange({ targetWeeks: safeMinWeeks })}
                      className="min-h-[34px] rounded-xl bg-amber-brand px-3 py-1 text-[11px] font-bold text-white transition-opacity hover:opacity-90 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      安全な{safeMinWeeks}週間に調整
                    </button>
                  )}
                </div>
              ) : (
                <p className="mt-2 text-[11px] text-ink-mute">
                  {isCat
                    ? 'おまかせ時は目標体重RER×0.8で安全に計算します。期間を指定するとペースに合わせて調整します。'
                    : 'おまかせ時は目標体重のRER（安静時エネルギー）で計算します。期間を指定するとペースに合わせて給与カロリーを調整します。'}
                </p>
              )}
            </div>
          );
        })()}

        <p className="mt-5 border-t border-line-subtle pt-4 text-[11px] leading-relaxed text-ink-mute">
          <strong className="font-bold text-ink-soft">計算根拠：</strong>
          {isCat
            ? 'RER＝70×体重(kg)^0.75 に猫の係数を乗算（避妊去勢済み成猫1.2／未避妊1.4／子猫2.0〜2.5／高齢猫1.1、活動量0.9〜1.15｜WSAVA／Ohio State VMC）。'
            : 'RER＝70×体重(kg)^0.75 に係数を乗算（避妊去勢済み成犬1.6／未避妊1.8／子犬2.0〜3.0／高齢犬1.4、活動量0.9〜1.15｜WSAVA／Ohio State VMC）。ミックス犬は両親レンジの平均推定値。'}
        </p>
      </section>
    </div>
  );
};
