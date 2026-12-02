export type CalcMode = 'simple' | 'full';
export type BreedMode = 'pure' | 'mix';
export type AgeStage = 'puppy0' | 'puppy' | 'adult' | 'senior';
export type NeuteredStatus = 'yes' | 'no';
export type ActivityLevel = 'low' | 'normal' | 'high';
export type DogSize = '超小型犬' | '小型犬' | '中型犬' | '大型犬';
export type FoodTargetSize = DogSize | '全犬種';
export type LifeStage = '子犬' | '成犬' | '高齢犬' | 'オールステージ';
export type WeightPlanStatus = 'loss' | 'maintain' | 'gain';
export type MealsPerDay = 1 | 2 | 3 | 4;
export type TreatInputMode = 'piece' | 'per100';
export type ProfileColorKey = 'terracotta' | 'sage' | 'slate' | 'amber' | 'plum';

export interface Breed {
  id: string;
  name: string;
  size: DogSize | null;
  min: number | null;
  max: number | null;
  guideSummary?: string;
  weightTip?: string;
  foodTip?: string;
}

export interface FoodItem {
  id: string;
  slug: string;
  brand: string;
  product: string;
  kcal_per_100g: number;
  size: FoodTargetSize;
  life_stage: LifeStage;
  diet: boolean;
  confidence: 'high' | 'low';
  source: string;
  searchKeyword?: string;
  features?: string[];
  description?: string;
}

export interface TreatItem {
  id: string;
  name: string;
  mode: TreatInputMode;
  kcalPiece: number;
  kcal100: number;
  gramPiece: number;
}

export interface WeightLogEntry {
  date: string; // YYYY-MM-DD
  weight: number;
}

export interface DogProfile {
  id: string;
  name: string;
  color: ProfileColorKey;
  mode: CalcMode;
  breedMode: BreedMode;
  breed: string;
  mixA: string;
  mixB: string;
  age: AgeStage;
  neutered: NeuteredStatus;
  activity: ActivityLevel;
  mealsPerDay: MealsPerDay;
  weight: number | null;
  target: number | null;
  targetWeeks: number | null;
  foodId: string;
  foodKcal: number | null;
  bag: number | null;
  treats: TreatItem[];
  log: WeightLogEntry[];
}

export interface AppStorageState {
  version: 2;
  activeProfileId: string;
  profiles: DogProfile[];
}

export interface TreatCalcResult {
  perPiece: number;
  pieces: number | null;
  kcal: number;
}

export type PaceSafetyStatus = 'gentle' | 'safe' | 'too_fast';

export interface CustomWeightLossPeriod {
  targetWeeks: number;
  requiredPaceKg: number;
  requiredPacePct: number;
  targetDate: Date;
  dailyDeficit: number;
  paceStatus: PaceSafetyStatus;
  clampedToFloor: boolean;
}

export interface WeightChangePlan {
  absDiff: number;
  paceSlow: number;
  paceFast: number;
  weeksFast: number;
  weeksSlow: number;
  dateFast: Date;
  dateSlow: Date;
  custom: CustomWeightLossPeriod | null;
}

export interface CalcValidResult {
  valid: true;
  status: WeightPlanStatus;
  w: number;
  t: number;
  diff: number;
  size: DogSize;
  full: boolean;
  mealsPerDay: MealsPerDay;
  rerCurrent: number;
  rerTarget: number;
  mainCurrent: number;
  factor: number | null;
  activityMult: number;
  allowance: number;
  treatLimit: number;
  treatResults: TreatCalcResult[];
  treatBudget: number;
  perPiece: number;
  pieces: number | null;
  treatKcalUsed: number;
  foodKcal: number;
  perGram: number;
  foodGrams: number | null;
  foodGramsNoTreat: number | null;
  perMeal: number | null;
  perMealNoTreat: number | null;
  bag: number;
  bagDays: number | null;
  plan: WeightChangePlan | null;
  warnings: string[];
  notes: string[];
}

export interface CalcInvalidResult {
  valid: false;
  warnings: string[];
  notes: string[];
}

export type CalcResult = CalcValidResult | CalcInvalidResult;

export interface FoodFilterOptions {
  query: string;
  showAll: boolean;
  sizeFilter: 'auto' | 'all' | FoodTargetSize;
  stageFilter: 'auto' | 'all' | LifeStage;
  dietOnly: boolean;
}
