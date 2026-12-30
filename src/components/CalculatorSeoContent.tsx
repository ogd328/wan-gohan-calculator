import React from 'react';
import { ArrowRight } from 'lucide-react';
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
  'norwegian-forest',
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
    a: 'はい。フード選択欄の「ウェットフードを混ぜる」をONにすると、ウェット・手作りトッピングのカロリー（100gあたりkcalと1日の給与量g）を自動で差し引き、残りに必要なドライフードのグラム数を算出します。',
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
    a: 'はい。フード選択欄の「ウェットフードを混ぜる」をONにして1日のウェット給与量(g)とカロリーを入力すると、ウェット分のカロリーを差し引いた1日・1回あたりのドライフード給与量(g)を自動算出します。',
  },
  {
    q: '1日・1ヶ月のフード代は計算できますか？',
    a: 'フード設定の「1日・1ヶ月のフード代を計算する」を開いて袋の価格（円）と内容量（g）を入力すると、現在の給与量に応じた1日あたり・30日あたりのコストと1袋の消費日数を表示します。',
  },
  {
    q: 'おやつ（ちゅ〜る等）の量はどう反映されますか？',
    a: 'おやつ欄の「今日あげる個数」に入力した1日の合計カロリーが総エネルギー上限から差し引かれます。猫もおやつは1日の総カロリーの10%以内（WSAVA推奨）に抑えるのが理想です。',
  },
  {
    q: '犬と猫の両方を同じ端末で管理できますか？',
    a: 'はい。画面上部のプロフィールバーから犬・猫を最大10頭まで追加・切り替えでき、データはお使いのブラウザ内（localStorage）にのみ保存されます。',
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
      className="mx-auto mt-14 max-w-[1160px] space-y-12 px-4 sm:px-6 no-print"
    >
      <AdSlot slotKey="midContent" format="auto" />

      {/* 計算の仕組みダイジェスト */}
      <div className="border-t border-line pt-10">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h2 className="font-display text-xl font-extrabold text-ink">
            ごはん量の計算方法
          </h2>
          <AppLink
            to="/guide/"
            className="inline-flex items-center gap-1 text-sm font-bold text-accent-deep hover:underline"
          >
            計算ガイドを読む
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </AppLink>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-6 md:grid-cols-3">
          <div>
            <p className="text-sm font-bold text-ink">
              1. 1日の必要カロリー（RER × 係数）
            </p>
            <p className="mt-1.5 text-sm leading-[1.8] text-ink-soft">
              WSAVA・OSU VMC で標準的に使われる
              <strong className="font-bold text-ink"> 70 × 体重(kg)^0.75 </strong>
              に、{isCat ? '年齢・避妊去勢・活動量の係数' : '年齢・避妊去勢・活動量の係数'}を掛けます。
            </p>
          </div>

          <div>
            <p className="text-sm font-bold text-ink">
              2. おやつ・ウェットを差し引く
            </p>
            <p className="mt-1.5 text-sm leading-[1.8] text-ink-soft">
              おやつやウェットフードのカロリーを差し引き、残りを主食フードの kcal/100g で割ってグラム数を出します。
            </p>
          </div>

          <div>
            <p className="text-sm font-bold text-ink">
              3. 体重の変化ペースを見る
            </p>
            <p className="mt-1.5 text-sm leading-[1.8] text-ink-soft">
              {isCat
                ? '猫の減量は肝リピドーシス予防のため週0.5〜1%を目安に設定します（AAHA 2014原典は週0.5〜2%）。'
                : '犬の減量は AAHA 2014 基準の週1〜2%を目安に、期間ごとの必要カロリーを確認できます。'}
            </p>
          </div>
        </div>
      </div>

      {/* 人気犬種・猫種別ページへの内部リンク */}
      <div className="border-t border-line pt-10">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-extrabold text-ink">
              {isCat ? '猫種別の目安から試す' : '犬種別の目安から試す'}
            </h2>
            <p className="mt-1 text-sm text-ink-soft">
              {isCat
                ? '成猫体重の目安から計算機を開けます。'
                : '成犬体重の目安から計算機を開けます。'}
            </p>
          </div>
          <AppLink
            to={isCat ? '/cat/breeds/' : '/breeds/'}
            className="inline-flex items-center gap-1 text-sm font-bold text-accent-deep hover:underline"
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
                  className="group rounded-xl border border-line bg-surface p-3.5 transition-colors hover:border-accent/50"
                >
                  <p className="font-display text-sm font-extrabold text-ink group-hover:text-accent-deep">
                    {b.name}
                  </p>
                  <p className="mt-1 font-numeral text-xs text-ink-mute">
                    {b.sizeLabel} · {b.min !== null && b.max !== null ? (b.min === b.max ? `${b.min}kg` : `${b.min}〜${b.max}kg`) : '個体差'}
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
                  className="group rounded-xl border border-line bg-surface p-3.5 transition-colors hover:border-accent/50"
                >
                  <p className="font-display text-sm font-extrabold text-ink group-hover:text-accent-deep">
                    {b.name}
                  </p>
                  <p className="mt-1 font-numeral text-xs text-ink-mute">
                    {b.size} · {b.min === b.max ? `${b.min}kg` : `${b.min}〜${b.max}kg`}
                  </p>
                </AppLink>
              ))}
        </div>
      </div>

      {/* 人気市販フード別ページへの内部リンク */}
      <div className="border-t border-line pt-10">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-extrabold text-ink">
              {isCat ? '市販キャットフードから試す' : '市販ドッグフードから試す'}
            </h2>
            <p className="mt-1 text-sm text-ink-soft">
              メーカー公表の代謝エネルギー（kcal/100g）を計算機へ反映できます。
            </p>
          </div>
          <AppLink
            to={isCat ? '/cat/foods/' : '/foods/'}
            className="inline-flex items-center gap-1 text-sm font-bold text-mint-deep hover:underline"
          >
            全{isCat ? CAT_FOODS.length : FOODS.length}商品を見る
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
              className="group flex flex-col justify-between rounded-xl border border-line bg-surface p-3.5 transition-colors hover:border-mint/50"
            >
              <div>
                <span className="block text-xs font-medium text-ink-mute">
                  {f.brand}
                </span>
                <p className="mt-0.5 line-clamp-2 text-sm font-bold leading-snug text-ink group-hover:text-mint-deep">
                  {f.product}
                </p>
              </div>
              <p className="mt-2.5 font-numeral text-xs font-bold text-accent-deep">
                {f.kcal_per_100g} kcal/100g
              </p>
            </AppLink>
          ))}
        </div>
      </div>

      {/* おすすめ解説コラム */}
      <div className="border-t border-line pt-10">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h2 className="font-display text-xl font-extrabold text-ink">
            関連する読みもの
          </h2>
          <AppLink
            to="/columns/"
            className="inline-flex items-center gap-1 text-sm font-bold text-accent-deep hover:underline"
          >
            全{COLUMNS.length}記事を見る
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </AppLink>
        </div>

        <ul className="mt-5 grid grid-cols-1 gap-x-8 gap-y-4 divide-y divide-line-subtle md:grid-cols-2 md:divide-y-0">
          {COLUMNS.filter((c) =>
            isCat ? c.targetSpecies !== 'dog' : c.targetSpecies !== 'cat'
          )
            .slice(0, 4)
            .map((col) => (
              <li key={col.slug} className="pt-4 first:pt-0 md:border-b md:border-line-subtle md:pb-4 md:pt-0">
                <AppLink
                  to={`/columns/${col.slug}/`}
                  className="group block"
                >
                  <p className="font-display text-[15px] font-bold leading-snug text-ink group-hover:text-accent-deep">
                    {col.title}
                  </p>
                  <p className="mt-1 line-clamp-2 text-xs leading-[1.7] text-ink-soft">
                    {col.summary}
                  </p>
                </AppLink>
              </li>
            ))}
        </ul>
      </div>

      {/* FAQ */}
      <div className="border-t border-line pt-10">
        <h2 className="font-display text-xl font-extrabold text-ink">
          よくある質問
        </h2>

        <dl className="mt-5 max-w-3xl divide-y divide-line-subtle">
          {faqs.map((item) => (
            <div key={item.q} className="py-4 first:pt-0 last:pb-0">
              <dt className="text-[15px] font-bold text-ink">{item.q}</dt>
              <dd className="mt-1.5 text-sm leading-[1.8] text-ink-soft">
                {item.a}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
};
