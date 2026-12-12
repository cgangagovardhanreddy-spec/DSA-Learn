import {
  AlgorithmId,
  BoxItem,
  BoxStatus,
  LanguageId,
  PointerMarker,
  StepSnapshot,
} from '../types/dsa';
import {
  generateAvlTreeSnapshots,
  generateDijkstraSnapshots,
  generateHeapSortSnapshots,
  generateKnapsackSnapshots,
  generateKruskalSnapshots,
} from './advancedDsaSnapshots';
import {
  generateAStarSnapshots,
  generateGradientDescentSnapshots,
  generateKMeansSnapshots,
  generateMinimaxSnapshots,
  generateNeuralBackpropSnapshots,
  generateQLearningSnapshots,
} from './aiSnapshots';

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

function cloneBoxes(items: { id: string; value: number }[], statusMap: Map<number, BoxStatus>, lockedIndices: Set<number>): BoxItem[] {
  return items.map((item, idx) => {
    const explicitStatus = statusMap.get(idx);
    if (explicitStatus) {
      return { id: item.id, value: item.value, status: explicitStatus };
    }
    if (lockedIndices.has(idx)) {
      return { id: item.id, value: item.value, status: 'sorted' };
    }
    return { id: item.id, value: item.value, status: 'default' };
  });
}

