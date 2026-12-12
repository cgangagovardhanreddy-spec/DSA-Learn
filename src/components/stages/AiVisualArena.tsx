import React from 'react';
import { motion } from 'motion/react';
import { AiGradientState, AiNeuralState, AiScatterState } from '../../types/dsa';

// ============================================================================
// 1. K-MEANS CLUSTERING SCATTER ARENA
// ============================================================================
const CLUSTER_COLORS = [
  { fill: '#F59E0B', stroke: '#FDE68A', label: 'Cluster 1' },
  { fill: '#38BDF8', stroke: '#BAE6FD', label: 'Cluster 2' },
  { fill: '#10B981', stroke: '#A7F3D0', label: 'Cluster 3' },
];

export const AiScatterArena: React.FC<{ state: AiScatterState }> = ({ state }) => {
  const W = 680;
  const H = 340;

  return (
    <div className="flex w-full max-w-3xl flex-col items-center gap-3 select-none">
      <div className="w-full rounded-xl border border-slate-800 bg-[#0D1425] p-3">
        <svg viewBox={`0 0 ${W} ${H}`} className="h-auto max-h-[320px] w-full">
          {/* Coordinate grid lines */}
          {[20, 40, 60, 80].map((pct) => (
            <g key={pct} opacity="0.18">
              <line x1={(pct / 100) * W} y1={16} x2={(pct / 100) * W} y2={H - 16} stroke="#64748B" strokeDasharray="3 4" />
              <line x1={16} y1={(pct / 100) * H} x2={W - 16} y2={(pct / 100) * H} stroke="#64748B" strokeDasharray="3 4" />
            </g>
          ))}

          {/* Tether lines from assigned points to their centroid */}
          {state.points.map((pt) => {
            if (pt.cluster < 0) return null;
            const c = state.centroids[pt.cluster];
            if (!c) return null;
            const col = CLUSTER_COLORS[pt.cluster % CLUSTER_COLORS.length];
            return (
              <motion.line
                key={`tether-${pt.id}`}
                initial={false}
                animate={{
                  x1: (pt.x / 100) * W,
                  y1: (pt.y / 100) * H,
                  x2: (c.x / 100) * W,
                  y2: (c.y / 100) * H,
                }}
                transition={{ type: 'spring', stiffness: 220, damping: 24 }}
                stroke={col.fill}
                strokeWidth="1.2"
                strokeOpacity="0.32"
                strokeDasharray="4 3"
              />
            );
          })}

          {/* Data Points (Dual-coded by shape & color!) */}
          {state.points.map((pt) => {
            const cx = (pt.x / 100) * W;
            const cy = (pt.y / 100) * H;
            const col =
              pt.cluster >= 0
                ? CLUSTER_COLORS[pt.cluster % CLUSTER_COLORS.length]
                : { fill: '#475569', stroke: '#94A3B8' };

            return (
              <g key={pt.id} transform={`translate(${cx}, ${cy})`}>
                {pt.cluster === 0 ? (
                  <rect
                    x="-7"
                    y="-7"
                    width="14"
                    height="14"
                    rx="3"
                    fill={col.fill}
                    stroke={col.stroke}
                    strokeWidth="2"
                  />
                ) : pt.cluster === 2 ? (
                  <polygon
                    points="0,-9 9,0 0,9 -9,0"
                    fill={col.fill}
                    stroke={col.stroke}
                    strokeWidth="2"
                  />
                ) : (
                  <circle r="7.5" fill={col.fill} stroke={col.stroke} strokeWidth="2" />
                )}
              </g>
            );
          })}

          {/* Animated Centroids */}
          {state.centroids.map((c) => {
            const cx = (c.x / 100) * W;
            const cy = (c.y / 100) * H;
            const col = CLUSTER_COLORS[c.cluster % CLUSTER_COLORS.length];

            return (
              <motion.g
                key={c.id}
                initial={false}
                animate={{ x: cx, y: cy }}
                transition={{ type: 'spring', stiffness: 200, damping: 22 }}
              >
                <circle r="21" fill={col.fill} opacity="0.16" />
                <circle
                  r="14"
                  fill="#0F172A"
                  stroke={col.fill}
                  strokeWidth="3.5"
                />
                <text
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill={col.stroke}
                  fontSize="10"
                  fontWeight="700"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {c.label}
                </text>
              </motion.g>
            );
          })}
        </svg>
      </div>
      <div className="font-mono text-xs text-slate-400 tabular-nums">
        Iteration {state.iteration}
        <span className="mx-2 text-slate-700">·</span>
        Dual-coded clusters: Amber ■ / Sky ● / Emerald ◆
      </div>
    </div>
  );
};

