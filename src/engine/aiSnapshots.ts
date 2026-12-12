import {
  GridCellState,
  LanguageId,
  NeuralEdge,
  NeuralNode,
  NodeStatus,
  ScatterCentroid,
  ScatterPoint,
  StepSnapshot,
  VisualEdge,
  VisualNode,
} from '../types/dsa';

function allLangs(pythonLine: number, cStyleLine: number): Record<LanguageId, number> {
  return {
    python: pythonLine,
    cpp: cStyleLine,
    java: cStyleLine,
    javascript: cStyleLine,
    c: cStyleLine,
  };
}

function sameLine(line: number): Record<LanguageId, number> {
  return {
    python: line,
    cpp: line,
    java: line,
    javascript: line,
    c: line,
  };
}

// ============================================================================
// 1. A* HEURISTIC PATHFINDING (Interactive 2D Maze Grid)
// ============================================================================
export const DEFAULT_ASTAR_WALLS: string[] = [
  '0,3',
  '1,3',
  '2,3',
  '3,3',
  '2,5',
  '3,5',
  '4,5',
  '5,2',
  '4,2',
];

export function generateAStarSnapshots(
  wallsList: string[] = DEFAULT_ASTAR_WALLS,
  heuristicWeight = 1.0
): StepSnapshot[] {
  const rows = 6;
  const cols = 8;
  const start = { row: 2, col: 0 };
  const goal = { row: 2, col: 7 };
  const wallSet = new Set(wallsList);
  wallSet.delete(`${start.row},${start.col}`);
  wallSet.delete(`${goal.row},${goal.col}`);

  const key = (r: number, c: number) => `${r},${c}`;
  const manhattan = (r: number, c: number) =>
    Math.abs(r - goal.row) + Math.abs(c - goal.col);

  const gScore = new Map<string, number>([[key(start.row, start.col), 0]]);
  const fScore = new Map<string, number>([
    [key(start.row, start.col), manhattan(start.row, start.col) * heuristicWeight],
  ]);
  const cameFrom = new Map<string, string>();
  const openSet = new Set<string>([key(start.row, start.col)]);
  const closedSet = new Set<string>();

  const snapshots: StepSnapshot[] = [];
  let expanded = 0;

  const makeGrid = (currentKey?: string, pathSet?: Set<string>): GridCellState[] => {
    const cells: GridCellState[] = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const k = key(r, c);
        const h = manhattan(r, c);
        const g = gScore.get(k);
        const f = fScore.get(k);

        let kind: GridCellState['kind'] = 'empty';
        if (wallSet.has(k)) kind = 'wall';
        else if (r === start.row && c === start.col) kind = 'start';
        else if (r === goal.row && c === goal.col) kind = 'goal';
        else if (pathSet?.has(k)) kind = 'path';
        else if (k === currentKey) kind = 'current';
        else if (closedSet.has(k)) kind = 'closed';
        else if (openSet.has(k)) kind = 'open';

        cells.push({
          row: r,
          col: c,
          kind,
          g,
          h,
          f: f !== undefined ? Number(f.toFixed(1)) : undefined,
        });
      }
    }
    return cells;
  };

  const pushSnap = (params: {
    title: string;
    explanation: string;
    line: Record<LanguageId, number>;
    currentKey?: string;
    pathSet?: Set<string>;
    variables?: Record<string, string | number>;
    isComplete?: boolean;
  }) => {
    snapshots.push({
      stepIndex: snapshots.length,
      stepTitle: params.title,
      visualMode: 'grid',
      arrayState: [],
      pointers: [],
      activeCodeLine: params.line,
      mentorExplanation: params.explanation,
      variables: params.variables,
      comparisons: expanded,
      swaps: 0,
      isComplete: params.isComplete,
      gridState: {
        rows,
        cols,
        cells: makeGrid(params.currentKey, params.pathSet),
        interactiveWalls: true,
      },
    });
  };

  pushSnap({
    title: 'Initialize A* Heuristic Search',
    explanation: `A* ranks frontier tiles by f(n) = g(n) + ${heuristicWeight}·h(n), where g is steps taken so far and h is Manhattan distance to the goal. Tip: click any grid tile to draw or erase walls!`,
    line: sameLine(2),
    currentKey: key(start.row, start.col),
    variables: { weight: heuristicWeight, openSet: 1, expanded: 0 },
  });

  const dirs = [
    [-1, 0],
    [1, 0],
    [0, 1],
    [0, -1],
  ];

  let found = false;
  let guard = 0;

  while (openSet.size > 0 && guard < 120) {
    guard++;
    let bestKey = '';
    let bestF = Infinity;
    for (const k of openSet) {
      const f = fScore.get(k) ?? Infinity;
      if (f < bestF) {
        bestF = f;
        bestKey = k;
      }
    }

    openSet.delete(bestKey);
    closedSet.add(bestKey);
    expanded++;
    const [cr, cc] = bestKey.split(',').map(Number);

    if (cr === goal.row && cc === goal.col) {
      found = true;
      break;
    }

    let updatedAny = false;
    for (const [dr, dc] of dirs) {
      const nr = cr + dr;
      const nc = cc + dc;
      if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;
      const nk = key(nr, nc);
      if (wallSet.has(nk) || closedSet.has(nk)) continue;

      const tentativeG = (gScore.get(bestKey) ?? 0) + 1;
      if (tentativeG < (gScore.get(nk) ?? Infinity)) {
        cameFrom.set(nk, bestKey);
        gScore.set(nk, tentativeG);
        fScore.set(nk, tentativeG + manhattan(nr, nc) * heuristicWeight);
        openSet.add(nk);
        updatedAny = true;
      }
    }

    pushSnap({
      title: `Expand Tile (${cr}, ${cc}) — Lowest f = ${bestF.toFixed(1)}`,
      explanation: updatedAny
        ? `Popped (${cr},${cc}) with lowest f=${bestF.toFixed(1)} (g=${gScore.get(bestKey)}, h=${manhattan(cr, cc)}) and scored its unvisited neighbors into the open frontier.`
        : `Popped (${cr},${cc}) with f=${bestF.toFixed(1)}. All adjacent tiles are either walls or already explored.`,
      line: updatedAny ? sameLine(12) : sameLine(5),
      currentKey: bestKey,
      variables: {
        current: `(${cr},${cc})`,
        g: gScore.get(bestKey) ?? 0,
        h: manhattan(cr, cc),
        f: Number(bestF.toFixed(1)),
        open: openSet.size,
      },
    });
  }

  if (found) {
    const pathSet = new Set<string>();
    let cur: string | undefined = key(goal.row, goal.col);
    let length = 0;
    while (cur) {
      pathSet.add(cur);
      cur = cameFrom.get(cur);
      length++;
    }
    pushSnap({
      title: `Goal Reached! Optimal Path Length = ${length - 1}`,
      explanation: `A* reached the goal in ${length - 1} steps after exploring only ${expanded} tiles — far fewer than blind Breadth-First Search!`,
      line: sameLine(7),
      pathSet,
      variables: { pathSteps: length - 1, tilesExplored: expanded, weight: heuristicWeight },
      isComplete: true,
    });
  } else {
    pushSnap({
      title: 'No Path Possible (Blocked by Walls)',
      explanation: `The open frontier ran empty after exploring ${expanded} tiles. Click a wall tile to open a corridor and re-run A*!`,
      line: sameLine(4),
      variables: { tilesExplored: expanded, status: 'Blocked' },
      isComplete: true,
    });
  }

  return snapshots;
}

