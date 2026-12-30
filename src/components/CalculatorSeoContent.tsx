import React from 'react';
import { ArrowRight, BookOpen, Cat, Dog, HelpCircle, ShoppingBag } from 'lucide-react';
import { SITE_CONFIG } from '../config/site';
import { breedById } from '../data/breeds';
import { catBreedById, getNamedCatBreeds } from '../data/catBreeds';
import { catFoodById, CAT_FOODS } from '../data/catFoods';
import { COLUMNS } from '../data/columns';
import { foodById, FOODS } from '../data/foods';
import { AppLink } from '../lib/router';
import type { PetSpecies } from '../types/dog';
import { AdSlot } from './AdSlot';

const POPULAR_DOG_BREED_IDS = [
  'toypoodle',
  'chihuahua',
  'dachshund',
  'shiba',
  'pomeranian',
  'frenchbulldog',
  'corgi',
  'golden',
];

const POPULAR_DOG_FOOD_IDS = [
  'food-33',
  'food-34',
  'food-35',
  'food-37',
  'food-1',
  'food-4',
  'food-20',
  'food-24',
];

const POPULAR_CAT_BREED_IDS = [
  'mix-cat',
  'scottish-fold',
  'munchkin',
  'american-shorthair',
  'ragdoll',
  'norwegian',
  'russian-blue',
  'bengal',
];

const POPULAR_CAT_FOOD_IDS = [
  'cat-food-1',
  'cat-food-2',
  'cat-food-3',
  'cat-food-4',
  'cat-food-6',
  'cat-food-8',
  'cat-food-12',
  'cat-food-14',
];

const DOG_FAQS = [
  {
    q: '愛犬の1日の適正カロリーはどうやって計算していますか？',
    a: '安静時エネルギー要求量 RER ＝ 70 × 体重(kg)^0.75 を基本に、年齢（子犬・成犬・高齢犬）、避妊・去勢の有無、活動量の係数（WSAVA / Ohio State University VMC の基準値）を掛け合わせて算出しています。',
  },
  {
    q: 'ウェットフードやフレッシュフードとの併用計算はできますか？',
    a: 'はい。フード選択欄の「ウェット・フレッシュ併用計算」をONにすると、ウェット・手作りトッピングのカロリー（100gあたりkcalと1日の給与量g）を自動で差し引き、残りに必要なドライフードのグラム数を算出します。',
  },
  {
    q: 'おやつ10%ルールとは何ですか？',
    a: '1日に与えてよい総カロリーのうち、おやつ・トッピングは10%以内、主食の総合栄養食で90%以上を摂るという栄養管理の目安です。おやつを多く与えた日は主食のグラム数を減らして総量を揃えることで肥満を防げます。',
  },
  {
    q: 'ミックス犬の場合はどのように計算されますか？',
    a: '両親犬種の成犬時体重レンジの平均値から体格サイズ（超小型〜大型）と成犬目安レンジを推定し、実際に入力された現在体重・目標体重をもとにカロリーとフード候補を算出します。',
  },
  {
    q: '安全なダイエット（減量）ペースはどのくらいですか？',
    a: 'AAHA 2014 ガイドラインに基づき、現在体重の週1〜2%の減少を安全ペースの目安にしています。たとえば5kgの犬なら週50〜100g減が目安です。急激な制限は筋肉量の低下や体調不良を招くため注意してください。',
  },
  {
    q: '入力したプロフィールや体重記録はどこに保存されますか？',
    a: 'すべてお使いのブラウザ内（localStorage）にのみ保存され、外部サーバーへ送信されることはありません。犬・猫を複数登録してPWAとしてオフラインでも確認できます。',
  },
];

const CAT_FAQS = [
  {
    q: '愛猫の1日の適正カロリーはどうやって計算していますか？',
    a: '安静時エネルギー要求量 RER ＝ 70 × 体重(kg)^0.75 を基本に、猫のライフステージ別の標準係数（避妊・去勢済み成猫 1.2、未避妊・未去勢成猫 1.4、シニア猫 1.1、子猫 2.0〜2.5、減量・運動量による調整）を掛け合わせて算出しています。',
  },
  {
    q: '猫のダイエットで特に注意すべきことは何ですか？',
    a: '猫は急激なカロリー制限や絶食が続くと「肝リピドーシス（脂肪肝）」という命に関わる病気を引き起こすおそれがあります。本計算機では週0.5〜1%のゆるやかな減量ペースを目安に計算し、極端な減量にならないよう安全基準を設けています。',
  },
  {
    q: 'ドライフードとウェットフード（パウチ・缶詰）の併用計算はできますか？',
    a: 'はい。フード選択欄の「ウェット・フレッシュ併用計算」をONにして1日のウェット給与量(g)とカロリーを入力すると、ウェット分のカロリーを差し引いた1日・1回あたりのドライフード給与量(g)を自動算出します。',
  },
  {
    q: '1日・1ヶ月のフード代は計算できますか？',
    a: 'フード設定の「1ヶ月のフード代を計算」を開いて袋の価格（円）と内容量（g）を入力すると、現在の給与量に応じた1日あたり・30日あたりのコストと1袋の消費日数を表示します。',
  },
  {
    q: 'おやつ（ちゅ〜る等）の量はどう反映されますか？',
    a: 'おやつ・トッピング欄に入力した1日の合計カロリーが総エネルギー上限から差し引かれます。猫もおやつは1日の総カロリーの10%以内（WSAVA推奨）に抑えるのが理想です。',
  },
  {
    q: '犬と猫の両方を同じ端末で管理できますか？',
    a: 'はい。画面上部のプロフィールバーから犬・猫を最大6頭まで追加・切り替えでき、データはお使いのブラウザ内（localStorage）にのみ保存されます。',
  },
];