// ============================================================================
// 2. GRADIENT DESCENT (LOSS PARABOLA + LIVE LINEAR REGRESSION FIT)
// ============================================================================
export const AiGradientArena: React.FC<{ state: AiGradientState }> = ({ state }) => {
  // Left chart: Loss parabola J(w) for w in [-2.2, 4.2]
  const lossAtW = (wVal: number) => {
    let sum = 0;
    for (const pt of state.dataPoints) {
      const err = wVal * pt.x + state.bias - pt.y;
      sum += err * err;
    }
    return sum / state.dataPoints.length;
  };

  const wMin = -2.2;
  const wMax = 4.2;
  const maxLoss = 16;
  const mapW = (w: number) => 36 + ((Math.max(wMin, Math.min(wMax, w)) - wMin) / (wMax - wMin)) * 270;
  const mapL = (l: number) => 210 - (Math.min(maxLoss, l) / maxLoss) * 175;

  const curvePts: string[] = [];
  for (let w = wMin; w <= wMax; w += 0.15) {
    curvePts.push(`${mapW(w).toFixed(1)},${mapL(lossAtW(w)).toFixed(1)}`);
  }

  const ballX = mapW(state.weight);
  const ballY = mapL(state.loss);

  // Right chart: Regression line y = wx + b over x in [-2, 2], y in [-3, 4.5]
  const mapX = (x: number) => 36 + ((x + 2) / 4) * 270;
  const mapY = (y: number) => 210 - ((Math.max(-3, Math.min(4.5, y)) + 3) / 7.5) * 175;

  const lineY1 = state.weight * -1.8 + state.bias;
  const lineY2 = state.weight * 1.8 + state.bias;

  return (
    <div className="grid w-full max-w-4xl grid-cols-1 gap-4 md:grid-cols-2 select-none">
      {/* Loss Landscape Parabola */}
      <div className="flex flex-col rounded-xl border border-slate-800 bg-[#0D1425] p-3.5">
        <div className="mb-1 flex items-center justify-between text-xs">
          <span className="font-semibold text-slate-200">Loss Landscape J(w)</span>
          <span className="font-mono text-amber-300 tabular-nums">
            MSE = {state.loss.toFixed(2)}
          </span>
        </div>
        <svg viewBox="0 0 330 235" className="h-auto w-full">
          {/* Axes */}
          <line x1="36" y1="210" x2="310" y2="210" stroke="#334155" strokeWidth="1.5" />
          <line x1="36" y1="28" x2="36" y2="210" stroke="#334155" strokeWidth="1.5" />
          <text x="172" y="228" textAnchor="middle" fill="#94A3B8" fontSize="10" fontFamily="JetBrains Mono, monospace">
            Weight (w)
          </text>

          {/* Parabola Curve */}
          <polyline
            fill="none"
            stroke="#38BDF8"
            strokeWidth="3"
            strokeLinecap="round"
            points={curvePts.join(' ')}
          />

          {/* Breadcrumb history */}
          {state.history.map((pt, i) => (
            <circle
              key={i}
              cx={mapW(pt.weight)}
              cy={mapL(pt.loss)}
              r="3.5"
              fill="#F59E0B"
              opacity={0.35 + (i / Math.max(1, state.history.length)) * 0.5}
            />
          ))}

          {/* Physical Rolling Weight Ball */}
          <motion.g
            initial={false}
            animate={{ x: ballX, y: ballY }}
            transition={{ type: 'spring', stiffness: 260, damping: 20 }}
          >
            <circle r="15" fill="#F59E0B" opacity="0.22" />
            <circle r="9" fill="#FBBF24" stroke="#FEF3C7" strokeWidth="2.5" />
          </motion.g>
        </svg>
      </div>

      {/* Live Linear Regression Fit */}
      <div className="flex flex-col rounded-xl border border-slate-800 bg-[#0D1425] p-3.5">
        <div className="mb-1 flex items-center justify-between text-xs">
          <span className="font-semibold text-slate-200">Fitted Model Line</span>
          <span className="font-mono text-emerald-300 tabular-nums">
            y = {state.weight.toFixed(2)}x + {state.bias.toFixed(2)}
          </span>
        </div>
        <svg viewBox="0 0 330 235" className="h-auto w-full">
          <line x1="36" y1="210" x2="310" y2="210" stroke="#334155" strokeWidth="1.5" />
          <line x1="36" y1="28" x2="36" y2="210" stroke="#334155" strokeWidth="1.5" />
          <text x="172" y="228" textAnchor="middle" fill="#94A3B8" fontSize="10" fontFamily="JetBrains Mono, monospace">
            Input Feature (x)
          </text>

          {/* Animated Regression Line */}
          <motion.line
            initial={false}
            animate={{
              x1: mapX(-1.8),
              y1: mapY(lineY1),
              x2: mapX(1.8),
              y2: mapY(lineY2),
            }}
            transition={{ type: 'spring', stiffness: 240, damping: 24 }}
            stroke="#10B981"
            strokeWidth="3.2"
            strokeLinecap="round"
          />

          {/* Training Data Points */}
          {state.dataPoints.map((pt, idx) => (
            <circle
              key={idx}
              cx={mapX(pt.x)}
              cy={mapY(pt.y)}
              r="5.5"
              fill="#8B5CF6"
              stroke="#DDD6FE"
              strokeWidth="2"
            />
          ))}
        </svg>
      </div>
    </div>
  );
};

