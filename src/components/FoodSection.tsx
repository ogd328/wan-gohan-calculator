import React, { useMemo, useState } from 'react';
import {
  Search,
  X,
  ExternalLink,
  Check,
  RotateCcw,
  BookOpen,
  Utensils,
  Coins,
} from 'lucide-react';
import { CAT_FOODS, catFoodById } from '../data/catFoods';
import { FOODS, foodById } from '../data/foods';
import { filterFoods, pickCandidates } from '../lib/calc';
import { AppLink } from '../lib/router';
import { AffiliateLinks } from './AffiliateLinks';
import { SITE_CONFIG } from '../config/site';
import type {
  DogProfile,
  FoodFilterOptions,
  FoodItem,
  WeightPlanStatus,
} from '../types/dog';

interface FoodSectionProps {
  profile: DogProfile;
  status: WeightPlanStatus;
  onChange: (patch: Partial<DogProfile>) => void;
  onNotify: (msg: string) => void;
}

const SIZE_FILTERS: { value: FoodFilterOptions['sizeFilter']; label: string }[] = [
  { value: 'auto', label: '愛犬サイズ' },
  { value: 'all', label: '全サイズ' },
  { value: '超小型犬', label: '超小型犬' },
  { value: '小型犬', label: '小型犬' },
  { value: '中型犬', label: '中型犬' },
  { value: '大型犬', label: '大型犬' },
];

const DOG_STAGE_FILTERS: { value: FoodFilterOptions['stageFilter']; label: string }[] = [
  { value: 'auto', label: '愛犬の年齢' },
  { value: 'all', label: '全年齢' },
  { value: '子犬', label: '子犬' },
  { value: '成犬', label: '成犬' },
  { value: '高齢犬', label: '高齢犬' },
];

const CAT_STAGE_FILTERS: { value: FoodFilterOptions['stageFilter']; label: string }[] = [
  { value: 'auto', label: '愛猫の年齢' },
  { value: 'all', label: '全年齢' },
  { value: '子猫', label: '子猫' },
  { value: '成猫', label: '成猫' },
  { value: '高齢猫', label: '高齢猫' },
];

const WET_PRESETS_DOG = [
  { label: '一般パウチ (80kcal)', kcal: 80 },
  { label: 'ココグルメ (116kcal)', kcal: 116 },
  { label: 'ペトコト (130kcal)', kcal: 130 },
];

const WET_PRESETS_CAT = [
  { label: '一般パウチ (70kcal)', kcal: 70 },
  { label: '総合栄養食ウェット (90kcal)', kcal: 90 },
  { label: 'スープ・缶詰 (60kcal)', kcal: 60 },
];

