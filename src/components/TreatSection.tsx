import React from 'react';
import { Minus, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { fmtInt, round, treatPerPiece } from '../lib/calc';
import { createTreat } from '../lib/storage';
import type { CalcResult, DogProfile, TreatItem } from '../types/dog';

interface TreatSectionProps {
  profile: DogProfile;
  calc: CalcResult;
  onChange: (patch: Partial<DogProfile>) => void;
  onNotify: (msg: string) => void;
}

export const TreatSection: React.FC<TreatSectionProps> = ({
  profile,
  calc,
  onChange,
  onNotify,
}) => {
  const updateTreat = (id: string, patch: Partial<TreatItem>) => {
    const next = profile.treats.map((t) => (t.id === id ? { ...t, ...patch } : t));
    onChange({ treats: next });
  };

  const handleAddTreat = () => {
    if (profile.treats.length >= 8) {
      onNotify('おやつは8種類まで登録できます');
      return;
    }
    onChange({ treats: [...profile.treats, createTreat()] });
  };

  const handleDeleteTreat = (id: string) => {
    if (profile.treats.length <= 1) return;
    onChange({ treats: profile.treats.filter((t) => t.id !== id) });
  };

  const handleResetTreatCounts = () => {
    onChange({
      treats: profile.treats.map((t) => ({ ...t, giveCount: null })),
    });
  };

  return (
    <section
      id="treat-section"
      className="scroll-mt-20 rounded-3xl border border-line bg-surface p-6 sm:p-7 shadow-[0_8px_28px_rgba(68,42,24,0.05)] print-card"
    >
      <div className="mb-6 flex items-center gap-3">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#FF954D] to-[#EB6824] font-numeral text-sm font-bold text-white shadow-sm shadow-accent/25">
          3
        </span>
        <div>
          <h2 className="font-display text-lg font-extrabold leading-snug text-ink">
            手持ちのおやつ
          </h2>
          <p className="text-xs text-ink-mute">
            10%上限の目安確認や、あげる個数を指定してごはん量を自動調整できます
          </p>
        </div>
      </div>

      <div className="divide-y divide-line-subtle">
        {profile.treats.map((t, i) => {
          const per = treatPerPiece(t);
          const result = calc.valid ? calc.treatResults[i] : undefined;
          const currentCount =
            typeof t.giveCount === 'number' && Number.isFinite(t.giveCount)
              ? t.giveCount
              : null;
          const isAutoMode = !(calc.valid && calc.isCustomTreatMode);
          const isOver = Boolean(
            isAutoMode && result && result.perPiece > 0 && result.pieces === 0
          );

          return (
            <div key={t.id} className="py-4 first:pt-0 last:pb-0">
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={t.name}
                  maxLength={30}
                  onChange={(e) => updateTreat(t.id, { name: e.target.value })}
                  placeholder={`おやつ${i + 1}の名前（任意）例：ささみジャーキー`}
                  aria-label={`おやつ${i + 1}の名前`}
                  className="h-11 min-w-0 flex-1 rounded-xl border-2 border-line bg-[#FFFDFB] px-3.5 text-sm font-medium text-ink placeholder:text-ink-mute/80 focus:border-accent focus:bg-surface focus:outline-none"
                />
                {profile.treats.length > 1 && (
                  <button
                    type="button"
                    onClick={() => handleDeleteTreat(t.id)}
                    aria-label="このおやつを削除"
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-ink-mute transition-colors hover:bg-amber-soft hover:text-amber-brand cursor-pointer no-print"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
              </div>

              <div className="mt-2.5 flex flex-wrap items-center gap-2.5">
                <select
                  aria-label="カロリー入力方法"
                  value={t.mode}
                  onChange={(e) =>
                    updateTreat(t.id, {
                      mode: e.target.value === 'per100' ? 'per100' : 'piece',
                    })
                  }
                  className="h-10 rounded-xl border-2 border-line bg-[#FFFDFB] px-3 text-xs font-bold text-ink focus:border-accent focus:outline-none cursor-pointer"
                >
                  <option value="piece">1個あたりkcal</option>
                  <option value="per100">100gあたりkcal</option>
                </select>

                {t.mode === 'per100' ? (
                  <div className="flex flex-wrap items-center gap-2 text-xs text-ink-mute">
                    <div className="relative">
                      <input
                        type="number"
                        inputMode="decimal"
                        min="0"
                        max="900"
                        step="1"
                        value={t.kcal100 || ''}
                        onChange={(e) => {
                          const v = parseFloat(e.target.value);
                          updateTreat(t.id, { kcal100: Number.isFinite(v) ? v : 0 });
                        }}
                        aria-label="100gあたりのカロリー"
                        className="font-numeral tabular-nums h-10 w-28 rounded-xl border-2 border-line bg-[#FFFDFB] pl-3 pr-14 text-sm font-bold text-ink focus:border-accent focus:bg-surface focus:outline-none"
                      />
                      <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] font-bold text-ink-mute">
                        kcal/100g
                      </span>
                    </div>
                    <span className="font-numeral font-bold text-ink-mute" aria-hidden="true">
                      ×
                    </span>
                    <div className="relative">
                      <input
                        type="number"
                        inputMode="decimal"
                        min="0"
                        max="500"
                        step="0.5"
                        value={t.gramPiece || ''}
                        onChange={(e) => {
                          const v = parseFloat(e.target.value);
                          updateTreat(t.id, { gramPiece: Number.isFinite(v) ? v : 0 });
                        }}
                        aria-label="1個あたりの重さ"
                        className="font-numeral tabular-nums h-10 w-24 rounded-xl border-2 border-line bg-[#FFFDFB] pl-3 pr-9 text-sm font-bold text-ink focus:border-accent focus:bg-surface focus:outline-none"
                      />
                      <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] font-bold text-ink-mute">
                        g/個
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="relative">
                    <input
                      type="number"
                      inputMode="decimal"
                      min="0"
                      max="900"
                      step="1"
                      value={t.kcalPiece || ''}
                      onChange={(e) => {
                        const v = parseFloat(e.target.value);
                        updateTreat(t.id, { kcalPiece: Number.isFinite(v) ? v : 0 });
                      }}
                      aria-label="1個あたりのカロリー"
                      className="font-numeral tabular-nums h-10 w-28 rounded-xl border-2 border-line bg-[#FFFDFB] pl-3 pr-12 text-sm font-bold text-ink focus:border-accent focus:bg-surface focus:outline-none"
                    />
                    <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] font-bold text-ink-mute">
                      kcal/個
                    </span>
                  </div>
                )}
              </div>

              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-surface-soft/80 px-3 py-2 no-print">
                <span className="text-xs font-bold text-ink-soft">
                  今日あげる個数
                  <span className="ml-1 text-[11px] font-normal text-ink-mute">
                    （空欄で10%自動）
                  </span>
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      const base = currentCount ?? (result?.pieces ?? 1);
                      updateTreat(t.id, { giveCount: Math.max(0, base - 1) });
                    }}
                    aria-label={`${t.name || `おやつ${i + 1}`}の個数を減らす`}
                    className="flex h-9 w-9 items-center justify-center rounded-lg border border-line bg-surface text-ink transition-colors hover:border-accent hover:text-accent-deep cursor-pointer"
                  >
                    <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <input
                    type="number"
                    inputMode="numeric"
                    min="0"
                    max="99"
                    step="1"
                    value={currentCount ?? ''}
                    onChange={(e) => {
                      if (e.target.value === '') {
                        updateTreat(t.id, { giveCount: null });
                        return;
                      }
                      const v = parseInt(e.target.value, 10);
                      if (Number.isFinite(v)) {
                        updateTreat(t.id, { giveCount: Math.min(99, Math.max(0, v)) });
                      }
                    }}
                    placeholder={
                      result && result.pieces !== null ? `自動(${result.pieces})` : '自動'
                    }
                    aria-label={`${t.name || `おやつ${i + 1}`}を今日あげる個数`}
                    className="font-numeral tabular-nums h-9 w-20 rounded-lg border border-line bg-surface px-2 text-center text-sm font-bold text-ink placeholder:font-sans placeholder:text-[11px] placeholder:font-normal placeholder:text-ink-mute focus:border-accent focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const base = currentCount ?? (result?.pieces ?? 0);
                      updateTreat(t.id, { giveCount: Math.min(99, base + 1) });
                    }}
                    aria-label={`${t.name || `おやつ${i + 1}`}の個数を増やす`}
                    className="flex h-9 w-9 items-center justify-center rounded-lg border border-line bg-surface text-ink transition-colors hover:border-accent hover:text-accent-deep cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <span className="text-xs font-bold text-ink-soft">個</span>
                  {currentCount !== null && (
                    <button
                      type="button"
                      onClick={() => updateTreat(t.id, { giveCount: null })}
                      className="ml-1 text-[11px] font-bold text-ink-mute hover:text-accent-deep underline underline-offset-2 cursor-pointer"
                    >
                      自動へ
                    </button>
                  )}
                </div>
              </div>

              <p
                className={`mt-2 text-xs leading-relaxed ${
                  isOver ? 'font-bold text-amber-brand' : 'text-ink-soft'
                }`}
              >
                {!(per > 0) ? (
                  'カロリーを入力してください'
                ) : !result ? (
                  <span className="font-numeral tabular-nums font-semibold">
                    1個 約{round(per, 1)} kcal
                  </span>
                ) : currentCount !== null ? (
                  <span className="tabular-nums">
                    1個 約{round(result.perPiece, 1)} kcal · 今日あげる量：
                    <strong className="font-numeral text-sm font-bold text-accent-deep">
                      {currentCount}個（約{fmtInt(currentCount * result.perPiece)} kcal）
                    </strong>
                    {result.pieces !== null && (
                      <span className="ml-1.5 text-ink-mute">
                        （10%目安：最大{result.pieces}個）
                      </span>
                    )}
                  </span>
                ) : isOver ? (
                  <span className="tabular-nums">
                    上限超過：1個（約{round(result.perPiece, 1)} kcal）で1日のおやつ上限を超えます
                  </span>
                ) : (
                  <span className="tabular-nums">
                    1個 約{round(result.perPiece, 1)} kcal · このおやつだけなら{' '}
                    <strong className="font-numeral text-sm font-bold text-accent-deep">
                      最大 {result.pieces}個
                    </strong>
                    （約{fmtInt((result.pieces ?? 0) * result.perPiece)} kcal）
                  </span>
                )}
              </p>
            </div>
          );
        })}
      </div>

      {profile.treats.length < 8 && (
        <button
          type="button"
          onClick={handleAddTreat}
          className="mt-5 inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-2xl border-2 border-dashed border-accent/35 bg-accent-soft/50 px-4 py-2 text-xs font-bold text-accent-deep transition-colors hover:bg-accent-soft cursor-pointer no-print"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          おやつを追加（現在 {profile.treats.length}/8種類）
        </button>
      )}

      <div
        className={`mt-4 rounded-2xl px-4 py-3 text-xs ${
          calc.valid && calc.isCustomTreatMode && calc.treatPct > 20
            ? 'bg-amber-soft text-amber-brand'
            : 'bg-mint-soft text-ink-soft'
        }`}
      >
        {calc.valid ? (
          calc.isCustomTreatMode ? (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span>
                今日のおやつ合計：{' '}
                <strong
                  className={`font-numeral tabular-nums font-bold ${
                    calc.treatPct > 20 ? 'text-amber-brand' : 'text-mint'
                  }`}
                >
                  {fmtInt(calc.totalGivenTreatKcal)} kcal（1日の約{calc.treatPct}%）
                </strong>
                {' '}— 主食のごはん量から自動差し引き中です（10%目安：{fmtInt(calc.treatLimit)} kcal）
              </span>
              <button
                type="button"
                onClick={handleResetTreatCounts}
                className="inline-flex items-center gap-1 rounded-lg bg-surface px-2.5 py-1 text-[11px] font-bold text-ink-soft shadow-2xs transition-colors hover:text-accent-deep cursor-pointer no-print"
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
                10%目安に戻す
              </button>
            </div>
          ) : (
            <span>
              おやつ上限は1日{' '}
              <strong className="font-numeral tabular-nums font-bold text-mint">
                {fmtInt(calc.treatLimit)} kcal
              </strong>
              （1日の10%）。「今日あげる個数」を調整すると、そのぶん主食のごはん量が自動で増減します。
            </span>
          )
        ) : (
          <span>おやつは1日の必要カロリーの10%以内が目安です。</span>
        )}
      </div>

      <p className="mt-5 border-t border-line-subtle pt-4 text-[11px] leading-relaxed text-ink-mute">
        <strong className="font-bold text-ink-soft">計算根拠：</strong>
        副食（おやつ・トッピング）は1日の必要カロリーの10%以内が目安（WSAVA Global Nutrition Guidelines）。残り90%以上を総合栄養食で満たします。
      </p>
    </section>
  );
};