// ============================================================================
// QUICK SORT (Lomuto Partition) — Deterministic Snapshot Engine
// ============================================================================
function generateQuickSortSnapshots(inputValues: number[]): StepSnapshot[] {
  const arr = inputValues.map((value, idx) => ({ id: `box-${idx}`, value }));
  const locked = new Set<number>();
  const snapshots: StepSnapshot[] = [];
  let comparisons = 0;
  let swaps = 0;

  const pushStep = (params: {
    stepTitle: string;
    statusOverrides?: [number, BoxStatus][];
    pointers?: PointerMarker[];
    activeCodeLine: Record<LanguageId, number>;
    mentorExplanation: string;
    activeRange?: [number, number] | null;
    swappedIds?: [string, string] | null;
    variables?: Record<string, string | number>;
    isComplete?: boolean;
  }) => {
    const statusMap = new Map<number, BoxStatus>(params.statusOverrides ?? []);
    snapshots.push({
      stepIndex: snapshots.length,
      stepTitle: params.stepTitle,
      arrayState: cloneBoxes(arr, statusMap, locked),
      pointers: params.pointers ?? [],
      activeCodeLine: params.activeCodeLine,
      mentorExplanation: params.mentorExplanation,
      activeRange: params.activeRange ?? null,
      swappedIds: params.swappedIds ?? null,
      variables: params.variables,
      comparisons,
      swaps,
      isComplete: params.isComplete,
    });
  };

  pushStep({
    stepTitle: 'Ready to Run Quick Sort',
    activeCodeLine: sameLine(1),
    activeRange: [0, arr.length - 1],
    pointers: [
      { index: 0, label: 'low', tone: 'sky' },
      { index: arr.length - 1, label: 'high', tone: 'sky' },
    ],
    variables: { low: 0, high: arr.length - 1 },
    mentorExplanation: `We have ${arr.length} boxes waiting to be sorted. Quick Sort picks a "pivot" box, pushes smaller values to its left and larger values to its right, and locks the pivot in its permanent home.`,
  });

  function partition(low: number, high: number): number {
    const pivotVal = arr[high].value;

    // Select pivot
    pushStep({
      stepTitle: `Select Pivot ${pivotVal}`,
      statusOverrides: [[high, 'pivot']],
      pointers: [
        { index: low, label: 'low', tone: 'sky' },
        { index: high, label: 'pivot', tone: 'violet' },
      ],
      activeCodeLine: allLangs(8, 10),
      activeRange: [low, high],
      variables: { low, high, pivot: pivotVal },
      mentorExplanation: `We pick the rightmost box (${pivotVal} at index ${high}) as our Pivot. Every box in indices [${low}..${high - 1}] will be measured against ${pivotVal}.`,
    });

    let i = low - 1;
    pushStep({
      stepTitle: `Initialize Boundary Pointer i = ${i}`,
      statusOverrides: [[high, 'pivot']],
      pointers: [
        { index: i, label: 'i', tone: 'amber' },
        { index: high, label: 'pivot', tone: 'violet' },
      ],
      activeCodeLine: allLangs(9, 11),
      activeRange: [low, high],
      variables: { low, high, pivot: pivotVal, i },
      mentorExplanation: `Pointer i starts at ${i} (just before index ${low}). Think of i as the right edge of our "smaller-than-pivot" zone — right now that zone is empty.`,
    });

    for (let j = low; j < high; j++) {
      const currentVal = arr[j].value;
      comparisons++;

      // Compare arr[j] with pivot
      pushStep({
        stepTitle: `Compare ${currentVal} with Pivot ${pivotVal}`,
        statusOverrides: [
          [high, 'pivot'],
          [j, 'comparing'],
        ],
        pointers: [
          { index: i, label: 'i', tone: 'amber' },
          { index: j, label: 'j', tone: 'amber' },
          { index: high, label: 'pivot', tone: 'violet' },
        ],
        activeCodeLine: allLangs(11, 13),
        activeRange: [low, high],
        variables: { low, high, pivot: pivotVal, i, j, 'arr[j]': currentVal },
        mentorExplanation:
          currentVal <= pivotVal
            ? `Comparing ${currentVal} with Pivot ${pivotVal}. Since ${currentVal} <= ${pivotVal}, it belongs on the left side of our partition!`
            : `Comparing ${currentVal} with Pivot ${pivotVal}. Since ${currentVal} > ${pivotVal}, it already belongs on the right side — no swap needed.`,
      });

      if (currentVal <= pivotVal) {
        i++;
        pushStep({
          stepTitle: `Advance Boundary i to ${i}`,
          statusOverrides: [
            [high, 'pivot'],
            [j, 'comparing'],
          ],
          pointers: [
            { index: i, label: 'i', tone: 'amber' },
            { index: j, label: 'j', tone: 'amber' },
            { index: high, label: 'pivot', tone: 'violet' },
          ],
          activeCodeLine: allLangs(12, 14),
          activeRange: [low, high],
          variables: { low, high, pivot: pivotVal, i, j },
          mentorExplanation: `We expand the smaller-values zone by advancing i to index ${i}. Next we place ${currentVal} into slot ${i}.`,
        });

        if (i !== j) {
          const valI = arr[i].value;
          const valJ = arr[j].value;
          const idI = arr[i].id;
          const idJ = arr[j].id;

          // Pre-swap highlight
          pushStep({
            stepTitle: `Prepare Swap: ${valI} ↔ ${valJ}`,
            statusOverrides: [
              [high, 'pivot'],
              [i, 'swapping'],
              [j, 'swapping'],
            ],
            pointers: [
              { index: i, label: 'i', tone: 'rose' },
              { index: j, label: 'j', tone: 'rose' },
              { index: high, label: 'pivot', tone: 'violet' },
            ],
            activeCodeLine: allLangs(13, 15),
            activeRange: [low, high],
            variables: { low, high, pivot: pivotVal, i, j },
            mentorExplanation: `Swapping ${valI} (at index ${i}) with ${valJ} (at index ${j}) so ${valJ} joins the smaller-than-pivot group on the left!`,
          });

          // Execute swap
          [arr[i], arr[j]] = [arr[j], arr[i]];
          swaps++;

          pushStep({
            stepTitle: `Swapped ${valJ} and ${valI}`,
            statusOverrides: [
              [high, 'pivot'],
              [i, 'swapping'],
              [j, 'swapping'],
            ],
            pointers: [
              { index: i, label: 'i', tone: 'rose' },
              { index: j, label: 'j', tone: 'rose' },
              { index: high, label: 'pivot', tone: 'violet' },
            ],
            activeCodeLine: allLangs(13, 15),
            activeRange: [low, high],
            swappedIds: [idI, idJ],
            variables: { low, high, pivot: pivotVal, i, j },
            mentorExplanation: `Nice! ${valJ} slid smoothly into index ${i} inside the smaller zone, while ${valI} moved right to index ${j}.`,
          });
        } else {
          pushStep({
            stepTitle: `${currentVal} Stays at Index ${i}`,
            statusOverrides: [
              [high, 'pivot'],
              [i, 'comparing'],
            ],
            pointers: [
              { index: i, label: 'i', tone: 'amber' },
              { index: j, label: 'j', tone: 'amber' },
              { index: high, label: 'pivot', tone: 'violet' },
            ],
            activeCodeLine: allLangs(13, 15),
            activeRange: [low, high],
            variables: { low, high, pivot: pivotVal, i, j },
            mentorExplanation: `Both i and j point to index ${i}, so ${currentVal} is already sitting at the boundary — it stays right where it is!`,
          });
        }
      }
    }

    // Place pivot in its final home (i + 1)
    const pivotFinalIndex = i + 1;
    if (pivotFinalIndex !== high) {
      const targetVal = arr[pivotFinalIndex].value;
      const idTarget = arr[pivotFinalIndex].id;
      const idPivot = arr[high].id;

      pushStep({
        stepTitle: `Move Pivot ${pivotVal} to Index ${pivotFinalIndex}`,
        statusOverrides: [
          [pivotFinalIndex, 'swapping'],
          [high, 'swapping'],
        ],
        pointers: [
          { index: pivotFinalIndex, label: 'i+1', tone: 'rose' },
          { index: high, label: 'pivot', tone: 'violet' },
        ],
        activeCodeLine: allLangs(14, 18),
        activeRange: [low, high],
        variables: { low, high, pivot: pivotVal, 'i+1': pivotFinalIndex },
        mentorExplanation: `Scan complete! Now we swap Pivot ${pivotVal} with ${targetVal} at index ${pivotFinalIndex} — right between the smaller and larger halves.`,
      });

      [arr[pivotFinalIndex], arr[high]] = [arr[high], arr[pivotFinalIndex]];
      swaps++;

      pushStep({
        stepTitle: `Pivot ${pivotVal} Lands at Index ${pivotFinalIndex}`,
        statusOverrides: [
          [pivotFinalIndex, 'pivot'],
          [high, 'swapping'],
        ],
        pointers: [{ index: pivotFinalIndex, label: 'pi', tone: 'violet' }],
        activeCodeLine: allLangs(14, 18),
        activeRange: [low, high],
        swappedIds: [idTarget, idPivot],
        variables: { low, high, pivot: pivotVal, pi: pivotFinalIndex },
        mentorExplanation: `Pivot ${pivotVal} arced straight into index ${pivotFinalIndex}. Every box to its left is <= ${pivotVal}, and every box to its right is > ${pivotVal}.`,
      });
    }

    // Lock pivot as sorted
    locked.add(pivotFinalIndex);
    pushStep({
      stepTitle: `Lock Pivot ${pivotVal} in Final Position`,
      pointers: [{ index: pivotFinalIndex, label: 'pi', tone: 'emerald' }],
      activeCodeLine: allLangs(15, 19),
      activeRange: [low, high],
      variables: { low, high, pi: pivotFinalIndex },
      mentorExplanation: `Locked! ${pivotVal} is now permanently in its exact sorted spot at index ${pivotFinalIndex}. We never need to move it again.`,
    });

    return pivotFinalIndex;
  }

  function quickSort(low: number, high: number) {
    if (low < high) {
      pushStep({
        stepTitle: `Partition Range [${low}..${high}]`,
        pointers: [
          { index: low, label: 'low', tone: 'sky' },
          { index: high, label: 'high', tone: 'sky' },
        ],
        activeCodeLine: sameLine(3),
        activeRange: [low, high],
        variables: { low, high },
        mentorExplanation: `Focusing on sub-array indices ${low} through ${high} (${high - low + 1} boxes). Let's partition this slice around a pivot.`,
      });

      const pi = partition(low, high);

      if (low <= pi - 1) {
        pushStep({
          stepTitle: `Recurse Left [${low}..${pi - 1}]`,
          pointers: [
            { index: low, label: 'low', tone: 'sky' },
            { index: pi - 1, label: 'high', tone: 'sky' },
          ],
          activeCodeLine: sameLine(4),
          activeRange: [low, pi - 1],
          variables: { low, high: pi - 1, pi },
          mentorExplanation: `Now let's conquer the left sub-array [${low}..${pi - 1}] — all boxes smaller than our locked pivot.`,
        });
      }
      quickSort(low, pi - 1);

      if (pi + 1 <= high) {
        pushStep({
          stepTitle: `Recurse Right [${pi + 1}..${high}]`,
          pointers: [
            { index: pi + 1, label: 'low', tone: 'sky' },
            { index: high, label: 'high', tone: 'sky' },
          ],
          activeCodeLine: sameLine(5),
          activeRange: [pi + 1, high],
          variables: { low: pi + 1, high, pi },
          mentorExplanation: `Left side is sorted! Now let's conquer the right sub-array [${pi + 1}..${high}].`,
        });
      }
      quickSort(pi + 1, high);
    } else if (low === high && !locked.has(low)) {
      locked.add(low);
      pushStep({
        stepTitle: `Single Box ${arr[low].value} Locked`,
        pointers: [{ index: low, label: 'low=high', tone: 'emerald' }],
        activeCodeLine: sameLine(2),
        activeRange: [low, high],
        variables: { low, high },
        mentorExplanation: `Sub-array [${low}..${high}] has only one box (${arr[low].value}). A single element is already sorted, so we lock it in emerald green!`,
      });
    }
  }

  quickSort(0, arr.length - 1);

  for (let idx = 0; idx < arr.length; idx++) {
    locked.add(idx);
  }

  pushStep({
    stepTitle: 'Quick Sort Complete!',
    activeCodeLine: sameLine(1),
    activeRange: null,
    variables: { comparisons, swaps },
    isComplete: true,
    mentorExplanation: `Every box is locked in sorted ascending order! Quick Sort finished in ${comparisons} comparisons and ${swaps} swaps.`,
  });

  return snapshots;
}

