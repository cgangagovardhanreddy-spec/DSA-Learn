import {
  BoxItem,
  BoxStatus,
  DpCellHighlight,
  LanguageId,
  NodeStatus,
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
// 1. AVL SELF-BALANCING TREE (Real Insertions + LL/RR/LR/RL Rotations)
// ============================================================================
interface AvlNode {
  id: string;
  val: number;
  left: AvlNode | null;
  right: AvlNode | null;
  height: number;
}

function avlHeight(n: AvlNode | null): number {
  return n ? n.height : 0;
}

function avlBalance(n: AvlNode | null): number {
  return n ? avlHeight(n.left) - avlHeight(n.right) : 0;
}

function updateHeight(n: AvlNode) {
  n.height = 1 + Math.max(avlHeight(n.left), avlHeight(n.right));
}

function layoutAvlTree(
  root: AvlNode | null,
  statusById: Map<string, NodeStatus>,
  badgeById?: Map<string, string>
): { nodes: VisualNode[]; edges: VisualEdge[] } {
  const nodes: VisualNode[] = [];
  const edges: VisualEdge[] = [];

  function traverse(node: AvlNode | null, depth: number, minX: number, maxX: number) {
    if (!node) return;
    const x = (minX + maxX) / 2;
    const y = 14 + depth * 24;
    const bf = avlBalance(node);

    nodes.push({
      id: node.id,
      label: String(node.val),
      sublabel: `bf=${bf >= 0 ? `+${bf}` : bf}`,
      x,
      y,
      status: statusById.get(node.id) ?? 'default',
      badge: badgeById?.get(node.id),
    });

    if (node.left) {
      edges.push({
        id: `${node.id}->${node.left.id}`,
        from: node.id,
        to: node.left.id,
        status:
          statusById.get(node.left.id) === 'active' || statusById.get(node.id) === 'highlight'
            ? 'active'
            : 'default',
      });
      traverse(node.left, depth + 1, minX, x);
    }
    if (node.right) {
      edges.push({
        id: `${node.id}->${node.right.id}`,
        from: node.id,
        to: node.right.id,
        status:
          statusById.get(node.right.id) === 'active' || statusById.get(node.id) === 'highlight'
            ? 'active'
            : 'default',
      });
      traverse(node.right, depth + 1, x, maxX);
    }
  }

  traverse(root, 0, 6, 94);
  return { nodes, edges };
}

export function generateAvlTreeSnapshots(inputValues: number[]): StepSnapshot[] {
  // Keep up to 7 unique values so the tree stays super legible and shows real rotations
  const unique: number[] = [];
  for (const v of inputValues) {
    if (!unique.includes(v)) unique.push(v);
    if (unique.length >= 7) break;
  }
  const values = unique.length >= 3 ? unique : [30, 20, 10, 25, 40, 50, 45];

  let root: AvlNode | null = null;
  const snapshots: StepSnapshot[] = [];
  let comparisons = 0;
  let rotations = 0;

  const pushSnap = (params: {
    title: string;
    explanation: string;
    line: Record<LanguageId, number>;
    statusMap?: Map<string, NodeStatus>;
    badgeMap?: Map<string, string>;
    variables?: Record<string, string | number>;
    isComplete?: boolean;
  }) => {
    const layout = layoutAvlTree(root, params.statusMap ?? new Map(), params.badgeMap);
    snapshots.push({
      stepIndex: snapshots.length,
      stepTitle: params.title,
      visualMode: 'tree',
      arrayState: [],
      pointers: [],
      activeCodeLine: params.line,
      mentorExplanation: params.explanation,
      variables: params.variables,
      comparisons,
      swaps: rotations,
      isComplete: params.isComplete,
      graphState: {
        nodes: layout.nodes,
        edges: layout.edges,
        auxLabel: 'Insertion Sequence',
        auxItems: values.map((v, idx) => ({
          label: `#${idx + 1}`,
          value: String(v),
          tone: layout.nodes.some((n) => n.label === String(v)) ? 'emerald' : 'sky',
        })),
      },
    });
  };

  pushSnap({
    title: 'Ready to Build AVL Tree',
    explanation: `We will insert [${values.join(', ')}] one by one. After every insert, the AVL tree checks each node's Balance Factor (left height − right height) and rotates automatically whenever |bf| > 1.`,
    line: sameLine(1),
    variables: { items: values.length, rotations: 0 },
  });

  function rotateRight(y: AvlNode): AvlNode {
    const x = y.left!;
    const T2 = x.right;
    x.right = y;
    y.left = T2;
    updateHeight(y);
    updateHeight(x);
    rotations++;
    return x;
  }

  function rotateLeft(x: AvlNode): AvlNode {
    const y = x.right!;
    const T2 = y.left;
    y.left = x;
    x.right = T2;
    updateHeight(x);
    updateHeight(y);
    rotations++;
    return y;
  }

  function insertNode(node: AvlNode | null, key: number, id: string): AvlNode {
    if (!node) {
      return { id, val: key, left: null, right: null, height: 1 };
    }
    comparisons++;
    if (key < node.val) {
      node.left = insertNode(node.left, key, id);
    } else {
      node.right = insertNode(node.right, key, id);
    }
    updateHeight(node);
    return node;
  }

  function rebalance(node: AvlNode | null, key: number): { next: AvlNode | null; rotated?: { type: string; pivotVal: number; pivotId: string } } {
    if (!node) return { next: null };

    const leftRes = rebalance(node.left, key);
    node.left = leftRes.next;
    const rightRes = rebalance(node.right, key);
    node.right = rightRes.next;

    updateHeight(node);
    const bf = avlBalance(node);

    if (bf > 1 && node.left && key < node.left.val) {
      const next = rotateRight(node);
      return { next, rotated: { type: 'Right Rotation (LL)', pivotVal: node.val, pivotId: next.id } };
    }
    if (bf < -1 && node.right && key > node.right.val) {
      const next = rotateLeft(node);
      return { next, rotated: { type: 'Left Rotation (RR)', pivotVal: node.val, pivotId: next.id } };
    }
    if (bf > 1 && node.left && key > node.left.val) {
      node.left = rotateLeft(node.left);
      const next = rotateRight(node);
      return { next, rotated: { type: 'Left-Right Rotation (LR)', pivotVal: node.val, pivotId: next.id } };
    }
    if (bf < -1 && node.right && key < node.right.val) {
      node.right = rotateRight(node.right);
      const next = rotateLeft(node);
      return { next, rotated: { type: 'Right-Left Rotation (RL)', pivotVal: node.val, pivotId: next.id } };
    }

    return { next: node, rotated: leftRes.rotated ?? rightRes.rotated };
  }

  values.forEach((val, idx) => {
    const id = `avl-${val}`;
    root = insertNode(root, val, id);

    // Check if any node is currently imbalanced before rotating
    const imbalancedIds: AvlNode[] = [];
    const scanImbalance = (n: AvlNode | null) => {
      if (!n) return;
      if (Math.abs(avlBalance(n)) > 1) imbalancedIds.push(n);
      scanImbalance(n.left);
      scanImbalance(n.right);
    };
    scanImbalance(root);

    const statusMap = new Map<string, NodeStatus>([[id, 'active']]);
    const badgeMap = new Map<string, string>([[id, 'NEW']]);
    imbalancedIds.forEach((n) => {
      statusMap.set(n.id, 'highlight');
      badgeMap.set(n.id, `IMBALANCED`);
    });

    pushSnap({
      title: `Insert ${val} into BST`,
      explanation:
        imbalancedIds.length > 0
          ? `Inserted ${val}. Uh-oh! Node ${imbalancedIds[0].val} now has Balance Factor ${avlBalance(imbalancedIds[0])}, breaking the AVL rule (|bf| <= 1). Time to rotate!`
          : `Inserted ${val} using standard BST ordering. Every ancestor's balance factor stays within [-1, 0, +1], so the tree stays balanced!`,
      line: imbalancedIds.length > 0 ? allLangs(9, 6) : allLangs(3, 2),
      statusMap,
      badgeMap,
      variables: { inserted: val, step: `${idx + 1}/${values.length}`, treeHeight: avlHeight(root) },
    });

    if (imbalancedIds.length > 0) {
      const res = rebalance(root, val);
      root = res.next;
      const rotType = res.rotated?.type ?? 'Rotation';
      const rotStatus = new Map<string, NodeStatus>();
      if (res.rotated?.pivotId) rotStatus.set(res.rotated.pivotId, 'visited');

      pushSnap({
        title: `Applied ${rotType}`,
        explanation: `${rotType} lifted the balanced middle node up and restored |bf| <= 1 across the entire subtree without violating BST order!`,
        line: rotType.includes('Right Rotation')
          ? allLangs(11, 7)
          : rotType.includes('Left Rotation')
            ? allLangs(13, 8)
            : allLangs(15, 10),
        statusMap: rotStatus,
        badgeMap: res.rotated?.pivotId ? new Map([[res.rotated.pivotId, 'BALANCED']]) : undefined,
        variables: { rotation: rotType, totalRotations: rotations, treeHeight: avlHeight(root) },
      });
    }
  });

  const finalStatus = new Map<string, NodeStatus>();
  const markAll = (n: AvlNode | null) => {
    if (!n) return;
    finalStatus.set(n.id, 'visited');
    markAll(n.left);
    markAll(n.right);
  };
  markAll(root);

  pushSnap({
    title: 'AVL Tree Complete & Balanced!',
    explanation: `All ${values.length} keys are stored with guaranteed O(log n) search depth (height ${avlHeight(root)}) using ${rotations} automatic rotation${rotations === 1 ? '' : 's'}.`,
    line: allLangs(20, 17),
    statusMap: finalStatus,
    variables: { nodes: values.length, height: avlHeight(root), rotations },
    isComplete: true,
  });

  return snapshots;
}

// ============================================================================
// 2. MAX-HEAP & HEAP SORT (Synchronized Tree + Array Visualization)
// ============================================================================
function buildHeapGraph(
  arr: { id: string; value: number }[],
  heapSize: number,
  statusByIndex: Map<number, BoxStatus>,
  lockedIndices: Set<number>
) {
  const nodes: VisualNode[] = [];
  const edges: VisualEdge[] = [];

  const coords: { x: number; y: number }[] = [
    { x: 50, y: 14 }, // 0
    { x: 26, y: 40 }, // 1
    { x: 74, y: 40 }, // 2
    { x: 14, y: 68 }, // 3
    { x: 38, y: 68 }, // 4
    { x: 62, y: 68 }, // 5
    { x: 86, y: 68 }, // 6
    { x: 8, y: 88 },  // 7
    { x: 20, y: 88 }, // 8
    { x: 32, y: 88 }, // 9
  ];

  const boxToNodeStatus = (s: BoxStatus): NodeStatus => {
    if (s === 'swapping') return 'highlight';
    if (s === 'comparing') return 'active';
    if (s === 'pivot') return 'frontier';
    if (s === 'sorted') return 'visited';
    return 'default';
  };

  const linkedArray: BoxItem[] = arr.map((item, idx) => {
    const status = statusByIndex.get(idx) ?? (lockedIndices.has(idx) ? 'sorted' : 'default');
    return { id: item.id, value: item.value, status };
  });

  for (let i = 0; i < Math.min(arr.length, coords.length); i++) {
    const item = arr[i];
    const bStatus = linkedArray[i].status;
    const isOutOfHeap = i >= heapSize;

    nodes.push({
      id: item.id,
      label: String(item.value),
      sublabel: `idx ${i}`,
      x: coords[i].x,
      y: coords[i].y,
      status: isOutOfHeap ? 'visited' : boxToNodeStatus(bStatus),
      badge: i === 0 && heapSize > 1 ? 'MAX ROOT' : undefined,
    });

    if (i > 0) {
      const parent = Math.floor((i - 1) / 2);
      edges.push({
        id: `${arr[parent].id}->${item.id}`,
        from: arr[parent].id,
        to: item.id,
        status: isOutOfHeap
          ? 'pruned'
          : bStatus === 'swapping' || linkedArray[parent].status === 'swapping'
            ? 'active'
            : 'default',
      });
    }
  }

  return { nodes, edges, linkedArray };
}

export function generateHeapSortSnapshots(inputValues: number[]): StepSnapshot[] {
  const arr = inputValues.slice(0, 7).map((value, idx) => ({ id: `heap-${idx}`, value }));
  const n = arr.length;
  const locked = new Set<number>();
  const snapshots: StepSnapshot[] = [];
  let comparisons = 0;
  let swaps = 0;

  const pushSnap = (params: {
    title: string;
    explanation: string;
    line: Record<LanguageId, number>;
    heapSize: number;
    statusOverrides?: [number, BoxStatus][];
    variables?: Record<string, string | number>;
    isComplete?: boolean;
  }) => {
    const statusMap = new Map<number, BoxStatus>(params.statusOverrides ?? []);
    const graph = buildHeapGraph(arr, params.heapSize, statusMap, locked);

    snapshots.push({
      stepIndex: snapshots.length,
      stepTitle: params.title,
      visualMode: 'tree',
      arrayState: graph.linkedArray,
      pointers: [],
      activeCodeLine: params.line,
      mentorExplanation: params.explanation,
      variables: params.variables,
      comparisons,
      swaps,
      isComplete: params.isComplete,
      graphState: {
        nodes: graph.nodes,
        edges: graph.edges,
        linkedArray: graph.linkedArray,
      },
    });
  };

  pushSnap({
    title: 'Phase 1: Build Max-Heap',
    explanation: `A Binary Heap maps directly onto an array: node i has children at 2i+1 and 2i+2. First we heapify bottom-up so every parent is larger than its children.`,
    line: sameLine(3),
    heapSize: n,
    variables: { heapSize: n, phase: 'Build Heap' },
  });

  function siftDown(size: number, i: number, phase: string) {
    let largest = i;
    const left = 2 * i + 1;
    const right = 2 * i + 2;

    if (left < size) {
      comparisons++;
      pushSnap({
        title: `Compare Parent ${arr[largest].value} vs Left ${arr[left].value}`,
        explanation: `Checking if left child ${arr[left].value} (idx ${left}) is bigger than ${arr[largest].value} (idx ${largest}).`,
        line: allLangs(12, 13),
        heapSize: size,
        statusOverrides: [
          [largest, 'pivot'],
          [left, 'comparing'],
        ],
        variables: { phase, parent: i, left, largest },
      });
      if (arr[left].value > arr[largest].value) {
        largest = left;
      }
    }

    if (right < size) {
      comparisons++;
      pushSnap({
        title: `Compare ${arr[largest].value} vs Right ${arr[right].value}`,
        explanation: `Checking if right child ${arr[right].value} (idx ${right}) beats ${arr[largest].value}.`,
        line: allLangs(14, 14),
        heapSize: size,
        statusOverrides: [
          [largest, 'pivot'],
          [right, 'comparing'],
        ],
        variables: { phase, parent: i, right, largest },
      });
      if (arr[right].value > arr[largest].value) {
        largest = right;
      }
    }

    if (largest !== i) {
      const aVal = arr[i].value;
      const bVal = arr[largest].value;
      [arr[i], arr[largest]] = [arr[largest], arr[i]];
      swaps++;

      pushSnap({
        title: `Sift Down: Swap ${bVal} ↔ ${aVal}`,
        explanation: `${bVal} rises up to parent slot ${i} to preserve the Max-Heap property while ${aVal} drops down to index ${largest}.`,
        line: allLangs(17, 16),
        heapSize: size,
        statusOverrides: [
          [i, 'swapping'],
          [largest, 'swapping'],
        ],
        variables: { phase, swapped: `${bVal} ↔ ${aVal}`, heapSize: size },
      });

      siftDown(size, largest, phase);
    }
  }

  for (let i = Math.floor(n / 2) - 1; i >= 0; i--) {
    siftDown(n, i, 'Build Heap');
  }

  pushSnap({
    title: 'Max-Heap Ready! Extract Root Repeatedly',
    explanation: `The largest element (${arr[0].value}) is now sitting at the root (index 0)! Next we swap it to the end, lock it, and shrink the heap.`,
    line: sameLine(5),
    heapSize: n,
    statusOverrides: [[0, 'pivot']],
    variables: { maxRoot: arr[0].value, heapSize: n },
  });

  for (let end = n - 1; end > 0; end--) {
    const maxVal = arr[0].value;
    const endVal = arr[end].value;
    [arr[0], arr[end]] = [arr[end], arr[0]];
    swaps++;
    locked.add(end);

    pushSnap({
      title: `Pop Max ${maxVal} → Lock at Index ${end}`,
      explanation: `Swapped root ${maxVal} with last heap element ${endVal}. ${maxVal} is now locked in sorted emerald at index ${end}, and we sift ${endVal} down inside the remaining ${end} nodes.`,
      line: sameLine(6),
      heapSize: end,
      statusOverrides: [
        [0, 'swapping'],
        [end, 'sorted'],
      ],
      variables: { extracted: maxVal, lockedIdx: end, heapSize: end },
    });

    siftDown(end, 0, 'Extract Max');
  }

  locked.add(0);
  pushSnap({
    title: 'Heap Sort Complete!',
    explanation: `All ${n} boxes are sorted in ascending order using O(1) extra space, ${comparisons} comparisons, and ${swaps} swaps.`,
    line: sameLine(1),
    heapSize: 0,
    variables: { comparisons, swaps },
    isComplete: true,
  });

  return snapshots;
}

// ============================================================================
// 3. DIJKSTRA'S SHORTEST PATH (Weighted Graph + Min-Priority Queue)
// ============================================================================
export type WeightedEdgeTuple = [string, string, number];

const DEFAULT_GRAPH_NODES: Record<string, { x: number; y: number }> = {
  A: { x: 12, y: 50 },
  B: { x: 38, y: 20 },
  C: { x: 38, y: 80 },
  D: { x: 64, y: 24 },
  E: { x: 64, y: 78 },
  F: { x: 88, y: 50 },
};

export const DEFAULT_DIJKSTRA_EDGES: WeightedEdgeTuple[] = [
  ['A', 'B', 4],
  ['A', 'C', 2],
  ['C', 'B', 1],
  ['B', 'D', 5],
  ['C', 'D', 8],
  ['C', 'E', 10],
  ['D', 'E', 2],
  ['D', 'F', 6],
  ['E', 'F', 3],
];

export function generateDijkstraSnapshots(
  edgeList: WeightedEdgeTuple[] = DEFAULT_DIJKSTRA_EDGES,
  startNode = 'A',
  goalNode = 'F'
): StepSnapshot[] {
  const nodeIds = Array.from(
    new Set(edgeList.flatMap(([u, v]) => [u, v]))
  ).sort();
  if (!nodeIds.includes(startNode) && nodeIds.length > 0) startNode = nodeIds[0];
  if (!nodeIds.includes(goalNode) && nodeIds.length > 0) goalNode = nodeIds[nodeIds.length - 1];

  const coords = new Map<string, { x: number; y: number }>();
  nodeIds.forEach((id, i) => {
    if (DEFAULT_GRAPH_NODES[id]) {
      coords.set(id, DEFAULT_GRAPH_NODES[id]);
    } else {
      const angle = (i / nodeIds.length) * Math.PI * 2 - Math.PI / 2;
      coords.set(id, { x: 50 + Math.cos(angle) * 36, y: 50 + Math.sin(angle) * 34 });
    }
  });

  const adj = new Map<string, { to: string; weight: number; edgeId: string }[]>();
  nodeIds.forEach((id) => adj.set(id, []));
  const canonicalEdges = edgeList.map(([u, v, w], idx) => {
    const edgeId = `e-${idx}-${u}-${v}`;
    adj.get(u)?.push({ to: v, weight: w, edgeId });
    adj.get(v)?.push({ to: u, weight: w, edgeId });
    return { id: edgeId, from: u, to: v, weight: w };
  });

  const dist = new Map<string, number>();
  const prev = new Map<string, string | null>();
  const visited = new Set<string>();
  nodeIds.forEach((id) => {
    dist.set(id, id === startNode ? 0 : Infinity);
    prev.set(id, null);
  });

  const snapshots: StepSnapshot[] = [];
  let relaxations = 0;
  let comparisons = 0;

  const buildSnap = (params: {
    title: string;
    explanation: string;
    line: Record<LanguageId, number>;
    activeNode?: string;
    activeEdgeId?: string;
    pathEdges?: Set<string>;
    pathNodes?: Set<string>;
    pq: [number, string][];
    isComplete?: boolean;
  }) => {
    const nodes: VisualNode[] = nodeIds.map((id) => {
      const d = dist.get(id)!;
      const pos = coords.get(id)!;
      let status: NodeStatus = 'default';
      if (params.pathNodes?.has(id)) status = 'path';
      else if (id === params.activeNode) status = 'active';
      else if (visited.has(id)) status = 'visited';
      else if (d < Infinity) status = 'frontier';

      return {
        id,
        label: id,
        sublabel: d === Infinity ? 'd=∞' : `d=${d}`,
        x: pos.x,
        y: pos.y,
        status,
        badge: id === startNode ? 'START' : id === goalNode ? 'GOAL' : undefined,
      };
    });

    const edges: VisualEdge[] = canonicalEdges.map((e) => ({
      id: e.id,
      from: e.from,
      to: e.to,
      weight: e.weight,
      status: params.pathEdges?.has(e.id)
        ? 'accepted'
        : e.id === params.activeEdgeId
          ? 'active'
          : 'default',
    }));

    const sortedPq = [...params.pq].sort((a, b) => a[0] - b[0]);

    snapshots.push({
      stepIndex: snapshots.length,
      stepTitle: params.title,
      visualMode: 'graph',
      arrayState: [],
      pointers: [],
      activeCodeLine: params.line,
      mentorExplanation: params.explanation,
      variables: {
        start: startNode,
        target: goalNode,
        visited: visited.size,
        relaxations,
      },
      comparisons,
      swaps: relaxations,
      isComplete: params.isComplete,
      graphState: {
        nodes,
        edges,
        auxLabel: 'Min-Priority Queue',
        auxItems:
          sortedPq.length > 0
            ? sortedPq.slice(0, 6).map(([d, n]) => ({
                label: n,
                value: `dist ${d}`,
                tone: n === params.activeNode ? 'amber' : 'sky',
              }))
            : [{ label: 'PQ', value: 'Empty', tone: 'emerald' }],
      },
    });
  };

  const pq: [number, string][] = [[0, startNode]];

  buildSnap({
    title: `Initialize Dijkstra at Node ${startNode}`,
    explanation: `Set distance(${startNode}) = 0 and all other nodes to ∞. Our Min-Priority Queue starts with (${startNode}: 0) so we always expand the closest frontier node next.`,
    line: allLangs(4, 5),
    activeNode: startNode,
    pq,
  });

  while (pq.length > 0) {
    pq.sort((a, b) => a[0] - b[0]);
    const [d, u] = pq.shift()!;
    if (visited.has(u)) continue;
    visited.add(u);

    buildSnap({
      title: `Pop Closest Node ${u} (dist = ${d})`,
      explanation: `Node ${u} has the smallest tentative distance (${d}) in the priority queue. Because all edge weights are positive, ${d} is guaranteed to be ${u}'s final shortest distance!`,
      line: allLangs(6, 7),
      activeNode: u,
      pq,
    });

    for (const neighbor of adj.get(u) ?? []) {
      if (visited.has(neighbor.to)) continue;
      comparisons++;
      const candidate = d + neighbor.weight;
      const oldDist = dist.get(neighbor.to)!;

      if (candidate < oldDist) {
        dist.set(neighbor.to, candidate);
        prev.set(neighbor.to, u);
        pq.push([candidate, neighbor.to]);
        relaxations++;

        buildSnap({
          title: `Relax Edge ${u} → ${neighbor.to} (New dist = ${candidate})`,
          explanation: `Going through ${u} reaches ${neighbor.to} in ${d} + ${neighbor.weight} = ${candidate}, which beats ${oldDist === Infinity ? '∞' : oldDist}! We update dist[${neighbor.to}] = ${candidate} and push it to the PQ.`,
          line: allLangs(10, 11),
          activeNode: u,
          activeEdgeId: neighbor.edgeId,
          pq,
        });
      } else {
        buildSnap({
          title: `Check Edge ${u} → ${neighbor.to} (No Improvement)`,
          explanation: `Path via ${u} costs ${d} + ${neighbor.weight} = ${candidate}, which is not better than ${neighbor.to}'s existing distance ${oldDist}. Keeping ${oldDist}.`,
          line: allLangs(9, 10),
          activeNode: u,
          activeEdgeId: neighbor.edgeId,
          pq,
        });
      }
    }
  }

  // Reconstruct shortest path to goalNode
  const pathNodes = new Set<string>();
  const pathEdges = new Set<string>();
  const pathOrder: string[] = [];
  let cur: string | null = goalNode;
  while (cur) {
    pathNodes.add(cur);
    pathOrder.unshift(cur);
    const parent: string | null = prev.get(cur) ?? null;
    if (parent) {
      const edge = canonicalEdges.find(
        (e) => (e.from === parent && e.to === cur) || (e.from === cur && e.to === parent)
      );
      if (edge) pathEdges.add(edge.id);
    }
    cur = parent;
  }

  const finalDist = dist.get(goalNode);
  buildSnap({
    title: `Shortest Path ${startNode} → ${goalNode} Found (Cost ${finalDist})`,
    explanation: `Optimal route: ${pathOrder.join(' → ')} with total cost ${finalDist}. Every green node is permanently settled!`,
    line: allLangs(12, 16),
    pathNodes,
    pathEdges,
    pq: [],
    isComplete: true,
  });

  return snapshots;
}

// ============================================================================
// 4. KRUSKAL'S MST WITH UNION-FIND (DISJOINT SET UNION)
// ============================================================================
export const DEFAULT_KRUSKAL_EDGES: WeightedEdgeTuple[] = [
  ['A', 'B', 3],
  ['A', 'C', 1],
  ['B', 'C', 2],
  ['B', 'D', 4],
  ['C', 'E', 5],
  ['D', 'E', 2],
  ['D', 'F', 6],
  ['E', 'F', 3],
];

export function generateKruskalSnapshots(
  edgeList: WeightedEdgeTuple[] = DEFAULT_KRUSKAL_EDGES
): StepSnapshot[] {
  const nodeIds = Array.from(new Set(edgeList.flatMap(([u, v]) => [u, v]))).sort();
  const coords = new Map<string, { x: number; y: number }>();
  nodeIds.forEach((id, i) => {
    coords.set(
      id,
      DEFAULT_GRAPH_NODES[id] ?? {
        x: 50 + Math.cos((i / nodeIds.length) * Math.PI * 2) * 36,
        y: 50 + Math.sin((i / nodeIds.length) * Math.PI * 2) * 34,
      }
    );
  });

  const sortedEdges = [...edgeList]
    .map(([u, v, w], idx) => ({ id: `k-${idx}-${u}-${v}`, from: u, to: v, weight: w }))
    .sort((a, b) => a.weight - b.weight);

  const parent = new Map<string, string>();
  nodeIds.forEach((n) => parent.set(n, n));
  const find = (x: string): string => {
    const p = parent.get(x)!;
    if (p === x) return x;
    const root = find(p);
    parent.set(x, root);
    return root;
  };

  const accepted = new Set<string>();
  const rejected = new Set<string>();
  const snapshots: StepSnapshot[] = [];
  let totalCost = 0;
  let comparisons = 0;

  const pushSnap = (params: {
    title: string;
    explanation: string;
    line: Record<LanguageId, number>;
    activeEdgeId?: string;
    isComplete?: boolean;
  }) => {
    const groups = new Map<string, number>();
    let gCounter = 1;
    const nodes: VisualNode[] = nodeIds.map((id) => {
      const root = find(id);
      if (!groups.has(root)) groups.set(root, gCounter++);
      const pos = coords.get(id)!;
      const inMst = Array.from(accepted).some((eid) => {
        const e = sortedEdges.find((x) => x.id === eid);
        return e && (e.from === id || e.to === id);
      });
      return {
        id,
        label: id,
        sublabel: `set(${root})`,
        x: pos.x,
        y: pos.y,
        status: params.isComplete ? 'path' : inMst ? 'visited' : 'default',
      };
    });

    const edges: VisualEdge[] = sortedEdges.map((e) => ({
      id: e.id,
      from: e.from,
      to: e.to,
      weight: e.weight,
      status:
        e.id === params.activeEdgeId
          ? 'active'
          : accepted.has(e.id)
            ? 'accepted'
            : rejected.has(e.id)
              ? 'rejected'
              : 'default',
    }));

    snapshots.push({
      stepIndex: snapshots.length,
      stepTitle: params.title,
      visualMode: 'graph',
      arrayState: [],
      pointers: [],
      activeCodeLine: params.line,
      mentorExplanation: params.explanation,
      variables: {
        mstEdges: `${accepted.size}/${Math.max(1, nodeIds.length - 1)}`,
        totalWeight: totalCost,
        components: groups.size,
      },
      comparisons,
      swaps: accepted.size,
      isComplete: params.isComplete,
      graphState: {
        nodes,
        edges,
        auxLabel: 'Edges Sorted by Weight',
        auxItems: sortedEdges.slice(0, 7).map((e) => ({
          label: `${e.from}-${e.to}`,
          value: `w=${e.weight}`,
          tone:
            e.id === params.activeEdgeId
              ? 'amber'
              : accepted.has(e.id)
                ? 'emerald'
                : rejected.has(e.id)
                  ? 'rose'
                  : 'sky',
        })),
      },
    });
  };

  pushSnap({
    title: 'Sort Edges & Initialize Union-Find',
    explanation: `Kruskal's algorithm sorts all ${sortedEdges.length} edges lightest-first and starts every node in its own Disjoint Set. We greedily add edges that connect two separate components.`,
    line: sameLine(2),
  });

  for (const edge of sortedEdges) {
    if (accepted.size >= nodeIds.length - 1) break;
    comparisons++;
    const ru = find(edge.from);
    const rv = find(edge.to);

    if (ru !== rv) {
      parent.set(ru, rv);
      accepted.add(edge.id);
      totalCost += edge.weight;

      pushSnap({
        title: `Accept Edge ${edge.from}–${edge.to} (Weight ${edge.weight})`,
        explanation: `find(${edge.from})=${ru} ≠ find(${edge.to})=${rv}, so no cycle is formed! Union-Find merges their sets and adds weight ${edge.weight} to the MST (total = ${totalCost}).`,
        line: allLangs(7, 7),
        activeEdgeId: edge.id,
      });
    } else {
      rejected.add(edge.id);
      pushSnap({
        title: `Skip Edge ${edge.from}–${edge.to} (Cycle Detected!)`,
        explanation: `Both ${edge.from} and ${edge.to} already belong to set(${ru}). Adding this edge would create a cycle, so Union-Find rejects it immediately!`,
        line: allLangs(10, 10),
        activeEdgeId: edge.id,
      });
    }
  }

  pushSnap({
    title: `Minimum Spanning Tree Complete (Weight ${totalCost})`,
    explanation: `All ${nodeIds.length} nodes are connected into one single spanning tree with minimum possible total cost ${totalCost}!`,
    line: allLangs(11, 13),
    isComplete: true,
  });

  return snapshots;
}

// ============================================================================
// 5. 0/1 KNAPSACK — DYNAMIC PROGRAMMING TABLE
// ============================================================================
export function generateKnapsackSnapshots(
  weights: number[] = [2, 3, 4, 5],
  values: number[] = [3, 4, 5, 8],
  capacity = 6
): StepSnapshot[] {
  const n = Math.min(weights.length, values.length, 5);
  const W = Math.max(2, Math.min(capacity, 8));
  const wt = weights.slice(0, n);
  const val = values.slice(0, n);

  const dp: (number | null)[][] = Array.from({ length: n + 1 }, (_, r) =>
    Array.from({ length: W + 1 }, (_, c) => (r === 0 || c === 0 ? 0 : null))
  );

  const rowHeaders = [
    '0 items',
    ...Array.from({ length: n }, (_, i) => `Item ${i + 1} (w=${wt[i]}, v=${val[i]})`),
  ];
  const colHeaders = Array.from({ length: W + 1 }, (_, w) => `W=${w}`);

  const snapshots: StepSnapshot[] = [];
  let comparisons = 0;

  const pushSnap = (params: {
    title: string;
    explanation: string;
    line: Record<LanguageId, number>;
    highlights: DpCellHighlight[];
    formulaNote?: string;
    variables?: Record<string, string | number>;
    isComplete?: boolean;
  }) => {
    snapshots.push({
      stepIndex: snapshots.length,
      stepTitle: params.title,
      visualMode: 'dp-table',
      arrayState: [],
      pointers: [],
      activeCodeLine: params.line,
      mentorExplanation: params.explanation,
      variables: params.variables,
      comparisons,
      swaps: 0,
      isComplete: params.isComplete,
      dpState: {
        rowHeaders,
        colHeaders,
        values: dp.map((row) => [...row]),
        highlights: params.highlights,
        formulaNote: params.formulaNote,
      },
    });
  };

  pushSnap({
    title: 'Initialize Base Cases (Row 0 & Col 0 = 0)',
    explanation: `With 0 items or 0 capacity, the maximum value is 0. Now we fill dp[i][w] row-by-row, deciding for each item whether to SKIP it or TAKE it.`,
    line: sameLine(3),
    highlights: [],
    formulaNote: 'dp[i][w] = max(skip: dp[i-1][w], take: val[i] + dp[i-1][w - wt[i]])',
    variables: { items: n, capacity: W },
  });

  for (let i = 1; i <= n; i++) {
    for (let w = 1; w <= W; w++) {
      const skip = dp[i - 1][w] ?? 0;
      const itemW = wt[i - 1];
      const itemV = val[i - 1];
      comparisons++;

      if (itemW <= w) {
        const prevRem = dp[i - 1][w - itemW] ?? 0;
        const take = itemV + prevRem;
        const best = Math.max(skip, take);
        dp[i][w] = best;

        pushSnap({
          title: `Cell dp[${i}][${w}] = ${best} (${take > skip ? 'Take' : 'Skip'} Item ${i})`,
          explanation: `Item ${i} weighs ${itemW} (fits in W=${w}). Skip gives ${skip}; Take gives ${itemV} + dp[${i - 1}][${w - itemW}] (${prevRem}) = ${take}. We pick max(${skip}, ${take}) = ${best}!`,
          line: sameLine(9),
          highlights: [
            { row: i, col: w, role: 'current' },
            { row: i - 1, col: w, role: 'source-skip' },
            { row: i - 1, col: w - itemW, role: 'source-take' },
          ],
          formulaNote: `max(skip=${skip}, take=${itemV}+${prevRem}=${take}) = ${best}`,
          variables: { item: i, capacity: w, skip, take, best },
        });
      } else {
        dp[i][w] = skip;
        pushSnap({
          title: `Cell dp[${i}][${w}] = ${skip} (Too Heavy)`,
          explanation: `Item ${i} weighs ${itemW}, which exceeds bag capacity ${w}. We must skip it and copy dp[${i - 1}][${w}] = ${skip}.`,
          line: sameLine(11),
          highlights: [
            { row: i, col: w, role: 'current' },
            { row: i - 1, col: w, role: 'source-skip' },
          ],
          formulaNote: `wt=${itemW} > W=${w} → copy skip=${skip}`,
          variables: { item: i, capacity: w, skip },
        });
      }
    }
  }

  // Backtrack chosen items
  const chosen: number[] = [];
  const backtrackCells: DpCellHighlight[] = [];
  let remW = W;
  for (let i = n; i >= 1; i--) {
    backtrackCells.push({ row: i, col: remW, role: 'backtrack' });
    if (dp[i][remW] !== dp[i - 1][remW]) {
      chosen.push(i);
      remW -= wt[i - 1];
    }
  }

  const optimal = dp[n][W] ?? 0;
  pushSnap({
    title: `Optimal Knapsack Value = ${optimal}`,
    explanation: `Backtracking from dp[${n}][${W}] reveals the best combination: Item${chosen.length > 1 ? 's' : ''} ${chosen.reverse().join(' & ')} for a total value of ${optimal}!`,
    line: allLangs(12, 16),
    highlights: backtrackCells,
    formulaNote: `Optimal Value: dp[${n}][${W}] = ${optimal}`,
    variables: { optimalValue: optimal, chosenItems: chosen.join(', ') || 'None' },
    isComplete: true,
  });

  return snapshots;
}
