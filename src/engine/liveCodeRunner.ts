import {
  BoxItem,
  BoxStatus,
  LiveCodeLanguage,
  PointerMarker,
  StepSnapshot,
} from '../types/dsa';
import {
  generateDijkstraSnapshots,
  generateKnapsackSnapshots,
  generateKruskalSnapshots,
  WeightedEdgeTuple,
} from './advancedDsaSnapshots';
import {
  generateAStarSnapshots,
  generateGradientDescentSnapshots,
  generateKMeansSnapshots,
  generateMinimaxSnapshots,
  generateNeuralBackpropSnapshots,
  generateQLearningSnapshots,
} from './aiSnapshots';

export interface LiveRunResult {
  ok: boolean;
  snapshots: StepSnapshot[];
  logs: string[];
  error?: string;
}

const MAX_TICKS = 3500;
const MAX_SNAPSHOTS = 320;

function convertPythonExpr(expr: string): string {
  let out = expr;

  // Convert f-strings: f"Hello {val}" -> `Hello ${val}`
  out = out.replace(/f"([^"]*)"/g, (_, inner: string) => {
    const template = inner.replace(/\{([^}]+)\}/g, '${$1}');
    return `\`${template}\``;
  });
  out = out.replace(/f'([^']*)'/g, (_, inner: string) => {
    const template = inner.replace(/\{([^}]+)\}/g, '${$1}');
    return `\`${template}\``;
  });

  // Floor division // (note: comments were already stripped before calling this)
  out = out.replace(
    /(\([^()]+\)|[A-Za-z0-9_.\[\]]+)\s*\/\/\s*(\([^()]+\)|[A-Za-z0-9_.\[\]]+)/g,
    'Math.floor(($1) / ($2))'
  );

  // len(x) -> (x).length
  out = out.replace(/\blen\s*\(([^)]+)\)/g, '($1).length');

  // Boolean / logical operators
  out = out
    .replace(/\bTrue\b/g, 'true')
    .replace(/\bFalse\b/g, 'false')
    .replace(/\bNone\b/g, 'null')
    .replace(/\band\b/g, '&&')
    .replace(/\bor\b/g, '||')
    .replace(/\bnot\s+/g, '!');

  // Convert simple Python tuples like ("A", "B", 4) inside edge lists to arrays ["A", "B", 4]
  out = out.replace(/\(\s*(["'][^"']+["']\s*,\s*["'][^"']+["']\s*,\s*-?\d+(?:\.\d+)?)\s*\)/g, '[$1]');

  return out;
}

function stripPythonComment(line: string): string {
  let inSingle = false;
  let inDouble = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === "'" && !inDouble) inSingle = !inSingle;
    else if (ch === '"' && !inSingle) inDouble = !inDouble;
    else if (ch === '#' && !inSingle && !inDouble) return line.slice(0, i);
  }
  return line;
}

