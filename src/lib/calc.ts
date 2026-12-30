import { breedById } from '../data/breeds';
import { catBreedById } from '../data/catBreeds';
import { catFoodById, CAT_FOODS } from '../data/catFoods';
import { foodById, FOODS } from '../data/foods';
import type {
  ActivityLevel,
  AgeStage,
  Breed,
  CalcResult,
  CalcValidResult,
  CustomWeightLossPeriod,
  DogProfile,
  DogSize,
  FoodFilterOptions,
  FoodItem,
  FoodTargetSize,
  LifeStage,
  MealsPerDay,
  NeuteredStatus,
  PaceSafetyStatus,
  PetSpecies,
  TreatItem,
  WeightChangePlan,
  WeightPlanStatus,
} from '../types/dog';

export const SIZE_KCAL_PER_KG: Record<DogSize, number> = {
  超小型犬: 80,
  小型犬: 68,
  中型犬: 57,
  大型犬: 48,
};

export const CAT_KCAL_PER_KG = 55;

export const ACTIVITY_MULT: Record<ActivityLevel, number> = {
  low: 0.9,
  normal: 1.0,
  high: 1.15,
};

export function rer(weightKg: number): number {
  return 70 * Math.pow(weightKg, 0.75);
}

export function safeNum(v: unknown, fallback = 0): number {
  if (typeof v === 'number') return Number.isFinite(v) ? v : fallback;
  if (typeof v === 'string' && v.trim() !== '') {
    const n = parseFloat(v);
    return Number.isFinite(n) ? n : fallback;
  }
  return fallback;
}

export function round(n: number, d = 0): number {
  if (!Number.isFinite(n)) return NaN;
  const p = Math.pow(10, d);
  return Math.round(n * p) / p;
}

export function fmt(n: number, d = 0): string {
  if (!Number.isFinite(n)) return '—';
  return n.toLocaleString('ja-JP', {
    minimumFractionDigits: 0,
    maximumFractionDigits: d,
  });
}

export function fmtInt(n: number): string {
  return Number.isFinite(n) ? Math.round(n).toLocaleString('ja-JP') : '—';
}

export function fmtKg(n: number): string {
  return Number.isFinite(n) ? Number(n).toFixed(1) : '—';
}