// ============================================================================
// 2. MINIMAX WITH ALPHA-BETA PRUNING (Game AI Search Tree)
// ============================================================================
export function generateMinimaxSnapshots(
  leafValues: number[] = [3, 5, 6, 9, 1, 2, 0, -1]
): StepSnapshot[] {
  const leaves = leafValues.length >= 8 ? leafValues.slice(0, 8) : [3, 5, 6, 9, 1, 2, 0, -1];

  // Binary game tree of depth 3: root(MAX) -> L,R(MIN) -> LL,LR,RL,RR(MAX) -> 8 leaves
  interface TreeMeta {
    id: string;
    x: number;
    y: number;
    role: 'MAX' | 'MIN' | 'LEAF';
    children: string[];
    leafScore?: number;
  }

  const meta: Record<string, TreeMeta> = {
    R: { id: 'R', x: 50, y: 12, role: 'MAX', children: ['A', 'B'] },
    A: { id: 'A', x: 26, y: 36, role: 'MIN', children: ['A1', 'A2'] },
    B: { id: 'B', x: 74, y: 36, role: 'MIN', children: ['B1', 'B2'] },
    A1: { id: 'A1', x: 14, y: 62, role: 'MAX', children: ['L0', 'L1'] },
    A2: { id: 'A2', x: 38, y: 62, role: 'MAX', children: ['L2', 'L3'] },
    B1: { id: 'B1', x: 62, y: 62, role: 'MAX', children: ['L4', 'L5'] },
    B2: { id: 'B2', x: 86, y: 62, role: 'MAX', children: ['L6', 'L7'] },
    L0: { id: 'L0', x: 8, y: 86, role: 'LEAF', children: [], leafScore: leaves[0] },
    L1: { id: 'L1', x: 20, y: 86, role: 'LEAF', children: [], leafScore: leaves[1] },
    L2: { id: 'L2', x: 32, y: 86, role: 'LEAF', children: [], leafScore: leaves[2] },
    L3: { id: 'L3', x: 44, y: 86, role: 'LEAF', children: [], leafScore: leaves[3] },
    L4: { id: 'L4', x: 56, y: 86, role: 'LEAF', children: [], leafScore: leaves[4] },
    L5: { id: 'L5', x: 68, y: 86, role: 'LEAF', children: [], leafScore: leaves[5] },
    L6: { id: 'L6', x: 80, y: 86, role: 'LEAF', children: [], leafScore: leaves[6] },
    L7: { id: 'L7', x: 92, y: 86, role: 'LEAF', children: [], leafScore: leaves[7] },
  };

  const nodeValue = new Map<string, number>();
  const prunedNodes = new Set<string>();
  const visitedNodes = new Set<string>();
  const snapshots: StepSnapshot[] = [];
  let evaluations = 0;
  let pruneCount = 0;

  const markPrunedSubtree = (id: string) => {
    prunedNodes.add(id);
    for (const ch of meta[id].children) markPrunedSubtree(ch);
  };

  const fmtBound = (n: number) => (n === Infinity ? '+∞' : n === -Infinity ? '-∞' : String(n));

  const pushSnap = (params: {
    title: string;
    explanation: string;
    line: Record<LanguageId, number>;
    activeId?: string;
    alpha: number;
    beta: number;
    isComplete?: boolean;
  }) => {
    const nodes: VisualNode[] = Object.values(meta).map((m) => {
      let status: NodeStatus = 'default';
      if (prunedNodes.has(m.id)) status = 'pruned';
      else if (m.id === params.activeId) status = 'active';
      else if (visitedNodes.has(m.id)) status = 'visited';

      const val = m.role === 'LEAF' ? m.leafScore : nodeValue.get(m.id);
      return {
        id: m.id,
        label: val !== undefined ? String(val) : m.role === 'MAX' ? '▲' : '▼',
        sublabel: m.role === 'LEAF' ? 'leaf' : m.role,
        x: m.x,
        y: m.y,
        status,
        badge: prunedNodes.has(m.id) && m.role !== 'LEAF' ? 'PRUNED' : undefined,
      };
    });

    const edges: VisualEdge[] = [];
    Object.values(meta).forEach((m) => {
      m.children.forEach((ch) => {
        edges.push({
          id: `${m.id}->${ch}`,
          from: m.id,
          to: ch,
          status: prunedNodes.has(ch)
            ? 'pruned'
            : ch === params.activeId || m.id === params.activeId
              ? 'active'
              : visitedNodes.has(ch)
                ? 'accepted'
                : 'default',
        });
      });
    });

    snapshots.push({
      stepIndex: snapshots.length,
      stepTitle: params.title,
      visualMode: 'tree',
      arrayState: [],
      pointers: [],
      activeCodeLine: params.line,
      mentorExplanation: params.explanation,
      variables: {
        alpha: fmtBound(params.alpha),
        beta: fmtBound(params.beta),
        evaluated: evaluations,
        pruned: pruneCount,
      },
      comparisons: evaluations,
      swaps: pruneCount,
      isComplete: params.isComplete,
      graphState: {
        nodes,
        edges,
        auxLabel: 'Alpha-Beta Bounds',
        auxItems: [
          { label: 'α (MAX floor)', value: fmtBound(params.alpha), tone: 'violet' },
          { label: 'β (MIN ceiling)', value: fmtBound(params.beta), tone: 'amber' },
          { label: 'Pruned Branches', value: String(pruneCount), tone: 'rose' },
        ],
      },
    });
  };

  pushSnap({
    title: 'Start Minimax with Alpha-Beta Pruning',
    explanation: `MAX (▲) wants the highest score while MIN (▼) wants the lowest. α tracks the best score MAX is already guaranteed, and β tracks the lowest score MIN can force. Whenever β <= α, we prune the rest!`,
    line: sameLine(1),
    activeId: 'R',
    alpha: -Infinity,
    beta: Infinity,
  });

  function dfs(id: string, alpha: number, beta: number, isMax: boolean): number {
    const node = meta[id];
    if (node.role === 'LEAF') {
      evaluations++;
      visitedNodes.add(id);
      const sc = node.leafScore!;
      pushSnap({
        title: `Evaluate Leaf ${id} = ${sc}`,
        explanation: `Reached terminal board state ${id} with score ${sc}. Returning ${sc} up to parent.`,
        line: allLangs(3, 2),
        activeId: id,
        alpha,
        beta,
      });
      return sc;
    }

    let best = isMax ? -Infinity : Infinity;
    for (let i = 0; i < node.children.length; i++) {
      const ch = node.children[i];
      const val = dfs(ch, alpha, beta, !isMax);

      if (isMax) {
        best = Math.max(best, val);
        alpha = Math.max(alpha, best);
      } else {
        best = Math.min(best, val);
        beta = Math.min(beta, best);
      }
      nodeValue.set(id, best);

      pushSnap({
        title: `${node.role} Node ${id} Updates Best = ${best}`,
        explanation: isMax
          ? `MAX node ${id} compares child value ${val} and updates best = ${best}, α = ${fmtBound(alpha)}.`
          : `MIN node ${id} compares child value ${val} and updates best = ${best}, β = ${fmtBound(beta)}.`,
        line: isMax ? allLangs(9, 7) : allLangs(18, 15),
        activeId: id,
        alpha,
        beta,
      });

      if (beta <= alpha && i < node.children.length - 1) {
        for (let r = i + 1; r < node.children.length; r++) {
          markPrunedSubtree(node.children[r]);
          pruneCount++;
        }
        pushSnap({
          title: `✂️ Pruned Branch at ${id} (β=${fmtBound(beta)} <= α=${fmtBound(alpha)})`,
          explanation: `Alpha-Beta Cutoff! Because β (${fmtBound(beta)}) <= α (${fmtBound(alpha)}), the opponent would never allow this branch to matter — skipping ${node.children.slice(i + 1).join(', ')} saves compute!`,
          line: isMax ? allLangs(11, 8) : allLangs(20, 16),
          activeId: id,
          alpha,
          beta,
        });
        break;
      }
    }

    visitedNodes.add(id);
    return best;
  }

  const optimalScore = dfs('R', -Infinity, Infinity, true);

  pushSnap({
    title: `Optimal Root Decision Score = ${optimalScore}`,
    explanation: `Minimax chose the optimal strategy yielding score ${optimalScore}, evaluating only ${evaluations}/8 leaves and pruning ${pruneCount} unnecessary branch${pruneCount === 1 ? '' : 'es'}!`,
    line: sameLine(1),
    activeId: 'R',
    alpha: optimalScore,
    beta: Infinity,
    isComplete: true,
  });

  return snapshots;
}

