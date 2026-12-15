import React from 'react';
import { Network } from 'lucide-react';
import type { AgentPipelineResult, CaseDetail } from '../types';

interface Props {
  caseData: CaseDetail;
  linking: AgentPipelineResult['linking'];
  onSelectCase: (caseId: string) => void;
}

export const SyndicateGraph: React.FC<Props> = ({ caseData, linking, onSelectCase }) => {
  const width = 760;
  const height = 310;
  const centerX = width / 2;
  const centerY = height / 2;

  const satellites = linking.linkedCases.slice(0, 6);
  const radius = 115;

  return (
    <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <Network className="w-4 h-4 text-[#0B1B36]" />
          <h4 className="text-sm font-semibold text-slate-900">
            Cross-District Gang Network — {linking.syndicateLabel}
          </h4>
        </div>
        <span className="text-xs font-mono font-semibold bg-red-50 text-red-800 border border-red-200 px-2.5 py-0.5 rounded">
          Combined Exposure: ₹{linking.totalSyndicateExposure.toLocaleString('en-IN')} across {linking.sharedDistricts.length} District(s)
        </span>
      </div>

      <div className="border border-slate-200 rounded-md bg-[#F8FAFC] overflow-x-auto">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full min-w-[600px] h-[290px]">
          {satellites.map((lc, idx) => {
            const angle = (idx / Math.max(satellites.length, 1)) * Math.PI * 2 - Math.PI / 2;
            const sx = centerX + Math.cos(angle) * (radius + 95);
            const sy = centerY + Math.sin(angle) * radius;
            const reasonShort = lc.reasons[0]?.split(':')[0] || 'Shared IOC';

            return (
              <g key={lc.caseId}>
                <line
                  x1={centerX}
                  y1={centerY}
                  x2={sx}
                  y2={sy}
                  stroke="#B91C1C"
                  strokeWidth={1.8}
                  strokeDasharray="4 3"
                />
                <rect
                  x={(centerX + sx) / 2 - 42}
                  y={(centerY + sy) / 2 - 9}
                  width={84}
                  height={16}
                  rx={4}
                  fill="#FFF"
                  stroke="#FCA5A5"
                />
                <text
                  x={(centerX + sx) / 2}
                  y={(centerY + sy) / 2 + 2}
                  textAnchor="middle"
                  className="fill-red-800 text-[8.5px] font-semibold"
                >
                  {reasonShort}
                </text>

                <g onClick={() => onSelectCase(lc.caseId)} className="cursor-pointer">
                  <rect
                    x={sx - 78}
                    y={sy - 26}
                    width={156}
                    height={52}
                    rx={6}
                    fill="#FFFFFF"
                    stroke="#1E3A8A"
                    strokeWidth={1.6}
                  />
                  <text x={sx} y={sy - 7} textAnchor="middle" className="fill-slate-900 text-[10px] font-mono font-bold">
                    {lc.firNumber}
                  </text>
                  <text x={sx} y={sy + 7} textAnchor="middle" className="fill-blue-800 text-[9.5px] font-semibold">
                    {lc.district} CCPS
                  </text>
                  <text x={sx} y={sy + 19} textAnchor="middle" className="fill-slate-600 text-[9px] font-mono">
                    ₹{lc.disputedAmount.toLocaleString('en-IN')}
                  </text>
                </g>
              </g>
            );
          })}

          {/* Central Active Case Node */}
          <g>
            <circle cx={centerX} cy={centerY} r={52} fill="#0B1B36" stroke="#C69214" strokeWidth={3} />
            <text x={centerX} y={centerY - 11} textAnchor="middle" className="fill-[#FCD34D] text-[8.5px] font-bold tracking-wider">
              ACTIVE CASE
            </text>
            <text x={centerX} y={centerY + 3} textAnchor="middle" className="fill-white text-[10px] font-mono font-bold">
              {caseData.id}
            </text>
            <text x={centerX} y={centerY + 17} textAnchor="middle" className="fill-slate-300 text-[9px]">
              {caseData.district} CCPS
            </text>
          </g>
        </svg>
      </div>
    </div>
  );
};
