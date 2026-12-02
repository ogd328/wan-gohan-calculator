import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import heroPopDogsImg from './assets/images/hero_pop_dogs_1795629772781.jpg';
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
import { GuidePage } from './pages/GuidePage';
import {
  AboutPage,
  ContactPage,
  DisclaimerPage,
  NotFoundPage,
  PrivacyPage,
} from './pages/LegalPages';
import { breedById } from './data/breeds';
import { foodById, FOODS } from './data/foods';
import { buildSummaryText, computeProfile } from './lib/calc';
import { RouterProvider, useRouter } from './lib/router';
import {
  createDefaultProfile,
  createId,
  createStaticDefaultState,
  loadStorageState,
  saveStorageState,
} from './lib/storage';
import type {
  AppStorageState,
  CalcValidResult,
  DogProfile,
  ProfileColorKey,
} from './types/dog';

export interface AppProps {
  initialPath?: string;
  initialSearch?: string;
}

function applyQueryParamsToState(
  state: AppStorageState,
  search: string
): { nextState: AppStorageState; message: string | null } {
  if (!search) return { nextState: state, message: null };
  const params = new URLSearchParams(search);
  const breedParam = params.get('breed');
  const foodParam = params.get('food');
  if (!breedParam && !foodParam) return { nextState: state, message: null };

  const patch: Partial<DogProfile> = {};
  const messages: string[] = [];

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

  if (Object.keys(patch).length === 0) {
    return { nextState: state, message: null };
  }

  const nextState: AppStorageState = {
    ...state,
    profiles: state.profiles.map((p) =>
      p.id === state.activeProfileId ? { ...p, ...patch } : p
    ),
  };

  return {
    nextState,
    message: `${messages.join('・')} を計算機にセットしました`,
  };
}

function AppShell() {
  const { match, search } = useRouter();
  const [store, setStore] = useState<AppStorageState>(() => createStaticDefaultState());
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [mobileBarVisible, setMobileBarVisible] = useState(false);

  const hydratedRef = useRef(false);
  const appliedSearchRef = useRef<string | null>(null);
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
    const { nextState, message } = applyQueryParamsToState(loaded, initialSearch);
    appliedSearchRef.current = initialSearch;
    hydratedRef.current = true;
    setStore(nextState);
    if (message) {
      notify(message);
    }
  }, [notify]);

  // サブページから ?breed= / ?food= 付きでトップへ遷移したときの反映
  useEffect(() => {
    if (!hydratedRef.current || match.kind !== 'home') return;
    if (appliedSearchRef.current === search) return;
    appliedSearchRef.current = search;
    if (!search) return;

    setStore((prev) => {
      const { nextState, message } = applyQueryParamsToState(prev, search);
      if (message) {
        window.setTimeout(() => notify(message), 0);
      }
      return nextState;
    });
  }, [match.kind, search, notify]);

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
    if (match.kind !== 'home') {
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
  }, [match.kind]);

  const updateActiveProfile = useCallback((patch: Partial<DogProfile>) => {
    setStore((prev) => ({
      ...prev,
      profiles: prev.profiles.map((p) =>
        p.id === prev.activeProfileId ? { ...p, ...patch } : p
      ),
    }));
  }, []);

  const handleSelectProfile = useCallback((id: string) => {
    setStore((prev) => ({ ...prev, activeProfileId: id }));
  }, []);

  const handleAddProfile = useCallback(
    (name: string, color: ProfileColorKey) => {
      const created = createDefaultProfile(
        { name, color },
        store.profiles.length
      );
      setStore((prev) => ({
        ...prev,
        activeProfileId: created.id,
        profiles: [...prev.profiles, created],
      }));
      notify(`「${name}」を追加しました`);
    },
    [store.profiles.length, notify]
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
        id: createId('dog_'),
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
    if (match.kind === 'guide') return <GuidePage />;
    if (match.kind === 'privacy') return <PrivacyPage />;
    if (match.kind === 'disclaimer') return <DisclaimerPage />;
    if (match.kind === 'about') return <AboutPage />;
    if (match.kind === 'contact') return <ContactPage />;
    if (match.kind === 'notfound') return <NotFoundPage />;

    return (
      <>
        {/* Pop & Friendly Sunlit Hero */}
        <section className="mx-auto max-w-[1160px] px-4 pt-8 pb-6 sm:px-6 sm:pt-11 sm:pb-9">
          <div className="grid grid-cols-1 items-stretch gap-7 lg:grid-cols-[1.08fr_0.92fr] lg:gap-10">
            <div className="flex flex-col justify-center">
              <p className="text-xs font-bold tracking-wider text-accent-deep">
                愛犬の体重管理とごはん・おやつ計算
              </p>
              <h1 className="mt-2.5 font-display text-3xl font-extrabold leading-[1.22] tracking-tight text-ink sm:text-[42px]">
                愛犬の毎日に、
                <br />
                <span className="text-accent">ちょうどいい</span>ごはんを。
              </h1>
              <p className="mt-4 max-w-lg text-sm leading-relaxed text-ink-soft sm:text-[15px]">
                犬種（純血種・ミックス犬）・現在体重・目標体重から、1日と1回あたりのフード量とおやつ上限をかんたん計算。減量目標期間の設定や多頭飼い切替、体重グラフ記録までこれひとつで管理できます。
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium text-ink-mute">
                <span>純血種・ミックス犬24種</span>
                <span aria-hidden="true">·</span>
                <span>市販フード{FOODS.length}商品検索</span>
                <span aria-hidden="true">·</span>
                <span>1〜4回食＆減量期間設定</span>
                <span aria-hidden="true">·</span>
                <span>多頭飼い＆オフライン対応</span>
              </div>
            </div>

            <div className="relative overflow-hidden rounded-3xl border border-line bg-surface shadow-[0_12px_34px_rgba(68,42,24,0.08)] min-h-[210px] no-print">
              {!heroImgFailed ? (
                <img
                  src={heroPopDogsImg}
                  alt="フードボウルと計量カップの前でうれしそうに並んだ柴犬とトイプードルのイラスト"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgFailed(true)}
                  className="h-full w-full object-cover"
                />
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
                    <span>上部のタブで愛犬を切り替え・追加できます（多頭飼い対応）</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accent-soft font-numeral text-[11px] font-bold text-accent-deep">
                      2
                    </span>
                    <span>犬種・体重・目標体重・ごはん回数（必要に応じて減量目標期間）を入力</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accent-soft font-numeral text-[11px] font-bold text-accent-deep">
                      3
                    </span>
                    <span>市販フードを検索・選択、またはパッケージの代謝エネルギーを入力</span>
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

        <CalculatorSeoContent />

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