// ============================================================================
// 3. K-MEANS CLUSTERING (Unsupervised Machine Learning)
// ============================================================================
export function generateKMeansSnapshots(k = 3, seed = 42): StepSnapshot[] {
  const numClusters = Math.max(2, Math.min(3, k));

  // Deterministic pseudo-random generator so results are reproducible
  let s = seed;
  const rand = () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };

  // Generate 3 natural visual clouds of points
  const centers = [
    { x: 24, y: 28 },
    { x: 76, y: 30 },
    { x: 50, y: 76 },
  ];
  const points: ScatterPoint[] = [];
  for (let c = 0; c < 3; c++) {
    for (let i = 0; i < 6; i++) {
      points.push({
        id: `pt-${c}-${i}`,
        x: Math.max(10, Math.min(90, centers[c].x + (rand() - 0.5) * 26)),
        y: Math.max(12, Math.min(88, centers[c].y + (rand() - 0.5) * 22)),
        cluster: -1,
      });
    }
  }

  // Deliberately place initial centroids slightly off-center so students watch them travel!
  let centroids: ScatterCentroid[] = [
    { id: 'c0', cluster: 0, label: 'C1', x: 46, y: 20 },
    { id: 'c1', cluster: 1, label: 'C2', x: 56, y: 52 },
    { id: 'c2', cluster: 2, label: 'C3', x: 25, y: 78 },
  ].slice(0, numClusters);

  const snapshots: StepSnapshot[] = [];
  let comparisons = 0;

  const computeInertia = () => {
    let sum = 0;
    for (const p of points) {
      if (p.cluster < 0) continue;
      const c = centroids[p.cluster];
      sum += (p.x - c.x) ** 2 + (p.y - c.y) ** 2;
    }
    return Math.round(sum);
  };

  const pushSnap = (params: {
    title: string;
    explanation: string;
    line: Record<LanguageId, number>;
    iteration: number;
    moving?: boolean;
    isComplete?: boolean;
  }) => {
    const inertia = computeInertia();
    snapshots.push({
      stepIndex: snapshots.length,
      stepTitle: params.title,
      visualMode: 'ai-scatter',
      arrayState: [],
      pointers: [],
      activeCodeLine: params.line,
      mentorExplanation: params.explanation,
      variables: {
        K: numClusters,
        iteration: params.iteration,
        inertia: inertia > 0 ? inertia : '—',
      },
      comparisons,
      swaps: params.iteration,
      isComplete: params.isComplete,
      scatterState: {
        points: points.map((p) => ({ ...p })),
        centroids: centroids.map((c) => ({ ...c, moving: params.moving })),
        iteration: params.iteration,
        inertia,
      },
    });
  };

  pushSnap({
    title: `Place ${numClusters} Initial Random Centroids`,
    explanation: `We have ${points.length} unlabeled data points. K-Means drops ${numClusters} initial centroids onto the 2D plane and will alternate between assigning points and re-centering centroids.`,
    line: sameLine(2),
    iteration: 0,
  });

  for (let iter = 1; iter <= 6; iter++) {
    let changed = 0;
    for (const p of points) {
      let bestC = 0;
      let bestDist = Infinity;
      for (let c = 0; c < centroids.length; c++) {
        comparisons++;
        const d = (p.x - centroids[c].x) ** 2 + (p.y - centroids[c].y) ** 2;
        if (d < bestDist) {
          bestDist = d;
          bestC = c;
        }
      }
      if (p.cluster !== bestC) {
        p.cluster = bestC;
        changed++;
      }
    }

    pushSnap({
      title: `Iteration ${iter}: Assign Points to Nearest Centroid`,
      explanation:
        changed > 0
          ? `Every data point measured Euclidean distance to all ${numClusters} centroids. ${changed} point${changed === 1 ? '' : 's'} switched to a closer cluster!`
          : `Zero points changed clusters on iteration ${iter} — cluster boundaries have stabilized!`,
      line: allLangs(6, 5),
      iteration: iter,
    });

    // Recompute centroid means
    let totalShift = 0;
    const nextCentroids = centroids.map((c, idx) => {
      const members = points.filter((p) => p.cluster === idx);
      if (members.length === 0) return c;
      const nx = members.reduce((acc, m) => acc + m.x, 0) / members.length;
      const ny = members.reduce((acc, m) => acc + m.y, 0) / members.length;
      totalShift += Math.hypot(nx - c.x, ny - c.y);
      return { ...c, x: nx, y: ny };
    });

    centroids = nextCentroids;

    pushSnap({
      title: `Iteration ${iter}: Slide Centroids to Cluster Means`,
      explanation: `Each centroid slides to the exact average (mean x, mean y) of its assigned points, dropping total cluster inertia to ${computeInertia()}.`,
      line: allLangs(8, 6),
      iteration: iter,
      moving: true,
    });

    if (totalShift < 0.8 && changed === 0) {
      pushSnap({
        title: `Converged in ${iter} Iterations!`,
        explanation: `Centroids stopped moving and inertia reached its local minimum (${computeInertia()}). Unsupervised clustering complete!`,
        line: allLangs(10, 7),
        iteration: iter,
        isComplete: true,
      });
      return snapshots;
    }
  }

  pushSnap({
    title: 'K-Means Clustering Complete!',
    explanation: `Finished clustering ${points.length} data points into ${numClusters} cohesive groups with final inertia ${computeInertia()}.`,
    line: allLangs(12, 9),
    iteration: 6,
    isComplete: true,
  });

  return snapshots;
}

