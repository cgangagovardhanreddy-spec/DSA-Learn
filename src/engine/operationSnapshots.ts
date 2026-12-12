import {
  AlgorithmId,
  BoxItem,
  BoxStatus,
  DpCellHighlight,
  GridCellState,
  LanguageId,
  NeuralEdge,
  NeuralNode,
  NodeStatus,
  OperationMode,
  PointerMarker,
  ScatterCentroid,
  ScatterPoint,
  StepSnapshot,
  TraversalKind,
  VisualEdge,
  VisualNode,
} from '../types/dsa';
import {
  DEFAULT_DIJKSTRA_EDGES,
  DEFAULT_KRUSKAL_EDGES,
  WeightedEdgeTuple,
} from './advancedDsaSnapshots';
import { DEFAULT_ASTAR_WALLS } from './aiSnapshots';

export interface OperationParams {
  algorithmId: AlgorithmId;
  mode: Exclude<OperationMode, 'algorithm'>;
  arrayValues: number[];
  insertValue: number;
  insertIndex: number;
  deleteTarget: number;
  traversalKind: TraversalKind;
  astarWalls?: string[];
}

function sameLine(line: number): Record<LanguageId, number> {
  return { python: line, cpp: line, java: line, javascript: line, c: line };
}

function allLangs(py: number, cStyle: number): Record<LanguageId, number> {
  return { python: py, cpp: cStyle, java: cStyle, javascript: cStyle, c: cStyle };
}

// ============================================================================
// 1. ARRAY OPERATIONS: INSERT, DELETE, TRAVERSE (All Core DSA Array Algos)
// ============================================================================
function generateArrayInsertSnapshots(
  values: number[],
  insertVal: number,
  rawIndex: number,
  isSortedMode: boolean
): StepSnapshot[] {
  const base = isSortedMode ? [...values].sort((a, b) => a - b) : [...values];
  const targetIdx = Math.max(0, Math.min(base.length, rawIndex));
  const boxes = base.map((v, idx) => ({ id: `box-${idx}`, value: v }));
  const snapshots: StepSnapshot[] = [];
  let shifts = 0;

  const pushSnap = (
    items: { id: string; value: number }[],
    title: string,
    explanation: string,
    line: Record<LanguageId, number>,
    overrides: [number, BoxStatus][] = [],
    pointers: PointerMarker[] = [],
    isComplete = false
  ) => {
    const map = new Map<number, BoxStatus>(overrides);
    snapshots.push({
      stepIndex: snapshots.length,
      stepTitle: title,
      visualMode: 'array',
      arrayState: items.map((b, i) => ({
        id: b.id,
        value: b.value,
        status: map.get(i) ?? 'default',
      })),
      pointers,
      activeCodeLine: line,
      mentorExplanation: explanation,
      variables: { value: insertVal, index: targetIdx, length: items.length, shifts },
      comparisons: shifts,
      swaps: shifts,
      isComplete,
    });
  };

  pushSnap(
    boxes,
    `Prepare to Insert ${insertVal} at Index ${targetIdx}`,
    `To insert ${insertVal} at index ${targetIdx} in a contiguous array, we first make room at the end and shift boxes [${targetIdx}..${boxes.length - 1}] one slot to the right.`,
    sameLine(1),
    targetIdx < boxes.length ? [[targetIdx, 'comparing']] : [],
    [{ index: Math.min(targetIdx, boxes.length - 1), label: 'target', tone: 'violet' }]
  );

  // Append empty/new slot on the right edge
  const working = [...boxes, { id: `box-new-${insertVal}`, value: insertVal }];
  pushSnap(
    working,
    'Append Extra Slot at End of Array',
    `Expanded array length from ${boxes.length} to ${working.length}. Now we bubble the new box ${insertVal} leftward (shifting existing elements right) until it reaches index ${targetIdx}.`,
    sameLine(2),
    [[working.length - 1, 'pivot']],
    [{ index: working.length - 1, label: 'new', tone: 'violet' }]
  );

  // Physically swap the new box leftward step-by-step so Framer Motion animates every shift!
  for (let i = working.length - 1; i > targetIdx; i--) {
    const displaced = working[i - 1].value;
    [working[i], working[i - 1]] = [working[i - 1], working[i]];
    shifts++;
    pushSnap(
      working,
      `Shift ${displaced} Right to Index ${i}`,
      `Shifted ${displaced} from index ${i - 1} to index ${i}, moving our insertion gap one step closer to index ${targetIdx}.`,
      sameLine(4),
      [
        [i, 'swapping'],
        [i - 1, 'pivot'],
      ],
      [
        { index: i - 1, label: 'gap', tone: 'violet' },
        { index: i, label: 'shifted', tone: 'rose' },
      ]
    );
  }

  pushSnap(
    working,
    `Inserted ${insertVal} at Index ${targetIdx}!`,
    `Insertion complete in O(n) time (${shifts} element shift${shifts === 1 ? '' : 's'}). Box ${insertVal} is now locked cleanly at index ${targetIdx}!`,
    allLangs(5, 6),
    [[targetIdx, 'sorted']],
    [{ index: targetIdx, label: 'inserted', tone: 'emerald' }],
    true
  );

  return snapshots;
}

function generateArrayDeleteSnapshots(
  values: number[],
  rawIndex: number,
  isSortedMode: boolean
): StepSnapshot[] {
  const base = isSortedMode ? [...values].sort((a, b) => a - b) : [...values];
  const targetIdx = Math.max(0, Math.min(base.length - 1, rawIndex));
  const boxes = base.map((v, idx) => ({ id: `box-${idx}`, value: v }));
  const removedVal = boxes[targetIdx].value;
  const snapshots: StepSnapshot[] = [];
  let shifts = 0;

  const pushSnap = (
    items: { id: string; value: number }[],
    title: string,
    explanation: string,
    line: Record<LanguageId, number>,
    overrides: [number, BoxStatus][] = [],
    pointers: PointerMarker[] = [],
    isComplete = false
  ) => {
    const map = new Map<number, BoxStatus>(overrides);
    snapshots.push({
      stepIndex: snapshots.length,
      stepTitle: title,
      visualMode: 'array',
      arrayState: items.map((b, i) => ({
        id: b.id,
        value: b.value,
        status: map.get(i) ?? 'default',
      })),
      pointers,
      activeCodeLine: line,
      mentorExplanation: explanation,
      variables: { removed: removedVal, index: targetIdx, length: items.length, shifts },
      comparisons: shifts + 1,
      swaps: shifts,
      isComplete,
    });
  };

  pushSnap(
    boxes,
    `Locate Box ${removedVal} at Index ${targetIdx}`,
    `Found target box ${removedVal} at index ${targetIdx}. To keep the array contiguous after removing it, we'll shift all boxes to its right one slot leftward.`,
    sameLine(2),
    [[targetIdx, 'swapping']],
    [{ index: targetIdx, label: 'delete', tone: 'rose' }]
  );

  const working = [...boxes];
  for (let i = targetIdx; i < working.length - 1; i++) {
    const movingVal = working[i + 1].value;
    [working[i], working[i + 1]] = [working[i + 1], working[i]];
    shifts++;
    pushSnap(
      working,
      `Shift ${movingVal} Left into Index ${i}`,
      `Moved ${movingVal} from index ${i + 1} leftward into index ${i} to close the gap left by ${removedVal}.`,
      sameLine(4),
      [
        [i, 'comparing'],
        [i + 1, 'swapping'],
      ],
      [
        { index: i, label: 'i', tone: 'amber' },
        { index: i + 1, label: 'popping', tone: 'rose' },
      ]
    );
  }

  working.pop();
  pushSnap(
    working,
    `Deleted ${removedVal} — Array Compacted!`,
    `Popped the trailing slot. Array now has ${working.length} contiguous boxes after ${shifts} leftward shift${shifts === 1 ? '' : 's'} (O(n) worst-case time).`,
    allLangs(5, 6),
    working.map((_, idx) => [idx, 'sorted'] as [number, BoxStatus]),
    [],
    true
  );

  return snapshots;
}

function generateArrayTraverseSnapshots(
  values: number[],
  kind: TraversalKind,
  isSortedMode: boolean
): StepSnapshot[] {
  const base = isSortedMode ? [...values].sort((a, b) => a - b) : [...values];
  const boxes = base.map((v, idx) => ({ id: `box-${idx}`, value: v }));
  const snapshots: StepSnapshot[] = [];
  const visited = new Set<number>();
  const visitedOrder: number[] = [];
  let sum = 0;

  const pushSnap = (
    title: string,
    explanation: string,
    line: Record<LanguageId, number>,
    activeIndices: number[],
    pointers: PointerMarker[],
    isComplete = false
  ) => {
    const activeSet = new Set(activeIndices);
    snapshots.push({
      stepIndex: snapshots.length,
      stepTitle: title,
      visualMode: 'array',
      arrayState: boxes.map((b, i) => ({
        id: b.id,
        value: b.value,
        status: activeSet.has(i) ? 'comparing' : visited.has(i) ? 'sorted' : 'default',
      })),
      pointers,
      activeCodeLine: line,
      mentorExplanation: explanation,
      variables: {
        order: kind,
        visited: `${visited.size}/${boxes.length}`,
        runningSum: sum,
      },
      comparisons: visitedOrder.length,
      swaps: 0,
      isComplete,
    });
  };

  pushSnap(
    `Start ${kind === 'reverse' ? 'Reverse' : kind === 'two-pointer' ? 'Two-Pointer' : 'Linear'} Array Traversal`,
    `Traversing all ${boxes.length} boxes in O(n) time, reading each value and accumulating a live running sum.`,
    sameLine(2),
    [],
    []
  );

  if (kind === 'two-pointer') {
    let l = 0;
    let r = boxes.length - 1;
    while (l <= r) {
      if (l === r) {
        sum += boxes[l].value;
        visitedOrder.push(boxes[l].value);
        pushSnap(
          `Pointers Meet at Center Index ${l} (${boxes[l].value})`,
          `Both left and right pointers meet at middle index ${l} (value ${boxes[l].value}). Running sum = ${sum}.`,
          sameLine(4),
          [l],
          [{ index: l, label: 'L=R', tone: 'amber' }]
        );
        visited.add(l);
      } else {
        sum += boxes[l].value + boxes[r].value;
        visitedOrder.push(boxes[l].value, boxes[r].value);
        pushSnap(
          `Visit Pair [${l}]=${boxes[l].value} & [${r}]=${boxes[r].value}`,
          `Left pointer reads ${boxes[l].value} while right pointer reads ${boxes[r].value} simultaneously! Running sum = ${sum}.`,
          sameLine(4),
          [l, r],
          [
            { index: l, label: 'left', tone: 'amber' },
            { index: r, label: 'right', tone: 'violet' },
          ]
        );
        visited.add(l);
        visited.add(r);
      }
      l++;
      r--;
    }
  } else {
    const indices =
      kind === 'reverse'
        ? Array.from({ length: boxes.length }, (_, i) => boxes.length - 1 - i)
        : Array.from({ length: boxes.length }, (_, i) => i);

    for (const idx of indices) {
      const val = boxes[idx].value;
      sum += val;
      visitedOrder.push(val);
      pushSnap(
        `Visit Index ${idx} → Value ${val}`,
        `Pointer i inspects box[${idx}] = ${val}. Running sum so far: ${sum}. Visited sequence: [${visitedOrder.join(', ')}].`,
        sameLine(4),
        [idx],
        [{ index: idx, label: 'i', tone: 'amber' }]
      );
      visited.add(idx);
    }
  }

  pushSnap(
    'Array Traversal Complete!',
    `Visited all ${boxes.length} boxes in order [${visitedOrder.join(' → ')}] with total sum = ${sum}.`,
    sameLine(6),
    [],
    [],
    true
  );

  return snapshots;
}