export function todayISO(): string {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export function isoToDate(iso: string): Date {
  const parts = String(iso).split('-');
  return new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
}

export function addDays(date: Date, days: number): Date {
  const d = new Date(date.getTime());
  d.setDate(d.getDate() + days);
  return d;
}

export function sizeFromWeight(weightKg: number | null): DogSize {
  const w = safeNum(weightKg, 0);
  if (!(w > 0)) return '小型犬';
  if (w < 4) return '超小型犬';
  if (w < 10) return '小型犬';
  if (w < 25) return '中型犬';
  return '大型犬';
}

export function mixAdultRange(
  a: Breed | null,
  b: Breed | null
): { min: number; max: number } | null {
  const isValid = (x: Breed | null): x is Breed & { min: number; max: number } =>
    Boolean(
      x &&
        typeof x.min === 'number' &&
        typeof x.max === 'number' &&
        Number.isFinite(x.min) &&
        Number.isFinite(x.max) &&
        x.min > 0 &&
        x.max >= x.min
    );
  const hasA = isValid(a);
  const hasB = isValid(b);
  if (!hasA && !hasB) return null;
  if (hasA && !hasB) return { min: a.min, max: a.max };
  if (!hasA && hasB) return { min: b.min, max: b.max };
  if (isValid(a) && isValid(b)) {
    return {
      min: round((a.min + b.min) / 2, 1),
      max: round((a.max + b.max) / 2, 1),
    };
  }
  return null;
}

export function resolveSize(profile: DogProfile): DogSize {
  if (profile.species === 'cat') return '超小型犬';
  if (profile.breedMode === 'mix') {
    const range = mixAdultRange(breedById(profile.mixA), breedById(profile.mixB));
    if (range) return sizeFromWeight((range.min + range.max) / 2);
    return sizeFromWeight(profile.weight);
  }
  const breed = breedById(profile.breed);
  if (breed?.size) return breed.size;
  return sizeFromWeight(profile.weight);
}

export function resolveDogSizes(profile: DogProfile): DogSize[] {
  if (profile.breedMode === 'mix' && profile.species !== 'cat') {
    const sizes: DogSize[] = [];
    [profile.mixA, profile.mixB].forEach((id) => {
      const b = breedById(id);
      if (b?.size && !sizes.includes(b.size)) sizes.push(b.size);
    });
    if (sizes.length) return sizes;
  }
  return [resolveSize(profile)];
}

export function currentBreedLabel(profile: DogProfile): string {
  if (profile.species === 'cat') {
    const cb = catBreedById(profile.breed);
    return cb ? cb.name : '';
  }
  if (profile.breedMode === 'mix') {
    const a = breedById(profile.mixA);
    const b = breedById(profile.mixB);
    return `${a ? a.name : '不明'} × ${b ? b.name : '不明'}`;
  }
  const b = breedById(profile.breed);
  return b ? b.name : '';
}

export function currentStage(
  age: AgeStage,
  species: PetSpecies = 'dog'
): Exclude<LifeStage, 'オールステージ'> {
  if (species === 'cat') {
    if (age === 'puppy' || age === 'puppy0') return '子猫';
    if (age === 'senior') return '高齢猫';
    return '成猫';
  }
  if (age === 'puppy' || age === 'puppy0') return '子犬';
  if (age === 'senior') return '高齢犬';
  return '成犬';
}

export function maintainFactor(opts: {
  age: AgeStage;
  neutered: NeuteredStatus;
  activity: ActivityLevel;
  species?: PetSpecies;
}): number {
  let f: number;
  if (opts.species === 'cat') {
    if (opts.age === 'puppy0') f = 2.5;
    else if (opts.age === 'puppy') f = 2.0;
    else if (opts.age === 'senior') f = 1.1;
    else f = opts.neutered === 'yes' ? 1.2 : 1.4;
  } else {
    if (opts.age === 'puppy0') f = 3.0;
    else if (opts.age === 'puppy') f = 2.0;
    else if (opts.age === 'senior') f = 1.4;
    else f = opts.neutered === 'yes' ? 1.6 : 1.8;
  }
  const am = ACTIVITY_MULT[opts.activity] ?? 1;
  return f * am;
}

export function treatPerPiece(t: TreatItem): number {
  return t.mode === 'per100'
    ? (safeNum(t.kcal100) * safeNum(t.gramPiece)) / 100
    : safeNum(t.kcalPiece);
}

export function computeProfile(profile: DogProfile): CalcResult {
  const warnings: string[] = [];
  const notes: string[] = [];
  const species: PetSpecies = profile.species === 'cat' ? 'cat' : 'dog';
  const isCat = species === 'cat';

  const w = safeNum(profile.weight, NaN);
  const t = safeNum(profile.target, NaN);
  if (!(w > 0) || w > 120 || !(t > 0) || t > 120) {
    return { valid: false, warnings, notes };
  }

  const full = profile.mode === 'full';
  const size = resolveSize(profile);
  const sizeFactor = isCat ? CAT_KCAL_PER_KG : SIZE_KCAL_PER_KG[size] || 68;
  const factor = full
    ? maintainFactor({
        age: profile.age,
        neutered: profile.neutered,
        activity: profile.activity,
        species,
      })
    : null;
  const activityMult = ACTIVITY_MULT[profile.activity] ?? 1;
  const mealsPerDay: MealsPerDay = ([1, 2, 3, 4] as const).includes(profile.mealsPerDay)
    ? profile.mealsPerDay
    : 2;

  const rerCurrent = rer(w);
  const rerTarget = rer(t);
  const mainCurrent = full && factor !== null ? rerCurrent * factor : w * sizeFactor;

  const diff = round(t - w, 2);
  const status: WeightPlanStatus =
    Math.abs(diff) < 0.1 ? 'maintain' : diff < 0 ? 'loss' : 'gain';

  let plan: WeightChangePlan | null = null;
  let customPeriod: CustomWeightLossPeriod | null = null;

  if (status !== 'maintain') {
    const absDiff = Math.abs(diff);
    const paceSlow = isCat ? w * 0.005 : w * 0.01;
    const paceFast = isCat ? w * 0.01 : w * 0.02;
    const weeksFast = absDiff / paceFast;
    const weeksSlow = absDiff / paceSlow;

    if (
      status === 'loss' &&
      typeof profile.targetWeeks === 'number' &&
      Number.isFinite(profile.targetWeeks) &&
      profile.targetWeeks >= 1 &&
      profile.targetWeeks <= 104
    ) {
      const targetWeeks = Math.round(profile.targetWeeks);
      const requiredPaceKg = absDiff / targetWeeks;
      const requiredPacePct = (requiredPaceKg / w) * 100;
      const dailyDeficit = (absDiff * 7700) / (targetWeeks * 7);
      const paceStatus: PaceSafetyStatus = isCat
        ? requiredPacePct > 1.05
          ? 'too_fast'
          : requiredPacePct < 0.45
            ? 'gentle'
            : 'safe'
        : requiredPacePct > 2.05
          ? 'too_fast'
          : requiredPacePct < 0.95
            ? 'gentle'
            : 'safe';

      customPeriod = {
        targetWeeks,
        requiredPaceKg,
        requiredPacePct,
        targetDate: addDays(new Date(), targetWeeks * 7),
        dailyDeficit,
        paceStatus,
        clampedToFloor: false,
      };
    }

    plan = {
      absDiff,
      paceSlow,
      paceFast,
      weeksFast,
      weeksSlow,
      dateFast: addDays(new Date(), Math.ceil(weeksFast * 7)),
      dateSlow: addDays(new Date(), Math.ceil(weeksSlow * 7)),
      custom: customPeriod,
    };
  }

  let allowance: number;
  if (status === 'maintain') {
    allowance = mainCurrent;
  } else if (status === 'loss') {
    if (customPeriod) {
      const desiredAllowance = mainCurrent - customPeriod.dailyDeficit;
      const safeFloor = isCat ? rerTarget * 0.7 : rerTarget * 0.8;
      if (desiredAllowance < safeFloor) {
        allowance = safeFloor;
        customPeriod.clampedToFloor = true;
      } else {
        allowance = Math.min(mainCurrent * 0.98, desiredAllowance);
      }
    } else {
      allowance = isCat ? rerTarget * 0.8 : rerTarget;
    }
  } else {
    const mainTarget = full && factor !== null ? rerTarget * factor : t * sizeFactor;
    allowance = mainTarget * 1.15;
  }

  const treatLimit = allowance * 0.1;
  const treatList = profile.treats.length ? profile.treats : [];
  const isCustomTreatMode = treatList.some(
    (item) => typeof item.giveCount === 'number' && Number.isFinite(item.giveCount)
  );
  const treatResults = treatList.map((item) => {
    const pp = treatPerPiece(item);
    const n = pp > 0 ? Math.floor((treatLimit + 1e-9) / pp) : null;
    const giveCount =
      typeof item.giveCount === 'number' && Number.isFinite(item.giveCount)
        ? Math.min(99, Math.max(0, Math.floor(item.giveCount)))
        : null;
    const givenKcal = giveCount !== null && pp > 0 ? giveCount * pp : 0;
    return {
      perPiece: pp,
      pieces: n,
      kcal: n !== null ? n * pp : 0,
      giveCount,
      givenKcal,
    };
  });

  const firstTreat = treatResults[0] ?? {
    perPiece: 0,
    pieces: null,
    kcal: 0,
    giveCount: null,
    givenKcal: 0,
  };
  const hasTreat = treatResults.some((r) => r.perPiece > 0);
  const totalGivenTreatKcal = treatResults.reduce((sum, r) => sum + r.givenKcal, 0);
  const treatBudget = isCustomTreatMode
    ? totalGivenTreatKcal
    : hasTreat
      ? treatResults.length === 1
        ? firstTreat.kcal
        : treatLimit
      : 0;
  const treatPct = isCustomTreatMode
    ? allowance > 0
      ? Math.min(100, Math.round((treatBudget / allowance) * 100))
      : 0
    : 10;
  const foodPct = Math.max(0, 100 - treatPct);

  const wetGrams = profile.wetEnabled ? Math.max(0, safeNum(profile.wetGrams, 0)) : 0;
  const wetKcalPer100 = profile.wetEnabled ? Math.max(0, safeNum(profile.wetKcal, 0)) : 0;
  const wetKcalUsed =
    profile.wetEnabled && wetGrams > 0 && wetKcalPer100 > 0
      ? (wetKcalPer100 * wetGrams) / 100
      : 0;

  const foodKcal = safeNum(profile.foodKcal, 0);
  const perGram = foodKcal / 100;
  const foodGrams =
    perGram > 0
      ? Math.max(0, Math.floor((allowance - treatBudget - wetKcalUsed) / perGram + 1e-9))
      : null;
  const foodGramsNoTreat =
    perGram > 0
      ? Math.max(0, Math.floor((allowance - wetKcalUsed) / perGram + 1e-9))
      : null;
  const perMeal = foodGrams !== null ? round(foodGrams / mealsPerDay, 1) : null;
  const perMealNoTreat =
    foodGramsNoTreat !== null ? round(foodGramsNoTreat / mealsPerDay, 1) : null;

  const bag = safeNum(profile.bag, 0);
  const bagDays = bag > 0 && foodGrams && foodGrams > 0 ? Math.floor(bag / foodGrams) : null;

  const bagPrice = safeNum(profile.bagPrice, 0);
  const bagSizeG = safeNum(profile.bagSizeG, 0);
  const dailyCostYen =
    bagPrice > 0 && bagSizeG > 0 && foodGrams && foodGrams > 0
      ? Math.round((bagPrice / bagSizeG) * foodGrams)
      : null;
  const monthlyCostYen =
    bagPrice > 0 && bagSizeG > 0 && foodGrams && foodGrams > 0
      ? Math.round((bagPrice / bagSizeG) * foodGrams * 30)
      : null;
  const fullBagDays =
    bagSizeG > 0 && foodGrams && foodGrams > 0 ? Math.floor(bagSizeG / foodGrams) : null;

  let breedInfo: { name: string; min: number | null; max: number | null } | null = null;
  if (isCat) {
    const cb = catBreedById(profile.breed);
    if (cb) breedInfo = { name: cb.name, min: cb.min, max: cb.max };
  } else if (profile.breedMode === 'mix') {
    const range = mixAdultRange(breedById(profile.mixA), breedById(profile.mixB));
    breedInfo = {
      name: `${currentBreedLabel(profile)}（ミックス犬）`,
      min: range ? range.min : null,
      max: range ? range.max : null,
    };
  } else {
    const b = breedById(profile.breed);
    if (b) breedInfo = { name: b.name, min: b.min, max: b.max };
  }

  if (breedInfo && breedInfo.min !== null && breedInfo.max !== null) {
    if (t < breedInfo.min * 0.7 || t > breedInfo.max * 1.3) {
      const rangeTxt =
        breedInfo.min === breedInfo.max
          ? `約${breedInfo.min}kg`
          : `約${breedInfo.min}〜${breedInfo.max}kg`;
      warnings.push(
        `目標体重が${breedInfo.name}の成${isCat ? '猫' : '犬'}目安（${rangeTxt}）から大きく外れています。入力ミスがないか確認してください。`
      );
    }
  }
  if (isCat && status === 'loss') {
    warnings.push(
      '猫の急激な減量や絶食は肝リピドーシス（脂肪肝）の危険があります。週0.5〜1%のゆるやかなペースを守り、1〜2日以上食べない場合は速やかに動物病院を受診してください。'
    );
  }
  if (status === 'loss' && customPeriod && customPeriod.paceStatus === 'too_fast' && plan) {
    const safeMinWeeks = Math.max(1, Math.ceil(plan.weeksFast));
    const maxPctLabel = isCat ? '週1%（当サイト推奨上限）' : '週2%';
    warnings.push(
      `設定した減量期間（${customPeriod.targetWeeks}週間）は週${customPeriod.requiredPacePct.toFixed(
        1
      )}%のペースとなり、安全な上限（${maxPctLabel}・最短約${safeMinWeeks}週間）を超えています。期間を延ばすか獣医師に相談してください。`
    );
  }
  if (status === 'loss' && customPeriod && customPeriod.clampedToFloor) {
    const floorPct = isCat ? '70%' : '80%';
    warnings.push(
      `目標期間どおりの減量には過度なカロリー制限が必要なため、安全下限（目標体重RERの${floorPct}）で表示しています。`
    );
  }
  if (status === 'loss' && Math.abs(diff) / w > 0.15) {
    warnings.push(
      '現在体重から15%以上の減量は、獣医師に相談しながら進めてください。'
    );
  }
  const isYoung = profile.age === 'puppy' || profile.age === 'puppy0';
  if (isYoung && status === 'loss') {
    warnings.push(
      `成長期の${isCat ? '子猫' : '子犬'}は体重が増えるのが正常です。減量が必要に見える場合は、自己判断せず獣医師に相談してください。`
    );
  }
  if (status === 'loss' && allowance < rerCurrent * 0.7) {
    warnings.push(
      '給与カロリーが現在の維持カロリーの70%未満です。急な減量は体調を崩すことがあります。獣医師に相談してください。'
    );
  }
  if (wetKcalUsed > allowance) {
    warnings.push(
      '混ぜるウェット／フレッシュフードだけで1日の適正カロリーを超えています。ウェットの量（g）を減らして調整してください。'
    );
  } else if (isCustomTreatMode && treatBudget + wetKcalUsed > allowance) {
    warnings.push(
      `おやつ${
        wetKcalUsed > 0 ? 'とウェット' : ''
      }だけで1日の適正カロリーを超えています。おやつの個数を減らして主食（総合栄養食）を確保してください。`
    );
  } else if (isCustomTreatMode && treatPct > 20) {
    warnings.push(
      `おやつが1日の約${treatPct}%（${fmtInt(
        treatBudget
      )}kcal）を占めています。主食の栄養バランスが偏りやすいため、普段は10%以内（${fmtInt(
        treatLimit
      )}kcal）に収めることをおすすめします。`
    );
  } else if (isCustomTreatMode && treatPct > 10) {
    notes.push(
      `おやつが1日の約${treatPct}%（${fmtInt(
        treatBudget
      )}kcal）です。WSAVA推奨は10%以内（${fmtInt(
        treatLimit
      )}kcal）のため、ご褒美やしつけの日の一時的な調整目安としてお使いください。`
    );
  }
  const selectedFoodItem = isCat
    ? catFoodById(profile.foodId)
    : foodById(profile.foodId);
  const isFreshOrWet =
    selectedFoodItem?.form === 'fresh' || selectedFoodItem?.form === 'wet';
  if (foodKcal > 0 && !isFreshOrWet && (foodKcal < 250 || foodKcal > 500)) {
    warnings.push(
      'フードのカロリーが一般的なドライフードの範囲（約300〜450kcal/100g）から外れています。パッケージの数値を確認してください。'
    );
  }
  const zeroTreat = !isCustomTreatMode
    ? treatResults.find((r) => r.perPiece > 0 && r.pieces === 0)
    : undefined;
  if (zeroTreat) {
    warnings.push(
      `おやつ1個（${round(zeroTreat.perPiece, 1)}kcal）で1日の上限を超えてしまいます。小さく分けるか、低カロリーのおやつにしましょう。`
    );
  }
  if (
    foodGrams !== null &&
    !profile.wetEnabled &&
    !isCustomTreatMode &&
    foodGrams < 15 &&
    w > 1.5
  ) {
    warnings.push(
      '1日のフード量がかなり少なめです。フードのカロリー設定が正しいか確認してください。'
    );
  }
  if (isYoung && status === 'gain') {
    notes.push(
      `${isCat ? '子猫' : '子犬'}は成長に合わせて必要なカロリーが変わります。1〜2か月ごとに体重を測り、給与量を見直しましょう。`
    );
  }
  if (profile.age === 'senior') {
    notes.push(
      `${isCat ? '高齢猫' : '高齢犬'}は筋肉量が減りやすいため、体重の変化をこまめに記録しましょう。`
    );
  }

  return {
    valid: true,
    species,
    status,
    w,
    t,
    diff,
    size,
    full,
    mealsPerDay,
    rerCurrent,
    rerTarget,
    mainCurrent,
    factor,
    activityMult,
    allowance,
    treatLimit,
    treatResults,
    treatBudget,
    isCustomTreatMode,
    treatPct,
    foodPct,
    totalGivenTreatKcal,
    perPiece: firstTreat.perPiece,
    pieces: firstTreat.pieces,
    treatKcalUsed: firstTreat.kcal,
    wetKcalUsed,
    wetGrams,
    foodKcal,
    perGram,
    foodGrams,
    foodGramsNoTreat,
    perMeal,
    perMealNoTreat,
    bag,
    bagDays,
    dailyCostYen,
    monthlyCostYen,
    fullBagDays,
    plan,
    warnings,
    notes,
  };
}

export function sizeMatches(foodSize: FoodTargetSize, dogSize: DogSize): boolean {
  if (foodSize === '全犬種' || foodSize === '全猫種' || foodSize === dogSize) {
    return true;
  }
  if (dogSize === '超小型犬' && foodSize === '小型犬') return true;
  return false;
}

export function normalizeSearchText(str: string): string {
  return str
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[\u30a1-\u30f6]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) - 0x60))
    .replace(/\s+/g, '');
}