// ============================================================================
// 4. GRADIENT DESCENT (Linear Regression Optimization)
// ============================================================================
export function generateGradientDescentSnapshots(
  learningRate = 0.22,
  startWeight = -1.4,
  epochs = 10
): StepSnapshot[] {
  const lr = Math.max(0.02, Math.min(0.85, learningRate));
  const maxEpochs = Math.max(3, Math.min(18, epochs));

  // Synthetic dataset around true line y = 1.6x + 0.8
  const dataPoints = [
    { x: -1.5, y: -1.4 },
    { x: -0.9, y: -0.5 },
    { x: -0.3, y: 0.4 },
    { x: 0.3, y: 1.1 },
    { x: 0.9, y: 2.3 },
    { x: 1.5, y: 3.1 },
  ];

  let w = startWeight;
  let b = 0.2;
  const history: { weight: number; loss: number }[] = [];
  const snapshots: StepSnapshot[] = [];

  const evalMetrics = (curW: number, curB: number) => {
    let loss = 0;
    let dw = 0;
    let db = 0;
    for (const pt of dataPoints) {
      const pred = curW * pt.x + curB;
      const err = pred - pt.y;
      loss += err * err;
      dw += 2 * err * pt.x;
      db += 2 * err;
    }
    const n = dataPoints.length;
    return {
      loss: Number((loss / n).toFixed(3)),
      dw: Number((dw / n).toFixed(3)),
      db: Number((db / n).toFixed(3)),
    };
  };

  const initial = evalMetrics(w, b);
  history.push({ weight: w, loss: initial.loss });

  snapshots.push({
    stepIndex: 0,
    stepTitle: 'Initialize Random Weight w & Bias b',
    visualMode: 'ai-gradient',
    arrayState: [],
    pointers: [],
    activeCodeLine: sameLine(2),
    mentorExplanation: `Our model starts with a poor guess (w = ${w.toFixed(2)}, b = ${b.toFixed(2)}), giving high MSE loss = ${initial.loss}. Watch the golden ball roll downhill along the loss curve as our regression line tilts to fit the data!`,
    variables: { epoch: 0, w: w.toFixed(2), loss: initial.loss, lr },
    comparisons: 0,
    swaps: 0,
    gradientState: {
      weight: w,
      bias: b,
      learningRate: lr,
      loss: initial.loss,
      gradient: initial.dw,
      epoch: 0,
      history: [...history],
      dataPoints,
    },
  });

  for (let ep = 1; ep <= maxEpochs; ep++) {
    const { loss, dw, db } = evalMetrics(w, b);

    // Step 1: Compute gradient
    snapshots.push({
      stepIndex: snapshots.length,
      stepTitle: `Epoch ${ep}: Measure Slope ∂L/∂w = ${dw >= 0 ? `+${dw}` : dw}`,
      visualMode: 'ai-gradient',
      arrayState: [],
      pointers: [],
      activeCodeLine: allLangs(6, 7),
      mentorExplanation:
        dw < 0
          ? `The tangent slope is negative (${dw}), meaning loss drops if we increase w. We'll nudge w rightward by −${lr} × (${dw}) = +${Math.abs(lr * dw).toFixed(2)}!`
          : `The tangent slope is positive (+${dw}), meaning we overshot! We'll step w leftward by −${lr} × (${dw}) = -${Math.abs(lr * dw).toFixed(2)}.`,
      variables: { epoch: ep, w: w.toFixed(2), grad: dw, loss, lr },
      comparisons: ep,
      swaps: ep - 1,
      gradientState: {
        weight: w,
        bias: b,
        learningRate: lr,
        loss,
        gradient: dw,
        epoch: ep,
        history: [...history],
        dataPoints,
      },
    });

    // Step 2: Apply update
    w = Number((w - lr * dw).toFixed(3));
    b = Number((b - lr * db).toFixed(3));
    const after = evalMetrics(w, b);
    history.push({ weight: w, loss: after.loss });

    snapshots.push({
      stepIndex: snapshots.length,
      stepTitle: `Epoch ${ep}: Update w → ${w.toFixed(2)} (Loss ${after.loss})`,
      visualMode: 'ai-gradient',
      arrayState: [],
      pointers: [],
      activeCodeLine: allLangs(8, 9),
      mentorExplanation:
        after.loss < loss
          ? `Great step! Updating w to ${w.toFixed(2)} rolled our ball down the parabola, cutting MSE loss from ${loss} down to ${after.loss}.`
          : `Whoa! Learning rate ${lr} caused the ball to overshoot across the valley (loss rose to ${after.loss}). Try lowering learning_rate in Write & Run Live!`,
      variables: { epoch: ep, w: w.toFixed(2), b: b.toFixed(2), loss: after.loss },
      comparisons: ep,
      swaps: ep,
      isComplete: ep === maxEpochs,
      gradientState: {
        weight: w,
        bias: b,
        learningRate: lr,
        loss: after.loss,
        gradient: after.dw,
        epoch: ep,
        history: [...history],
        dataPoints,
      },
    });
  }

  return snapshots;
}

