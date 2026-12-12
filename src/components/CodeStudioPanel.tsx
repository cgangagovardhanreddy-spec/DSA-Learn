import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  Code2,
  Copy,
  Play,
  RotateCcw,
  Terminal,
  AlertCircle,
} from 'lucide-react';
import {
  AlgorithmDefinition,
  LanguageId,
  LiveCodeLanguage,
  OperationCodeSpec,
} from '../types/dsa';

interface CodeStudioPanelProps {
  algorithm: AlgorithmDefinition;
  operationCodeSpec?: OperationCodeSpec | null;
  languageId: LanguageId;
  activeLine: number;
  customActiveLine?: number;
  codeMode: 'guided' | 'live';
  liveLanguage: LiveCodeLanguage;
  liveCode: string;
  liveError: string | null;
  onCodeModeChange: (mode: 'guided' | 'live') => void;
  onLiveLanguageChange: (lang: LiveCodeLanguage) => void;
  onLiveCodeChange: (code: string) => void;
  onRunLiveCode: () => void;
  onResetLiveTemplate: () => void;
}

interface CodeToken {
  text: string;
  type: 'keyword' | 'type' | 'function' | 'number' | 'operator' | 'comment' | 'plain';
}

const KEYWORDS = new Set([
  'def',
  'if',
  'elif',
  'else',
  'for',
  'while',
  'in',
  'return',
  'and',
  'or',
  'not',
  'break',
  'continue',
  'True',
  'False',
  'true',
  'false',
  'function',
  'const',
  'let',
  'var',
  'new',
  'null',
  'lambda',
]);

const TYPES = new Set([
  'void',
  'int',
  'bool',
  'boolean',
  'double',
  'vector',
  'Node',
  'Edge',
  'Pos',
  'Point',
  'Graph',
  'Grid',
  'Env',
  'Vec',
  'Mat',
  'List',
  'PriorityQueue',
  'UnionFind',
]);

const FUNCTIONS = new Set([
  'quick_sort',
  'quickSort',
  'partition',
  'merge_sort',
  'mergeSort',
  'merge',
  'shift_left',
  'shiftLeft',
  'bubble_sort',
  'bubbleSort',
  'insertion_sort',
  'insertionSort',
  'binary_search',
  'binarySearch',
  'heap_sort',
  'heapSort',
  'sift_down',
  'siftDown',
  'insert',
  'rotate_left',
  'rotate_right',
  'rotateLeft',
  'rotateRight',
  'dijkstra',
  'kruskal_mst',
  'kruskalMST',
  'knapsack',
  'a_star',
  'aStar',
  'minimax',
  'k_means',
  'kMeans',
  'gradient_descent',
  'gradientDescent',
  'train_step',
  'trainStep',
  'q_learning',
  'qLearning',
  'sigmoid',
  'swap',
  'range',
  'len',
  'max',
  'min',
  'heappop',
  'heappush',
]);

function tokenizeLine(line: string): CodeToken[] {
  // Handle line comments
  const commentIdx = Math.min(
    line.includes('//') ? line.indexOf('//') : Infinity,
    line.trimStart().startsWith('#') || line.includes('  #')
      ? line.indexOf('#')
      : Infinity
  );

  const codePart = commentIdx < Infinity ? line.slice(0, commentIdx) : line;
  const commentPart = commentIdx < Infinity ? line.slice(commentIdx) : '';

  const tokens: CodeToken[] = [];
  const regex =
    /(\b[A-Za-z_][A-Za-z0-9_]*\b|\b\d+(?:\.\d+)?\b|<=|>=|===|==|!=|&&|\|\||->|[=+\-*/<>!&]+|[^\w\s]+|\s+)/g;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(codePart)) !== null) {
    const text = match[0];
    if (/^\d/.test(text)) {
      tokens.push({ text, type: 'number' });
    } else if (KEYWORDS.has(text)) {
      tokens.push({ text, type: 'keyword' });
    } else if (TYPES.has(text)) {
      tokens.push({ text, type: 'type' });
    } else if (FUNCTIONS.has(text)) {
      tokens.push({ text, type: 'function' });
    } else if (/^(<=|>=|===|==|!=|&&|\|\||->|[=+\-*/<>!&]+)$/.test(text)) {
      tokens.push({ text, type: 'operator' });
    } else {
      tokens.push({ text, type: 'plain' });
    }
  }

  if (commentPart) {
    tokens.push({ text: commentPart, type: 'comment' });
  }

  return tokens;
}

const TOKEN_CLASSES: Record<CodeToken['type'], string> = {
  keyword: 'text-violet-300 font-medium',
  type: 'text-sky-300',
  function: 'text-amber-300',
  number: 'text-emerald-300',
  operator: 'text-rose-300',
  comment: 'text-slate-500 italic',
  plain: 'text-slate-200',
};

