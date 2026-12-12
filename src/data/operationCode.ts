import { AlgorithmId, OperationCodeSpec, OperationMode, TraversalKind } from '../types/dsa';

export interface TraversalOption {
  id: TraversalKind;
  label: string;
}

export function getTraversalOptionsForAlgorithm(algorithmId: AlgorithmId): TraversalOption[] {
  switch (algorithmId) {
    case 'quick-sort':
    case 'merge-sort':
    case 'bubble-sort':
    case 'insertion-sort':
    case 'binary-search':
      return [
        { id: 'linear', label: 'Linear (L → R)' },
        { id: 'reverse', label: 'Reverse (R → L)' },
        { id: 'two-pointer', label: 'Two-Pointer' },
      ];
    case 'avl-tree':
    case 'heap-sort':
    case 'minimax-ab':
      return [
        { id: 'inorder', label: 'In-Order (L-N-R)' },
        { id: 'preorder', label: 'Pre-Order (N-L-R)' },
        { id: 'postorder', label: 'Post-Order (L-R-N)' },
        { id: 'levelorder', label: 'Level-Order (BFS)' },
      ];
    case 'dijkstra':
    case 'kruskal-mst':
    case 'astar-search':
      return [
        { id: 'bfs', label: 'BFS (Queue)' },
        { id: 'dfs', label: 'DFS (Stack)' },
      ];
    case 'knapsack-dp':
      return [
        { id: 'row-major', label: 'Row-Major Scan' },
        { id: 'backtrack', label: 'Optimal Backtrack' },
      ];
    case 'kmeans':
      return [{ id: 'cluster-scan', label: 'Cluster Member Scan' }];
    case 'gradient-descent':
      return [{ id: 'landscape-sweep', label: 'Loss Surface Sweep' }];
    case 'neural-backprop':
      return [
        { id: 'forward-layer', label: 'Forward Layer Pass' },
        { id: 'backward-layer', label: 'Backward Grad Pass' },
      ];
    case 'q-learning':
      return [
        { id: 'policy-rollout', label: 'Optimal Policy Walk' },
        { id: 'bfs', label: 'Grid BFS Scan' },
      ];
  }
}

const ARRAY_INSERT_CODE: OperationCodeSpec = {
  title: 'Array Insertion',
  filenames: {
    python: 'array_insert.py',
    cpp: 'array_insert.cpp',
    java: 'ArrayInsert.java',
    javascript: 'arrayInsert.js',
    c: 'array_insert.c',
  },
  code: {
    python: [
      'def insert_at(arr, index, value):',
      '    arr.append(0)  # Expand capacity by 1',
      '    for i in range(len(arr) - 1, index, -1):',
      '        arr[i] = arr[i - 1]  # Shift element right',
      '    arr[index] = value  # Place new box',
      '    return arr',
    ],
    cpp: [
      'void insertAt(vector<int>& arr, int index, int value) {',
      '    arr.push_back(0); // Expand capacity by 1',
      '    for (int i = arr.size() - 1; i > index; i--) {',
      '        arr[i] = arr[i - 1]; // Shift element right',
      '    }',
      '    arr[index] = value; // Place new box',
      '}',
    ],
    java: [
      'int[] insertAt(int[] arr, int index, int value) {',
      '    int[] next = Arrays.copyOf(arr, arr.length + 1);',
      '    for (int i = next.length - 1; i > index; i--) {',
      '        next[i] = next[i - 1]; // Shift element right',
      '    }',
      '    next[index] = value; // Place new box',
      '    return next;',
      '}',
    ],
    javascript: [
      'function insertAt(arr, index, value) {',
      '    arr.push(0); // Expand capacity by 1',
      '    for (let i = arr.length - 1; i > index; i--) {',
      '        arr[i] = arr[i - 1]; // Shift element right',
      '    }',
      '    arr[index] = value; // Place new box',
      '    return arr;',
      '}',
    ],
    c: [
      'void insertAt(int arr[], int *n, int index, int value) {',
      '    (*n)++; // Expand logical length',
      '    for (int i = *n - 1; i > index; i--) {',
      '        arr[i] = arr[i - 1]; // Shift element right',
      '    }',
      '    arr[index] = value; // Place new box',
      '}',
    ],
  },
};