// ============================================================================
// 2. AVL TREE OPERATIONS: INSERT, DELETE (w/ Successor & Rebalance), 4 TRAVERSALS
// ============================================================================
interface AvlNode {
  id: string;
  val: number;
  left: AvlNode | null;
  right: AvlNode | null;
  height: number;
}

const aH = (n: AvlNode | null) => (n ? n.height : 0);
const aBf = (n: AvlNode | null) => (n ? aH(n.left) - aH(n.right) : 0);
const updH = (n: AvlNode) => {
  n.height = 1 + Math.max(aH(n.left), aH(n.right));
};

function rotR(y: AvlNode): AvlNode {
  const x = y.left!;
  const t2 = x.right;
  x.right = y;
  y.left = t2;
  updH(y);
  updH(x);
  return x;
}

function rotL(x: AvlNode): AvlNode {
  const y = x.right!;
  const t2 = y.left;
  y.left = x;
  x.right = t2;
  updH(x);
  updH(y);
  return y;
}

function avlInsertSilent(node: AvlNode | null, val: number): AvlNode {
  if (!node) return { id: `avl-${val}`, val, left: null, right: null, height: 1 };
  if (val < node.val) node.left = avlInsertSilent(node.left, val);
  else if (val > node.val) node.right = avlInsertSilent(node.right, val);
  else return node;
  updH(node);
  const bf = aBf(node);
  if (bf > 1 && node.left && val < node.left.val) return rotR(node);
  if (bf < -1 && node.right && val > node.right.val) return rotL(node);
  if (bf > 1 && node.left && val > node.left.val) {
    node.left = rotL(node.left);
    return rotR(node);
  }
  if (bf < -1 && node.right && val < node.right.val) {
    node.right = rotR(node.right);
    return rotL(node);
  }
  return node;
}

function avlDeleteSilent(node: AvlNode | null, val: number): AvlNode | null {
  if (!node) return null;
  if (val < node.val) node.left = avlDeleteSilent(node.left, val);
  else if (val > node.val) node.right = avlDeleteSilent(node.right, val);
  else {
    if (!node.left || !node.right) return node.left ?? node.right;
    let succ = node.right;
    while (succ.left) succ = succ.left;
    node.val = succ.val;
    node.id = `avl-${succ.val}`;
    node.right = avlDeleteSilent(node.right, succ.val);
  }
  updH(node);
  const bf = aBf(node);
  if (bf > 1 && aBf(node.left) >= 0) return rotR(node);
  if (bf > 1 && aBf(node.left) < 0) {
    node.left = rotL(node.left!);
    return rotR(node);
  }
  if (bf < -1 && aBf(node.right) <= 0) return rotL(node);
  if (bf < -1 && aBf(node.right) > 0) {
    node.right = rotR(node.right!);
    return rotL(node);
  }
  return node;
}

function buildAvlFromValues(values: number[]): AvlNode | null {
  let root: AvlNode | null = null;
  const seen = new Set<number>();
  for (const v of values) {
    if (seen.has(v)) continue;
    seen.add(v);
    root = avlInsertSilent(root, v);
    if (seen.size >= 7) break;
  }
  return root;
}

function layoutAvl(
  root: AvlNode | null,
  statusMap: Map<string, NodeStatus>,
  badgeMap?: Map<string, string>
): { nodes: VisualNode[]; edges: VisualEdge[] } {
  const nodes: VisualNode[] = [];
  const edges: VisualEdge[] = [];
  const walk = (n: AvlNode | null, depth: number, minX: number, maxX: number) => {
    if (!n) return;
    const x = (minX + maxX) / 2;
    const y = 14 + depth * 24;
    const bf = aBf(n);
    nodes.push({
      id: n.id,
      label: String(n.val),
      sublabel: `bf=${bf >= 0 ? `+${bf}` : bf}`,
      x,
      y,
      status: statusMap.get(n.id) ?? 'default',
      badge: badgeMap?.get(n.id),
    });
    if (n.left) {
      edges.push({
        id: `${n.id}->${n.left.id}`,
        from: n.id,
        to: n.left.id,
        status: statusMap.get(n.left.id) === 'active' ? 'active' : 'default',
      });
      walk(n.left, depth + 1, minX, x);
    }
    if (n.right) {
      edges.push({
        id: `${n.id}->${n.right.id}`,
        from: n.id,
        to: n.right.id,
        status: statusMap.get(n.right.id) === 'active' ? 'active' : 'default',
      });
      walk(n.right, depth + 1, x, maxX);
    }
  };
  walk(root, 0, 6, 94);
  return { nodes, edges };
}

function generateAvlOperationSnapshots(params: OperationParams): StepSnapshot[] {
  const root = buildAvlFromValues(params.arrayValues);
  const snapshots: StepSnapshot[] = [];
  let ops = 0;

  const pushTreeSnap = (
    curRoot: AvlNode | null,
    title: string,
    explanation: string,
    line: Record<LanguageId, number>,
    statusMap: Map<string, NodeStatus>,
    badgeMap?: Map<string, string>,
    auxLabel?: string,
    auxItems?: { label: string; value: string; tone?: 'amber' | 'emerald' | 'violet' | 'sky' | 'rose' }[],
    isComplete = false
  ) => {
    const layout = layoutAvl(curRoot, statusMap, badgeMap);
    snapshots.push({
      stepIndex: snapshots.length,
      stepTitle: title,
      visualMode: 'tree',
      arrayState: [],
      pointers: [],
      activeCodeLine: line,
      mentorExplanation: explanation,
      variables: { nodes: layout.nodes.length, height: aH(curRoot), steps: ops },
      comparisons: ops,
      swaps: 0,
      isComplete,
      graphState: {
        nodes: layout.nodes,
        edges: layout.edges,
        auxLabel,
        auxItems,
      },
    });
  };

  if (params.mode === 'insert') {
    const val = params.insertValue;
    let cur = root;
    const path: AvlNode[] = [];
    while (cur) {
      path.push(cur);
      ops++;
      const status = new Map<string, NodeStatus>([[cur.id, 'active']]);
      pushTreeSnap(
        root,
        `Compare ${val} with Node ${cur.val}`,
        val === cur.val
          ? `${val} is already in the AVL tree — duplicates are skipped in standard BSTs.`
          : val < cur.val
            ? `${val} < ${cur.val}, so we step down to the LEFT child.`
            : `${val} > ${cur.val}, so we step down to the RIGHT child.`,
        val < cur.val ? allLangs(4, 3) : allLangs(6, 4),
        status,
        new Map([[cur.id, val < cur.val ? 'GO LEFT' : 'GO RIGHT']])
      );
      if (val === cur.val) break;
      cur = val < cur.val ? cur.left : cur.right;
    }

    const updatedRoot = avlInsertSilent(buildAvlFromValues(params.arrayValues), val);
    pushTreeSnap(
      updatedRoot,
      `Inserted ${val} & Rebalanced AVL Tree`,
      `Attached ${val} as a leaf and checked Balance Factors up the ancestor path. Tree height is ${aH(updatedRoot)} with every node balanced (|bf| <= 1)!`,
      allLangs(20, 17),
      new Map([[`avl-${val}`, 'visited']]),
      new Map([[`avl-${val}`, 'INSERTED']]),
      undefined,
      undefined,
      true
    );
    return snapshots;
  }

  if (params.mode === 'delete') {
    const targetVal = params.deleteTarget;
    let cur = root;
    let foundNode: AvlNode | null = null;

    while (cur) {
      ops++;
      const status = new Map<string, NodeStatus>([
        [cur.id, cur.val === targetVal ? 'highlight' : 'active'],
      ]);
      if (cur.val === targetVal) {
        foundNode = cur;
        const caseDesc =
          !cur.left && !cur.right
            ? 'Leaf node — can be removed directly!'
            : !cur.left || !cur.right
              ? 'Single-child node — its child moves up to replace it!'
              : 'Two-children node — replaced by its In-Order Successor (smallest in right subtree)!';
        pushTreeSnap(
          root,
          `Found Node ${targetVal} to Delete`,
          `Located ${targetVal}. Deletion case: ${caseDesc}`,
          sameLine(6),
          status,
          new Map([[cur.id, 'DELETE']])
        );
        break;
      }
      pushTreeSnap(
        root,
        `Search for ${targetVal}: Inspect ${cur.val}`,
        targetVal < cur.val
          ? `${targetVal} < ${cur.val}, searching LEFT subtree.`
          : `${targetVal} > ${cur.val}, searching RIGHT subtree.`,
        targetVal < cur.val ? sameLine(3) : sameLine(4),
        status
      );
      cur = targetVal < cur.val ? cur.left : cur.right;
    }

    const afterDelete = avlDeleteSilent(buildAvlFromValues(params.arrayValues), targetVal);
    pushTreeSnap(
      afterDelete,
      foundNode ? `Deleted ${targetVal} & Rebalanced Tree!` : `${targetVal} Not Found in Tree`,
      foundNode
        ? `Removed ${targetVal} and rebalanced any affected ancestors. Remaining nodes stay strictly AVL-balanced (height ${aH(afterDelete)}).`
        : `${targetVal} wasn't in the tree, so no nodes were removed.`,
      allLangs(11, 12),
      new Map(),
      undefined,
      undefined,
      undefined,
      true
    );
    return snapshots;
  }

  // Traversal: inorder, preorder, postorder, levelorder
  const order: AvlNode[] = [];
  const kind = params.traversalKind;
  const dfsIn = (n: AvlNode | null) => {
    if (!n) return;
    dfsIn(n.left);
    order.push(n);
    dfsIn(n.right);
  };
  const dfsPre = (n: AvlNode | null) => {
    if (!n) return;
    order.push(n);
    dfsPre(n.left);
    dfsPre(n.right);
  };
  const dfsPost = (n: AvlNode | null) => {
    if (!n) return;
    dfsPost(n.left);
    dfsPost(n.right);
    order.push(n);
  };
  const bfs = (n: AvlNode | null) => {
    if (!n) return;
    const q: AvlNode[] = [n];
    while (q.length) {
      const x = q.shift()!;
      order.push(x);
      if (x.left) q.push(x.left);
      if (x.right) q.push(x.right);
    }
  };

  if (kind === 'preorder') dfsPre(root);
  else if (kind === 'postorder') dfsPost(root);
  else if (kind === 'levelorder') bfs(root);
  else dfsIn(root);

  const visitedIds = new Set<string>();
  const outputVals: number[] = [];

  pushTreeSnap(
    root,
    `Start ${kind.toUpperCase()} Tree Traversal`,
    kind === 'inorder'
      ? `In-Order traversal visits Left → Root → Right. On a BST/AVL tree, this ALWAYS yields values in sorted ascending order!`
      : kind === 'preorder'
        ? `Pre-Order visits Root → Left → Right, ideal for serializing or cloning tree structure.`
        : kind === 'postorder'
          ? `Post-Order visits Left → Right → Root, ideal for safely deleting children before parents.`
          : `Level-Order (BFS) visits the tree row-by-row from top to bottom using a FIFO Queue.`,
    kind === 'levelorder' ? sameLine(8) : sameLine(1),
    new Map(),
    undefined,
    'Traversal Output',
    [{ label: 'Order', value: '[]', tone: 'sky' }]
  );

  order.forEach((node, idx) => {
    ops++;
    outputVals.push(node.val);
    const statusMap = new Map<string, NodeStatus>();
    visitedIds.forEach((id) => statusMap.set(id, 'visited'));
    statusMap.set(node.id, 'active');

    pushTreeSnap(
      root,
      `Visit #${idx + 1}: Node ${node.val}`,
      `Appended ${node.val} to our ${kind} output: [${outputVals.join(', ')}].`,
      kind === 'levelorder' ? sameLine(10) : sameLine(4),
      statusMap,
      new Map([[node.id, `#${idx + 1}`]]),
      'Traversal Output',
      outputVals.map((v, i) => ({
        label: `#${i + 1}`,
        value: String(v),
        tone: i === outputVals.length - 1 ? 'amber' : 'emerald',
      }))
    );
    visitedIds.add(node.id);
  });

  const doneStatus = new Map<string, NodeStatus>();
  visitedIds.forEach((id) => doneStatus.set(id, 'visited'));
  pushTreeSnap(
    root,
    `${kind.toUpperCase()} Traversal Complete!`,
    `Final ${kind} sequence: [${outputVals.join(' → ')}]. Every node was visited once in O(n) time!`,
    kind === 'levelorder' ? sameLine(10) : sameLine(4),
    doneStatus,
    undefined,
    'Final Output',
    outputVals.map((v, i) => ({ label: `#${i + 1}`, value: String(v), tone: 'emerald' })),
    true
  );

  return snapshots;
}

