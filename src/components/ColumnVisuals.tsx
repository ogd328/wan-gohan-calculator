import React from 'react';
import { AppLink } from '../lib/router';

export type ColumnDiagramId =
  | 'rer-der-curve'
  | 'cat-safe-loss-pace'
  | 'treat-10pct-bar'
  | 'dry-vs-wet-volume'
  | 'bcs-rib-check'
  | 'cup-vs-scale-error'
  | 'food-switch-10days';

export const ColumnDiagram: React.FC<{ id: ColumnDiagramId }> = ({ id }) => {
  switch (id) {
    case 'rer-der-curve':
      return (
        <figure className="my-7 rounded-2xl border border-line bg-[#FFFDFB] p-4 sm:p-5">
          <p className="font-display text-sm font-bold text-ink">
            カロリー設定の比較（例：6.0kg → 目標5.2kg・避妊去勢済みの成犬）
          </p>
          <div className="mt-4 space-y-3.5 text-xs sm:text-sm">
            <div>
              <div className="mb-1 flex flex-wrap items-baseline justify-between gap-2">
                <span className="font-medium text-ink-soft">現在体重の維持（1.6 × RER）</span>
                <strong className="font-numeral tabular-nums font-bold text-ink">約 429 kcal</strong>
              </div>
              <div className="h-3.5 w-full overflow-hidden rounded-full bg-surface-soft">
                <div className="h-full rounded-full bg-[#C9A889]" style={{ width: '100%' }} />
              </div>
            </div>
            <div>
              <div className="mb-1 flex flex-wrap items-baseline justify-between gap-2">
                <span className="font-medium text-accent-deep">減量目安（目標5.2kgの 1.0 × RER）</span>
                <strong className="font-numeral tabular-nums font-bold text-accent-deep">約 241 kcal（約67g）</strong>
              </div>
              <div className="h-3.5 w-full overflow-hidden rounded-full bg-surface-soft">
                <div className="h-full rounded-full bg-accent" style={{ width: '56%' }} />
              </div>
            </div>
            <div>
              <div className="mb-1 flex flex-wrap items-baseline justify-between gap-2">
                <span className="font-medium text-mint-deep">安全下限（目標5.2kgの 0.8 × RER）</span>
                <strong className="font-numeral tabular-nums font-bold text-mint-deep">約 193 kcal</strong>
              </div>
              <div className="h-3.5 w-full overflow-hidden rounded-full bg-surface-soft">
                <div className="h-full rounded-full bg-mint" style={{ width: '45%' }} />
              </div>
            </div>
          </div>
          <figcaption className="mt-3 text-xs leading-[1.7] text-ink-mute">
            ※360kcal/100gフード換算。計算機では目標期間を指定しても安全下限（犬 0.8×RER）を下回らないよう制限します。
          </figcaption>
        </figure>
      );

    case 'cat-safe-loss-pace':
      return (
        <figure className="my-7 rounded-2xl border border-line bg-[#FFFDFB] p-4 sm:p-5">
          <p className="font-display text-sm font-bold text-ink">
            犬と猫の減量ペースの目安（1週間あたり）
          </p>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-accent/20 bg-accent-soft/60 p-4">
              <p className="text-xs font-bold text-accent-deep">犬の減量ペース（AAHA 2014）</p>
              <p className="mt-1 font-numeral tabular-nums text-2xl font-extrabold text-accent-deep">
                週 1.0〜2.0%
              </p>
              <p className="mt-1.5 text-xs text-ink-soft">
                5.0kgの犬なら 週 50〜100g 減
              </p>
              <p className="mt-1 text-xs text-ink-mute">
                下限目安：目標体重の 0.8 × RER
              </p>
            </div>
            <div className="rounded-xl border border-mint/25 bg-mint-soft/70 p-4">
              <p className="text-xs font-bold text-mint-deep">猫の推奨ペース（肝リピドーシス予防）</p>
              <p className="mt-1 font-numeral tabular-nums text-2xl font-extrabold text-mint-deep">
                週 0.5〜1.0%
              </p>
              <p className="mt-1.5 text-xs text-ink-soft">
                5.0kgの猫なら 週 25〜50g 減
              </p>
              <p className="mt-1 text-xs text-ink-mute">
                下限目安：目標体重の 0.7 × RER（絶食厳禁）
              </p>
            </div>
          </div>
          <figcaption className="mt-3 text-xs leading-[1.7] text-ink-mute">
            ※AAHA 2014原典では猫の減量速度を週0.5〜2%としています。当サイトでは肝リピドーシス予防の安全マージンを重視し、週0.5〜1%を推奨目安にしています。
          </figcaption>
        </figure>
      );

    case 'treat-10pct-bar':
      return (
        <figure className="my-7 rounded-2xl border border-line bg-[#FFFDFB] p-4 sm:p-5">
          <p className="font-display text-sm font-bold text-ink">
            1日の総カロリー配分の例（1日 300kcal の場合）
          </p>
          <div className="mt-4 space-y-4 text-xs sm:text-sm">
            <div>
              <p className="mb-1.5 font-medium text-ink-soft">
                通常の日（主食90%・おやつ10%以内）
              </p>
              <div className="flex h-8 w-full overflow-hidden rounded-lg font-numeral tabular-nums text-xs font-bold text-white">
                <div className="flex items-center justify-center bg-mint" style={{ width: '90%' }}>
                  主食 270kcal
                </div>
                <div className="flex items-center justify-center bg-accent" style={{ width: '10%' }}>
                  30
                </div>
              </div>
              <p className="mt-1 text-xs text-ink-mute">
                主食約75g（360kcal/100g換算）＋ おやつ上限 30kcal
              </p>
            </div>
            <div>
              <p className="mb-1.5 font-medium text-accent-deep">
                おやつを多めにあげた日（総量300kcalに揃える例）
              </p>
              <div className="flex h-8 w-full overflow-hidden rounded-lg font-numeral tabular-nums text-xs font-bold text-white">
                <div className="flex items-center justify-center bg-mint-deep" style={{ width: '81.7%' }}>
                  主食 245kcal
                </div>
                <div className="flex items-center justify-center bg-accent-bright" style={{ width: '18.3%' }}>
                  55kcal
                </div>
              </div>
              <p className="mt-1 text-xs text-ink-mute">
                主食約68g（360kcal/100g換算）＋ おやつ 55kcal
              </p>
            </div>
          </div>
          <figcaption className="mt-3 text-xs leading-[1.7] text-ink-mute">
            ※おやつが10%を大きく超える配分は一時的な調整にとどめ、普段は主食（総合栄養食）90%以上を保つと栄養バランスを崩しにくくなります。
          </figcaption>
        </figure>
      );

    case 'dry-vs-wet-volume':
      return (
        <figure className="my-7 rounded-2xl border border-line bg-[#FFFDFB] p-4 sm:p-5">
          <p className="font-display text-sm font-bold text-ink">
            同じ「100kcal」を摂るための重さの違い
          </p>
          <div className="mt-4 space-y-3.5 text-xs sm:text-sm">
            <div>
              <div className="mb-1 flex flex-wrap items-baseline justify-between gap-2">
                <span className="font-medium text-ink-soft">ドライ（約360kcal/100g・水分約9%）</span>
                <strong className="font-numeral tabular-nums font-bold text-ink">約 28 g</strong>
              </div>
              <div className="h-3.5 w-full overflow-hidden rounded-full bg-surface-soft">
                <div className="h-full rounded-full bg-[#B8741E]" style={{ width: '22%' }} />
              </div>
            </div>
            <div>
              <div className="mb-1 flex flex-wrap items-baseline justify-between gap-2">
                <span className="font-medium text-ink-soft">フレッシュ（約135kcal/100g・水分約70%）</span>
                <strong className="font-numeral tabular-nums font-bold text-accent-deep">約 74 g</strong>
              </div>
              <div className="h-3.5 w-full overflow-hidden rounded-full bg-surface-soft">
                <div className="h-full rounded-full bg-accent" style={{ width: '59%' }} />
              </div>
            </div>
            <div>
              <div className="mb-1 flex flex-wrap items-baseline justify-between gap-2">
                <span className="font-medium text-ink-soft">ウェット（約80kcal/100g・水分約80%）</span>
                <strong className="font-numeral tabular-nums font-bold text-mint-deep">約 125 g</strong>
              </div>
              <div className="h-3.5 w-full overflow-hidden rounded-full bg-surface-soft">
                <div className="h-full rounded-full bg-mint" style={{ width: '100%' }} />
              </div>
            </div>
          </div>
          <figcaption className="mt-3 text-xs leading-[1.7] text-ink-mute">
            ※同じグラム数で置き換えるとカロリーが大きくズレます。併用時は必ず「kcal」で差し引いてください。
          </figcaption>
        </figure>
      );

    case 'bcs-rib-check':
      return (
        <figure className="my-7 rounded-2xl border border-line bg-[#FFFDFB] p-4 sm:p-5">
          <p className="font-display text-sm font-bold text-ink">
            BCS（ボディコンディションスコア）9段階の触り方目安
          </p>
          <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-[#BDD2E6] bg-[#F2F7FC] p-3.5 text-xs">
              <p className="font-bold text-[#29537C]">BCS 1〜3（痩せ）</p>
              <p className="mt-1.5 leading-[1.65] text-ink-soft">
                肋骨・背骨が目立ち、くびれが非常に深い。
              </p>
              <p className="mt-2 font-bold text-[#29537C]">増量・受診を検討</p>
            </div>
            <div className="rounded-xl border-2 border-mint/60 bg-mint-soft/75 p-3.5 text-xs">
              <p className="font-bold text-mint-deep">BCS 4〜5（理想）</p>
              <p className="mt-1.5 leading-[1.65] text-ink">
                軽く触れて肋骨が分かり、上から緩やかなくびれ。
              </p>
              <p className="mt-2 font-bold text-mint-deep">今の体重を維持</p>
            </div>
            <div className="rounded-xl border border-[#F4C7AA] bg-accent-soft/70 p-3.5 text-xs">
              <p className="font-bold text-accent-deep">BCS 6〜7（過体重）</p>
              <p className="mt-1.5 leading-[1.65] text-ink-soft">
                押さないと肋骨に触れにくく、くびれが少ない。
              </p>
              <p className="mt-2 font-bold text-accent-deep">減量の相談・調整</p>
            </div>
            <div className="rounded-xl border border-[#EAB3B3] bg-[#FDF2F2] p-3.5 text-xs">
              <p className="font-bold text-[#9E2A2A]">BCS 8〜9（肥満）</p>
              <p className="mt-1.5 leading-[1.65] text-ink-soft">
                脂肪が厚く肋骨が触れず、お腹が垂れて樽型。
              </p>
              <p className="mt-2 font-bold text-[#9E2A2A]">動物病院と計画</p>
            </div>
          </div>
          <figcaption className="mt-3 text-xs leading-[1.7] text-ink-mute">
            ※長毛の犬・猫（ロングコートチワワ・ポメラニアン・ラグドール等）は見た目ではなく、指で胸の横をそっと触れて確認します。
          </figcaption>
        </figure>
      );

    case 'cup-vs-scale-error':
      return (
        <figure className="my-7 rounded-2xl border border-line bg-[#FFFDFB] p-4 sm:p-5">
          <p className="font-display text-sm font-bold text-ink">
            ビスケ実測：透明カップですくった重さのブレ（1回あたり）
          </p>
          <div className="mt-4 space-y-3 text-xs sm:text-sm">
            {[
              { label: '少なめに感じた回', grams: 18, pct: 75, tone: 'bg-[#D9A77E]' },
              { label: 'いつもの目安回', grams: 20, pct: 83, tone: 'bg-[#C99268]' },
              { label: '写真で撮った回', grams: 21.6, pct: 90, tone: 'bg-accent' },
              { label: '多めに入った回', grams: 24, pct: 100, tone: 'bg-[#B34818]' },
            ].map((row) => (
              <div key={row.label}>
                <div className="mb-1 flex items-baseline justify-between gap-2">
                  <span className="font-medium text-ink-soft">{row.label}</span>
                  <strong className="font-numeral tabular-nums font-bold text-ink">
                    {row.grams} g
                  </strong>
                </div>
                <div className="h-3 w-full overflow-hidden rounded-full bg-surface-soft">
                  <div className={`h-full rounded-full ${row.tone}`} style={{ width: `${row.pct}%` }} />
                </div>
              </div>
            ))}
          </div>
          <figcaption className="mt-3 text-xs leading-[1.7] text-ink-mute">
            ※同じつもりで透明カップにすくっても最小18g〜最大24g（6g差）。毎回スケールで確認して合計45g/日に揃えています。
          </figcaption>
        </figure>
      );

    case 'food-switch-10days':
      return (
        <figure className="my-7 rounded-2xl border border-line bg-[#FFFDFB] p-4 sm:p-5">
          <p className="font-display text-sm font-bold text-ink">
            フード切り替えの割合目安（通常7〜10日／お腹が繊細な子は10〜14日）
          </p>
          <div className="mt-4 space-y-2.5 text-xs">
            {[
              { label: '1〜3日目', oldPct: 80, newPct: 20 },
              { label: '4〜6日目', oldPct: 60, newPct: 40 },
              { label: '7〜9日目', oldPct: 40, newPct: 60 },
              { label: '10〜12日目', oldPct: 20, newPct: 80 },
              { label: '13日目〜', oldPct: 0, newPct: 100 },
            ].map((row) => (
              <div key={row.label} className="grid grid-cols-[84px_1fr] items-center gap-3">
                <span className="font-numeral tabular-nums font-bold text-ink">
                  {row.label}
                </span>
                <div className="flex h-7 w-full overflow-hidden rounded-lg font-numeral tabular-nums text-[11px] font-bold text-white">
                  {row.oldPct > 0 && (
                    <div
                      className="flex items-center justify-center bg-[#B69273]"
                      style={{ width: `${row.oldPct}%` }}
                    >
                      {row.oldPct >= 25 ? `旧 ${row.oldPct}%` : `${row.oldPct}%`}
                    </div>
                  )}
                  <div
                    className="flex items-center justify-center bg-mint"
                    style={{ width: `${row.newPct}%` }}
                  >
                    {row.newPct >= 25 ? `新 ${row.newPct}%` : `${row.newPct}%`}
                  </div>
                </div>
              </div>
            ))}
          </div>
          <figcaption className="mt-3 text-xs leading-[1.7] text-ink-mute">
            ※途中で軟便になったら1段階前の割合に2〜3日戻し、改善しなければ元のフードに戻して動物病院へ相談してください。
          </figcaption>
        </figure>
      );
  }
};

export const ColumnEditorialBox: React.FC<{ hasOwnerExperience?: boolean }> = ({
  hasOwnerExperience = false,
}) => (
  <footer
    aria-label="この記事について"
    className="mt-10 border-t border-line-subtle pt-5 text-xs leading-[1.8] text-ink-mute"
  >
    <p>
      {hasOwnerExperience
        ? '書いた人：ビスケの飼い主（しっぽごはん計算機 個人運営・獣医師ではありません）。自宅での計量メモと記事内の参考資料をもとにまとめています。'
        : '書いた人：ビスケの飼い主（しっぽごはん計算機 個人運営・獣医師ではありません）。記事内の公開資料・栄養ガイドラインをもとに整理しています。'}
    </p>
    <p className="mt-1">
      体調や持病・療法食については、かかりつけの動物病院にご相談ください。{' '}
      <AppLink to="/about/" className="font-bold text-accent-deep underline">
        運営者情報
      </AppLink>
      {' · '}
      <AppLink to="/guide/" className="font-bold text-mint-deep underline">
        計算の根拠ガイド
      </AppLink>
    </p>
  </footer>
);
