import React from 'react';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  RotateCcw,
  Lock,
  Search,
  Gauge,
} from 'lucide-react';
import { AlgorithmDefinition, OperationMode, StepSnapshot } from '../types/dsa';
import { ArrayBoxArena } from './stages/ArrayBoxArena';
import { GraphTreeArena } from './stages/GraphTreeArena';
import { GridWorldArena } from './stages/GridWorldArena';
import { DpTableArena } from './stages/DpTableArena';
import {
  AiGradientArena,
  AiNeuralArena,
  AiScatterArena,
} from './stages/AiVisualArena';

interface VisualStageProps {
  algorithm: AlgorithmDefinition;
  snapshot: StepSnapshot;
  totalSteps: number;
  currentStepIndex: number;
  isPlaying: boolean;
  speed: number;
  isLiveCustomMode: boolean;
  operationMode: OperationMode;
  operationToolbar?: React.ReactNode;
  onPlayPause: () => void;
  onStepForward: () => void;
  onStepBackward: () => void;
  onReset: () => void;
  onSeek: (stepIndex: number) => void;
  onSpeedChange: (speed: number) => void;
  binaryTarget?: number;
  onBinaryTargetChange?: (val: number) => void;
  onToggleWall?: (row: number, col: number) => void;
}

export const VisualStage: React.FC<VisualStageProps> = ({
  algorithm,
  snapshot,
  totalSteps,
  currentStepIndex,
  isPlaying,
  speed,
  isLiveCustomMode,
  operationMode,
  operationToolbar,
  onPlayPause,
  onStepForward,
  onStepBackward,
  onReset,
  onSeek,
  onSpeedChange,
  binaryTarget,
  onBinaryTargetChange,
  onToggleWall,
}) => {
  const activeVisualMode = snapshot.visualMode ?? algorithm.visualMode;
  const isAtStart = currentStepIndex === 0;
  const isAtEnd = currentStepIndex >= totalSteps - 1;

  const modeSuffix = isLiveCustomMode
    ? ' — Custom Run'
    : operationMode === 'insert'
      ? ' — Insertion'
      : operationMode === 'delete'
        ? ' — Deletion'
        : operationMode === 'traverse'
          ? ' — Traversal'
          : '';

  return (
    <section
      aria-label="Visual Algorithm Stage"
      className="flex min-h-0 flex-1 flex-col bg-[#0B1120] lg:w-[60%] lg:border-r lg:border-slate-800/90"
    >
      {/* Quiet Stage Metadata Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/70 px-5 py-3 lg:px-6">
        <div className="min-w-0">
          <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
            <h1 className="font-display text-lg font-bold tracking-tight text-slate-50">
              {algorithm.name}
              {modeSuffix}
            </h1>
            <span className="text-xs text-slate-400">
              {algorithm.category}
              <span className="mx-1.5 text-slate-600" aria-hidden="true">
                ·
              </span>
              <span className="font-mono tabular-nums text-slate-300">
                {algorithm.timeComplexity}
              </span>
              <span className="mx-1.5 text-slate-600" aria-hidden="true">
                ·
              </span>
              Space{' '}
              <span className="font-mono tabular-nums text-slate-300">
                {algorithm.spaceComplexity}
              </span>
            </span>
          </div>
        </div>

        {/* Live Tabular Counters & Binary Search Target Selector */}
        <div className="flex items-center gap-4 text-xs text-slate-400 tabular-nums">
          {algorithm.id === 'binary-search' &&
            !isLiveCustomMode &&
            onBinaryTargetChange &&
            binaryTarget !== undefined && (
              <div className="flex items-center gap-1.5 border-r border-slate-800 pr-4">
                <Search className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
                <label htmlFor="binary-target-input" className="text-slate-300 font-medium">
                  Target:
                </label>
                <input
                  id="binary-target-input"
                  type="number"
                  value={binaryTarget}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    if (!Number.isNaN(val)) onBinaryTargetChange(val);
                  }}
                  className="h-7 w-16 rounded-md border border-slate-700 bg-[#162033] px-2 font-mono text-xs text-amber-300 focus-visible:outline-2 focus-visible:outline-amber-400"
                />
              </div>
            )}

          <div className="flex items-center gap-3">
            <span>
              Step{' '}
              <strong className="font-mono font-semibold text-slate-100">
                {currentStepIndex + 1}
              </strong>
              <span className="text-slate-500">/{totalSteps}</span>
            </span>
            <span className="text-slate-700" aria-hidden="true">
              ·
            </span>
            <span>
              {algorithm.category === 'AI & Machine Learning'
                ? 'Evaluations'
                : 'Ops'}{' '}
              <strong className="font-mono font-semibold text-amber-300">
                {snapshot.comparisons}
              </strong>
            </span>
            {activeVisualMode === 'array' && (
              <>
                <span className="text-slate-700" aria-hidden="true">
                  ·
                </span>
                <span>
                  Swaps{' '}
                  <strong className="font-mono font-semibold text-rose-300">
                    {snapshot.swaps}
                  </strong>
                </span>
              </>
            )}
          </div>
        </div>
      </div>

      {operationToolbar}

      {/* Main Dynamic Animation Canvas */}
      <div className="relative flex flex-1 flex-col items-center justify-center overflow-auto px-4 py-5">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage:
              'radial-gradient(circle at 1px 1px, #94a3b8 1px, transparent 0)',
            backgroundSize: '28px 28px',
          }}
          aria-hidden="true"
        />

        <div className="relative z-10 flex w-full items-center justify-center">
          {activeVisualMode === 'array' && (
            <ArrayBoxArena
              algorithmId={algorithm.id}
              snapshot={snapshot}
              currentStepIndex={currentStepIndex}
              speed={speed}
            />
          )}

          {(activeVisualMode === 'graph' || activeVisualMode === 'tree') &&
            snapshot.graphState && (
              <GraphTreeArena graphState={snapshot.graphState} />
            )}

          {activeVisualMode === 'grid' && snapshot.gridState && (
            <GridWorldArena
              gridState={snapshot.gridState}
              onToggleWall={onToggleWall}
            />
          )}

          {activeVisualMode === 'dp-table' && snapshot.dpState && (
            <DpTableArena dpState={snapshot.dpState} />
          )}

          {activeVisualMode === 'ai-scatter' && snapshot.scatterState && (
            <AiScatterArena state={snapshot.scatterState} />
          )}

          {activeVisualMode === 'ai-gradient' && snapshot.gradientState && (
            <AiGradientArena state={snapshot.gradientState} />
          )}

          {activeVisualMode === 'ai-neural' && snapshot.neuralState && (
            <AiNeuralArena state={snapshot.neuralState} />
          )}
        </div>
      </div>

      {/* Contextual Dual-Coded Legend */}
      <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 border-t border-slate-800/70 bg-[#0D1425] px-4 py-2.5 text-xs text-slate-300">
        {activeVisualMode === 'array' && (
          <>
            <span className="inline-flex items-center gap-2">
              <span className="h-3 w-3 rounded-[4px] border border-[#334A70] bg-[#1D2B44]" aria-hidden="true" />
              Unsorted
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="h-3 w-3 rounded-[4px] border border-violet-400 bg-violet-600" aria-hidden="true" />
              Pivot / Key
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="h-3 w-3 rounded-[4px] border border-amber-200 bg-amber-400" aria-hidden="true" />
              Comparing
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="h-3 w-3 rounded-[4px] border border-rose-300 bg-rose-500" aria-hidden="true" />
              Swapping
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="inline-flex h-3.5 w-3.5 items-center justify-center rounded-[4px] border border-emerald-400 bg-emerald-600 text-white" aria-hidden="true">
                <Lock className="h-2 w-2" />
              </span>
              Locked / Sorted
            </span>
          </>
        )}

        {(activeVisualMode === 'graph' || activeVisualMode === 'tree') && (
          <>
            <span className="inline-flex items-center gap-2">
              <span className="h-3 w-3 rounded-full border border-[#3B5580] bg-[#1D2B44]" aria-hidden="true" />
              Unvisited
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="h-3 w-3 rounded-full border border-violet-300 bg-violet-600" aria-hidden="true" />
              Frontier / Root
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="h-3 w-3 rounded-full border border-amber-200 bg-amber-400" aria-hidden="true" />
              Active Focus
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="h-3 w-3 rounded-full border border-rose-300 bg-rose-500" aria-hidden="true" />
              Alert / Pruned
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="h-3 w-3 rounded-full border border-emerald-300 bg-emerald-600" aria-hidden="true" />
              Settled / Optimal
            </span>
          </>
        )}

        {activeVisualMode === 'grid' && (
          <>
            <span className="inline-flex items-center gap-2">
              <span className="h-3 w-3 rounded-[4px] border border-sky-300 bg-sky-600" aria-hidden="true" />
              Start
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="h-3 w-3 rounded-[4px] border border-amber-200 bg-amber-400" aria-hidden="true" />
              Current / Agent
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="h-3 w-3 rounded-[4px] border border-violet-400 bg-violet-600/50" aria-hidden="true" />
              Open Frontier / Learned Q
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="h-3 w-3 rounded-[4px] border border-emerald-300 bg-emerald-600" aria-hidden="true" />
              Goal / Optimal Path
            </span>
          </>
        )}

        {activeVisualMode === 'dp-table' && (
          <>
            <span className="inline-flex items-center gap-2">
              <span className="h-3 w-3 rounded-[4px] border border-amber-200 bg-amber-400" aria-hidden="true" />
              Computing Cell
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="h-3 w-3 rounded-[4px] border border-sky-300 bg-sky-600" aria-hidden="true" />
              Skip Source
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="h-3 w-3 rounded-[4px] border border-violet-300 bg-violet-600" aria-hidden="true" />
              Take Source
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="h-3 w-3 rounded-[4px] border border-emerald-300 bg-emerald-600" aria-hidden="true" />
              Optimal Backtrack
            </span>
          </>
        )}

        {(activeVisualMode === 'ai-scatter' ||
          activeVisualMode === 'ai-gradient' ||
          activeVisualMode === 'ai-neural') && (
          <>
            <span className="inline-flex items-center gap-2">
              <span className="h-3 w-3 rounded-full border border-amber-200 bg-amber-400" aria-hidden="true" />
              Forward / Active Weight
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="h-3 w-3 rounded-full border border-rose-300 bg-rose-500" aria-hidden="true" />
              Backprop Gradient
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="h-3 w-3 rounded-full border border-emerald-300 bg-emerald-500" aria-hidden="true" />
              Converged / Fit
            </span>
          </>
        )}
      </div>

      {/* Bottom Playback Controls Bar */}
      <div className="border-t border-slate-800/90 bg-[#0F172A] px-5 py-4 lg:px-6">
        <div className="mb-3.5 flex items-center gap-3">
          <label htmlFor="step-scrubber" className="sr-only">
            Timeline step position
          </label>
          <input
            id="step-scrubber"
            type="range"
            min={0}
            max={Math.max(0, totalSteps - 1)}
            value={currentStepIndex}
            onChange={(e) => onSeek(Number(e.target.value))}
            className="stage-slider w-full"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onReset}
              title="Reset to Step 1 (R)"
              aria-label="Reset animation"
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-700/80 bg-[#162033] text-slate-300 transition-colors hover:bg-slate-800 hover:text-white focus-visible:outline-2 focus-visible:outline-amber-400 cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onStepBackward}
              disabled={isAtStart}
              title="Step Backward (Left Arrow)"
              aria-label="Step backward"
              className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-slate-700/80 bg-[#162033] px-3 text-sm font-medium text-slate-200 transition-colors hover:bg-slate-800 hover:text-white disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-amber-400 whitespace-nowrap cursor-pointer"
            >
              <SkipBack className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Back</span>
            </button>

            <button
              type="button"
              onClick={onPlayPause}
              title={isPlaying ? 'Pause (Space)' : 'Play (Space)'}
              aria-label={isPlaying ? 'Pause animation' : 'Play animation'}
              className="inline-flex h-10 min-w-[104px] items-center justify-center gap-2 rounded-lg bg-amber-500 px-4 text-sm font-semibold text-slate-950 transition-colors hover:bg-amber-400 active:translate-y-[1px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 whitespace-nowrap cursor-pointer"
            >
              {isPlaying ? (
                <>
                  <Pause className="h-4 w-4 fill-current" aria-hidden="true" />
                  Pause
                </>
              ) : (
                <>
                  <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                  {isAtEnd ? 'Replay' : 'Play'}
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onStepForward}
              disabled={isAtEnd}
              title="Step Forward (Right Arrow)"
              aria-label="Step forward"
              className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-slate-700/80 bg-[#162033] px-3 text-sm font-medium text-slate-200 transition-colors hover:bg-slate-800 hover:text-white disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-amber-400 whitespace-nowrap cursor-pointer"
            >
              <span className="hidden sm:inline">Next</span>
              <SkipForward className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 text-xs font-medium text-slate-300 whitespace-nowrap">
              <Gauge className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
              <label htmlFor="speed-slider">Speed:</label>
              <span className="w-9 font-mono font-semibold tabular-nums text-amber-300">
                {speed.toFixed(1)}x
              </span>
            </div>
            <div className="flex flex-col">
              <input
                id="speed-slider"
                type="range"
                min={0.5}
                max={2.0}
                step={0.25}
                value={speed}
                onChange={(e) => onSpeedChange(Number(e.target.value))}
                className="stage-slider w-28 sm:w-36"
              />
              <div className="mt-1 flex justify-between font-mono text-[10px] tabular-nums text-slate-500">
                <span>0.5x</span>
                <span>1.0x</span>
                <span>2.0x</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