const ARRAY_DELETE_CODE: OperationCodeSpec = {
  title: 'Array Deletion',
  filenames: {
    python: 'array_delete.py',
    cpp: 'array_delete.cpp',
    java: 'ArrayDelete.java',
    javascript: 'arrayDelete.js',
    c: 'array_delete.c',
  },
  code: {
    python: [
      'def delete_at(arr, index):',
      '    removed = arr[index]  # Locate target box',
      '    for i in range(index, len(arr) - 1):',
      '        arr[i] = arr[i + 1]  # Shift element left',
      '    arr.pop()  # Shrink array by 1',
      '    return removed',
    ],
    cpp: [
      'int deleteAt(vector<int>& arr, int index) {',
      '    int removed = arr[index]; // Locate target box',
      '    for (int i = index; i < arr.size() - 1; i++) {',
      '        arr[i] = arr[i + 1]; // Shift element left',
      '    }',
      '    arr.pop_back(); // Shrink array by 1',
      '    return removed;',
      '}',
    ],
    java: [
      'int[] deleteAt(int[] arr, int index) {',
      '    int removed = arr[index]; // Locate target box',
      '    for (int i = index; i < arr.length - 1; i++) {',
      '        arr[i] = arr[i + 1]; // Shift element left',
      '    }',
      '    return Arrays.copyOf(arr, arr.length - 1);',
      '}',
    ],
    javascript: [
      'function deleteAt(arr, index) {',
      '    const removed = arr[index]; // Locate target box',
      '    for (let i = index; i < arr.length - 1; i++) {',
      '        arr[i] = arr[i + 1]; // Shift element left',
      '    }',
      '    arr.pop(); // Shrink array by 1',
      '    return removed;',
      '}',
    ],
    c: [
      'int deleteAt(int arr[], int *n, int index) {',
      '    int removed = arr[index]; // Locate target box',
      '    for (int i = index; i < *n - 1; i++) {',
      '        arr[i] = arr[i + 1]; // Shift element left',
      '    }',
      '    (*n)--; // Shrink logical length',
      '    return removed;',
      '}',
    ],
  },
};

const ARRAY_TRAVERSE_CODE: OperationCodeSpec = {
  title: 'Array Traversal',
  filenames: {
    python: 'array_traverse.py',
    cpp: 'array_traverse.cpp',
    java: 'ArrayTraverse.java',
    javascript: 'arrayTraverse.js',
    c: 'array_traverse.c',
  },
  code: {
    python: [
      'def traverse(arr):',
      '    visited = []',
      '    for i in range(len(arr)):',
      '        val = arr[i]  # Visit current box',
      '        visited.append(val)',
      '    return visited',
    ],
    cpp: [
      'vector<int> traverse(const vector<int>& arr) {',
      '    vector<int> visited;',
      '    for (int i = 0; i < arr.size(); i++) {',
      '        int val = arr[i]; // Visit current box',
      '        visited.push_back(val);',
      '    }',
      '    return visited;',
      '}',
    ],
    java: [
      'List<Integer> traverse(int[] arr) {',
      '    List<Integer> visited = new ArrayList<>();',
      '    for (int i = 0; i < arr.length; i++) {',
      '        int val = arr[i]; // Visit current box',
      '        visited.add(val);',
      '    }',
      '    return visited;',
      '}',
    ],
    javascript: [
      'function traverse(arr) {',
      '    const visited = [];',
      '    for (let i = 0; i < arr.length; i++) {',
      '        const val = arr[i]; // Visit current box',
      '        visited.push(val);',
      '    }',
      '    return visited;',
      '}',
    ],
    c: [
      'void traverse(int arr[], int n) {',
      '    for (int i = 0; i < n; i++) {',
      '        int val = arr[i]; // Visit current box',
      '        process(val);',
      '    }',
      '}',
    ],
  },
};