// ============================================================================
// BUBBLE SORT — Deterministic Snapshot Engine
// ============================================================================
function generateBubbleSortSnapshots(inputValues: number[]): StepSnapshot[] {
  const arr = inputValues.map((value, idx) => ({ id: `box-${idx}`, value }));
  const locked = new Set<number>();
  const snapshots: StepSnapshot[] = [];
  let comparisons = 0;
  let swaps = 0;

  const pushStep = (params: {
    stepTitle: string;
    statusOverrides?: [number, BoxStatus][];
    pointers?: PointerMarker[];
    activeCodeLine: Record<LanguageId, number>;
    mentorExplanation: string;
    activeRange?: [number, number] | null;
    swappedIds?: [string, string] | null;
    variables?: Record<string, string | number>;
    isComplete?: boolean;
  }) => {
    snapshots.push({
      stepIndex: snapshots.length,
      stepTitle: params.stepTitle,
      arrayState: cloneBoxes(arr, new Map(params.statusOverrides ?? []), locked),
      pointers: params.pointers ?? [],
      activeCodeLine: params.activeCodeLine,
      mentorExplanation: params.mentorExplanation,
      activeRange: params.activeRange ?? null,
      swappedIds: params.swappedIds ?? null,
      variables: params.variables,
      comparisons,
      swaps,
      isComplete: params.isComplete,
    });
  };

  const cLine = (py: number, cpp: number, c: number): Record<LanguageId, number> => ({
    python: py,
    cpp,
    java: cpp,
    javascript: cpp,
    c,
  });

  pushStep({
    stepTitle: 'Ready to Run Bubble Sort',
    activeCodeLine: sameLine(1),
    activeRange: [0, arr.length - 1],
    variables: { n: arr.length },
    mentorExplanation: `Bubble Sort sweeps left-to-right comparing neighboring pairs. Whenever a left box is larger than its right neighbor, they swap — bubbling the biggest value to the end!`,
  });

  const n = arr.length;
  for (let i = 0; i < n - 1; i++) {
    let swapped = false;
    const unsortedEnd = n - 1 - i;

    for (let j = 0; j < unsortedEnd; j++) {
      const leftVal = arr[j].value;
      const rightVal = arr[j + 1].value;
      comparisons++;

      pushStep({
        stepTitle: `Compare Neighbors ${leftVal} and ${rightVal}`,
        statusOverrides: [
          [j, 'comparing'],
          [j + 1, 'comparing'],
        ],
        pointers: [
          { index: j, label: 'j', tone: 'amber' },
          { index: j + 1, label: 'j+1', tone: 'amber' },
        ],
        activeCodeLine: cLine(6, 6, 5),
        activeRange: [0, unsortedEnd],
        variables: { pass: i + 1, j, 'arr[j]': leftVal, 'arr[j+1]': rightVal },
        mentorExplanation:
          leftVal > rightVal
            ? `${leftVal} is greater than ${rightVal}, so they are out of order. Let's swap these two neighbors!`
            : `${leftVal} <= ${rightVal}, so this pair is already in the right order. Moving to the next pair.`,
      });

      if (leftVal > rightVal) {
        const idA = arr[j].id;
        const idB = arr[j + 1].id;

        pushStep({
          stepTitle: `Swap ${leftVal} ↔ ${rightVal}`,
          statusOverrides: [
            [j, 'swapping'],
            [j + 1, 'swapping'],
          ],
          pointers: [
            { index: j, label: 'j', tone: 'rose' },
            { index: j + 1, label: 'j+1', tone: 'rose' },
          ],
          activeCodeLine: cLine(7, 7, 6),
          activeRange: [0, unsortedEnd],
          variables: { pass: i + 1, j },
          mentorExplanation: `Lifting ${leftVal} over ${rightVal} so the larger value bubbles one slot closer to the right edge.`,
        });

        [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
        swaps++;
        swapped = true;

        pushStep({
          stepTitle: `Swapped ${rightVal} and ${leftVal}`,
          statusOverrides: [
            [j, 'swapping'],
            [j + 1, 'swapping'],
          ],
          pointers: [
            { index: j, label: 'j', tone: 'rose' },
            { index: j + 1, label: 'j+1', tone: 'rose' },
          ],
          activeCodeLine: cLine(7, 7, 6),
          activeRange: [0, unsortedEnd],
          swappedIds: [idA, idB],
          variables: { pass: i + 1, j, swapped: 'true' },
          mentorExplanation: `Swapped! ${leftVal} moved right to index ${j + 1}, and ${rightVal} tucked into index ${j}.`,
        });
      }
    }

    locked.add(unsortedEnd);
    pushStep({
      stepTitle: `Lock ${arr[unsortedEnd].value} at Index ${unsortedEnd}`,
      pointers: [{ index: unsortedEnd, label: 'sorted', tone: 'emerald' }],
      activeCodeLine: cLine(9, 11, 10),
      activeRange: [0, Math.max(0, unsortedEnd - 1)],
      variables: { pass: i + 1, swapped: String(swapped) },
      mentorExplanation: `Pass ${i + 1} finished! ${arr[unsortedEnd].value} bubbled all the way to index ${unsortedEnd} and is now locked in place.`,
    });

    if (!swapped) {
      for (let k = 0; k < n; k++) locked.add(k);
      pushStep({
        stepTitle: 'Early Exit — Already Sorted!',
        activeCodeLine: cLine(10, 11, 10),
        variables: { pass: i + 1, swapped: 'false' },
        isComplete: true,
        mentorExplanation: `Zero swaps happened during pass ${i + 1}! That proves every remaining box is already sorted, so Bubble Sort stops early.`,
      });
      return snapshots;
    }
  }

  for (let k = 0; k < n; k++) locked.add(k);
  pushStep({
    stepTitle: 'Bubble Sort Complete!',
    activeCodeLine: sameLine(1),
    variables: { comparisons, swaps },
    isComplete: true,
    mentorExplanation: `All ${n} boxes are sorted in ascending order after ${comparisons} comparisons and ${swaps} swaps!`,
  });

  return snapshots;
}

// ============================================================================
// INSERTION SORT — Deterministic Snapshot Engine
// ============================================================================
function generateInsertionSortSnapshots(inputValues: number[]): StepSnapshot[] {
  const arr = inputValues.map((value, idx) => ({ id: `box-${idx}`, value }));
  const locked = new Set<number>([0]);
  const snapshots: StepSnapshot[] = [];
  let comparisons = 0;
  let swaps = 0;

  const pushStep = (params: {
    stepTitle: string;
    statusOverrides?: [number, BoxStatus][];
    pointers?: PointerMarker[];
    activeCodeLine: Record<LanguageId, number>;
    mentorExplanation: string;
    activeRange?: [number, number] | null;
    swappedIds?: [string, string] | null;
    variables?: Record<string, string | number>;
    isComplete?: boolean;
  }) => {
    snapshots.push({
      stepIndex: snapshots.length,
      stepTitle: params.stepTitle,
      arrayState: cloneBoxes(arr, new Map(params.statusOverrides ?? []), locked),
      pointers: params.pointers ?? [],
      activeCodeLine: params.activeCodeLine,
      mentorExplanation: params.mentorExplanation,
      activeRange: params.activeRange ?? null,
      swappedIds: params.swappedIds ?? null,
      variables: params.variables,
      comparisons,
      swaps,
      isComplete: params.isComplete,
    });
  };

  pushStep({
    stepTitle: 'Ready to Run Insertion Sort',
    activeCodeLine: sameLine(1),
    activeRange: [0, 0],
    pointers: [{ index: 0, label: 'sorted', tone: 'emerald' }],
    variables: { n: arr.length },
    mentorExplanation: `Just like sorting playing cards in your hand, we treat index 0 (${arr[0].value}) as our initial sorted hand and insert each new box into its right place.`,
  });

  for (let i = 1; i < arr.length; i++) {
    const keyVal = arr[i].value;

    pushStep({
      stepTitle: `Pick Key Box ${keyVal}`,
      statusOverrides: [[i, 'pivot']],
      pointers: [{ index: i, label: 'i (key)', tone: 'violet' }],
      activeCodeLine: sameLine(3),
      activeRange: [0, i],
      variables: { i, key: keyVal },
      mentorExplanation: `We pick up box ${keyVal} at index ${i} and walk it leftward until everything before it is smaller or equal.`,
    });

    let j = i;
    while (j > 0) {
      const leftVal = arr[j - 1].value;
      const curVal = arr[j].value;
      comparisons++;

      pushStep({
        stepTitle: `Compare ${leftVal} > ${curVal}`,
        statusOverrides: [
          [j - 1, 'comparing'],
          [j, 'pivot'],
        ],
        pointers: [
          { index: j - 1, label: 'j-1', tone: 'amber' },
          { index: j, label: 'j', tone: 'violet' },
        ],
        activeCodeLine: sameLine(5),
        activeRange: [0, i],
        variables: { i, j, key: keyVal, 'arr[j-1]': leftVal },
        mentorExplanation:
          leftVal > curVal
            ? `${leftVal} is bigger than our key ${curVal}, so we swap them to slide ${curVal} one slot left.`
            : `${leftVal} <= ${curVal}! Our key ${curVal} has found its sorted spot at index ${j}.`,
      });

      if (leftVal > curVal) {
        const idA = arr[j - 1].id;
        const idB = arr[j].id;

        [arr[j - 1], arr[j]] = [arr[j], arr[j - 1]];
        swaps++;

        pushStep({
          stepTitle: `Slide ${curVal} Left Past ${leftVal}`,
          statusOverrides: [
            [j - 1, 'swapping'],
            [j, 'swapping'],
          ],
          pointers: [
            { index: j - 1, label: 'j-1', tone: 'rose' },
            { index: j, label: 'j', tone: 'rose' },
          ],
          activeCodeLine: sameLine(6),
          activeRange: [0, i],
          swappedIds: [idA, idB],
          variables: { i, j: j - 1, key: keyVal },
          mentorExplanation: `Slid ${curVal} to index ${j - 1} and bumped ${leftVal} right to index ${j}.`,
        });
        j--;
      } else {
        break;
      }
    }

    for (let k = 0; k <= i; k++) locked.add(k);
    pushStep({
      stepTitle: `Sorted Prefix [0..${i}] Grown`,
      pointers: [{ index: j, label: 'placed', tone: 'emerald' }],
      activeCodeLine: sameLine(2),
      activeRange: [0, i],
      variables: { i, key: keyVal },
      mentorExplanation: `Boxes 0 through ${i} are now completely sorted relative to each other!`,
    });
  }

  pushStep({
    stepTitle: 'Insertion Sort Complete!',
    activeCodeLine: sameLine(1),
    variables: { comparisons, swaps },
    isComplete: true,
    mentorExplanation: `Every box has been inserted into its sorted position in ${comparisons} comparisons and ${swaps} shifts.`,
  });

  return snapshots;
}

// ============================================================================
// MERGE SORT — Deterministic Snapshot Engine (In-Place Visual Merge for Persistent Box IDs)
// ============================================================================
function generateMergeSortSnapshots(inputValues: number[]): StepSnapshot[] {
  const arr = inputValues.map((value, idx) => ({ id: `box-${idx}`, value }));
  const locked = new Set<number>();
  const snapshots: StepSnapshot[] = [];
  let comparisons = 0;
  let swaps = 0;

  const pushStep = (params: {
    stepTitle: string;
    statusOverrides?: [number, BoxStatus][];
    pointers?: PointerMarker[];
    activeCodeLine: Record<LanguageId, number>;
    mentorExplanation: string;
    activeRange?: [number, number] | null;
    swappedIds?: [string, string] | null;
    variables?: Record<string, string | number>;
    isComplete?: boolean;
  }) => {
    snapshots.push({
      stepIndex: snapshots.length,
      stepTitle: params.stepTitle,
      arrayState: cloneBoxes(arr, new Map(params.statusOverrides ?? []), locked),
      pointers: params.pointers ?? [],
      activeCodeLine: params.activeCodeLine,
      mentorExplanation: params.mentorExplanation,
      activeRange: params.activeRange ?? null,
      swappedIds: params.swappedIds ?? null,
      variables: params.variables,
      comparisons,
      swaps,
      isComplete: params.isComplete,
    });
  };

  pushStep({
    stepTitle: 'Ready to Run Merge Sort',
    activeCodeLine: sameLine(1),
    activeRange: [0, arr.length - 1],
    variables: { left: 0, right: arr.length - 1 },
    mentorExplanation: `Merge Sort uses Divide & Conquer: it splits the boxes in half recursively until single boxes remain, then merges sorted halves back together.`,
  });

  function merge(left: number, mid: number, right: number) {
    let i = left;
    let m = mid;
    let j = mid + 1;

    pushStep({
      stepTitle: `Merge Halves [${left}..${mid}] & [${mid + 1}..${right}]`,
      pointers: [
        { index: i, label: 'i', tone: 'amber' },
        { index: m, label: 'mid', tone: 'violet' },
        { index: j, label: 'j', tone: 'sky' },
      ],
      activeCodeLine: allLangs(10, 11),
      activeRange: [left, right],
      variables: { left, mid, right, i, j },
      mentorExplanation: `Both halves [${left}..${mid}] and [${mid + 1}..${right}] are individually sorted. Let's weave them into one sorted range!`,
    });

    while (i <= m && j <= right) {
      const leftVal = arr[i].value;
      const rightVal = arr[j].value;
      comparisons++;

      pushStep({
        stepTitle: `Compare ${leftVal} vs ${rightVal}`,
        statusOverrides: [
          [i, 'comparing'],
          [j, 'comparing'],
        ],
        pointers: [
          { index: i, label: 'i', tone: 'amber' },
          { index: j, label: 'j', tone: 'amber' },
        ],
        activeCodeLine: allLangs(12, 13),
        activeRange: [left, right],
        variables: { left, right, i, j, 'arr[i]': leftVal, 'arr[j]': rightVal },
        mentorExplanation:
          leftVal <= rightVal
            ? `${leftVal} <= ${rightVal}, so ${leftVal} stays at index ${i} and pointer i moves forward.`
            : `${rightVal} < ${leftVal}! We pull ${rightVal} forward into index ${i} and shift the boxes between them right.`,
      });

      if (leftVal <= rightVal) {
        i++;
      } else {
        // Shift box at j smoothly down to index i via adjacent steps (or direct arc jump)
        const movingBox = arr[j];
        const displacedBox = arr[i];
        arr.splice(j, 1);
        arr.splice(i, 0, movingBox);
        swaps++;

        pushStep({
          stepTitle: `Insert ${movingBox.value} at Index ${i}`,
          statusOverrides: [
            [i, 'swapping'],
            [i + 1, 'swapping'],
          ],
          pointers: [
            { index: i, label: 'i', tone: 'rose' },
            { index: j, label: 'j', tone: 'sky' },
          ],
          activeCodeLine: allLangs(15, 16),
          activeRange: [left, right],
          swappedIds: [movingBox.id, displacedBox.id],
          variables: { left, right, i, j },
          mentorExplanation: `Moved ${movingBox.value} into slot ${i} ahead of ${displacedBox.value} to keep the merged sequence in order.`,
        });

        i++;
        m++;
        j++;
      }
    }

    if (left === 0 && right === arr.length - 1) {
      for (let k = left; k <= right; k++) locked.add(k);
    }

    pushStep({
      stepTitle: `Merged Range [${left}..${right}]`,
      statusOverrides: Array.from({ length: right - left + 1 }, (_, offset) => [
        left + offset,
        'sorted' as BoxStatus,
      ]),
      activeCodeLine: sameLine(7),
      activeRange: [left, right],
      variables: { left, right },
      mentorExplanation: `Range [${left}..${right}] is now cleanly merged in ascending order!`,
    });
  }

  function mergeSort(left: number, right: number) {
    if (left >= right) {
      return;
    }
    const mid = Math.floor((left + right) / 2);

    pushStep({
      stepTitle: `Split [${left}..${right}] at mid = ${mid}`,
      statusOverrides: [[mid, 'pivot']],
      pointers: [
        { index: left, label: 'left', tone: 'sky' },
        { index: mid, label: 'mid', tone: 'violet' },
        { index: right, label: 'right', tone: 'sky' },
      ],
      activeCodeLine: sameLine(4),
      activeRange: [left, right],
      variables: { left, mid, right },
      mentorExplanation: `Dividing range [${left}..${right}] at midpoint ${mid} into [${left}..${mid}] and [${mid + 1}..${right}].`,
    });

    mergeSort(left, mid);
    mergeSort(mid + 1, right);
    merge(left, mid, right);
  }

  mergeSort(0, arr.length - 1);

  for (let k = 0; k < arr.length; k++) locked.add(k);
  pushStep({
    stepTitle: 'Merge Sort Complete!',
    activeCodeLine: sameLine(1),
    variables: { comparisons, swaps },
    isComplete: true,
    mentorExplanation: `All halves have been merged back into one sorted array in ${comparisons} comparisons and ${swaps} insertions!`,
  });

  return snapshots;
}

// ============================================================================
// BINARY SEARCH — Deterministic Snapshot Engine
// ============================================================================
function generateBinarySearchSnapshots(inputValues: number[], customTarget?: number): StepSnapshot[] {
  const sortedValues = [...inputValues].sort((a, b) => a - b);
  const arr = sortedValues.map((value, idx) => ({ id: `box-${idx}`, value }));
  const target =
    customTarget !== undefined
      ? customTarget
      : sortedValues[Math.floor(sortedValues.length * 0.65)] ?? sortedValues[0];

  const snapshots: StepSnapshot[] = [];
  let comparisons = 0;

  const pushStep = (params: {
    stepTitle: string;
    statusOverrides?: [number, BoxStatus][];
    pointers?: PointerMarker[];
    activeCodeLine: Record<LanguageId, number>;
    mentorExplanation: string;
    activeRange?: [number, number] | null;
    variables?: Record<string, string | number>;
    isComplete?: boolean;
    foundIndex?: number | null;
  }) => {
    const statusMap = new Map<number, BoxStatus>(params.statusOverrides ?? []);
    snapshots.push({
      stepIndex: snapshots.length,
      stepTitle: params.stepTitle,
      arrayState: arr.map((item, idx) => ({
        id: item.id,
        value: item.value,
        status: statusMap.get(idx) ?? 'default',
      })),
      pointers: params.pointers ?? [],
      activeCodeLine: params.activeCodeLine,
      mentorExplanation: params.mentorExplanation,
      activeRange: params.activeRange ?? null,
      variables: params.variables,
      comparisons,
      swaps: 0,
      isComplete: params.isComplete,
      targetValue: target,
      foundIndex: params.foundIndex ?? null,
    });
  };

  let low = 0;
  let high = arr.length - 1;

  pushStep({
    stepTitle: `Search Sorted Boxes for ${target}`,
    pointers: [
      { index: low, label: 'low', tone: 'sky' },
      { index: high, label: 'high', tone: 'sky' },
    ],
    activeCodeLine: sameLine(2),
    activeRange: [low, high],
    variables: { target, low, high },
    mentorExplanation: `Binary Search requires sorted boxes, so we sorted your array first. We're hunting for ${target} between index ${low} and index ${high}.`,
  });

  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    const midVal = arr[mid].value;
    comparisons++;

    pushStep({
      stepTitle: `Inspect Middle Box ${midVal} (Index ${mid})`,
      statusOverrides: [[mid, 'pivot']],
      pointers: [
        { index: low, label: 'low', tone: 'sky' },
        { index: mid, label: 'mid', tone: 'violet' },
        { index: high, label: 'high', tone: 'sky' },
      ],
      activeCodeLine: sameLine(4),
      activeRange: [low, high],
      variables: { target, low, mid, high, 'arr[mid]': midVal },
      mentorExplanation: `The midpoint between ${low} and ${high} is index ${mid}, holding ${midVal}. Let's compare ${midVal} against our target ${target}.`,
    });

    if (midVal === target) {
      pushStep({
        stepTitle: `Found ${target} at Index ${mid}!`,
        statusOverrides: [[mid, 'sorted']],
        pointers: [{ index: mid, label: 'FOUND', tone: 'emerald' }],
        activeCodeLine: sameLine(6),
        activeRange: [mid, mid],
        variables: { target, mid, comparisons },
        isComplete: true,
        foundIndex: mid,
        mentorExplanation: `Bullseye! arr[${mid}] equals ${target}. Binary Search found it in just ${comparisons} comparison${comparisons === 1 ? '' : 's'}!`,
      });
      return snapshots;
    } else if (midVal < target) {
      pushStep({
        stepTitle: `${midVal} < ${target} — Eliminate Left Half`,
        statusOverrides: [[mid, 'comparing']],
        pointers: [
          { index: low, label: 'low', tone: 'sky' },
          { index: mid, label: 'mid', tone: 'amber' },
          { index: high, label: 'high', tone: 'sky' },
        ],
        activeCodeLine: sameLine(8),
        activeRange: [low, high],
        variables: { target, low, mid, high },
        mentorExplanation: `${midVal} is smaller than ${target}. Because the array is sorted, ${target} cannot be in [${low}..${mid}] — we jump low to ${mid + 1}!`,
      });
      low = mid + 1;
    } else {
      pushStep({
        stepTitle: `${midVal} > ${target} — Eliminate Right Half`,
        statusOverrides: [[mid, 'comparing']],
        pointers: [
          { index: low, label: 'low', tone: 'sky' },
          { index: mid, label: 'mid', tone: 'amber' },
          { index: high, label: 'high', tone: 'sky' },
        ],
        activeCodeLine: sameLine(10),
        activeRange: [low, high],
        variables: { target, low, mid, high },
        mentorExplanation: `${midVal} is larger than ${target}. That rules out everything in [${mid}..${high}], so we pull high down to ${mid - 1}!`,
      });
      high = mid - 1;
    }
  }

  pushStep({
    stepTitle: `${target} Not Found in Array`,
    activeCodeLine: allLangs(11, 12),
    activeRange: null,
    variables: { target, low, high, result: -1 },
    isComplete: true,
    foundIndex: -1,
    mentorExplanation: `low (${low}) crossed past high (${high}), meaning no search range remains. Target ${target} isn't in these boxes, so we return -1.`,
  });

  return snapshots;
}