export function filterFoods(
  profile: DogProfile,
  opts: FoodFilterOptions
): FoodItem[] {
  const isCat = profile.species === 'cat';
  const sourceList = isCat ? CAT_FOODS : FOODS;
  const sizes = resolveDogSizes(profile);
  const stage = currentStage(profile.age, isCat ? 'cat' : 'dog');
  const normalizedQuery = normalizeSearchText(opts.query);

  const fitsAutoSize = (f: FoodItem) =>
    isCat ? true : sizes.some((s) => sizeMatches(f.size, s));

  let list = sourceList.slice();

  if (!isCat) {
    if (opts.sizeFilter === 'auto' && !opts.showAll && !normalizedQuery) {
      list = list.filter(fitsAutoSize);
    } else if (opts.sizeFilter !== 'auto' && opts.sizeFilter !== 'all') {
      list = list.filter((f) => f.size === opts.sizeFilter || f.size === '全犬種');
    }
  }

  if (opts.stageFilter === 'auto' && !opts.showAll && !normalizedQuery) {
    list = list.filter(
      (f) => f.life_stage === 'オールステージ' || f.life_stage === stage
    );
  } else if (opts.stageFilter !== 'auto' && opts.stageFilter !== 'all') {
    list = list.filter(
      (f) => f.life_stage === opts.stageFilter || f.life_stage === 'オールステージ'
    );
  }

  if (opts.dietOnly) {
    list = list.filter((f) => f.diet);
  }

  if (normalizedQuery) {
    list = list.filter((f) => {
      const hay = normalizeSearchText(
        `${f.brand} ${f.product} ${f.size} ${f.life_stage} ${
          f.diet ? 'ダイエット減量低脂肪ライト' : ''
        } ${(f.features ?? []).join(' ')}`
      );
      return hay.includes(normalizedQuery);
    });
  }

  if (
    !list.length &&
    !normalizedQuery &&
    !opts.dietOnly &&
    opts.sizeFilter === 'auto' &&
    opts.stageFilter === 'auto'
  ) {
    list = sourceList.filter(fitsAutoSize);
    if (!list.length) list = sourceList.slice();
  }

  return list;
}