const TREE_DELETE_CODE: OperationCodeSpec = {
  title: 'BST / AVL Deletion',
  filenames: {
    python: 'tree_delete.py',
    cpp: 'tree_delete.cpp',
    java: 'TreeDelete.java',
    javascript: 'treeDelete.js',
    c: 'tree_delete.c',
  },
  code: {
    python: [
      'def delete_node(node, key):',
      '    if not node: return None',
      '    if key < node.val: node.left = delete_node(node.left, key)',
      '    elif key > node.val: node.right = delete_node(node.right, key)',
      '    else:',
      '        if not node.left or not node.right:',
      '            return node.left or node.right',
      '        succ = min_node(node.right)  # Inorder successor',
      '        node.val = succ.val',
      '        node.right = delete_node(node.right, succ.val)',
      '    return rebalance(node)  # Restore AVL balance',
    ],
    cpp: [
      'Node* deleteNode(Node* node, int key) {',
      '    if (!node) return nullptr;',
      '    if (key < node->val) node->left = deleteNode(node->left, key);',
      '    else if (key > node->val) node->right = deleteNode(node->right, key);',
      '    else {',
      '        if (!node->left || !node->right)',
      '            return node->left ? node->left : node->right;',
      '        Node* succ = minNode(node->right);',
      '        node->val = succ->val;',
      '        node->right = deleteNode(node->right, succ->val);',
      '    }',
      '    return rebalance(node);',
      '}',
    ],
    java: [
      'Node deleteNode(Node node, int key) {',
      '    if (node == null) return null;',
      '    if (key < node.val) node.left = deleteNode(node.left, key);',
      '    else if (key > node.val) node.right = deleteNode(node.right, key);',
      '    else {',
      '        if (node.left == null || node.right == null)',
      '            return node.left != null ? node.left : node.right;',
      '        Node succ = minNode(node.right);',
      '        node.val = succ.val;',
      '        node.right = deleteNode(node.right, succ.val);',
      '    }',
      '    return rebalance(node);',
      '}',
    ],
    javascript: [
      'function deleteNode(node, key) {',
      '    if (!node) return null;',
      '    if (key < node.val) node.left = deleteNode(node.left, key);',
      '    else if (key > node.val) node.right = deleteNode(node.right, key);',
      '    else {',
      '        if (!node.left || !node.right) return node.left || node.right;',
      '        const succ = minNode(node.right);',
      '        node.val = succ.val;',
      '        node.right = deleteNode(node.right, succ.val);',
      '    }',
      '    return rebalance(node);',
      '}',
    ],
    c: [
      'Node* deleteNode(Node* node, int key) {',
      '    if (!node) return NULL;',
      '    if (key < node->val) node->left = deleteNode(node->left, key);',
      '    else if (key > node->val) node->right = deleteNode(node->right, key);',
      '    else {',
      '        if (!node->left || !node->right)',
      '            return node->left ? node->left : node->right;',
      '        Node* succ = minNode(node->right);',
      '        node->val = succ->val;',
      '        node->right = deleteNode(node->right, succ->val);',
      '    }',
      '    return rebalance(node);',
      '}',
    ],
  },
};

const TREE_TRAVERSE_CODE: OperationCodeSpec = {
  title: 'Tree Traversal',
  filenames: {
    python: 'tree_traversal.py',
    cpp: 'tree_traversal.cpp',
    java: 'TreeTraversal.java',
    javascript: 'treeTraversal.js',
    c: 'tree_traversal.c',
  },
  code: {
    python: [
      'def inorder(node, out):      # Left -> Root -> Right',
      '    if not node: return',
      '    inorder(node.left, out)',
      '    out.append(node.val)     # Visit node',
      '    inorder(node.right, out)',
      '',
      'def level_order(root):       # BFS Queue Traversal',
      '    q = deque([root]); out = []',
      '    while q:',
      '        cur = q.popleft(); out.append(cur.val)',
      '        if cur.left: q.append(cur.left)',
      '        if cur.right: q.append(cur.right)',
    ],
    cpp: [
      'void inorder(Node* n, vector<int>& out) {',
      '    if (!n) return;',
      '    inorder(n->left, out);',
      '    out.push_back(n->val); // Visit node',
      '    inorder(n->right, out);',
      '}',
      'void levelOrder(Node* root) {',
      '    queue<Node*> q; q.push(root);',
      '    while (!q.empty()) {',
      '        Node* cur = q.front(); q.pop(); visit(cur);',
      '        if (cur->left) q.push(cur->left);',
      '        if (cur->right) q.push(cur->right);',
      '    }',
      '}',
    ],
    java: [
      'void inorder(Node n, List<Integer> out) {',
      '    if (n == null) return;',
      '    inorder(n.left, out);',
      '    out.add(n.val); // Visit node',
      '    inorder(n.right, out);',
      '}',
      'void levelOrder(Node root) {',
      '    Queue<Node> q = new LinkedList<>(); q.add(root);',
      '    while (!q.isEmpty()) {',
      '        Node cur = q.poll(); visit(cur);',
      '        if (cur.left != null) q.add(cur.left);',
      '        if (cur.right != null) q.add(cur.right);',
      '    }',
      '}',
    ],
    javascript: [
      'function inorder(n, out) {',
      '    if (!n) return;',
      '    inorder(n.left, out);',
      '    out.push(n.val); // Visit node',
      '    inorder(n.right, out);',
      '}',
      'function levelOrder(root) {',
      '    const q = [root];',
      '    while (q.length) {',
      '        const cur = q.shift(); visit(cur);',
      '        if (cur.left) q.push(cur.left);',
      '        if (cur.right) q.push(cur.right);',
      '    }',
      '}',
    ],
    c: [
      'void inorder(Node* n) {',
      '    if (!n) return;',
      '    inorder(n->left);',
      '    visit(n->val); // Visit node',
      '    inorder(n->right);',
      '}',
      'void levelOrder(Node* root) {',
      '    enqueue(root);',
      '    while (!isEmpty()) {',
      '        Node* cur = dequeue(); visit(cur->val);',
      '        if (cur->left) enqueue(cur->left);',
      '        if (cur->right) enqueue(cur->right);',
      '    }',
      '}',
    ],
  },
};

