import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { Lock, ArrowLeftRight } from 'lucide-react';
import { AlgorithmId, BoxStatus, PointerMarker, StepSnapshot } from '../../types/dsa';

interface ArrayBoxArenaProps {
  algorithmId: AlgorithmId;
  snapshot: StepSnapshot;
  currentStepIndex: number;
  speed: number;
}

const STATUS_STYLES: Record<
  BoxStatus,
  { bg: string; border: string; extrude: string; text: string; glow: string }
> = {
  default: {
    bg: 'bg-[#1D2B44]',
    border: 'border-[#334A70]',
    extrude: 'shadow-[0_7px_0_0_#0F172A,0_12px_20px_rgba(0,0,0,0.45)]',
    text: 'text-slate-100',
    glow: '',
  },
  pivot: {
    bg: 'bg-violet-600',
    border: 'border-violet-400',
    extrude: 'shadow-[0_7px_0_0_#4C1D95,0_14px_26px_rgba(124,58,237,0.38)]',
    text: 'text-white',
    glow: 'ring-2 ring-violet-400/50',
  },
  comparing: {
    bg: 'bg-amber-400',
    border: 'border-amber-200',
    extrude: 'shadow-[0_7px_0_0_#B45309,0_14px_24px_rgba(245,158,11,0.32)]',
    text: 'text-slate-950',
    glow: 'ring-2 ring-amber-300/60',
  },
  swapping: {
    bg: 'bg-rose-500',
    border: 'border-rose-300',
    extrude: 'shadow-[0_7px_0_0_#9F1239,0_16px_28px_rgba(244,63,94,0.42)]',
    text: 'text-white',
    glow: 'ring-2 ring-rose-300/60',
  },
  sorted: {
    bg: 'bg-emerald-600',
    border: 'border-emerald-400',
    extrude: 'shadow-[0_7px_0_0_#065F46,0_12px_22px_rgba(16,185,129,0.28)]',
    text: 'text-white',
    glow: '',
  },
};

const POINTER_TONE_STYLES: Record<
  NonNullable<PointerMarker['tone']>,
  { text: string; arrow: string; bg: string; border: string }
> = {
  amber: {
    text: 'text-amber-300',
    arrow: 'text-amber-400',
    bg: 'bg-amber-500/15',
    border: 'border-amber-400/40',
  },
  violet: {
    text: 'text-violet-300',
    arrow: 'text-violet-400',
    bg: 'bg-violet-500/15',
    border: 'border-violet-400/40',
  },
  sky: {
    text: 'text-sky-300',
    arrow: 'text-sky-400',
    bg: 'bg-sky-500/15',
    border: 'border-sky-400/40',
  },
  rose: {
    text: 'text-rose-300',
    arrow: 'text-rose-400',
    bg: 'bg-rose-500/15',
    border: 'border-rose-400/40',
  },
  emerald: {
    text: 'text-emerald-300',
    arrow: 'text-emerald-400',
    bg: 'bg-emerald-500/15',
    border: 'border-emerald-400/40',
  },
};

