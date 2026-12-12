import React from 'react';
import { motion } from 'motion/react';
import { DpTableState } from '../../types/dsa';

interface DpTableArenaProps {
  dpState: DpTableState;
}

export const DpTableArena: React.FC<DpTableArenaProps> = ({ dpState }) => {
  const { rowHeaders, colHeaders, values, highlights, formulaNote } = dpState;

  const getRole = (r: number, c: number) =>
    highlights.find((h) => h.row === r && h.col === c)?.role;

  return (
    <div className="flex w-full max-w-3xl flex-col items-center gap-4 select-none">
      {/* Recurrence Formula Callout */}
      {formulaNote && (
        <div className="rounded-lg border border-slate-800 bg-[#111A2E] px-4 py-2 font-mono text-xs text-amber-300 tabular-nums">
          {formulaNote}
        </div>
      )}

      {/* 2D DP Matrix */}
      <div className="w-full overflow-x-auto rounded-xl border border-slate-800 bg-[#0D1425] p-3">
        <table className="w-full border-separate border-spacing-1.5 text-center font-mono text-xs tabular-nums">
          <thead>
            <tr>
              <th className="px-2 py-1.5 text-left text-[11px] font-medium text-slate-400">
                Item / Cap
              </th>
              {colHeaders.map((ch) => (
                <th
                  key={ch}
                  className="px-2 py-1.5 text-[11px] font-semibold text-slate-300"
                >
                  {ch}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {values.map((row, rIdx) => (
              <tr key={rowHeaders[rIdx]}>
                <th className="whitespace-nowrap px-2 py-1.5 text-left text-[11px] font-medium text-slate-300">
                  {rowHeaders[rIdx]}
                </th>
                {row.map((val, cIdx) => {
                  const role = getRole(rIdx, cIdx);
                  const style =
                    role === 'current'
                      ? 'bg-amber-400 border-amber-200 text-slate-950 font-bold shadow-[0_3px_0_0_#B45309]'
                      : role === 'source-take'
                        ? 'bg-violet-600 border-violet-300 text-white font-bold'
                        : role === 'source-skip'
                          ? 'bg-sky-600/80 border-sky-300 text-white font-bold'
                          : role === 'backtrack'
                            ? 'bg-emerald-600 border-emerald-300 text-white font-bold shadow-[0_3px_0_0_#065F46]'
                            : val !== null
                              ? 'bg-[#17233B] border-[#283B5E] text-slate-200'
                              : 'bg-[#0F172A] border-slate-800/80 text-slate-600';

                  return (
                    <td key={`${rIdx}-${cIdx}`} className="p-0">
                      <motion.div
                        animate={{ scale: role === 'current' ? 1.08 : 1 }}
                        transition={{ type: 'spring', stiffness: 360, damping: 24 }}
                        className={`flex h-10 min-w-[42px] items-center justify-center rounded-lg border-2 transition-colors ${style}`}
                      >
                        {val === null ? '·' : val}
                      </motion.div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