function transpilePythonToJs(source: string): string {
  const rawLines = source.replace(/\r\n/g, '\n').split('\n');
  const outLines: string[] = [];
  const indentStack: number[] = [0];
  const declaredVarsStack: Set<string>[] = [new Set(['arr', 'viz', 'print'])];

  const isDeclared = (name: string) =>
    declaredVarsStack.some((scope) => scope.has(name));

  let insideMultilineBrackets = 0;

  for (let idx = 0; idx < rawLines.length; idx++) {
    const lineNo = idx + 1;
    const withoutComment = stripPythonComment(rawLines[idx]);
    const trimmed = withoutComment.trim();

    if (!trimmed) {
      continue;
    }

    // Inside multiline array literal (like edges = [\n ... \n])
    if (insideMultilineBrackets > 0) {
      const converted = convertPythonExpr(trimmed);
      outLines.push(converted);
      for (const ch of trimmed) {
        if (ch === '[') insideMultilineBrackets++;
        if (ch === ']') insideMultilineBrackets = Math.max(0, insideMultilineBrackets - 1);
      }
      continue;
    }

    const indent = withoutComment.match(/^(\s*)/)?.[1].replace(/\t/g, '    ').length ?? 0;

    // Close indented blocks when indentation drops
    while (indentStack.length > 1 && indent < indentStack[indentStack.length - 1]) {
      indentStack.pop();
      declaredVarsStack.pop();
      outLines.push('}');
    }

    // Track if this line opens a multiline '[' literal
    let openBrackets = 0;
    for (const ch of trimmed) {
      if (ch === '[') openBrackets++;
      if (ch === ']') openBrackets--;
    }

    // 1. def name(params):
    const defMatch = trimmed.match(/^def\s+([A-Za-z_]\w*)\s*\(([^)]*)\)\s*:$/);
    if (defMatch) {
      const [, fnName, paramsStr] = defMatch;
      const params = paramsStr
        .split(',')
        .map((p) => p.trim())
        .filter(Boolean);
      declaredVarsStack[declaredVarsStack.length - 1].add(fnName);
      outLines.push(`function ${fnName}(${params.join(', ')}) { __line(${lineNo}); __tick();`);
      indentStack.push(indent + 1);
      declaredVarsStack.push(new Set(params));
      continue;
    }

    // 2. for var in range(...):
    const forRangeMatch = trimmed.match(/^for\s+([A-Za-z_]\w*)\s+in\s+range\((.+)\)\s*:$/);
    if (forRangeMatch) {
      const [, iterVar, argsRaw] = forRangeMatch;
      const args = argsRaw.split(',').map((a) => convertPythonExpr(a.trim()));
      let loopHeader = '';
      if (args.length === 1) {
        loopHeader = `for (let ${iterVar} = 0; ${iterVar} < (${args[0]}); ${iterVar}++)`;
      } else if (args.length === 2) {
        loopHeader = `for (let ${iterVar} = (${args[0]}); ${iterVar} < (${args[1]}); ${iterVar}++)`;
      } else {
        const step = args[2];
        const cmp = step.trim().startsWith('-') ? '>' : '<';
        loopHeader = `for (let ${iterVar} = (${args[0]}); ${iterVar} ${cmp} (${args[1]}); ${iterVar} += (${step}))`;
      }
      outLines.push(`${loopHeader} { __line(${lineNo}); __tick();`);
      indentStack.push(indent + 1);
      declaredVarsStack.push(new Set([iterVar]));
      continue;
    }

    // 3. while cond:
    const whileMatch = trimmed.match(/^while\s+(.+)\s*:$/);
    if (whileMatch) {
      outLines.push(`while (${convertPythonExpr(whileMatch[1])}) { __line(${lineNo}); __tick();`);
      indentStack.push(indent + 1);
      declaredVarsStack.push(new Set());
      continue;
    }

    // 4. if / elif / else
    const ifMatch = trimmed.match(/^if\s+(.+)\s*:$/);
    if (ifMatch) {
      outLines.push(`__line(${lineNo}); if (${convertPythonExpr(ifMatch[1])}) {`);
      indentStack.push(indent + 1);
      declaredVarsStack.push(new Set());
      continue;
    }

    const elifMatch = trimmed.match(/^elif\s+(.+)\s*:$/);
    if (elifMatch) {
      outLines.push(`else if ((__line(${lineNo}), ${convertPythonExpr(elifMatch[1])})) {`);
      indentStack.push(indent + 1);
      declaredVarsStack.push(new Set());
      continue;
    }

    if (trimmed === 'else:') {
      outLines.push(`else { __line(${lineNo});`);
      indentStack.push(indent + 1);
      declaredVarsStack.push(new Set());
      continue;
    }

    // 5. Native Python array tuple swap: arr[a], arr[b] = arr[b], arr[a]
    const pySwapMatch = trimmed.match(
      /^arr\[(.+?)\]\s*,\s*arr\[(.+?)\]\s*=\s*arr\[(.+?)\]\s*,\s*arr\[(.+?)\]$/
    );
    if (pySwapMatch) {
      const idxA = convertPythonExpr(pySwapMatch[1]);
      const idxB = convertPythonExpr(pySwapMatch[2]);
      outLines.push(`__line(${lineNo}); viz.swap(${idxA}, ${idxB});`);
      continue;
    }

    // 6. return / break / continue
    if (/^(return\b|break$|continue$)/.test(trimmed)) {
      outLines.push(`__line(${lineNo}); ${convertPythonExpr(trimmed)};`);
      continue;
    }

    // 7. Simple variable assignment: x = expr (auto-declare with let if unseen)
    const assignMatch = trimmed.match(/^([A-Za-z_]\w*)\s*=\s*(?!=)(.+)$/);
    if (assignMatch) {
      const [, varName, rhs] = assignMatch;
      const convertedRhs = convertPythonExpr(rhs);
      if (!isDeclared(varName)) {
        declaredVarsStack[declaredVarsStack.length - 1].add(varName);
        if (openBrackets > 0) {
          insideMultilineBrackets = openBrackets;
          outLines.push(`__line(${lineNo}); let ${varName} = ${convertedRhs}`);
        } else {
          outLines.push(`__line(${lineNo}); let ${varName} = ${convertedRhs};`);
        }
      } else {
        if (openBrackets > 0) {
          insideMultilineBrackets = openBrackets;
          outLines.push(`__line(${lineNo}); ${varName} = ${convertedRhs}`);
        } else {
          outLines.push(`__line(${lineNo}); ${varName} = ${convertedRhs};`);
        }
      }
      continue;
    }

    // 8. General statement
    const converted = convertPythonExpr(trimmed);
    if (openBrackets > 0) {
      insideMultilineBrackets = openBrackets;
      outLines.push(`__line(${lineNo}); ${converted}`);
    } else {
      outLines.push(`__line(${lineNo}); ${converted};`);
    }
  }

  while (indentStack.length > 1) {
    indentStack.pop();
    outLines.push('}');
  }

  return outLines.join('\n');
}

