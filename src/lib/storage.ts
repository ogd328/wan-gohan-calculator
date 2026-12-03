import { BREEDS } from '../data/breeds';
import { CAT_BREEDS } from '../data/catBreeds';
import type {
  ActivityLevel,
  AgeStage,
  AppStorageState,
  BreedMode,
  CalcMode,
  DogProfile,
  MealsPerDay,
  NeuteredStatus,
  PetSpecies,
  ProfileColorKey,
  TreatItem,
  WeightLogEntry,
} from '../types/dog';

const LS_PROFILES_V2 = 'wan-profiles-v2';
const LS_LEGACY_INPUT = 'wan-input-v1';
const LS_LEGACY_LOG = 'wan-log-v1';

export const PROFILE_COLORS: {
  key: ProfileColorKey;
  label: string;
  swatch: string;
  soft: string;
  ink: string;
}[] = [
  { key: 'terracotta', label: 'テラコッタ', swatch: '#D9622A', soft: '#FFF1E8', ink: '#B34818' },
  { key: 'sage', label: 'セージ', swatch: '#2F7A56', soft: '#E8F4ED', ink: '#246043' },
  { key: 'slate', label: 'スレート', swatch: '#376A9C', soft: '#EAF1F8', ink: '#29537C' },
  { key: 'amber', label: 'ハニー', swatch: '#B8741E', soft: '#FDF4E3', ink: '#8F5712' },
  { key: 'plum', label: 'ベリー', swatch: '#8B4B6B', soft: '#F6EBF1', ink: '#6E3752' },
];

