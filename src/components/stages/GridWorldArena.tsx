import React from 'react';
import { motion } from 'motion/react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Bot,
  Flag,
  Flame,
  Navigation,
} from 'lucide-react';
import { GridCellState, GridWorldState } from '../../types/dsa';

interface GridWorldArenaProps {
  gridState: GridWorldState;
  onToggleWall?: (row: number, col: number) => void;
}

const CELL_STYLES: Record<GridCellState['kind'], string> = {
  empty: 'bg-[#152036] border-[#263859] hover:border-slate-500',
  wall: 'bg-slate-800 border-slate-600 shadow-inner',
  start: 'bg-sky-600 border-sky-300 text-white shadow-[0_4px_0_0_#075985]',
  goal: 'bg-emerald-600 border-emerald-300 text-white shadow-[0_4px_0_0_#065F46]',
  hazard: 'bg-rose-600/90 border-rose-300 text-white shadow-[0_4px_0_0_#881337]',
  open: 'bg-violet-600/35 border-violet-400/70 text-violet-100',
  closed: 'bg-[#1E2E4C] border-sky-500/40 text-slate-300',
  current: 'bg-amber-400 border-amber-200 text-slate-950 shadow-[0_4px_0_0_#B45309]',
  path: 'bg-emerald-500 border-emerald-200 text-slate-950 shadow-[0_4px_0_0_#047857]',
};

export const GridWorldArena: React.FC<GridWorldArenaProps> = ({
  gridState,
  onToggleWall,
}) => {
  const { rows, cols, cells, agentPos, interactiveWalls, episodeLabel } = gridState;

  return (
    <div className="flex w-full max-w-3xl flex-col items-center gap-3.5 select-none">
      {/* Contextual Top Instruction / Episode Label */}
      <div className="flex items-center gap-3 text-xs text-slate-400">
        {interactiveWalls && (
          <span>Click any empty or wall tile to draw custom obstacles for A*</span>
        )}
        {episodeLabel && (
          <span className="font-mono font-semibold text-amber-300">{episodeLabel}</span>
        )}
      </div>

      {/* Grid Arena */}
      <div
        className="grid gap-1.5 rounded-xl border border-slate-800 bg-[#0D1425] p-3"
        style={{
          gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
          width: cols >= 7 ? 'min(100%, 560px)' : 'min(100%, 440px)',
        }}
      >
        {cells.map((cell) => {
          const isAgentHere =
            agentPos && agentPos.row === cell.row && agentPos.col === cell.col;
          const canToggle =
            interactiveWalls && cell.kind !== 'start' && cell.kind !== 'goal';

          const PolicyIcon =
            cell.policyArrow === 'up'
              ? ArrowUp
              : cell.policyArrow === 'down'
                ? ArrowDown
                : cell.policyArrow === 'left'
                  ? ArrowLeft
                  : cell.policyArrow === 'right'
                    ? ArrowRight
                    : null;

          return (
            <motion.button
              key={`${cell.row}-${cell.col}`}
              type="button"
              disabled={!canToggle}
              onClick={() => canToggle && onToggleWall?.(cell.row, cell.col)}
              animate={{
                scale: cell.kind === 'current' || isAgentHere ? 1.05 : 1,
              }}
              transition={{ type: 'spring', stiffness: 360, damping: 24 }}
              className={`relative flex aspect-square flex-col items-center justify-center rounded-xl border-2 transition-colors ${CELL_STYLES[cell.kind]} ${
                canToggle ? 'cursor-pointer' : 'cursor-default'
              }`}
              title={`Row ${cell.row}, Col ${cell.col}`}
            >
              {/* Start / Goal / Hazard / Wall Glyphs */}
              {cell.kind === 'start' && !isAgentHere && (
                <div className="flex flex-col items-center">
                  <Navigation className="h-4 w-4" aria-hidden="true" />
                  <span className="mt-0.5 font-mono text-[9px] font-bold">START</span>
                </div>
              )}

              {cell.kind === 'goal' && !isAgentHere && (
                <div className="flex flex-col items-center">
                  <Flag className="h-4 w-4" aria-hidden="true" />
                  <span className="mt-0.5 font-mono text-[9px] font-bold">
                    {agentPos ? '+10' : 'GOAL'}
                  </span>
                </div>
              )}

              {cell.kind === 'hazard' && !isAgentHere && (
                <div className="flex flex-col items-center">
                  <Flame className="h-4 w-4" aria-hidden="true" />
                  <span className="mt-0.5 font-mono text-[9px] font-bold">-10</span>
                </div>
              )}

              {cell.kind === 'wall' && (
                <span className="font-mono text-[9px] font-semibold text-slate-500">
                  WALL
                </span>
              )}

              {/* A* f = g + h Scores */}
              {cell.f !== undefined &&
                cell.kind !== 'wall' &&
                cell.kind !== 'start' &&
                cell.kind !== 'goal' && (
                  <div className="flex flex-col items-center leading-tight">
                    <span className="font-mono text-xs font-bold tabular-nums">
                      {cell.f}
                    </span>
                    <span className="font-mono text-[8px] opacity-75 tabular-nums">
                      {cell.g}+{cell.h}
                    </span>
                  </div>
                )}

              {/* Q-Learning Policy Arrow + Q-value */}
              {cell.qBest !== undefined &&
                cell.kind !== 'wall' &&
                cell.kind !== 'goal' &&
                cell.kind !== 'hazard' &&
                !isAgentHere && (
                  <div className="flex flex-col items-center">
                    {PolicyIcon && (
                      <PolicyIcon
                        className="h-4 w-4 text-amber-300"
                        aria-hidden="true"
                      />
                    )}
                    {cell.qBest !== 0 && (
                      <span className="font-mono text-[10px] font-bold tabular-nums text-slate-200">
                        {cell.qBest > 0 ? `+${cell.qBest}` : cell.qBest}
                      </span>
                    )}
                  </div>
                )}

              {/* Animated RL Agent Avatar */}
              {isAgentHere && (
                <motion.div
                  layoutId="rl-agent-bot"
                  transition={{ type: 'spring', stiffness: 380, damping: 26 }}
                  className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-amber-200 bg-amber-400 text-slate-950 shadow-lg"
                >
                  <Bot className="h-5 w-5" aria-label="RL Agent" />
                </motion.div>
              )}
            </motion.button>
          );
        })}
      </div>

      {/* Subtle Matrix Coordinate Info */}
      <div className="font-mono text-[11px] text-slate-500 tabular-nums">
        Grid {rows} × {cols}
        {interactiveWalls ? ' · Tile shows f (top) and g+h (bottom)' : ' · Arrows show learned greedy policy π(s)'}
      </div>
    </div>
  );
};