function instrumentJavaScript(source: string): string {
  const lines = source.replace(/\r\n/g, '\n').split('\n');
  const out: string[] = [];
  let multilineBracketDepth = 0;

  for (let i = 0; i < lines.length; i++) {
    const lineNo = i + 1;
    const raw = lines[i];
    const trimmed = raw.trim();

    if (
      !trimmed ||
      trimmed.startsWith('//') ||
      trimmed.startsWith('/*') ||
      trimmed.startsWith('*')
    ) {
      out.push(raw);
      continue;
    }

    // Guard loops against infinite loops
    let processed = raw;
    if (/^\s*(for|while)\s*\(.*\)\s*\{/.test(processed)) {
      processed = processed.replace(/\{/, `{ __tick(); __line(${lineNo}); `);
      out.push(processed);
      continue;
    }

    // Intercept native JS destructuring swap: [arr[a], arr[b]] = [arr[b], arr[a]]
    const jsSwap = trimmed.match(
      /^\[\s*arr\[(.+?)\]\s*,\s*arr\[(.+?)\]\s*\]\s*=\s*\[\s*arr\[(.+?)\]\s*,\s*arr\[(.+?)\]\s*\];?$/
    );
    if (jsSwap) {
      out.push(`__line(${lineNo}); viz.swap(${jsSwap[1]}, ${jsSwap[2]});`);
      continue;
    }

    // Don't inject __line inside multiline array/object literals or closing/else lines
    const startsUnsafe =
      trimmed.startsWith('}') ||
      trimmed.startsWith('else') ||
      trimmed.startsWith('catch') ||
      trimmed.startsWith('finally') ||
      trimmed.startsWith(']') ||
      trimmed.startsWith(')');

    if (multilineBracketDepth === 0 && !startsUnsafe) {
      out.push(`__line(${lineNo}); ${processed}`);
    } else {
      out.push(processed);
    }

    // Track multiline '[' depth so array literals stay valid
    for (const ch of trimmed) {
      if (ch === '[') multilineBracketDepth++;
      if (ch === ']') multilineBracketDepth = Math.max(0, multilineBracketDepth - 1);
    }
  }

  return out.join('\n');
}

export function runLiveUserCode(params: {
  code: string;
  language: LiveCodeLanguage;
  initialArray: number[];
  astarWalls?: string[];
}): LiveRunResult {
  const { code, language, initialArray, astarWalls } = params;
  const boxes = initialArray.map((value, idx) => ({ id: `box-${idx}`, value }));
  const locked = new Set<number>();
  const snapshots: StepSnapshot[] = [];
  const logs: string[] = [];

  let currentLine = 1;
  let ticks = 0;
  let comparisons = 0;
  let swaps = 0;
  let activeRange: [number, number] | null = null;
  const delegated: { snapshots: StepSnapshot[] | null } = { snapshots: null };

  const buildArrayState = (overrides: [number, BoxStatus][] = []): BoxItem[] => {
    const map = new Map<number, BoxStatus>(overrides);
    return boxes.map((b, idx) => ({
      id: b.id,
      value: b.value,
      status: map.get(idx) ?? (locked.has(idx) ? 'sorted' : 'default'),
    }));
  };

  const recordArraySnap = (opts: {
    title: string;
    explanation: string;
    overrides?: [number, BoxStatus][];
    pointers?: PointerMarker[];
    swappedIds?: [string, string] | null;
    isComplete?: boolean;
  }) => {
    if (snapshots.length >= MAX_SNAPSHOTS) return;
    snapshots.push({
      stepIndex: snapshots.length,
      stepTitle: opts.title,
      visualMode: 'array',
      arrayState: buildArrayState(opts.overrides),
      pointers: opts.pointers ?? [],
      activeCodeLine: {
        python: currentLine,
        cpp: currentLine,
        java: currentLine,
        javascript: currentLine,
        c: currentLine,
      },
      customActiveLine: currentLine,
      mentorExplanation: opts.explanation,
      activeRange,
      swappedIds: opts.swappedIds ?? null,
      variables: {
        line: currentLine,
        comparisons,
        swaps,
      },
      comparisons,
      swaps,
      isComplete: opts.isComplete,
    });
  };

  // Initial snapshot before user code runs
  recordArraySnap({
    title: 'Live Run Started',
    explanation: `Executing your custom ${language === 'python' ? 'Python' : 'JavaScript'} code on [${initialArray.join(', ')}].`,
  });

  const __line = (n: number) => {
    currentLine = n;
  };

  const __tick = () => {
    ticks++;
    if (ticks > MAX_TICKS) {
      throw new Error('Loop limit exceeded (3,500 iterations). Check for an infinite loop.');
    }
  };

  const attachDelegated = (snaps: StepSnapshot[]) => {
    delegated.snapshots = snaps.map((s) => ({
      ...s,
      customActiveLine: currentLine,
    }));
  };

  const viz = {
    compare(i: number, j: number, msg?: string) {
      if (i < 0 || i >= boxes.length || j < 0 || j >= boxes.length) return;
      comparisons++;
      recordArraySnap({
        title: `Compare [${i}] (${boxes[i].value}) vs [${j}] (${boxes[j].value})`,
        explanation:
          msg ||
          `Comparing ${boxes[i].value} at index ${i} with ${boxes[j].value} at index ${j}.`,
        overrides: [
          [i, 'comparing'],
          [j, 'comparing'],
        ],
        pointers: [
          { index: i, label: `i=${i}`, tone: 'amber' },
          { index: j, label: `j=${j}`, tone: 'amber' },
        ],
      });
    },

    swap(i: number, j: number, msg?: string) {
      if (i < 0 || i >= boxes.length || j < 0 || j >= boxes.length || i === j) return;
      const valA = boxes[i].value;
      const valB = boxes[j].value;
      const idA = boxes[i].id;
      const idB = boxes[j].id;

      recordArraySnap({
        title: `Prepare Swap ${valA} ↔ ${valB}`,
        explanation: msg || `Swapping ${valA} (index ${i}) with ${valB} (index ${j}).`,
        overrides: [
          [i, 'swapping'],
          [j, 'swapping'],
        ],
        pointers: [
          { index: i, label: String(i), tone: 'rose' },
          { index: j, label: String(j), tone: 'rose' },
        ],
      });

      [boxes[i], boxes[j]] = [boxes[j], boxes[i]];
      swaps++;

      recordArraySnap({
        title: `Swapped ${valB} and ${valA}`,
        explanation: msg || `${valB} moved to index ${i} and ${valA} moved to index ${j}.`,
        overrides: [
          [i, 'swapping'],
          [j, 'swapping'],
        ],
        pointers: [
          { index: i, label: String(i), tone: 'rose' },
          { index: j, label: String(j), tone: 'rose' },
        ],
        swappedIds: [idA, idB],
      });
    },

    pivot(i: number, msg?: string) {
      if (i < 0 || i >= boxes.length) return;
      recordArraySnap({
        title: `Focus Pivot ${boxes[i].value}`,
        explanation: msg || `Selected ${boxes[i].value} at index ${i} as the active pivot/key.`,
        overrides: [[i, 'pivot']],
        pointers: [{ index: i, label: 'pivot', tone: 'violet' }],
      });
    },

    lock(i: number, msg?: string) {
      if (i < 0 || i >= boxes.length) return;
      locked.add(i);
      recordArraySnap({
        title: `Lock ${boxes[i].value} at Index ${i}`,
        explanation: msg || `${boxes[i].value} is locked in its final sorted slot at index ${i}.`,
        pointers: [{ index: i, label: 'locked', tone: 'emerald' }],
      });
    },

    range(low: number, high: number) {
      if (low <= high && low >= 0 && high < boxes.length) {
        activeRange = [low, high];
      } else {
        activeRange = null;
      }
    },

    note(msg: string) {
      recordArraySnap({
        title: 'Live Trace Note',
        explanation: String(msg),
      });
    },

    insert(index: number, value: number, msg?: string) {
      if (boxes.length >= 10) return;
      const idx = Math.max(0, Math.min(boxes.length, Math.floor(index)));
      const newBox = { id: `box-live-${Date.now()}-${boxes.length}`, value: Number(value) };
      boxes.splice(idx, 0, newBox);
      swaps++;
      recordArraySnap({
        title: `Insert ${value} at Index ${idx}`,
        explanation: msg || `Inserted box ${value} at index ${idx} (array length is now ${boxes.length}).`,
        overrides: [[idx, 'pivot']],
        pointers: [{ index: idx, label: 'inserted', tone: 'violet' }],
      });
    },

    remove(index: number, msg?: string) {
      if (boxes.length <= 1) return;
      const idx = Math.max(0, Math.min(boxes.length - 1, Math.floor(index)));
      const removed = boxes[idx].value;
      recordArraySnap({
        title: `Delete ${removed} at Index ${idx}`,
        explanation: msg || `Removing box ${removed} from index ${idx}.`,
        overrides: [[idx, 'swapping']],
        pointers: [{ index: idx, label: 'delete', tone: 'rose' }],
      });
      boxes.splice(idx, 1);
      swaps++;
      recordArraySnap({
        title: `Deleted ${removed} (Shifted Left)`,
        explanation: msg || `Compacted remaining ${boxes.length} boxes leftward.`,
      });
    },

    delete(index: number, msg?: string) {
      viz.remove(index, msg);
    },

    visit(index: number, msg?: string) {
      if (index < 0 || index >= boxes.length) return;
      comparisons++;
      recordArraySnap({
        title: `Traverse Visit [${index}] = ${boxes[index].value}`,
        explanation: msg || `Visited box[${index}] holding value ${boxes[index].value}.`,
        overrides: [[index, 'comparing']],
        pointers: [{ index, label: 'visit', tone: 'amber' }],
      });
    },

    // Advanced DSA & AI Live Delegation Helpers (JS camelCase + Python snake_case)
    runDijkstra(edges: WeightedEdgeTuple[], start = 'A', goal = 'F') {
      attachDelegated(generateDijkstraSnapshots(edges, start, goal));
    },
    run_dijkstra(edges: WeightedEdgeTuple[], start = 'A', goal = 'F') {
      attachDelegated(generateDijkstraSnapshots(edges, start, goal));
    },

    runKruskal(edges: WeightedEdgeTuple[]) {
      attachDelegated(generateKruskalSnapshots(edges));
    },
    run_kruskal(edges: WeightedEdgeTuple[]) {
      attachDelegated(generateKruskalSnapshots(edges));
    },

    runKnapsack(weights: number[], values: number[], capacity: number) {
      attachDelegated(generateKnapsackSnapshots(weights, values, capacity));
    },
    run_knapsack(weights: number[], values: number[], capacity: number) {
      attachDelegated(generateKnapsackSnapshots(weights, values, capacity));
    },

    runAStar(heuristicWeight = 1.0) {
      attachDelegated(generateAStarSnapshots(astarWalls, Number(heuristicWeight)));
    },
    run_astar(heuristicWeight = 1.0) {
      attachDelegated(generateAStarSnapshots(astarWalls, Number(heuristicWeight)));
    },

    runMinimax(leafScores: number[]) {
      attachDelegated(generateMinimaxSnapshots(leafScores));
    },
    run_minimax(leafScores: number[]) {
      attachDelegated(generateMinimaxSnapshots(leafScores));
    },

    runKMeans(k = 3, seed = 42) {
      attachDelegated(generateKMeansSnapshots(Number(k), Number(seed)));
    },
    run_kmeans(k = 3, seed = 42) {
      attachDelegated(generateKMeansSnapshots(Number(k), Number(seed)));
    },

    runGradientDescent(lr = 0.22, startWeight = -1.4, epochs = 10) {
      attachDelegated(
        generateGradientDescentSnapshots(Number(lr), Number(startWeight), Number(epochs))
      );
    },
    run_gradient_descent(lr = 0.22, startWeight = -1.4, epochs = 10) {
      attachDelegated(
        generateGradientDescentSnapshots(Number(lr), Number(startWeight), Number(epochs))
      );
    },

    runNeuralNet(lr = 0.75, target = 0.95, epochs = 4) {
      attachDelegated(
        generateNeuralBackpropSnapshots(Number(lr), Number(target), Number(epochs))
      );
    },
    run_neural_net(lr = 0.75, target = 0.95, epochs = 4) {
      attachDelegated(
        generateNeuralBackpropSnapshots(Number(lr), Number(target), Number(epochs))
      );
    },

    runQLearning(alpha = 0.6, gamma = 0.9) {
      attachDelegated(generateQLearningSnapshots(Number(alpha), Number(gamma)));
    },
    run_q_learning(alpha = 0.6, gamma = 0.9) {
      attachDelegated(generateQLearningSnapshots(Number(alpha), Number(gamma)));
    },
  };

  // Proxy array so even raw assignments (arr[i] = val) update the visual boxes live!
  const arrProxy = new Proxy(boxes, {
    get(target, prop) {
      if (prop === 'length') return target.length;
      if (typeof prop === 'string' && /^\d+$/.test(prop)) {
        const idx = Number(prop);
        return target[idx]?.value;
      }
      if (prop === Symbol.iterator) {
        return function* () {
          for (const b of target) yield b.value;
        };
      }
      return undefined;
    },
    set(target, prop, value) {
      if (typeof prop === 'string' && /^\d+$/.test(prop)) {
        const idx = Number(prop);
        if (idx >= 0 && idx < target.length && typeof value === 'number') {
          const oldVal = target[idx].value;
          target[idx] = { ...target[idx], value };
          swaps++;
          recordArraySnap({
            title: `Write arr[${idx}] = ${value}`,
            explanation: `Updated box at index ${idx} from ${oldVal} to ${value}.`,
            overrides: [[idx, 'swapping']],
            pointers: [{ index: idx, label: `arr[${idx}]`, tone: 'rose' }],
          });
          return true;
        }
      }
      return false;
    },
  });

  const print = (...args: unknown[]) => {
    const text = args.map((a) => String(a)).join(' ');
    logs.push(text);
    viz.note(`Console output: ${text}`);
  };

  try {
    const executableJs =
      language === 'python' ? transpilePythonToJs(code) : instrumentJavaScript(code);

    // Sandboxed execution shadowing sensitive browser globals
    const runner = new Function(
      'arr',
      'viz',
      'print',
      '__line',
      '__tick',
      'window',
      'document',
      'globalThis',
      'self',
      'fetch',
      'localStorage',
      'sessionStorage',
      `"use strict";\n${executableJs}`
    );

    runner(
      arrProxy,
      viz,
      print,
      __line,
      __tick,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined
    );

    if (delegated.snapshots && delegated.snapshots.length > 0) {
      return { ok: true, snapshots: delegated.snapshots, logs };
    }

    // Add final completion frame for array scripts
    recordArraySnap({
      title: 'Live Execution Finished!',
      explanation: `Your code finished in ${comparisons} comparison${comparisons === 1 ? '' : 's'} and ${swaps} swap${swaps === 1 ? '' : 's'}. Final array: [${boxes.map((b) => b.value).join(', ')}].`,
      isComplete: true,
    });

    return { ok: true, snapshots, logs };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return {
      ok: false,
      snapshots: [],
      logs,
      error: `Line ${currentLine}: ${message}`,
    };
  }
}