// ============================================================================
// 3. NEURAL NETWORK FORWARD & BACKPROPAGATION ARENA
// ============================================================================
export const AiNeuralArena: React.FC<{ state: AiNeuralState }> = ({ state }) => {
  const coords: Record<string, { x: number; y: number }> = {
    x1: { x: 130, y: 105 },
    x2: { x: 130, y: 235 },
    h1: { x: 375, y: 105 },
    h2: { x: 375, y: 235 },
    y: { x: 620, y: 170 },
  };

  return (
    <div className="flex w-full max-w-3xl flex-col items-center gap-3 select-none">
      {/* Phase Strip */}
      <div className="flex items-center gap-4 text-xs font-mono tabular-nums text-slate-300">
        <span>
          Phase:{' '}
          <strong
            className={
              state.phase === 'backward'
                ? 'text-rose-400'
                : state.phase === 'update'
                  ? 'text-emerald-400'
                  : 'text-amber-300'
            }
          >
            {state.phase === 'forward'
              ? 'Forward Activation →'
              : state.phase === 'backward'
                ? '← Backprop Gradients'
                : 'Weights Updated ✓'}
          </strong>
        </span>
        <span className="text-slate-700">·</span>
        <span>
          Target <strong className="text-emerald-300">{state.target.toFixed(2)}</strong>
        </span>
        <span className="text-slate-700">·</span>
        <span>
          Pred <strong className="text-sky-300">{state.prediction.toFixed(3)}</strong>
        </span>
      </div>

      <div className="w-full rounded-xl border border-slate-800 bg-[#0D1425] p-3">
        <svg viewBox="0 0 750 320" className="h-auto max-h-[300px] w-full">
          {/* Layer Headings */}
          <text x="130" y="34" textAnchor="middle" fill="#94A3B8" fontSize="11" fontWeight="600">
            Input Layer
          </text>
          <text x="375" y="34" textAnchor="middle" fill="#94A3B8" fontSize="11" fontWeight="600">
            Hidden Layer (Sigmoid)
          </text>
          <text x="620" y="34" textAnchor="middle" fill="#94A3B8" fontSize="11" fontWeight="600">
            Output Layer
          </text>

          {/* Weighted Synaptic Connections */}
          {state.edges.map((e) => {
            const p1 = coords[e.from];
            const p2 = coords[e.to];
            if (!p1 || !p2) return null;
            const strokeColor =
              e.pulse === 'backward'
                ? '#F43F5E'
                : e.pulse === 'forward'
                  ? '#F59E0B'
                  : e.weight >= 0
                    ? '#38BDF8'
                    : '#A78BFA';
            const thickness = Math.max(1.8, Math.min(5.5, Math.abs(e.weight) * 4.2));
            const lx = p1.x * 0.62 + p2.x * 0.38;
            const ly = p1.y * 0.62 + p2.y * 0.38;

            return (
              <g key={e.id}>
                <line
                  x1={p1.x}
                  y1={p1.y}
                  x2={p2.x}
                  y2={p2.y}
                  stroke={strokeColor}
                  strokeWidth={thickness}
                  strokeOpacity={e.pulse === 'none' ? 0.55 : 0.9}
                  strokeLinecap="round"
                />

                {/* Animated Signal Pulse Dot */}
                {e.pulse && e.pulse !== 'none' && (
                  <motion.circle
                    key={`${e.id}-${e.pulse}-${state.epoch}`}
                    r="5.5"
                    fill={e.pulse === 'forward' ? '#FDE68A' : '#FDA4AF'}
                    initial={{
                      cx: e.pulse === 'forward' ? p1.x : p2.x,
                      cy: e.pulse === 'forward' ? p1.y : p2.y,
                    }}
                    animate={{
                      cx: e.pulse === 'forward' ? p2.x : p1.x,
                      cy: e.pulse === 'forward' ? p2.y : p1.y,
                    }}
                    transition={{ duration: 0.7, ease: 'easeInOut' }}
                  />
                )}

                {/* Weight Badge */}
                <g transform={`translate(${lx}, ${ly})`}>
                  <rect
                    x="-19"
                    y="-10"
                    width="38"
                    height="19"
                    rx="5"
                    fill="#0F172A"
                    stroke="#334155"
                    strokeWidth="1"
                  />
                  <text
                    textAnchor="middle"
                    dominantBaseline="central"
                    fill="#E2E8F0"
                    fontSize="10"
                    fontWeight="600"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {e.weight >= 0 ? `+${e.weight.toFixed(2)}` : e.weight.toFixed(2)}
                  </text>
                </g>
              </g>
            );
          })}

          {/* Neurons */}
          {state.nodes.map((node) => {
            const pos = coords[node.id];
            if (!pos) return null;
            const fill =
              node.status === 'forward'
                ? '#F59E0B'
                : node.status === 'backward'
                  ? '#F43F5E'
                  : node.status === 'updated'
                    ? '#059669'
                    : '#1D2B44';
            const stroke =
              node.status === 'forward'
                ? '#FEF3C7'
                : node.status === 'backward'
                  ? '#FDA4AF'
                  : node.status === 'updated'
                    ? '#6EE7B7'
                    : '#3B5580';
            const txtColor = node.status === 'forward' ? '#0F172A' : '#FFFFFF';

            return (
              <motion.g
                key={node.id}
                animate={{
                  scale: node.status === 'forward' || node.status === 'backward' ? 1.07 : 1,
                }}
                transition={{ type: 'spring', stiffness: 320, damping: 22 }}
                style={{ originX: `${pos.x}px`, originY: `${pos.y}px` }}
              >
                <circle cx={pos.x} cy={pos.y + 5} r="31" fill="#0B1120" />
                <circle
                  cx={pos.x}
                  cy={pos.y}
                  r="31"
                  fill={fill}
                  stroke={stroke}
                  strokeWidth="2.8"
                />
                <text
                  x={pos.x}
                  y={pos.y - 7}
                  textAnchor="middle"
                  fill={txtColor}
                  fontSize="11"
                  fontWeight="700"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {node.label}
                </text>
                <text
                  x={pos.x}
                  y={pos.y + 11}
                  textAnchor="middle"
                  fill={txtColor}
                  fontSize="12"
                  fontWeight="700"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {node.value}
                </text>

                {/* Error delta badge during Backprop */}
                {node.delta !== undefined && (
                  <text
                    x={pos.x}
                    y={pos.y + 49}
                    textAnchor="middle"
                    fill="#FDA4AF"
                    fontSize="11"
                    fontWeight="700"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    δ={node.delta}
                  </text>
                )}
              </motion.g>
            );
          })}
        </svg>
      </div>
    </div>
  );
};
