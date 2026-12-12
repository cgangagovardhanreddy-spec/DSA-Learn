export type BoxStatus = 'default' | 'pivot' | 'comparing' | 'swapping' | 'sorted';

export type LanguageId = 'python' | 'cpp' | 'java' | 'javascript' | 'c';

export type LiveCodeLanguage = 'python' | 'javascript';

export type OperationMode = 'algorithm' | 'insert' | 'delete' | 'traverse';

export type TraversalKind =
  | 'linear'
  | 'reverse'
  | 'two-pointer'
  | 'inorder'
  | 'preorder'
  | 'postorder'
  | 'levelorder'
  | 'bfs'
  | 'dfs'
  | 'row-major'
  | 'backtrack'
  | 'forward-layer'
  | 'backward-layer'
  | 'policy-rollout'
  | 'cluster-scan'
  | 'landscape-sweep';

export interface OperationCodeSpec {
  title: string;
  filenames: Record<LanguageId, string>;
  code: Record<LanguageId, string[]>;
}

export type AlgorithmCategory = 'Core DSA' | 'Advanced DSA' | 'AI & Machine Learning';

export type VisualMode =
  | 'array'
  | 'graph'
  | 'tree'
  | 'dp-table'
  | 'grid'
  | 'ai-scatter'
  | 'ai-gradient'
  | 'ai-neural';

export type AlgorithmId =
  // Core DSA
  | 'quick-sort'
  | 'merge-sort'
  | 'bubble-sort'
  | 'insertion-sort'
  | 'binary-search'
  // Advanced DSA
  | 'avl-tree'
  | 'heap-sort'
  | 'dijkstra'
  | 'kruskal-mst'
  | 'knapsack-dp'
  // Artificial Intelligence & Machine Learning
  | 'astar-search'
  | 'minimax-ab'
  | 'kmeans'
  | 'gradient-descent'
  | 'neural-backprop'
  | 'q-learning';

export interface BoxItem {
  id: string;
  value: number;
  status: BoxStatus;
}

export interface PointerMarker {
  index: number;
  label: string;
  tone?: 'amber' | 'violet' | 'sky' | 'rose' | 'emerald';
}

// Graph & Tree Visualization State
export type NodeStatus =
  | 'default'
  | 'active'
  | 'frontier'
  | 'visited'
  | 'path'
  | 'pruned'
  | 'highlight';

export interface VisualNode {
  id: string;
  label: string;
  sublabel?: string; // e.g., dist=4, bf=+1, α=3 β=5, MAX/MIN
  x: number; // 0..100 percentage coordinate in viewBox 800x420
  y: number; // 0..100 percentage coordinate
  status: NodeStatus;
  badge?: string;
}

export interface VisualEdge {
  id: string;
  from: string;
  to: string;
  weight?: number | string;
  directed?: boolean;
  status: 'default' | 'active' | 'accepted' | 'rejected' | 'pruned';
}

export interface GraphTreeState {
  nodes: VisualNode[];
  edges: VisualEdge[];
  auxLabel?: string;
  auxItems?: { label: string; value: string; tone?: 'amber' | 'emerald' | 'violet' | 'sky' | 'rose' }[];
  linkedArray?: BoxItem[]; // Used by Max-Heap to show synchronized tree + array!
}

// 2D Grid State (A* Pathfinding & Q-Learning)
export type GridCellKind =
  | 'empty'
  | 'wall'
  | 'start'
  | 'goal'
  | 'hazard'
  | 'open'
  | 'closed'
  | 'current'
  | 'path';

export interface GridCellState {
  row: number;
  col: number;
  kind: GridCellKind;
  g?: number;
  h?: number;
  f?: number;
  qBest?: number;
  policyArrow?: 'up' | 'down' | 'left' | 'right' | null;
}

export interface GridWorldState {
  rows: number;
  cols: number;
  cells: GridCellState[];
  agentPos?: { row: number; col: number };
  interactiveWalls?: boolean;
  episodeLabel?: string;
}

// 2D Dynamic Programming Table State (0/1 Knapsack)
export interface DpCellHighlight {
  row: number;
  col: number;
  role: 'current' | 'source-skip' | 'source-take' | 'backtrack';
}

export interface DpTableState {
  rowHeaders: string[];
  colHeaders: string[];
  values: (number | null)[][];
  highlights: DpCellHighlight[];
  formulaNote?: string;
}

// AI Scatter State (K-Means Clustering)
export interface ScatterPoint {
  id: string;
  x: number; // 0..100
  y: number; // 0..100
  cluster: number; // -1 unassigned, 0, 1, 2
  highlighted?: boolean;
}

export interface ScatterCentroid {
  id: string;
  cluster: number;
  label: string;
  x: number;
  y: number;
  moving?: boolean;
}

export interface AiScatterState {
  points: ScatterPoint[];
  centroids: ScatterCentroid[];
  iteration: number;
  inertia?: number;
}

// AI Gradient Descent State
export interface AiGradientState {
  weight: number;
  bias: number;
  learningRate: number;
  loss: number;
  gradient: number;
  epoch: number;
  history: { weight: number; loss: number }[];
  dataPoints: { x: number; y: number }[];
}

// AI Neural Network Backprop State
export interface NeuralNode {
  id: string;
  layer: 0 | 1 | 2;
  label: string;
  value: number;
  delta?: number;
  status: 'idle' | 'forward' | 'backward' | 'updated';
}

export interface NeuralEdge {
  id: string;
  from: string;
  to: string;
  weight: number;
  grad?: number;
  pulse?: 'forward' | 'backward' | 'none';
}

export interface AiNeuralState {
  phase: 'forward' | 'loss' | 'backward' | 'update';
  nodes: NeuralNode[];
  edges: NeuralEdge[];
  target: number;
  prediction: number;
  loss: number;
  epoch: number;
}

export interface StepSnapshot {
  stepIndex: number;
  stepTitle: string;
  visualMode?: VisualMode;
  arrayState: BoxItem[];
  pointers: PointerMarker[];
  activeCodeLine: Record<LanguageId, number>;
  customActiveLine?: number; // Exact 1-based line number when running user-edited live code
  mentorExplanation: string;
  activeRange?: [number, number] | null;
  swappedIds?: [string, string] | null;
  variables?: Record<string, string | number>;
  comparisons: number;
  swaps: number;
  isComplete?: boolean;
  targetValue?: number;
  foundIndex?: number | null;
  // Extended rich visual states for Advanced DSA & AI algorithms
  graphState?: GraphTreeState;
  gridState?: GridWorldState;
  dpState?: DpTableState;
  scatterState?: AiScatterState;
  gradientState?: AiGradientState;
  neuralState?: AiNeuralState;
}

export interface AlgorithmDefinition {
  id: AlgorithmId;
  name: string;
  category: AlgorithmCategory;
  visualMode: VisualMode;
  timeComplexity: string;
  spaceComplexity: string;
  tagline: string;
  supportsCustomArray?: boolean;
  code: Record<LanguageId, string[]>;
  filenames: Record<LanguageId, string>;
  liveStarter: Record<LiveCodeLanguage, string>;
}

export interface LanguageOption {
  id: LanguageId;
  label: string;
  shortLabel: string;
}
