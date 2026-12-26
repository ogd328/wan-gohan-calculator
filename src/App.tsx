import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { TopBar } from './components/TopBar';
import { ProfileBar } from './components/ProfileBar';
import { DogInfoSection } from './components/DogInfoSection';
import { FoodSection } from './components/FoodSection';
import { TreatSection } from './components/TreatSection';
import { WeightLogSection } from './components/WeightLogSection';
import { ResultPanel } from './components/ResultPanel';
import { MobileSummaryBar } from './components/MobileSummaryBar';
import { OfflineIndicator } from './components/OfflineIndicator';
import { Footer } from './components/Footer';
import { AdSlot } from './components/AdSlot';
import { CalculatorSeoContent } from './components/CalculatorSeoContent';
import { BreedsIndexPage } from './pages/BreedsIndexPage';
import { BreedDetailPage } from './pages/BreedDetailPage';
import { FoodsIndexPage } from './pages/FoodsIndexPage';
import { FoodDetailPage } from './pages/FoodDetailPage';
import { CatBreedsIndexPage } from './pages/CatBreedsIndexPage';
import { CatBreedDetailPage } from './pages/CatBreedDetailPage';
import { CatFoodsIndexPage } from './pages/CatFoodsIndexPage';
import { CatFoodDetailPage } from './pages/CatFoodDetailPage';
import { ColumnsIndexPage } from './pages/ColumnsIndexPage';
import { ColumnDetailPage } from './pages/ColumnDetailPage';
import { GuidePage } from './pages/GuidePage';
import {
  AboutPage,
  ContactPage,
  DisclaimerPage,
  NotFoundPage,
  PrivacyPage,
} from './pages/LegalPages';
import { breedById } from './data/breeds';
import { catBreedById, getNamedCatBreeds } from './data/catBreeds';
import { catFoodById, CAT_FOODS } from './data/catFoods';
import { foodById, FOODS } from './data/foods';
import { buildSummaryText, computeProfile } from './lib/calc';
import { AppLink, RouterProvider, useRouter } from './lib/router';
import {
  createDefaultProfile,
  createId,
  createStaticDefaultCatProfile,
  createStaticDefaultState,
  loadStorageState,
  saveStorageState,
} from './lib/storage';
import type {
  AppStorageState,
  CalcValidResult,
  DogProfile,
  PetSpecies,
  ProfileColorKey,
} from './types/dog';

export interface AppProps {
  initialPath?: string;
  initialSearch?: string;
}

function ensureSpeciesActive(
  state: AppStorageState,
  targetSpecies: PetSpecies
): AppStorageState {
  const current =
    state.profiles.find((p) => p.id === state.activeProfileId) ?? state.profiles[0];
  if (current && current.species === targetSpecies) {
    return state;
  }

  const existing = state.profiles.find((p) => p.species === targetSpecies);
  if (existing) {
    return {
      ...state,
      activeProfileId: existing.id,
    };
  }

  const created = createDefaultProfile(
    { species: targetSpecies },
    state.profiles.length
  );
  return {
    ...state,
    activeProfileId: created.id,
    profiles: [...state.profiles, created],
  };
}