export const FoodSection: React.FC<FoodSectionProps> = ({
  profile,
  status,
  onChange,
  onNotify,
}) => {
  const isCat = profile.species === 'cat';
  const catalog = isCat ? CAT_FOODS : FOODS;
  const stageFilters = isCat ? CAT_STAGE_FILTERS : DOG_STAGE_FILTERS;
  const wetPresets = isCat ? WET_PRESETS_CAT : WET_PRESETS_DOG;

  const [query, setQuery] = useState('');
  const [showAll, setShowAll] = useState(false);
  const [sizeFilter, setSizeFilter] = useState<FoodFilterOptions['sizeFilter']>('auto');
  const [stageFilter, setStageFilter] = useState<FoodFilterOptions['stageFilter']>('auto');
  const [dietOnly, setDietOnly] = useState(false);
  const [listExpanded, setListExpanded] = useState(false);

  const selectedFood = isCat
    ? catFoodById(profile.foodId)
    : foodById(profile.foodId);

  const filteredList = useMemo(
    () =>
      filterFoods(profile, {
        query,
        showAll,
        sizeFilter,
        stageFilter,
        dietOnly,
      }),
    [profile, query, showAll, sizeFilter, stageFilter, dietOnly]
  );

  const candidates = useMemo(
    () => pickCandidates(profile, status),
    [profile, status]
  );

  const hasCustomFilter =
    query.trim() !== '' ||
    showAll ||
    (!isCat && sizeFilter !== 'auto') ||
    stageFilter !== 'auto' ||
    dietOnly;

  const resetFilters = () => {
    setQuery('');
    setShowAll(false);
    setSizeFilter('auto');
    setStageFilter('auto');
    setDietOnly(false);
  };

  const selectFood = (f: FoodItem, showToast = false) => {
    onChange({
      foodId: f.id,
      foodKcal: f.kcal_per_100g,
    });
    if (showToast) {
      onNotify(`${f.brand} ${f.product} をセットしました`);
    }
  };

  const handleManualKcal = (raw: string) => {
    if (raw === '') {
      onChange({ foodId: '__manual', foodKcal: null });
      return;
    }
    const parsed = parseFloat(raw);
    onChange({
      foodId: '__manual',
      foodKcal: Number.isFinite(parsed) ? parsed : null,
    });
  };

  const handleOptionalPositive = (
    key: 'bag' | 'bagPrice' | 'bagSizeG' | 'wetKcal' | 'wetGrams',
    raw: string
  ) => {
    if (raw === '') {
      onChange({ [key]: null });
      return;
    }
    const parsed = parseFloat(raw);
    onChange({ [key]: Number.isFinite(parsed) && parsed > 0 ? parsed : null });
  };

  const visibleList =
    listExpanded || query.trim() !== '' || dietOnly || showAll
      ? filteredList
      : filteredList.slice(0, 6);

  const foodMetaText = (f: FoodItem) => {
    const parts: string[] = [f.size, f.life_stage];
    if (f.diet) parts.push('ダイエット用');
    if (f.form === 'fresh') parts.push('フレッシュ食');
    if (f.confidence !== 'high') parts.push('目安');
    return parts.join(' · ');
  };

  const foodDetailPath = (f: FoodItem) =>
    isCat ? `/cat/foods/${f.slug}/` : `/foods/${f.slug}/`;

  return (
    <section
      id="food-section"
      className="scroll-mt-20 rounded-3xl border border-line bg-surface p-6 sm:p-7 shadow-[0_8px_28px_rgba(68,42,24,0.05)] print-card"
    >
      <div className="mb-6 flex items-center gap-3">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#FF954D] to-[#EB6824] font-numeral text-sm font-bold text-white shadow-sm shadow-accent/25">
          2
        </span>
        <div>
          <h2 className="font-display text-lg font-extrabold leading-snug text-ink">
            手持ちのフード
          </h2>
          <p className="text-xs text-ink-mute">
            パッケージ裏のカロリー入力、または市販{catalog.length}商品から検索できます
          </p>
        </div>
      </div>

      {/* カロリー & 残量 */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="foodKcal"
            className="mb-1.5 block text-xs font-bold text-ink-soft"
          >
            主食の代謝エネルギー（100gあたり）
          </label>
          <div className="relative">
            <input
              id="foodKcal"
              type="number"
              inputMode="decimal"
              step="0.1"
              min="0"
              max="900"
              value={profile.foodKcal ?? ''}
              onChange={(e) => handleManualKcal(e.target.value)}
              placeholder="360"
              className="font-numeral tabular-nums h-12 w-full rounded-xl border-2 border-line bg-[#FFFDFB] pl-3.5 pr-12 text-base font-bold text-ink transition-colors focus:border-accent focus:bg-surface focus:outline-none"
            />
            <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-ink-mute">
              kcal
            </span>
          </div>
          <p className="mt-1.5 text-[11px] text-ink-mute">
            袋の裏面にある数値をそのまま入力できます
          </p>
        </div>

        <div>
          <label
            htmlFor="bagRemaining"
            className="mb-1.5 block text-xs font-bold text-ink-soft"
          >
            フードの残り量（任意）
          </label>
          <div className="relative">
            <input
              id="bagRemaining"
              type="number"
              inputMode="numeric"
              step="10"
              min="0"
              max="20000"
              value={profile.bag ?? ''}
              onChange={(e) => handleOptionalPositive('bag', e.target.value)}
              placeholder="800"
              className="font-numeral tabular-nums h-12 w-full rounded-xl border-2 border-line bg-[#FFFDFB] pl-3.5 pr-10 text-base font-bold text-ink transition-colors focus:border-accent focus:bg-surface focus:outline-none"
            />
            <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-ink-mute">
              g
            </span>
          </div>
          <p className="mt-1.5 text-[11px] text-ink-mute">
            入力すると「あと何日分か」を自動計算します
          </p>
        </div>
      </div>

      {/* 選択状態バー */}
      <div className="mt-4 rounded-2xl bg-surface-soft px-4 py-3 text-xs text-ink-soft">
        {selectedFood ? (
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="min-w-0 flex-1">
                <span className="text-ink-mute">選択中：</span>
                <strong className="font-bold text-ink">
                  {selectedFood.brand} {selectedFood.product}
                </strong>
                <span className="mx-1.5 text-ink-mute" aria-hidden="true">·</span>
                <span className="font-numeral tabular-nums font-bold text-accent-deep">
                  {selectedFood.kcal_per_100g} kcal/100g
                </span>
                <span className="ml-1 text-[11px] text-ink-mute">
                  （{selectedFood.confidence === 'high' ? 'メーカー公表値' : '目安'}）
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-3 shrink-0 no-print">
                {SITE_CONFIG.detailPagesEnabled && (
                  <AppLink
                    to={foodDetailPath(selectedFood)}
                    className="inline-flex items-center gap-1 font-bold text-mint hover:underline"
                  >
                    <BookOpen className="h-3 w-3" aria-hidden="true" />
                    体重別給与量表
                  </AppLink>
                )}
                {selectedFood.source && (
                  <a
                    href={selectedFood.source}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-bold text-accent-deep hover:underline"
                  >
                    公式出典
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => onChange({ foodId: '__manual' })}
                  className="font-bold text-ink-mute hover:text-ink cursor-pointer"
                >
                  手入力に戻す
                </button>
              </div>
            </div>

            <AffiliateLinks food={selectedFood} variant="inline" />
          </div>
        ) : (
          <span>
            手入力モード — 下の検索やおすすめ候補から市販フードを選ぶと自動入力されます。
          </span>
        )}
      </div>

      {/* ウェット／フレッシュフード併用 & 月額食費 */}
      <div className="mt-5 grid grid-cols-1 gap-4 border-t border-line-subtle pt-5 no-print">
        {/* ウェット／フレッシュ併用 */}
        <div className="rounded-2xl border border-line bg-[#FFFDFB] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Utensils className="h-4 w-4 text-mint" aria-hidden="true" />
              <span className="text-xs font-extrabold text-ink">
                ウェット・フレッシュフードを混ぜる（併用計算）
              </span>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={profile.wetEnabled}
              onClick={() => onChange({ wetEnabled: !profile.wetEnabled })}
              className={`min-h-[34px] rounded-xl px-3 py-1 text-xs font-bold transition-colors cursor-pointer ${
                profile.wetEnabled
                  ? 'bg-mint text-white'
                  : 'border border-line bg-surface text-ink-soft hover:text-ink'
              }`}
            >
              {profile.wetEnabled ? '併用 ON' : '併用 OFF'}
            </button>
          </div>

          {profile.wetEnabled ? (
            <div className="mt-3 space-y-3 border-t border-line-subtle pt-3">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-bold text-ink-mute">目安をセット：</span>
                {wetPresets.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => onChange({ wetKcal: preset.kcal })}
                    className="rounded-lg border border-line bg-surface px-2.5 py-1 text-[11px] font-bold text-ink-soft hover:border-mint/50 hover:text-mint cursor-pointer"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="wetKcal"
                    className="mb-1 block text-[11px] font-bold text-ink-soft"
                  >
                    ウェットのカロリー（100gあたり）
                  </label>
                  <div className="relative">
                    <input
                      id="wetKcal"
                      type="number"
                      inputMode="numeric"
                      min="1"
                      max="600"
                      value={profile.wetKcal ?? ''}
                      onChange={(e) => handleOptionalPositive('wetKcal', e.target.value)}
                      placeholder={isCat ? '80' : '116'}
                      className="font-numeral tabular-nums h-10 w-full rounded-xl border-2 border-line bg-surface pl-3 pr-12 text-sm font-bold text-ink focus:border-mint focus:outline-none"
                    />
                    <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[11px] font-bold text-ink-mute">
                      kcal
                    </span>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="wetGrams"
                    className="mb-1 block text-[11px] font-bold text-ink-soft"
                  >
                    1日に混ぜる量
                  </label>
                  <div className="relative">
                    <input
                      id="wetGrams"
                      type="number"
                      inputMode="numeric"
                      min="1"
                      max="2000"
                      value={profile.wetGrams ?? ''}
                      onChange={(e) => handleOptionalPositive('wetGrams', e.target.value)}
                      placeholder="50"
                      className="font-numeral tabular-nums h-10 w-full rounded-xl border-2 border-line bg-surface pl-3 pr-9 text-sm font-bold text-ink focus:border-mint focus:outline-none"
                    />
                    <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[11px] font-bold text-ink-mute">
                      g
                    </span>
                  </div>
                </div>
              </div>
              <p className="text-[11px] text-ink-mute">
                混ぜるウェット分のカロリーを差し引いた「1日のドライフード量（g）」を自動計算します。
              </p>
            </div>
          ) : (
            <p className="mt-1.5 text-[11px] text-ink-mute">
              カリカリにパウチ・缶詰・フレッシュフードをトッピングするときの正確なドライ量を計算できます。
            </p>
          )}
        </div>

        {/* 1ヶ月の食費計算 */}
        <details className="group rounded-2xl border border-line bg-[#FFFDFB] p-4">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-2 text-xs font-extrabold text-ink">
            <span className="flex items-center gap-2">
              <Coins className="h-4 w-4 text-accent" aria-hidden="true" />
              1日・1ヶ月の食費（月額コスパ）も計算する（任意）
            </span>
            <span className="text-[11px] font-bold text-accent-deep group-open:hidden">
              開く
            </span>
            <span className="hidden text-[11px] font-bold text-ink-mute group-open:inline">
              閉じる
            </span>
          </summary>

          <div className="mt-3 grid grid-cols-1 gap-3 border-t border-line-subtle pt-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="bagPrice"
                className="mb-1 block text-[11px] font-bold text-ink-soft"
              >
                フード1袋の価格
              </label>
              <div className="relative">
                <input
                  id="bagPrice"
                  type="number"
                  inputMode="numeric"
                  min="1"
                  max="100000"
                  value={profile.bagPrice ?? ''}
                  onChange={(e) => handleOptionalPositive('bagPrice', e.target.value)}
                  placeholder="3960"
                  className="font-numeral tabular-nums h-10 w-full rounded-xl border-2 border-line bg-surface pl-3 pr-9 text-sm font-bold text-ink focus:border-accent focus:outline-none"
                />
                <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[11px] font-bold text-ink-mute">
                  円
                </span>
              </div>
            </div>

            <div>
              <label
                htmlFor="bagSizeG"
                className="mb-1 block text-[11px] font-bold text-ink-soft"
              >
                フード1袋の内容量
              </label>
              <div className="relative">
                <input
                  id="bagSizeG"
                  type="number"
                  inputMode="numeric"
                  min="1"
                  max="50000"
                  value={profile.bagSizeG ?? ''}
                  onChange={(e) => handleOptionalPositive('bagSizeG', e.target.value)}
                  placeholder="1800"
                  className="font-numeral tabular-nums h-10 w-full rounded-xl border-2 border-line bg-surface pl-3 pr-9 text-sm font-bold text-ink focus:border-accent focus:outline-none"
                />
                <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[11px] font-bold text-ink-mute">
                  g
                </span>
              </div>
            </div>
          </div>
        </details>
      </div>

      {/* 市販フード検索 */}
      <div className="mt-6 border-t border-line-subtle pt-5 no-print">
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="font-display text-sm font-extrabold text-ink">
            {isCat ? '市販キャットフードから探す' : '市販ドッグフードから探す'}
          </h3>
          <span className="font-numeral tabular-nums text-xs font-semibold text-ink-mute">
            {filteredList.length} / {catalog.length} 商品
          </span>
        </div>

        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-mute"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              isCat
                ? 'ブランド名・商品名で検索（例：ロイヤルカナン、モグニャン、減量）'
                : 'ブランド名・商品名で検索（例：モグワン、ロイヤルカナン、減量）'
            }
            aria-label="フードを検索"
            className="h-11 w-full rounded-xl border-2 border-line bg-[#FFFDFB] pl-10 pr-10 text-sm text-ink placeholder:text-ink-mute/80 focus:border-accent focus:bg-surface focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="検索語をクリア"
              className="absolute right-1.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-ink-mute hover:bg-surface-soft hover:text-ink cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="mt-2.5 flex flex-wrap items-center gap-2">
          {!isCat && (
            <select
              aria-label="対象サイズで絞り込み"
              value={sizeFilter}
              onChange={(e) => {
                setSizeFilter(e.target.value as FoodFilterOptions['sizeFilter']);
                if (e.target.value !== 'auto') setShowAll(false);
              }}
              className="h-10 rounded-xl border-2 border-line bg-[#FFFDFB] px-3 text-xs font-bold text-ink focus:border-accent focus:outline-none cursor-pointer"
            >
              {SIZE_FILTERS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          )}

          <select
            aria-label="年齢区分で絞り込み"
            value={stageFilter}
            onChange={(e) => {
              setStageFilter(e.target.value as FoodFilterOptions['stageFilter']);
              if (e.target.value !== 'auto') setShowAll(false);
            }}
            className="h-10 rounded-xl border-2 border-line bg-[#FFFDFB] px-3 text-xs font-bold text-ink focus:border-accent focus:outline-none cursor-pointer"
          >
            {stageFilters.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setDietOnly((v) => !v)}
            aria-pressed={dietOnly}
            className={`min-h-[40px] rounded-xl border-2 px-3 text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              dietOnly
                ? 'border-mint bg-mint text-white'
                : 'border-line bg-[#FFFDFB] text-ink-soft hover:border-mint/40 hover:text-ink'
            }`}
          >
            ダイエット用のみ
          </button>

          <button
            type="button"
            onClick={() => {
              setShowAll((v) => !v);
              setSizeFilter('auto');
              setStageFilter('auto');
            }}
            aria-pressed={showAll}
            className={`min-h-[40px] rounded-xl border-2 px-3 text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              showAll
                ? 'border-ink bg-ink text-white'
                : 'border-line bg-[#FFFDFB] text-ink-soft hover:border-ink/30 hover:text-ink'
            }`}
          >
            全{catalog.length}商品
          </button>

          {hasCustomFilter && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex min-h-[40px] items-center gap-1 px-2 text-xs font-bold text-ink-mute hover:text-accent cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              リセット
            </button>
          )}
        </div>

        {/* 検索結果リスト */}
        <div className="mt-3 max-h-[268px] overflow-y-auto divide-y divide-line-subtle rounded-2xl border border-line bg-surface">
          {visibleList.length === 0 ? (
            <div className="px-4 py-6 text-center text-xs text-ink-mute">
              条件に一致するフードがありません。検索語を変えるか、上の欄へ直接kcalを入力してください。
            </div>
          ) : (
            visibleList.map((f) => {
              const active = f.id === profile.foodId;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => selectFood(f, true)}
                  aria-pressed={active}
                  className={`flex min-h-[56px] w-full items-center justify-between gap-3 px-4 py-2.5 text-left transition-colors cursor-pointer ${
                    active ? 'bg-accent-soft' : 'hover:bg-surface-soft/70'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 text-[11px] font-medium text-ink-mute">
                      <span className="font-bold text-ink-soft">{f.brand}</span>
                      <span aria-hidden="true">·</span>
                      <span className="truncate">{foodMetaText(f)}</span>
                    </div>
                    <p className="mt-0.5 truncate text-xs font-bold text-ink">
                      {f.product}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="font-numeral tabular-nums text-xs font-bold text-accent-deep">
                      {f.kcal_per_100g} kcal
                    </span>
                    {active && (
                      <Check className="h-4 w-4 text-accent" aria-label="選択中" />
                    )}
                  </div>
                </button>
              );
            })
          )}
        </div>

        {!listExpanded &&
          !showAll &&
          !query.trim() &&
          !dietOnly &&
          filteredList.length > 6 && (
            <button
              type="button"
              onClick={() => setListExpanded(true)}
              className="mt-2 w-full min-h-[40px] rounded-xl text-xs font-bold text-accent-deep hover:bg-accent-soft transition-colors cursor-pointer"
            >
              残り {filteredList.length - 6} 件をすべて表示する
            </button>
          )}
      </div>

      {/* 犬種・年齢に合う代表候補4件 */}
      <div className="mt-6 border-t border-line-subtle pt-5 no-print">
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="font-display text-sm font-extrabold text-ink">
            {isCat ? '愛猫に合いそうな代表フード' : '愛犬に合いそうな代表フード'}
          </h3>
          <span className="text-[11px] text-ink-mute">タップですぐ反映</span>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {candidates.map((f) => {
            const active = f.id === profile.foodId;
            return (
              <div
                key={f.id}
                role="button"
                tabIndex={0}
                onClick={() => selectFood(f, true)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    selectFood(f, true);
                  }
                }}
                aria-pressed={active}
                className={`flex flex-col justify-between gap-2 rounded-2xl border-2 p-3.5 text-left transition-all duration-150 cursor-pointer ${
                  active
                    ? 'border-accent bg-accent-soft'
                    : 'border-line bg-[#FFFDFB] hover:border-accent/40 hover:bg-surface'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="block text-[11px] font-bold text-ink-mute">
                      {f.brand}
                    </span>
                    {SITE_CONFIG.detailPagesEnabled && (
                      <AppLink
                        to={foodDetailPath(f)}
                        onClick={(e) => e.stopPropagation()}
                        className="text-[10.5px] font-bold text-mint hover:underline shrink-0"
                      >
                        詳細を見る
                      </AppLink>
                    )}
                  </div>
                  <span
                    title={f.product}
                    className="mt-0.5 line-clamp-2 block text-xs font-bold leading-snug text-ink"
                  >
                    {f.product}
                  </span>
                </div>
                <div className="flex items-baseline justify-between gap-2 border-t border-line-subtle pt-2">
                  <span className="font-numeral tabular-nums text-xs font-bold text-accent-deep">
                    {f.kcal_per_100g} kcal/100g
                  </span>
                  <span className="truncate text-[10.5px] text-ink-mute">
                    {foodMetaText(f)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        <p className="mt-3 text-[11px] leading-relaxed text-ink-mute">
          ※おすすめ候補は年齢・減量設定（犬時はサイズも考慮）とカロリー情報をもとに中立的に抽出しています
          {SITE_CONFIG.affiliate.enabled ? '（詳細・購入リンクにはPRを含みます）' : ''}。
        </p>

        <p className="mt-4 border-t border-line-subtle pt-4 text-[11px] leading-relaxed text-ink-mute">
          <strong className="font-bold text-ink-soft">データ出典：</strong>
          各メーカー公式ページの「代謝エネルギー」表示（2026年11〜12月確認）。改定で変動するためパッケージ記載値を優先してください。
        </p>
      </div>
    </section>
  );
};