export const CodeStudioPanel: React.FC<CodeStudioPanelProps> = ({
  algorithm,
  operationCodeSpec,
  languageId,
  activeLine,
  customActiveLine,
  codeMode,
  liveLanguage,
  liveCode,
  liveError,
  onCodeModeChange,
  onLiveLanguageChange,
  onLiveCodeChange,
  onRunLiveCode,
  onResetLiveTemplate,
}) => {
  const [copied, setCopied] = useState(false);
  const activeLineRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const gutterRef = useRef<HTMLDivElement | null>(null);

  const guidedLines = operationCodeSpec
    ? operationCodeSpec.code[languageId]
    : algorithm.code[languageId];
  const filename = operationCodeSpec
    ? operationCodeSpec.filenames[languageId]
    : algorithm.filenames[languageId];
  const liveLines = liveCode.split('\n');

  useEffect(() => {
    if (codeMode === 'guided' && activeLineRef.current) {
      activeLineRef.current.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
  }, [activeLine, languageId, algorithm.id, codeMode]);

  const handleCopy = async () => {
    try {
      const text = codeMode === 'guided' ? guidedLines.join('\n') : liveCode;
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked
    }
  };

  const handleEditorScroll = () => {
    if (textareaRef.current && gutterRef.current) {
      gutterRef.current.scrollTop = textareaRef.current.scrollTop;
    }
  };

  const handleEditorKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault();
      onRunLiveCode();
      return;
    }

    // Tab inserts 4 spaces for effortless Python & JS coding
    if (e.key === 'Tab') {
      e.preventDefault();
      const el = e.currentTarget;
      const start = el.selectionStart;
      const end = el.selectionEnd;
      const updated = liveCode.slice(0, start) + '    ' + liveCode.slice(end);
      onLiveCodeChange(updated);
      window.requestAnimationFrame(() => {
        el.selectionStart = el.selectionEnd = start + 4;
      });
    }
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col border-b border-slate-800/90 bg-[#0D1425]">
      {/* Mode Switcher & Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 bg-[#0F172A] px-3.5 py-2">
        {/* Clean Interactive Segmented Control */}
        <div className="flex items-center gap-1 rounded-lg bg-[#0B1120] p-1 border border-slate-800">
          <button
            type="button"
            onClick={() => onCodeModeChange('guided')}
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
              codeMode === 'guided'
                ? 'bg-[#1E293B] text-slate-50 shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
            Guided Trace
          </button>
          <button
            type="button"
            onClick={() => onCodeModeChange('live')}
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
              codeMode === 'live'
                ? 'bg-amber-500 text-slate-950 font-semibold shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Terminal className="h-3.5 w-3.5" aria-hidden="true" />
            Write &amp; Run Live
          </button>
        </div>

        {/* Right Controls */}
        {codeMode === 'guided' ? (
          <div className="flex items-center gap-2.5">
            <span className="hidden sm:inline font-mono text-xs text-slate-400">
              {filename}
            </span>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex h-8 items-center gap-1.5 rounded-md border border-slate-700/80 bg-[#162033] px-2.5 text-xs font-medium text-slate-300 transition-colors hover:bg-slate-800 hover:text-white focus-visible:outline-2 focus-visible:outline-amber-400 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                  Copy
                </>
              )}
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            {/* Python / JS Toggle for Live Execution */}
            <div className="flex items-center rounded-md border border-slate-700/80 bg-[#0B1120] p-0.5 text-[11px] font-mono">
              <button
                type="button"
                onClick={() => onLiveLanguageChange('python')}
                className={`rounded px-2 py-0.5 transition-colors cursor-pointer ${
                  liveLanguage === 'python'
                    ? 'bg-slate-700 text-amber-300 font-semibold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Python
              </button>
              <button
                type="button"
                onClick={() => onLiveLanguageChange('javascript')}
                className={`rounded px-2 py-0.5 transition-colors cursor-pointer ${
                  liveLanguage === 'javascript'
                    ? 'bg-slate-700 text-amber-300 font-semibold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                JS
              </button>
            </div>

            <button
              type="button"
              onClick={onResetLiveTemplate}
              title="Reset starter code"
              className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-slate-700/80 bg-[#162033] text-slate-300 transition-colors hover:bg-slate-800 hover:text-white cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onRunLiveCode}
              title="Run code and animate visuals (Ctrl/Cmd + Enter)"
              className="inline-flex h-8 items-center gap-1.5 rounded-md bg-emerald-500 px-3 text-xs font-semibold text-slate-950 transition-colors hover:bg-emerald-400 active:translate-y-[1px] focus-visible:outline-2 focus-visible:outline-emerald-300 whitespace-nowrap cursor-pointer"
            >
              <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
              Run Live
            </button>
          </div>
        )}
      </div>

      {/* Mode 1: Guided Multi-Language Syntax Viewer */}
      {codeMode === 'guided' ? (
        <div className="custom-scrollbar flex-1 overflow-auto py-2.5 font-mono text-[13px] leading-6">
          {guidedLines.map((line, index) => {
            const lineNumber = index + 1;
            const isActive = lineNumber === activeLine;
            const tokens = tokenizeLine(line);

            return (
              <div
                key={`${algorithm.id}-${languageId}-${lineNumber}`}
                ref={isActive ? activeLineRef : null}
                className={`relative flex items-center px-3 transition-colors duration-150 ${
                  isActive
                    ? 'bg-amber-400/[0.14] text-slate-50'
                    : 'hover:bg-slate-800/35'
                }`}
              >
                <div className="mr-3 flex w-10 shrink-0 items-center justify-end gap-1.5 select-none">
                  <span className="flex w-3 items-center justify-center">
                    {isActive && (
                      <Play
                        className="h-2.5 w-2.5 fill-amber-400 text-amber-400"
                        aria-label="Executing line"
                      />
                    )}
                  </span>
                  <span
                    className={`w-5 text-right text-xs tabular-nums ${
                      isActive ? 'font-bold text-amber-300' : 'text-slate-600'
                    }`}
                  >
                    {lineNumber}
                  </span>
                </div>

                <pre className="whitespace-pre font-mono">
                  {tokens.length === 0 ? (
                    <span>&nbsp;</span>
                  ) : (
                    tokens.map((token, tIdx) => (
                      <span key={tIdx} className={TOKEN_CLASSES[token.type]}>
                        {token.text}
                      </span>
                    ))
                  )}
                </pre>
              </div>
            );
          })}
        </div>
      ) : (
        /* Mode 2: Interactive Live Code Editor with Active Line Gutter */
        <div className="flex min-h-0 flex-1 flex-col">
          {/* Quick Helper Hint Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/70 bg-[#0B1120] px-3.5 py-1.5 text-[11px] text-slate-400">
            <span>
              Live API:{' '}
              <code className="font-mono text-amber-300">viz.compare</code>
              {' · '}
              <code className="font-mono text-rose-300">viz.swap</code>
              {' · '}
              <code className="font-mono text-violet-300">viz.insert</code>
              {' · '}
              <code className="font-mono text-rose-300">viz.remove</code>
              {' · '}
              <code className="font-mono text-sky-300">viz.visit</code>
            </span>
            <span className="font-mono text-[10px] text-slate-500">Ctrl+Enter to run</span>
          </div>

          {/* Inline Error Diagnostic Banner */}
          {liveError && (
            <div
              role="alert"
              className="flex items-start gap-2 border-b border-rose-500/30 bg-rose-950/50 px-3.5 py-2 text-xs text-rose-200"
            >
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-400" aria-hidden="true" />
              <span className="font-mono leading-snug">{liveError}</span>
            </div>
          )}

          {/* Synchronized Gutter + Editable Textarea */}
          <div className="relative flex min-h-0 flex-1 overflow-hidden bg-[#0A101E]">
            <div
              ref={gutterRef}
              aria-hidden="true"
              className="w-12 shrink-0 overflow-hidden border-r border-slate-800/80 bg-[#0D1425] py-3 pr-2 text-right font-mono text-xs leading-6 select-none"
            >
              {liveLines.map((_, idx) => {
                const ln = idx + 1;
                const isRunning = customActiveLine === ln;
                return (
                  <div
                    key={ln}
                    className={`flex items-center justify-end gap-1 ${
                      isRunning ? 'font-bold text-amber-300' : 'text-slate-600'
                    }`}
                  >
                    {isRunning && (
                      <Play className="h-2.5 w-2.5 fill-amber-400 text-amber-400" />
                    )}
                    <span className="tabular-nums">{ln}</span>
                  </div>
                );
              })}
            </div>

            <textarea
              ref={textareaRef}
              value={liveCode}
              onChange={(e) => onLiveCodeChange(e.target.value)}
              onScroll={handleEditorScroll}
              onKeyDown={handleEditorKeyDown}
              spellCheck={false}
              aria-label="Live algorithm code editor"
              className="custom-scrollbar flex-1 resize-none bg-transparent p-3 font-mono text-[13px] leading-6 text-slate-100 outline-none selection:bg-amber-400/25"
            />
          </div>
        </div>
      )}
    </div>
  );
};