// ============================================================================
// 5. NEURAL NETWORK FORWARD & BACKPROPAGATION (2 -> 2 -> 1 Sigmoid Network)
// ============================================================================
const sigmoid = (z: number) => 1 / (1 + Math.exp(-z));

export function generateNeuralBackpropSnapshots(
  learningRate = 0.75,
  target = 0.95,
  epochs = 4
): StepSnapshot[] {
  const lr = Math.max(0.05, Math.min(2.0, learningRate));
  const yTrue = Math.max(0.05, Math.min(0.99, target));
  const maxEp = Math.max(1, Math.min(6, epochs));

  const x = [0.8, 0.35];
  let w1 = [
    [0.4, -0.3],
    [0.2, 0.5],
  ];
  let w2 = [0.3, -0.4];

  const snapshots: StepSnapshot[] = [];

  const makeSnapshot = (params: {
    title: string;
    explanation: string;
    line: Record<LanguageId, number>;
    phase: 'forward' | 'loss' | 'backward' | 'update';
    h: number[];
    pred: number;
    loss: number;
    dOut?: number;
    dHid?: number[];
    epoch: number;
    isComplete?: boolean;
  }) => {
    const nodes: NeuralNode[] = [
      { id: 'x1', layer: 0, label: 'x₁', value: x[0], status: params.phase === 'forward' ? 'forward' : 'idle' },
      { id: 'x2', layer: 0, label: 'x₂', value: x[1], status: params.phase === 'forward' ? 'forward' : 'idle' },
      {
        id: 'h1',
        layer: 1,
        label: 'h₁',
        value: Number(params.h[0].toFixed(3)),
        delta: params.dHid ? Number(params.dHid[0].toFixed(3)) : undefined,
        status:
          params.phase === 'forward'
            ? 'forward'
            : params.phase === 'backward'
              ? 'backward'
              : params.phase === 'update'
                ? 'updated'
                : 'idle',
      },
      {
        id: 'h2',
        layer: 1,
        label: 'h₂',
        value: Number(params.h[1].toFixed(3)),
        delta: params.dHid ? Number(params.dHid[1].toFixed(3)) : undefined,
        status:
          params.phase === 'forward'
            ? 'forward'
            : params.phase === 'backward'
              ? 'backward'
              : params.phase === 'update'
                ? 'updated'
                : 'idle',
      },
      {
        id: 'y',
        layer: 2,
        label: 'ŷ',
        value: Number(params.pred.toFixed(3)),
        delta: params.dOut !== undefined ? Number(params.dOut.toFixed(3)) : undefined,
        status:
          params.phase === 'forward' || params.phase === 'loss'
            ? 'forward'
            : params.phase === 'backward'
              ? 'backward'
              : 'updated',
      },
    ];

    const pulse: NeuralEdge['pulse'] =
      params.phase === 'forward' ? 'forward' : params.phase === 'backward' ? 'backward' : 'none';

    const edges: NeuralEdge[] = [
      { id: 'x1-h1', from: 'x1', to: 'h1', weight: Number(w1[0][0].toFixed(2)), pulse },
      { id: 'x1-h2', from: 'x1', to: 'h2', weight: Number(w1[0][1].toFixed(2)), pulse },
      { id: 'x2-h1', from: 'x2', to: 'h1', weight: Number(w1[1][0].toFixed(2)), pulse },
      { id: 'x2-h2', from: 'x2', to: 'h2', weight: Number(w1[1][1].toFixed(2)), pulse },
      { id: 'h1-y', from: 'h1', to: 'y', weight: Number(w2[0].toFixed(2)), pulse },
      { id: 'h2-y', from: 'h2', to: 'y', weight: Number(w2[1].toFixed(2)), pulse },
    ];

    snapshots.push({
      stepIndex: snapshots.length,
      stepTitle: params.title,
      visualMode: 'ai-neural',
      arrayState: [],
      pointers: [],
      activeCodeLine: params.line,
      mentorExplanation: params.explanation,
      variables: {
        epoch: params.epoch,
        pred: params.pred.toFixed(3),
        target: yTrue.toFixed(2),
        loss: params.loss.toFixed(4),
      },
      comparisons: params.epoch,
      swaps: params.phase === 'update' ? params.epoch : Math.max(0, params.epoch - 1),
      isComplete: params.isComplete,
      neuralState: {
        phase: params.phase,
        nodes,
        edges,
        target: yTrue,
        prediction: Number(params.pred.toFixed(3)),
        loss: Number(params.loss.toFixed(4)),
        epoch: params.epoch,
      },
    });
  };

  for (let ep = 1; ep <= maxEp; ep++) {
    const h = [
      sigmoid(x[0] * w1[0][0] + x[1] * w1[1][0]),
      sigmoid(x[0] * w1[0][1] + x[1] * w1[1][1]),
    ];
    const pred = sigmoid(h[0] * w2[0] + h[1] * w2[1]);
    const loss = 0.5 * (pred - yTrue) ** 2;

    makeSnapshot({
      title: `Epoch ${ep}: Forward Pass → ŷ = ${pred.toFixed(3)}`,
      explanation: `Inputs [${x[0]}, ${x[1]}] multiply through weights W1 to activate hidden neurons [${h[0].toFixed(2)}, ${h[1].toFixed(2)}], producing prediction ŷ = ${pred.toFixed(3)}.`,
      line: sameLine(4),
      phase: 'forward',
      h,
      pred,
      loss,
      epoch: ep,
    });

    const dOut = (pred - yTrue) * pred * (1 - pred);
    const dHid = [
      dOut * w2[0] * h[0] * (1 - h[0]),
      dOut * w2[1] * h[1] * (1 - h[1]),
    ];

    makeSnapshot({
      title: `Epoch ${ep}: Backpropagate Error (Loss = ${loss.toFixed(4)})`,
      explanation: `Target is ${yTrue.toFixed(2)}, so output error δ_out = ${dOut.toFixed(3)}. Using the chain rule, error gradients flow backward through W2 to assign credit/blame to h₁ and h₂!`,
      line: sameLine(9),
      phase: 'backward',
      h,
      pred,
      loss,
      dOut,
      dHid,
      epoch: ep,
    });

    // Update weights
    w2 = [w2[0] - lr * h[0] * dOut, w2[1] - lr * h[1] * dOut];
    w1 = [
      [w1[0][0] - lr * x[0] * dHid[0], w1[0][1] - lr * x[0] * dHid[1]],
      [w1[1][0] - lr * x[1] * dHid[0], w1[1][1] - lr * x[1] * dHid[1]],
    ];

    const hNext = [
      sigmoid(x[0] * w1[0][0] + x[1] * w1[1][0]),
      sigmoid(x[0] * w1[0][1] + x[1] * w1[1][1]),
    ];
    const predNext = sigmoid(hNext[0] * w2[0] + hNext[1] * w2[1]);
    const lossNext = 0.5 * (predNext - yTrue) ** 2;

    makeSnapshot({
      title: `Epoch ${ep}: Weights Tuned (Loss → ${lossNext.toFixed(4)})`,
      explanation: `All 6 synaptic weights shifted downhill using lr=${lr}. Prediction moved closer to ${yTrue.toFixed(2)} (ŷ = ${predNext.toFixed(3)}), lowering loss to ${lossNext.toFixed(4)}!`,
      line: sameLine(11),
      phase: 'update',
      h: hNext,
      pred: predNext,
      loss: lossNext,
      epoch: ep,
      isComplete: ep === maxEp,
    });
  }

  return snapshots;
}