// ============================================================================
// 3. MAX-HEAP OPERATIONS: INSERT (SIFT-UP), DELETE (EXTRACT-MAX), 4 TRAVERSALS
// ============================================================================
function buildMaxHeapArray(values: number[]): number[] {
  const arr = values.slice(0, 7);
  const siftDown = (n: number, i: number) => {
    let largest = i;
    const l = 2 * i + 1;
    const r = 2 * i + 2;
    if (l < n && arr[l] > arr[largest]) largest = l;
    if (r < n && arr[r] > arr[largest]) largest = r;
    if (largest !== i) {
      [arr[i], arr[largest]] = [arr[largest], arr[i]];
      siftDown(n, largest);
    }
  };
  for (let i = Math.floor(arr.length / 2) - 1; i >= 0; i--) siftDown(arr.length, i);
  return arr;
}

function makeHeapGraph(
  items: { id: string; value: number }[],
  statusByIdx: Map<number, BoxStatus>,
  badgeByIdx?: Map<number, string>
) {
  const coords = [
    { x: 50, y: 14 },
    { x: 26, y: 40 },
    { x: 74, y: 40 },
    { x: 14, y: 68 },
    { x: 38, y: 68 },
    { x: 62, y: 68 },
    { x: 86, y: 68 },
    { x: 8, y: 88 },
    { x: 20, y: 88 },
    { x: 32, y: 88 },
  ];
  const mapStatus = (s: BoxStatus): NodeStatus =>
    s === 'swapping' ? 'highlight' : s === 'comparing' ? 'active' : s === 'pivot' ? 'frontier' : s === 'sorted' ? 'visited' : 'default';

  const linkedArray: BoxItem[] = items.map((it, idx) => ({
    id: it.id,
    value: it.value,
    status: statusByIdx.get(idx) ?? 'default',
  }));

  const nodes: VisualNode[] = items.slice(0, coords.length).map((it, i) => ({
    id: it.id,
    label: String(it.value),
    sublabel: `idx ${i}`,
    x: coords[i].x,
    y: coords[i].y,
    status: mapStatus(linkedArray[i].status),
    badge: badgeByIdx?.get(i),
  }));

  const edges: VisualEdge[] = [];
  for (let i = 1; i < Math.min(items.length, coords.length); i++) {
    const p = Math.floor((i - 1) / 2);
    edges.push({
      id: `${items[p].id}->${items[i].id}`,
      from: items[p].id,
      to: items[i].id,
      status:
        linkedArray[i].status === 'swapping' || linkedArray[p].status === 'swapping'
          ? 'active'
          : 'default',
    });
  }

  return { nodes, edges, linkedArray };
}

function generateHeapOperationSnapshots(params: OperationParams): StepSnapshot[] {
  const heapNums = buildMaxHeapArray(params.arrayValues);
  const heap = heapNums.map((v, idx) => ({ id: `h-${idx}`, value: v }));
  const snapshots: StepSnapshot[] = [];
  let ops = 0;

  const pushSnap = (
    curHeap: { id: string; value: number }[],
    title: string,
    explanation: string,
    line: Record<LanguageId, number>,
    statusMap: Map<number, BoxStatus>,
    badgeMap?: Map<number, string>,
    auxLabel?: string,
    auxItems?: { label: string; value: string; tone?: 'amber' | 'emerald' | 'violet' | 'sky' | 'rose' }[],
    isComplete = false
  ) => {
    const g = makeHeapGraph(curHeap, statusMap, badgeMap);
    snapshots.push({
      stepIndex: snapshots.length,
      stepTitle: title,
      visualMode: 'tree',
      arrayState: g.linkedArray,
      pointers: [],
      activeCodeLine: line,
      mentorExplanation: explanation,
      variables: { heapSize: curHeap.length, rootMax: curHeap[0]?.value ?? '—', ops },
      comparisons: ops,
      swaps: 0,
      isComplete,
      graphState: {
        nodes: g.nodes,
        edges: g.edges,
        linkedArray: g.linkedArray,
        auxLabel,
        auxItems,
      },
    });
  };

  if (params.mode === 'insert') {
    const val = params.insertValue;
    const working = [...heap.slice(0, 9), { id: `h-new-${val}`, value: val }];
    let i = working.length - 1;

    pushSnap(
      working,
      `Append ${val} at Leaf Index ${i}`,
      `Heap insertion always appends ${val} to the next open leaf slot (index ${i}), then sifts it UP while it is bigger than its parent.`,
      sameLine(2),
      new Map([[i, 'pivot']]),
      new Map([[i, 'NEW']])
    );

    while (i > 0) {
      const p = Math.floor((i - 1) / 2);
      ops++;
      pushSnap(
        working,
        `Compare Child ${working[i].value} vs Parent ${working[p].value}`,
        working[i].value > working[p].value
          ? `${working[i].value} > parent ${working[p].value}! We must swap them upward to preserve the Max-Heap rule.`
          : `${working[i].value} <= parent ${working[p].value}. Max-Heap property holds — stop sifting up!`,
        sameLine(4),
        new Map([
          [i, 'comparing'],
          [p, 'pivot'],
        ])
      );

      if (working[i].value > working[p].value) {
        [working[i], working[p]] = [working[p], working[i]];
        pushSnap(
          working,
          `Sift-Up Swap: ${working[p].value} rises to Index ${p}`,
          `Swapped index ${i} and parent ${p} in both the binary tree and underlying array!`,
          sameLine(6),
          new Map([
            [i, 'swapping'],
            [p, 'swapping'],
          ])
        );
        i = p;
      } else {
        break;
      }
    }

    pushSnap(
      working,
      `Inserted ${val} in O(log n) Time!`,
      `${val} settled at index ${i}. Every parent is now >= both children!`,
      sameLine(7),
      new Map([[i, 'sorted']]),
      new Map([[0, 'MAX ROOT']]),
      undefined,
      undefined,
      true
    );
    return snapshots;
  }

  if (params.mode === 'delete') {
    const working = [...heap];
    const maxVal = working[0].value;
    const lastIdx = working.length - 1;

    pushSnap(
      working,
      `Extract-Max: Swap Root ${maxVal} with Last Leaf ${working[lastIdx].value}`,
      `In a Max-Heap, deletion pops the maximum root (${maxVal}). We swap it with the last leaf (${working[lastIdx].value}) so the tree stays complete.`,
      sameLine(10),
      new Map([
        [0, 'swapping'],
        [lastIdx, 'swapping'],
      ]),
      new Map([[0, 'EXTRACT']])
    );

    [working[0], working[lastIdx]] = [working[lastIdx], working[0]];
    working.pop();

    pushSnap(
      working,
      `Removed ${maxVal} — Sift Down New Root ${working[0]?.value ?? ''}`,
      `Popped ${maxVal} off the end of the array. Now we sift ${working[0]?.value ?? ''} down so the largest remaining element rises to root.`,
      sameLine(11),
      new Map([[0, 'pivot']])
    );

    let i = 0;
    while (true) {
      let largest = i;
      const l = 2 * i + 1;
      const r = 2 * i + 2;
      if (l < working.length && working[l].value > working[largest].value) largest = l;
      if (r < working.length && working[r].value > working[largest].value) largest = r;
      ops++;
      if (largest === i) break;

      const dropped = working[i].value;
      const risen = working[largest].value;
      [working[i], working[largest]] = [working[largest], working[i]];

      pushSnap(
        working,
        `Sift-Down Swap: ${risen} ↔ ${dropped}`,
        `${risen} was larger than ${dropped}, so ${risen} moves up to index ${i}.`,
        sameLine(12),
        new Map([
          [i, 'swapping'],
          [largest, 'swapping'],
        ])
      );
      i = largest;
    }

    pushSnap(
      working,
      `Extract-Max (${maxVal}) Complete!`,
      `Max-Heap restored in O(log n) time! New maximum at root is ${working[0]?.value ?? 'empty'}.`,
      sameLine(13),
      new Map([[0, 'sorted']]),
      new Map([[0, 'NEW MAX']]),
      undefined,
      undefined,
      true
    );
    return snapshots;
  }

  // Heap Tree Traversal (inorder / preorder / postorder / levelorder)
  const order: number[] = [];
  const kind = params.traversalKind;
  const walkIn = (i: number) => {
    if (i >= heap.length) return;
    walkIn(2 * i + 1);
    order.push(i);
    walkIn(2 * i + 2);
  };
  const walkPre = (i: number) => {
    if (i >= heap.length) return;
    order.push(i);
    walkPre(2 * i + 1);
    walkPre(2 * i + 2);
  };
  const walkPost = (i: number) => {
    if (i >= heap.length) return;
    walkPost(2 * i + 1);
    walkPost(2 * i + 2);
    order.push(i);
  };
  if (kind === 'inorder') walkIn(0);
  else if (kind === 'preorder') walkPre(0);
  else if (kind === 'postorder') walkPost(0);
  else {
    for (let i = 0; i < heap.length; i++) order.push(i);
  }

  const visited = new Set<number>();
  const out: number[] = [];

  order.forEach((idx, step) => {
    ops++;
    out.push(heap[idx].value);
    const map = new Map<number, BoxStatus>();
    visited.forEach((v) => map.set(v, 'sorted'));
    map.set(idx, 'comparing');

    pushSnap(
      heap,
      `${kind.toUpperCase()} Visit #${step + 1}: ${heap[idx].value} (idx ${idx})`,
      `Visited heap node ${heap[idx].value} at array index ${idx}. Output so far: [${out.join(', ')}].`,
      kind === 'levelorder' ? sameLine(10) : sameLine(4),
      map,
      new Map([[idx, `#${step + 1}`]]),
      'Traversal Output',
      out.map((v, i) => ({
        label: `#${i + 1}`,
        value: String(v),
        tone: i === out.length - 1 ? 'amber' : 'emerald',
      }))
    );
    visited.add(idx);
  });

  const finalMap = new Map<number, BoxStatus>();
  visited.forEach((v) => finalMap.set(v, 'sorted'));
  pushSnap(
    heap,
    `Heap ${kind.toUpperCase()} Traversal Complete!`,
    `Notice how Level-Order traversal reads the exact underlying array left-to-right! Final order: [${out.join(' → ')}].`,
    sameLine(4),
    finalMap,
    undefined,
    'Final Output',
    out.map((v, i) => ({ label: `#${i + 1}`, value: String(v), tone: 'emerald' })),
    true
  );

  return snapshots;
}