function applyQueryParamsToState(
  state: AppStorageState,
  search: string,
  targetSpecies: PetSpecies
): { nextState: AppStorageState; message: string | null } {
  const speciesState = ensureSpeciesActive(state, targetSpecies);
  if (!search) return { nextState: speciesState, message: null };
  const params = new URLSearchParams(search);
  const breedParam = params.get('breed');
  const foodParam = params.get('food');
  if (!breedParam && !foodParam) {
    return { nextState: speciesState, message: null };
  }

  const patch: Partial<DogProfile> = {};
  const messages: string[] = [];

  if (targetSpecies === 'cat') {
    if (breedParam) {
      const b = catBreedById(breedParam);
      if (b && b.id !== 'cat-other') {
        patch.breedMode = 'pure';
        patch.breed = b.id;
        if (b.min !== null && b.max !== null) {
          const avg = Number(((b.min + b.max) / 2).toFixed(1));
          patch.weight = avg;
          patch.target = avg;
        }
        messages.push(`${b.name}`);
      }
    }

    if (foodParam) {
      const f = catFoodById(foodParam);
      if (f) {
        patch.foodId = f.id;
        patch.foodKcal = f.kcal_per_100g;
        messages.push(`${f.brand} ${f.product}`);
      }
    }
  } else {
    if (breedParam) {
      const b = breedById(breedParam);
      if (b && b.id !== 'other') {
        patch.breedMode = 'pure';
        patch.breed = b.id;
        if (b.min !== null && b.max !== null) {
          const avg = Number(((b.min + b.max) / 2).toFixed(1));
          patch.weight = avg;
          patch.target = avg;
        }
        messages.push(`${b.name}`);
      }
    }

    if (foodParam) {
      const f = foodById(foodParam);
      if (f) {
        patch.foodId = f.id;
        patch.foodKcal = f.kcal_per_100g;
        messages.push(`${f.brand} ${f.product}`);
      }
    }
  }

  if (Object.keys(patch).length === 0) {
    return { nextState: speciesState, message: null };
  }

  const nextState: AppStorageState = {
    ...speciesState,
    profiles: speciesState.profiles.map((p) =>
      p.id === speciesState.activeProfileId ? { ...p, ...patch } : p
    ),
  };

  return {
    nextState,
    message: `${messages.join('・')} を計算機にセットしました`,
  };
}