const HEAP_OPS_CODE: OperationCodeSpec = {
  title: 'Heap Insert (Sift-Up) & Extract-Max',
  filenames: {
    python: 'heap_ops.py',
    cpp: 'heap_ops.cpp',
    java: 'HeapOps.java',
    javascript: 'heapOps.js',
    c: 'heap_ops.c',
  },
  code: {
    python: [
      'def heap_insert(heap, val):',
      '    heap.append(val)             # Place at leaf',
      '    i = len(heap) - 1',
      '    while i > 0 and heap[(i - 1) // 2] < heap[i]:',
      '        p = (i - 1) // 2',
      '        heap[p], heap[i] = heap[i], heap[p]  # Sift Up',
      '        i = p',
      '',
      'def extract_max(heap):',
      '    heap[0], heap[-1] = heap[-1], heap[0]  # Swap root & leaf',
      '    removed = heap.pop()                   # Remove max',
      '    sift_down(heap, len(heap), 0)          # Restore heap',
      '    return removed',
    ],
    cpp: [
      'void heapInsert(vector<int>& h, int val) {',
      '    h.push_back(val); // Place at leaf',
      '    int i = h.size() - 1;',
      '    while (i > 0 && h[(i - 1) / 2] < h[i]) {',
      '        int p = (i - 1) / 2;',
      '        swap(h[p], h[i]); // Sift Up',
      '        i = p;',
      '    }',
      '}',
      'int extractMax(vector<int>& h) {',
      '    swap(h[0], h.back()); // Swap root & leaf',
      '    int removed = h.back(); h.pop_back();',
      '    siftDown(h, h.size(), 0); return removed;',
      '}',
    ],
    java: [
      'void heapInsert(List<Integer> h, int val) {',
      '    h.add(val); // Place at leaf',
      '    int i = h.size() - 1;',
      '    while (i > 0 && h.get((i - 1) / 2) < h.get(i)) {',
      '        int p = (i - 1) / 2;',
      '        Collections.swap(h, p, i); // Sift Up',
      '        i = p;',
      '    }',
      '}',
      'int extractMax(List<Integer> h) {',
      '    Collections.swap(h, 0, h.size() - 1);',
      '    int removed = h.remove(h.size() - 1);',
      '    siftDown(h, h.size(), 0); return removed;',
      '}',
    ],
    javascript: [
      'function heapInsert(h, val) {',
      '    h.push(val); // Place at leaf',
      '    let i = h.length - 1;',
      '    while (i > 0 && h[Math.floor((i - 1) / 2)] < h[i]) {',
      '        const p = Math.floor((i - 1) / 2);',
      '        [h[p], h[i]] = [h[i], h[p]]; // Sift Up',
      '        i = p;',
      '    }',
      '}',
      'function extractMax(h) {',
      '    [h[0], h[h.length - 1]] = [h[h.length - 1], h[0]];',
      '    const removed = h.pop();',
      '    siftDown(h, h.length, 0); return removed;',
      '}',
    ],
    c: [
      'void heapInsert(int h[], int *n, int val) {',
      '    h[(*n)++] = val; // Place at leaf',
      '    int i = *n - 1;',
      '    while (i > 0 && h[(i - 1) / 2] < h[i]) {',
      '        int p = (i - 1) / 2;',
      '        swap(&h[p], &h[i]); // Sift Up',
      '        i = p;',
      '    }',
      '}',
      'int extractMax(int h[], int *n) {',
      '    swap(&h[0], &h[*n - 1]);',
      '    int removed = h[--(*n)];',
      '    siftDown(h, *n, 0); return removed;',
      '}',
    ],
  },
};