export interface SnapshotOptions {
  binarySearchTarget?: number;
  astarWalls?: string[];
}

export function generateSnapshots(
  algorithmId: AlgorithmId,
  inputValues: number[],
  options: SnapshotOptions = {}
): StepSnapshot[] {
  const safeValues = inputValues.length >= 2 ? inputValues : [45, 12, 89, 33, 7];

  switch (algorithmId) {
    // Core DSA
    case 'quick-sort':
      return generateQuickSortSnapshots(safeValues);
    case 'merge-sort':
      return generateMergeSortSnapshots(safeValues);
    case 'bubble-sort':
      return generateBubbleSortSnapshots(safeValues);
    case 'insertion-sort':
      return generateInsertionSortSnapshots(safeValues);
    case 'binary-search':
      return generateBinarySearchSnapshots(safeValues, options.binarySearchTarget);
    // Advanced DSA
    case 'avl-tree':
      return generateAvlTreeSnapshots(safeValues);
    case 'heap-sort':
      return generateHeapSortSnapshots(safeValues);
    case 'dijkstra':
      return generateDijkstraSnapshots();
    case 'kruskal-mst':
      return generateKruskalSnapshots();
    case 'knapsack-dp':
      return generateKnapsackSnapshots();
    // Artificial Intelligence & Machine Learning
    case 'astar-search':
      return generateAStarSnapshots(options.astarWalls);
    case 'minimax-ab':
      return generateMinimaxSnapshots();
    case 'kmeans':
      return generateKMeansSnapshots();
    case 'gradient-descent':
      return generateGradientDescentSnapshots();
    case 'neural-backprop':
      return generateNeuralBackpropSnapshots();
    case 'q-learning':
      return generateQLearningSnapshots();
  }
}
