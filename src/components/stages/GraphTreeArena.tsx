import React from 'react';
import { motion } from 'motion/react';
import { Lock, Scissors } from 'lucide-react';
import { GraphTreeState, NodeStatus } from '../../types/dsa';

interface GraphTreeArenaProps {
  graphState: GraphTreeState;
}

const NODE_COLORS: Record<
  NodeStatus,
  { fill: string; stroke: string; shadow: string; text: string }
> = {
  default: {
    fill: '#1D2B44',
    stroke: '#3B5580',
    shadow: '#0F172A',
    text: '#F1F5F9',
  },
  active: {
    fill: '#F59E0B',
    stroke: '#FDE68A',
    shadow: '#B45309',
    text: '#0F172A',
  },
  frontier: {
    fill: '#7C3AED',
    stroke: '#C4B5FD',
    shadow: '#4C1D95',
    text: '#FFFFFF',
  },
  visited: {
    fill: '#059669',
    stroke: '#6EE7B7',
    shadow: '#065F46',
    text: '#FFFFFF',
  },
  path: {
    fill: '#10B981',
    stroke: '#A7F3D0',
    shadow: '#065F46',
    text: '#FFFFFF',
  },
  highlight: {
    fill: '#F43F5E',
    stroke: '#FDA4AF',
    shadow: '#9F1239',
    text: '#FFFFFF',
  },
  pruned: {
    fill: '#1E293B',
    stroke: '#FB7185',
    shadow: '#0F172A',
    text: '#94A3B8',
  },
};

