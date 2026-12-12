import React, { useEffect, useState } from 'react';
import { Shuffle, Check, ChevronDown } from 'lucide-react';
import { ALGORITHM_GROUPS, LANGUAGES } from '../data/algorithmCode';
import { AlgorithmId, LanguageId } from '../types/dsa';

interface TopControlBarProps {
  algorithmId: AlgorithmId;
  languageId: LanguageId;
  arrayValues: number[];
  supportsCustomArray: boolean;
  onAlgorithmChange: (id: AlgorithmId) => void;
  onLanguageChange: (id: LanguageId) => void;
  onApplyArray: (values: number[]) => void;
  onRandomize: () => void;
}

export const TopControlBar: React.FC<TopControlBarProps> = ({
  algorithmId,
  languageId,
  arrayValues,
  supportsCustomArray,
  onAlgorithmChange,
  onLanguageChange,
  onApplyArray,
  onRandomize,
}) => {
  const [inputText, setInputText] = useState(arrayValues.join(', '));
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    setInputText(arrayValues.join(', '));
    setErrorMsg(null);
  }, [arrayValues]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = inputText.replace(/[[\]]/g, '').trim();
    if (!cleaned) {
      setErrorMsg('Enter 3 to 10 numbers');
      return;
    }

    const parts = cleaned
      .split(/[\s,]+/)
      .map((s) => s.trim())
      .filter(Boolean);

    if (parts.length < 3 || parts.length > 10) {
      setErrorMsg('Use between 3 and 10 numbers');
      return;
    }

    const parsed: number[] = [];
    for (const part of parts) {
      if (!/^-?\d+$/.test(part)) {
        setErrorMsg(`"${part}" is not a valid integer`);
        return;
      }
      const num = Number(part);
      if (num < -99 || num > 999) {
        setErrorMsg('Numbers must be between -99 and 999');
        return;
      }
      parsed.push(num);
    }

    setErrorMsg(null);
    onApplyArray(parsed);
  };

  return (
    <header className="relative z-30 border-b border-slate-800/90 bg-[#0F172A] px-4 py-3 lg:px-6">
      <div className="mx-auto flex flex-wrap items-center justify-between gap-3 lg:flex-nowrap lg:gap-6">
        {/* Single-Line Brand Wordmark */}
        <div className="flex items-center gap-2.5 shrink-0">
          <div
            className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500 text-slate-950 font-mono text-sm font-bold shadow-[0_3px_0_0_#b45309]"
            aria-hidden="true"
          >
            AS
          </div>
          <span className="font-display text-lg font-bold tracking-tight text-slate-50 whitespace-nowrap shrink-0">
            AlgoStage
          </span>
        </div>

        {/* Workspace Controls */}
        <div className="flex flex-1 flex-wrap items-center justify-end gap-2.5 lg:flex-nowrap lg:gap-3">
          {/* Categorized Algorithm Selector (Core DSA / Advanced DSA / AI & ML) */}
          <div className="relative shrink-0">
            <label htmlFor="algo-select" className="sr-only">
              Select Algorithm
            </label>
            <select
              id="algo-select"
              value={algorithmId}
              onChange={(e) => onAlgorithmChange(e.target.value as AlgorithmId)}
              className="h-10 max-w-[260px] appearance-none rounded-lg border border-slate-700/80 bg-[#162033] pl-3.5 pr-9 text-sm font-medium text-slate-100 transition-colors hover:border-slate-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400 cursor-pointer"
            >
              {ALGORITHM_GROUPS.map((group) => (
                <optgroup
                  key={group.category}
                  label={group.category}
                  className="bg-[#0F172A] text-amber-300 font-semibold"
                >
                  {group.items.map((algo) => (
                    <option key={algo.id} value={algo.id} className="bg-[#0F172A] text-slate-100 font-normal">
                      {algo.name}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
          </div>

          {/* Language Selector */}
          <div className="relative shrink-0">
            <label htmlFor="lang-select" className="sr-only">
              Programming Language
            </label>
            <select
              id="lang-select"
              value={languageId}
              onChange={(e) => onLanguageChange(e.target.value as LanguageId)}
              className="h-10 appearance-none rounded-lg border border-slate-700/80 bg-[#162033] pl-3.5 pr-8 text-sm font-medium text-slate-100 transition-colors hover:border-slate-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400 cursor-pointer"
            >
              {LANGUAGES.map((lang) => (
                <option key={lang.id} value={lang.id} className="bg-[#0F172A] text-slate-100">
                  {lang.label}
                </option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
          </div>

          {/* Custom Array Input Form (Active for Array / Tree / Heap algorithms or Live Run) */}
          <form onSubmit={handleSubmit} className="relative flex items-center gap-2">
            <div className="relative">
              <label htmlFor="custom-array-input" className="sr-only">
                Custom array values
              </label>
              <input
                id="custom-array-input"
                type="text"
                value={inputText}
                onChange={(e) => {
                  setInputText(e.target.value);
                  if (errorMsg) setErrorMsg(null);
                }}
                placeholder="45, 12, 89, 33, 7"
                title={
                  supportsCustomArray
                    ? 'Enter custom numbers (e.g. 45, 12, 89, 33, 7)'
                    : 'Custom numbers used in array & Live Code Studio'
                }
                aria-invalid={errorMsg ? 'true' : 'false'}
                className={`h-10 w-40 sm:w-48 rounded-lg border bg-[#0B1120] px-3 font-mono text-xs tabular-nums text-slate-100 placeholder:text-slate-500 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400 ${
                  errorMsg ? 'border-rose-500' : 'border-slate-700/80 hover:border-slate-600'
                }`}
              />
              {errorMsg && (
                <div
                  role="alert"
                  className="absolute left-0 top-[calc(100%+6px)] z-40 whitespace-nowrap rounded-md border border-rose-500/40 bg-[#1E1018] px-2.5 py-1 text-xs font-medium text-rose-300 shadow-lg"
                >
                  {errorMsg}
                </div>
              )}
            </div>
            <button
              type="submit"
              className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-slate-700 bg-[#162033] px-3 text-sm font-medium text-slate-100 transition-colors hover:bg-slate-800 hover:border-slate-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
              Apply
            </button>
          </form>

          {/* Randomize Boxes CTA */}
          <button
            type="button"
            onClick={onRandomize}
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-amber-500 px-3.5 text-sm font-semibold text-slate-950 transition-colors hover:bg-amber-400 active:translate-y-[1px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Shuffle className="h-4 w-4" aria-hidden="true" />
            Randomize Boxes
          </button>
        </div>
      </div>
    </header>
  );
};
