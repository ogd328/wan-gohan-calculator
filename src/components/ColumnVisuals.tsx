import React from 'react';
import { ArrowRight, BookOpen, ShieldCheck } from 'lucide-react';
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
        <figure className="mt-5 rounded-2xl border border-line bg-[#FFFDFB] p-4 sm:p-5">
          <svg
            viewBox="0 0 640 210"
            role="img"
            aria-labelledby="diag-rer-title"
            className="h-auto w-full"
          >
            <title id="diag-rer-title">
              成犬（避妊・去勢済）6.0kgから目標5.2kgへ減量するときの1日カロリー比較図
            </title>
            <text x="16" y="28" fontSize="14" fontWeight="800" fill="#2F231B">
              カロリー設定の目安比較（例：6.0kg → 目標5.2kg・避妊去勢済み成犬）
            </text>

            {/* 維持カロリー */}
            <text x="16" y="70" fontSize="12" fontWeight="700" fill="#5D4D42">
              現在体重の維持（1.6 × RER）
            </text>
            <rect x="16" y="78" width="480" height="26" rx="13" fill="#EFE4D7" />
            <rect x="16" y="78" width="480" height="26" rx="13" fill="#C9A889" />
            <text x="510" y="96" fontSize="13" fontWeight="800" fill="#5D4D42">
              約 429 kcal
            </text>

            {/* 減量目安 */}
            <text x="16" y="130" fontSize="12" fontWeight="700" fill="#B34818">
              標準ダイエット目安（目標5.2kgの 1.0 × RER）
            </text>
            <rect x="16" y="138" width="480" height="26" rx="13" fill="#EFE4D7" />
            <rect x="16" y="138" width="270" height="26" rx="13" fill="#EB6824" />
            <text x="298" y="156" fontSize="13" fontWeight="800" fill="#B34818">
              約 241 kcal（フード約67g）
            </text>

            {/* 安全下限 */}
            <text x="16" y="190" fontSize="12" fontWeight="700" fill="#246043">
              安全下限ガード（目標5.2kgの 0.8 × RER・これ以下はNG）
            </text>
            <rect x="16" y="196" width="480" height="10" rx="5" fill="#EFE4D7" />
            <rect x="16" y="196" width="216" height="10" rx="5" fill="#2F7A56" />
            <text x="242" y="205" fontSize="11" fontWeight="800" fill="#246043">
              約 193 kcal
            </text>
          </svg>
          <figcaption className="mt-2.5 text-[11px] leading-relaxed text-ink-mute">
            ※360kcal/100gフード換算。計算機では目標期間を指定しても安全下限（犬 0.8×RER）を下回らないよう自動で制限します。
          </figcaption>
        </figure>
      );

    case 'cat-safe-loss-pace':
      return (
        <figure className="mt-5 rounded-2xl border border-line bg-[#FFFDFB] p-4 sm:p-5">
          <svg
            viewBox="0 0 640 190"
            role="img"
            aria-labelledby="diag-cat-title"
            className="h-auto w-full"
          >
            <title id="diag-cat-title">犬と猫の安全な減量ペース比較図</title>
            <text x="16" y="28" fontSize="14" fontWeight="800" fill="#2F231B">
              犬と猫の「安全な減量ペース（1週間あたり）」の違い（AAHA 2014基準）
            </text>

            {/* 犬 */}
            <rect x="16" y="48" width="290" height="122" rx="18" fill="#FFF3EB" stroke="#F4C7AA" />
            <text x="36" y="76" fontSize="14" fontWeight="800" fill="#B34818">
              犬の減量ペース
            </text>
            <text x="36" y="108" fontSize="28" fontWeight="800" fill="#EB6824">
              週 1.0〜2.0%
            </text>
            <text x="36" y="134" fontSize="12" fontWeight="500" fill="#5D4D42">
              5.0kgの犬なら 週 50〜100g 減
            </text>
            <text x="36" y="154" fontSize="11" fontWeight="700" fill="#8C5B3C">
              下限目安：目標体重の 0.8 × RER
            </text>

            {/* 猫 */}
            <rect x="334" y="48" width="290" height="122" rx="18" fill="#ECF7F1" stroke="#B6DFC9" />
            <text x="354" y="76" fontSize="14" fontWeight="800" fill="#246043">
              猫の減量ペース（肝リピドーシス予防）
            </text>
            <text x="354" y="108" fontSize="28" fontWeight="800" fill="#2F7A56">
              週 0.5〜1.0%
            </text>
            <text x="354" y="134" fontSize="12" fontWeight="500" fill="#5D4D42">
              5.0kgの猫なら 週 25〜50g 減
            </text>
            <text x="354" y="154" fontSize="11" fontWeight="700" fill="#246043">
              下限目安：目標体重の 0.7 × RER（絶食厳禁）
            </text>
          </svg>
          <figcaption className="mt-2.5 text-[11px] leading-relaxed text-ink-mute">
            ※AAHA 2014原典では猫の減量速度を週0.5〜2%としていますが、当サイトでは肝リピドーシス予防の安全マージンを重視し、週0.5〜1%を推奨目安にしています。丸24〜48時間食べない状態が続く場合は必ず動物病院へ相談してください。
          </figcaption>
        </figure>
      );

    case 'treat-10pct-bar':
      return (
        <figure className="mt-5 rounded-2xl border border-line bg-[#FFFDFB] p-4 sm:p-5">
          <svg
            viewBox="0 0 640 190"
            role="img"
            aria-labelledby="diag-treat-title"
            className="h-auto w-full"
          >
            <title id="diag-treat-title">1日300kcalにおける主食90%とおやつ10%の配分図</title>
            <text x="16" y="28" fontSize="14" fontWeight="800" fill="#2F231B">
              1日の総カロリー配分イメージ（例：1日 300kcal の場合）
            </text>

            {/* 標準日 */}
            <text x="16" y="64" fontSize="12" fontWeight="700" fill="#5D4D42">
              通常の日（WSAVA推奨：主食90% ＋ おやつ10%以内）
            </text>
            <rect x="16" y="74" width="540" height="32" rx="10" fill="#2F7A56" />
            <rect x="556" y="74" width="68" height="32" rx="10" fill="#EB6824" />
            <text x="230" y="95" fontSize="13" fontWeight="800" fill="#FFFFFF">
              主食 270 kcal（約75g）
            </text>
            <text x="566" y="95" fontSize="12" fontWeight="800" fill="#FFFFFF">
              30kcal
            </text>

            {/* おやつ多めの日 */}
            <text x="16" y="136" fontSize="12" fontWeight="700" fill="#B34818">
              おやつを多めにあげたい日（合計300kcalを超えないよう主食から引く）
            </text>
            <rect x="16" y="146" width="490" height="32" rx="10" fill="#4A9470" />
            <rect x="506" y="146" width="118" height="32" rx="10" fill="#F28444" />
            <text x="200" y="167" fontSize="13" fontWeight="800" fill="#FFFFFF">
              主食 245 kcal（約68g）
            </text>
            <text x="530" y="167" fontSize="12" fontWeight="800" fill="#FFFFFF">
              55kcal
            </text>
          </svg>
          <figcaption className="mt-2.5 text-[11px] leading-relaxed text-ink-mute">
            ※おやつを10%大きく超える配分はイベント時などの一時調整にとどめ、普段は主食（総合栄養食）90%以上を保つと栄養バランスが崩れません。
          </figcaption>
        </figure>
      );

    case 'dry-vs-wet-volume':
      return (
        <figure className="mt-5 rounded-2xl border border-line bg-[#FFFDFB] p-4 sm:p-5">
          <svg
            viewBox="0 0 640 190"
            role="img"
            aria-labelledby="diag-wet-title"
            className="h-auto w-full"
          >
            <title id="diag-wet-title">同じ100kcalを得るために必要なドライ・フレッシュ・ウェットフードの重さ比較</title>
            <text x="16" y="28" fontSize="14" fontWeight="800" fill="#2F231B">
              同じ「100 kcal」を摂るための重さ（ボリューム）の違い
            </text>

            <text x="16" y="68" fontSize="12" fontWeight="700" fill="#5D4D42">
              ドライ（約360kcal/100g・水分約9%）
            </text>
            <rect x="260" y="51" width="76" height="26" rx="13" fill="#B8741E" />
            <text x="348" y="69" fontSize="13" fontWeight="800" fill="#8F5712">
              約 28 g
            </text>

            <text x="16" y="114" fontSize="12" fontWeight="700" fill="#5D4D42">
              フレッシュ（約135kcal/100g・水分約70%）
            </text>
            <rect x="260" y="97" width="198" height="26" rx="13" fill="#EB6824" />
            <text x="470" y="115" fontSize="13" fontWeight="800" fill="#B34818">
              約 74 g
            </text>

            <text x="16" y="160" fontSize="12" fontWeight="700" fill="#5D4D42">
              ウェット（約80kcal/100g・水分約80%）
            </text>
            <rect x="260" y="143" width="320" height="26" rx="13" fill="#2F7A56" />
            <text x="588" y="161" fontSize="12" fontWeight="800" fill="#246043">
              約125g
            </text>
          </svg>
          <figcaption className="mt-2.5 text-[11px] leading-relaxed text-ink-mute">
            ※同じグラム数で置き換えると大きくカロリーがズレます。併用時は必ず「kcal」で差し引きしてください。
          </figcaption>
        </figure>
      );

    case 'bcs-rib-check':
      return (
        <figure className="mt-5 rounded-2xl border border-line bg-[#FFFDFB] p-4 sm:p-5">
          <svg
            viewBox="0 0 640 190"
            role="img"
            aria-labelledby="diag-bcs-title"
            className="h-auto w-full"
          >
            <title id="diag-bcs-title">BCS 9段階評価スケールと理想体型の目安</title>
            <text x="16" y="28" fontSize="14" fontWeight="800" fill="#2F231B">
              BCS（ボディコンディションスコア）9段階スケールと触診目安
            </text>

            <rect x="16" y="52" width="142" height="106" rx="14" fill="#EAF1F8" stroke="#BDD2E6" />
            <text x="32" y="78" fontSize="13" fontWeight="800" fill="#29537C">
              BCS 1〜3（痩せ）
            </text>
            <text x="32" y="102" fontSize="11" fill="#5D4D42">
              肋骨・背骨が目立つ
            </text>
            <text x="32" y="120" fontSize="11" fill="#5D4D42">
              くびれが非常に深い
            </text>
            <text x="32" y="144" fontSize="10.5" fontWeight="700" fill="#29537C">
              増量・受診検討
            </text>

            <rect x="171" y="52" width="150" height="106" rx="14" fill="#ECF7F1" stroke="#6BB991" strokeWidth="2.5" />
            <text x="187" y="78" fontSize="13" fontWeight="800" fill="#246043">
              BCS 4〜5（理想★）
            </text>
            <text x="187" y="102" fontSize="11" fill="#2F231B">
              軽く触れて肋骨が分かる
            </text>
            <text x="187" y="120" fontSize="11" fill="#2F231B">
              上から緩やかなくびれ
            </text>
            <text x="187" y="144" fontSize="10.5" fontWeight="800" fill="#246043">
              現在の体重を維持
            </text>

            <rect x="334" y="52" width="142" height="106" rx="14" fill="#FFF3EB" stroke="#F4C7AA" />
            <text x="348" y="78" fontSize="13" fontWeight="800" fill="#B34818">
              BCS 6〜7（過体重）
            </text>
            <text x="348" y="102" fontSize="11" fill="#5D4D42">
              押さないと肋骨触れず
            </text>
            <text x="348" y="120" fontSize="11" fill="#5D4D42">
              くびれがほぼ見えない
            </text>
            <text x="348" y="144" fontSize="10.5" fontWeight="700" fill="#B34818">
              −10〜15%減量目安
            </text>

            <rect x="489" y="52" width="135" height="106" rx="14" fill="#FCEAEA" stroke="#EAB3B3" />
            <text x="503" y="78" fontSize="13" fontWeight="800" fill="#9E2A2A">
              BCS 8〜9（肥満）
            </text>
            <text x="503" y="102" fontSize="11" fill="#5D4D42">
              脂肪厚く肋骨触れず
            </text>
            <text x="503" y="120" fontSize="11" fill="#5D4D42">
              腹部が垂れ樽型体型
            </text>
            <text x="503" y="144" fontSize="10.5" fontWeight="700" fill="#9E2A2A">
              獣医師と減量計画
            </text>
          </svg>
          <figcaption className="mt-2.5 text-[11px] leading-relaxed text-ink-mute">
            ※長毛種（ロングコートチワワ・ポメラニアン・ラグドール等）は見た目ではなく、必ず両手の指で胸の横を優しく触れて確認しましょう。
          </figcaption>
        </figure>
      );

    case 'cup-vs-scale-error':
      return (
        <figure className="mt-5 rounded-2xl border border-line bg-[#FFFDFB] p-4 sm:p-5">
          <svg
            viewBox="0 0 640 190"
            role="img"
            aria-labelledby="diag-cup-title"
            className="h-auto w-full"
          >
            <title id="diag-cup-title">計量カップとデジタルキッチンスケールの誤差比較図</title>
            <text x="16" y="28" fontSize="14" fontWeight="800" fill="#2F231B">
              計量カップ vs デジタルキッチンスケール（1日目標 60g の場合）
            </text>

            {/* 計量カップ */}
            <text x="16" y="70" fontSize="12" fontWeight="700" fill="#B34818">
              計量カップ（容積・±20%のブレが起きやすい）
            </text>
            <rect x="16" y="80" width="520" height="28" rx="14" fill="#EFE4D7" />
            <rect x="210" y="80" width="210" height="28" rx="14" fill="#F29E6E" opacity="0.9" />
            <line x1="315" y1="74" x2="315" y2="114" stroke="#2F231B" strokeWidth="2" strokeDasharray="4 3" />
            <text x="216" y="99" fontSize="12" fontWeight="800" fill="#5A2108">
              48g ← 60g → 72g（月+1,300kcal差も）
            </text>

            {/* スケール */}
            <text x="16" y="142" fontSize="12" fontWeight="700" fill="#246043">
              デジタルキッチンスケール（1g単位・風袋引き0g）
            </text>
            <rect x="16" y="152" width="520" height="28" rx="14" fill="#EFE4D7" />
            <rect x="303" y="152" width="24" height="28" rx="10" fill="#2F7A56" />
            <text x="342" y="171" fontSize="12" fontWeight="800" fill="#246043">
              毎回 59〜61g にピタッと揃う！
            </text>
          </svg>
          <figcaption className="mt-2.5 text-[11px] leading-relaxed text-ink-mute">
            ※3kg前後の超小型犬や猫では、毎日+12g（約+43kcal）の誤差が続くだけで1ヶ月で約1,300kcal（脂肪約170g相当）の過剰摂取になり得ます。
          </figcaption>
        </figure>
      );

    case 'food-switch-10days':
      return (
        <figure className="mt-5 rounded-2xl border border-line bg-[#FFFDFB] p-4 sm:p-5">
          <svg
            viewBox="0 0 640 244"
            role="img"
            aria-labelledby="diag-switch-title"
            className="h-auto w-full"
          >
            <title id="diag-switch-title">フードを安全に切り替える5段階配合スケジュール図</title>
            <text x="16" y="28" fontSize="14" fontWeight="800" fill="#2F231B">
              お腹にやさしいフード切り替え配合（10〜14日間・5段階）
            </text>

            {[
              { label: '1〜3日目', oldPct: 80, newPct: 20, y: 48 },
              { label: '4〜6日目', oldPct: 60, newPct: 40, y: 86 },
              { label: '7〜9日目', oldPct: 40, newPct: 60, y: 124 },
              { label: '10〜12日目', oldPct: 20, newPct: 80, y: 162 },
              { label: '13日目〜', oldPct: 0, newPct: 100, y: 200 },
            ].map((row) => {
              const oldW = Math.round((row.oldPct / 100) * 480);
              const newW = 480 - oldW;
              return (
                <g key={row.label}>
                  <text x="16" y={row.y + 18} fontSize="12" fontWeight="800" fill="#2F231B">
                    {row.label}
                  </text>
                  {oldW > 0 && (
                    <rect
                      x="110"
                      y={row.y}
                      width={oldW}
                      height="26"
                      rx="8"
                      fill="#C9A889"
                    />
                  )}
                  {newW > 0 && (
                    <rect
                      x={110 + oldW}
                      y={row.y}
                      width={newW}
                      height="26"
                      rx="8"
                      fill="#2F7A56"
                    />
                  )}
                  {oldW >= 72 && (
                    <text
                      x={110 + oldW / 2}
                      y={row.y + 17}
                      fontSize="11"
                      fontWeight="800"
                      fill="#FFFFFF"
                      textAnchor="middle"
                    >
                      旧 {row.oldPct}%
                    </text>
                  )}
                  <text
                    x={110 + oldW + newW / 2}
                    y={row.y + 17}
                    fontSize="11"
                    fontWeight="800"
                    fill="#FFFFFF"
                    textAnchor="middle"
                  >
                    新 {row.newPct}%
                  </text>
                </g>
              );
            })}
          </svg>
          <figcaption className="mt-2.5 text-[11px] leading-relaxed text-ink-mute">
            ※途中で軟便になったら比率を1段階前に2〜3日戻し、改善しなければ元のフードへ戻して動物病院へ相談してください。
          </figcaption>
        </figure>
      );
  }
};

