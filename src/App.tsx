import React, { useEffect, useState } from 'react';
import {
  Shield,
  Briefcase,
  FolderKanban,
  Database,
  FileLock2,
  PlusCircle,
  Lock,
  CheckCircle2,
  ShieldAlert,
  Radio,
} from 'lucide-react';
import type {
  AgentPipelineResult,
  AuditEntry,
  AuditVerification,
  CaseDetail,
  CaseSummary,
  HoneypotEntry,
  RegistryEntry,
} from './types';
import { CaseWorkbench } from './components/CaseWorkbench';
import { AuditLedgerView, CaseQueueView, NewIntakeView, RegistryAndHoneypotView } from './components/SecondaryViews';

type NavSection = 'workbench' | 'queue' | 'registry' | 'audit' | 'new';

export function App() {
  const [nav, setNav] = useState<NavSection>('workbench');
  const [overview, setOverview] = useState<{
    totalCases: number;
    totalDisputed: number;
    goldenHourCases: number;
    linkedSyndicateCases: number;
    districtCounts: Record<string, number>;
    cases: CaseSummary[];
    auditVerify: AuditVerification;
  } | null>(null);

  const [activeCaseId, setActiveCaseId] = useState<string>('CASE-2026-001');
  const [caseDetail, setCaseDetail] = useState<CaseDetail | null>(null);
  const [analysis, setAnalysis] = useState<AgentPipelineResult | null>(null);
  const [caseAuditLog, setCaseAuditLog] = useState<AuditEntry[]>([]);
  const [fullAuditLog, setFullAuditLog] = useState<AuditEntry[]>([]);
  const [anchoredRoot, setAnchoredRoot] = useState<string>('');
  const [auditVerification, setAuditVerification] = useState<AuditVerification | null>(null);
  const [registry, setRegistry] = useState<RegistryEntry[]>([]);
  const [honeypot, setHoneypot] = useState<HoneypotEntry[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadOverviewAndRegistry = async () => {
    const [ovRes, regRes, audRes] = await Promise.all([
      fetch('/api/overview'),
      fetch('/api/registry'),
      fetch('/api/audit'),
    ]);
    const ov = await ovRes.json();
    const reg = await regRes.json();
    const aud = await audRes.json();
    setOverview(ov);
    setRegistry(reg.registry);
    setHoneypot(reg.honeypot);
    setFullAuditLog(aud.entries);
    setAnchoredRoot(aud.anchoredRootHash);
    setAuditVerification(aud.verification);
  };

  const loadCase = async (id: string) => {
    setBusy(true);
    try {
      const res = await fetch(`/api/cases/${id}`);
      if (!res.ok) throw new Error('Failed to load case');
      const data = await res.json();
      setActiveCaseId(id);
      setCaseDetail(data.caseData);
      setAnalysis(data.analysis);
      setCaseAuditLog(data.auditLog);
      setAuditVerification(data.auditVerification);
      setError(null);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    loadOverviewAndRegistry().then(() => loadCase('CASE-2026-001')).catch((e) => setError(e.message));
  }, []);

  const refreshAudit = async () => {
    const audRes = await fetch('/api/audit');
    const aud = await audRes.json();
    setFullAuditLog(aud.entries);
    setAnchoredRoot(aud.anchoredRootHash);
    setAuditVerification(aud.verification);
  };

  const handleReRunAgents = async () => {
    setBusy(true);
    try {
      const res = await fetch(`/api/cases/${activeCaseId}/run-agents`, { method: 'POST' });
      const data = await res.json();
      setCaseDetail(data.caseData);
      setAnalysis(data.analysis);
      setCaseAuditLog(data.auditLog);
      setAuditVerification(data.auditVerification);
      await refreshAudit();
    } finally {
      setBusy(false);
    }
  };

  const handleUploadExhibit = async (file: File | null, notes: string) => {
    setBusy(true);
    try {
      const form = new FormData();
      if (file) form.append('file', file);
      if (notes) form.append('notes', notes);
      const res = await fetch(`/api/cases/${activeCaseId}/exhibits`, { method: 'POST', body: form });
      const data = await res.json();
      setCaseDetail(data.caseData);
      setAnalysis(data.analysis);
      setCaseAuditLog(data.auditLog);
      setAuditVerification(data.auditVerification);
      await refreshAudit();
    } finally {
      setBusy(false);
    }
  };

  const handleResolveFlag = async (actionType: 'REMOVE' | 'VERIFY', note: string) => {
    setBusy(true);
    try {
      const res = await fetch(`/api/cases/${activeCaseId}/resolve-flag`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ actionType, resolutionNote: note }),
      });
      const data = await res.json();
      setCaseDetail(data.caseData);
      setAnalysis(data.analysis);
      setCaseAuditLog(data.auditLog);
      setAuditVerification(data.auditVerification);
      await refreshAudit();
    } finally {
      setBusy(false);
    }
  };

  const handleOfficerAction = async (action: string, payload?: { requestId?: string; note?: string }) => {
    setBusy(true);
    try {
      const res = await fetch(`/api/cases/${activeCaseId}/action`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, ...payload }),
      });
      const data = await res.json();
      setCaseDetail(data.caseData);
      setAnalysis(data.analysis);
      setCaseAuditLog(data.auditLog);
      setAuditVerification(data.auditVerification);
      await loadOverviewAndRegistry();
    } finally {
      setBusy(false);
    }
  };

  const handleCreateCase = async (payload: {
    victimName: string;
    district: string;
    disputedAmount: number;
    rawComplaint: string;
    csvTransactions: string;
  }) => {
    setBusy(true);
    try {
      const res = await fetch('/api/cases', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      await loadOverviewAndRegistry();
      setActiveCaseId(data.caseData.id);
      setCaseDetail(data.caseData);
      setAnalysis(data.analysis);
      setCaseAuditLog(data.auditLog);
      setAuditVerification(data.auditVerification);
      setNav('workbench');
    } finally {
      setBusy(false);
    }
  };

  const handleSimulateTamper = async (reset: boolean) => {
    setBusy(true);
    try {
      const res = await fetch('/api/audit/simulate-tamper', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reset }),
      });
      const data = await res.json();
      setFullAuditLog(data.entries);
      setAnchoredRoot(data.anchoredRootHash);
      setAuditVerification(data.verification);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F3F5F8]">
      {/* Sovereign Command Top Header */}
      <header className="bg-[#09152B] text-white border-b-2 border-[#C69214] px-4 lg:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-md bg-gradient-to-br from-[#C69214] to-[#8C6407] flex items-center justify-center shadow-inner border border-amber-300/40">
            <Shield className="w-5 h-5 text-[#09152B]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold tracking-wide text-base">EVIDRA</span>
              <span className="text-[#FCD34D] text-xs font-semibold tracking-wider uppercase">
                Case Copilot
              </span>
              <span className="hidden sm:inline-block text-[10px] font-mono bg-white/10 text-slate-200 px-2 py-0.5 rounded">
                TN-S4C / CYBER CRIME WING
              </span>
            </div>
            <div className="text-[11px] text-slate-300">
              Agentic AI Cybercrime Investigation Workbench • Human-in-the-Loop & Court-Defensible
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 text-xs">
          <div className="hidden md:flex items-center gap-1.5 bg-[#12264A] border border-slate-600/60 px-2.5 py-1 rounded">
            <Lock className="w-3.5 h-3.5 text-emerald-400" />
            <span className="text-slate-200">On-Premise Sovereign Design</span>
            <span className="text-[10px] font-mono text-emerald-300">(Synthetic Data)</span>
          </div>

          {auditVerification && (
            <button
              onClick={() => setNav('audit')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded font-mono text-[11px] font-semibold cursor-pointer ${
                auditVerification.valid
                  ? 'bg-emerald-900/60 text-emerald-200 border border-emerald-500/40'
                  : 'bg-red-700 text-white animate-pulse'
              }`}
            >
              {auditVerification.valid ? (
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              ) : (
                <ShieldAlert className="w-3.5 h-3.5" />
              )}
              Ledger: {auditVerification.valid ? 'VERIFIED' : 'TAMPER ALERT'}
            </button>
          )}

          <div className="bg-white/10 px-3 py-1 rounded border border-white/15 text-right">
            <div className="font-semibold text-white leading-tight">Insp. Karthikeyan S.</div>
            <div className="text-[10px] text-[#FCD34D] font-mono">IO • Tiruchy CCPS</div>
          </div>
        </div>
      </header>

      <div className="flex-1 flex flex-col lg:flex-row">
        {/* Institutional Left Sidebar */}
        <aside className="w-full lg:w-64 bg-[#0F1E38] text-slate-200 shrink-0 flex flex-col justify-between border-r border-slate-800">
          <div className="p-3 space-y-1">
            <div className="px-2.5 py-1.5 text-[10px] font-mono uppercase tracking-widest text-slate-400">
              Investigation Modules
            </div>
            {[
              { id: 'workbench' as NavSection, label: 'Active Case Workbench', icon: Briefcase, badge: caseDetail?.id.slice(-3) },
              { id: 'queue' as NavSection, label: '50-Case Command Queue', icon: FolderKanban, badge: overview ? String(overview.totalCases) : '50' },
              { id: 'registry' as NavSection, label: 'I4C Registry & Honeypot', icon: Database },
              { id: 'audit' as NavSection, label: 'Hash-Chained Audit Log', icon: FileLock2, alert: auditVerification && !auditVerification.valid },
              { id: 'new' as NavSection, label: 'New Intake (Tamil/FIR)', icon: PlusCircle },
            ].map((item) => {
              const Icon = item.icon;
              const active = nav === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setNav(item.id)}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-md text-xs font-semibold transition cursor-pointer ${
                    active
                      ? 'bg-[#1D355E] text-white border-l-4 border-[#C69214]'
                      : 'text-slate-300 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className={`w-4 h-4 ${item.alert ? 'text-red-400' : active ? 'text-[#FCD34D]' : 'text-slate-400'}`} />
                    {item.label}
                  </span>
                  {item.badge && (
                    <span className="text-[10px] font-mono bg-white/10 px-1.5 py-0.5 rounded text-slate-200">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}

            {/* Live District Summary Card */}
            {overview && (
              <div className="mt-5 mx-1 p-3 rounded-md bg-[#09152B] border border-slate-700/70 space-y-2">
                <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider text-[#FCD34D]">
                  <Radio className="w-3 h-3" /> Command Telemetry
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <div className="text-[10px] text-slate-400">Active Cases</div>
                    <div className="font-mono font-bold text-white">{overview.totalCases}</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-slate-400">Syndicate Linked</div>
                    <div className="font-mono font-bold text-amber-300">{overview.linkedSyndicateCases}</div>
                  </div>
                  <div className="col-span-2">
                    <div className="text-[10px] text-slate-400">Total Disputed Tracked</div>
                    <div className="font-mono font-bold text-emerald-300">
                      ₹{(overview.totalDisputed / 100000).toFixed(2)} Lakhs
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="p-3.5 border-t border-slate-800 text-[10px] text-slate-400 space-y-1">
            <div className="font-semibold text-slate-300">Responsible AI Guardrails</div>
            <div>• AI prepares; IO verifies & signs.</div>
            <div>• Proportionate holds (disputed sum only).</div>
            <div>• BSA Sec. 63 & BNSS Sec. 94/106 aligned.</div>
          </div>
        </aside>

        {/* Main Workspace Canvas */}
        <main className="flex-1 p-4 lg:p-6 overflow-x-hidden">
          {error && (
            <div className="mb-4 p-3 rounded bg-red-100 border border-red-300 text-red-900 text-xs font-semibold">
              System Error: {error}
            </div>
          )}

          {nav === 'workbench' && caseDetail && analysis && auditVerification && (
            <CaseWorkbench
              caseData={caseDetail}
              analysis={analysis}
              auditLog={caseAuditLog}
              auditVerification={auditVerification}
              onReRunAgents={handleReRunAgents}
              onUploadExhibit={handleUploadExhibit}
              onResolveFlag={handleResolveFlag}
              onOfficerAction={handleOfficerAction}
              onSelectCase={(id) => {
                loadCase(id);
                setNav('workbench');
              }}
              busy={busy}
            />
          )}

          {nav === 'queue' && overview && (
            <CaseQueueView
              cases={overview.cases}
              districtCounts={overview.districtCounts}
              activeCaseId={activeCaseId}
              onSelectCase={(id) => {
                loadCase(id);
                setNav('workbench');
              }}
            />
          )}

          {nav === 'registry' && <RegistryAndHoneypotView registry={registry} honeypot={honeypot} />}

          {nav === 'audit' && auditVerification && (
            <AuditLedgerView
              entries={fullAuditLog}
              anchoredRootHash={anchoredRoot}
              verification={auditVerification}
              onSimulateTamper={handleSimulateTamper}
              busy={busy}
            />
          )}

          {nav === 'new' && <NewIntakeView onCreateCase={handleCreateCase} busy={busy} />}
        </main>
      </div>
    </div>
  );
}

export default App;