function AppShell() {
  const { match, search, navigate } = useRouter();
  const isCalculatorRoute = match.kind === 'home' || match.kind === 'cat';
  const routeSpecies: PetSpecies = match.kind === 'cat' ? 'cat' : 'dog';

  const [store, setStore] = useState<AppStorageState>(() => {
    const base = createStaticDefaultState();
    if (match.kind === 'cat') {
      const catProfile = createStaticDefaultCatProfile();
      return {
        ...base,
        activeProfileId: catProfile.id,
        profiles: [base.profiles[0], catProfile],
      };
    }
    return base;
  });
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [mobileBarVisible, setMobileBarVisible] = useState(false);

  const hydratedRef = useRef(false);
  const appliedRouteKeyRef = useRef<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const resultWrapRef = useRef<HTMLDivElement | null>(null);

  const notify = useCallback((msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setToastMsg(null);
    }, 2400);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  // クライアントマウント後に保存データを復元（SSR初期値で既存データを上書きしない）
  useEffect(() => {
    const loaded = loadStorageState();
    const initialSearch = typeof window !== 'undefined' ? window.location.search : '';
    const pathname = typeof window !== 'undefined' ? window.location.pathname : '/';
    const initialSpecies: PetSpecies = pathname.startsWith('/cat') ? 'cat' : 'dog';
    const { nextState, message } = applyQueryParamsToState(
      loaded,
      initialSearch,
      initialSpecies
    );
    appliedRouteKeyRef.current = `${initialSpecies}:${initialSearch}`;
    hydratedRef.current = true;
    setStore(nextState);
    if (message) {
      notify(message);
    }
  }, [notify]);

  // ルート（/ vs /cat/）切替や ?breed= / ?food= 付きの遷移を反映
  useEffect(() => {
    if (!hydratedRef.current || !isCalculatorRoute) return;
    const key = `${routeSpecies}:${search}`;
    if (appliedRouteKeyRef.current === key) return;
    appliedRouteKeyRef.current = key;

    setStore((prev) => {
      const { nextState, message } = applyQueryParamsToState(
        prev,
        search,
        routeSpecies
      );
      if (message) {
        window.setTimeout(() => notify(message), 0);
      }
      return nextState;
    });
  }, [isCalculatorRoute, routeSpecies, search, notify]);

  useEffect(() => {
    if (!hydratedRef.current) return;
    saveStorageState(store);
  }, [store]);

  const activeProfile = useMemo(
    () =>
      store.profiles.find((p) => p.id === store.activeProfileId) ??
      store.profiles[0],
    [store]
  );

  const calc = useMemo(() => computeProfile(activeProfile), [activeProfile]);

  useEffect(() => {
    if (!isCalculatorRoute) {
      setMobileBarVisible(false);
      return;
    }
    const target = resultWrapRef.current;
    if (!target || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          setMobileBarVisible(!en.isIntersecting);
        });
      },
      { rootMargin: '-8% 0px -30% 0px', threshold: 0 }
    );
    io.observe(target);
    return () => io.disconnect();
  }, [isCalculatorRoute]);

  const updateActiveProfile = useCallback((patch: Partial<DogProfile>) => {
    setStore((prev) => ({
      ...prev,
      profiles: prev.profiles.map((p) =>
        p.id === prev.activeProfileId ? { ...p, ...patch } : p
      ),
    }));
  }, []);

  const handleSelectProfile = useCallback(
    (id: string) => {
      const target = store.profiles.find((p) => p.id === id);
      setStore((prev) => ({ ...prev, activeProfileId: id }));
      if (target) {
        if (target.species === 'cat' && match.kind === 'home') {
          navigate('/cat/');
        } else if (target.species === 'dog' && match.kind === 'cat') {
          navigate('/');
        }
      }
    },
    [store.profiles, match.kind, navigate]
  );

  const handleAddProfile = useCallback(
    (name: string, color: ProfileColorKey, species: PetSpecies) => {
      const created = createDefaultProfile(
        { name, color, species },
        store.profiles.length
      );
      setStore((prev) => ({
        ...prev,
        activeProfileId: created.id,
        profiles: [...prev.profiles, created],
      }));
      if (species === 'cat' && match.kind === 'home') {
        navigate('/cat/');
      } else if (species === 'dog' && match.kind === 'cat') {
        navigate('/');
      }
      notify(`「${name}」を追加しました`);
    },
    [store.profiles.length, match.kind, navigate, notify]
  );

  const handleUpdateProfileMeta = useCallback(
    (id: string, name: string, color: ProfileColorKey) => {
      setStore((prev) => ({
        ...prev,
        profiles: prev.profiles.map((p) =>
          p.id === id ? { ...p, name, color } : p
        ),
      }));
      notify(`「${name}」に更新しました`);
    },
    [notify]
  );

  const handleDuplicateProfile = useCallback(
    (id: string) => {
      const source = store.profiles.find((p) => p.id === id);
      if (!source || store.profiles.length >= 10) return;
      const copy: DogProfile = {
        ...source,
        id: createId(source.species === 'cat' ? 'cat_' : 'dog_'),
        name: `${source.name} (コピー)`.slice(0, 20),
        treats: source.treats.map((t) => ({ ...t, id: createId('t') })),
        log: [],
      };
      setStore((prev) => ({
        ...prev,
        activeProfileId: copy.id,
        profiles: [...prev.profiles, copy],
      }));
      notify(`「${source.name}」の設定を複製しました`);
    },
    [store.profiles, notify]
  );

  const handleDeleteProfile = useCallback(
    (id: string) => {
      if (store.profiles.length <= 1) return;
      const target = store.profiles.find((p) => p.id === id);
      setStore((prev) => {
        const remaining = prev.profiles.filter((p) => p.id !== id);
        const nextActive =
          prev.activeProfileId === id ? remaining[0].id : prev.activeProfileId;
        return { ...prev, activeProfileId: nextActive, profiles: remaining };
      });
      if (target) notify(`「${target.name}」を削除しました`);
    },
    [store.profiles, notify]
  );

  const handleCopy = useCallback(
    (validCalc: CalcValidResult) => {
      const txt = buildSummaryText(activeProfile, validCalc);
      const fallbackCopy = () => {
        const ta = document.createElement('textarea');
        ta.value = txt;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        let ok = false;
        try {
          ok = document.execCommand('copy');
        } catch {
          ok = false;
        }
        ta.remove();
        notify(ok ? '計算結果をコピーしました' : 'コピーできませんでした');
      };

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard
          .writeText(txt)
          .then(() => notify('計算結果をコピーしました'))
          .catch(fallbackCopy);
      } else {
        fallbackCopy();
      }
    },
    [activeProfile, notify]
  );

  const handleCopyFallback = useCallback(() => {
    if (calc.valid) {
      handleCopy(calc);
    } else {
      notify('体重を入力すると結果をコピーできます');
    }
  }, [calc, handleCopy, notify]);

  const handleJumpToResult = useCallback(() => {
    resultWrapRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  const renderPage = () => {
    if (match.kind === 'breeds') return <BreedsIndexPage />;
    if (match.kind === 'breed') return <BreedDetailPage breedId={match.breedId} />;
    if (match.kind === 'foods') return <FoodsIndexPage />;
    if (match.kind === 'food') return <FoodDetailPage slug={match.slug} />;
    if (match.kind === 'cat-breeds') return <CatBreedsIndexPage />;
    if (match.kind === 'cat-breed')
      return <CatBreedDetailPage breedId={match.breedId} />;
    if (match.kind === 'cat-foods') return <CatFoodsIndexPage />;
    if (match.kind === 'cat-food') return <CatFoodDetailPage slug={match.slug} />;
    if (match.kind === 'columns') return <ColumnsIndexPage />;
    if (match.kind === 'column') return <ColumnDetailPage slug={match.slug} />;
    if (match.kind === 'guide') return <GuidePage />;
    if (match.kind === 'privacy') return <PrivacyPage />;
    if (match.kind === 'disclaimer') return <DisclaimerPage />;
    if (match.kind === 'about') return <AboutPage />;
    if (match.kind === 'contact') return <ContactPage />;
    if (match.kind === 'notfound') return <NotFoundPage />;

    const isCatView = match.kind === 'cat';
    const catBreedCount = getNamedCatBreeds().length;

    return (
      <>
        {/* Pop & Friendly Sunlit Hero */}
        <section className="mx-auto max-w-[1160px] px-4 pt-8 pb-6 sm:px-6 sm:pt-11 sm:pb-9">
          <div className="mb-5 flex flex-wrap items-center gap-2 no-print">
            <AppLink
              to="/"
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition ${
                !isCatView
                  ? 'bg-accent text-white shadow-sm'
                  : 'border border-line bg-surface text-ink-soft hover:border-accent/50 hover:text-accent-deep'
              }`}
            >
              🐶 犬のごはん計算機
            </AppLink>
            <AppLink
              to="/cat/"
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition ${
                isCatView
                  ? 'bg-accent text-white shadow-sm'
                  : 'border border-line bg-surface text-ink-soft hover:border-accent/50 hover:text-accent-deep'
              }`}
            >
              🐱 猫のごはん計算機
            </AppLink>
          </div>

          <div className="grid grid-cols-1 items-stretch gap-7 lg:grid-cols-[1.08fr_0.92fr] lg:gap-10">
            <div className="flex flex-col justify-center">
              <p className="text-xs font-bold tracking-wider text-accent-deep">
                {isCatView
                  ? '愛猫の体重管理とキャットフード・おやつ計算'
                  : '愛犬の体重管理とごはん・おやつ計算'}
              </p>
              <h1 className="mt-2.5 font-display text-3xl font-extrabold leading-[1.22] tracking-tight text-ink sm:text-[42px]">
                {isCatView ? (
                  <>
                    愛猫の毎日に、
                    <br />
                    <span className="text-accent">ちょうどいい</span>ごはんを。
                  </>
                ) : (
                  <>
                    愛犬の毎日に、
                    <br />
                    <span className="text-accent">ちょうどいい</span>ごはんを。
                  </>
                )}
              </h1>
              <p className="mt-4 max-w-lg text-sm leading-relaxed text-ink-soft sm:text-[15px]">
                {isCatView
                  ? '猫種・年齢・避妊去勢・現在体重・目標体重から、1日と1回あたりのドライ＆ウェットフード量と1ヶ月のフード代をかんたん計算。肝リピドーシスに配慮した週0.5〜1%の減量管理や多頭飼いにも対応しています。'
                  : '犬種（純血種・ミックス犬）・現在体重・目標体重から、1日と1回あたりのフード量・ウェット併用・1ヶ月のフード代までかんたん計算。減量目標期間の設定や多頭飼い切替、体重グラフ記録もこれひとつで管理できます。'}
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium text-ink-mute">
                <span>
                  {isCatView ? `猫種${catBreedCount}種対応` : '純血種・ミックス犬24種'}
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  {isCatView
                    ? `キャットフード${CAT_FOODS.length}商品検索`
                    : `市販フード${FOODS.length}商品検索`}
                </span>
                <span aria-hidden="true">·</span>
                <span>ウェット併用＆月額試算</span>
                <span aria-hidden="true">·</span>
                <span>多頭飼い＆オフライン対応</span>
              </div>
            </div>

            <div className="relative overflow-hidden rounded-3xl border border-line bg-surface shadow-[0_12px_34px_rgba(68,42,24,0.08)] min-h-[240px] no-print">
              {isCatView ? (
                <div className="flex h-full min-h-[240px] flex-col items-center justify-center bg-gradient-to-br from-[#ECF7F1] via-[#FFFDFB] to-[#FFF3EB] p-6 text-center">
                  <svg
                    viewBox="0 0 280 175"
                    role="img"
                    aria-label="猫とフードボウル・キッチンスケールのイラスト"
                    className="h-auto w-full max-w-[260px]"
                  >
                    <ellipse cx="140" cy="152" rx="92" ry="12" fill="#E8DDD0" />
                    {/* 猫シルエット */}
                    <path
                      d="M92 142 C82 142 78 130 82 114 C84 102 88 94 86 78 L80 54 L98 66 C108 62 122 62 132 66 L150 54 L144 78 C142 94 146 104 146 120 C146 136 136 142 124 142 Z"
                      fill="#5D4D42"
                    />
                    <path
                      d="M84 138 C64 136 52 120 58 106 C62 96 72 100 68 110"
                      fill="none"
                      stroke="#5D4D42"
                      strokeWidth="9"
                      strokeLinecap="round"
                    />
                    <circle cx="104" cy="84" r="3.5" fill="#FFFDFB" />
                    <circle cx="126" cy="84" r="3.5" fill="#FFFDFB" />
                    <polygon points="115,91 111,95 119,95" fill="#F29E6E" />
                    {/* スケール＆フードボウル */}
                    <rect x="164" y="124" width="68" height="22" rx="8" fill="#FFFFFF" stroke="#D8CABB" strokeWidth="2" />
                    <rect x="180" y="131" width="36" height="9" rx="3" fill="#2F7A56" />
                    <text x="198" y="138" fontSize="6.5" fontWeight="800" fill="#FFFFFF" textAnchor="middle">
                      52g
                    </text>
                    <path d="M170 108 L226 108 L220 124 L176 124 Z" fill="#EB6824" />
                    <ellipse cx="198" cy="108" rx="28" ry="6" fill="#B8741E" />
                    <circle cx="188" cy="106" r="3.5" fill="#7D4A18" />
                    <circle cx="198" cy="104" r="4" fill="#8F5712" />
                    <circle cx="209" cy="106" r="3.5" fill="#7D4A18" />
                  </svg>
                  <p className="mt-2 font-display text-sm font-extrabold text-mint">
                    愛猫のドライ＆ウェット併用をやさしく計算
                  </p>
                  <p className="mt-1 text-[11px] text-ink-soft">
                    肝リピドーシス予防の週0.5〜1%基準・おやつ10%枠に対応
                  </p>
                </div>
              ) : !heroImgFailed ? (
                <>
                  <img
                    src="/images/bisuke/bisuke-meal.jpg"
                    alt="高台付きのフードボウルとお水皿の前に立つ看板犬のロングコートチワワ・ビスケ"
                    width={1024}
                    height={768}
                    onError={() => setHeroImgFailed(true)}
                    className="h-full w-full object-cover"
                  />
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent px-4 pt-8 pb-3">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/92 px-3 py-1 text-[11px] font-bold text-ink shadow-sm">
                      🐾 看板犬ビスケ（ロングコートチワワ）のごはんタイム
                    </span>
                  </div>
                </>
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-accent-soft to-mint-soft p-8 text-center">
                  <span className="font-display text-xl font-extrabold text-accent-deep">
                    しっぽごはん計算機
                  </span>
                  <span className="mt-1 text-xs font-medium text-ink-soft">
                    愛犬のための毎日のごはん計量ツール
                  </span>
                </div>
              )}
            </div>
          </div>

          <AdSlot slotKey="topBelowHero" format="horizontal" />
        </section>

        {/* Main Workspace */}
        <main className="mx-auto max-w-[1160px] px-4 sm:px-6">
          <ProfileBar
            profiles={store.profiles}
            activeProfile={activeProfile}
            currentSpecies={routeSpecies}
            onSelect={handleSelectProfile}
            onAdd={handleAddProfile}
            onUpdateMeta={handleUpdateProfileMeta}
            onDuplicate={handleDuplicateProfile}
            onDelete={handleDeleteProfile}
          />

          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1.06fr)_minmax(0,0.94fr)] print-stack">
            {/* Left Input Column */}
            <div className="space-y-6">
              <DogInfoSection
                profile={activeProfile}
                calc={calc}
                onChange={updateActiveProfile}
              />

              <FoodSection
                profile={activeProfile}
                status={calc.valid ? calc.status : 'maintain'}
                onChange={updateActiveProfile}
                onNotify={notify}
              />

              <TreatSection
                profile={activeProfile}
                calc={calc}
                onChange={updateActiveProfile}
                onNotify={notify}
              />

              <WeightLogSection
                profile={activeProfile}
                onChange={updateActiveProfile}
                onNotify={notify}
              />
            </div>

            {/* Right Sticky Sunlit Result Column */}
            <aside
              ref={resultWrapRef}
              className="space-y-5 lg:sticky lg:top-20"
            >
              <ResultPanel
                profile={activeProfile}
                calc={calc}
                onCopy={handleCopy}
                onPrint={() => window.print()}
              />

              <AdSlot slotKey="sidebarResult" format="rectangle" />

              <section className="rounded-3xl border border-line bg-surface p-6 shadow-[0_8px_24px_rgba(68,42,24,0.04)] no-print">
                <h3 className="font-display text-sm font-extrabold text-ink">
                  かんたん使い方ガイド
                </h3>
                <ol className="mt-3 space-y-2.5 text-xs leading-relaxed text-ink-soft">
                  <li className="flex items-start gap-2.5">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accent-soft font-numeral text-[11px] font-bold text-accent-deep">
                      1
                    </span>
                    <span>上部のタブで愛犬・愛猫を切り替え・追加できます（多頭飼い対応）</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accent-soft font-numeral text-[11px] font-bold text-accent-deep">
                      2
                    </span>
                    <span>
                      {isCatView
                        ? '猫種・体重・目標体重・ごはん回数（必要に応じて減量期間）を入力'
                        : '犬種・体重・目標体重・ごはん回数（必要に応じて減量目標期間）を入力'}
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accent-soft font-numeral text-[11px] font-bold text-accent-deep">
                      3
                    </span>
                    <span>市販フード選択・ウェット併用・袋価格で1日量と月額コストを算出</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-mint-soft font-numeral text-[11px] font-bold text-mint">
                      4
                    </span>
                    <span>右側の結果カードで1日・1回あたりの計量と安全ペースを確認</span>
                  </li>
                </ol>
              </section>
            </aside>
          </div>
        </main>

        <CalculatorSeoContent species={routeSpecies} />

        <MobileSummaryBar
          calc={calc}
          visible={mobileBarVisible}
          onJumpToResult={handleJumpToResult}
        />
      </>
    );
  };

  return (
    <div id="top" className="min-h-screen text-ink pb-20 lg:pb-0">
      <TopBar onCopyFallback={handleCopyFallback} />
      <OfflineIndicator />

      {renderPage()}

      <Footer />

      {/* Toast */}
      <div
        role="status"
        aria-live="polite"
        className={`fixed bottom-20 left-1/2 z-50 max-w-[calc(100vw-32px)] -translate-x-1/2 rounded-2xl bg-ink px-4 py-2.5 text-center text-xs font-bold text-white shadow-xl transition-all duration-200 lg:bottom-6 no-print ${
          toastMsg
            ? 'translate-y-0 opacity-100'
            : 'pointer-events-none translate-y-3 opacity-0'
        }`}
      >
        {toastMsg ?? ''}
      </div>
    </div>
  );
}

export function App({ initialPath = '/', initialSearch = '' }: AppProps) {
  return (
    <RouterProvider initialPath={initialPath} initialSearch={initialSearch}>
      <AppShell />
    </RouterProvider>
  );
}

export default App;