export function createId(prefix: string): string {
  return `${prefix}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}

export function createTreat(partial?: Partial<TreatItem>): TreatItem {
  return {
    id: createId('t'),
    name: '',
    mode: 'piece',
    kcalPiece: 10,
    kcal100: 350,
    gramPiece: 5,
    giveCount: null,
    ...partial,
  };
}

export function createDefaultProfile(
  overrides?: Partial<DogProfile>,
  colorIndex = 0
): DogProfile {
  const species: PetSpecies = overrides?.species === 'cat' ? 'cat' : 'dog';
  const color = PROFILE_COLORS[colorIndex % PROFILE_COLORS.length].key;

  if (species === 'cat') {
    return {
      id: createId('cat_'),
      species: 'cat',
      name: '愛猫 1',
      color,
      mode: 'full',
      breedMode: 'pure',
      breed: 'mix-cat',
      mixA: 'chihuahua',
      mixB: 'toypoodle',
      age: 'adult',
      neutered: 'yes',
      activity: 'normal',
      mealsPerDay: 2,
      weight: 4.0,
      target: 4.0,
      targetWeeks: null,
      foodId: '__manual',
      foodKcal: 360,
      bag: null,
      bagPrice: null,
      bagSizeG: null,
      wetEnabled: false,
      wetKcal: 80,
      wetGrams: 50,
      treats: [createTreat({ kcalPiece: 7 })],
      log: [],
      ...overrides,
    };
  }

  return {
    id: createId('dog_'),
    species: 'dog',
    name: '愛犬 1',
    color,
    mode: 'full',
    breedMode: 'pure',
    breed: 'toypoodle',
    mixA: 'chihuahua',
    mixB: 'toypoodle',
    age: 'adult',
    neutered: 'yes',
    activity: 'normal',
    mealsPerDay: 2,
    weight: 3.5,
    target: 3.0,
    targetWeeks: null,
    foodId: '__manual',
    foodKcal: 360,
    bag: null,
    bagPrice: null,
    bagSizeG: null,
    wetEnabled: false,
    wetKcal: 116,
    wetGrams: 50,
    treats: [createTreat()],
    log: [],
    ...overrides,
  };
}

export function createStaticDefaultState(): AppStorageState {
  const initial = createDefaultProfile(
    {
      id: 'dog_default',
      treats: [createTreat({ id: 't_default' })],
    },
    0
  );
  return {
    version: 2,
    activeProfileId: initial.id,
    profiles: [initial],
  };
}

export function createStaticDefaultCatProfile(): DogProfile {
  return createDefaultProfile(
    {
      id: 'cat_default',
      species: 'cat',
      name: '愛猫 1',
      treats: [createTreat({ id: 't_cat_default', kcalPiece: 7 })],
    },
    1
  );
}

function validBreedId(id: unknown, fallback: string, species: PetSpecies): string {
  if (typeof id !== 'string') return fallback;
  if (species === 'cat') {
    return CAT_BREEDS.some((b) => b.id === id) ? id : fallback;
  }
  return BREEDS.some((b) => b.id === id) ? id : fallback;
}

function sanitizeTreats(raw: unknown): TreatItem[] {
  if (!Array.isArray(raw) || raw.length === 0) return [createTreat()];
  const parsed = raw
    .filter((t): t is Record<string, unknown> => Boolean(t && typeof t === 'object'))
    .slice(0, 8)
    .map((t) => ({
      id: typeof t.id === 'string' && t.id ? t.id : createId('t'),
      name: typeof t.name === 'string' ? t.name.slice(0, 30) : '',
      mode: (t.mode === 'per100' ? 'per100' : 'piece') as TreatItem['mode'],
      kcalPiece:
        typeof t.kcalPiece === 'number' && Number.isFinite(t.kcalPiece)
          ? t.kcalPiece
          : 10,
      kcal100:
        typeof t.kcal100 === 'number' && Number.isFinite(t.kcal100) ? t.kcal100 : 350,
      gramPiece:
        typeof t.gramPiece === 'number' && Number.isFinite(t.gramPiece)
          ? t.gramPiece
          : 5,
      giveCount:
        typeof t.giveCount === 'number' && Number.isFinite(t.giveCount) && t.giveCount >= 0
          ? Math.min(99, Math.floor(t.giveCount))
          : null,
    }));
  return parsed.length ? parsed : [createTreat()];
}

function sanitizeLog(raw: unknown): WeightLogEntry[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(
      (e): e is WeightLogEntry =>
        Boolean(
          e &&
            typeof e === 'object' &&
            typeof (e as WeightLogEntry).date === 'string' &&
            typeof (e as WeightLogEntry).weight === 'number' &&
            Number.isFinite((e as WeightLogEntry).weight)
        )
    )
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(-90);
}

function sanitizePositiveNumber(v: unknown, fallback: number | null): number | null {
  if (v === null) return null;
  if (typeof v === 'number' && Number.isFinite(v) && v > 0) return v;
  return fallback;
}

function sanitizeProfile(raw: Record<string, unknown>, idx: number): DogProfile {
  const species: PetSpecies = raw.species === 'cat' ? 'cat' : 'dog';
  const base = createDefaultProfile({ species }, idx);
  const mode: CalcMode = raw.mode === 'simple' ? 'simple' : 'full';
  const breedMode: BreedMode =
    species === 'cat' ? 'pure' : raw.breedMode === 'mix' ? 'mix' : 'pure';
  const age: AgeStage = (['puppy0', 'puppy', 'adult', 'senior'] as const).includes(
    raw.age as AgeStage
  )
    ? (raw.age as AgeStage)
    : 'adult';
  const neutered: NeuteredStatus = raw.neutered === 'no' ? 'no' : 'yes';
  const activity: ActivityLevel = (['low', 'normal', 'high'] as const).includes(
    raw.activity as ActivityLevel
  )
    ? (raw.activity as ActivityLevel)
    : 'normal';
  const mealsPerDay: MealsPerDay = ([1, 2, 3, 4] as const).includes(
    raw.mealsPerDay as MealsPerDay
  )
    ? (raw.mealsPerDay as MealsPerDay)
    : 2;
  const color: ProfileColorKey = PROFILE_COLORS.some((c) => c.key === raw.color)
    ? (raw.color as ProfileColorKey)
    : base.color;

  return {
    id: typeof raw.id === 'string' && raw.id ? raw.id : base.id,
    species,
    name:
      typeof raw.name === 'string' && raw.name.trim()
        ? raw.name.trim().slice(0, 20)
        : `${species === 'cat' ? '愛猫' : '愛犬'} ${idx + 1}`,
    color,
    mode,
    breedMode,
    breed: validBreedId(raw.breed, species === 'cat' ? 'mix-cat' : 'toypoodle', species),
    mixA: validBreedId(raw.mixA, 'chihuahua', 'dog'),
    mixB: validBreedId(raw.mixB, 'toypoodle', 'dog'),
    age,
    neutered,
    activity,
    mealsPerDay,
    weight:
      typeof raw.weight === 'number' && Number.isFinite(raw.weight)
        ? raw.weight
        : raw.weight === null
          ? null
          : base.weight,
    target:
      typeof raw.target === 'number' && Number.isFinite(raw.target)
        ? raw.target
        : raw.target === null
          ? null
          : base.target,
    targetWeeks:
      typeof raw.targetWeeks === 'number' &&
      Number.isFinite(raw.targetWeeks) &&
      raw.targetWeeks >= 1 &&
      raw.targetWeeks <= 104
        ? Math.round(raw.targetWeeks)
        : null,
    foodId: typeof raw.foodId === 'string' && raw.foodId ? raw.foodId : '__manual',
    foodKcal:
      typeof raw.foodKcal === 'number' && Number.isFinite(raw.foodKcal)
        ? raw.foodKcal
        : raw.foodKcal === null
          ? null
          : base.foodKcal,
    bag: sanitizePositiveNumber(raw.bag, null),
    bagPrice: sanitizePositiveNumber(raw.bagPrice, null),
    bagSizeG: sanitizePositiveNumber(raw.bagSizeG, null),
    wetEnabled: raw.wetEnabled === true,
    wetKcal: sanitizePositiveNumber(raw.wetKcal, base.wetKcal),
    wetGrams: sanitizePositiveNumber(raw.wetGrams, base.wetGrams),
    treats: sanitizeTreats(raw.treats),
    log: sanitizeLog(raw.log),
  };
}

function migrateLegacyStorage(): DogProfile | null {
  try {
    const rawInput = localStorage.getItem(LS_LEGACY_INPUT);
    const rawLog = localStorage.getItem(LS_LEGACY_LOG);
    if (!rawInput && !rawLog) return null;

    const saved = rawInput ? (JSON.parse(rawInput) as Record<string, unknown>) : {};
    const log = rawLog ? sanitizeLog(JSON.parse(rawLog)) : [];

    let treats: TreatItem[];
    if (Array.isArray(saved.treats) && saved.treats.length) {
      treats = sanitizeTreats(saved.treats);
    } else {
      const legacy = createTreat({
        mode: saved.treatMode === 'per100' ? 'per100' : 'piece',
        kcalPiece:
          typeof saved.treatKcalPiece === 'number' && Number.isFinite(saved.treatKcalPiece)
            ? saved.treatKcalPiece
            : 10,
        kcal100:
          typeof saved.treatKcal100 === 'number' && Number.isFinite(saved.treatKcal100)
            ? saved.treatKcal100
            : 350,
        gramPiece:
          typeof saved.treatPieceG === 'number' && Number.isFinite(saved.treatPieceG)
            ? saved.treatPieceG
            : 5,
      });
      treats = [legacy];
    }

    return sanitizeProfile(
      {
        ...saved,
        species: 'dog',
        name: '愛犬 1',
        treats,
        log,
      },
      0
    );
  } catch {
    return null;
  }
}

export function loadStorageState(): AppStorageState {
  try {
    const raw = localStorage.getItem(LS_PROFILES_V2);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<AppStorageState>;
      if (Array.isArray(parsed.profiles) && parsed.profiles.length > 0) {
        const profiles = parsed.profiles
          .filter((p): p is DogProfile => Boolean(p && typeof p === 'object'))
          .slice(0, 10)
          .map((p, idx) => sanitizeProfile(p as unknown as Record<string, unknown>, idx));
        if (profiles.length > 0) {
          const activeId = profiles.some((p) => p.id === parsed.activeProfileId)
            ? (parsed.activeProfileId as string)
            : profiles[0].id;
          return { version: 2, activeProfileId: activeId, profiles };
        }
      }
    }
  } catch {
    // Fallback to migration / default
  }

  const migrated = migrateLegacyStorage();
  const initial = migrated ?? createDefaultProfile({}, 0);
  return {
    version: 2,
    activeProfileId: initial.id,
    profiles: [initial],
  };
}

export function saveStorageState(state: AppStorageState): void {
  try {
    localStorage.setItem(LS_PROFILES_V2, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors in restricted contexts
  }
}
