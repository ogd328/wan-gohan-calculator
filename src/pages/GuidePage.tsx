import React from 'react';
import { Calculator } from 'lucide-react';
import { AppLink } from '../lib/router';
import { AdSlot } from '../components/AdSlot';

const DER_ROWS = [
  { stage: '犬：成長期（〜4ヶ月頃）', factor: 'RER × 3.0', note: '急成長期のため分食（1日3〜4回）が基本' },
  { stage: '犬：成長期（4ヶ月〜1歳頃）', factor: 'RER × 2.0', note: '大型犬は成犬になる期間が長め' },
  { stage: '犬：成犬（避妊・去勢済み）', factor: 'RER × 1.6', note: '室内飼育で太りやすい場合の標準係数' },
  { stage: '犬：成犬（未避妊・未去勢）', factor: 'RER × 1.8', note: '標準的な未避妊・未去勢の成犬' },
  { stage: '犬：高齢犬（7歳〜シニア期）', factor: 'RER × 1.4', note: '活動量低下に合わせて調整（痩せ過ぎにも注意）' },
  { stage: '犬：減量時（ダイエット中）', factor: '目標体重の RER × 1.0（下限 0.8）', note: 'AAHA 2014 準拠：週1〜2%減が安全ペース' },
];

const CAT_DER_ROWS = [
  { stage: '猫：子猫期（〜4ヶ月頃）', factor: 'RER × 2.5', note: '成長が早く体重あたりの必要エネルギーが高い時期' },
  { stage: '猫：成長期（4ヶ月〜1歳頃）', factor: 'RER × 2.0', note: '生後6〜10ヶ月頃の避妊去勢後に見直しを推奨' },
  { stage: '猫：成猫（避妊・去勢済み）', factor: 'RER × 1.2', note: '完全室内飼いの成猫で標準的な維持係数' },
  { stage: '猫：成猫（未避妊・未去勢）', factor: 'RER × 1.4', note: '活発な成猫・未去勢/未避妊の成猫目安' },
  { stage: '猫：高齢猫（シニア期）', factor: 'RER × 1.1', note: '11歳以上の痩せ傾向がある子は減量対象外で維持を優先' },
  { stage: '猫：減量時（ダイエット中）', factor: '目標体重の RER × 0.8（下限 0.7）', note: '肝リピドーシス予防のため週0.5〜1%の緩やかな減量' },
];

const TRANSITION_ROWS = [
  { days: '1〜2日目', oldPct: '75%', newPct: '25%', point: '便の硬さや食欲の変化を観察' },
  { days: '3〜4日目', oldPct: '50%', newPct: '50%', point: '半分ずつ混ぜて問題なければ継続' },
  { days: '5〜6日目', oldPct: '25%', newPct: '75%', point: '食いつき・お腹の調子を確認' },
  { days: '7日目〜', oldPct: '0%', newPct: '100%', point: '新しいフードの代謝エネルギーで再計算' },
];