// ============================================================================
// 4. GRAPH OPERATIONS: INSERT VERTEX/EDGE, DELETE VERTEX, BFS & DFS TRAVERSAL
// ============================================================================
const GRAPH_POS: Record<string, { x: number; y: number }> = {
  A: { x: 12, y: 50 },
  B: { x: 36, y: 20 },
  C: { x: 36, y: 80 },
  D: { x: 60, y: 22 },
  E: { x: 60, y: 78 },
  F: { x: 84, y: 42 },
  G: { x: 86, y: 82 },
};

function generateGraphOperationSnapshots(params: OperationParams): StepSnapshot[] {
  const baseEdges: WeightedEdgeTuple[] =
    params.algorithmId === 'kruskal-mst'
      ? [...DEFAULT_KRUSKAL_EDGES]
      : [...DEFAULT_DIJKSTRA_EDGES];
  const baseNodes = ['A', 'B', 'C', 'D', 'E', 'F'];
  const snapshots: StepSnapshot[] = [];

  const renderGraph = (
    nodeIds: string[],
    edgeList: WeightedEdgeTuple[],
    nodeStatus: Map<string, NodeStatus>,
    edgeStatus: Map<string, VisualEdge['status']>,
    badgeMap?: Map<string, string>
  ) => {
    const nodes: VisualNode[] = nodeIds.map((id) => ({
      id,
      label: id,
      x: GRAPH_POS[id]?.x ?? 50,
      y: GRAPH_POS[id]?.y ?? 50,
      status: nodeStatus.get(id) ?? 'default',
      badge: badgeMap?.get(id),
    }));
    const edges: VisualEdge[] = edgeList.map(([u, v, w], i) => {
      const id = `${u}-${v}-${i}`;
      return {
        id,
        from: u,
        to: v,
        weight: w,
        status: edgeStatus.get(`${u}-${v}`) ?? edgeStatus.get(`${v}-${u}`) ?? 'default',
      };
    });
    return { nodes, edges };
  };

  if (params.mode === 'insert') {
    const weight = Math.max(1, Math.min(20, Math.abs(params.insertValue) || 3));
    const newEdges: WeightedEdgeTuple[] = [...baseEdges, ['E', 'G', weight], ['F', 'G', weight + 2]];
    const nodesWithG = [...baseNodes, 'G'];

    const g1 = renderGraph(baseNodes, baseEdges, new Map(), new Map());
    snapshots.push({
      stepIndex: 0,
      stepTitle: 'Insert New Vertex G into Weighted Graph',
      visualMode: 'graph',
      arrayState: [],
      pointers: [],
      activeCodeLine: sameLine(1),
      mentorExplanation: `We are adding a new vertex G to our graph and wiring two weighted edges: E–G (weight ${weight}) and F–G (weight ${weight + 2}).`,
      variables: { vertices: 6, newVertex: 'G', weight },
      comparisons: 0,
      swaps: 0,
      graphState: g1,
    });

    const g2 = renderGraph(
      nodesWithG,
      baseEdges,
      new Map([['G', 'active']]),
      new Map(),
      new Map([['G', 'NEW NODE']])
    );
    snapshots.push({
      stepIndex: 1,
      stepTitle: 'Allocate Vertex G in Adjacency List',
      visualMode: 'graph',
      arrayState: [],
      pointers: [],
      activeCodeLine: sameLine(1),
      mentorExplanation: `Added vertex G with an empty neighbor list: graph["G"] = []. Next we connect its edges.`,
      variables: { vertices: 7, edges: baseEdges.length },
      comparisons: 1,
      swaps: 1,
      graphState: g2,
    });

    const g3 = renderGraph(
      nodesWithG,
      newEdges,
      new Map([
        ['G', 'visited'],
        ['E', 'frontier'],
        ['F', 'frontier'],
      ]),
      new Map([
        ['E-G', 'accepted'],
        ['F-G', 'accepted'],
      ]),
      new Map([['G', 'CONNECTED']])
    );
    snapshots.push({
      stepIndex: 2,
      stepTitle: `Connected Edges E–G (${weight}) & F–G (${weight + 2})`,
      visualMode: 'graph',
      arrayState: [],
      pointers: [],
      activeCodeLine: sameLine(2),
      mentorExplanation: `Inserted undirected edges E–G and F–G in O(1) adjacency-list time! Graph now has 7 vertices and ${newEdges.length} edges.`,
      variables: { vertices: 7, edges: newEdges.length },
      comparisons: 2,
      swaps: 2,
      isComplete: true,
      graphState: g3,
    });
    return snapshots;
  }

  if (params.mode === 'delete') {
    const idx = Math.max(0, Math.min(baseNodes.length - 1, params.deleteTarget));
    const targetNode = baseNodes[idx];
    const incident = baseEdges.filter(([u, v]) => u === targetNode || v === targetNode);
    const remainingNodes = baseNodes.filter((n) => n !== targetNode);
    const remainingEdges = baseEdges.filter(([u, v]) => u !== targetNode && v !== targetNode);

    const eStatus1 = new Map<string, VisualEdge['status']>();
    incident.forEach(([u, v]) => eStatus1.set(`${u}-${v}`, 'rejected'));

    snapshots.push({
      stepIndex: 0,
      stepTitle: `Mark Vertex ${targetNode} & ${incident.length} Incident Edges`,
      visualMode: 'graph',
      arrayState: [],
      pointers: [],
      activeCodeLine: sameLine(4),
      mentorExplanation: `Before removing vertex ${targetNode}, we locate all ${incident.length} edges connected to it so no dangling pointers remain.`,
      variables: { deleting: targetNode, incidentEdges: incident.length },
      comparisons: incident.length,
      swaps: 0,
      graphState: renderGraph(
        baseNodes,
        baseEdges,
        new Map([[targetNode, 'highlight']]),
        eStatus1,
        new Map([[targetNode, 'DELETE']])
      ),
    });

    snapshots.push({
      stepIndex: 1,
      stepTitle: `Deleted Vertex ${targetNode} from Graph!`,
      visualMode: 'graph',
      arrayState: [],
      pointers: [],
      activeCodeLine: sameLine(6),
      mentorExplanation: `Removed vertex ${targetNode} and cleaned ${incident.length} incident edges from neighbor adjacency lists in O(V + E) time.`,
      variables: { vertices: remainingNodes.length, edges: remainingEdges.length },
      comparisons: incident.length,
      swaps: incident.length,
      isComplete: true,
      graphState: renderGraph(remainingNodes, remainingEdges, new Map(), new Map()),
    });
    return snapshots;
  }

  // BFS or DFS Graph Traversal
  const useQueue = params.traversalKind !== 'dfs';
  const adj = new Map<string, string[]>();
  baseNodes.forEach((n) => adj.set(n, []));
  baseEdges.forEach(([u, v]) => {
    adj.get(u)?.push(v);
    adj.get(v)?.push(u);
  });
  baseNodes.forEach((n) => adj.get(n)?.sort());

  const frontier: string[] = ['A'];
  const discovered = new Set<string>(['A']);
  const visitedOrder: string[] = [];
  const treeEdges = new Map<string, VisualEdge['status']>();

  snapshots.push({
    stepIndex: 0,
    stepTitle: `Start ${useQueue ? 'BFS (Queue)' : 'DFS (Stack)'} Traversal from A`,
    visualMode: 'graph',
    arrayState: [],
    pointers: [],
    activeCodeLine: sameLine(9),
    mentorExplanation: useQueue
      ? `Breadth-First Search uses a FIFO Queue to explore neighbors ripple-by-ripple from A.`
      : `Depth-First Search uses a LIFO Stack to dive as deep as possible along each branch before backtracking.`,
    variables: { mode: useQueue ? 'BFS' : 'DFS', frontier: '[A]' },
    comparisons: 0,
    swaps: 0,
    graphState: {
      ...renderGraph(baseNodes, baseEdges, new Map([['A', 'frontier']]), new Map(), new Map([['A', 'START']])),
      auxLabel: useQueue ? 'FIFO Queue' : 'LIFO Stack',
      auxItems: [{ label: 'Top', value: 'A', tone: 'violet' }],
    },
  });

  while (frontier.length > 0) {
    const u = useQueue ? frontier.shift()! : frontier.pop()!;
    visitedOrder.push(u);

    const neighbors = adj.get(u) ?? [];
    const orderedNeighbors = useQueue ? neighbors : [...neighbors].reverse();
    for (const v of orderedNeighbors) {
      if (!discovered.has(v)) {
        discovered.add(v);
        frontier.push(v);
        treeEdges.set(`${u}-${v}`, 'accepted');
      }
    }

    const nStatus = new Map<string, NodeStatus>();
    visitedOrder.forEach((n) => nStatus.set(n, 'visited'));
    frontier.forEach((n) => nStatus.set(n, 'frontier'));
    nStatus.set(u, 'active');

    snapshots.push({
      stepIndex: snapshots.length,
      stepTitle: `Pop & Visit Node ${u}`,
      visualMode: 'graph',
      arrayState: [],
      pointers: [],
      activeCodeLine: sameLine(11),
      mentorExplanation: `Popped ${u} from the ${useQueue ? 'front of the Queue' : 'top of the Stack'}. Visited so far: [${visitedOrder.join(' → ')}].`,
      variables: { current: u, visited: visitedOrder.length, frontier: frontier.join(',') || 'Empty' },
      comparisons: visitedOrder.length,
      swaps: 0,
      graphState: {
        ...renderGraph(baseNodes, baseEdges, nStatus, new Map(treeEdges), new Map([[u, `#${visitedOrder.length}`]])),
        auxLabel: `${useQueue ? 'Queue' : 'Stack'} · Visited`,
        auxItems: [
          { label: useQueue ? 'Queue' : 'Stack', value: `[${frontier.join(', ')}]`, tone: 'violet' },
          { label: 'Order', value: visitedOrder.join(' → '), tone: 'emerald' },
        ],
      },
    });
  }

  const finalStatus = new Map<string, NodeStatus>();
  visitedOrder.forEach((n) => finalStatus.set(n, 'visited'));
  snapshots.push({
    stepIndex: snapshots.length,
    stepTitle: `${useQueue ? 'BFS' : 'DFS'} Traversal Complete!`,
    visualMode: 'graph',
    arrayState: [],
    pointers: [],
    activeCodeLine: sameLine(14),
    mentorExplanation: `Explored all ${visitedOrder.length} reachable vertices in O(V + E) time: ${visitedOrder.join(' → ')}.`,
    variables: { order: visitedOrder.join('→') },
    comparisons: visitedOrder.length,
    swaps: 0,
    isComplete: true,
    graphState: {
      ...renderGraph(baseNodes, baseEdges, finalStatus, treeEdges),
      auxLabel: 'Final Traversal Order',
      auxItems: visitedOrder.map((n, i) => ({ label: `#${i + 1}`, value: n, tone: 'emerald' })),
    },
  });

  return snapshots;
}