// ============================================================================
// 6. Q-LEARNING REINFORCEMENT LEARNING GRIDWORLD
// ============================================================================
export function generateQLearningSnapshots(alpha = 0.6, gamma = 0.9): StepSnapshot[] {
  const lr = Math.max(0.1, Math.min(1.0, alpha));
  const disc = Math.max(0.1, Math.min(0.99, gamma));

  const rows = 4;
  const cols = 5;
  const start = { row: 3, col: 0 };
  const goal = { row: 0, col: 4 };
  const hazards = new Set(['1,2', '2,2', '0,2']);
  const walls = new Set(['2,1']);

  const actions: { name: 'up' | 'down' | 'left' | 'right'; dr: number; dc: number }[] = [
    { name: 'up', dr: -1, dc: 0 },
    { name: 'down', dr: 1, dc: 0 },
    { name: 'left', dr: 0, dc: -1 },
    { name: 'right', dr: 0, dc: 1 },
  ];

  // Q-table: key -> [up, down, left, right]
  const Q = new Map<string, number[]>();
  const key = (r: number, c: number) => `${r},${c}`;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      Q.set(key(r, c), [0, 0, 0, 0]);
    }
  }

  const getBest = (r: number, c: number) => {
    const vals = Q.get(key(r, c)) ?? [0, 0, 0, 0];
    let bestIdx = 0;
    for (let i = 1; i < 4; i++) {
      if (vals[i] > vals[bestIdx]) bestIdx = i;
    }
    return { val: vals[bestIdx], arrow: vals[bestIdx] !== 0 ? actions[bestIdx].name : null };
  };

  const snapshots: StepSnapshot[] = [];
  let updates = 0;

  const pushSnap = (params: {
    title: string;
    explanation: string;
    line: Record<LanguageId, number>;
    agentPos: { row: number; col: number };
    episodeLabel: string;
    variables: Record<string, string | number>;
    isComplete?: boolean;
  }) => {
    const cells: GridCellState[] = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const k = key(r, c);
        const best = getBest(r, c);
        let kind: GridCellState['kind'] = 'empty';
        if (walls.has(k)) kind = 'wall';
        else if (r === start.row && c === start.col) kind = 'start';
        else if (r === goal.row && c === goal.col) kind = 'goal';
        else if (hazards.has(k)) kind = 'hazard';
        else if (best.val > 0.2) kind = 'open';

        cells.push({
          row: r,
          col: c,
          kind,
          qBest: Number(best.val.toFixed(1)),
          policyArrow:
            kind === 'goal' || kind === 'wall' || kind === 'hazard' ? null : best.arrow,
        });
      }
    }

    snapshots.push({
      stepIndex: snapshots.length,
      stepTitle: params.title,
      visualMode: 'grid',
      arrayState: [],
      pointers: [],
      activeCodeLine: params.line,
      mentorExplanation: params.explanation,
      variables: params.variables,
      comparisons: updates,
      swaps: 0,
      isComplete: params.isComplete,
      gridState: {
        rows,
        cols,
        cells,
        agentPos: params.agentPos,
        episodeLabel: params.episodeLabel,
      },
    });
  };

  pushSnap({
    title: 'Initialize Q-Table (All Q = 0.0)',
    explanation: `Our Reinforcement Learning agent starts knowing nothing about the maze. Reaching the Emerald Treasure gives +10 reward; stepping in Coral Lava gives -10. Watch Bellman updates propagate rewards backward!`,
    line: sameLine(2),
    agentPos: start,
    episodeLabel: 'Episode 0 (Untrained)',
    variables: { alpha: lr, gamma: disc, reward: 0 },
  });

  // Curated pedagogical episodes:
  // Ep 1: Agent explores into hazard (-10), learns to avoid it
  // Ep 2: Agent detours bottom-right and discovers Treasure (+10)!
  // Ep 3 & 4: Agent replays optimal route, propagating Q-values all the way back to start!
  const episodes: { name: string; path: [number, number][] }[] = [
    {
      name: 'Episode 1 — Exploration (Hits Hazard)',
      path: [
        [3, 0],
        [3, 1],
        [3, 2],
        [2, 2], // Hazard!
      ],
    },
    {
      name: 'Episode 2 — Discovers Treasure (+10)',
      path: [
        [3, 0],
        [3, 1],
        [3, 2],
        [3, 3],
        [2, 3],
        [1, 3],
        [0, 3],
        [0, 4], // Goal!
      ],
    },
    {
      name: 'Episode 3 — Reward Propagates Backward',
      path: [
        [3, 0],
        [3, 1],
        [3, 2],
        [3, 3],
        [2, 3],
        [1, 3],
        [0, 3],
        [0, 4],
      ],
    },
    {
      name: 'Episode 4 — Converged Optimal Policy',
      path: [
        [3, 0],
        [3, 1],
        [3, 2],
        [3, 3],
        [2, 3],
        [1, 3],
        [0, 3],
        [0, 4],
      ],
    },
  ];

  episodes.forEach((ep, epIdx) => {
    for (let step = 0; step < ep.path.length - 1; step++) {
      const [r, c] = ep.path[step];
      const [nr, nc] = ep.path[step + 1];
      const aIdx = actions.findIndex((a) => r + a.dr === nr && c + a.dc === nc);
      const nk = key(nr, nc);
      const isGoal = nr === goal.row && nc === goal.col;
      const isHazard = hazards.has(nk);
      const reward = isGoal ? 10 : isHazard ? -10 : -0.2;

      const curVals = Q.get(key(r, c))!;
      const oldQ = curVals[aIdx];
      const bestNext = isGoal || isHazard ? 0 : getBest(nr, nc).val;
      const newQ = oldQ + lr * (reward + disc * bestNext - oldQ);
      curVals[aIdx] = newQ;
      updates++;

      // Emit snapshots for every step in ep 1 & 2, and key propagation steps in ep 3 & 4
      const showStep = epIdx <= 1 || isGoal || step % 2 === 0;
      if (showStep) {
        pushSnap({
          title: isGoal
            ? `${ep.name}: Treasure Reached (+10)!`
            : isHazard
              ? `${ep.name}: Lava Hazard (-10)!`
              : `${ep.name}: Step (${r},${c}) → (${nr},${nc})`,
          explanation: isGoal
            ? `Jackpot! Reward +10 boosts Q((${r},${c}), ${actions[aIdx].name}) from ${oldQ.toFixed(1)} to ${newQ.toFixed(1)}.`
            : isHazard
              ? `Ouch! Stepping into lava gives -10 reward, pushing Q((${r},${c}), ${actions[aIdx].name}) down to ${newQ.toFixed(1)} so the agent avoids it next time.`
              : `Bellman update: Q ← ${oldQ.toFixed(1)} + ${lr}·(${reward} + ${disc}·${bestNext.toFixed(1)} − ${oldQ.toFixed(1)}) = ${newQ.toFixed(1)}.`,
          line: sameLine(9),
          agentPos: { row: nr, col: nc },
          episodeLabel: ep.name,
          variables: {
            episode: epIdx + 1,
            state: `(${r},${c})`,
            action: actions[aIdx].name,
            reward,
            newQ: newQ.toFixed(2),
          },
          isComplete: epIdx === episodes.length - 1 && isGoal,
        });
      }
    }
  });

  return snapshots;
}
