import {
  AlgorithmCategory,
  AlgorithmDefinition,
  AlgorithmId,
  LanguageOption,
} from '../types/dsa';

export const LANGUAGES: LanguageOption[] = [
  { id: 'python', label: 'Python', shortLabel: 'PY' },
  { id: 'cpp', label: 'C++', shortLabel: 'C++' },
  { id: 'java', label: 'Java', shortLabel: 'Java' },
  { id: 'javascript', label: 'JavaScript', shortLabel: 'JS' },
  { id: 'c', label: 'C', shortLabel: 'C' },
];

export const ALGORITHMS: Record<AlgorithmId, AlgorithmDefinition> = {
  // ==========================================================================
  // CORE DSA
  // ==========================================================================
  'quick-sort': {
    id: 'quick-sort',
    name: 'Quick Sort',
    category: 'Core DSA',
    visualMode: 'array',
    supportsCustomArray: true,
    timeComplexity: 'O(n log n) avg',
    spaceComplexity: 'O(log n)',
    tagline: 'Pick a pivot, partition smaller values left, and lock the pivot in place.',
    filenames: {
      python: 'quick_sort.py',
      cpp: 'quick_sort.cpp',
      java: 'QuickSort.java',
      javascript: 'quickSort.js',
      c: 'quick_sort.c',
    },
    code: {
      python: [
        'def quick_sort(arr, low, high):',
        '    if low < high:',
        '        pi = partition(arr, low, high)',
        '        quick_sort(arr, low, pi - 1)',
        '        quick_sort(arr, pi + 1, high)',
        '',
        'def partition(arr, low, high):',
        '    pivot = arr[high]',
        '    i = low - 1',
        '    for j in range(low, high):',
        '        if arr[j] <= pivot:',
        '            i += 1',
        '            arr[i], arr[j] = arr[j], arr[i]',
        '    arr[i + 1], arr[high] = arr[high], arr[i + 1]',
        '    return i + 1',
      ],
      cpp: [
        'void quickSort(vector<int>& arr, int low, int high) {',
        '    if (low < high) {',
        '        int pi = partition(arr, low, high);',
        '        quickSort(arr, low, pi - 1);',
        '        quickSort(arr, pi + 1, high);',
        '    }',
        '}',
        '',
        'int partition(vector<int>& arr, int low, int high) {',
        '    int pivot = arr[high];',
        '    int i = low - 1;',
        '    for (int j = low; j < high; j++) {',
        '        if (arr[j] <= pivot) {',
        '            i++;',
        '            swap(arr[i], arr[j]);',
        '        }',
        '    }',
        '    swap(arr[i + 1], arr[high]);',
        '    return i + 1;',
        '}',
      ],
      java: [
        'void quickSort(int[] arr, int low, int high) {',
        '    if (low < high) {',
        '        int pi = partition(arr, low, high);',
        '        quickSort(arr, low, pi - 1);',
        '        quickSort(arr, pi + 1, high);',
        '    }',
        '}',
        '',
        'int partition(int[] arr, int low, int high) {',
        '    int pivot = arr[high];',
        '    int i = low - 1;',
        '    for (int j = low; j < high; j++) {',
        '        if (arr[j] <= pivot) {',
        '            i++;',
        '            swap(arr, i, j);',
        '        }',
        '    }',
        '    swap(arr, i + 1, high);',
        '    return i + 1;',
        '}',
      ],
      javascript: [
        'function quickSort(arr, low, high) {',
        '    if (low < high) {',
        '        const pi = partition(arr, low, high);',
        '        quickSort(arr, low, pi - 1);',
        '        quickSort(arr, pi + 1, high);',
        '    }',
        '}',
        '',
        'function partition(arr, low, high) {',
        '    const pivot = arr[high];',
        '    let i = low - 1;',
        '    for (let j = low; j < high; j++) {',
        '        if (arr[j] <= pivot) {',
        '            i++;',
        '            [arr[i], arr[j]] = [arr[j], arr[i]];',
        '        }',
        '    }',
        '    [arr[i + 1], arr[high]] = [arr[high], arr[i + 1]];',
        '    return i + 1;',
        '}',
      ],
      c: [
        'void quickSort(int arr[], int low, int high) {',
        '    if (low < high) {',
        '        int pi = partition(arr, low, high);',
        '        quickSort(arr, low, pi - 1);',
        '        quickSort(arr, pi + 1, high);',
        '    }',
        '}',
        '',
        'int partition(int arr[], int low, int high) {',
        '    int pivot = arr[high];',
        '    int i = low - 1;',
        '    for (int j = low; j < high; j++) {',
        '        if (arr[j] <= pivot) {',
        '            i++;',
        '            swap(&arr[i], &arr[j]);',
        '        }',
        '    }',
        '    swap(&arr[i + 1], &arr[high]);',
        '    return i + 1;',
        '}',
      ],
    },
    liveStarter: {
      python: `# Edit this Quick Sort and click "Run Live"!
def partition(arr, low, high):
    pivot = arr[high]
    viz.pivot(high, f"Pivot is {pivot}")
    i = low - 1
    for j in range(low, high):
        viz.compare(j, high, f"Comparing {arr[j]} with pivot {pivot}")
        if arr[j] <= pivot:
            i = i + 1
            if i != j:
                viz.swap(i, j, f"Moving {arr[j]} left of pivot")
    if i + 1 != high:
        viz.swap(i + 1, high, f"Placing pivot {pivot} at index {i + 1}")
    viz.lock(i + 1, f"Pivot {pivot} locked in place!")
    return i + 1

def quick_sort(arr, low, high):
    if low < high:
        viz.range(low, high)
        pi = partition(arr, low, high)
        quick_sort(arr, low, pi - 1)
        quick_sort(arr, pi + 1, high)
    elif low == high:
        viz.lock(low, f"Single box {arr[low]} locked!")

quick_sort(arr, 0, len(arr) - 1)`,
      javascript: `// Edit this Quick Sort and click "Run Live"!
function partition(arr, low, high) {
  const pivot = arr[high];
  viz.pivot(high, "Pivot is " + pivot);
  let i = low - 1;
  for (let j = low; j < high; j++) {
    viz.compare(j, high, "Comparing " + arr[j] + " with pivot " + pivot);
    if (arr[j] <= pivot) {
      i++;
      if (i !== j) {
        viz.swap(i, j, "Moving " + arr[j] + " left of pivot");
      }
    }
  }
  if (i + 1 !== high) {
    viz.swap(i + 1, high, "Placing pivot " + pivot + " at index " + (i + 1));
  }
  viz.lock(i + 1, "Pivot " + pivot + " locked in place!");
  return i + 1;
}

function quickSort(arr, low, high) {
  if (low < high) {
    viz.range(low, high);
    const pi = partition(arr, low, high);
    quickSort(arr, low, pi - 1);
    quickSort(arr, pi + 1, high);
  } else if (low === high) {
    viz.lock(low, "Single box " + arr[low] + " locked!");
  }
}

quickSort(arr, 0, arr.length - 1);`,
    },
  },

  'merge-sort': {
    id: 'merge-sort',
    name: 'Merge Sort',
    category: 'Core DSA',
    visualMode: 'array',
    supportsCustomArray: true,
    timeComplexity: 'O(n log n)',
    spaceComplexity: 'O(n)',
    tagline: 'Split the array into halves, sort each half, and weave them back in order.',
    filenames: {
      python: 'merge_sort.py',
      cpp: 'merge_sort.cpp',
      java: 'MergeSort.java',
      javascript: 'mergeSort.js',
      c: 'merge_sort.c',
    },
    code: {
      python: [
        'def merge_sort(arr, left, right):',
        '    if left >= right:',
        '        return',
        '    mid = (left + right) // 2',
        '    merge_sort(arr, left, mid)',
        '    merge_sort(arr, mid + 1, right)',
        '    merge(arr, left, mid, right)',
        '',
        'def merge(arr, left, mid, right):',
        '    i, j = left, mid + 1',
        '    while i <= mid and j <= right:',
        '        if arr[i] <= arr[j]:',
        '            i += 1',
        '        else:',
        '            shift_left(arr, j, i)',
        '            i += 1; mid += 1; j += 1',
      ],
      cpp: [
        'void mergeSort(vector<int>& arr, int left, int right) {',
        '    if (left >= right)',
        '        return;',
        '    int mid = left + (right - left) / 2;',
        '    mergeSort(arr, left, mid);',
        '    mergeSort(arr, mid + 1, right);',
        '    merge(arr, left, mid, right);',
        '}',
        '',
        'void merge(vector<int>& arr, int left, int mid, int right) {',
        '    int i = left, j = mid + 1;',
        '    while (i <= mid && j <= right) {',
        '        if (arr[i] <= arr[j]) {',
        '            i++;',
        '        } else {',
        '            shiftLeft(arr, j, i);',
        '            i++; mid++; j++;',
        '        }',
        '    }',
        '}',
      ],
      java: [
        'void mergeSort(int[] arr, int left, int right) {',
        '    if (left >= right)',
        '        return;',
        '    int mid = left + (right - left) / 2;',
        '    mergeSort(arr, left, mid);',
        '    mergeSort(arr, mid + 1, right);',
        '    merge(arr, left, mid, right);',
        '}',
        '',
        'void merge(int[] arr, int left, int mid, int right) {',
        '    int i = left, j = mid + 1;',
        '    while (i <= mid && j <= right) {',
        '        if (arr[i] <= arr[j]) {',
        '            i++;',
        '        } else {',
        '            shiftLeft(arr, j, i);',
        '            i++; mid++; j++;',
        '        }',
        '    }',
        '}',
      ],
      javascript: [
        'function mergeSort(arr, left, right) {',
        '    if (left >= right)',
        '        return;',
        '    const mid = Math.floor((left + right) / 2);',
        '    mergeSort(arr, left, mid);',
        '    mergeSort(arr, mid + 1, right);',
        '    merge(arr, left, mid, right);',
        '}',
        '',
        'function merge(arr, left, mid, right) {',
        '    let i = left, j = mid + 1;',
        '    while (i <= mid && j <= right) {',
        '        if (arr[i] <= arr[j]) {',
        '            i++;',
        '        } else {',
        '            shiftLeft(arr, j, i);',
        '            i++; mid++; j++;',
        '        }',
        '    }',
        '}',
      ],
      c: [
        'void mergeSort(int arr[], int left, int right) {',
        '    if (left >= right)',
        '        return;',
        '    int mid = left + (right - left) / 2;',
        '    mergeSort(arr, left, mid);',
        '    mergeSort(arr, mid + 1, right);',
        '    merge(arr, left, mid, right);',
        '}',
        '',
        'void merge(int arr[], int left, int mid, int right) {',
        '    int i = left, j = mid + 1;',
        '    while (i <= mid && j <= right) {',
        '        if (arr[i] <= arr[j]) {',
        '            i++;',
        '        } else {',
        '            shiftLeft(arr, j, i);',
        '            i++; mid++; j++;',
        '        }',
        '    }',
        '}',
      ],
    },
    liveStarter: {
      python: `# Edit this Merge Sort and click "Run Live"!
def merge(arr, left, mid, right):
    viz.range(left, right)
    i = left
    j = mid + 1
    while i <= mid and j <= right:
        viz.compare(i, j, f"Comparing {arr[i]} vs {arr[j]}")
        if arr[i] <= arr[j]:
            i = i + 1
        else:
            k = j
            while k > i:
                viz.swap(k - 1, k, f"Shifting {arr[k]} into merged order")
                k = k - 1
            i = i + 1
            mid = mid + 1
            j = j + 1

def merge_sort(arr, left, right):
    if left >= right:
        return
    mid = (left + right) // 2
    viz.pivot(mid, f"Split at mid={mid}")
    merge_sort(arr, left, mid)
    merge_sort(arr, mid + 1, right)
    merge(arr, left, mid, right)

merge_sort(arr, 0, len(arr) - 1)
for idx in range(0, len(arr)):
    viz.lock(idx)`,
      javascript: `// Edit this Merge Sort and click "Run Live"!
function merge(arr, left, mid, right) {
  viz.range(left, right);
  let i = left, j = mid + 1;
  while (i <= mid && j <= right) {
    viz.compare(i, j, "Comparing " + arr[i] + " vs " + arr[j]);
    if (arr[i] <= arr[j]) {
      i++;
    } else {
      for (let k = j; k > i; k--) {
        viz.swap(k - 1, k, "Shifting " + arr[k] + " left into merged order");
      }
      i++; mid++; j++;
    }
  }
}

function mergeSort(arr, left, right) {
  if (left >= right) return;
  const mid = Math.floor((left + right) / 2);
  viz.pivot(mid, "Split at mid = " + mid);
  mergeSort(arr, left, mid);
  mergeSort(arr, mid + 1, right);
  merge(arr, left, mid, right);
}

mergeSort(arr, 0, arr.length - 1);
for (let k = 0; k < arr.length; k++) viz.lock(k);`,
    },
  },

  'bubble-sort': {
    id: 'bubble-sort',
    name: 'Bubble Sort',
    category: 'Core DSA',
    visualMode: 'array',
    supportsCustomArray: true,
    timeComplexity: 'O(n²)',
    spaceComplexity: 'O(1)',
    tagline: 'Compare neighboring boxes and float the largest value to the end each pass.',
    filenames: {
      python: 'bubble_sort.py',
      cpp: 'bubble_sort.cpp',
      java: 'BubbleSort.java',
      javascript: 'bubbleSort.js',
      c: 'bubble_sort.c',
    },
    code: {
      python: [
        'def bubble_sort(arr):',
        '    n = len(arr)',
        '    for i in range(n - 1):',
        '        swapped = False',
        '        for j in range(n - 1 - i):',
        '            if arr[j] > arr[j + 1]:',
        '                arr[j], arr[j + 1] = arr[j + 1], arr[j]',
        '                swapped = True',
        '        if not swapped:',
        '            break',
      ],
      cpp: [
        'void bubbleSort(vector<int>& arr) {',
        '    int n = arr.size();',
        '    for (int i = 0; i < n - 1; i++) {',
        '        bool swapped = false;',
        '        for (int j = 0; j < n - 1 - i; j++) {',
        '            if (arr[j] > arr[j + 1]) {',
        '                swap(arr[j], arr[j + 1]);',
        '                swapped = true;',
        '            }',
        '        }',
        '        if (!swapped) break;',
        '    }',
        '}',
      ],
      java: [
        'void bubbleSort(int[] arr) {',
        '    int n = arr.length;',
        '    for (int i = 0; i < n - 1; i++) {',
        '        boolean swapped = false;',
        '        for (int j = 0; j < n - 1 - i; j++) {',
        '            if (arr[j] > arr[j + 1]) {',
        '                swap(arr, j, j + 1);',
        '                swapped = true;',
        '            }',
        '        }',
        '        if (!swapped) break;',
        '    }',
        '}',
      ],
      javascript: [
        'function bubbleSort(arr) {',
        '    const n = arr.length;',
        '    for (let i = 0; i < n - 1; i++) {',
        '        let swapped = false;',
        '        for (let j = 0; j < n - 1 - i; j++) {',
        '            if (arr[j] > arr[j + 1]) {',
        '                [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];',
        '                swapped = true;',
        '            }',
        '        }',
        '        if (!swapped) break;',
        '    }',
        '}',
      ],
      c: [
        'void bubbleSort(int arr[], int n) {',
        '    for (int i = 0; i < n - 1; i++) {',
        '        int swapped = 0;',
        '        for (int j = 0; j < n - 1 - i; j++) {',
        '            if (arr[j] > arr[j + 1]) {',
        '                swap(&arr[j], &arr[j + 1]);',
        '                swapped = 1;',
        '            }',
        '        }',
        '        if (!swapped) break;',
        '    }',
        '}',
      ],
    },
    liveStarter: {
      python: `# Write or edit Bubble Sort — try changing > to < for descending!
n = len(arr)
for i in range(0, n - 1):
    swapped = False
    for j in range(0, n - 1 - i):
        viz.compare(j, j + 1, f"Checking {arr[j]} vs {arr[j + 1]}")
        if arr[j] > arr[j + 1]:
            arr[j], arr[j + 1] = arr[j + 1], arr[j]
            swapped = True
    viz.lock(n - 1 - i, f"Locked {arr[n - 1 - i]} at index {n - 1 - i}")
    if not swapped:
        break
for k in range(0, n):
    viz.lock(k)`,
      javascript: `// Write or edit Bubble Sort — try changing > to < for descending!
const n = arr.length;
for (let i = 0; i < n - 1; i++) {
  let swapped = false;
  for (let j = 0; j < n - 1 - i; j++) {
    viz.compare(j, j + 1, "Checking " + arr[j] + " vs " + arr[j + 1]);
    if (arr[j] > arr[j + 1]) {
      viz.swap(j, j + 1, "Bubbling " + arr[j] + " rightward!");
      swapped = true;
    }
  }
  viz.lock(n - 1 - i, "Locked " + arr[n - 1 - i] + " at index " + (n - 1 - i));
  if (!swapped) break;
}
for (let k = 0; k < n; k++) viz.lock(k);`,
    },
  },

  'insertion-sort': {
    id: 'insertion-sort',
    name: 'Insertion Sort',
    category: 'Core DSA',
    visualMode: 'array',
    supportsCustomArray: true,
    timeComplexity: 'O(n²)',
    spaceComplexity: 'O(1)',
    tagline: 'Pick one box at a time and slide it leftward into its sorted spot.',
    filenames: {
      python: 'insertion_sort.py',
      cpp: 'insertion_sort.cpp',
      java: 'InsertionSort.java',
      javascript: 'insertionSort.js',
      c: 'insertion_sort.c',
    },
    code: {
      python: [
        'def insertion_sort(arr):',
        '    for i in range(1, len(arr)):',
        '        key = arr[i]',
        '        j = i',
        '        while j > 0 and arr[j - 1] > arr[j]:',
        '            arr[j - 1], arr[j] = arr[j], arr[j - 1]',
        '            j -= 1',
      ],
      cpp: [
        'void insertionSort(vector<int>& arr) {',
        '    for (int i = 1; i < arr.size(); i++) {',
        '        int key = arr[i];',
        '        int j = i;',
        '        while (j > 0 && arr[j - 1] > arr[j]) {',
        '            swap(arr[j - 1], arr[j]);',
        '            j--;',
        '        }',
        '    }',
        '}',
      ],
      java: [
        'void insertionSort(int[] arr) {',
        '    for (int i = 1; i < arr.length; i++) {',
        '        int key = arr[i];',
        '        int j = i;',
        '        while (j > 0 && arr[j - 1] > arr[j]) {',
        '            swap(arr, j - 1, j);',
        '            j--;',
        '        }',
        '    }',
        '}',
      ],
      javascript: [
        'function insertionSort(arr) {',
        '    for (let i = 1; i < arr.length; i++) {',
        '        const key = arr[i];',
        '        let j = i;',
        '        while (j > 0 && arr[j - 1] > arr[j]) {',
        '            [arr[j - 1], arr[j]] = [arr[j], arr[j - 1]];',
        '            j--;',
        '        }',
        '    }',
        '}',
      ],
      c: [
        'void insertionSort(int arr[], int n) {',
        '    for (int i = 1; i < n; i++) {',
        '        int key = arr[i];',
        '        int j = i;',
        '        while (j > 0 && arr[j - 1] > arr[j]) {',
        '            swap(&arr[j - 1], &arr[j]);',
        '            j--;',
        '        }',
        '    }',
        '}',
      ],
    },
    liveStarter: {
      python: `# Edit Insertion Sort and click "Run Live"!
viz.lock(0, "First element starts sorted")
for i in range(1, len(arr)):
    viz.pivot(i, f"Picking key {arr[i]}")
    j = i
    while j > 0 and arr[j - 1] > arr[j]:
        viz.swap(j - 1, j, f"Sliding {arr[j]} left past {arr[j - 1]}")
        j = j - 1
    viz.lock(j, f"Placed {arr[j]} in sorted prefix")
for k in range(0, len(arr)):
    viz.lock(k)`,
      javascript: `// Edit Insertion Sort and click "Run Live"!
viz.lock(0, "First element starts sorted");
for (let i = 1; i < arr.length; i++) {
  viz.pivot(i, "Picking key " + arr[i]);
  let j = i;
  while (j > 0 && arr[j - 1] > arr[j]) {
    viz.swap(j - 1, j, "Sliding " + arr[j] + " left past " + arr[j - 1]);
    j--;
  }
  viz.lock(j, "Placed " + arr[j] + " in sorted prefix");
}
for (let k = 0; k < arr.length; k++) viz.lock(k);`,
    },
  },

  'binary-search': {
    id: 'binary-search',
    name: 'Binary Search',
    category: 'Core DSA',
    visualMode: 'array',
    supportsCustomArray: true,
    timeComplexity: 'O(log n)',
    spaceComplexity: 'O(1)',
    tagline: 'Check the middle box of a sorted array and eliminate half each step.',
    filenames: {
      python: 'binary_search.py',
      cpp: 'binary_search.cpp',
      java: 'BinarySearch.java',
      javascript: 'binarySearch.js',
      c: 'binary_search.c',
    },
    code: {
      python: [
        'def binary_search(arr, target):',
        '    low, high = 0, len(arr) - 1',
        '    while low <= high:',
        '        mid = (low + high) // 2',
        '        if arr[mid] == target:',
        '            return mid',
        '        elif arr[mid] < target:',
        '            low = mid + 1',
        '        else:',
        '            high = mid - 1',
        '    return -1',
      ],
      cpp: [
        'int binarySearch(vector<int>& arr, int target) {',
        '    int low = 0, high = arr.size() - 1;',
        '    while (low <= high) {',
        '        int mid = low + (high - low) / 2;',
        '        if (arr[mid] == target)',
        '            return mid;',
        '        else if (arr[mid] < target)',
        '            low = mid + 1;',
        '        else',
        '            high = mid - 1;',
        '    }',
        '    return -1;',
        '}',
      ],
      java: [
        'int binarySearch(int[] arr, int target) {',
        '    int low = 0, high = arr.length - 1;',
        '    while (low <= high) {',
        '        int mid = low + (high - low) / 2;',
        '        if (arr[mid] == target)',
        '            return mid;',
        '        else if (arr[mid] < target)',
        '            low = mid + 1;',
        '        else',
        '            high = mid - 1;',
        '    }',
        '    return -1;',
        '}',
      ],
      javascript: [
        'function binarySearch(arr, target) {',
        '    let low = 0, high = arr.length - 1;',
        '    while (low <= high) {',
        '        const mid = Math.floor((low + high) / 2);',
        '        if (arr[mid] === target)',
        '            return mid;',
        '        else if (arr[mid] < target)',
        '            low = mid + 1;',
        '        else',
        '            high = mid - 1;',
        '    }',
        '    return -1;',
        '}',
      ],
      c: [
        'int binarySearch(int arr[], int n, int target) {',
        '    int low = 0, high = n - 1;',
        '    while (low <= high) {',
        '        int mid = low + (high - low) / 2;',
        '        if (arr[mid] == target)',
        '            return mid;',
        '        else if (arr[mid] < target)',
        '            low = mid + 1;',
        '        else',
        '            high = mid - 1;',
        '    }',
        '    return -1;',
        '}',
      ],
    },
    liveStarter: {
      python: `# Binary Search on sorted boxes — try changing target!
target = arr[len(arr) // 2]
low = 0
high = len(arr) - 1
while low <= high:
    viz.range(low, high)
    mid = (low + high) // 2
    viz.pivot(mid, f"Checking mid={mid} (value {arr[mid]}) vs target {target}")
    if arr[mid] == target:
        viz.lock(mid, f"Found {target} at index {mid}!")
        break
    elif arr[mid] < target:
        low = mid + 1
    else:
        high = mid - 1`,
      javascript: `// Binary Search on sorted boxes — try changing target!
const target = arr[Math.floor(arr.length / 2)];
let low = 0, high = arr.length - 1;
while (low <= high) {
  viz.range(low, high);
  const mid = Math.floor((low + high) / 2);
  viz.pivot(mid, "Checking mid=" + mid + " (value " + arr[mid] + ") vs target " + target);
  if (arr[mid] === target) {
    viz.lock(mid, "Found " + target + " at index " + mid + "!");
    break;
  } else if (arr[mid] < target) {
    low = mid + 1;
  } else {
    high = mid - 1;
  }
}`,
    },
  },

  // ==========================================================================
  // ADVANCED DSA
  // ==========================================================================
  'avl-tree': {
    id: 'avl-tree',
    name: 'AVL Self-Balancing Tree',
    category: 'Advanced DSA',
    visualMode: 'tree',
    supportsCustomArray: true,
    timeComplexity: 'O(log n)',
    spaceComplexity: 'O(n)',
    tagline: 'Insert values into a BST and trigger automatic LL/RR/LR/RL rotations to keep height balanced.',
    filenames: {
      python: 'avl_tree.py',
      cpp: 'avl_tree.cpp',
      java: 'AVLTree.java',
      javascript: 'avlTree.js',
      c: 'avl_tree.c',
    },
    code: {
      python: [
        'def insert(node, key):',
        '    if not node:',
        '        return Node(key)',
        '    if key < node.val:',
        '        node.left = insert(node.left, key)',
        '    else:',
        '        node.right = insert(node.right, key)',
        '    node.height = 1 + max(h(node.left), h(node.right))',
        '    bf = h(node.left) - h(node.right)',
        '    if bf > 1 and key < node.left.val:',
        '        return rotate_right(node)',
        '    if bf < -1 and key > node.right.val:',
        '        return rotate_left(node)',
        '    if bf > 1 and key > node.left.val:',
        '        node.left = rotate_left(node.left)',
        '        return rotate_right(node)',
        '    if bf < -1 and key < node.right.val:',
        '        node.right = rotate_right(node.right)',
        '        return rotate_left(node)',
        '    return node',
      ],
      cpp: [
        'Node* insert(Node* node, int key) {',
        '    if (!node) return new Node(key);',
        '    if (key < node->val) node->left = insert(node->left, key);',
        '    else node->right = insert(node->right, key);',
        '    node->height = 1 + max(h(node->left), h(node->right));',
        '    int bf = h(node->left) - h(node->right);',
        '    if (bf > 1 && key < node->left->val) return rotateRight(node);',
        '    if (bf < -1 && key > node->right->val) return rotateLeft(node);',
        '    if (bf > 1 && key > node->left->val) {',
        '        node->left = rotateLeft(node->left);',
        '        return rotateRight(node);',
        '    }',
        '    if (bf < -1 && key < node->right->val) {',
        '        node->right = rotateRight(node->right);',
        '        return rotateLeft(node);',
        '    }',
        '    return node;',
        '}',
      ],
      java: [
        'Node insert(Node node, int key) {',
        '    if (node == null) return new Node(key);',
        '    if (key < node.val) node.left = insert(node.left, key);',
        '    else node.right = insert(node.right, key);',
        '    node.height = 1 + Math.max(h(node.left), h(node.right));',
        '    int bf = h(node.left) - h(node.right);',
        '    if (bf > 1 && key < node.left.val) return rotateRight(node);',
        '    if (bf < -1 && key > node.right.val) return rotateLeft(node);',
        '    if (bf > 1 && key > node.left.val) {',
        '        node.left = rotateLeft(node.left);',
        '        return rotateRight(node);',
        '    }',
        '    if (bf < -1 && key < node.right.val) {',
        '        node.right = rotateRight(node.right);',
        '        return rotateLeft(node);',
        '    }',
        '    return node;',
        '}',
      ],
      javascript: [
        'function insert(node, key) {',
        '    if (!node) return new Node(key);',
        '    if (key < node.val) node.left = insert(node.left, key);',
        '    else node.right = insert(node.right, key);',
        '    node.height = 1 + Math.max(h(node.left), h(node.right));',
        '    const bf = h(node.left) - h(node.right);',
        '    if (bf > 1 && key < node.left.val) return rotateRight(node);',
        '    if (bf < -1 && key > node.right.val) return rotateLeft(node);',
        '    if (bf > 1 && key > node.left.val) {',
        '        node.left = rotateLeft(node.left);',
        '        return rotateRight(node);',
        '    }',
        '    if (bf < -1 && key < node.right.val) {',
        '        node.right = rotateRight(node.right);',
        '        return rotateLeft(node);',
        '    }',
        '    return node;',
        '}',
      ],
      c: [
        'Node* insert(Node* node, int key) {',
        '    if (!node) return createNode(key);',
        '    if (key < node->val) node->left = insert(node->left, key);',
        '    else node->right = insert(node->right, key);',
        '    node->height = 1 + max(h(node->left), h(node->right));',
        '    int bf = h(node->left) - h(node->right);',
        '    if (bf > 1 && key < node->left->val) return rotateRight(node);',
        '    if (bf < -1 && key > node->right->val) return rotateLeft(node);',
        '    if (bf > 1 && key > node->left->val) {',
        '        node->left = rotateLeft(node->left);',
        '        return rotateRight(node);',
        '    }',
        '    if (bf < -1 && key < node->right->val) {',
        '        node->right = rotateRight(node->right);',
        '        return rotateLeft(node);',
        '    }',
        '    return node;',
        '}',
      ],
    },
    liveStarter: {
      python: `# Custom Insertion Order Experiment (Array -> Sorted Verification)
# Edit the comparison or swap logic and click "Run Live"!
for i in range(0, len(arr)):
    min_idx = i
    viz.pivot(i, f"Selecting smallest from [{i}..{len(arr)-1}]")
    for j in range(i + 1, len(arr)):
        viz.compare(j, min_idx, f"Is {arr[j]} < {arr[min_idx]}?")
        if arr[j] < arr[min_idx]:
            min_idx = j
    if min_idx != i:
        viz.swap(i, min_idx, f"Swapping {arr[min_idx]} into slot {i}")
    viz.lock(i, f"{arr[i]} locked!")`,
      javascript: `// Write any custom array algorithm and click "Run Live"!
for (let i = 0; i < arr.length; i++) {
  let minIdx = i;
  viz.pivot(i, "Selecting smallest from [" + i + ".." + (arr.length - 1) + "]");
  for (let j = i + 1; j < arr.length; j++) {
    viz.compare(j, minIdx, "Is " + arr[j] + " < " + arr[minIdx] + "?");
    if (arr[j] < arr[minIdx]) minIdx = j;
  }
  if (minIdx !== i) {
    viz.swap(i, minIdx, "Swapping " + arr[minIdx] + " into slot " + i);
  }
  viz.lock(i, arr[i] + " locked!");
}`,
    },
  },

  'heap-sort': {
    id: 'heap-sort',
    name: 'Max-Heap & Heap Sort',
    category: 'Advanced DSA',
    visualMode: 'tree',
    supportsCustomArray: true,
    timeComplexity: 'O(n log n)',
    spaceComplexity: 'O(1)',
    tagline: 'Build a binary Max-Heap, pop the largest root to the end, and sift down.',
    filenames: {
      python: 'heap_sort.py',
      cpp: 'heap_sort.cpp',
      java: 'HeapSort.java',
      javascript: 'heapSort.js',
      c: 'heap_sort.c',
    },
    code: {
      python: [
        'def heap_sort(arr):',
        '    n = len(arr)',
        '    for i in range(n // 2 - 1, -1, -1):',
        '        sift_down(arr, n, i)',
        '    for end in range(n - 1, 0, -1):',
        '        arr[0], arr[end] = arr[end], arr[0]',
        '        sift_down(arr, end, 0)',
        '',
        'def sift_down(arr, n, i):',
        '    largest = i',
        '    left, right = 2 * i + 1, 2 * i + 2',
        '    if left < n and arr[left] > arr[largest]:',
        '        largest = left',
        '    if right < n and arr[right] > arr[largest]:',
        '        largest = right',
        '    if largest != i:',
        '        arr[i], arr[largest] = arr[largest], arr[i]',
        '        sift_down(arr, n, largest)',
      ],
      cpp: [
        'void heapSort(vector<int>& arr) {',
        '    int n = arr.size();',
        '    for (int i = n / 2 - 1; i >= 0; i--)',
        '        siftDown(arr, n, i);',
        '    for (int end = n - 1; end > 0; end--) {',
        '        swap(arr[0], arr[end]);',
        '        siftDown(arr, end, 0);',
        '    }',
        '}',
        '',
        'void siftDown(vector<int>& arr, int n, int i) {',
        '    int largest = i, left = 2 * i + 1, right = 2 * i + 2;',
        '    if (left < n && arr[left] > arr[largest]) largest = left;',
        '    if (right < n && arr[right] > arr[largest]) largest = right;',
        '    if (largest != i) {',
        '        swap(arr[i], arr[largest]);',
        '        siftDown(arr, n, largest);',
        '    }',
        '}',
      ],
      java: [
        'void heapSort(int[] arr) {',
        '    int n = arr.length;',
        '    for (int i = n / 2 - 1; i >= 0; i--)',
        '        siftDown(arr, n, i);',
        '    for (int end = n - 1; end > 0; end--) {',
        '        swap(arr, 0, end);',
        '        siftDown(arr, end, 0);',
        '    }',
        '}',
        '',
        'void siftDown(int[] arr, int n, int i) {',
        '    int largest = i, left = 2 * i + 1, right = 2 * i + 2;',
        '    if (left < n && arr[left] > arr[largest]) largest = left;',
        '    if (right < n && arr[right] > arr[largest]) largest = right;',
        '    if (largest != i) {',
        '        swap(arr, i, largest);',
        '        siftDown(arr, n, largest);',
        '    }',
        '}',
      ],
      javascript: [
        'function heapSort(arr) {',
        '    const n = arr.length;',
        '    for (let i = Math.floor(n / 2) - 1; i >= 0; i--)',
        '        siftDown(arr, n, i);',
        '    for (let end = n - 1; end > 0; end--) {',
        '        [arr[0], arr[end]] = [arr[end], arr[0]];',
        '        siftDown(arr, end, 0);',
        '    }',
        '}',
        '',
        'function siftDown(arr, n, i) {',
        '    let largest = i, left = 2 * i + 1, right = 2 * i + 2;',
        '    if (left < n && arr[left] > arr[largest]) largest = left;',
        '    if (right < n && arr[right] > arr[largest]) largest = right;',
        '    if (largest != i) {',
        '        [arr[i], arr[largest]] = [arr[largest], arr[i]];',
        '        siftDown(arr, n, largest);',
        '    }',
        '}',
      ],
      c: [
        'void heapSort(int arr[], int n) {',
        '    for (int i = n / 2 - 1; i >= 0; i--)',
        '        siftDown(arr, n, i);',
        '    for (int end = n - 1; end > 0; end--) {',
        '        swap(&arr[0], &arr[end]);',
        '        siftDown(arr, end, 0);',
        '    }',
        '}',
        '',
        'void siftDown(int arr[], int n, int i) {',
        '    int largest = i, left = 2 * i + 1, right = 2 * i + 2;',
        '    if (left < n && arr[left] > arr[largest]) largest = left;',
        '    if (right < n && arr[right] > arr[largest]) largest = right;',
        '    if (largest != i) {',
        '        swap(&arr[i], &arr[largest]);',
        '        siftDown(arr, n, largest);',
        '    }',
        '}',
      ],
    },
    liveStarter: {
      python: `# Edit Heap Sort and click "Run Live"!
def sift_down(arr, n, i):
    largest = i
    left = 2 * i + 1
    right = 2 * i + 2
    if left < n:
        viz.compare(left, largest, f"Comparing left child {arr[left]} with {arr[largest]}")
        if arr[left] > arr[largest]:
            largest = left
    if right < n:
        viz.compare(right, largest, f"Comparing right child {arr[right]} with {arr[largest]}")
        if arr[right] > arr[largest]:
            largest = right
    if largest != i:
        viz.swap(i, largest, f"Sifting {arr[largest]} up to index {i}")
        sift_down(arr, n, largest)

n = len(arr)
for i in range(n // 2 - 1, -1, -1):
    sift_down(arr, n, i)
for end in range(n - 1, 0, -1):
    viz.swap(0, end, f"Extracting max {arr[0]} to index {end}")
    viz.lock(end)
    sift_down(arr, end, 0)
viz.lock(0)`,
      javascript: `// Edit Heap Sort and click "Run Live"!
function siftDown(arr, n, i) {
  let largest = i;
  const left = 2 * i + 1;
  const right = 2 * i + 2;
  if (left < n) {
    viz.compare(left, largest, "Comparing left child " + arr[left] + " with " + arr[largest]);
    if (arr[left] > arr[largest]) largest = left;
  }
  if (right < n) {
    viz.compare(right, largest, "Comparing right child " + arr[right] + " with " + arr[largest]);
    if (arr[right] > arr[largest]) largest = right;
  }
  if (largest !== i) {
    viz.swap(i, largest, "Sifting " + arr[largest] + " up to index " + i);
    siftDown(arr, n, largest);
  }
}

const n = arr.length;
for (let i = Math.floor(n / 2) - 1; i >= 0; i--) siftDown(arr, n, i);
for (let end = n - 1; end > 0; end--) {
  viz.swap(0, end, "Extracting max " + arr[0] + " to index " + end);
  viz.lock(end);
  siftDown(arr, end, 0);
}
viz.lock(0);`,
    },
  },

  dijkstra: {
    id: 'dijkstra',
    name: "Dijkstra's Shortest Path",
    category: 'Advanced DSA',
    visualMode: 'graph',
    timeComplexity: 'O((V + E) log V)',
    spaceComplexity: 'O(V)',
    tagline: 'Expand the closest unvisited node using a min-priority queue and relax edges.',
    filenames: {
      python: 'dijkstra.py',
      cpp: 'dijkstra.cpp',
      java: 'Dijkstra.java',
      javascript: 'dijkstra.js',
      c: 'dijkstra.c',
    },
    code: {
      python: [
        'def dijkstra(graph, start):',
        '    dist = {v: inf for v in graph}',
        '    dist[start] = 0',
        '    pq = [(0, start)]',
        '    while pq:',
        '        d, u = heappop(pq)',
        '        if d > dist[u]: continue',
        '        for v, weight in graph[u]:',
        '            if dist[u] + weight < dist[v]:',
        '                dist[v] = dist[u] + weight',
        '                heappush(pq, (dist[v], v))',
        '    return dist',
      ],
      cpp: [
        'vector<int> dijkstra(Graph& g, int start) {',
        '    vector<int> dist(V, INF);',
        '    dist[start] = 0;',
        '    priority_queue<PII, vector<PII>, greater<>> pq;',
        '    pq.push({0, start});',
        '    while (!pq.empty()) {',
        '        auto [d, u] = pq.top(); pq.pop();',
        '        if (d > dist[u]) continue;',
        '        for (auto [v, w] : g[u]) {',
        '            if (dist[u] + w < dist[v]) {',
        '                dist[v] = dist[u] + w;',
        '                pq.push({dist[v], v});',
        '            }',
        '        }',
        '    }',
        '    return dist;',
        '}',
      ],
      java: [
        'int[] dijkstra(List<Edge>[] g, int start) {',
        '    int[] dist = new int[V]; Arrays.fill(dist, INF);',
        '    dist[start] = 0;',
        '    PriorityQueue<int[]> pq = new PriorityQueue<>(cmp);',
        '    pq.add(new int[]{0, start});',
        '    while (!pq.isEmpty()) {',
        '        int[] cur = pq.poll(); int d = cur[0], u = cur[1];',
        '        if (d > dist[u]) continue;',
        '        for (Edge e : g[u]) {',
        '            if (dist[u] + e.w < dist[e.v]) {',
        '                dist[e.v] = dist[u] + e.w;',
        '                pq.add(new int[]{dist[e.v], e.v});',
        '            }',
        '        }',
        '    }',
        '    return dist;',
        '}',
      ],
      javascript: [
        'function dijkstra(graph, start) {',
        '    const dist = Object.fromEntries(nodes.map(v => [v, Infinity]));',
        '    dist[start] = 0;',
        '    const pq = [[0, start]];',
        '    while (pq.length) {',
        '        pq.sort((a, b) => a[0] - b[0]);',
        '        const [d, u] = pq.shift();',
        '        if (d > dist[u]) continue;',
        '        for (const [v, w] of graph[u]) {',
        '            if (dist[u] + w < dist[v]) {',
        '                dist[v] = dist[u] + w;',
        '                pq.push([dist[v], v]);',
        '            }',
        '        }',
        '    }',
        '    return dist;',
        '}',
      ],
      c: [
        'void dijkstra(int graph[V][V], int start) {',
        '    int dist[V], vis[V];',
        '    init(dist, INF); dist[start] = 0;',
        '    for (int c = 0; c < V; c++) {',
        '        int u = minDistanceNode(dist, vis);',
        '        vis[u] = 1;',
        '        for (int v = 0; v < V; v++) {',
        '            if (graph[u][v] && dist[u] + graph[u][v] < dist[v]) {',
        '                dist[v] = dist[u] + graph[u][v];',
        '            }',
        '        }',
        '    }',
        '}',
      ],
    },
    liveStarter: {
      python: `# Edit weights or edges and click "Run Live" to run your own Dijkstra!
edges = [
    ("A", "B", 4), ("A", "C", 2),
    ("C", "B", 1), ("B", "D", 5),
    ("C", "D", 8), ("C", "E", 10),
    ("D", "E", 2), ("D", "F", 6), ("E", "F", 3)
]
viz.run_dijkstra(edges, "A", "F")`,
      javascript: `// Edit edge weights or target node and click "Run Live"!
const edges = [
  ["A", "B", 4], ["A", "C", 2],
  ["C", "B", 1], ["B", "D", 5],
  ["C", "D", 8], ["C", "E", 10],
  ["D", "E", 2], ["D", "F", 6], ["E", "F", 3]
];
viz.runDijkstra(edges, "A", "F");`,
    },
  },

  'kruskal-mst': {
    id: 'kruskal-mst',
    name: "Kruskal's MST (Union-Find)",
    category: 'Advanced DSA',
    visualMode: 'graph',
    timeComplexity: 'O(E log E)',
    spaceComplexity: 'O(V)',
    tagline: 'Sort edges lightest-first and merge components with Disjoint Set Union without cycles.',
    filenames: {
      python: 'kruskal_mst.py',
      cpp: 'kruskal_mst.cpp',
      java: 'KruskalMST.java',
      javascript: 'kruskalMst.js',
      c: 'kruskal_mst.c',
    },
    code: {
      python: [
        'def kruskal_mst(nodes, edges):',
        '    edges.sort(key=lambda e: e.weight)',
        '    dsu = UnionFind(nodes)',
        '    mst = []',
        '    for u, v, w in edges:',
        '        if dsu.find(u) != dsu.find(v):',
        '            dsu.union(u, v)',
        '            mst.append((u, v, w))',
        '        else:',
        '            continue  # Skip: creates cycle',
        '    return mst',
      ],
      cpp: [
        'vector<Edge> kruskalMST(int V, vector<Edge>& edges) {',
        '    sort(edges.begin(), edges.end(), byWeight);',
        '    UnionFind dsu(V);',
        '    vector<Edge> mst;',
        '    for (auto& e : edges) {',
        '        if (dsu.find(e.u) != dsu.find(e.v)) {',
        '            dsu.unite(e.u, e.v);',
        '            mst.push_back(e);',
        '        } else {',
        '            continue; // Skip cycle',
        '        }',
        '    }',
        '    return mst;',
        '}',
      ],
      java: [
        'List<Edge> kruskalMST(int V, List<Edge> edges) {',
        '    edges.sort(Comparator.comparingInt(e -> e.w));',
        '    UnionFind dsu = new UnionFind(V);',
        '    List<Edge> mst = new ArrayList<>();',
        '    for (Edge e : edges) {',
        '        if (dsu.find(e.u) != dsu.find(e.v)) {',
        '            dsu.union(e.u, e.v);',
        '            mst.add(e);',
        '        } else {',
        '            continue; // Skip cycle',
        '        }',
        '    }',
        '    return mst;',
        '}',
      ],
      javascript: [
        'function kruskalMST(nodes, edges) {',
        '    edges.sort((a, b) => a.w - b.w);',
        '    const dsu = new UnionFind(nodes);',
        '    const mst = [];',
        '    for (const { u, v, w } of edges) {',
        '        if (dsu.find(u) !== dsu.find(v)) {',
        '            dsu.union(u, v);',
        '            mst.push({ u, v, w });',
        '        } else {',
        '            continue; // Skip cycle',
        '        }',
        '    }',
        '    return mst;',
        '}',
      ],
      c: [
        'void kruskalMST(Edge edges[], int E, int V) {',
        '    qsort(edges, E, sizeof(Edge), cmpWeight);',
        '    UnionFind dsu = initDSU(V);',
        '    for (int i = 0; i < E; i++) {',
        '        int ru = find(&dsu, edges[i].u);',
        '        int rv = find(&dsu, edges[i].v);',
        '        if (ru != rv) {',
        '            unite(&dsu, ru, rv);',
        '            addToMST(edges[i]);',
        '        }',
        '    }',
        '}',
      ],
    },
    liveStarter: {
      python: `# Edit graph edge weights and click "Run Live" to build your own MST!
edges = [
    ("A", "B", 3), ("A", "C", 1),
    ("B", "C", 2), ("B", "D", 4),
    ("C", "E", 5), ("D", "E", 2),
    ("D", "F", 6), ("E", "F", 3)
]
viz.run_kruskal(edges)`,
      javascript: `// Edit graph edge weights and click "Run Live" to build your own MST!
const edges = [
  ["A", "B", 3], ["A", "C", 1],
  ["B", "C", 2], ["B", "D", 4],
  ["C", "E", 5], ["D", "E", 2],
  ["D", "F", 6], ["E", "F", 3]
];
viz.runKruskal(edges);`,
    },
  },

  'knapsack-dp': {
    id: 'knapsack-dp',
    name: '0/1 Knapsack (Dynamic Prog.)',
    category: 'Advanced DSA',
    visualMode: 'dp-table',
    timeComplexity: 'O(n · W)',
    spaceComplexity: 'O(n · W)',
    tagline: 'Fill a bottom-up DP table comparing skipping vs. taking each item at every capacity.',
    filenames: {
      python: 'knapsack_dp.py',
      cpp: 'knapsack_dp.cpp',
      java: 'KnapsackDP.java',
      javascript: 'knapsackDp.js',
      c: 'knapsack_dp.c',
    },
    code: {
      python: [
        'def knapsack(weights, values, W):',
        '    n = len(weights)',
        '    dp = [[0] * (W + 1) for _ in range(n + 1)]',
        '    for i in range(1, n + 1):',
        '        for w in range(1, W + 1):',
        '            skip = dp[i - 1][w]',
        '            if weights[i - 1] <= w:',
        '                take = values[i - 1] + dp[i - 1][w - weights[i - 1]]',
        '                dp[i][w] = max(skip, take)',
        '            else:',
        '                dp[i][w] = skip',
        '    return dp[n][W]',
      ],
      cpp: [
        'int knapsack(vector<int>& wt, vector<int>& val, int W) {',
        '    int n = wt.size();',
        '    vector<vector<int>> dp(n + 1, vector<int>(W + 1, 0));',
        '    for (int i = 1; i <= n; i++) {',
        '        for (int w = 1; w <= W; w++) {',
        '            int skip = dp[i - 1][w];',
        '            if (wt[i - 1] <= w) {',
        '                int take = val[i - 1] + dp[i - 1][w - wt[i - 1]];',
        '                dp[i][w] = max(skip, take);',
        '            } else {',
        '                dp[i][w] = skip;',
        '            }',
        '        }',
        '    }',
        '    return dp[n][W];',
        '}',
      ],
      java: [
        'int knapsack(int[] wt, int[] val, int W) {',
        '    int n = wt.length;',
        '    int[][] dp = new int[n + 1][W + 1];',
        '    for (int i = 1; i <= n; i++) {',
        '        for (int w = 1; w <= W; w++) {',
        '            int skip = dp[i - 1][w];',
        '            if (wt[i - 1] <= w) {',
        '                int take = val[i - 1] + dp[i - 1][w - wt[i - 1]];',
        '                dp[i][w] = Math.max(skip, take);',
        '            } else {',
        '                dp[i][w] = skip;',
        '            }',
        '        }',
        '    }',
        '    return dp[n][W];',
        '}',
      ],
      javascript: [
        'function knapsack(wt, val, W) {',
        '    const n = wt.length;',
        '    const dp = Array.from({ length: n + 1 }, () => Array(W + 1).fill(0));',
        '    for (let i = 1; i <= n; i++) {',
        '        for (let w = 1; w <= W; w++) {',
        '            const skip = dp[i - 1][w];',
        '            if (wt[i - 1] <= w) {',
        '                const take = val[i - 1] + dp[i - 1][w - wt[i - 1]];',
        '                dp[i][w] = Math.max(skip, take);',
        '            } else {',
        '                dp[i][w] = skip;',
        '            }',
        '        }',
        '    }',
        '    return dp[n][W];',
        '}',
      ],
      c: [
        'int knapsack(int wt[], int val[], int n, int W) {',
        '    int dp[n + 1][W + 1]; memset(dp, 0, sizeof(dp));',
        '    for (int i = 1; i <= n; i++) {',
        '        for (int w = 1; w <= W; w++) {',
        '            int skip = dp[i - 1][w];',
        '            if (wt[i - 1] <= w) {',
        '                int take = val[i - 1] + dp[i - 1][w - wt[i - 1]];',
        '                dp[i][w] = take > skip ? take : skip;',
        '            } else {',
        '                dp[i][w] = skip;',
        '            }',
        '        }',
        '    }',
        '    return dp[n][W];',
        '}',
      ],
    },
    liveStarter: {
      python: `# Tweak item weights, values, or bag capacity and click "Run Live"!
weights = [2, 3, 4, 5]
values = [3, 4, 5, 8]
capacity = 6
viz.run_knapsack(weights, values, capacity)`,
      javascript: `// Tweak item weights, values, or bag capacity and click "Run Live"!
const weights = [2, 3, 4, 5];
const values = [3, 4, 5, 8];
const capacity = 6;
viz.runKnapsack(weights, values, capacity);`,
    },
  },

  // ==========================================================================
  // ARTIFICIAL INTELLIGENCE & MACHINE LEARNING
  // ==========================================================================
  'astar-search': {
    id: 'astar-search',
    name: 'A* Heuristic Pathfinding',
    category: 'AI & Machine Learning',
    visualMode: 'grid',
    timeComplexity: 'O(E log V)',
    spaceComplexity: 'O(V)',
    tagline: 'Combine actual path cost g(n) + Manhattan heuristic h(n) to guide AI directly to the goal.',
    filenames: {
      python: 'astar_search.py',
      cpp: 'astar_search.cpp',
      java: 'AStarSearch.java',
      javascript: 'aStarSearch.js',
      c: 'astar_search.c',
    },
    code: {
      python: [
        'def a_star(grid, start, goal):',
        '    open_set = [(h(start, goal), start)]',
        '    g_score = {start: 0}',
        '    while open_set:',
        '        _, current = heappop(open_set)',
        '        if current == goal:',
        '            return reconstruct_path(current)',
        '        for nxt in neighbors(grid, current):',
        '            tentative_g = g_score[current] + 1',
        '            if tentative_g < g_score.get(nxt, inf):',
        '                g_score[nxt] = tentative_g',
        '                f = tentative_g + h(nxt, goal)',
        '                heappush(open_set, (f, nxt))',
      ],
      cpp: [
        'Path aStar(Grid& grid, Pos start, Pos goal) {',
        '    priority_queue<Node> openSet;',
        '    openSet.push({h(start, goal), start});',
        '    while (!openSet.empty()) {',
        '        Pos cur = openSet.top().pos; openSet.pop();',
        '        if (cur == goal) return buildPath(cur);',
        '        for (Pos nxt : neighbors(grid, cur)) {',
        '            int g = gScore[cur] + 1;',
        '            if (g < gScore[nxt]) {',
        '                gScore[nxt] = g;',
        '                int f = g + h(nxt, goal);',
        '                openSet.push({f, nxt});',
        '            }',
        '        }',
        '    }',
        '}',
      ],
      java: [
        'List<Pos> aStar(Grid grid, Pos start, Pos goal) {',
        '    PriorityQueue<Node> open = new PriorityQueue<>();',
        '    open.add(new Node(start, h(start, goal)));',
        '    while (!open.isEmpty()) {',
        '        Pos cur = open.poll().pos;',
        '        if (cur.equals(goal)) return buildPath(cur);',
        '        for (Pos nxt : neighbors(grid, cur)) {',
        '            int g = gScore.get(cur) + 1;',
        '            if (g < gScore.getOrDefault(nxt, INF)) {',
        '                gScore.put(nxt, g);',
        '                int f = g + h(nxt, goal);',
        '                open.add(new Node(nxt, f));',
        '            }',
        '        }',
        '    }',
        '}',
      ],
      javascript: [
        'function aStar(grid, start, goal) {',
        '    const open = [{ pos: start, f: h(start, goal) }];',
        '    const gScore = new Map([[key(start), 0]]);',
        '    while (open.length) {',
        '        open.sort((a, b) => a.f - b.f);',
        '        const cur = open.shift().pos;',
        '        if (same(cur, goal)) return buildPath(cur);',
        '        for (const nxt of neighbors(grid, cur)) {',
        '            const g = gScore.get(key(cur)) + 1;',
        '            if (g < (gScore.get(key(nxt)) ?? Infinity)) {',
        '                gScore.set(key(nxt), g);',
        '                const f = g + h(nxt, goal);',
        '                open.push({ pos: nxt, f });',
        '            }',
        '        }',
        '    }',
        '}',
      ],
      c: [
        'void aStar(int grid[R][C], Pos start, Pos goal) {',
        '    pushOpen(start, h(start, goal));',
        '    gScore[start.r][start.c] = 0;',
        '    while (!isEmpty()) {',
        '        Pos cur = popLowestF();',
        '        if (same(cur, goal)) return tracePath(cur);',
        '        for (int d = 0; d < 4; d++) {',
        '            Pos nxt = step(cur, d);',
        '            int g = gScore[cur.r][cur.c] + 1;',
        '            if (valid(grid, nxt) && g < gScore[nxt.r][nxt.c]) {',
        '                gScore[nxt.r][nxt.c] = g;',
        '                pushOpen(nxt, g + h(nxt, goal));',
        '            }',
        '        }',
        '    }',
        '}',
      ],
    },
    liveStarter: {
      python: `# Customize the A* Heuristic Weight (1.0 = optimal A*, 0.0 = Dijkstra, 2.0 = Greedy!)
heuristic_weight = 1.0
viz.run_astar(heuristic_weight)`,
      javascript: `// Customize the A* Heuristic Weight (1.0 = optimal A*, 0.0 = Dijkstra, 2.0 = Greedy!)
const heuristicWeight = 1.0;
viz.runAStar(heuristicWeight);`,
    },
  },

  'minimax-ab': {
    id: 'minimax-ab',
    name: 'Minimax + Alpha-Beta Pruning',
    category: 'AI & Machine Learning',
    visualMode: 'tree',
    timeComplexity: 'O(b^(d/2)) best',
    spaceComplexity: 'O(d)',
    tagline: 'Game-playing AI evaluates moves alternating MAX/MIN and prunes branches that cannot improve outcomes.',
    filenames: {
      python: 'minimax_ab.py',
      cpp: 'minimax_ab.cpp',
      java: 'MinimaxAB.java',
      javascript: 'minimaxAB.js',
      c: 'minimax_ab.c',
    },
    code: {
      python: [
        'def minimax(node, depth, alpha, beta, is_max):',
        '    if depth == 0 or node.is_leaf:',
        '        return node.score',
        '    if is_max:',
        '        best = -inf',
        '        for child in node.children:',
        '            val = minimax(child, depth - 1, alpha, beta, False)',
        '            best = max(best, val)',
        '            alpha = max(alpha, best)',
        '            if beta <= alpha:',
        '                break  # Beta Cut-off!',
        '        return best',
        '    else:',
        '        best = inf',
        '        for child in node.children:',
        '            val = minimax(child, depth - 1, alpha, beta, True)',
        '            best = min(best, val)',
        '            beta = min(beta, best)',
        '            if beta <= alpha:',
        '                break  # Alpha Cut-off!',
        '        return best',
      ],
      cpp: [
        'int minimax(Node* n, int d, int alpha, int beta, bool isMax) {',
        '    if (d == 0 || n->isLeaf) return n->score;',
        '    if (isMax) {',
        '        int best = -INF;',
        '        for (Node* ch : n->children) {',
        '            best = max(best, minimax(ch, d - 1, alpha, beta, false));',
        '            alpha = max(alpha, best);',
        '            if (beta <= alpha) break; // Beta Cut-off',
        '        }',
        '        return best;',
        '    } else {',
        '        int best = INF;',
        '        for (Node* ch : n->children) {',
        '            best = min(best, minimax(ch, d - 1, alpha, beta, true));',
        '            beta = min(beta, best);',
        '            if (beta <= alpha) break; // Alpha Cut-off',
        '        }',
        '        return best;',
        '    }',
        '}',
      ],
      java: [
        'int minimax(Node n, int d, int alpha, int beta, boolean isMax) {',
        '    if (d == 0 || n.isLeaf) return n.score;',
        '    if (isMax) {',
        '        int best = Integer.MIN_VALUE;',
        '        for (Node ch : n.children) {',
        '            best = Math.max(best, minimax(ch, d - 1, alpha, beta, false));',
        '            alpha = Math.max(alpha, best);',
        '            if (beta <= alpha) break; // Beta Cut-off',
        '        }',
        '        return best;',
        '    } else {',
        '        int best = Integer.MAX_VALUE;',
        '        for (Node ch : n.children) {',
        '            best = Math.min(best, minimax(ch, d - 1, alpha, beta, true));',
        '            beta = Math.min(beta, best);',
        '            if (beta <= alpha) break; // Alpha Cut-off',
        '        }',
        '        return best;',
        '    }',
        '}',
      ],
      javascript: [
        'function minimax(node, d, alpha, beta, isMax) {',
        '    if (d === 0 || node.isLeaf) return node.score;',
        '    if (isMax) {',
        '        let best = -Infinity;',
        '        for (const ch of node.children) {',
        '            best = Math.max(best, minimax(ch, d - 1, alpha, beta, false));',
        '            alpha = Math.max(alpha, best);',
        '            if (beta <= alpha) break; // Beta Cut-off',
        '        }',
        '        return best;',
        '    } else {',
        '        let best = Infinity;',
        '        for (const ch of node.children) {',
        '            best = Math.min(best, minimax(ch, d - 1, alpha, beta, true));',
        '            beta = Math.min(beta, best);',
        '            if (beta <= alpha) break; // Alpha Cut-off',
        '        }',
        '        return best;',
        '    }',
        '}',
      ],
      c: [
        'int minimax(Node* n, int d, int alpha, int beta, int isMax) {',
        '    if (d == 0 || n->isLeaf) return n->score;',
        '    if (isMax) {',
        '        int best = -INF;',
        '        for (int i = 0; i < n->count; i++) {',
        '            int v = minimax(n->child[i], d - 1, alpha, beta, 0);',
        '            if (v > best) best = v;',
        '            if (best > alpha) alpha = best;',
        '            if (beta <= alpha) break;',
        '        }',
        '        return best;',
        '    } else {',
        '        int best = INF;',
        '        for (int i = 0; i < n->count; i++) {',
        '            int v = minimax(n->child[i], d - 1, alpha, beta, 1);',
        '            if (v < best) best = v;',
        '            if (best < beta) beta = best;',
        '            if (beta <= alpha) break;',
        '        }',
        '        return best;',
        '    }',
        '}',
      ],
    },
    liveStarter: {
      python: `# Edit the 8 leaf game scores and watch which branches Alpha-Beta prunes!
leaf_scores = [3, 5, 6, 9, 1, 2, 0, -1]
viz.run_minimax(leaf_scores)`,
      javascript: `// Edit the 8 leaf game scores and watch which branches Alpha-Beta prunes!
const leafScores = [3, 5, 6, 9, 1, 2, 0, -1];
viz.runMinimax(leafScores);`,
    },
  },

  kmeans: {
    id: 'kmeans',
    name: 'K-Means Clustering',
    category: 'AI & Machine Learning',
    visualMode: 'ai-scatter',
    timeComplexity: 'O(n · k · t)',
    spaceComplexity: 'O(n + k)',
    tagline: 'Unsupervised ML assigns points to nearest centroids and slides centroids to each cluster mean.',
    filenames: {
      python: 'kmeans.py',
      cpp: 'kmeans.cpp',
      java: 'KMeans.java',
      javascript: 'kMeans.js',
      c: 'kmeans.c',
    },
    code: {
      python: [
        'def k_means(points, k=3, max_iter=6):',
        '    centroids = init_centroids(points, k)',
        '    for step in range(max_iter):',
        '        clusters = [[] for _ in range(k)]',
        '        for p in points:',
        '            c = argmin_distance(p, centroids)',
        '            clusters[c].append(p)',
        '        new_centroids = [mean(c) for c in clusters]',
        '        if converged(centroids, new_centroids):',
        '            break',
        '        centroids = new_centroids',
        '    return centroids, clusters',
      ],
      cpp: [
        'void kMeans(vector<Point>& pts, int k) {',
        '    auto centroids = initCentroids(pts, k);',
        '    for (int iter = 0; iter < 6; iter++) {',
        '        for (auto& p : pts)',
        '            p.cluster = nearestCentroid(p, centroids);',
        '        auto next = recomputeMeans(pts, k);',
        '        if (converged(centroids, next)) break;',
        '        centroids = next;',
        '    }',
        '}',
      ],
      java: [
        'void kMeans(List<Point> pts, int k) {',
        '    List<Point> centroids = initCentroids(pts, k);',
        '    for (int iter = 0; iter < 6; iter++) {',
        '        for (Point p : pts)',
        '            p.cluster = nearestCentroid(p, centroids);',
        '        List<Point> next = recomputeMeans(pts, k);',
        '        if (converged(centroids, next)) break;',
        '        centroids = next;',
        '    }',
        '}',
      ],
      javascript: [
        'function kMeans(points, k = 3) {',
        '    let centroids = initCentroids(points, k);',
        '    for (let iter = 0; iter < 6; iter++) {',
        '        for (const p of points)',
        '            p.cluster = nearestCentroid(p, centroids);',
        '        const next = recomputeMeans(points, k);',
        '        if (converged(centroids, next)) break;',
        '        centroids = next;',
        '    }',
        '    return centroids;',
        '}',
      ],
      c: [
        'void kMeans(Point pts[], int n, int k) {',
        '    Point centroids[3]; initCentroids(centroids, k);',
        '    for (int it = 0; it < 6; it++) {',
        '        for (int i = 0; i < n; i++)',
        '            pts[i].cluster = nearestCentroid(pts[i], centroids, k);',
        '        if (updateCentroids(pts, n, centroids, k) == 0)',
        '            break;',
        '    }',
        '}',
      ],
    },
    liveStarter: {
      python: `# Experiment with K (2 or 3 clusters) and random seed!
k = 3
seed = 42
viz.run_kmeans(k, seed)`,
      javascript: `// Experiment with K (2 or 3 clusters) and random seed!
const k = 3;
const seed = 42;
viz.runKMeans(k, seed);`,
    },
  },

  'gradient-descent': {
    id: 'gradient-descent',
    name: 'Gradient Descent (Linear Reg.)',
    category: 'AI & Machine Learning',
    visualMode: 'ai-gradient',
    timeComplexity: 'O(epochs · n)',
    spaceComplexity: 'O(1)',
    tagline: 'Compute MSE loss gradients and roll weights downhill toward the global minimum.',
    filenames: {
      python: 'gradient_descent.py',
      cpp: 'gradient_descent.cpp',
      java: 'GradientDescent.java',
      javascript: 'gradientDescent.js',
      c: 'gradient_descent.c',
    },
    code: {
      python: [
        'def gradient_descent(X, y, lr=0.18, epochs=10):',
        '    w, b = -1.2, 0.5',
        '    for epoch in range(epochs):',
        '        preds = [w * x + b for x in X]',
        '        loss = mean((p - t) ** 2 for p, t in zip(preds, y))',
        '        dw = (2 / len(X)) * sum((p - t) * x for p, t, x in zip(preds, y, X))',
        '        db = (2 / len(X)) * sum(p - t for p, t in zip(preds, y))',
        '        w = w - lr * dw',
        '        b = b - lr * db',
        '    return w, b',
      ],
      cpp: [
        'pair<double, double> gradientDescent(Vec X, Vec y, double lr) {',
        '    double w = -1.2, b = 0.5;',
        '    for (int ep = 0; ep < 10; ep++) {',
        '        double loss = 0, dw = 0, db = 0;',
        '        for (int i = 0; i < X.size(); i++) {',
        '            double err = (w * X[i] + b) - y[i];',
        '            loss += err * err; dw += 2 * err * X[i]; db += 2 * err;',
        '        }',
        '        w -= lr * (dw / X.size());',
        '        b -= lr * (db / X.size());',
        '    }',
        '    return {w, b};',
        '}',
      ],
      java: [
        'double[] gradientDescent(double[] X, double[] y, double lr) {',
        '    double w = -1.2, b = 0.5;',
        '    for (int ep = 0; ep < 10; ep++) {',
        '        double loss = 0, dw = 0, db = 0;',
        '        for (int i = 0; i < X.length; i++) {',
        '            double err = (w * X[i] + b) - y[i];',
        '            loss += err * err; dw += 2 * err * X[i]; db += 2 * err;',
        '        }',
        '        w -= lr * (dw / X.length);',
        '        b -= lr * (db / X.length);',
        '    }',
        '    return new double[]{w, b};',
        '}',
      ],
      javascript: [
        'function gradientDescent(X, y, lr = 0.18, epochs = 10) {',
        '    let w = -1.2, b = 0.5;',
        '    for (let ep = 0; ep < epochs; ep++) {',
        '        let loss = 0, dw = 0, db = 0;',
        '        for (let i = 0; i < X.length; i++) {',
        '            const err = (w * X[i] + b) - y[i];',
        '            loss += err * err; dw += 2 * err * X[i]; db += 2 * err;',
        '        }',
        '        w -= lr * (dw / X.length);',
        '        b -= lr * (db / X.length);',
        '    }',
        '    return { w, b };',
        '}',
      ],
      c: [
        'void gradientDescent(double X[], double y[], int n, double lr) {',
        '    double w = -1.2, b = 0.5;',
        '    for (int ep = 0; ep < 10; ep++) {',
        '        double dw = 0, db = 0;',
        '        for (int i = 0; i < n; i++) {',
        '            double err = (w * X[i] + b) - y[i];',
        '            dw += 2 * err * X[i]; db += 2 * err;',
        '        }',
        '        w -= lr * (dw / n);',
        '        b -= lr * (db / n);',
        '    }',
        '}',
      ],
    },
    liveStarter: {
      python: `# Try changing learning_rate! (0.05 = slow, 0.22 = fast, 0.72 = overshoot!)
learning_rate = 0.22
start_weight = -1.4
epochs = 10
viz.run_gradient_descent(learning_rate, start_weight, epochs)`,
      javascript: `// Try changing learningRate! (0.05 = slow, 0.22 = fast, 0.72 = overshoot!)
const learningRate = 0.22;
const startWeight = -1.4;
const epochs = 10;
viz.runGradientDescent(learningRate, startWeight, epochs);`,
    },
  },

  'neural-backprop': {
    id: 'neural-backprop',
    name: 'Neural Net Backpropagation',
    category: 'AI & Machine Learning',
    visualMode: 'ai-neural',
    timeComplexity: 'O(L · W)',
    spaceComplexity: 'O(L · W)',
    tagline: 'Propagate activations forward, measure prediction error, and send gradients backward to tune weights.',
    filenames: {
      python: 'neural_backprop.py',
      cpp: 'neural_backprop.cpp',
      java: 'NeuralBackprop.java',
      javascript: 'neuralBackprop.js',
      c: 'neural_backprop.c',
    },
    code: {
      python: [
        'def train_step(x, target, W1, W2, lr=0.6):',
        '    # 1. Forward Pass',
        '    hidden = sigmoid(dot(x, W1))',
        '    pred = sigmoid(dot(hidden, W2))',
        '    # 2. Compute Loss',
        '    loss = 0.5 * (pred - target) ** 2',
        '    # 3. Backpropagate Gradients',
        '    d_out = (pred - target) * pred * (1 - pred)',
        '    d_hid = (d_out * W2) * hidden * (1 - hidden)',
        '    # 4. Update Weights',
        '    W2 -= lr * outer(hidden, d_out)',
        '    W1 -= lr * outer(x, d_hid)',
        '    return pred, loss',
      ],
      cpp: [
        'double trainStep(Vec x, double target, Mat& W1, Vec& W2, double lr) {',
        '    // 1. Forward Pass',
        '    Vec h = sigmoid(matmul(x, W1));',
        '    double pred = sigmoid(dot(h, W2));',
        '    // 2. Compute Loss',
        '    double loss = 0.5 * pow(pred - target, 2);',
        '    // 3. Backpropagate Gradients',
        '    double dOut = (pred - target) * pred * (1 - pred);',
        '    Vec dHid = backpropHidden(dOut, W2, h);',
        '    // 4. Update Weights',
        '    updateWeights(W2, h, dOut, lr);',
        '    updateWeights(W1, x, dHid, lr);',
        '    return loss;',
        '}',
      ],
      java: [
        'double trainStep(double[] x, double target, double[][] W1, double[] W2, double lr) {',
        '    // 1. Forward Pass',
        '    double[] h = sigmoid(matmul(x, W1));',
        '    double pred = sigmoid(dot(h, W2));',
        '    // 2. Compute Loss',
        '    double loss = 0.5 * Math.pow(pred - target, 2);',
        '    // 3. Backpropagate Gradients',
        '    double dOut = (pred - target) * pred * (1 - pred);',
        '    double[] dHid = backpropHidden(dOut, W2, h);',
        '    // 4. Update Weights',
        '    updateWeights(W2, h, dOut, lr);',
        '    updateWeights(W1, x, dHid, lr);',
        '    return loss;',
        '}',
      ],
      javascript: [
        'function trainStep(x, target, W1, W2, lr = 0.6) {',
        '    // 1. Forward Pass',
        '    const h = sigmoidVec(matmul(x, W1));',
        '    const pred = sigmoid(dot(h, W2));',
        '    // 2. Compute Loss',
        '    const loss = 0.5 * (pred - target) ** 2;',
        '    // 3. Backpropagate Gradients',
        '    const dOut = (pred - target) * pred * (1 - pred);',
        '    const dHid = backpropHidden(dOut, W2, h);',
        '    // 4. Update Weights',
        '    updateWeights(W2, h, dOut, lr);',
        '    updateWeights(W1, x, dHid, lr);',
        '    return { pred, loss };',
        '}',
      ],
      c: [
        'double trainStep(double x[2], double target, double W1[2][2], double W2[2], double lr) {',
        '    // 1. Forward Pass',
        '    double h[2]; forwardHidden(x, W1, h);',
        '    double pred = sigmoid(h[0]*W2[0] + h[1]*W2[1]);',
        '    // 2. Compute Loss',
        '    double loss = 0.5 * (pred - target) * (pred - target);',
        '    // 3. Backpropagate Gradients',
        '    double dOut = (pred - target) * pred * (1.0 - pred);',
        '    double dHid[2]; computeHiddenGrad(dOut, W2, h, dHid);',
        '    // 4. Update Weights',
        '    applyUpdates(W1, W2, x, h, dHid, dOut, lr);',
        '    return loss;',
        '}',
      ],
    },
    liveStarter: {
      python: `# Tweak learning_rate or target output (0.0 to 1.0) and click "Run Live"!
learning_rate = 0.75
target = 0.95
epochs = 4
viz.run_neural_net(learning_rate, target, epochs)`,
      javascript: `// Tweak learningRate or target output (0.0 to 1.0) and click "Run Live"!
const learningRate = 0.75;
const target = 0.95;
const epochs = 4;
viz.runNeuralNet(learningRate, target, epochs);`,
    },
  },

  'q-learning': {
    id: 'q-learning',
    name: 'Q-Learning (Reinforcement AI)',
    category: 'AI & Machine Learning',
    visualMode: 'grid',
    timeComplexity: 'O(episodes · steps)',
    spaceComplexity: 'O(S · A)',
    tagline: 'An RL agent explores a Gridworld, updating Q(s,a) via Bellman rewards to learn the optimal policy.',
    filenames: {
      python: 'q_learning.py',
      cpp: 'q_learning.cpp',
      java: 'QLearning.java',
      javascript: 'qLearning.js',
      c: 'q_learning.c',
    },
    code: {
      python: [
        'def q_learning(env, alpha=0.5, gamma=0.9):',
        '    Q = defaultdict(float)',
        '    for episode in range(episodes):',
        '        state = env.reset()',
        '        while not env.done:',
        '            action = choose_action(Q, state, eps)',
        '            next_state, reward = env.step(action)',
        '            best_next = max(Q[(next_state, a)] for a in ACTIONS)',
        '            Q[(state, action)] += alpha * (reward + gamma * best_next - Q[(state, action)])',
        '            state = next_state',
      ],
      cpp: [
        'void qLearning(Env& env, double alpha, double gamma) {',
        '    double Q[STATES][4] = {0};',
        '    for (int ep = 0; ep < EPISODES; ep++) {',
        '        int s = env.reset();',
        '        while (!env.done()) {',
        '            int a = chooseAction(Q, s, eps);',
        '            auto [ns, r] = env.step(a);',
        '            double bestNext = maxQ(Q, ns);',
        '            Q[s][a] += alpha * (r + gamma * bestNext - Q[s][a]);',
        '            s = ns;',
        '        }',
        '    }',
        '}',
      ],
      java: [
        'void qLearning(Env env, double alpha, double gamma) {',
        '    double[][] Q = new double[STATES][4];',
        '    for (int ep = 0; ep < EPISODES; ep++) {',
        '        int s = env.reset();',
        '        while (!env.isDone()) {',
        '            int a = chooseAction(Q, s, eps);',
        '            Step res = env.step(a);',
        '            double bestNext = maxQ(Q, res.nextState);',
        '            Q[s][a] += alpha * (res.reward + gamma * bestNext - Q[s][a]);',
        '            s = res.nextState;',
        '        }',
        '    }',
        '}',
      ],
      javascript: [
        'function qLearning(env, alpha = 0.5, gamma = 0.9) {',
        '    const Q = initQTable();',
        '    for (let ep = 0; ep < episodes; ep++) {',
        '        let s = env.reset();',
        '        while (!env.done) {',
        '            const a = chooseAction(Q, s, eps);',
        '            const { nextState, reward } = env.step(a);',
        '            const bestNext = maxQ(Q, nextState);',
        '            Q[s][a] += alpha * (reward + gamma * bestNext - Q[s][a]);',
        '            s = nextState;',
        '        }',
        '    }',
        '}',
      ],
      c: [
        'void qLearning(double Q[STATES][4], double alpha, double gamma) {',
        '    for (int ep = 0; ep < EPISODES; ep++) {',
        '        int s = resetEnv();',
        '        while (!isTerminal(s)) {',
        '            int a = chooseAction(Q, s);',
        '            int ns; double r; stepEnv(s, a, &ns, &r);',
        '            double best = maxQ(Q, ns);',
        '            Q[s][a] += alpha * (r + gamma * best - Q[s][a]);',
        '            s = ns;',
        '        }',
        '    }',
        '}',
      ],
    },
    liveStarter: {
      python: `# Experiment with RL learning rate (alpha) and discount factor (gamma)!
alpha = 0.6
gamma = 0.9
viz.run_q_learning(alpha, gamma)`,
      javascript: `// Experiment with RL learning rate (alpha) and discount factor (gamma)!
const alpha = 0.6;
const gamma = 0.9;
viz.runQLearning(alpha, gamma);`,
    },
  },
};

export const ALGORITHM_GROUPS: { category: AlgorithmCategory; items: AlgorithmDefinition[] }[] = [
  {
    category: 'Core DSA',
    items: [
      ALGORITHMS['quick-sort'],
      ALGORITHMS['merge-sort'],
      ALGORITHMS['bubble-sort'],
      ALGORITHMS['insertion-sort'],
      ALGORITHMS['binary-search'],
    ],
  },
  {
    category: 'Advanced DSA',
    items: [
      ALGORITHMS['avl-tree'],
      ALGORITHMS['heap-sort'],
      ALGORITHMS['dijkstra'],
      ALGORITHMS['kruskal-mst'],
      ALGORITHMS['knapsack-dp'],
    ],
  },
  {
    category: 'AI & Machine Learning',
    items: [
      ALGORITHMS['astar-search'],
      ALGORITHMS['minimax-ab'],
      ALGORITHMS['kmeans'],
      ALGORITHMS['gradient-descent'],
      ALGORITHMS['neural-backprop'],
      ALGORITHMS['q-learning'],
    ],
  },
];