// ============================================================================
// 5. KNAPSACK DP OPERATIONS: INSERT ITEM ROW, DELETE ITEM ROW, TRAVERSE TABLE
// ============================================================================
function generateKnapsackOperationSnapshots(params: OperationParams): StepSnapshot[] {
  const baseW = [2, 3, 4, 5];
  const baseV = [3, 4, 5, 8];
  const W = 6;
  const snapshots: StepSnapshot[] = [];

  const solveTable = (wt: number[], val: number[]) => {
    const n = wt.length;
    const dp: number[][] = Array.from({ length: n + 1 }, () => Array(W + 1).fill(0));
    for (let i = 1; i <= n; i++) {
      for (let w = 1; w <= W; w++) {
        dp[i][w] =
          wt[i - 1] <= w
            ? Math.max(dp[i - 1][w], val[i - 1] + dp[i - 1][w - wt[i - 1]])
            : dp[i - 1][w];
      }
    }
    return dp;
  };

  if (params.mode === 'insert') {
    const newVal = Math.max(1, Math.min(20, Math.abs(params.insertValue) || 6));
    const newWt = Math.max(1, Math.min(5, (Math.abs(params.insertIndex) % 5) + 1));
    const wt = [...baseW, newWt];
    const val = [...baseV, newVal];
    const full = solveTable(wt, val);
    const partial: (number | null)[][] = full.map((row, r) =>
      r === wt.length ? row.map((v, c) => (c === 0 ? 0 : null)) : [...row]
    );
    const rowHeaders = ['0 items', ...wt.map((w, i) => `Item ${i + 1} (w=${w}, v=${val[i]})`)];
    const colHeaders = Array.from({ length: W + 1 }, (_, w) => `W=${w}`);

    for (let w = 1; w <= W; w++) {
      partial[wt.length][w] = full[wt.length][w];
      const highlights: DpCellHighlight[] = [
        { row: wt.length, col: w, role: 'current' },
        { row: wt.length - 1, col: w, role: 'source-skip' },
      ];
      if (newWt <= w) {
        highlights.push({ row: wt.length - 1, col: w - newWt, role: 'source-take' });
      }
      snapshots.push({
        stepIndex: snapshots.length,
        stepTitle: `Insert Item 5 (w=${newWt}, v=${newVal}) → Compute dp[5][${w}]`,
        visualMode: 'dp-table',
        arrayState: [],
        pointers: [],
        activeCodeLine: sameLine(2),
        mentorExplanation: `Inserted new Item 5 into the DP catalog. At capacity W=${w}, optimal value updates to ${full[wt.length][w]}!`,
        variables: { newWeight: newWt, newValue: newVal, capacity: w, best: full[wt.length][w] },
        comparisons: w,
        swaps: 0,
        isComplete: w === W,
        dpState: {
          rowHeaders,
          colHeaders,
          values: partial.map((r) => [...r]),
          highlights,
          formulaNote: `Inserted Row 5: dp[5][${w}] = ${full[wt.length][w]}`,
        },
      });
    }
    return snapshots;
  }

  if (params.mode === 'delete') {
    const delIdx = Math.max(0, Math.min(baseW.length - 1, params.deleteTarget));
    const beforeDp = solveTable(baseW, baseV);
    const colHeaders = Array.from({ length: W + 1 }, (_, w) => `W=${w}`);

    snapshots.push({
      stepIndex: 0,
      stepTitle: `Mark Item ${delIdx + 1} (w=${baseW[delIdx]}, v=${baseV[delIdx]}) for Deletion`,
      visualMode: 'dp-table',
      arrayState: [],
      pointers: [],
      activeCodeLine: sameLine(5),
      mentorExplanation: `Deleting Item ${delIdx + 1} requires removing its DP row and re-evaluating downstream optimal capacity states.`,
      variables: { removingItem: delIdx + 1, oldOptimal: beforeDp[baseW.length][W] },
      comparisons: 1,
      swaps: 0,
      dpState: {
        rowHeaders: ['0 items', ...baseW.map((w, i) => `Item ${i + 1} (w=${w}, v=${baseV[i]})`)],
        colHeaders,
        values: beforeDp,
        highlights: Array.from({ length: W + 1 }, (_, c) => ({
          row: delIdx + 1,
          col: c,
          role: 'current' as const,
        })),
      },
    });

    const nextW = baseW.filter((_, i) => i !== delIdx);
    const nextV = baseV.filter((_, i) => i !== delIdx);
    const afterDp = solveTable(nextW, nextV);

    snapshots.push({
      stepIndex: 1,
      stepTitle: `Deleted Item ${delIdx + 1} — New Optimal = ${afterDp[nextW.length][W]}`,
      visualMode: 'dp-table',
      arrayState: [],
      pointers: [],
      activeCodeLine: sameLine(7),
      mentorExplanation: `Recomputed reduced ${nextW.length}-item DP table. Maximum value at capacity ${W} is now ${afterDp[nextW.length][W]}.`,
      variables: { items: nextW.length, newOptimal: afterDp[nextW.length][W] },
      comparisons: 2,
      swaps: 1,
      isComplete: true,
      dpState: {
        rowHeaders: ['0 items', ...nextW.map((w, i) => `Item ${i + 1} (w=${w}, v=${nextV[i]})`)],
        colHeaders,
        values: afterDp,
        highlights: [{ row: nextW.length, col: W, role: 'backtrack' }],
      },
    });
    return snapshots;
  }

  // Traverse DP table (backtrack or row-major)
  const dp = solveTable(baseW, baseV);
  const rowHeaders = ['0 items', ...baseW.map((w, i) => `Item ${i + 1} (w=${w}, v=${baseV[i]})`)];
  const colHeaders = Array.from({ length: W + 1 }, (_, w) => `W=${w}`);

  if (params.traversalKind === 'backtrack') {
    let remW = W;
    const trail: DpCellHighlight[] = [];
    const chosen: number[] = [];
    for (let i = baseW.length; i >= 1; i--) {
      const taken = dp[i][remW] !== dp[i - 1][remW];
      trail.push({ row: i, col: remW, role: 'backtrack' });
      if (taken) chosen.push(i);

      snapshots.push({
        stepIndex: snapshots.length,
        stepTitle: `Backtrack dp[${i}][${remW}] → ${taken ? `Took Item ${i}!` : `Skipped Item ${i}`}`,
        visualMode: 'dp-table',
        arrayState: [],
        pointers: [],
        activeCodeLine: sameLine(10),
        mentorExplanation: taken
          ? `dp[${i}][${remW}] (${dp[i][remW]}) ≠ dp[${i - 1}][${remW}] (${dp[i - 1][remW]}), proving Item ${i} was TAKEN! Remaining capacity becomes ${remW - baseW[i - 1]}.`
          : `dp[${i}][${remW}] equals dp[${i - 1}][${remW}], so Item ${i} was SKIPPED. Stepping straight up to row ${i - 1}.`,
        variables: { row: i, remCapacity: remW, chosen: chosen.join(',') || 'None' },
        comparisons: snapshots.length + 1,
        swaps: 0,
        isComplete: i === 1,
        dpState: {
          rowHeaders,
          colHeaders,
          values: dp,
          highlights: [...trail],
          formulaNote: `Backtracked Items Chosen: [${[...chosen].reverse().join(', ')}]`,
        },
      });
      if (taken) remW -= baseW[i - 1];
    }
    return snapshots;
  }

  // Row-major scan
  for (let i = 1; i <= baseW.length; i++) {
    for (let w = 1; w <= W; w += 2) {
      snapshots.push({
        stepIndex: snapshots.length,
        stepTitle: `Row-Major Visit dp[${i}][${w}] = ${dp[i][w]}`,
        visualMode: 'dp-table',
        arrayState: [],
        pointers: [],
        activeCodeLine: sameLine(10),
        mentorExplanation: `Scanning state dp[${i}][${w}]: best value using first ${i} items within capacity ${w} is ${dp[i][w]}.`,
        variables: { i, w, value: dp[i][w] },
        comparisons: snapshots.length + 1,
        swaps: 0,
        isComplete: i === baseW.length && w + 2 > W,
        dpState: {
          rowHeaders,
          colHeaders,
          values: dp,
          highlights: [{ row: i, col: w, role: 'current' }],
        },
      });
    }
  }
  return snapshots;
}

