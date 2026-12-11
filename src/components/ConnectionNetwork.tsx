import { useState } from 'react';
import { motion } from 'motion/react';

export interface NetworkNode {
  id: string;
  x: number;
  y: number;
  kind: 'People' | 'Ideas' | 'Opportunities';
  label: string;
  detail: string;
  targetSection: string;
}

const NETWORK_NODES: NetworkNode[] = [
  {
    id: 'n-peers',
    x: 140,
    y: 120,
    kind: 'People',
    label: 'Connect Circles',
    detail: '10–12 curated peers trading small talk for genuine trust.',
    targetSection: 'initiatives',
  },
  {
    id: 'n-voice',
    x: 340,
    y: 78,
    kind: 'Ideas',
    label: 'Speaking Sanctuaries',
    detail: 'Weekly live speaking floors & debates to dismantle stage fear.',
    targetSection: 'initiatives',
  },
  {
    id: 'n-stratx',
    x: 560,
    y: 140,
    kind: 'Opportunities',
    label: 'STRAT-X Sprints',
    detail: 'Pan-India strategy case competitions & live pitch finales.',
    targetSection: 'events',
  },
  {
    id: 'n-campus',
    x: 245,
    y: 255,
    kind: 'People',
    label: 'Campus Catalysts',
    detail: 'Student hosts anchoring InteractUp rooms across universities.',
    targetSection: 'opportunities',
  },
  {
    id: 'n-story',
    x: 470,
    y: 270,
    kind: 'Ideas',
    label: 'Portfolio Studio',
    detail: 'Turning speaking & sprint breakthroughs into sharp LinkedIn stories.',
    targetSection: 'portfolio-builder',
  },
  {
    id: 'n-circle-match',
    x: 685,
    y: 235,
    kind: 'Opportunities',
    label: 'Circle Matcher',
    detail: 'Three-question interactive blueprint into your ideal room.',
    targetSection: 'find-your-circle',
  },
];

const NETWORK_EDGES: Array<[number, number]> = [
  [0, 1],
  [1, 2],
  [0, 3],
  [1, 3],
  [1, 4],
  [2, 4],
  [2, 5],
  [3, 4],
  [4, 5],
];

const KIND_COLOR: Record<NetworkNode['kind'], string> = {
  People: '#C7F36B',
  Ideas: '#375CFF',
  Opportunities: '#FF8066',
};

interface ConnectionNetworkProps {
  onJumpSection?: (sectionId: string) => void;
  compact?: boolean;
}

