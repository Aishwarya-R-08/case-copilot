import React, { useState } from 'react';
import { AlertTriangle, ShieldAlert, ArrowRight, CheckCircle2, Info } from 'lucide-react';
import type { TrailEdge, TrailNode } from '../types';

interface Props {
  nodes: TrailNode[];
  edges: TrailEdge[];
}

export const FundFlowGraph: React.FC<Props> = ({ nodes, edges }) => {
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(
    nodes.find((n) => n.layer >= 1)?.id || nodes[0]?.id || null
  );

  // Group nodes by layer (0, 1, 2, 3)
  const layers = [0, 1, 2, 3];
  const nodesByLayer = layers.map((l) => nodes.filter((n) => n.layer === l));

  const width = 880;
  const height = 400;
  const layerX = [105, 335, 565, 775];

  const coords = new Map<string, { x: number; y: number }>();
  nodesByLayer.forEach((layerNodes, lIdx) => {
    const count = layerNodes.length || 1;
    const spacing = height / (count + 1);
    layerNodes.forEach((n, idx) => {
      coords.set(n.id, {
        x: layerX[lIdx] ?? 775,
        y: spacing * (idx + 1),
      });
    });
  });

  const selectedNode = nodes.find((n) => n.id === selectedNodeId) || nodes[0];

  const getNodeColors = (n: TrailNode) => {
    if (n.layer === 0) return { fill: '#EFF6FF', stroke: '#1D4ED8', badge: '#1E40AF', text: 'VICTIM SOURCE' };
    if (n.registryMatch) return { fill: '#FEF2F2', stroke: '#B91C1C', badge: '#991B1B', text: 'I4C REGISTRY MULE' };
    if (n.layer >= 3) return { fill: '#FFFBEB', stroke: '#D97706', badge: '#B45309', text: 'NEXT-HOP LEAD' };
    return { fill: '#F0FDFA', stroke: '#0F766E', badge: '#115E59', text: `LAYER-${n.layer} MULE` };
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
      <div className="xl:col-span-2 bg-white border border-slate-200 rounded-lg p-4 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div>
            <h4 className="text-sm font-semibold text-slate-900">
              Directed Fund-Flow & Layering Graph (NPCI UTR / IMPS Trail)
            </h4>
            <p className="text-xs text-slate-500">
              Click any account node to inspect velocity, fan-out, and mule scoring signals.
            </p>
          </div>
          <div className="flex items-center gap-3 text-[11px] font-medium">
            <span className="inline-flex items-center gap-1.5 text-blue-800">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-600" /> Victim
            </span>
            <span className="inline-flex items-center gap-1.5 text-red-800">
              <span className="w-2.5 h-2.5 rounded-full bg-red-600" /> I4C Registry Mule
            </span>
            <span className="inline-flex items-center gap-1.5 text-amber-800">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-600" /> Predicted Next-Hop
            </span>
          </div>
        </div>

        <div className="overflow-x-auto border border-slate-200 rounded-md bg-[#F8FAFC]">
          <svg viewBox={`0 0 ${width} ${height}`} className="w-full min-w-[680px] h-[360px]">
            <defs>
              <marker id="arrow-flow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#475569" />
              </marker>
              <marker id="arrow-hot" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#B91C1C" />
              </marker>
            </defs>

            {/* Layer Column Guides */}
            {['LAYER 0: VICTIM', 'LAYER 1: ENTRY MULES', 'LAYER 2: AGGREGATOR', 'LAYER 3: NEXT-HOP / CASH-OUT'].map(
              (lbl, idx) => (
                <g key={lbl}>
                  <line
                    x1={layerX[idx]}
                    y1={28}
                    x2={layerX[idx]}
                    y2={height - 14}
                    stroke="#E2E8F0"
                    strokeDasharray="4 4"
                  />
                  <text
                    x={layerX[idx]}
                    y={18}
                    textAnchor="middle"
                    className="fill-slate-500 text-[10px] font-semibold tracking-wider"
                  >
                    {lbl}
                  </text>
                </g>
              )
            )}

            {/* Edges */}
            {edges.map((e, idx) => {
              const p1 = coords.get(e.from);
              const p2 = coords.get(e.to);
              if (!p1 || !p2) return null;
              const startX = p1.x + 74;
              const endX = p2.x - 78;
              const curveOffset = (idx % 2 === 0 ? -1 : 1) * 14;
              const midX = (startX + endX) / 2;
              const midY = (p1.y + p2.y) / 2 + curveOffset;
              const isHighValue = e.amount >= 50000;

              return (
                <g key={e.id + idx}>
                  <path
                    d={`M ${startX} ${p1.y} Q ${midX} ${midY} ${endX} ${p2.y}`}
                    fill="none"
                    stroke={isHighValue ? '#B91C1C' : '#64748B'}
                    strokeWidth={isHighValue ? 2.2 : 1.6}
                    strokeDasharray={e.channel.includes('P2P') ? '5 3' : undefined}
                    markerEnd={isHighValue ? 'url(#arrow-hot)' : 'url(#arrow-flow)'}
                  />
                  <rect
                    x={midX - 30}
                    y={midY - 9}
                    width={60}
                    height={16}
                    rx={4}
                    fill="#FFFFFF"
                    stroke="#CBD5E1"
                    strokeWidth={0.8}
                  />
                  <text
                    x={midX}
                    y={midY + 2}
                    textAnchor="middle"
                    className="fill-slate-800 text-[9.5px] font-mono font-semibold"
                  >
                    ₹{e.amount.toLocaleString('en-IN')}
                  </text>
                </g>
              );
            })}

            {/* Nodes */}
            {nodes.map((n) => {
              const p = coords.get(n.id);
              if (!p) return null;
              const c = getNodeColors(n);
              const isSelected = selectedNode?.id === n.id;
              const shortAcc = n.label.split(' ')[0];
              const subName = n.label.includes('(') ? n.label.split('(')[1].replace(')', '') : n.bank;

              return (
                <g
                  key={n.id}
                  onClick={() => setSelectedNodeId(n.id)}
                  className="cursor-pointer"
                >
                  <rect
                    x={p.x - 74}
                    y={p.y - 34}
                    width={148}
                    height={68}
                    rx={7}
                    fill={c.fill}
                    stroke={isSelected ? '#09152B' : c.stroke}
                    strokeWidth={isSelected ? 2.6 : 1.5}
                  />
                  <rect x={p.x - 74} y={p.y - 34} width={148} height={17} rx={6} fill={c.badge} />
                  <text x={p.x} y={p.y - 22} textAnchor="middle" className="fill-white text-[8.5px] font-bold tracking-wider">
                    {c.text}
                  </text>
                  <text x={p.x} y={p.y - 4} textAnchor="middle" className="fill-slate-900 text-[10px] font-mono font-semibold">
                    {shortAcc.slice(0, 19)}
                  </text>
                  <text x={p.x} y={p.y + 10} textAnchor="middle" className="fill-slate-600 text-[9px]">
                    {subName.slice(0, 22)}
                  </text>
                  <text x={p.x} y={p.y + 25} textAnchor="middle" className="fill-slate-800 text-[9.5px] font-mono font-semibold">
                    {n.layer === 0 ? `Sent ₹${n.outflow.toLocaleString('en-IN')}` : `In ₹${n.inflow.toLocaleString('en-IN')} • Risk ${n.muleScore}%`}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      {/* Selected Node Forensic Inspector */}
      <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-xs flex flex-col justify-between">
        {selectedNode ? (
          <div>
            <div className="flex items-center justify-between border-b border-slate-100 pb-2.5 mb-3">
              <span className="text-[11px] font-mono font-semibold uppercase tracking-wider text-slate-500">
                Account Node Inspector
              </span>
              {selectedNode.registryMatch ? (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-red-100 text-red-800 text-[11px] font-semibold">
                  <ShieldAlert className="w-3 h-3" /> {selectedNode.registryMatch}
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-[11px] font-semibold">
                  Layer {selectedNode.layer}
                </span>
              )}
            </div>

            <div className="space-y-2.5">
              <div>
                <div className="text-xs text-slate-500">Account Identifier</div>
                <div className="text-sm font-mono font-semibold text-slate-900 break-all">{selectedNode.label}</div>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="bg-slate-50 p-2 rounded border border-slate-100">
                  <div className="text-slate-500">Bank / Institution</div>
                  <div className="font-semibold text-slate-900">{selectedNode.bank}</div>
                </div>
                <div className="bg-slate-50 p-2 rounded border border-slate-100">
                  <div className="text-slate-500">Mule Risk Score</div>
                  <div className={`font-mono font-bold ${selectedNode.muleScore >= 70 ? 'text-red-700' : 'text-slate-900'}`}>
                    {selectedNode.layer === 0 ? 'N/A (Victim)' : `${selectedNode.muleScore} / 100`}
                  </div>
                </div>
                <div className="bg-slate-50 p-2 rounded border border-slate-100">
                  <div className="text-slate-500">Inflow Traced</div>
                  <div className="font-mono font-semibold text-slate-900">
                    ₹{selectedNode.inflow.toLocaleString('en-IN')}
                  </div>
                </div>
                <div className="bg-slate-50 p-2 rounded border border-slate-100">
                  <div className="text-slate-500">Outflow Forwarded</div>
                  <div className="font-mono font-semibold text-slate-900">
                    ₹{selectedNode.outflow.toLocaleString('en-IN')}
                  </div>
                </div>
              </div>

              {selectedNode.upi && (
                <div className="text-xs">
                  <span className="text-slate-500">UPI VPA: </span>
                  <span className="font-mono font-medium text-slate-800">{selectedNode.upi}</span>
                </div>
              )}

              {selectedNode.reasons.length > 0 && (
                <div className="pt-1">
                  <div className="text-xs font-semibold text-slate-700 mb-1.5">Explainable Risk Signals:</div>
                  <ul className="space-y-1">
                    {selectedNode.reasons.map((r, i) => (
                      <li key={i} className="text-xs flex items-start gap-1.5 text-slate-700">
                        <ArrowRight className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                        <span>{r}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {selectedNode.layer >= 1 && (
                <div className="mt-3 p-2.5 rounded bg-emerald-50 border border-emerald-200 text-xs">
                  <div className="font-semibold text-emerald-900 flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Proportionate Lien Target
                  </div>
                  <div className="text-emerald-800 mt-0.5">
                    Hold only <span className="font-mono font-bold">₹{selectedNode.disputedLienRecommended.toLocaleString('en-IN')}</span> (disputed sum). Avoid full account freeze.
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : null}

        <div className="mt-4 pt-2.5 border-t border-slate-100 text-[11px] text-slate-500 flex items-start gap-1.5">
          <Info className="w-3.5 h-3.5 shrink-0 mt-0.5 text-slate-400" />
          <span>Next-hop and mule flags are investigative leads for IO verification, never standalone proof.</span>
        </div>
      </div>
    </div>
  );
};