export const CalculatorSeoContent: React.FC<{ species?: PetSpecies }> = ({
  species = 'dog',
}) => {
  const isCat = species === 'cat';

  const popularDogBreeds = POPULAR_DOG_BREED_IDS.map((id) => breedById(id)).filter(
    (b): b is NonNullable<typeof b> => Boolean(b)
  );
  const popularDogFoods = POPULAR_DOG_FOOD_IDS.map((id) => foodById(id)).filter(
    (f): f is NonNullable<typeof f> => Boolean(f)
  );

  const popularCatBreeds = POPULAR_CAT_BREED_IDS.map((id) => catBreedById(id)).filter(
    (b): b is NonNullable<typeof b> => Boolean(b)
  );
  const popularCatFoods = POPULAR_CAT_FOOD_IDS.map((id) => catFoodById(id)).filter(
    (f): f is NonNullable<typeof f> => Boolean(f)
  );

  const faqs = isCat ? CAT_FAQS : DOG_FAQS;
  const catBreedCount = getNamedCatBreeds().length;

  return (
    <section
      aria-label={
        isCat ? '猫種別・キャットフード別ガイドとよくある質問' : '犬種別・フード別ガイドとよくある質問'
      }
      className="mx-auto mt-12 max-w-[1160px] space-y-10 px-4 sm:px-6 no-print"
    >
      <AdSlot slotKey="midContent" format="auto" />

      {/* 計算の仕組みダイジェスト */}
      <div className="rounded-3xl border border-line bg-surface p-6 sm:p-8 shadow-[0_8px_24px_rgba(68,42,24,0.04)]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <BookOpen className="h-5 w-5 text-accent" aria-hidden="true" />
            <h2 className="font-display text-lg font-extrabold text-ink">
              しっぽごはん計算機の栄養ロジックと使い方
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <AppLink
              to={isCat ? '/' : '/cat/'}
              className="inline-flex items-center gap-1 rounded-full border border-line bg-surface-soft px-3 py-1.5 text-xs font-bold text-ink-soft hover:border-accent/50 hover:text-accent-deep"
            >
              {isCat ? '🐶 犬のごはん計算機へ' : '🐱 猫のごはん計算機へ'}
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </AppLink>
            <AppLink
              to="/guide/"
              className="inline-flex items-center gap-1 text-xs font-bold text-accent-deep hover:underline"
            >
              計算ガイドをくわしく読む
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </AppLink>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="rounded-2xl bg-surface-soft p-4">
            <p className="text-xs font-extrabold text-accent-deep">
              1. 科学的ベース式（RER × 係数）
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-ink-soft">
              動物病院や栄養ガイドライン（WSAVA・OSU）で標準的に使われる
              <strong className="font-bold text-ink"> 70 × 体重(kg)^0.75 </strong>
              に、{isCat ? '猫種・年齢・避妊去勢・活動量係数' : '避妊・去勢・年齢・活動量係数'}を乗算します。
            </p>
          </div>

          <div className="rounded-2xl bg-surface-soft p-4">
            <p className="text-xs font-extrabold text-mint">
              2. 主食90%＋おやつ10%・併用も自動配分
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-ink-soft">
              おやつやウェット・フレッシュフードの量を入力すると、それらを差し引いた
              <strong className="font-bold text-ink">1日・1回あたりの主食量（g）と月額コスト</strong>
              をすぐ計量できます。
            </p>
          </div>

          <div className="rounded-2xl bg-surface-soft p-4">
            <p className="text-xs font-extrabold text-sky-brand">
              3. 安全ペースの体重プラン
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-ink-soft">
              {isCat ? (
                <>
                  減量時は肝リピドーシス予防のため
                  <strong className="font-bold text-ink">週0.5〜1%の安全ペース</strong>
                  と到達予定月を自動算出。無理のない体重管理を支援します。
                </>
              ) : (
                <>
                  減量・増量時は AAHA 2014 に沿った
                  <strong className="font-bold text-ink">週1〜2%の安全ペース</strong>
                  と到達予定月を自動算出。減量目標期間の逆算にも対応します。
                </>
              )}
            </p>
          </div>
        </div>
      </div>

      {/* 人気犬種・猫種別ページへの内部リンク */}
      <div className="rounded-3xl border border-line bg-surface p-6 sm:p-8 shadow-[0_8px_24px_rgba(68,42,24,0.04)]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            {isCat ? (
              <Cat className="h-5 w-5 text-accent" aria-hidden="true" />
            ) : (
              <Dog className="h-5 w-5 text-accent" aria-hidden="true" />
            )}
            <div>
              <h2 className="font-display text-lg font-extrabold text-ink">
                {isCat ? '猫種別のごはん量・適正カロリー早見表' : '犬種別のごはん量・適正カロリー早見表'}
              </h2>
              <p className="text-xs text-ink-mute">
                {isCat
                  ? '猫種ごとの標準体重・ライフステージ別の1日給与量目安と体重管理のコツ'
                  : '犬種ごとの標準体重・ライフステージ別の1日給与量目安と体重管理のコツ'}
              </p>
            </div>
          </div>
          <AppLink
            to={isCat ? '/cat/breeds/' : '/breeds/'}
            className="inline-flex items-center gap-1 rounded-xl bg-accent-soft px-3.5 py-2 text-xs font-bold text-accent-deep hover:bg-accent hover:text-white transition-colors"
          >
            {isCat ? `全${catBreedCount}猫種を見る` : '全24犬種を見る'}
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </AppLink>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {isCat
            ? popularCatBreeds.map((b) => (
                <AppLink
                  key={b.id}
                  to={
                    SITE_CONFIG.detailPagesEnabled
                      ? `/cat/breeds/${b.id}/`
                      : `/cat/?breed=${b.id}`
                  }
                  className="group rounded-2xl border border-line bg-[#FFFDFB] p-3.5 transition-colors hover:border-accent/50 hover:bg-accent-soft/40"
                >
                  <span className="inline-block rounded-md bg-surface-soft px-2 py-0.5 text-[10px] font-bold text-ink-mute">
                    {b.sizeLabel}
                  </span>
                  <p className="mt-1.5 font-display text-sm font-extrabold text-ink group-hover:text-accent-deep">
                    {b.name}
                  </p>
                  <p className="mt-0.5 font-numeral text-[11px] font-medium text-ink-mute">
                    目安 {b.min !== null && b.max !== null ? (b.min === b.max ? `${b.min}kg` : `${b.min}〜${b.max}kg`) : '個体差'}
                  </p>
                </AppLink>
              ))
            : popularDogBreeds.map((b) => (
                <AppLink
                  key={b.id}
                  to={
                    SITE_CONFIG.detailPagesEnabled
                      ? `/breeds/${b.id}/`
                      : `/?breed=${b.id}`
                  }
                  className="group rounded-2xl border border-line bg-[#FFFDFB] p-3.5 transition-colors hover:border-accent/50 hover:bg-accent-soft/40"
                >
                  <span className="inline-block rounded-md bg-surface-soft px-2 py-0.5 text-[10px] font-bold text-ink-mute">
                    {b.size}
                  </span>
                  <p className="mt-1.5 font-display text-sm font-extrabold text-ink group-hover:text-accent-deep">
                    {b.name}
                  </p>
                  <p className="mt-0.5 font-numeral text-[11px] font-medium text-ink-mute">
                    目安 {b.min === b.max ? `${b.min}kg` : `${b.min}〜${b.max}kg`}
                  </p>
                </AppLink>
              ))}
        </div>
      </div>

      {/* 人気市販フード別ページへの内部リンク */}
      <div className="rounded-3xl border border-line bg-surface p-6 sm:p-8 shadow-[0_8px_24px_rgba(68,42,24,0.04)]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-mint" aria-hidden="true" />
            <div>
              <h2 className="font-display text-lg font-extrabold text-ink">
                {isCat ? '市販キャットフード別の体重別給与量ガイド' : '市販ドッグフード別の体重別給与量ガイド'}
              </h2>
              <p className="text-xs text-ink-mute">
                {SITE_CONFIG.detailPagesEnabled
                  ? 'メーカー公表の代謝エネルギーをもとに体重別グラム数・1袋の消費日数を掲載'
                  : 'メーカー公表の代謝エネルギーを比較し、ワンタップで計算機にセットできます'}
              </p>
            </div>
          </div>
          <AppLink
            to={isCat ? '/cat/foods/' : '/foods/'}
            className="inline-flex items-center gap-1 rounded-xl bg-mint-soft px-3.5 py-2 text-xs font-bold text-mint hover:bg-mint hover:text-white transition-colors"
          >
            全{isCat ? CAT_FOODS.length : FOODS.length}商品を比較
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </AppLink>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {(isCat ? popularCatFoods : popularDogFoods).map((f) => (
            <AppLink
              key={f.id}
              to={
                SITE_CONFIG.detailPagesEnabled
                  ? isCat
                    ? `/cat/foods/${f.slug}/`
                    : `/foods/${f.slug}/`
                  : isCat
                    ? `/cat/?food=${f.id}`
                    : `/?food=${f.id}`
              }
              className="group flex flex-col justify-between rounded-2xl border border-line bg-[#FFFDFB] p-3.5 transition-colors hover:border-mint/50 hover:bg-mint-soft/35"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10.5px] font-bold text-ink-mute">
                    {f.brand}
                  </span>
                  {f.diet ? (
                    <span className="rounded bg-mint-soft px-1.5 py-0.5 text-[10px] font-bold text-mint">
                      ダイエット
                    </span>
                  ) : f.form === 'fresh' ? (
                    <span className="rounded bg-sky-brand/15 px-1.5 py-0.5 text-[10px] font-bold text-sky-brand">
                      フレッシュ
                    </span>
                  ) : null}
                </div>
                <p className="mt-1 line-clamp-2 text-xs font-bold leading-snug text-ink group-hover:text-mint">
                  {f.product}
                </p>
              </div>
              <p className="mt-2.5 border-t border-line-subtle pt-2 font-numeral text-xs font-bold text-accent-deep">
                {f.kcal_per_100g} kcal/100g
              </p>
            </AppLink>
          ))}
        </div>
      </div>

      {/* おすすめ解説コラム */}
      <div className="rounded-3xl border border-line bg-surface p-6 sm:p-8 shadow-[0_8px_24px_rgba(68,42,24,0.04)]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <BookOpen className="h-5 w-5 text-accent" aria-hidden="true" />
            <div>
              <h2 className="font-display text-lg font-extrabold text-ink">
                {isCat ? '愛猫のごはん・体重管理コラム' : '愛犬のごはん・体重管理コラム'}
              </h2>
              <p className="text-xs text-ink-mute">
                安全な減量ペース・おやつ10%調整・BCS判定などを徹底解説
              </p>
            </div>
          </div>
          <AppLink
            to="/columns/"
            className="inline-flex items-center gap-1 rounded-xl bg-accent-soft px-3.5 py-2 text-xs font-bold text-accent-deep hover:bg-accent hover:text-white transition-colors"
          >
            全{COLUMNS.length}記事を読む
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </AppLink>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {COLUMNS.filter((c) =>
            isCat ? c.targetSpecies !== 'dog' : c.targetSpecies !== 'cat'
          )
            .slice(0, 4)
            .map((col) => (
              <AppLink
                key={col.slug}
                to={`/columns/${col.slug}/`}
                className="group flex flex-col justify-between rounded-2xl border border-line bg-[#FFFDFB] p-4 transition-colors hover:border-accent/50 hover:bg-accent-soft/35"
              >
                <div>
                  <span className="inline-block rounded-md bg-surface-soft px-2 py-0.5 text-[10px] font-bold text-ink-mute">
                    {col.category}
                  </span>
                  <p className="mt-1.5 font-display text-xs font-extrabold leading-snug text-ink group-hover:text-accent-deep sm:text-sm">
                    {col.shortTitle}
                  </p>
                  <p className="mt-1.5 line-clamp-2 text-[11px] leading-relaxed text-ink-mute">
                    {col.summary}
                  </p>
                </div>
                <span className="mt-2.5 inline-flex items-center gap-1 text-[11px] font-bold text-accent-deep">
                  記事を見る
                  <ArrowRight className="h-3 w-3" aria-hidden="true" />
                </span>
              </AppLink>
            ))}
        </div>
      </div>

      {/* FAQ */}
      <div className="rounded-3xl border border-line bg-surface p-6 sm:p-8 shadow-[0_8px_24px_rgba(68,42,24,0.04)]">
        <div className="flex items-center gap-2.5">
          <HelpCircle className="h-5 w-5 text-accent" aria-hidden="true" />
          <h2 className="font-display text-lg font-extrabold text-ink">
            よくある質問（FAQ）
          </h2>
        </div>

        <dl className="mt-5 divide-y divide-line-subtle">
          {faqs.map((item) => (
            <div key={item.q} className="py-4 first:pt-0 last:pb-0">
              <dt className="text-sm font-bold text-ink">{item.q}</dt>
              <dd className="mt-1.5 text-xs leading-relaxed text-ink-soft">
                {item.a}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
};