// ============================================================================
// 6. AI & ML OPERATIONS (A*, Minimax, K-Means, Gradient Descent, Neural Net, Q-Learning)
// ============================================================================
function generateGridTraversalSnapshots(
  wallsList: string[],
  useBfs: boolean
): StepSnapshot[] {
  const rows = 6;
  const cols = 8;
  const start = { row: 2, col: 0 };
  const goal = { row: 2, col: 7 };
  const wallSet = new Set(wallsList);
  const key = (r: number, c: number) => `${r},${c}`;

  const frontier: [number, number][] = [[start.row, start.col]];
  const visited = new Set<string>([key(start.row, start.col)]);
  const parent = new Map<string, string>();
  const snapshots: StepSnapshot[] = [];

  const render = (curKey?: string, pathSet?: Set<string>): GridCellState[] => {
    const cells: GridCellState[] = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const k = key(r, c);
        let kind: GridCellState['kind'] = 'empty';
        if (wallSet.has(k)) kind = 'wall';
        else if (r === start.row && c === start.col) kind = 'start';
        else if (r === goal.row && c === goal.col) kind = 'goal';
        else if (pathSet?.has(k)) kind = 'path';
        else if (k === curKey) kind = 'current';
        else if (visited.has(k)) kind = 'closed';
        cells.push({ row: r, col: c, kind });
      }
    }
    return cells;
  };

  let steps = 0;
  let found = false;
  while (frontier.length > 0 && steps < 45) {
    const [r, c] = useBfs ? frontier.shift()! : frontier.pop()!;
    const ck = key(r, c);
    steps++;
    if (r === goal.row && c === goal.col) {
      found = true;
      break;
    }

    for (const [dr, dc] of [
      [-1, 0],
      [0, 1],
      [1, 0],
      [0, -1],
    ]) {
      const nr = r + dr;
      const nc = c + dc;
      const nk = key(nr, nc);
      if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && !wallSet.has(nk) && !visited.has(nk)) {
        visited.add(nk);
        parent.set(nk, ck);
        frontier.push([nr, nc]);
      }
    }

    if (steps % 2 === 1 || steps < 6) {
      snapshots.push({
        stepIndex: snapshots.length,
        stepTitle: `${useBfs ? 'BFS Wavefront' : 'DFS Maze Walk'}: Visit (${r}, ${c})`,
        visualMode: 'grid',
        arrayState: [],
        pointers: [],
        activeCodeLine: sameLine(10),
        mentorExplanation: useBfs
          ? `Blind BFS expands outward evenly without a heuristic (${visited.size} tiles touched so far). Compare this to A*!`
          : `DFS dives deeply down one corridor before backtracking (${visited.size} tiles visited).`,
        variables: { mode: useBfs ? 'BFS' : 'DFS', visited: visited.size },
        comparisons: steps,
        swaps: 0,
        gridState: { rows, cols, cells: render(ck), interactiveWalls: true },
      });
    }
  }

  const pathSet = new Set<string>();
  if (found) {
    let cur: string | undefined = key(goal.row, goal.col);
    while (cur) {
      pathSet.add(cur);
      cur = parent.get(cur);
    }
  }

  snapshots.push({
    stepIndex: snapshots.length,
    stepTitle: found
      ? `${useBfs ? 'BFS' : 'DFS'} Reached Goal (${visited.size} Tiles Scanned)`
      : `${useBfs ? 'BFS' : 'DFS'} Traversal Complete`,
    visualMode: 'grid',
    arrayState: [],
    pointers: [],
    activeCodeLine: sameLine(11),
    mentorExplanation: found
      ? `Notice how ${useBfs ? 'BFS guarantees shortest path but explores far more tiles than A*' : 'DFS finds a winding non-optimal path quickly along one branch'}.`
      : `Explored all ${visited.size} reachable grid tiles.`,
    variables: { tilesScanned: visited.size },
    comparisons: steps,
    swaps: 0,
    isComplete: true,
    gridState: { rows, cols, cells: render(undefined, pathSet), interactiveWalls: true },
  });

  return snapshots;
}