export function pickCandidates(
  profile: DogProfile,
  status: WeightPlanStatus
): FoodItem[] {
  const isCat = profile.species === 'cat';
  const sourceList = isCat ? CAT_FOODS : FOODS;
  const sizes = resolveDogSizes(profile);
  const stage = currentStage(profile.age, isCat ? 'cat' : 'dog');
  const fits = (f: FoodItem) =>
    isCat ? true : sizes.some((s) => sizeMatches(f.size, s));

  let pool = sourceList.filter(
    (f) => fits(f) && (f.life_stage === 'オールステージ' || f.life_stage === stage)
  );
  if (pool.length < 4) {
    const extra = sourceList.filter((f) => !pool.includes(f) && fits(f));
    pool = pool.concat(extra);
  }
  if (!pool.length) pool = sourceList.slice();

  const score = (f: FoodItem): number => {
    let s = 0;
    if (!isCat) {
      if (sizes.includes(f.size as DogSize)) s += 2;
      else if (sizes.some((x) => sizeMatches(f.size, x))) s += 1;
    }
    if (f.life_stage === stage) s += 2;
    if (status === 'loss' && f.diet) s += 1;
    if (status !== 'loss' && f.diet) s -= 1;
    if (f.confidence === 'high') s += 1;
    return s;
  };

  const ranked = pool.slice().sort((a, b) => score(b) - score(a));
  const picked: FoodItem[] = [];
  const seenBrand: Record<string, boolean> = {};

  ranked.forEach((f) => {
    if (picked.length >= 4) return;
    if (seenBrand[f.brand]) return;
    seenBrand[f.brand] = true;
    picked.push(f);
  });

  if (picked.length < 4) {
    ranked.forEach((f) => {
      if (picked.length >= 4) return;
      if (!picked.includes(f)) picked.push(f);
    });
  }

  if (status === 'loss' && picked.length && !picked.some((f) => f.diet)) {
    const diet = ranked.find((f) => f.diet && !picked.includes(f));
    if (diet) picked[picked.length - 1] = diet;
  }

  return picked.slice(0, 4);
}

