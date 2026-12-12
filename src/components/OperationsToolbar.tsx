import React from 'react';
import {
  Play,
  Plus,
  Trash2,
  Compass,
  Sparkles,
  ChevronDown,
  CheckCircle2,
} from 'lucide-react';
import { AlgorithmDefinition, OperationMode, TraversalKind } from '../types/dsa';
import { getTraversalOptionsForAlgorithm } from '../data/operationCode';

interface OperationsToolbarProps {
  algorithm: AlgorithmDefinition;
  operationMode: OperationMode;
  arrayValues: number[];
  insertValue: number;
  insertIndex: number;
  deleteTarget: number;
  traversalKind: TraversalKind;
  onModeChange: (mode: OperationMode) => void;
  onInsertValueChange: (val: number) => void;
  onInsertIndexChange: (idx: number) => void;
  onDeleteTargetChange: (target: number) => void;
  onTraversalKindChange: (kind: TraversalKind) => void;
  onTriggerOperation: () => void;
  onCommitMutation?: () => void;
}

export const OperationsToolbar: React.FC<OperationsToolbarProps> = ({
  algorithm,
  operationMode,
  arrayValues,
  insertValue,
  insertIndex,
  deleteTarget,
  traversalKind,
  onModeChange,
  onInsertValueChange,
  onInsertIndexChange,
  onDeleteTargetChange,
  onTraversalKindChange,
  onTriggerOperation,
  onCommitMutation,
}) => {
  const traversalOptions = getTraversalOptionsForAlgorithm(algorithm.id);
  const isArrayAlgo =
    algorithm.visualMode === 'array' && algorithm.supportsCustomArray;
  const isAvl = algorithm.id === 'avl-tree';
  const isHeap = algorithm.id === 'heap-sort';
  const isGraph = algorithm.id === 'dijkstra' || algorithm.id === 'kruskal-mst';
  const isKnapsack = algorithm.id === 'knapsack-dp';

  const canCommitToArray =
    (isArrayAlgo || isAvl || isHeap) &&
    (operationMode === 'insert' || operationMode === 'delete');

  const sortedForBinary =
    algorithm.id === 'binary-search'
      ? [...arrayValues].sort((a, b) => a - b)
      : arrayValues;

  return (
    <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-slate-800/70 bg-[#0D1425] px-5 py-2 lg:px-6">
      {/* 4-Way Segmented Operation Tabs */}
      <div
        role="tablist"
        aria-label="Algorithm and Data Structure Operations"
        className="flex items-center gap-1 rounded-lg border border-slate-800 bg-[#0B1120] p-1"
      >
        {(
          [
            { id: 'algorithm', label: 'Algorithm', Icon: Sparkles },
            { id: 'insert', label: 'Insert', Icon: Plus },
            { id: 'delete', label: 'Delete', Icon: Trash2 },
            { id: 'traverse', label: 'Traverse', Icon: Compass },
          ] as const
        ).map(({ id, label, Icon }) => {
          const active = operationMode === id;
          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onModeChange(id)}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                active
                  ? id === 'insert'
                    ? 'bg-violet-600 text-white font-semibold'
                    : id === 'delete'
                      ? 'bg-rose-600 text-white font-semibold'
                      : id === 'traverse'
                        ? 'bg-sky-600 text-white font-semibold'
                        : 'bg-[#1E293B] text-slate-50 font-semibold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              {label}
            </button>
          );
        })}
      </div>

      {/* Contextual Operation Inputs */}
      <div className="flex flex-wrap items-center gap-2">
        {operationMode === 'algorithm' && (
          <span className="text-xs text-slate-400">
            Select <strong className="text-slate-200">Insert</strong>,{' '}
            <strong className="text-slate-200">Delete</strong>, or{' '}
            <strong className="text-slate-200">Traverse</strong> to animate structure operations live
          </span>
        )}

        {operationMode === 'insert' && (
          <>
            <label className="inline-flex items-center gap-1.5 text-xs text-slate-300">
              <span>{isGraph ? 'Weight' : 'Value'}</span>
              <input
                type="number"
                min={-99}
                max={999}
                value={insertValue}
                onChange={(e) => onInsertValueChange(Number(e.target.value))}
                className="h-8 w-16 rounded-md border border-slate-700 bg-[#0B1120] px-2 font-mono text-xs tabular-nums text-violet-300 focus-visible:outline-2 focus-visible:outline-violet-400"
              />
            </label>

            {isArrayAlgo && (
              <label className="inline-flex items-center gap-1.5 text-xs text-slate-300">
                <span>Index</span>
                <input
                  type="number"
                  min={0}
                  max={arrayValues.length}
                  value={Math.min(insertIndex, arrayValues.length)}
                  onChange={(e) => onInsertIndexChange(Number(e.target.value))}
                  className="h-8 w-14 rounded-md border border-slate-700 bg-[#0B1120] px-2 font-mono text-xs tabular-nums text-slate-100 focus-visible:outline-2 focus-visible:outline-violet-400"
                />
              </label>
            )}

            <button
              type="button"
              onClick={onTriggerOperation}
              className="inline-flex h-8 items-center gap-1.5 rounded-md bg-violet-600 px-3 text-xs font-semibold text-white transition-colors hover:bg-violet-500 whitespace-nowrap cursor-pointer"
            >
              <Play className="h-3 w-3 fill-current" aria-hidden="true" />
              Animate Insert
            </button>

            {canCommitToArray && onCommitMutation && arrayValues.length < 10 && (
              <button
                type="button"
                onClick={onCommitMutation}
                title="Save this inserted value permanently into the array"
                className="inline-flex h-8 items-center gap-1 rounded-md border border-emerald-500/40 bg-emerald-500/10 px-2.5 text-xs font-medium text-emerald-300 transition-colors hover:bg-emerald-500/20 whitespace-nowrap cursor-pointer"
              >
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                Save to Data
              </button>
            )}
          </>
        )}

        {operationMode === 'delete' && (
          <>
            {isArrayAlgo && (
              <div className="relative">
                <select
                  aria-label="Select index to delete"
                  value={Math.min(deleteTarget, sortedForBinary.length - 1)}
                  onChange={(e) => onDeleteTargetChange(Number(e.target.value))}
                  className="h-8 appearance-none rounded-md border border-slate-700 bg-[#0B1120] pl-2.5 pr-7 font-mono text-xs text-rose-300 focus-visible:outline-2 focus-visible:outline-rose-400 cursor-pointer"
                >
                  {sortedForBinary.map((val, idx) => (
                    <option key={idx} value={idx} className="bg-[#0F172A] text-slate-100">
                      [{idx}] = {val}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              </div>
            )}

            {isAvl && (
              <div className="relative">
                <select
                  aria-label="Select AVL node value to delete"
                  value={
                    arrayValues.includes(deleteTarget)
                      ? deleteTarget
                      : arrayValues[0]
                  }
                  onChange={(e) => onDeleteTargetChange(Number(e.target.value))}
                  className="h-8 appearance-none rounded-md border border-slate-700 bg-[#0B1120] pl-2.5 pr-7 font-mono text-xs text-rose-300 cursor-pointer"
                >
                  {Array.from(new Set(arrayValues)).slice(0, 7).map((val) => (
                    <option key={val} value={val} className="bg-[#0F172A] text-slate-100">
                      Node {val}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              </div>
            )}

            {isGraph && (
              <div className="relative">
                <select
                  aria-label="Select vertex to delete"
                  value={Math.min(deleteTarget, 5)}
                  onChange={(e) => onDeleteTargetChange(Number(e.target.value))}
                  className="h-8 appearance-none rounded-md border border-slate-700 bg-[#0B1120] pl-2.5 pr-7 font-mono text-xs text-rose-300 cursor-pointer"
                >
                  {['A', 'B', 'C', 'D', 'E', 'F'].map((label, idx) => (
                    <option key={label} value={idx} className="bg-[#0F172A] text-slate-100">
                      Vertex {label}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              </div>
            )}

            {isKnapsack && (
              <div className="relative">
                <select
                  aria-label="Select item to delete"
                  value={Math.min(deleteTarget, 3)}
                  onChange={(e) => onDeleteTargetChange(Number(e.target.value))}
                  className="h-8 appearance-none rounded-md border border-slate-700 bg-[#0B1120] pl-2.5 pr-7 font-mono text-xs text-rose-300 cursor-pointer"
                >
                  {[0, 1, 2, 3].map((idx) => (
                    <option key={idx} value={idx} className="bg-[#0F172A] text-slate-100">
                      Item {idx + 1}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              </div>
            )}

            {isHeap && (
              <span className="font-mono text-xs text-rose-300">
                Extract-Max (Root)
              </span>
            )}

            <button
              type="button"
              onClick={onTriggerOperation}
              className="inline-flex h-8 items-center gap-1.5 rounded-md bg-rose-600 px-3 text-xs font-semibold text-white transition-colors hover:bg-rose-500 whitespace-nowrap cursor-pointer"
            >
              <Play className="h-3 w-3 fill-current" aria-hidden="true" />
              Animate Delete
            </button>

            {canCommitToArray && onCommitMutation && arrayValues.length > 3 && (
              <button
                type="button"
                onClick={onCommitMutation}
                title="Permanently remove this item from the working array"
                className="inline-flex h-8 items-center gap-1 rounded-md border border-rose-500/40 bg-rose-500/10 px-2.5 text-xs font-medium text-rose-200 transition-colors hover:bg-rose-500/20 whitespace-nowrap cursor-pointer"
              >
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                Save Removal
              </button>
            )}
          </>
        )}

        {operationMode === 'traverse' && (
          <>
            <div className="relative">
              <select
                aria-label="Select traversal order"
                value={traversalKind}
                onChange={(e) => onTraversalKindChange(e.target.value as TraversalKind)}
                className="h-8 appearance-none rounded-md border border-slate-700 bg-[#0B1120] pl-2.5 pr-7 text-xs font-medium text-sky-300 focus-visible:outline-2 focus-visible:outline-sky-400 cursor-pointer"
              >
                {traversalOptions.map((opt) => (
                  <option key={opt.id} value={opt.id} className="bg-[#0F172A] text-slate-100">
                    {opt.label}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            </div>

            <button
              type="button"
              onClick={onTriggerOperation}
              className="inline-flex h-8 items-center gap-1.5 rounded-md bg-sky-600 px-3 text-xs font-semibold text-white transition-colors hover:bg-sky-500 whitespace-nowrap cursor-pointer"
            >
              <Play className="h-3 w-3 fill-current" aria-hidden="true" />
              Animate Traverse
            </button>
          </>
        )}
      </div>
    </div>
  );
};
