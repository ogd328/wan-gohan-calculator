import React, { useEffect, useMemo, useState } from 'react';
import { Trash2, Plus } from 'lucide-react';
import { fmtKg, isoToDate, round, safeNum, todayISO } from '../lib/calc';
import type { DogProfile, WeightLogEntry } from '../types/dog';

interface WeightLogSectionProps {
  profile: DogProfile;
  onChange: (patch: Partial<DogProfile>) => void;
  onNotify: (msg: string) => void;
}

export const WeightLogSection: React.FC<WeightLogSectionProps> = ({
  profile,
  onChange,
  onNotify,
}) => {
  const [date, setDate] = useState('');
  const [weightInput, setWeightInput] = useState('');
  const [showAllLogs, setShowAllLogs] = useState(false);

  useEffect(() => {
    setDate((prev) => prev || todayISO());
  }, []);

  const entries = useMemo(
    () => profile.log.slice().sort((a, b) => a.date.localeCompare(b.date)),
    [profile.log]
  );

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const targetDate = date || todayISO();
    let w = parseFloat(weightInput);
    if (!Number.isFinite(w) || w <= 0) {
      w = safeNum(profile.weight, NaN);
    }
    if (!Number.isFinite(w) || w <= 0 || w > 120) {
      onNotify('体重を0.5〜120kgの範囲で入力してください');
      return;
    }

    const nextLog: WeightLogEntry[] = [
      ...profile.log.filter((item) => item.date !== targetDate),
      { date: targetDate, weight: w },
    ]
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(-90);

    onChange({ log: nextLog });
    setWeightInput('');
    onNotify(`${profile.name}の体重（${fmtKg(w)}kg）を記録しました`);
  };

  const handleDelete = (targetDate: string) => {
    onChange({ log: profile.log.filter((item) => item.date !== targetDate) });
  };

  const chart = useMemo(() => {
    const W = 600;
    const H = 224;
    const P = { l: 46, r: 22, t: 24, b: 32 };

    if (!entries.length) return null;

    let min = Infinity;
    let max = -Infinity;
    entries.forEach((e) => {
      min = Math.min(min, e.weight);
      max = Math.max(max, e.weight);
    });

    const targetW = safeNum(profile.target, 0);
    const hasTarget = targetW >= 0.5 && targetW <= 120;
    if (hasTarget) {
      min = Math.min(min, targetW);
      max = Math.max(max, targetW);
    }

    let span = max - min;
    if (span < 1) span = 1;
    min = Math.floor((min - span * 0.18) * 10) / 10;
    max = Math.ceil((max + span * 0.18) * 10) / 10;
    if (max - min < 0.5) {
      min -= 0.3;
      max += 0.3;
    }

    const times = entries.map((e) => isoToDate(e.date).getTime());
    let dmin = Math.min(...times);
    let dmax = Math.max(...times);
    if (dmin === dmax) {
      dmin -= 86400000;
      dmax += 86400000;
    }

    const xAt = (ms: number) =>
      P.l + ((ms - dmin) / (dmax - dmin)) * (W - P.l - P.r);
    const yAt = (w: number) =>
      P.t + ((max - w) / (max - min)) * (H - P.t - P.b);

    const gridVals = [min, (min + max) / 2, max];
    const pts = entries.map((e, idx) => ({
      x: xAt(times[idx]),
      y: yAt(e.weight),
      w: e.weight,
      date: e.date,
    }));

    const md = (iso: string) => {
      const d = isoToDate(iso);
      return `${d.getMonth() + 1}/${d.getDate()}`;
    };

    const baselineY = H - P.b;
    const areaPoints =
      pts.length > 1
        ? `${pts[0].x.toFixed(1)},${baselineY} ` +
          pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ') +
          ` ${pts[pts.length - 1].x.toFixed(1)},${baselineY}`
        : '';

    return {
      W,
      H,
      P,
      min,
      max,
      gridVals,
      yAt,
      pts,
      areaPoints,
      hasTarget: hasTarget && targetW >= min && targetW <= max,
      targetW,
      targetY: hasTarget ? yAt(targetW) : 0,
      firstLabel: md(entries[0].date),
      lastLabel: entries.length > 1 ? md(entries[entries.length - 1].date) : null,
      lastPt: pts[pts.length - 1],
    };
  }, [entries, profile.target]);

  const recentEntries = useMemo(() => {
    const reversed = entries.slice().reverse();
    return showAllLogs ? reversed : reversed.slice(0, 8);
  }, [entries, showAllLogs]);

  return (
    <section
      id="log-section"
      className="scroll-mt-20 rounded-3xl border border-line bg-surface p-6 sm:p-7 shadow-[0_8px_28px_rgba(68,42,24,0.05)] print-card"
    >
      <div className="mb-6 flex items-center gap-3">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#2CC693] to-[#169C72] font-numeral text-sm font-bold text-white shadow-sm shadow-mint/25">
          4
        </span>
        <div>
          <h2 className="font-display text-lg font-extrabold leading-snug text-ink">
            体重のきろく（{profile.name}）
          </h2>
          <p className="text-xs text-ink-mute">
            この端末に最大90件まで保存 · 目標ラインつきグラフ
          </p>
        </div>
      </div>

      <form
        onSubmit={handleAdd}
        className="grid grid-cols-1 gap-2.5 sm:grid-cols-[1.1fr_1fr_auto] no-print"
      >
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          aria-label="記録する日付"
          className="font-numeral h-12 w-full rounded-xl border-2 border-line bg-[#FFFDFB] px-3 text-sm font-bold text-ink focus:border-accent focus:bg-surface focus:outline-none"
        />

        <div className="relative">
          <input
            type="number"
            inputMode="decimal"
            step="0.1"
            min="0.5"
            max="120"
            value={weightInput}
            onChange={(e) => setWeightInput(e.target.value)}
            placeholder={
              profile.weight !== null ? `現在 ${fmtKg(profile.weight)}` : '体重'
            }
            aria-label="記録する体重"
            className="font-numeral tabular-nums h-12 w-full rounded-xl border-2 border-line bg-[#FFFDFB] pl-3.5 pr-10 text-sm font-bold text-ink placeholder:font-sans placeholder:font-normal placeholder:text-ink-mute/80 focus:border-accent focus:bg-surface focus:outline-none"
          />
          <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-ink-mute">
            kg
          </span>
        </div>

        <button
          type="submit"
          className="inline-flex h-12 items-center justify-center gap-1.5 rounded-xl bg-mint px-5 text-xs font-bold text-white shadow-sm shadow-mint/20 transition-all hover:opacity-92 active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          記録する
        </button>
      </form>

      {/* Friendly Mint + Tangerine SVG Chart */}
      <div className="mt-5 rounded-2xl border border-line bg-[#FFFDFB] p-3.5">
        {!chart ? (
          <div className="flex h-[180px] flex-col items-center justify-center text-center">
            <p className="font-display text-sm font-bold text-ink-soft">
              まだ体重の記録がありません
            </p>
            <p className="mt-1 text-xs text-ink-mute">
              日付と体重を入れて「記録する」を押すと、目標ライン付きグラフが描かれます
            </p>
          </div>
        ) : (
          <svg
            viewBox={`0 0 ${chart.W} ${chart.H}`}
            className="block h-auto w-full"
            role="img"
            aria-label={`${profile.name}の体重推移グラフ`}
          >
            <defs>
              <linearGradient id="weightAreaGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#169C72" stopOpacity="0.18" />
                <stop offset="100%" stopColor="#169C72" stopOpacity="0.01" />
              </linearGradient>
            </defs>

            {chart.gridVals.map((v, idx) => {
              const yy = chart.yAt(v);
              return (
                <g key={idx}>
                  <line
                    x1={chart.P.l}
                    y1={yy}
                    x2={chart.W - chart.P.r}
                    y2={yy}
                    stroke="#EFE6DD"
                    strokeWidth="1"
                  />
                  <text
                    x={chart.P.l - 9}
                    y={yy + 3.5}
                    textAnchor="end"
                    fill="#948276"
                    fontFamily="Outfit, sans-serif"
                    fontSize="11"
                    fontWeight="600"
                  >
                    {round(v, 1)}
                  </text>
                </g>
              );
            })}

            {chart.areaPoints && (
              <polygon points={chart.areaPoints} fill="url(#weightAreaGrad)" />
            )}

            {chart.hasTarget && (
              <g>
                <line
                  x1={chart.P.l}
                  y1={chart.targetY}
                  x2={chart.W - chart.P.r}
                  y2={chart.targetY}
                  stroke="#EB6824"
                  strokeDasharray="5 4"
                  strokeWidth="1.6"
                />
                <text
                  x={chart.W - chart.P.r}
                  y={chart.targetY - 6}
                  textAnchor="end"
                  fill="#C44A0E"
                  fontFamily="Outfit, sans-serif"
                  fontSize="10.5"
                  fontWeight="700"
                >
                  目標 {fmtKg(chart.targetW)}kg
                </text>
              </g>
            )}

            {chart.pts.length > 1 && (
              <polyline
                fill="none"
                stroke="#169C72"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={chart.pts
                  .map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`)
                  .join(' ')}
              />
            )}

            {chart.pts.map((p, i) => {
              const isLast = i === chart.pts.length - 1;
              return (
                <circle
                  key={p.date}
                  cx={p.x}
                  cy={p.y}
                  r={isLast ? '5.5' : '4.2'}
                  fill={isLast ? '#169C72' : '#FFFFFF'}
                  stroke="#169C72"
                  strokeWidth="2.5"
                >
                  <title>{`${p.date}: ${fmtKg(p.w)}kg`}</title>
                </circle>
              );
            })}

            <text
              x={chart.P.l}
              y={chart.H - 8}
              textAnchor="start"
              fill="#948276"
              fontFamily="Outfit, sans-serif"
              fontSize="11"
              fontWeight="600"
            >
              {chart.firstLabel}
            </text>
            {chart.lastLabel && (
              <text
                x={chart.W - chart.P.r}
                y={chart.H - 8}
                textAnchor="end"
                fill="#948276"
                fontFamily="Outfit, sans-serif"
                fontSize="11"
                fontWeight="600"
              >
                {chart.lastLabel}
              </text>
            )}
            <text
              x={Math.min(chart.lastPt.x + 8, chart.W - chart.P.r - 2)}
              y={Math.max(15, chart.lastPt.y - 11)}
              textAnchor="end"
              fill="#169C72"
              fontFamily="Outfit, sans-serif"
              fontSize="12"
              fontWeight="700"
            >
              {fmtKg(chart.lastPt.w)}kg
            </text>
          </svg>
        )}
      </div>

      {/* 履歴リスト */}
      {entries.length > 0 && (
        <div className="mt-4">
          <ul className="divide-y divide-line-subtle">
            {recentEntries.map((e) => {
              const d = isoToDate(e.date);
              return (
                <li
                  key={e.date}
                  className="flex min-h-[44px] items-center justify-between gap-3 py-1.5 text-sm"
                >
                  <span className="font-numeral tabular-nums text-xs font-semibold text-ink-mute">
                    {d.getFullYear()}/{String(d.getMonth() + 1).padStart(2, '0')}/
                    {String(d.getDate()).padStart(2, '0')}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="font-numeral tabular-nums font-bold text-ink">
                      {fmtKg(e.weight)} kg
                    </span>
                    <button
                      type="button"
                      onClick={() => handleDelete(e.date)}
                      aria-label={`${e.date}の記録を削除`}
                      className="flex h-9 w-9 items-center justify-center rounded-xl text-ink-mute transition-colors hover:bg-amber-soft hover:text-amber-brand cursor-pointer no-print"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>

          {entries.length > 8 && (
            <button
              type="button"
              onClick={() => setShowAllLogs((v) => !v)}
              className="mt-2 w-full min-h-[40px] rounded-xl text-xs font-bold text-mint hover:bg-mint-soft transition-colors cursor-pointer no-print"
            >
              {showAllLogs
                ? '直近8件だけ表示する'
                : `全 ${entries.length} 件の記録を表示する`}
            </button>
          )}
        </div>
      )}
    </section>
  );
};