export const GraphTreeArena: React.FC<GraphTreeArenaProps> = ({ graphState }) => {
  const { nodes, edges, auxLabel, auxItems, linkedArray } = graphState;
  const nodeMap = new Map(nodes.map((n) => [n.id, n]));

  const W = 800;
  const H = 370;
  const radius = nodes.length > 10 ? 21 : 26;

  return (
    <div className="flex w-full max-w-4xl flex-col items-center gap-4 select-none">
      {/* Animated SVG Graph / Tree Canvas */}
      <div className="relative w-full">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="h-auto max-h-[340px] w-full overflow-visible"
          role="img"
          aria-label="Graph and Tree Algorithm Visualization"
        >
          {/* Edges */}
          {edges.map((edge) => {
            const u = nodeMap.get(edge.from);
            const v = nodeMap.get(edge.to);
            if (!u || !v) return null;

            const x1 = (u.x / 100) * W;
            const y1 = (u.y / 100) * H;
            const x2 = (v.x / 100) * W;
            const y2 = (v.y / 100) * H;
            const mx = (x1 + x2) / 2;
            const my = (y1 + y2) / 2;

            const strokeColor =
              edge.status === 'accepted'
                ? '#10B981'
                : edge.status === 'active'
                  ? '#F59E0B'
                  : edge.status === 'rejected' || edge.status === 'pruned'
                    ? '#F43F5E'
                    : '#334155';

            const strokeWidth =
              edge.status === 'accepted' || edge.status === 'active' ? 4 : 2.2;

            const dashArray =
              edge.status === 'pruned' || edge.status === 'rejected' ? '6 5' : undefined;

            return (
              <g key={edge.id}>
                <motion.line
                  initial={false}
                  animate={{
                    x1,
                    y1,
                    x2,
                    y2,
                    stroke: strokeColor,
                    strokeWidth,
                    opacity: edge.status === 'pruned' ? 0.5 : 1,
                  }}
                  transition={{ type: 'spring', stiffness: 260, damping: 28 }}
                  strokeDasharray={dashArray}
                  strokeLinecap="round"
                />

                {edge.weight !== undefined && (
                  <g transform={`translate(${mx}, ${my})`}>
                    <rect
                      x="-13"
                      y="-11"
                      width="26"
                      height="22"
                      rx="6"
                      fill="#0F172A"
                      stroke={strokeColor}
                      strokeWidth="1.5"
                    />
                    <text
                      textAnchor="middle"
                      dominantBaseline="central"
                      fill={edge.status === 'active' ? '#FDE68A' : '#E2E8F0'}
                      fontSize="12"
                      fontWeight="700"
                      fontFamily="JetBrains Mono, monospace"
                    >
                      {edge.weight}
                    </text>
                  </g>
                )}
              </g>
            );
          })}

          {/* Physical 3D Cartoon Nodes */}
          {nodes.map((node) => {
            const cx = (node.x / 100) * W;
            const cy = (node.y / 100) * H;
            const colors = NODE_COLORS[node.status];
            const isLifted =
              node.status === 'active' || node.status === 'highlight';

            return (
              <motion.g
                key={node.id}
                initial={false}
                animate={{
                  x: cx,
                  y: isLifted ? cy - 5 : cy,
                  scale: isLifted ? 1.08 : 1,
                  opacity: node.status === 'pruned' ? 0.55 : 1,
                }}
                transition={{ type: 'spring', stiffness: 280, damping: 24 }}
              >
                {/* Floating Badge above Node */}
                {node.badge && (
                  <g transform={`translate(0, ${-radius - 16})`}>
                    <rect
                      x="-32"
                      y="-10"
                      width="64"
                      height="17"
                      rx="5"
                      fill={
                        node.badge === 'PRUNED' || node.badge === 'IMBALANCED'
                          ? '#E11D48'
                          : node.badge === 'GOAL' || node.badge === 'BALANCED'
                            ? '#059669'
                            : '#7C3AED'
                      }
                    />
                    <text
                      textAnchor="middle"
                      dominantBaseline="central"
                      fill="#FFFFFF"
                      fontSize="9"
                      fontWeight="700"
                      fontFamily="JetBrains Mono, monospace"
                    >
                      {node.badge}
                    </text>
                  </g>
                )}

                {/* 3D Extruded Bottom Rim */}
                <circle cx="0" cy="5" r={radius} fill={colors.shadow} />

                {/* Main Node Disc */}
                <circle
                  cx="0"
                  cy="0"
                  r={radius}
                  fill={colors.fill}
                  stroke={colors.stroke}
                  strokeWidth="2.5"
                />

                {/* Top Specular Shine */}
                <path
                  d={`M ${-radius * 0.48} ${-radius * 0.56} Q 0 ${-radius * 0.78} ${radius * 0.48} ${-radius * 0.56}`}
                  stroke="rgba(255,255,255,0.28)"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  fill="none"
                />

                {/* Primary Value Label */}
                <text
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill={colors.text}
                  fontSize={radius > 22 ? '15' : '13'}
                  fontWeight="700"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {node.label}
                </text>

                {/* Sublabel underneath node (distance, balance factor, role) */}
                {node.sublabel && (
                  <text
                    y={radius + 16}
                    textAnchor="middle"
                    fill="#94A3B8"
                    fontSize="11"
                    fontWeight="600"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {node.sublabel}
                  </text>
                )}

                {/* Dual-coded corner icon for Pruned / Settled */}
                {node.status === 'pruned' && (
                  <g transform={`translate(${radius - 6}, ${-radius + 6})`}>
                    <circle r="8" fill="#881337" />
                    <Scissors x="-5" y="-5" width="10" height="10" color="#FDA4AF" />
                  </g>
                )}
                {(node.status === 'visited' || node.status === 'path') && (
                  <g transform={`translate(${radius - 5}, ${-radius + 5})`}>
                    <circle r="7.5" fill="#064E3B" />
                    <Lock x="-4.5" y="-4.5" width="9" height="9" color="#A7F3D0" />
                  </g>
                )}
              </motion.g>
            );
          })}
        </svg>
      </div>

      {/* Synchronized Heap Array Bar (for Max-Heap Dual View) */}
      {linkedArray && linkedArray.length > 0 && (
        <div className="flex flex-col items-center gap-1.5 border-t border-slate-800/70 pt-3 w-full">
          <span className="text-[11px] font-medium text-slate-400">
            Underlying Array Representation (parent = ⌊(i−1)/2⌋)
          </span>
          <div className="flex flex-wrap items-center justify-center gap-2">
            {linkedArray.map((item, idx) => {
              const tone =
                item.status === 'sorted'
                  ? 'border-emerald-400 bg-emerald-600/90 text-white'
                  : item.status === 'swapping'
                    ? 'border-rose-300 bg-rose-500 text-white'
                    : item.status === 'comparing'
                      ? 'border-amber-200 bg-amber-400 text-slate-950'
                      : item.status === 'pivot'
                        ? 'border-violet-400 bg-violet-600 text-white'
                        : 'border-slate-700 bg-[#162033] text-slate-200';
              return (
                <div key={item.id} className="flex flex-col items-center gap-0.5">
                  <div
                    className={`flex h-9 w-11 items-center justify-center rounded-lg border font-mono text-xs font-bold tabular-nums transition-colors ${tone}`}
                  >
                    {item.value}
                  </div>
                  <span className="font-mono text-[10px] text-slate-500">[{idx}]</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Auxiliary Queue / Bounds / Sequence Strip (Unboxed Tabular Typography) */}
      {auxItems && auxItems.length > 0 && (
        <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 border-t border-slate-800/70 pt-3 text-xs w-full">
          {auxLabel && <span className="font-medium text-slate-400">{auxLabel}:</span>}
          {auxItems.map((item, idx) => {
            const color =
              item.tone === 'emerald'
                ? 'text-emerald-300'
                : item.tone === 'amber'
                  ? 'text-amber-300'
                  : item.tone === 'violet'
                    ? 'text-violet-300'
                    : item.tone === 'rose'
                      ? 'text-rose-300'
                      : 'text-sky-300';
            return (
              <React.Fragment key={`${item.label}-${idx}`}>
                {idx > 0 && (
                  <span className="text-slate-700" aria-hidden="true">
                    ·
                  </span>
                )}
                <span className="font-mono tabular-nums text-slate-300">
                  {item.label}{' '}
                  <strong className={`font-semibold ${color}`}>{item.value}</strong>
                </span>
              </React.Fragment>
            );
          })}
        </div>
      )}
    </div>
  );
};