function generateAiOperationSnapshots(params: OperationParams): StepSnapshot[] {
  const { algorithmId, mode } = params;

  // A* Search Insert Wall / Delete Wall / BFS & DFS Traversal
  if (algorithmId === 'astar-search') {
    const walls = params.astarWalls ?? DEFAULT_ASTAR_WALLS;
    if (mode === 'traverse') {
      return generateGridTraversalSnapshots(walls, params.traversalKind !== 'dfs');
    }
    const rows = 6;
    const cols = 8;
    const wallSet = new Set(walls);
    const targetRow = Math.max(0, Math.min(rows - 1, Math.abs(params.insertValue) % rows));
    const targetCol = Math.max(1, Math.min(cols - 2, (Math.abs(params.insertIndex) % (cols - 2)) + 1));
    const targetKey =
      mode === 'delete' && walls.length > 0 ? walls[walls.length - 1] : `${targetRow},${targetCol}`;
    const [tr, tc] = targetKey.split(',').map(Number);

    const buildCells = (set: Set<string>, highlightKey?: string): GridCellState[] => {
      const cells: GridCellState[] = [];
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const k = `${r},${c}`;
          let kind: GridCellState['kind'] = 'empty';
          if (r === 2 && c === 0) kind = 'start';
          else if (r === 2 && c === 7) kind = 'goal';
          else if (k === highlightKey) kind = 'current';
          else if (set.has(k)) kind = 'wall';
          cells.push({ row: r, col: c, kind });
        }
      }
      return cells;
    };

    const nextSet = new Set(wallSet);
    if (mode === 'insert') nextSet.add(targetKey);
    else nextSet.delete(targetKey);

    return [
      {
        stepIndex: 0,
        stepTitle:
          mode === 'insert'
            ? `Select Grid Tile (${tr}, ${tc}) for New Obstacle`
            : `Select Wall (${tr}, ${tc}) to Remove`,
        visualMode: 'grid',
        arrayState: [],
        pointers: [],
        activeCodeLine: mode === 'insert' ? sameLine(1) : sameLine(5),
        mentorExplanation:
          mode === 'insert'
            ? `Targeting tile (${tr}, ${tc}) to block with a new wall obstacle. A* will recalculate its heuristic path around it.`
            : `Targeting obstacle wall at (${tr}, ${tc}) to clear and open a faster corridor.`,
        variables: { row: tr, col: tc, walls: wallSet.size },
        comparisons: 1,
        swaps: 0,
        gridState: { rows, cols, cells: buildCells(wallSet, targetKey), interactiveWalls: true },
      },
      {
        stepIndex: 1,
        stepTitle:
          mode === 'insert'
            ? `Inserted Obstacle Wall at (${tr}, ${tc})!`
            : `Deleted Obstacle Wall at (${tr}, ${tc})!`,
        visualMode: 'grid',
        arrayState: [],
        pointers: [],
        activeCodeLine: mode === 'insert' ? sameLine(2) : sameLine(6),
        mentorExplanation:
          mode === 'insert'
            ? `Obstacle inserted! Switch back to "Run Algorithm" to see A* dynamically route around (${tr}, ${tc}).`
            : `Corridor cleared! Switch back to "Run Algorithm" to see A* exploit the new shortcut.`,
        variables: { walls: nextSet.size },
        comparisons: 2,
        swaps: 1,
        isComplete: true,
        gridState: { rows, cols, cells: buildCells(nextSet), interactiveWalls: true },
      },
    ];
  }

  // Minimax Game Tree Insert / Delete / 4 Traversals
  if (algorithmId === 'minimax-ab') {
    const scores = [3, 5, 6, 9, 1, 2, 0, -1];
    if (mode === 'insert') {
      const idx = Math.abs(params.insertIndex) % 8;
      scores[idx] = params.insertValue;
    } else if (mode === 'delete') {
      const idx = Math.abs(params.deleteTarget) % 8;
      scores[idx] = -99;
    }
    const nodesMeta = [
      { id: 'R', x: 50, y: 12, label: 'MAX', ch: ['A', 'B'] },
      { id: 'A', x: 26, y: 36, label: 'MIN', ch: ['A1', 'A2'] },
      { id: 'B', x: 74, y: 36, label: 'MIN', ch: ['B1', 'B2'] },
      { id: 'A1', x: 14, y: 62, label: 'MAX', ch: ['L0', 'L1'] },
      { id: 'A2', x: 38, y: 62, label: 'MAX', ch: ['L2', 'L3'] },
      { id: 'B1', x: 62, y: 62, label: 'MAX', ch: ['L4', 'L5'] },
      { id: 'B2', x: 86, y: 62, label: 'MAX', ch: ['L6', 'L7'] },
      ...scores.map((s, i) => ({
        id: `L${i}`,
        x: 8 + i * 12,
        y: 86,
        label: s === -99 ? '✕' : String(s),
        ch: [] as string[],
      })),
    ];
    const byId = new Map(nodesMeta.map((m) => [m.id, m]));
    const order: string[] = [];
    const kind = params.traversalKind;
    const wIn = (id: string) => {
      const m = byId.get(id)!;
      if (m.ch[0]) wIn(m.ch[0]);
      order.push(id);
      if (m.ch[1]) wIn(m.ch[1]);
    };
    const wPre = (id: string) => {
      const m = byId.get(id)!;
      order.push(id);
      m.ch.forEach(wPre);
    };
    const wPost = (id: string) => {
      const m = byId.get(id)!;
      m.ch.forEach(wPost);
      order.push(id);
    };
    if (mode === 'traverse') {
      if (kind === 'inorder') wIn('R');
      else if (kind === 'postorder') wPost('R');
      else if (kind === 'levelorder') nodesMeta.forEach((m) => order.push(m.id));
      else wPre('R');
    } else {
      order.push(`L${mode === 'insert' ? Math.abs(params.insertIndex) % 8 : Math.abs(params.deleteTarget) % 8}`, 'R');
    }

    const visited = new Set<string>();
    return order.map((curId, stepIdx) => {
      visited.add(curId);
      const nodes: VisualNode[] = nodesMeta.map((m) => ({
        id: m.id,
        label: m.label,
        x: m.x,
        y: m.y,
        status:
          m.label === '✕'
            ? 'pruned'
            : m.id === curId
              ? 'active'
              : visited.has(m.id)
                ? 'visited'
                : 'default',
      }));
      const edges: VisualEdge[] = nodesMeta.flatMap((m) =>
        m.ch.map((ch) => ({
          id: `${m.id}->${ch}`,
          from: m.id,
          to: ch,
          status:
            byId.get(ch)?.label === '✕'
              ? 'pruned'
              : ch === curId
                ? 'active'
                : visited.has(ch)
                  ? 'accepted'
                  : 'default',
        }))
      );
      return {
        stepIndex: stepIdx,
        stepTitle:
          mode === 'insert'
            ? `Inserted Leaf Score ${params.insertValue} at ${curId}`
            : mode === 'delete'
              ? `Pruned/Deleted Leaf Branch ${curId}`
              : `${kind.toUpperCase()} Visit #${stepIdx + 1}: ${curId}`,
        visualMode: 'tree',
        arrayState: [],
        pointers: [],
        activeCodeLine: mode === 'traverse' ? sameLine(4) : mode === 'insert' ? sameLine(2) : sameLine(6),
        mentorExplanation:
          mode === 'insert'
            ? `Updated game tree leaf outcome to ${params.insertValue} and propagated evaluation toward the root.`
            : mode === 'delete'
              ? `Removed branch ${curId} from the game tree so Minimax ignores that illegal/pruned move.`
              : `Game tree ${kind} traversal visited node ${curId} (${stepIdx + 1}/${order.length}).`,
        variables: { node: curId, visited: visited.size },
        comparisons: stepIdx + 1,
        swaps: 0,
        isComplete: stepIdx === order.length - 1,
        graphState: {
          nodes,
          edges,
          auxLabel: 'Visited Game Nodes',
          auxItems: Array.from(visited).slice(-7).map((id) => ({
            label: id,
            value: byId.get(id)?.label ?? '',
            tone: id === curId ? 'amber' : 'emerald',
          })),
        },
      };
    });
  }

  // K-Means Clustering Insert Point / Delete Outlier / Cluster Member Scan
  if (algorithmId === 'kmeans') {
    const basePoints: ScatterPoint[] = [
      { id: 'p0', x: 20, y: 24, cluster: 0 },
      { id: 'p1', x: 28, y: 32, cluster: 0 },
      { id: 'p2', x: 18, y: 36, cluster: 0 },
      { id: 'p3', x: 74, y: 24, cluster: 1 },
      { id: 'p4', x: 82, y: 34, cluster: 1 },
      { id: 'p5', x: 70, y: 36, cluster: 1 },
      { id: 'p6', x: 46, y: 74, cluster: 2 },
      { id: 'p7', x: 56, y: 80, cluster: 2 },
      { id: 'p8', x: 42, y: 82, cluster: 2 },
    ];
    const centroids: ScatterCentroid[] = [
      { id: 'c0', cluster: 0, label: 'C1', x: 22, y: 31 },
      { id: 'c1', cluster: 1, label: 'C2', x: 75, y: 31 },
      { id: 'c2', cluster: 2, label: 'C3', x: 48, y: 79 },
    ];

    if (mode === 'insert') {
      const nx = 15 + (Math.abs(params.insertValue * 7) % 70);
      const ny = 18 + (Math.abs((params.insertIndex + 3) * 19) % 64);
      let bestC = 0;
      let bestD = Infinity;
      centroids.forEach((c, idx) => {
        const d = Math.hypot(nx - c.x, ny - c.y);
        if (d < bestD) {
          bestD = d;
          bestC = idx;
        }
      });
      const updatedCentroids = centroids.map((c, idx) =>
        idx === bestC ? { ...c, x: (c.x * 3 + nx) / 4, y: (c.y * 3 + ny) / 4, moving: true } : c
      );

      return [
        {
          stepIndex: 0,
          stepTitle: `Drop New Unlabeled Data Point (${nx}, ${ny})`,
          visualMode: 'ai-scatter',
          arrayState: [],
          pointers: [],
          activeCodeLine: sameLine(2),
          mentorExplanation: `Inserted a new unlabeled data point at (${nx}, ${ny}). Measuring Euclidean distance to centroids C1, C2, and C3...`,
          variables: { x: nx, y: ny, status: 'Measuring' },
          comparisons: 3,
          swaps: 0,
          scatterState: {
            points: [...basePoints, { id: 'p-new', x: nx, y: ny, cluster: -1 }],
            centroids,
            iteration: 1,
          },
        },
        {
          stepIndex: 1,
          stepTitle: `Assigned Point to Cluster C${bestC + 1} & Shifted Centroid!`,
          visualMode: 'ai-scatter',
          arrayState: [],
          pointers: [],
          activeCodeLine: sameLine(3),
          mentorExplanation: `Nearest centroid is C${bestC + 1} (distance ${bestD.toFixed(1)}). Point joined Cluster ${bestC + 1} and pulled centroid C${bestC + 1} slightly toward its new mean!`,
          variables: { cluster: `C${bestC + 1}`, distance: bestD.toFixed(1) },
          comparisons: 3,
          swaps: 1,
          isComplete: true,
          scatterState: {
            points: [...basePoints, { id: 'p-new', x: nx, y: ny, cluster: bestC }],
            centroids: updatedCentroids,
            iteration: 2,
          },
        },
      ];
    }

    if (mode === 'delete') {
      const delIdx = Math.abs(params.deleteTarget) % basePoints.length;
      const target = basePoints[delIdx];
      const remaining = basePoints.filter((_, i) => i !== delIdx);
      return [
        {
          stepIndex: 0,
          stepTitle: `Highlight Outlier Point (${target.x}, ${target.y}) for Removal`,
          visualMode: 'ai-scatter',
          arrayState: [],
          pointers: [],
          activeCodeLine: sameLine(5),
          mentorExplanation: `Selecting point (${target.x}, ${target.y}) in Cluster C${target.cluster + 1} for outlier deletion.`,
          variables: { removing: `(${target.x},${target.y})`, cluster: `C${target.cluster + 1}` },
          comparisons: 1,
          swaps: 0,
          scatterState: {
            points: basePoints.map((p, i) => (i === delIdx ? { ...p, cluster: -1 } : p)),
            centroids,
            iteration: 1,
          },
        },
        {
          stepIndex: 1,
          stepTitle: `Deleted Point & Recentered C${target.cluster + 1}`,
          visualMode: 'ai-scatter',
          arrayState: [],
          pointers: [],
          activeCodeLine: sameLine(6),
          mentorExplanation: `Removed point cleanly from dataset (${remaining.length} samples remain) and updated cluster centroid mean!`,
          variables: { samples: remaining.length },
          comparisons: 1,
          swaps: 1,
          isComplete: true,
          scatterState: {
            points: remaining,
            centroids: centroids.map((c, idx) => {
              const mem = remaining.filter((p) => p.cluster === idx);
              return mem.length
                ? {
                    ...c,
                    x: mem.reduce((a, b) => a + b.x, 0) / mem.length,
                    y: mem.reduce((a, b) => a + b.y, 0) / mem.length,
                  }
                : c;
            }),
            iteration: 2,
          },
        },
      ];
    }

    // Cluster Scan Traversal
    return centroids.map((c, cIdx) => {
      const members = basePoints.filter((p) => p.cluster === cIdx);
      return {
        stepIndex: cIdx,
        stepTitle: `Traverse Cluster C${cIdx + 1} (${members.length} Members)`,
        visualMode: 'ai-scatter',
        arrayState: [],
        pointers: [],
        activeCodeLine: sameLine(10),
        mentorExplanation: `Scanning Cluster C${cIdx + 1} centered at (${c.x}, ${c.y}): contains ${members.length} tightly grouped data points.`,
        variables: { cluster: `C${cIdx + 1}`, members: members.length, centroid: `(${c.x},${c.y})` },
        comparisons: cIdx + 1,
        swaps: 0,
        isComplete: cIdx === centroids.length - 1,
        scatterState: {
          points: basePoints.map((p) => ({
            ...p,
            cluster: p.cluster === cIdx ? cIdx : -1,
          })),
          centroids,
          iteration: cIdx + 1,
        },
      };
    });
  }

  // Gradient Descent Insert Data Point / Delete Outlier / Landscape Sweep Traversal
  if (algorithmId === 'gradient-descent') {
    const basePts = [
      { x: -1.5, y: -1.4 },
      { x: -0.9, y: -0.5 },
      { x: -0.3, y: 0.4 },
      { x: 0.3, y: 1.1 },
      { x: 0.9, y: 2.3 },
      { x: 1.5, y: 3.1 },
    ];
    const mse = (pts: { x: number; y: number }[], w: number, b: number) =>
      Number((pts.reduce((acc, p) => acc + (w * p.x + b - p.y) ** 2, 0) / pts.length).toFixed(3));

    if (mode === 'insert') {
      const nx = Number((-1.4 + ((Math.abs(params.insertIndex) % 7) * 0.45)).toFixed(1));
      const ny = Number((-1.0 + ((Math.abs(params.insertValue) % 10) * 0.45)).toFixed(1));
      const nextPts = [...basePts, { x: nx, y: ny }];
      const beforeL = mse(basePts, 1.5, 0.75);
      const afterL = mse(nextPts, 1.5, 0.75);
      return [
        {
          stepIndex: 0,
          stepTitle: `Insert Training Sample (${nx}, ${ny})`,
          visualMode: 'ai-gradient',
          arrayState: [],
          pointers: [],
          activeCodeLine: sameLine(2),
          mentorExplanation: `Added new training point (${nx}, ${ny}) to our regression dataset. Re-evaluating MSE loss across all ${nextPts.length} samples...`,
          variables: { newX: nx, newY: ny, beforeLoss: beforeL, afterLoss: afterL },
          comparisons: 1,
          swaps: 0,
          isComplete: true,
          gradientState: {
            weight: 1.5,
            bias: 0.75,
            learningRate: 0.22,
            loss: afterL,
            gradient: Number((afterL - beforeL).toFixed(2)),
            epoch: 1,
            history: [{ weight: 1.5, loss: afterL }],
            dataPoints: nextPts,
          },
        },
      ];
    }

    if (mode === 'delete') {
      const delIdx = Math.abs(params.deleteTarget) % basePts.length;
      const nextPts = basePts.filter((_, i) => i !== delIdx);
      const afterL = mse(nextPts, 1.5, 0.75);
      return [
        {
          stepIndex: 0,
          stepTitle: `Removed Sample #${delIdx + 1} (${basePts[delIdx].x}, ${basePts[delIdx].y})`,
          visualMode: 'ai-gradient',
          arrayState: [],
          pointers: [],
          activeCodeLine: sameLine(6),
          mentorExplanation: `Deleted sample (${basePts[delIdx].x}, ${basePts[delIdx].y}) from training set (${nextPts.length} samples left). Updated MSE loss = ${afterL}.`,
          variables: { samples: nextPts.length, loss: afterL },
          comparisons: 1,
          swaps: 1,
          isComplete: true,
          gradientState: {
            weight: 1.5,
            bias: 0.75,
            learningRate: 0.22,
            loss: afterL,
            gradient: 0,
            epoch: 1,
            history: [{ weight: 1.5, loss: afterL }],
            dataPoints: nextPts,
          },
        },
      ];
    }

    // Loss Landscape Sweep Traversal
    const weights = [-1.8, -1.0, -0.2, 0.6, 1.5, 2.4, 3.2];
    const hist: { weight: number; loss: number }[] = [];
    return weights.map((w, idx) => {
      const loss = mse(basePts, w, 0.75);
      hist.push({ weight: w, loss });
      return {
        stepIndex: idx,
        stepTitle: `Sweep Weight w = ${w.toFixed(1)} → MSE Loss = ${loss}`,
        visualMode: 'ai-gradient',
        arrayState: [],
        pointers: [],
        activeCodeLine: sameLine(10),
        mentorExplanation:
          w === 1.5
            ? `Found global valley minimum around w = 1.5 with lowest MSE loss = ${loss}!`
            : `Evaluating loss surface at w = ${w.toFixed(1)} gives MSE = ${loss}. Watch how the regression line rotates across the data.`,
        variables: { w: w.toFixed(1), loss },
        comparisons: idx + 1,
        swaps: 0,
        isComplete: idx === weights.length - 1,
        gradientState: {
          weight: w,
          bias: 0.75,
          learningRate: 0.22,
          loss,
          gradient: 0,
          epoch: idx + 1,
          history: [...hist],
          dataPoints: basePts,
        },
      };
    });
  }

  // Neural Network Insert Sample / Weight Pruning (Delete) / Layer Traversal
  if (algorithmId === 'neural-backprop') {
    const baseNodes = (phase: 'forward' | 'backward' | 'update', highlightLayer?: number): NeuralNode[] => [
      { id: 'x1', layer: 0, label: 'x₁', value: 0.8, status: highlightLayer === 0 ? 'forward' : 'idle' },
      { id: 'x2', layer: 0, label: 'x₂', value: 0.35, status: highlightLayer === 0 ? 'forward' : 'idle' },
      { id: 'h1', layer: 1, label: 'h₁', value: 0.61, delta: phase === 'backward' ? -0.02 : undefined, status: highlightLayer === 1 ? (phase === 'backward' ? 'backward' : 'forward') : 'idle' },
      { id: 'h2', layer: 1, label: 'h₂', value: 0.48, delta: phase === 'backward' ? 0.03 : undefined, status: highlightLayer === 1 ? (phase === 'backward' ? 'backward' : 'forward') : 'idle' },
      { id: 'y', layer: 2, label: 'ŷ', value: 0.78, delta: phase === 'backward' ? -0.04 : undefined, status: highlightLayer === 2 ? (phase === 'backward' ? 'backward' : 'updated') : 'idle' },
    ];
    const baseEdges = (pulse: NeuralEdge['pulse'], prunedId?: string): NeuralEdge[] => [
      { id: 'x1-h1', from: 'x1', to: 'h1', weight: prunedId === 'x1-h1' ? 0 : 0.62, pulse },
      { id: 'x1-h2', from: 'x1', to: 'h2', weight: prunedId === 'x1-h2' ? 0 : -0.35, pulse },
      { id: 'x2-h1', from: 'x2', to: 'h1', weight: prunedId === 'x2-h1' ? 0 : 0.14, pulse },
      { id: 'x2-h2', from: 'x2', to: 'h2', weight: prunedId === 'x2-h2' ? 0 : 0.54, pulse },
      { id: 'h1-y', from: 'h1', to: 'y', weight: prunedId === 'h1-y' ? 0 : 0.74, pulse },
      { id: 'h2-y', from: 'h2', to: 'y', weight: prunedId === 'h2-y' ? 0 : -0.42, pulse },
    ];

    if (mode === 'delete') {
      return [
        {
          stepIndex: 0,
          stepTitle: 'Identify Weakest Synaptic Weight (x₂ → h₁ = +0.14)',
          visualMode: 'ai-neural',
          arrayState: [],
          pointers: [],
          activeCodeLine: sameLine(5),
          mentorExplanation: `Neural Network Pruning deletes near-zero weights to compress AI models! Edge x₂→h₁ has the smallest magnitude (|0.14|).`,
          variables: { targetEdge: 'x2->h1', weight: 0.14 },
          comparisons: 6,
          swaps: 0,
          neuralState: {
            phase: 'backward',
            nodes: baseNodes('backward', 1),
            edges: baseEdges('backward'),
            target: 0.95,
            prediction: 0.78,
            loss: 0.014,
            epoch: 1,
          },
        },
        {
          stepIndex: 1,
          stepTitle: 'Pruned Weight x₂ → h₁ = 0.00 (16% Smaller Model!)',
          visualMode: 'ai-neural',
          arrayState: [],
          pointers: [],
          activeCodeLine: sameLine(6),
          mentorExplanation: `Deleted connection x₂→h₁ by setting its weight to 0.00. Prediction stayed nearly identical (0.77 vs 0.78) while reducing compute!`,
          variables: { pruned: 'x2->h1', activeWeights: '5/6', loss: 0.016 },
          comparisons: 6,
          swaps: 1,
          isComplete: true,
          neuralState: {
            phase: 'update',
            nodes: baseNodes('update', 2),
            edges: baseEdges('none', 'x2-h1'),
            target: 0.95,
            prediction: 0.77,
            loss: 0.016,
            epoch: 2,
          },
        },
      ];
    }

    if (mode === 'insert') {
      const x1Val = Number(((Math.abs(params.insertValue) % 90 + 10) / 100).toFixed(2));
      const nodes = baseNodes('forward', 0);
      nodes[0].value = x1Val;
      return [
        {
          stepIndex: 0,
          stepTitle: `Inject New Input Sample x₁ = ${x1Val}`,
          visualMode: 'ai-neural',
          arrayState: [],
          pointers: [],
          activeCodeLine: sameLine(2),
          mentorExplanation: `Fed a fresh sample (x₁=${x1Val}, x₂=0.35) into the input layer and triggered a forward activation wave through the network!`,
          variables: { x1: x1Val, x2: 0.35, pred: 0.81 },
          comparisons: 1,
          swaps: 0,
          isComplete: true,
          neuralState: {
            phase: 'forward',
            nodes,
            edges: baseEdges('forward'),
            target: 0.95,
            prediction: 0.81,
            loss: 0.009,
            epoch: 1,
          },
        },
      ];
    }

    // Layer Traversal (Forward or Backward)
    const backward = params.traversalKind === 'backward-layer';
    const layers = backward ? [2, 1, 0] : [0, 1, 2];
    const layerNames = ['Input Layer (x₁, x₂)', 'Hidden Layer (h₁, h₂)', 'Output Layer (ŷ)'];
    return layers.map((layerIdx, step) => ({
      stepIndex: step,
      stepTitle: `${backward ? 'Backward' : 'Forward'} Layer Traversal: ${layerNames[layerIdx]}`,
      visualMode: 'ai-neural',
      arrayState: [],
      pointers: [],
      activeCodeLine: sameLine(10),
      mentorExplanation: backward
        ? `Chain-rule gradient sweep inspecting ${layerNames[layerIdx]} (Layer ${layerIdx}) to compute weight partial derivatives.`
        : `Forward inference pass computing activations at ${layerNames[layerIdx]} (Layer ${layerIdx}).`,
      variables: { direction: backward ? 'Backward' : 'Forward', layer: layerIdx },
      comparisons: step + 1,
      swaps: 0,
      isComplete: step === layers.length - 1,
      neuralState: {
        phase: backward ? 'backward' : 'forward',
        nodes: baseNodes(backward ? 'backward' : 'forward', layerIdx),
        edges: baseEdges(backward ? 'backward' : 'forward'),
        target: 0.95,
        prediction: 0.78,
        loss: 0.014,
        epoch: step + 1,
      },
    }));
  }

  // Q-Learning Insert Hazard / Delete Hazard / Optimal Policy Rollout Traversal
  const rows = 4;
  const cols = 5;
  const hazards = new Set(['1,2', '2,2', '0,2']);
  const walls = new Set(['2,1']);
  const policyPath: [number, number][] = [
    [3, 0],
    [3, 1],
    [3, 2],
    [3, 3],
    [2, 3],
    [1, 3],
    [0, 3],
    [0, 4],
  ];

  const makeRlCells = (hz: Set<string>): GridCellState[] => {
    const cells: GridCellState[] = [];
    const arrowMap = new Map<string, 'up' | 'right'>([
      ['3,0', 'right'],
      ['3,1', 'right'],
      ['3,2', 'right'],
      ['3,3', 'up'],
      ['2,3', 'up'],
      ['1,3', 'up'],
      ['0,3', 'right'],
    ]);
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const k = `${r},${c}`;
        let kind: GridCellState['kind'] = 'empty';
        if (walls.has(k)) kind = 'wall';
        else if (r === 3 && c === 0) kind = 'start';
        else if (r === 0 && c === 4) kind = 'goal';
        else if (hz.has(k)) kind = 'hazard';
        else if (arrowMap.has(k)) kind = 'open';
        cells.push({ row: r, col: c, kind, policyArrow: arrowMap.get(k) ?? null });
      }
    }
    return cells;
  };

  if (mode === 'insert') {
    const nextHz = new Set(hazards);
    nextHz.add('1,4');
    return [
      {
        stepIndex: 0,
        stepTitle: 'Inserted New Lava Hazard (-10) at (1, 4)',
        visualMode: 'grid',
        arrayState: [],
        pointers: [],
        activeCodeLine: sameLine(2),
        mentorExplanation: `Added a new -10 hazard right below the Treasure at (1, 4). The RL agent must stay on the upper-left corridor to avoid penalty!`,
        variables: { hazards: nextHz.size, newHazard: '(1,4)' },
        comparisons: 1,
        swaps: 1,
        isComplete: true,
        gridState: { rows, cols, cells: makeRlCells(nextHz), agentPos: { row: 3, col: 0 }, episodeLabel: 'Environment Updated' },
      },
    ];
  }

  if (mode === 'delete') {
    const nextHz = new Set(hazards);
    nextHz.delete('2,2');
    return [
      {
        stepIndex: 0,
        stepTitle: 'Cleared Lava Hazard at (2, 2)',
        visualMode: 'grid',
        arrayState: [],
        pointers: [],
        activeCodeLine: sameLine(6),
        mentorExplanation: `Deleted the -10 hazard at (2, 2), opening a shorter central route across the Gridworld!`,
        variables: { hazards: nextHz.size, cleared: '(2,2)' },
        comparisons: 1,
        swaps: 1,
        isComplete: true,
        gridState: { rows, cols, cells: makeRlCells(nextHz), agentPos: { row: 3, col: 0 }, episodeLabel: 'Hazard Cleared' },
      },
    ];
  }

  // Optimal Policy Rollout Traversal
  return policyPath.map(([r, c], idx) => ({
    stepIndex: idx,
    stepTitle:
      idx === policyPath.length - 1
        ? 'Policy Rollout Reached Treasure (+10)!'
        : `Policy Rollout Step ${idx + 1}: Agent at (${r}, ${c})`,
    visualMode: 'grid',
    arrayState: [],
    pointers: [],
    activeCodeLine: sameLine(10),
    mentorExplanation:
      idx === policyPath.length - 1
        ? `The trained agent followed its learned greedy policy π*(s) straight to the +10 Treasure with zero mistakes!`
        : `Following highest Q-value arrow at (${r}, ${c}) to navigate around hazards toward the goal.`,
    variables: { step: `${idx + 1}/${policyPath.length}`, position: `(${r},${c})` },
    comparisons: idx + 1,
    swaps: 0,
    isComplete: idx === policyPath.length - 1,
    gridState: {
      rows,
      cols,
      cells: makeRlCells(hazards),
      agentPos: { row: r, col: c },
      episodeLabel: 'Greedy Policy Rollout',
    },
  }));
}

export function generateOperationSnapshots(params: OperationParams): StepSnapshot[] {
  switch (params.algorithmId) {
    case 'quick-sort':
    case 'merge-sort':
    case 'bubble-sort':
    case 'insertion-sort':
    case 'binary-search': {
      const isSorted = params.algorithmId === 'binary-search';
      if (params.mode === 'insert') {
        return generateArrayInsertSnapshots(
          params.arrayValues,
          params.insertValue,
          params.insertIndex,
          isSorted
        );
      }
      if (params.mode === 'delete') {
        return generateArrayDeleteSnapshots(params.arrayValues, params.deleteTarget, isSorted);
      }
      return generateArrayTraverseSnapshots(params.arrayValues, params.traversalKind, isSorted);
    }
    case 'avl-tree':
      return generateAvlOperationSnapshots(params);
    case 'heap-sort':
      return generateHeapOperationSnapshots(params);
    case 'dijkstra':
    case 'kruskal-mst':
      return generateGraphOperationSnapshots(params);
    case 'knapsack-dp':
      return generateKnapsackOperationSnapshots(params);
    default:
      return generateAiOperationSnapshots(params);
  }
}