export function ConnectionNetwork({ onJumpSection, compact = false }: ConnectionNetworkProps) {
  const [activeId, setActiveId] = useState<string>(NETWORK_NODES[0].id);

  const activeNode = NETWORK_NODES.find((n) => n.id === activeId) ?? NETWORK_NODES[0];

  return (
    <div className="relative w-full">
      {/* Legend & Active Node Readout */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-4 border-b border-[#F6F4EF]/14 pb-3 text-xs">
        <div className="flex flex-wrap items-center gap-4 text-[#F6F4EF]/75">
          <span className="font-mono-tabular text-[11px] text-[#C7F36B]">PEOPLE</span>
          <span aria-hidden="true" className="text-[#F6F4EF]/30">/</span>
          <span className="font-mono-tabular text-[11px] text-[#8AA2FF]">IDEAS</span>
          <span aria-hidden="true" className="text-[#F6F4EF]/30">/</span>
          <span className="font-mono-tabular text-[11px] text-[#FF8066]">OPPORTUNITIES</span>
        </div>
        <span className="font-mono-tabular text-[11px] text-[#F6F4EF]/55">
          SELECT A NODE TO TRACE A PATHWAY
        </span>
      </div>

      {/* Interactive SVG Constellation */}
      <div className="relative overflow-hidden border border-[#F6F4EF]/15 bg-[#0B1220]/75">
        <svg
          viewBox="0 0 800 340"
          className={`w-full ${compact ? 'h-56 sm:h-64' : 'h-64 sm:h-80'}`}
          role="img"
          aria-label="Interactive network connecting people, ideas, and opportunities across InteractUp"
        >
          {/* Subtle architectural coordinate hairlines */}
          <line x1="0" y1="170" x2="800" y2="170" stroke="rgba(246,244,239,0.06)" strokeWidth="1" />
          <line x1="400" y1="0" x2="400" y2="340" stroke="rgba(246,244,239,0.06)" strokeWidth="1" />

          {/* Animated Bézier connection lines */}
          {NETWORK_EDGES.map(([fromIdx, toIdx], edgeIdx) => {
            const a = NETWORK_NODES[fromIdx];
            const b = NETWORK_NODES[toIdx];
            const isConnected = a.id === activeId || b.id === activeId;
            const midX = (a.x + b.x) / 2;
            const midY = (a.y + b.y) / 2 + (edgeIdx % 2 === 0 ? -24 : 24);
            const pathD = `M ${a.x} ${a.y} Q ${midX} ${midY} ${b.x} ${b.y}`;
            return (
              <g key={`${a.id}-${b.id}`}>
                <path
                  d={pathD}
                  fill="none"
                  stroke={isConnected ? 'rgba(199, 243, 107, 0.55)' : 'rgba(246, 244, 239, 0.14)'}
                  strokeWidth={isConnected ? 2 : 1}
                  className="transition-colors duration-200"
                />
                {isConnected && (
                  <motion.path
                    d={pathD}
                    fill="none"
                    stroke={KIND_COLOR[activeNode.kind]}
                    strokeWidth="2.2"
                    initial={{ pathLength: 0, opacity: 0.4 }}
                    animate={{ pathLength: 1, opacity: 1 }}
                    transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
                  />
                )}
              </g>
            );
          })}

          {/* Interactive Nodes */}
          {NETWORK_NODES.map((node) => {
            const isActive = node.id === activeId;
            const color = KIND_COLOR[node.kind];
            return (
              <g
                key={node.id}
                onMouseEnter={() => setActiveId(node.id)}
                onClick={() => setActiveId(node.id)}
                className="cursor-pointer"
              >
                {/* Halo ring for active node */}
                {isActive && (
                  <motion.circle
                    cx={node.x}
                    cy={node.y}
                    r="24"
                    fill="none"
                    stroke={color}
                    strokeWidth="1.2"
                    strokeDasharray="3 4"
                    initial={{ scale: 0.7, opacity: 0 }}
                    animate={{ scale: 1, opacity: 0.9 }}
                    transition={{ duration: 0.25 }}
                  />
                )}
                <circle
                  cx={node.x}
                  cy={node.y}
                  r={isActive ? 11 : 7}
                  fill={isActive ? color : '#141D30'}
                  stroke={color}
                  strokeWidth="2"
                  className="transition-all duration-150"
                />
                <text
                  x={node.x}
                  y={node.y + (node.y < 140 ? -18 : 26)}
                  textAnchor="middle"
                  fill={isActive ? '#F6F4EF' : 'rgba(246, 244, 239, 0.68)'}
                  fontSize="11"
                  fontWeight={isActive ? '700' : '500'}
                  fontFamily="Plus Jakarta Sans, sans-serif"
                >
                  {node.label}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Bottom Interactive Inspector Strip */}
        <div className="flex flex-col justify-between gap-3 border-t border-[#F6F4EF]/14 bg-[#141D30]/90 px-5 py-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2 text-[11px] font-mono-tabular">
              <span style={{ color: KIND_COLOR[activeNode.kind] }}>
                {activeNode.kind.toUpperCase()}
              </span>
              <span className="text-[#F6F4EF]/35">/</span>
              <span className="font-semibold text-[#F6F4EF]">{activeNode.label}</span>
            </div>
            <p className="mt-1 text-xs text-[#F6F4EF]/75">{activeNode.detail}</p>
          </div>

          {onJumpSection && (
            <button
              type="button"
              onClick={() => onJumpSection(activeNode.targetSection)}
              className="shrink-0 whitespace-nowrap border border-[#C7F36B]/55 px-4 py-2 text-xs font-semibold text-[#C7F36B] transition-colors hover:bg-[#C7F36B] hover:text-[#0B1220] cursor-pointer"
            >
              Jump to {activeNode.label}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
