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
import { catBreedById } from './data/catBreeds';
import { catFoodById } from './data/catFoods';
import { foodById } from './data/foods';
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

  const active =
    speciesState.profiles.find((p) => p.id === speciesState.activeProfileId) ??
    speciesState.profiles[0];
  const isDefaultUntouched =
    Boolean(active) &&
    active.log.length === 0 &&
    /^愛[犬猫]\s*\d+$/.test(active.name.trim());

  const patch: Partial<DogProfile> = {};
  let presetLabel: string | null = null;
  let presetAvgWeight: number | null = null;
  const messages: string[] = [];

  if (targetSpecies === 'cat') {
    if (breedParam) {
      const b = catBreedById(breedParam);
      if (b && b.id !== 'cat-other') {
        patch.breedMode = 'pure';
        patch.breed = b.id;
        presetLabel = b.name;
        if (b.min !== null && b.max !== null) {
          presetAvgWeight = Number(((b.min + b.max) / 2).toFixed(1));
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
        presetLabel = b.name;
        if (b.min !== null && b.max !== null) {
          presetAvgWeight = Number(((b.min + b.max) / 2).toFixed(1));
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

  // ユーザーがすでに名前を変更 or 体重記録済みの場合は、既存の体重を上書きしない
  if (breedParam && presetAvgWeight !== null && !isDefaultUntouched) {
    if (speciesState.profiles.length < 10) {
      const created = createDefaultProfile(
        {
          species: targetSpecies,
          name: `${presetLabel ?? (targetSpecies === 'cat' ? '猫' : '犬')}の試算`,
          ...patch,
          weight: presetAvgWeight,
          target: presetAvgWeight,
        },
        speciesState.profiles.length
      );
      return {
        nextState: {
          ...speciesState,
          activeProfileId: created.id,
          profiles: [...speciesState.profiles, created],
        },
        message: `${messages.join('・')} の試算タブを作成しました（既存の記録はそのまま保持）`,
      };
    }
    const nextState: AppStorageState = {
      ...speciesState,
      profiles: speciesState.profiles.map((p) =>
        p.id === speciesState.activeProfileId ? { ...p, ...patch } : p
      ),
    };
    return {
      nextState,
      message: `${messages.join('・')} を反映しました（体重はそのまま保持）`,
    };
  }

  if (presetAvgWeight !== null && isDefaultUntouched) {
    patch.weight = presetAvgWeight;
    patch.target = presetAvgWeight;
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
    return (
      <>
        {/* Clean Sunlit Hero */}
        <section className="mx-auto max-w-[1160px] px-4 pt-7 pb-6 sm:px-6 sm:pt-9 sm:pb-8">
          <div className="mb-5 flex items-center no-print">
            <div className="inline-flex rounded-xl border border-line bg-surface p-1 shadow-2xs">
              <AppLink
                to="/"
                className={`inline-flex min-h-[38px] items-center rounded-lg px-4 py-1.5 text-xs font-bold transition ${
                  !isCatView
                    ? 'bg-accent text-white shadow-xs'
                    : 'text-ink-soft hover:text-ink'
                }`}
              >
                犬の計算機
              </AppLink>
              <AppLink
                to="/cat/"
                className={`inline-flex min-h-[38px] items-center rounded-lg px-4 py-1.5 text-xs font-bold transition ${
                  isCatView
                    ? 'bg-accent text-white shadow-xs'
                    : 'text-ink-soft hover:text-ink'
                }`}
              >
                猫の計算機
              </AppLink>
            </div>
          </div>

          <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-[1.12fr_0.88fr] lg:gap-10">
            <div className="flex flex-col justify-center">
              <h1 className="font-display text-3xl font-extrabold leading-[1.28] tracking-tight text-ink sm:text-[40px]">
                {isCatView
                  ? '愛猫のごはん、1回何グラム？'
                  : '愛犬のごはん、1回何グラム？'}
              </h1>
              <p className="mt-3.5 max-w-lg text-[15px] leading-[1.8] text-ink-soft sm:text-base">
                {isCatView
                  ? '体重とフード袋のカロリーから、1回分と1日分のグラム数を計算します。ウェットパウチの併用や、無理のない減量ペースの確認にも対応しています。'
                  : '体重とフード袋のカロリーを入れると、1回分と1日分のグラム数を計算します。おやつをあげた日の引き算や、ウェットフードの併用にも対応しています。'}
              </p>
            </div>

            <figure className="overflow-hidden rounded-2xl border border-line bg-surface shadow-[0_6px_20px_rgba(68,42,24,0.05)] no-print">
              {isCatView ? (
                <div className="flex min-h-[210px] flex-col items-center justify-center bg-[#F4F9F6] p-6 text-center">
                  <svg
                    viewBox="0 0 280 165"
                    role="img"
                    aria-label="猫とフードボウル・キッチンスケールのイラスト"
                    className="h-auto w-full max-w-[230px]"
                  >
                    <ellipse cx="140" cy="144" rx="88" ry="11" fill="#E3EAE6" />
                    <path
                      d="M92 134 C82 134 78 122 82 106 C84 94 88 86 86 70 L80 46 L98 58 C108 54 122 54 132 58 L150 46 L144 70 C142 86 146 96 146 112 C146 128 136 134 124 134 Z"
                      fill="#5D4D42"
                    />
                    <path
                      d="M84 130 C64 128 52 112 58 98 C62 88 72 92 68 102"
                      fill="none"
                      stroke="#5D4D42"
                      strokeWidth="9"
                      strokeLinecap="round"
                    />
                    <circle cx="104" cy="76" r="3.5" fill="#FFFDFB" />
                    <circle cx="126" cy="76" r="3.5" fill="#FFFDFB" />
                    <polygon points="115,83 111,87 119,87" fill="#F29E6E" />
                    <rect x="164" y="116" width="68" height="22" rx="8" fill="#FFFFFF" stroke="#D8CABB" strokeWidth="2" />
                    <rect x="180" y="123" width="36" height="9" rx="3" fill="#117A58" />
                    <text x="198" y="130" fontSize="7" fontWeight="700" fill="#FFFFFF" textAnchor="middle">
                      40g
                    </text>
                    <path d="M170 100 L226 100 L220 116 L176 116 Z" fill="#EB6824" />
                    <ellipse cx="198" cy="100" rx="28" ry="6" fill="#B8741E" />
                  </svg>
                  <p className="mt-2 text-xs font-medium text-ink-soft">
                    ドライとウェットの併用計算・週0.5〜1%の減量目安に対応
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
                    className="aspect-[16/10] w-full object-cover"
                  />
                  <figcaption className="border-t border-line-subtle bg-surface px-4 py-2.5 text-xs text-ink-soft">
                    看板犬ビスケ（ロングコートチワワ・2.7〜3.0kg）。主食は1日45gを3回に分けてはかっています。
                  </figcaption>
                </>
              ) : (
                <div className="flex min-h-[210px] w-full flex-col items-center justify-center bg-surface-soft p-8 text-center">
                  <span className="font-display text-xl font-extrabold text-accent-deep">
                    しっぽごはん計算機
                  </span>
                  <span className="mt-1 text-xs font-medium text-ink-soft">
                    毎日のごはん計量ツール
                  </span>
                </div>
              )}
            </figure>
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