export const ArrayBoxArena: React.FC<ArrayBoxArenaProps> = ({
  algorithmId,
  snapshot,
  currentStepIndex,
  speed,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [stageWidth, setStageWidth] = useState(720);

  const prevPositionsRef = useRef<Record<string, number>>({});
  const prevStepRef = useRef<number>(currentStepIndex);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const updateWidth = () => {
      if (el.clientWidth > 0) setStageWidth(el.clientWidth);
    };
    updateWidth();
    const observer = new ResizeObserver(updateWidth);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const movementDeltas = useMemo(() => {
    const deltas: Record<string, number> = {};
    if (prevStepRef.current !== currentStepIndex) {
      snapshot.arrayState.forEach((box, newIndex) => {
        const oldIndex = prevPositionsRef.current[box.id];
        if (oldIndex !== undefined && oldIndex !== newIndex) {
          deltas[box.id] = newIndex - oldIndex;
        }
      });
    }
    return deltas;
  }, [snapshot.arrayState, currentStepIndex]);

  useEffect(() => {
    const nextPositions: Record<string, number> = {};
    snapshot.arrayState.forEach((box, idx) => {
      nextPositions[box.id] = idx;
    });
    prevPositionsRef.current = nextPositions;
    prevStepRef.current = currentStepIndex;
  }, [snapshot.arrayState, currentStepIndex]);

  const count = snapshot.arrayState.length;
  const horizontalPad = 56;
  const usableWidth = Math.max(260, stageWidth - horizontalPad * 2);
  const gap = count >= 8 ? 10 : count >= 6 ? 14 : 18;
  const maxBox = Math.floor((usableWidth - gap * Math.max(0, count - 1)) / Math.max(1, count));
  const boxSize = Math.max(46, Math.min(82, maxBox));
  const totalTrackWidth = count * boxSize + Math.max(0, count - 1) * gap;
  const startX = (stageWidth - totalTrackWidth) / 2;

  const getSlotX = (slotIndex: number) => {
    if (slotIndex < 0) {
      return Math.max(8, startX - Math.min(boxSize * 0.78, 56));
    }
    return startX + slotIndex * (boxSize + gap);
  };

  const pointersBySlot = useMemo(() => {
    const grouped = new Map<number, PointerMarker[]>();
    for (const ptr of snapshot.pointers) {
      const existing = grouped.get(ptr.index) ?? [];
      existing.push(ptr);
      grouped.set(ptr.index, existing);
    }
    return grouped;
  }, [snapshot.pointers]);

  const pivotBadgeLabel =
    algorithmId === 'quick-sort'
      ? 'PIVOT'
      : algorithmId === 'insertion-sort'
        ? 'KEY'
        : algorithmId === 'binary-search' || algorithmId === 'merge-sort'
          ? 'MID'
          : 'PIVOT';

  const animDuration = prefersReducedMotion
    ? 0.08
    : Math.max(0.28, Math.min(0.66, 0.54 / speed));

  return (
    <div ref={stageRef} className="relative w-full max-w-4xl select-none">
      {/* Active Sub-Array / Partition Range Bracket */}
      <div className="relative h-10 w-full">
        <AnimatePresence>
          {snapshot.activeRange && (
            <motion.div
              key="active-range-bracket"
              initial={{ opacity: 0 }}
              animate={{
                opacity: 1,
                left: getSlotX(snapshot.activeRange[0]) - 6,
                width:
                  getSlotX(snapshot.activeRange[1]) -
                  getSlotX(snapshot.activeRange[0]) +
                  boxSize +
                  12,
              }}
              exit={{ opacity: 0 }}
              transition={{ type: 'spring', stiffness: 320, damping: 30 }}
              className="absolute bottom-0 flex flex-col items-center"
            >
              <span className="mb-1 font-mono text-[11px] font-medium text-sky-300/90 tabular-nums whitespace-nowrap">
                {algorithmId === 'binary-search'
                  ? `Search window [${snapshot.activeRange[0]}..${snapshot.activeRange[1]}]`
                  : `Active range [${snapshot.activeRange[0]}..${snapshot.activeRange[1]}]`}
              </span>
              <div className="h-2.5 w-full rounded-t-md border-x border-t border-sky-400/50 bg-sky-400/[0.06]" />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Box Arena */}
      <div className="relative w-full" style={{ height: `${boxSize + 106}px` }}>
        <div
          className="pointer-events-none absolute left-0 right-0 h-px bg-gradient-to-r from-transparent via-slate-700/80 to-transparent"
          style={{ top: `${boxSize + 56}px` }}
          aria-hidden="true"
        />

        {/* Static Index Slots */}
        {snapshot.arrayState.map((_, idx) => {
          const x = getSlotX(idx);
          const inRange =
            !snapshot.activeRange ||
            (idx >= snapshot.activeRange[0] && idx <= snapshot.activeRange[1]);

          return (
            <div
              key={`slot-${idx}`}
              style={{ left: `${x}px`, top: `${boxSize + 64}px`, width: `${boxSize}px` }}
              className={`absolute flex flex-col items-center transition-opacity duration-200 ${
                inRange ? 'opacity-100' : 'opacity-40'
              }`}
            >
              <span className="font-mono text-[11px] font-semibold tabular-nums text-slate-400">
                [{idx}]
              </span>
            </div>
          );
        })}

        <AnimatePresence>
          {pointersBySlot.has(-1) && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              style={{
                left: `${getSlotX(-1)}px`,
                top: `${boxSize + 64}px`,
                width: `${Math.min(boxSize, 48)}px`,
              }}
              className="absolute flex flex-col items-center"
            >
              <span className="font-mono text-[11px] font-semibold tabular-nums text-amber-400/80">
                [-1]
              </span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Physical 3D Cartoon Boxes */}
        {snapshot.arrayState.map((box, idx) => {
          const slotX = getSlotX(idx);
          const style = STATUS_STYLES[box.status];
          const delta = movementDeltas[box.id] ?? 0;
          const isArcing = delta !== 0 && !prefersReducedMotion;
          const arcPeakY = delta > 0 ? -56 : 44;
          const arcRotate = delta > 0 ? 7 : -7;

          const isDimmed =
            snapshot.activeRange !== null &&
            snapshot.activeRange !== undefined &&
            (idx < snapshot.activeRange[0] || idx > snapshot.activeRange[1]) &&
            box.status !== 'sorted' &&
            box.status !== 'pivot';

          const baseLiftY =
            box.status === 'swapping'
              ? -8
              : box.status === 'pivot'
                ? -6
                : box.status === 'comparing'
                  ? -4
                  : 0;

          return (
            <motion.div
              key={box.id}
              initial={false}
              animate={{
                x: slotX,
                y: isArcing ? [0, arcPeakY, baseLiftY] : baseLiftY,
                rotate: isArcing ? [0, arcRotate, -arcRotate * 0.25, 0] : 0,
                scale: isArcing
                  ? [1, 1.08, 0.97, 1]
                  : box.status === 'swapping'
                    ? 1.04
                    : 1,
                opacity: isDimmed ? 0.42 : 1,
                zIndex: isArcing
                  ? delta > 0
                    ? 35
                    : 25
                  : box.status === 'pivot' || box.status === 'swapping'
                    ? 20
                    : 10,
              }}
              transition={{
                x: { duration: animDuration, ease: [0.22, 1, 0.36, 1] },
                y: isArcing
                  ? { duration: animDuration, times: [0, 0.48, 1], ease: 'easeInOut' }
                  : { type: 'spring', stiffness: 360, damping: 24 },
                rotate: { duration: animDuration, ease: 'easeInOut' },
                scale: { duration: animDuration, ease: 'easeInOut' },
                opacity: { duration: 0.2 },
              }}
              style={{
                position: 'absolute',
                top: '44px',
                width: `${boxSize}px`,
                height: `${boxSize}px`,
              }}
              className="will-change-transform"
            >
              <AnimatePresence>
                {box.status === 'pivot' && (
                  <motion.div
                    key={`badge-${box.id}`}
                    initial={{ opacity: 0, y: 6, scale: 0.85 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 4, scale: 0.85 }}
                    transition={{ duration: 0.18 }}
                    className="pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 flex flex-col items-center"
                  >
                    <span className="rounded-md bg-violet-500 px-2 py-0.5 font-mono text-[10px] font-bold tracking-wider text-white shadow-md whitespace-nowrap">
                      {pivotBadgeLabel}
                    </span>
                    <span
                      className="h-0 w-0 border-x-[5px] border-t-[5px] border-x-transparent border-t-violet-500"
                      aria-hidden="true"
                    />
                  </motion.div>
                )}
              </AnimatePresence>

              <div
                className={`relative flex h-full w-full flex-col items-center justify-center rounded-2xl border-2 transition-colors duration-200 ${style.bg} ${style.border} ${style.extrude} ${style.glow}`}
              >
                <div
                  className="pointer-events-none absolute inset-x-2 top-1 h-1.5 rounded-full bg-white/15"
                  aria-hidden="true"
                />
                <span
                  className={`font-mono font-bold tabular-nums tracking-tight ${style.text}`}
                  style={{
                    fontSize:
                      boxSize >= 72 ? '1.5rem' : boxSize >= 58 ? '1.25rem' : '1rem',
                  }}
                >
                  {box.value}
                </span>

                {box.status === 'sorted' && (
                  <span
                    title="Locked in final sorted position"
                    className="absolute right-1.5 top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-emerald-900/70 text-emerald-200"
                  >
                    <Lock className="h-2.5 w-2.5" aria-hidden="true" />
                  </span>
                )}

                {box.status === 'swapping' && (
                  <span
                    title="Swapping"
                    className="absolute right-1.5 top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-rose-950/60 text-rose-100"
                  >
                    <ArrowLeftRight className="h-2.5 w-2.5" aria-hidden="true" />
                  </span>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Pointer Rail */}
      <div className="relative h-20 w-full">
        <AnimatePresence>
          {Array.from(pointersBySlot.entries()).map(([slotIdx, markers]) => {
            const slotCenterOffset = slotIdx < 0 ? Math.min(boxSize, 48) / 2 : boxSize / 2;
            const targetX = getSlotX(slotIdx) + slotCenterOffset;

            return (
              <motion.div
                key={`ptr-col-${markers.map((m) => m.label).join('-')}`}
                initial={{ opacity: 0, x: targetX, y: 6 }}
                animate={{ opacity: 1, x: targetX, y: 0 }}
                exit={{ opacity: 0, y: 4 }}
                transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                className="absolute top-0 -translate-x-1/2 flex flex-col items-center gap-1"
              >
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 14 14"
                  fill="none"
                  aria-hidden="true"
                  className={POINTER_TONE_STYLES[markers[0].tone ?? 'amber'].arrow}
                >
                  <path d="M7 1.5L12 7.5H8.5V12.5H5.5V7.5H2L7 1.5Z" fill="currentColor" />
                </svg>

                <div className="flex flex-col items-center gap-1">
                  {markers.map((m) => {
                    const tone = POINTER_TONE_STYLES[m.tone ?? 'amber'];
                    return (
                      <span
                        key={m.label}
                        className={`rounded-md border px-2 py-0.5 font-mono text-[11px] font-bold leading-none whitespace-nowrap ${tone.bg} ${tone.border} ${tone.text}`}
                      >
                        {m.label}
                      </span>
                    );
                  })}
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
};