export const ColumnEditorialBox: React.FC<{ hasOwnerExperience?: boolean }> = ({
  hasOwnerExperience = false,
}) => (
  <aside
    aria-label="この記事の作成・確認方針"
    className="rounded-3xl border border-line bg-[#FFFDFB] p-5 sm:p-6 shadow-[0_6px_20px_rgba(68,42,24,0.03)]"
  >
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
      {hasOwnerExperience ? (
        <img
          src="/images/bisuke/bisuke-portrait.jpg"
          alt="看板犬のロングコートチワワ・ビスケ"
          width={68}
          height={68}
          loading="lazy"
          className="h-[68px] w-[68px] shrink-0 rounded-2xl border border-line object-cover"
        />
      ) : (
        <div className="flex h-[56px] w-[56px] shrink-0 items-center justify-center rounded-2xl border border-mint/25 bg-mint-soft text-mint">
          <ShieldCheck className="h-7 w-7" aria-hidden="true" />
        </div>
      )}
      <div className="min-w-0 flex-1 space-y-1.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 rounded-md bg-accent-soft px-2 py-0.5 text-[10.5px] font-bold text-accent-deep">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            編集・確認方針
          </span>
          <span className="text-xs font-extrabold text-ink">
            {hasOwnerExperience
              ? 'しっぽごはん計算機 運営（獣医師ではない飼い主／看板犬：ビスケ）'
              : 'しっぽごはん計算機 運営（獣医師ではない個人運営者）'}
          </span>
        </div>
        <div className="space-y-1.5 text-xs leading-[1.8] text-ink-soft">
          {hasOwnerExperience ? (
            <>
              <p>
                本記事は、愛犬ビスケ（ロングコートチワワ・4歳・去勢済・体重2.7〜3.0kg）との日々の計量実体験および記事末尾の公開資料・栄養ガイドラインをもとに整理しています。
              </p>
              <p>
                家庭向けの一般的な目安であり、獣医師による診断・治療に代わるものではありません。
              </p>
            </>
          ) : (
            <>
              <p>
                本記事は、WSAVA・AAHA・オハイオ州立大学VMC・農林水産省/環境省などの公開ガイドラインおよび記事末尾の参考資料をもとに整理した家庭向けの一般情報です。
              </p>
              <p>
                運営者は獣医師ではなく、本記事は診断・治療に代わるものではありません。体調に不安がある場合は必ず動物病院を受診してください。
              </p>
            </>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-4 pt-1 text-[11.5px] font-bold">
          <AppLink
            to="/about/"
            className="inline-flex items-center gap-1 text-accent-deep hover:underline"
          >
            運営者について
            <ArrowRight className="h-3 w-3" aria-hidden="true" />
          </AppLink>
          <AppLink
            to="/guide/"
            className="inline-flex items-center gap-1 text-mint hover:underline"
          >
            <BookOpen className="h-3 w-3" aria-hidden="true" />
            計算根拠・出典を見る
          </AppLink>
        </div>
      </div>
    </div>
  </aside>
);