export const GuidePage: React.FC = () => {
  return (
    <main className="mx-auto max-w-[960px] px-4 pt-8 pb-6 sm:px-6">
      <nav aria-label="パンくずリスト" className="text-xs font-medium text-ink-mute">
        <ol className="flex flex-wrap items-center gap-1.5">
          <li>
            <AppLink to="/" className="hover:text-accent hover:underline">
              ホーム
            </AppLink>
          </li>
          <li aria-hidden="true">/</li>
          <li className="font-bold text-ink-soft">カロリー計算・ごはん量ガイド</li>
        </ol>
      </nav>

      <article className="mt-4 space-y-8">
        <header className="rounded-3xl border border-line bg-surface p-6 sm:p-8 shadow-[0_8px_24px_rgba(68,42,24,0.05)]">
          <p className="text-xs font-bold text-accent-deep">栄養管理の基本（犬・猫対応）</p>
          <h1 className="mt-1.5 font-display text-2xl font-extrabold text-ink sm:text-3xl">
            愛犬・愛猫の1日カロリー計算と正しいごはん量の決め方ガイド
          </h1>
          <p className="mt-3 text-sm leading-[1.85] text-ink-soft">
            ドッグフードやキャットフードの袋に書かれている給与量表はあくまで大まかな目安です。避妊・去勢の有無や毎日の運動量、おやつの個数・カロリー、ウェットフードの併用、減量目標に合わせて計算することで、その子にちょうどいい毎日のごはん量（g）が分かります。
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <AppLink
              to="/"
              className="inline-flex items-center gap-2 rounded-2xl bg-accent px-5 py-2.5 text-xs font-bold text-white shadow-sm shadow-accent/25 hover:bg-accent-hover transition-colors"
            >
              <Calculator className="h-4 w-4" aria-hidden="true" />
              犬のごはん計算機へ
            </AppLink>
            <AppLink
              to="/cat/"
              className="inline-flex items-center gap-2 rounded-2xl border-2 border-line bg-surface px-4 py-2.5 text-xs font-bold text-ink hover:bg-surface-soft transition-colors"
            >
              猫のごはん計算機へ
            </AppLink>
          </div>
          <figure className="mt-6 overflow-hidden rounded-2xl border border-line bg-surface-soft">
            <img
              src="/images/bisuke/bisuke-meal.jpg"
              alt="高台付きフードボウルとお水皿の前に立つ看板犬ビスケ（ロングコートチワワ）"
              width={1024}
              height={768}
              loading="lazy"
              className="max-h-[360px] w-full object-cover"
            />
            <figcaption className="px-4 py-2.5 text-[11px] font-medium text-ink-mute">
              看板犬ビスケ（ロングコートチワワ）のいつものごはん・お水スペース。高台ボウルごとスケールで計量しています。
            </figcaption>
          </figure>
        </header>

        {/* 1. RERとDER */}
        <section className="rounded-3xl border border-line bg-surface p-6 sm:p-8 shadow-[0_8px_24px_rgba(68,42,24,0.04)]">
          <h2 className="font-display text-lg font-extrabold text-ink">
            1. 1日に必要なカロリー（RER × 維持係数）の仕組み
          </h2>
          <p className="mt-3 text-sm leading-[1.85] text-ink-soft">
            犬の必要カロリーは、まず生きているだけで消費する基礎エネルギーである
            <strong className="font-bold text-ink">安静時エネルギー要求量（RER）</strong>
            を求め、そこにライフステージごとの係数（DER係数）を掛けて計算します。
          </p>

          <div className="mt-4 rounded-2xl bg-accent-soft px-4 py-3.5 text-sm font-bold text-accent-deep">
            RER（安静時エネルギー要求量）＝ 70 × 体重(kg)^0.75
          </div>

          <p className="mt-3 text-xs leading-relaxed text-ink-mute">
            体重をそのまま掛けるのではなく「0.75乗」を使うことで、体重のわりに体表面積が大きい超小型犬は1kgあたり高めに、大型犬は低めに補正されます。
          </p>

          <div className="mt-4 overflow-x-auto rounded-2xl border border-line">
            <table className="w-full min-w-[500px] border-collapse text-left text-xs">
              <thead className="bg-surface-soft text-[11px] font-bold text-ink-soft">
                <tr>
                  <th className="px-4 py-3">ライフステージ・状態</th>
                  <th className="px-4 py-3">係数目安</th>
                  <th className="px-4 py-3">ポイント</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line-subtle">
                {DER_ROWS.map((r) => (
                  <tr key={r.stage}>
                    <td className="px-4 py-3 font-bold text-ink">{r.stage}</td>
                    <td className="px-4 py-3 font-numeral font-extrabold text-accent-deep">
                      {r.factor}
                    </td>
                    <td className="px-4 py-3 text-ink-soft">{r.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <h3 className="mt-6 font-display text-sm font-extrabold text-ink">
            猫のライフステージ別・状態別の係数目安（DER）
          </h3>
          <p className="mt-1.5 text-xs leading-relaxed text-ink-mute">
            猫は犬よりも基礎的な維持係数が低めに設定されており、減量時は肝リピドーシス（脂肪肝）を防ぐため犬より緩やかな基準を採用しています。
          </p>
          <div className="mt-3 overflow-x-auto rounded-2xl border border-line">
            <table className="w-full min-w-[500px] border-collapse text-left text-xs">
              <thead className="bg-surface-soft text-[11px] font-bold text-ink-soft">
                <tr>
                  <th className="px-4 py-3">ライフステージ・状態</th>
                  <th className="px-4 py-3">係数目安</th>
                  <th className="px-4 py-3">ポイント</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line-subtle">
                {CAT_DER_ROWS.map((r) => (
                  <tr key={r.stage}>
                    <td className="px-4 py-3 font-bold text-ink">{r.stage}</td>
                    <td className="px-4 py-3 font-numeral font-extrabold text-mint">
                      {r.factor}
                    </td>
                    <td className="px-4 py-3 text-ink-soft">{r.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <AdSlot slotKey="articleInfeed" format="auto" />

        {/* 2. グラム換算と食事回数 */}
        <section className="rounded-3xl border border-line bg-surface p-6 sm:p-8 shadow-[0_8px_24px_rgba(68,42,24,0.04)]">
          <h2 className="font-display text-lg font-extrabold text-ink">
            2. カロリーからフードのグラム数（g）と1回量を出す方法
          </h2>
          <p className="mt-3 text-sm leading-[1.85] text-ink-soft">
            1日の適正カロリーが決まったら、使っているドッグフードのパッケージ裏面にある「代謝エネルギー（100gあたり〇〇kcal）」で割ります。
          </p>
          <div className="mt-4 rounded-2xl bg-mint-soft px-4 py-3.5 text-sm font-bold text-mint">
            1日のドライフード量(g) ＝（1日の適正カロリー − おやつ分kcal − ウェット併用分kcal）÷ ドライフード100gあたりkcal × 100
          </div>
          <div className="mt-4 space-y-3 text-sm leading-[1.85] text-ink-soft">
            <p>
              計量カップ（容積）はフードの粒サイズや密度によって15〜40%の誤差が出やすいため、デジタルキッチンスケールで
              <strong className="font-bold text-ink">グラム単位で測る</strong>
              のが体重管理を成功させる一番の近道です。成犬・成猫は1日2〜3回（子犬・子猫や胃腸が繊細な子は1日3〜4回）に分けて与えましょう。
            </p>
            <p>
              ドライとウェットフードを併用する場合は、ウェットのグラム数ではなく「ウェット1食分のkcal」を差し引いて残りをドライで補います。
            </p>
          </div>
          <figure className="mt-5 overflow-hidden rounded-2xl border border-line bg-[#FAF6F1]">
            <img
              src="/images/bisuke/bisuke-scale.jpg"
              alt="高台付きフードボウルをデジタルキッチンスケールに乗せて21.6gを計量している実例"
              width={768}
              height={717}
              loading="lazy"
              className="max-h-[420px] w-full object-contain"
            />
            <figcaption className="space-y-1 border-t border-line-subtle bg-surface-soft px-4 py-3 text-[11px] font-medium leading-[1.75] text-ink-mute">
              <p>
                実際の計量の様子：ビスケ（ロングコートチワワ・4歳・去勢済・体重2.7〜3.0kg・1日3回合計45g）。
              </p>
              <p>
                感覚で透明カップですくってボウルへ注ぐと18g・20g・21.6g（撮影時）・24gと毎回ブレるため、デジタルスケール上で確かめて微調整しています。
              </p>
            </figcaption>
          </figure>
        </section>

        {/* 3. おやつ10%ルール */}
        <section className="rounded-3xl border border-line bg-surface p-6 sm:p-8 shadow-[0_8px_24px_rgba(68,42,24,0.04)]">
          <h2 className="font-display text-lg font-extrabold text-ink">
            3. おやつ10%ルールと「おやつを多くあげる日」の主食調整
          </h2>
          <p className="mt-3 text-sm leading-[1.85] text-ink-soft">
            WSAVA（世界小動物獣医師会）の栄養ガイドラインでは、1日の総摂取カロリーのうち
            <strong className="font-bold text-ink">おやつやトッピングは10%以内</strong>
            に収めることが推奨されています。残りの90%以上を「総合栄養食」である主食から摂ることで、ビタミンやミネラルなどの栄養バランスが崩れるのを防ぎます。
          </p>
          <ul className="mt-3 list-disc space-y-1.5 pl-5 text-xs leading-relaxed text-ink-soft sm:text-sm">
            <li>例：1日300kcalの犬なら、おやつ上限は30kcalまで（猫で220kcalなら約22kcalまで）。</li>
            <li>30kcal分のおやつを与えたら、主食フードは270kcal分（約75g前後）へ引き算して総量を揃えます。</li>
            <li>しつけのご褒美で回数を多くあげたい日は、1日の計量フードから数粒を取り分けるか、計算機の「1日の個数指定」で主食g数を自動調整して管理しましょう。</li>
          </ul>
        </section>

        {/* 4. 安全な減量ペース */}
        <section className="rounded-3xl border border-line bg-surface p-6 sm:p-8 shadow-[0_8px_24px_rgba(68,42,24,0.04)]">
          <h2 className="font-display text-lg font-extrabold text-ink">
            4. 無理のないダイエット（犬 週1〜2%・猫 週0.5〜1%）と肝リピドーシス予防
          </h2>
          <p className="mt-3 text-sm leading-[1.85] text-ink-soft">
            AAHA 2014 ガイドライン（原典）では、安全な減量ペースの目安を
            <strong className="font-bold text-ink">犬は現在体重の週1〜2%・猫は週0.5〜2%</strong>
            としています。当サイトでは、猫の急激な減量や2日以上の絶食による「肝リピドーシス（脂肪肝）」への安全マージンを重視し、猫は
            <strong className="font-bold text-ink">週0.5〜1%</strong>
            を推奨目安として採用しています。
          </p>
          <p className="mt-3 text-sm leading-[1.85] text-ink-soft">
            減量中に食事量が少なく見えておねだりしてしまう場合は、グラム数を無理に減らすのではなく、
            <AppLink to="/foods/?diet=1" className="font-bold text-mint underline">
              犬のダイエット用フード
            </AppLink>
            や
            <AppLink to="/cat/foods/" className="font-bold text-mint underline">
              キャットフード比較一覧
            </AppLink>
            を参考に、低カロリー・高繊維のフードへ切り替えると満足感を保ちやすくなります。
          </p>
        </section>

        {/* 5. フードの切り替え方 */}
        <section className="rounded-3xl border border-line bg-surface p-6 sm:p-8 shadow-[0_8px_24px_rgba(68,42,24,0.04)]">
          <h2 className="font-display text-lg font-extrabold text-ink">
            5. ドッグフードを切り替えるときの7〜10日スケジュール
          </h2>
          <p className="mt-3 text-sm leading-[1.85] text-ink-soft">
            新しいフードをいきなり100%に切り替えると、軟便や嘔吐につながることがあります。7〜10日ほどかけて少しずつ割合を増やすのが安心です。
          </p>

          <div className="mt-4 overflow-x-auto rounded-2xl border border-line">
            <table className="w-full min-w-[480px] border-collapse text-left text-xs">
              <thead className="bg-surface-soft text-[11px] font-bold text-ink-soft">
                <tr>
                  <th className="px-4 py-3">期間</th>
                  <th className="px-4 py-3">今のフード</th>
                  <th className="px-4 py-3">新しいフード</th>
                  <th className="px-4 py-3">確認ポイント</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line-subtle">
                {TRANSITION_ROWS.map((row) => (
                  <tr key={row.days}>
                    <td className="px-4 py-3 font-bold text-ink">{row.days}</td>
                    <td className="px-4 py-3 font-numeral font-bold text-ink-soft">{row.oldPct}</td>
                    <td className="px-4 py-3 font-numeral font-extrabold text-accent-deep">
                      {row.newPct}
                    </td>
                    <td className="px-4 py-3 text-ink-soft">{row.point}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="rounded-3xl border border-accent/25 bg-accent-soft/60 p-6 sm:p-8 text-center">
          <h2 className="font-display text-lg font-extrabold text-ink">
            愛犬・愛猫の条件で1日のごはん量を計算してみる
          </h2>
          <p className="mt-2 text-xs text-ink-soft sm:text-sm">
            犬種・猫種・体重・フードのkcal・おやつ個数を入力すると、1日と1回あたりの計量目安がすぐに出ます。詳しい解説コラムもあわせてご覧ください。
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-3">
            <AppLink
              to="/"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl bg-accent px-5 py-2.5 text-xs font-bold text-white shadow-sm shadow-accent/25 hover:bg-accent-hover transition-colors"
            >
              犬の計算機トップへ
            </AppLink>
            <AppLink
              to="/cat/"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl border-2 border-line bg-surface px-4 py-2.5 text-xs font-bold text-ink hover:bg-surface-soft transition-colors"
            >
              猫の計算機を見る
            </AppLink>
            <AppLink
              to="/columns/"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl border-2 border-line bg-surface px-4 py-2.5 text-xs font-bold text-ink hover:bg-surface-soft transition-colors"
            >
              解説コラム一覧を見る
            </AppLink>
          </div>
        </section>
      </article>
    </main>
  );
};
