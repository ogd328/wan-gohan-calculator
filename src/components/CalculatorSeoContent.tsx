import React from 'react';
import { ArrowRight, BookOpen, Dog, HelpCircle, ShoppingBag } from 'lucide-react';
import { breedById } from '../data/breeds';
import { foodById, FOODS } from '../data/foods';
import { AppLink } from '../lib/router';
import { AdSlot } from './AdSlot';

const POPULAR_BREED_IDS = [
  'toypoodle',
  'chihuahua',
  'dachshund',
  'shiba',
  'pomeranian',
  'frenchbulldog',
  'corgi',
  'golden',
];

const POPULAR_FOOD_IDS = [
  'food-1',
  'food-4',
  'food-5',
  'food-20',
  'food-21',
  'food-22',
  'food-24',
  'food-30',
];

const FAQS = [
  {
    q: '愛犬の1日の適正カロリーはどうやって計算していますか？',
    a: '安静時エネルギー要求量 RER ＝ 70 × 体重(kg)^0.75 を基本に、年齢（子犬・成犬・高齢犬）、避妊・去勢の有無、活動量の係数（WSAVA / Ohio State University VMC の基準値）を掛け合わせて算出しています。',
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
    q: 'フードのパッケージ記載量と計算結果が違うのはなぜですか？',
    a: 'パッケージの給与量表は「一般的な未避妊・避妊済みの平均活動量」を基準に広い幅で書かれているためです。本計算機では愛犬の避妊・去勢や活動量、おやつ分・減量目標まで反映して個別に算出します。',
  },
  {
    q: '入力した愛犬プロフィールや体重記録はどこに保存されますか？',
    a: 'すべてお使いのブラウザ内（localStorage）にのみ保存され、外部サーバーへ送信されることはありません。オフラインでもPWAとして同じ端末から続けて確認できます。',
  },
];

export const CalculatorSeoContent: React.FC = () => {
  const popularBreeds = POPULAR_BREED_IDS.map((id) => breedById(id)).filter(
    (b): b is NonNullable<typeof b> => Boolean(b)
  );
  const popularFoods = POPULAR_FOOD_IDS.map((id) => foodById(id)).filter(
    (f): f is NonNullable<typeof f> => Boolean(f)
  );

  return (
    <section
      aria-label="犬種別・フード別ガイドとよくある質問"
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
          <AppLink
            to="/guide/"
            className="inline-flex items-center gap-1 text-xs font-bold text-accent-deep hover:underline"
          >
            計算ガイドをくわしく読む
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </AppLink>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="rounded-2xl bg-surface-soft p-4">
            <p className="text-xs font-extrabold text-accent-deep">
              1. 科学的ベース式（RER × 係数）
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-ink-soft">
              動物病院や栄養ガイドライン（WSAVA・OSU）で標準的に使われる
              <strong className="font-bold text-ink"> 70 × 体重(kg)^0.75 </strong>
              に、避妊・去勢・年齢・活動量係数を乗算します。
            </p>
          </div>

          <div className="rounded-2xl bg-surface-soft p-4">
            <p className="text-xs font-extrabold text-mint">
              2. 主食90%＋おやつ10%の自動配分
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-ink-soft">
              おやつの個数・カロリーを入力すると、おやつ上限（10%）を差し引いた
              <strong className="font-bold text-ink">1日・1回あたりのフード量（g）</strong>
              をすぐ計量できます。
            </p>
          </div>

          <div className="rounded-2xl bg-surface-soft p-4">
            <p className="text-xs font-extrabold text-sky-brand">
              3. 安全ペースの体重プラン
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-ink-soft">
              減量・増量時は AAHA 2014 に沿った
              <strong className="font-bold text-ink">週1〜2%の安全ペース</strong>
              と到達予定月を自動算出。減量目標期間の逆算にも対応します。
            </p>
          </div>
        </div>
      </div>

      {/* 人気犬種別ページへの内部リンク */}
      <div className="rounded-3xl border border-line bg-surface p-6 sm:p-8 shadow-[0_8px_24px_rgba(68,42,24,0.04)]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Dog className="h-5 w-5 text-accent" aria-hidden="true" />
            <div>
              <h2 className="font-display text-lg font-extrabold text-ink">
                犬種別のごはん量・適正カロリー早見表
              </h2>
              <p className="text-xs text-ink-mute">
                犬種ごとの標準体重・ライフステージ別の1日給与量目安と体重管理のコツ
              </p>
            </div>
          </div>
          <AppLink
            to="/breeds/"
            className="inline-flex items-center gap-1 rounded-xl bg-accent-soft px-3.5 py-2 text-xs font-bold text-accent-deep hover:bg-accent hover:text-white transition-colors"
          >
            全24犬種を見る
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </AppLink>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {popularBreeds.map((b) => (
            <AppLink
              key={b.id}
              to={`/breeds/${b.id}/`}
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
                市販ドッグフード別の体重別給与量ガイド
              </h2>
              <p className="text-xs text-ink-mute">
                メーカー公表の代謝エネルギーをもとに体重別グラム数・1kg袋の日数を掲載
              </p>
            </div>
          </div>
          <AppLink
            to="/foods/"
            className="inline-flex items-center gap-1 rounded-xl bg-mint-soft px-3.5 py-2 text-xs font-bold text-mint hover:bg-mint hover:text-white transition-colors"
          >
            全{FOODS.length}商品を比較
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </AppLink>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {popularFoods.map((f) => (
            <AppLink
              key={f.id}
              to={`/foods/${f.slug}/`}
              className="group flex flex-col justify-between rounded-2xl border border-line bg-[#FFFDFB] p-3.5 transition-colors hover:border-mint/50 hover:bg-mint-soft/35"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10.5px] font-bold text-ink-mute">
                    {f.brand}
                  </span>
                  {f.diet && (
                    <span className="rounded bg-mint-soft px-1.5 py-0.5 text-[10px] font-bold text-mint">
                      ダイエット
                    </span>
                  )}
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

      {/* FAQ */}
      <div className="rounded-3xl border border-line bg-surface p-6 sm:p-8 shadow-[0_8px_24px_rgba(68,42,24,0.04)]">
        <div className="flex items-center gap-2.5">
          <HelpCircle className="h-5 w-5 text-accent" aria-hidden="true" />
          <h2 className="font-display text-lg font-extrabold text-ink">
            よくある質問（FAQ）
          </h2>
        </div>

        <dl className="mt-5 divide-y divide-line-subtle">
          {FAQS.map((item) => (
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