const GRAPH_OPS_CODE: OperationCodeSpec = {
  title: 'Graph Insert / Delete / BFS & DFS',
  filenames: {
    python: 'graph_ops.py',
    cpp: 'graph_ops.cpp',
    java: 'GraphOps.java',
    javascript: 'graphOps.js',
    c: 'graph_ops.c',
  },
  code: {
    python: [
      'def add_vertex_edge(graph, u, v, w):',
      '    graph[u].append((v, w)); graph[v].append((u, w))',
      '',
      'def remove_vertex(graph, target):',
      '    del graph[target]',
      '    for u in graph: graph[u] = [e for e in graph[u] if e[0] != target]',
      '',
      'def bfs_or_dfs(graph, start, use_queue=True):',
      '    frontier = deque([start]); visited = {start}',
      '    while frontier:',
      '        u = frontier.popleft() if use_queue else frontier.pop()',
      '        for v, _ in graph[u]:',
      '            if v not in visited:',
      '                visited.add(v); frontier.append(v)',
    ],
    cpp: [
      'void addEdge(Graph& g, int u, int v, int w) {',
      '    g[u].push_back({v, w}); g[v].push_back({u, w});',
      '}',
      'void removeVertex(Graph& g, int target) {',
      '    g.erase(target);',
      '    for (auto& [u, adj] : g) removeIncident(adj, target);',
      '}',
      'void traverseGraph(Graph& g, int start, bool bfs) {',
      '    deque<int> f = {start}; set<int> vis = {start};',
      '    while (!f.empty()) {',
      '        int u = bfs ? popFront(f) : popBack(f);',
      '        for (auto [v, w] : g[u])',
      '            if (!vis.count(v)) { vis.insert(v); f.push_back(v); }',
      '    }',
      '}',
    ],
    java: [
      'void addEdge(Graph g, String u, String v, int w) {',
      '    g.get(u).add(new Edge(v, w)); g.get(v).add(new Edge(u, w));',
      '}',
      'void removeVertex(Graph g, String target) {',
      '    g.remove(target);',
      '    for (var adj : g.values()) adj.removeIf(e -> e.to.equals(target));',
      '}',
      'void traverseGraph(Graph g, String start, boolean bfs) {',
      '    Deque<String> f = new ArrayDeque<>(); Set<String> vis = new HashSet<>();',
      '    f.add(start); vis.add(start);',
      '    while (!f.isEmpty()) {',
      '        String u = bfs ? f.pollFirst() : f.pollLast();',
      '        for (Edge e : g.get(u)) if (vis.add(e.to)) f.addLast(e.to);',
      '    }',
      '}',
    ],
    javascript: [
      'function addEdge(graph, u, v, w) {',
      '    graph[u].push([v, w]); graph[v].push([u, w]);',
      '}',
      'function removeVertex(graph, target) {',
      '    delete graph[target];',
      '    for (const u of Object.keys(graph))',
      '        graph[u] = graph[u].filter(([v]) => v !== target);',
      '}',
      'function traverseGraph(graph, start, useQueue = true) {',
      '    const frontier = [start], visited = new Set([start]);',
      '    while (frontier.length) {',
      '        const u = useQueue ? frontier.shift() : frontier.pop();',
      '        for (const [v] of graph[u])',
      '            if (!visited.has(v)) { visited.add(v); frontier.push(v); }',
      '    }',
      '}',
    ],
    c: [
      'void addEdge(Graph* g, int u, int v, int w) {',
      '    g->adj[u][v] = w; g->adj[v][u] = w;',
      '}',
      'void removeVertex(Graph* g, int target) {',
      '    for (int i = 0; i < g->V; i++)',
      '        g->adj[target][i] = g->adj[i][target] = 0;',
      '}',
      'void traverseGraph(Graph* g, int start, int bfs) {',
      '    push(start); vis[start] = 1;',
      '    while (!empty()) {',
      '        int u = bfs ? popFront() : popBack();',
      '        for (int v = 0; v < g->V; v++)',
      '            if (g->adj[u][v] && !vis[v]) { vis[v] = 1; push(v); }',
      '    }',
      '}',
    ],
  },
};

