import React from 'react';
import { ArrowDown } from 'lucide-react';
import { fmt, fmtInt } from '../lib/calc';
import type { CalcResult } from '../types/dog';

interface MobileSummaryBarProps {
  calc: CalcResult;
  visible: boolean;
  onJumpToResult: () => void;
}

export const MobileSummaryBar: React.FC<MobileSummaryBarProps> = ({
  calc,
  visible,
  onJumpToResult,
}) => {
  if (!calc.valid) return null;

  return (
    <div
      className={`fixed right-3 bottom-3 left-3 z-40 flex h-14 items-center justify-between gap-3 rounded-2xl border border-line bg-surface/95 px-4 shadow-xl shadow-ink/10 backdrop-blur-md transition-transform duration-200 lg:hidden no-print ${
        visible ? 'translate-y-0' : 'translate-y-[calc(100%+24px)] pointer-events-none'
      }`}
      aria-hidden={!visible}
    >
      <div className="flex items-baseline gap-1 shrink-0">
        <strong className="font-numeral tabular-nums text-2xl font-extrabold text-accent-deep">
          {fmtInt(calc.allowance)}
        </strong>
        <span className="text-[11px] font-bold text-ink-soft">kcal/日</span>
      </div>

      <div className="min-w-0 flex-1 text-right text-[11px] leading-tight">
        <span className="block truncate font-numeral tabular-nums font-bold text-ink">
          {calc.foodGrams === null ? 'フード —' : `${fmtInt(calc.foodGrams)}g/日`}
        </span>
        <span className="block truncate font-numeral tabular-nums text-[10.5px] font-semibold text-mint">
          {calc.perMeal === null
            ? ''
            : `1回 ${fmt(calc.perMeal, 1)}g × ${calc.mealsPerDay}`}
        </span>
      </div>

      <button
        type="button"
        onClick={onJumpToResult}
        className="inline-flex h-10 items-center gap-1 rounded-xl bg-accent px-3.5 text-xs font-bold text-white shadow-xs transition-colors hover:bg-accent-hover whitespace-nowrap shrink-0 cursor-pointer"
      >
        結果へ
        <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    </div>
  );
};
