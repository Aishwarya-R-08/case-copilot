import React, { useState } from 'react';
import {
  Search,
  ShieldCheck,
  ShieldAlert,
  Database,
  Bug,
  PlusCircle,
  RefreshCw,
  AlertOctagon,
  Filter,
} from 'lucide-react';
import type { AuditEntry, AuditVerification, CaseSummary, HoneypotEntry, RegistryEntry } from '../types';

export const CaseQueueView: React.FC<{
  cases: CaseSummary[];
  districtCounts: Record<string, number>;
  activeCaseId: string;
  onSelectCase: (id: string) => void;
}> = ({ cases, districtCounts, activeCaseId, onSelectCase }) => {
  const [search, setSearch] = useState('');
  const [districtFilter, setDistrictFilter] = useState('ALL');
  const [syndicateOnly, setSyndicateOnly] = useState(false);

  const filtered = cases.filter((c) => {
    if (districtFilter !== 'ALL' && c.district !== districtFilter) return false;
    if (syndicateOnly && !c.syndicateId) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        c.firNumber.toLowerCase().includes(q) ||
        c.victimName.toLowerCase().includes(q) ||
        c.crimeType.toLowerCase().includes(q) ||
        c.district.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="space-y-4">
      <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              TN-S4C Case Command Queue ({cases.length} Synthetic Cases)
            </h2>
            <p className="text-xs text-slate-500">
              Includes 2 planted cross-district fraud rings (Cauvery KYC Ring & Kongu Job-Task Ring). Click any row to open the 7-Agent Workbench.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search FIR, victim, crime..."
                className="pl-8 pr-3 py-1.5 text-xs border border-slate-300 rounded bg-slate-50 focus:bg-white"
              />
            </div>
            <div className="flex items-center gap-1.5 text-xs">
              <Filter className="w-3.5 h-3.5 text-slate-500" />
              <select
                value={districtFilter}
                onChange={(e) => setDistrictFilter(e.target.value)}
                className="border border-slate-300 rounded px-2.5 py-1.5 bg-white text-xs"
              >
                <option value="ALL">All Districts ({cases.length})</option>
                {Object.entries(districtCounts).map(([d, count]) => (
                  <option key={d} value={d}>
                    {d} ({count})
                  </option>
                ))}
              </select>
            </div>
            <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 bg-amber-50 border border-amber-200 px-2.5 py-1.5 rounded cursor-pointer">
              <input
                type="checkbox"
                checked={syndicateOnly}
                onChange={(e) => setSyndicateOnly(e.target.checked)}
                className="accent-[#0B1B36]"
              />
              Syndicate Rings Only
            </label>
          </div>
        </div>

        <div className="overflow-x-auto max-h-[540px] overflow-y-auto border border-slate-200 rounded">
          <table className="w-full text-left border-collapse text-xs">
            <thead className="sticky top-0 bg-[#0B1B36] text-white uppercase text-[10px] tracking-wider">
              <tr>
                <th className="p-2.5">FIR / Ref</th>
                <th className="p-2.5">District / Station</th>
                <th className="p-2.5">Victim</th>
                <th className="p-2.5">Crime Type</th>
                <th className="p-2.5">Disputed ₹</th>
                <th className="p-2.5">Syndicate Link</th>
                <th className="p-2.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white">
              {filtered.map((c) => (
                <tr
                  key={c.id}
                  onClick={() => onSelectCase(c.id)}
                  className={`cursor-pointer transition ${
                    c.id === activeCaseId ? 'bg-blue-50/90' : 'hover:bg-slate-50'
                  }`}
                >
                  <td className="p-2.5 font-mono font-semibold text-[#0B1B36]">
                    {c.firNumber}
                    {c.isFeaturedDemo && (
                      <span className="ml-1.5 bg-[#C69214] text-white text-[9px] px-1.5 py-0.2 rounded font-sans">
                        DEMO
                      </span>
                    )}
                  </td>
                  <td className="p-2.5 text-slate-700">{c.station}</td>
                  <td className="p-2.5 font-medium text-slate-900">{c.victimName}</td>
                  <td className="p-2.5 text-slate-700">{c.crimeType}</td>
                  <td className="p-2.5 font-mono font-bold text-slate-900">
                    ₹{c.disputedAmount.toLocaleString('en-IN')}
                  </td>
                  <td className="p-2.5">
                    {c.syndicateName ? (
                      <span className="bg-red-50 text-red-800 border border-red-200 px-2 py-0.5 rounded text-[11px] font-semibold">
                        {c.syndicateName}
                      </span>
                    ) : (
                      <span className="text-slate-400">—</span>
                    )}
                  </td>
                  <td className="p-2.5">
                    <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-800 text-[11px] font-medium">
                      {c.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export const RegistryAndHoneypotView: React.FC<{
  registry: RegistryEntry[];
  honeypot: HoneypotEntry[];
}> = ({ registry, honeypot }) => {
  return (
    <div className="space-y-4">
      <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-xs">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Database className="w-4 h-4 text-[#0B1B36]" />
              Simulated I4C Suspect Registry & MuleHunter.AI Intelligence
            </h2>
            <p className="text-xs text-slate-500">
              Synthetic mirror of central suspect identifiers, Layer-1 mule accounts, and Chakshu caller intelligence.
            </p>
          </div>
          <span className="text-[11px] font-mono bg-blue-50 text-blue-900 border border-blue-200 px-2.5 py-1 rounded">
            SYNTHETIC REGISTRY ({registry.length} RECORDS)
          </span>
        </div>

        <div className="overflow-x-auto border border-slate-200 rounded">
          <table className="w-full text-left border-collapse text-xs">
            <thead className="bg-[#0B1B36] text-white uppercase text-[10px] tracking-wider">
              <tr>
                <th className="p-2.5">Registry ID</th>
                <th className="p-2.5">Type</th>
                <th className="p-2.5">Identifier</th>
                <th className="p-2.5">Institution / UPI</th>
                <th className="p-2.5">Risk Tier</th>
                <th className="p-2.5">Source</th>
                <th className="p-2.5">Districts</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white">
              {registry.map((r) => (
                <tr key={r.id} className="hover:bg-slate-50">
                  <td className="p-2.5 font-mono font-bold text-[#0B1B36]">{r.id}</td>
                  <td className="p-2.5 text-slate-600">{r.identifierType}</td>
                  <td className="p-2.5 font-mono font-semibold text-red-800">{r.identifier}</td>
                  <td className="p-2.5 text-slate-700">
                    <div>{r.bankName}</div>
                    {r.upiId !== '—' && <div className="font-mono text-[11px] text-slate-500">{r.upiId}</div>}
                  </td>
                  <td className="p-2.5">
                    <span className="bg-red-50 text-red-800 border border-red-200 px-2 py-0.5 rounded font-semibold text-[11px]">
                      {r.riskTier}
                    </span>
                  </td>
                  <td className="p-2.5 text-slate-600">{r.flaggedBy}</td>
                  <td className="p-2.5 text-slate-700">{r.linkedDistricts.join(', ')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div>
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Bug className="w-4 h-4 text-purple-700" />
              Honeypot Intelligence Feed (Future Module — Synthetic Isolated Sandbox)
            </h2>
            <p className="text-xs text-slate-500">
              Decoy scammer interactions run strictly in isolated authorized police sandboxes; zero live external interaction in this prototype.
            </p>
          </div>
          <span className="text-[11px] font-semibold bg-purple-50 text-purple-900 border border-purple-200 px-2.5 py-1 rounded">
            Authorized Police Decoy Logs Only
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {honeypot.map((h) => (
            <div key={h.id} className="p-3.5 rounded-lg border border-purple-200 bg-purple-50/40 text-xs space-y-2">
              <div className="flex items-center justify-between font-mono font-bold text-purple-950">
                <span>{h.id}</span>
                <span className="text-[10px] bg-purple-200/70 px-1.5 py-0.5 rounded">{h.scamChannel}</span>
              </div>
              <div className="text-slate-700 italic bg-white p-2 rounded border border-purple-100">
                {h.scriptSnippet}
              </div>
              <div className="font-mono text-[11px] space-y-0.5 text-slate-700">
                <div>Phone: {h.capturedPhone}</div>
                <div>UPI: {h.capturedUpi}</div>
                <div>URL: {h.capturedUrl}</div>
              </div>
              <div className="text-[11px] font-semibold text-purple-900 pt-1 border-t border-purple-200/70">
                Cluster: {h.matchedSyndicate}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export const AuditLedgerView: React.FC<{
  entries: AuditEntry[];
  anchoredRootHash: string;
  verification: AuditVerification;
  onSimulateTamper: (reset: boolean) => Promise<void>;
  busy: boolean;
}> = ({ entries, anchoredRootHash, verification, onSimulateTamper, busy }) => {
  return (
    <div className="space-y-4">
      <div
        className={`rounded-lg border-2 p-4 shadow-xs flex flex-wrap items-center justify-between gap-4 ${
          verification.valid ? 'bg-emerald-50 border-emerald-400' : 'bg-red-50 border-red-500'
        }`}
      >
        <div className="space-y-1">
          <div className="flex items-center gap-2 font-bold text-sm">
            {verification.valid ? (
              <>
                <ShieldCheck className="w-5 h-5 text-emerald-700" />
                <span className="text-emerald-950">
                  HASH-CHAINED AUDIT LEDGER VERIFIED ({verification.checkedCount} BLOCKS INTACT)
                </span>
              </>
            ) : (
              <>
                <ShieldAlert className="w-5 h-5 text-red-700" />
                <span className="text-red-950">
                  TAMPER ALERT: AUDIT INTEGRITY BREACH DETECTED AT ENTRY #{(verification.brokenAt ?? 0) + 1}
                </span>
              </>
            )}
          </div>
          <p className={`text-xs ${verification.valid ? 'text-emerald-800' : 'text-red-800 font-semibold'}`}>
            {verification.reason}
          </p>
          <div className="font-mono text-[11px] text-slate-700 break-all">
            Anchored Permissioned Ledger Root: <span className="font-bold">{anchoredRootHash}</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {verification.valid ? (
            <button
              disabled={busy}
              onClick={() => onSimulateTamper(false)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded text-xs font-bold bg-red-700 hover:bg-red-800 text-white cursor-pointer"
            >
              <AlertOctagon className="w-3.5 h-3.5" /> Simulate Silent Tamper Attack
            </button>
          ) : (
            <button
              disabled={busy}
              onClick={() => onSimulateTamper(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded text-xs font-bold bg-[#0B1B36] hover:bg-[#142D57] text-white cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Restore Verified Ledger
            </button>
          )}
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-xs">
        <h3 className="text-sm font-bold text-slate-900 mb-3">
          Immutable Agent & Officer Action Chain (SHA-256 Linked)
        </h3>
        <div className="overflow-x-auto border border-slate-200 rounded">
          <table className="w-full text-left border-collapse text-xs">
            <thead className="bg-[#0B1B36] text-white uppercase text-[10px] tracking-wider">
              <tr>
                <th className="p-2.5">#</th>
                <th className="p-2.5">Timestamp</th>
                <th className="p-2.5">Actor / Agent</th>
                <th className="p-2.5">Action</th>
                <th className="p-2.5">Details</th>
                <th className="p-2.5">Prev Hash → Entry Hash</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {entries.map((e, idx) => {
                const isBroken = !verification.valid && verification.brokenAt === idx;
                return (
                  <tr key={e.index} className={isBroken ? 'bg-red-100' : 'hover:bg-slate-50'}>
                    <td className="p-2.5 font-mono font-bold">{e.index}</td>
                    <td className="p-2.5 font-mono text-[11px] text-slate-600">
                      {e.timestamp.replace('T', ' ').slice(0, 19)}
                    </td>
                    <td className="p-2.5">
                      <div className="font-semibold text-slate-900">{e.actor}</div>
                      <div className="text-[10px] text-slate-500">{e.agent}</div>
                    </td>
                    <td className="p-2.5 font-mono font-semibold text-[#0B1B36]">{e.action}</td>
                    <td className="p-2.5 text-slate-700 max-w-md">{e.details}</td>
                    <td className="p-2.5 font-mono text-[10px] text-slate-500">
                      <div>prev: {e.prevHash.slice(0, 12)}...</div>
                      <div className="text-slate-900 font-semibold">curr: {e.entryHash.slice(0, 12)}...</div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export const NewIntakeView: React.FC<{
  onCreateCase: (payload: {
    victimName: string;
    district: string;
    disputedAmount: number;
    rawComplaint: string;
    csvTransactions: string;
  }) => Promise<void>;
  busy: boolean;
}> = ({ onCreateCase, busy }) => {
  const [victimName, setVictimName] = useState('Selvakumar M.');
  const [district, setDistrict] = useState('Salem');
  const [disputedAmount, setDisputedAmount] = useState(115000);
  const [rawComplaint, setRawComplaint] = useState(
    'சார் நான் சேலம் அஸ்தம்பட்டி பகுதியில் இருந்து பேசுகிறேன். Unknown caller +91 98401 22719 called and said SBI KYC update pannala na account block aagum. Phishing link sbi-kyc-verify.in la OTP enter panna udane ₹1,15,000 pochu. Money sent to raju.enterprises99@okaxis (AXIS-91802004821). பணத்தை மீட்டு தாருங்கள்.'
  );
  const [csvTransactions, setCsvTransactions] = useState(
    'txId,timestamp,fromAccount,toAccount,toBank,toUpi,amount,channel,layer,velocityMins,accountAgeDays,fanOutCount\nUTR-9910021,2026-12-14T11:05:00+05:30,SBI-4001229910 (Victim),AXIS-91802004821 (Raju Enterprises),Axis Bank,raju.enterprises99@okaxis,115000,UPI,1,4,19,4\nIMPS-9910044,2026-12-14T11:11:00+05:30,AXIS-91802004821,HDFC-5020007749921 (Velmurugan Traders),HDFC Bank,velmurugan.traders@okhdfcbank,110000,IMPS,2,6,27,5'
  );

  return (
    <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-xs max-w-4xl">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3 mb-4">
        <div>
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <PlusCircle className="w-4 h-4 text-[#0B1B36]" />
            Open New Case from e-Zero FIR / NCRP / Tamil-Tanglish Complaint
          </h2>
          <p className="text-xs text-slate-500">
            Intake Agent automatically parses Tamil script, Tanglish, and English; seals the statement with SHA-256; and runs all 7 agents.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => {
              setVictimName('Anandhi K.');
              setDistrict('Coimbatore');
              setDisputedAmount(180000);
              setRawComplaint(
                'Sir naan Coimbatore RS Puram la irundhu pesuren. Telegram part-time job task nu solli +91 97890 55412 la irundhu message pannanga. Prepaid task ku kongu.hr.desk@ybl (ICICI-004105008812) ku ₹1,80,000 transfer panniten sir. Please help.'
              );
              setCsvTransactions('');
            }}
            className="text-[11px] font-semibold bg-slate-100 hover:bg-slate-200 text-slate-800 px-2.5 py-1 rounded cursor-pointer"
          >
            Preset: Kongu Job Scam (Tanglish)
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-3">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Victim Name</label>
          <input
            value={victimName}
            onChange={(e) => setVictimName(e.target.value)}
            className="w-full text-xs border border-slate-300 rounded px-3 py-2"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Jurisdiction District</label>
          <select
            value={district}
            onChange={(e) => setDistrict(e.target.value)}
            className="w-full text-xs border border-slate-300 rounded px-3 py-2 bg-white"
          >
            {['Tiruchy', 'Salem', 'Chennai', 'Coimbatore', 'Madurai', 'Tirunelveli', 'Vellore', 'Chengalpattu'].map((d) => (
              <option key={d} value={d}>
                {d} CCPS
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Disputed Amount (₹)</label>
          <input
            type="number"
            value={disputedAmount}
            onChange={(e) => setDisputedAmount(Number(e.target.value))}
            className="w-full text-xs font-mono border border-slate-300 rounded px-3 py-2"
          />
        </div>
      </div>

      <div className="mb-3">
        <label className="block text-xs font-semibold text-slate-700 mb-1">
          Complaint / e-Zero FIR Statement (Tamil / Tanglish / English)
        </label>
        <textarea
          rows={5}
          value={rawComplaint}
          onChange={(e) => setRawComplaint(e.target.value)}
          className="w-full text-xs border border-slate-300 rounded p-3 leading-relaxed"
        />
      </div>

      <div className="mb-4">
        <label className="block text-xs font-semibold text-slate-700 mb-1">
          Optional Transaction Trail CSV (for Money Trail Graph & Mule Detection)
        </label>
        <textarea
          rows={3}
          value={csvTransactions}
          onChange={(e) => setCsvTransactions(e.target.value)}
          placeholder="txId,timestamp,fromAccount,toAccount,toBank,toUpi,amount,channel,layer..."
          className="w-full text-[11px] font-mono border border-slate-300 rounded p-2.5 bg-slate-50"
        />
      </div>

      <button
        disabled={busy}
        onClick={() => onCreateCase({ victimName, district, disputedAmount, rawComplaint, csvTransactions })}
        className="px-4 py-2 rounded-md text-xs font-bold bg-[#0B1B36] hover:bg-[#142D57] text-white cursor-pointer disabled:opacity-50"
      >
        Register Case, SHA-256 Seal & Run 7 AI Agents
      </button>
    </div>
  );
};