const AI_OPS_CODE: OperationCodeSpec = {
  title: 'AI Model Insert / Prune / Traverse',
  filenames: {
    python: 'ai_operations.py',
    cpp: 'ai_operations.cpp',
    java: 'AiOperations.java',
    javascript: 'aiOperations.js',
    c: 'ai_operations.c',
  },
  code: {
    python: [
      'def insert_sample(dataset, sample):',
      '    dataset.append(sample)          # Add new data/obstacle',
      '    return evaluate_model(dataset)  # Recompute clusters / loss',
      '',
      'def delete_or_prune(model, target):',
      '    model.remove(target)            # Remove outlier / prune weak weight',
      '    return evaluate_model(model)    # Measure post-pruning accuracy',
      '',
      'def traverse_state_space(model):',
      '    for step in model.states():     # Sweep layers / policy / grid',
      '        inspect_and_record(step)',
    ],
    cpp: [
      'void insertSample(Dataset& data, Sample s) {',
      '    data.push_back(s);        // Add new data / obstacle',
      '    evaluateModel(data);      // Recompute clusters / loss',
      '}',
      'void deleteOrPrune(Model& m, int target) {',
      '    m.prune(target);          // Remove outlier / weak weight',
      '    evaluateModel(m);         // Measure post-pruning metric',
      '}',
      'void traverseStateSpace(Model& m) {',
      '    for (auto& state : m.states())',
      '        inspectAndRecord(state);',
      '}',
    ],
    java: [
      'void insertSample(List<Sample> data, Sample s) {',
      '    data.add(s);              // Add new data / obstacle',
      '    evaluateModel(data);      // Recompute clusters / loss',
      '}',
      'void deleteOrPrune(Model m, int target) {',
      '    m.prune(target);          // Remove outlier / weak weight',
      '    evaluateModel(m);         // Measure post-pruning metric',
      '}',
      'void traverseStateSpace(Model m) {',
      '    for (State state : m.states())',
      '        inspectAndRecord(state);',
      '}',
    ],
    javascript: [
      'function insertSample(data, sample) {',
      '    data.push(sample);        // Add new data / obstacle',
      '    return evaluateModel(data);',
      '}',
      'function deleteOrPrune(model, target) {',
      '    model.prune(target);      // Remove outlier / weak weight',
      '    return evaluateModel(model);',
      '}',
      'function traverseStateSpace(model) {',
      '    for (const state of model.states())',
      '        inspectAndRecord(state);',
      '}',
    ],
    c: [
      'void insertSample(Sample data[], int *n, Sample s) {',
      '    data[(*n)++] = s;         // Add new data / obstacle',
      '    evaluateModel(data, *n);',
      '}',
      'void deleteOrPrune(Model* m, int target) {',
      '    pruneWeightOrItem(m, target);',
      '    evaluateModel(m);',
      '}',
      'void traverseStateSpace(Model* m) {',
      '    for (int i = 0; i < m->stateCount; i++)',
      '        inspectAndRecord(m->states[i]);',
      '}',
    ],
  },
};

export function getOperationCodeSpec(
  algorithmId: AlgorithmId,
  mode: OperationMode
): OperationCodeSpec | null {
  if (mode === 'algorithm') return null;

  // Core DSA Array algorithms
  if (
    algorithmId === 'quick-sort' ||
    algorithmId === 'merge-sort' ||
    algorithmId === 'bubble-sort' ||
    algorithmId === 'insertion-sort' ||
    algorithmId === 'binary-search'
  ) {
    if (mode === 'insert') return ARRAY_INSERT_CODE;
    if (mode === 'delete') return ARRAY_DELETE_CODE;
    return ARRAY_TRAVERSE_CODE;
  }

  // Max-Heap
  if (algorithmId === 'heap-sort') {
    if (mode === 'traverse') return TREE_TRAVERSE_CODE;
    return HEAP_OPS_CODE;
  }

  // AVL Tree & Minimax Tree
  if (algorithmId === 'avl-tree' || algorithmId === 'minimax-ab') {
    if (mode === 'delete') return TREE_DELETE_CODE;
    if (mode === 'traverse') return TREE_TRAVERSE_CODE;
    return null; // AVL Insert uses the algorithm's own AVL insert code!
  }

  // Graphs
  if (algorithmId === 'dijkstra' || algorithmId === 'kruskal-mst') {
    return GRAPH_OPS_CODE;
  }

  // DP & AI/ML
  return AI_OPS_CODE;
}