export function statusLabel(status: WeightPlanStatus): string {
  if (status === 'loss') return '減量プラン';
  if (status === 'gain') return '増量プラン';
  return '維持プラン';
}

export function buildSummaryText(profile: DogProfile, c: CalcValidResult): string {
  const lines: string[] = [];
  const isCat = c.species === 'cat';
  const titleName = profile.name.trim() ? ` ${profile.name.trim()}` : '';
  lines.push(`【しっぽごはん計算機${titleName}】`);
  lines.push(
    `${isCat ? '猫種' : '犬種'}：${currentBreedLabel(profile)}${
      !isCat && profile.breedMode === 'mix' ? '（ミックス犬）' : ''
    }`
  );
  lines.push(
    `1日にあげていいカロリー：${fmtInt(c.allowance)} kcal（${statusLabel(c.status)}）`
  );
  if (c.isCustomTreatMode) {
    lines.push(
      `うちおやつ調整：約${fmtInt(c.treatBudget)} kcal（1日の約${c.treatPct}%・10%目安 ${fmtInt(
        c.treatLimit
      )} kcal）`
    );
  } else {
    lines.push(`うちおやつ：${fmtInt(c.treatLimit)} kcal（10%）まで`);
  }

  if (c.wetKcalUsed > 0) {
    lines.push(
      `ウェット／フレッシュ併用：1日 ${fmtInt(c.wetGrams)}g（${fmtInt(c.wetKcalUsed)} kcal）`
    );
  }

  c.treatResults.forEach((r, i) => {
    if (!(r.perPiece > 0)) return;
    const t = profile.treats[i];
    const nm = t?.name?.trim() || `おやつ${i + 1}`;
    if (c.isCustomTreatMode) {
      if (r.giveCount !== null) {
        lines.push(
          `${nm}：${r.giveCount}個（約${fmtInt(r.givenKcal)}kcal · 1個 ${fmt(
            r.perPiece,
            1
          )}kcal）`
        );
      } else {
        lines.push(
          `${nm}：未指定（1個 ${fmt(r.perPiece, 1)}kcal · 10%上限 ${r.pieces}個）`
        );
      }
    } else {
      lines.push(
        `${nm}：${
          r.pieces === 0
            ? '1個で上限超え'
            : `${r.pieces}個まで（1個 ${fmt(r.perPiece, 1)}kcal）`
        }`
      );
    }
  });

  lines.push(
    `${
      c.isCustomTreatMode ? '主食フード（おやつ調整後）' : '主食フード（おやつ上限まで）'
    }：${c.foodGrams === null ? '—' : `${fmtInt(c.foodGrams)} g/日`}`
  );
  lines.push(
    `主食フード（おやつなし）：${c.foodGramsNoTreat === null ? '—' : `${fmtInt(c.foodGramsNoTreat)} g/日`}`
  );
  lines.push(
    `1回あたり（1日${c.mealsPerDay}回）：${c.perMeal === null ? '—' : `${fmtInt(c.perMeal)} g`}`
  );
  lines.push(`体重：${fmtKg(c.w)}kg → ${fmtKg(c.t)}kg`);

  if (c.monthlyCostYen !== null && c.dailyCostYen !== null) {
    lines.push(
      `主食食費の目安：1日 約${fmtInt(c.dailyCostYen)}円 ／ 月額 約${fmtInt(
        c.monthlyCostYen
      )}円`
    );
  }

  if (c.plan) {
    if (c.plan.custom) {
      const d = c.plan.custom.targetDate;
      lines.push(
        `減量目標期間：${c.plan.custom.targetWeeks}週間（${d.getFullYear()}年${
          d.getMonth() + 1
        }月${d.getDate()}日頃 · 週 -${Math.round(
          c.plan.custom.requiredPaceKg * 1000
        )}g）`
      );
    } else {
      lines.push(
        `ペース：週 ${c.status === 'loss' ? '-' : '+'}${Math.round(
          c.plan.paceSlow * 1000
        )}〜${Math.round(c.plan.paceFast * 1000)}g`
      );
    }
  }
  if (c.bagDays !== null) {
    lines.push(`フード残り：約${c.bagDays}日分`);
  }
  return lines.join('\n');
}
