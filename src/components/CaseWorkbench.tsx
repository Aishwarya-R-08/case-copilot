import React, { useEffect, useState } from 'react';
import {
  ShieldCheck,
  ShieldAlert,
  Clock,
  FileText,
  GitBranch,
  Scale,
  CheckCircle2,
  AlertTriangle,
  Play,
  Download,
  Upload,
  Lock,
  Unlock,
  Send,
  ArrowUpRight,
  Languages,
  Hash,
  ListChecks,
  Siren,
} from 'lucide-react';
import type { AgentPipelineResult, AuditEntry, AuditVerification, CaseDetail } from '../types';
import { FundFlowGraph } from './FundFlowGraph';
import { SyndicateGraph } from './SyndicateGraph';
import { ForensicScreenshotViewer } from './ForensicScreenshotViewer';
import { exportCourtCasePackPDF } from '../utils/pdfExport';

interface Props {
  caseData: CaseDetail;
  analysis: AgentPipelineResult;
  auditLog: AuditEntry[];
  auditVerification: AuditVerification;
  onReRunAgents: () => Promise<void>;
  onUploadExhibit: (file: File | null, notes: string) => Promise<void>;
  onResolveFlag: (actionType: 'REMOVE' | 'VERIFY', note: string) => Promise<void>;
  onOfficerAction: (action: string, payload?: { requestId?: string; note?: string }) => Promise<void>;
  onSelectCase: (caseId: string) => void;
  busy: boolean;
}

type WorkbenchTab = 'intake' | 'evidence' | 'money' | 'linking' | 'drafts' | 'verifier';

export const CaseWorkbench: React.FC<Props> = ({
  caseData,
  analysis,
  auditLog,
  auditVerification,
  onReRunAgents,
  onUploadExhibit,
  onResolveFlag,
  onOfficerAction,
  onSelectCase,
  busy,
}) => {
  const [activeTab, setActiveTab] = useState<WorkbenchTab>('intake');
  const [bankHoldDraft, setBankHoldDraft] = useState(analysis.drafting.drafts.bankHoldDraft);
  const [telecomDraft, setTelecomDraft] = useState(analysis.drafting.drafts.telecomRequestDraft);
  const [bsaDraft, setBsaDraft] = useState(analysis.drafting.drafts.bsaCertificateDraft);
  const [victimDraft, setVictimDraft] = useState(analysis.drafting.drafts.victimUpdateDraft);
  const [exhibitNotes, setExhibitNotes] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [confirmedSections, setConfirmedSections] = useState<Record<string, boolean>>({
    'BNS Sec. 318(4) (Cheating)': true,
    'IT Act Sec. 66C (Identity Theft)': true,
    'IT Act Sec. 66D (Cheating by Personation)': true,
  });

  useEffect(() => {
    setBankHoldDraft(analysis.drafting.drafts.bankHoldDraft);
    setTelecomDraft(analysis.drafting.drafts.telecomRequestDraft);
    setBsaDraft(analysis.drafting.drafts.bsaCertificateDraft);
    setVictimDraft(analysis.drafting.drafts.victimUpdateDraft);
  }, [caseData.id, analysis.executedAt]);

  const timeSavedMins = Math.max(1, Math.round(caseData.manualBaselineMins - caseData.copilotElapsedSeconds / 60));
  const speedupRatio = Math.round((caseData.manualBaselineMins * 60) / Math.max(1, caseData.copilotElapsedSeconds));

  const agentStrip: Array<{ id: WorkbenchTab; num: string; name: string; status: string; alert?: boolean }> = [
    { id: 'intake', num: '01', name: 'Intake Agent', status: 'STRUCTURED' },
    { id: 'evidence', num: '02', name: 'Evidence Agent', status: `${analysis.evidence.exhibits.length} HASHED` },
    { id: 'money', num: '03', name: 'Money Trail', status: `${analysis.moneyTrail.goldenHourHoldQueue.length} LEADS` },
    { id: 'linking', num: '04', name: 'Linking Agent', status: `${analysis.linking.linkedCases.length} LINKS` },
    { id: 'drafts', num: '05', name: 'Drafting Agent', status: caseData.holdApproved ? 'APPROVED' : 'DRAFTED' },
    {
      id: 'verifier',
      num: '06',
      name: 'Verifier Agent',
      status: analysis.verifier.flaggedCount > 0 ? `${analysis.verifier.flaggedCount} BLOCKED` : 'VERIFIED',
      alert: analysis.verifier.flaggedCount > 0,
    },
    { id: 'verifier', num: '07', name: 'Planner Agent', status: `${analysis.planner.tasks.length} TASKS` },
  ];

  const handleExportPdf = async () => {
    if (analysis.verifier.exportBlocked) {
      setActiveTab('verifier');
      return;
    }
    exportCourtCasePackPDF(caseData, analysis, auditLog, auditVerification, {
      bankHoldDraft,
      bsaCertificateDraft: bsaDraft,
    });
    await onOfficerAction('EXPORT_CASE_PACK');
  };

  return (
    <div className="space-y-4">
      {/* Top Case Dossier Banner */}
      <div className="bg-white border border-slate-200 rounded-lg shadow-xs overflow-hidden">
        <div className="bg-[#0B1B36] text-white px-5 py-3.5 flex flex-wrap items-center justify-between gap-4 border-b-2 border-[#C69214]">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs bg-[#1E3A8A] text-blue-100 px-2 py-0.5 rounded font-semibold">
                {caseData.firNumber}
              </span>
              <span className="text-xs bg-white/10 px-2 py-0.5 rounded text-slate-200">
                {caseData.sourceChannel}
              </span>
              {(caseData.goldenHourStatus || '').includes('ACTIVE') && (
                <span className="inline-flex items-center gap-1 text-xs font-bold bg-red-600 text-white px-2.5 py-0.5 rounded animate-pulse">
                  <Siren className="w-3.5 h-3.5" /> GOLDEN HOUR ACTIVE
                </span>
              )}
              {caseData.syndicateName && (
                <span className="inline-flex items-center gap-1 text-xs font-semibold bg-amber-500/20 text-amber-200 border border-amber-400/40 px-2 py-0.5 rounded">
                  Syndicate: {caseData.syndicateName}
                </span>
              )}
            </div>
            <h2 className="text-lg font-bold tracking-tight flex flex-wrap items-center gap-2">
              <span>{caseData.crimeType}</span>
              <span className="text-slate-400 font-normal">|</span>
              <span className="text-[#FCD34D] font-mono">₹{caseData.disputedAmount.toLocaleString('en-IN')}</span>
              <span className="text-sm font-normal text-slate-300">
                ({caseData.station} • Victim: {caseData.victimName})
              </span>
            </h2>
          </div>

          {/* Time-Saved Counter & Case Pack Action */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="bg-[#12264A] border border-slate-600/60 rounded-md px-3 py-1.5 text-xs">
              <div className="text-[10px] uppercase tracking-wider text-slate-300 font-semibold flex items-center gap-1">
                <Clock className="w-3 h-3 text-[#FCD34D]" /> Time-Saved Counter (Officer Baseline)
              </div>
              <div className="font-mono mt-0.5 flex items-center gap-2">
                <span className="text-slate-300 line-through">{caseData.manualBaselineMins}m manual</span>
                <span className="text-emerald-300 font-bold">
                  {Math.floor(caseData.copilotElapsedSeconds / 60)}m {caseData.copilotElapsedSeconds % 60}s EVIDRA
                </span>
                <span className="bg-emerald-500/20 text-emerald-200 px-1.5 py-0.2 rounded text-[10px] font-bold">
                  -{timeSavedMins}m ({speedupRatio}x)
                </span>
              </div>
            </div>

            <button
              onClick={onReRunAgents}
              disabled={busy}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md text-xs font-semibold bg-white/10 hover:bg-white/20 text-white border border-white/20 transition cursor-pointer disabled:opacity-50"
            >
              <Play className="w-3.5 h-3.5" /> Re-Run 7 Agents
            </button>

            <button
              onClick={handleExportPdf}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-bold shadow-xs transition cursor-pointer ${
                analysis.verifier.exportBlocked
                  ? 'bg-amber-500 hover:bg-amber-600 text-slate-950'
                  : 'bg-emerald-600 hover:bg-emerald-700 text-white'
              }`}
            >
              {analysis.verifier.exportBlocked ? <Lock className="w-3.5 h-3.5" /> : <Download className="w-3.5 h-3.5" />}
              {analysis.verifier.exportBlocked ? 'Case Pack Locked (Resolve Flag)' : 'Export Court Case Pack (PDF)'}
            </button>
          </div>
        </div>

        {/* 7-Agent Orchestration Strip */}
        <div className="bg-[#F8FAFC] px-4 py-2.5 border-b border-slate-200 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
          {agentStrip.map((ag, idx) => {
            const isSelected = activeTab === ag.id && !(ag.num === '07' && activeTab === 'verifier');
            return (
              <button
                key={ag.num}
                onClick={() => setActiveTab(ag.id)}
                className={`text-left px-2.5 py-2 rounded-md border transition cursor-pointer ${
                  ag.alert
                    ? 'bg-red-50 border-red-300 hover:bg-red-100'
                    : isSelected
                      ? 'bg-[#0B1B36] text-white border-[#0B1B36]'
                      : 'bg-white border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between text-[10px] font-mono">
                  <span className={ag.alert ? 'text-red-700 font-bold' : isSelected ? 'text-[#FCD34D]' : 'text-slate-400'}>
                    AGENT {ag.num}
                  </span>
                  <span
                    className={`px-1.5 py-0.2 rounded font-semibold ${
                      ag.alert
                        ? 'bg-red-600 text-white'
                        : isSelected
                          ? 'bg-white/15 text-emerald-300'
                          : 'bg-emerald-50 text-emerald-700'
                    }`}
                  >
                    {ag.status}
                  </span>
                </div>
                <div className={`text-xs font-semibold mt-0.5 truncate ${ag.alert ? 'text-red-900' : isSelected ? 'text-white' : 'text-slate-800'}`}>
                  {ag.name}
                </div>
              </button>
            );
          })}
        </div>

        {/* Sub-Navigation Tabs */}
        <div className="px-4 bg-white flex overflow-x-auto gap-1 border-b border-slate-200">
          {[
            { id: 'intake' as WorkbenchTab, label: '1. Intake & Tamil/Tanglish NLP', icon: Languages },
            { id: 'evidence' as WorkbenchTab, label: '2. Evidence Vault & Timeline', icon: Hash },
            { id: 'money' as WorkbenchTab, label: '3. Money Trail & Next-Hop Leads', icon: ArrowUpRight },
            { id: 'linking' as WorkbenchTab, label: `4. Cross-Case Linking (${analysis.linking.linkedCases.length})`, icon: GitBranch },
            { id: 'drafts' as WorkbenchTab, label: '5. Legal Drafts (BNSS / BSA 63)', icon: Scale },
            {
              id: 'verifier' as WorkbenchTab,
              label: `6. Verifier Gate & Planner`,
              icon: analysis.verifier.flaggedCount > 0 ? ShieldAlert : ShieldCheck,
              badge: analysis.verifier.flaggedCount,
            },
          ].map((t) => {
            const Icon = t.icon;
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setActiveTab(t.id)}
                className={`inline-flex items-center gap-2 px-3.5 py-2.5 text-xs font-semibold border-b-2 whitespace-nowrap transition cursor-pointer ${
                  active
                    ? 'border-[#0B1B36] text-[#0B1B36] bg-slate-50/60'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${t.badge ? 'text-red-600' : ''}`} />
                <span>{t.label}</span>
                {t.badge ? (
                  <span className="bg-red-600 text-white text-[10px] font-mono px-1.5 py-0.2 rounded-full">
                    {t.badge}
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
      </div>

      {/* TAB 1: INTAKE & TAMIL/TANGLISH NLP */}
      {activeTab === 'intake' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-7 space-y-4">
            <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-xs">
              <div className="flex items-center justify-between mb-2.5">
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <Languages className="w-4 h-4 text-[#0D7377]" />
                  Original Victim Complaint (Tamil / Tanglish / e-Zero FIR)
                </h3>
                <span className="text-[11px] font-mono bg-blue-50 text-blue-800 border border-blue-200 px-2 py-0.5 rounded">
                  {analysis.intake.languageProfile}
                </span>
              </div>
              <pre className="whitespace-pre-wrap text-xs leading-relaxed bg-[#F8FAFC] border border-slate-200 rounded-md p-3.5 text-slate-800 font-sans">
                {caseData.rawComplaint}
              </pre>
            </div>

            <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-xs">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-sm font-bold text-slate-900">
                  Intake Agent — Normalized Officer Translation & Case Digest
                </h3>
                <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                  Linked to {caseData.exhibits[0]?.id || 'EX-001'}
                </span>
              </div>
              <pre className="whitespace-pre-wrap text-xs leading-relaxed bg-emerald-50/40 border border-emerald-200 rounded-md p-3.5 text-slate-800 font-sans">
                {analysis.intake.normalizedTranslation}
              </pre>
            </div>

            {/* Attach New Exhibit Directly */}
            <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-xs">
              <h3 className="text-sm font-bold text-slate-900 mb-2 flex items-center gap-2">
                <Upload className="w-4 h-4 text-[#0B1B36]" />
                Add Digital Exhibit (Screenshot / Transactions CSV / Statement) — Auto SHA-256 Sealed
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="file"
                  onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                  className="text-xs border border-slate-300 rounded p-2 bg-slate-50 file:mr-2 file:py-1 file:px-2.5 file:rounded file:border-0 file:text-xs file:font-semibold file:bg-[#0B1B36] file:text-white cursor-pointer"
                />
                <input
                  type="text"
                  value={exhibitNotes}
                  onChange={(e) => setExhibitNotes(e.target.value)}
                  placeholder="Optional exhibit note or OCR/UTR text..."
                  className="text-xs border border-slate-300 rounded px-3 py-2"
                />
              </div>
              <div className="mt-2.5 flex justify-end">
                <button
                  disabled={busy || (!selectedFile && !exhibitNotes.trim())}
                  onClick={async () => {
                    await onUploadExhibit(selectedFile, exhibitNotes);
                    setSelectedFile(null);
                    setExhibitNotes('');
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded text-xs font-semibold bg-[#0B1B36] hover:bg-[#142D57] text-white disabled:opacity-40 cursor-pointer"
                >
                  <Hash className="w-3.5 h-3.5" /> Seal Exhibit with SHA-256 & Re-Run Agents
                </button>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 space-y-4">
            <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-xs space-y-3">
              <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2">
                Extracted Forensic Identifiers
              </h3>

              {[
                { label: 'Suspect Phone Numbers', items: analysis.intake.extractedEntities.phones, color: 'bg-red-50 text-red-900 border-red-200' },
                { label: 'Suspect UPI Handles', items: analysis.intake.extractedEntities.upis, color: 'bg-amber-50 text-amber-900 border-amber-200' },
                { label: 'Beneficiary / Mule Bank Accounts', items: analysis.intake.extractedEntities.accounts, color: 'bg-blue-50 text-blue-900 border-blue-200' },
                { label: 'Suspicious URLs / Domains', items: analysis.intake.extractedEntities.urls, color: 'bg-purple-50 text-purple-900 border-purple-200' },
              ].map((grp) => (
                <div key={grp.label}>
                  <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1">
                    {grp.label}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {grp.items.length > 0 ? (
                      grp.items.map((val) => (
                        <span key={val} className={`text-xs font-mono font-semibold px-2 py-1 rounded border ${grp.color}`}>
                          {val}
                        </span>
                      ))
                    ) : (
                      <span className="text-xs text-slate-400">None detected</span>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-xs">
              <h3 className="text-sm font-bold text-slate-900 mb-1">
                Suggested Criminal Law Sections (Officer Confirmation)
              </h3>
              <p className="text-[11px] text-slate-500 mb-3">
                AI suggestions under BNS 2023 & IT Act 2000. Officer confirms applicability before FIR/Drafting.
              </p>
              <div className="space-y-2">
                {analysis.intake.extractedEntities.lawSectionsSuggested.map((sec) => (
                  <label
                    key={sec}
                    className="flex items-center justify-between p-2.5 rounded border border-slate-200 bg-slate-50/70 cursor-pointer hover:bg-slate-100/70"
                  >
                    <span className="text-xs font-semibold text-slate-800">{sec}</span>
                    <input
                      type="checkbox"
                      checked={confirmedSections[sec] ?? true}
                      onChange={(e) => setConfirmedSections({ ...confirmedSections, [sec]: e.target.checked })}
                      className="h-4 w-4 accent-[#0B1B36]"
                    />
                  </label>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: EVIDENCE VAULT & TIMELINE */}
      {activeTab === 'evidence' && (
        <div className="space-y-4">
          <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-xs">
            <h3 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-2">
              <Hash className="w-4 h-4 text-[#0B1B36]" />
              SHA-256 Sealed Digital Evidence Register
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-100 text-slate-600 uppercase text-[10px] tracking-wider">
                    <th className="p-2.5 font-semibold">Exhibit ID</th>
                    <th className="p-2.5 font-semibold">File Name</th>
                    <th className="p-2.5 font-semibold">Type</th>
                    <th className="p-2.5 font-semibold">Size</th>
                    <th className="p-2.5 font-semibold">SHA-256 Cryptographic Digest</th>
                    <th className="p-2.5 font-semibold">Integrity</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {analysis.evidence.exhibits.map((ex) => (
                    <tr key={ex.id} className="hover:bg-slate-50">
                      <td className="p-2.5 font-mono font-bold text-[#0B1B36]">{ex.id}</td>
                      <td className="p-2.5 font-medium text-slate-900">{ex.filename}</td>
                      <td className="p-2.5 text-slate-600">{ex.type}</td>
                      <td className="p-2.5 font-mono text-slate-500">{(ex.sizeBytes / 1024).toFixed(1)} KB</td>
                      <td className="p-2.5 font-mono text-[11px] text-slate-700 break-all">{ex.sha256}</td>
                      <td className="p-2.5">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200 font-semibold text-[11px]">
                          <CheckCircle2 className="w-3 h-3" /> {ex.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {caseData.isFeaturedDemo && (
            <ForensicScreenshotViewer sha256={analysis.evidence.exhibits[1]?.sha256 || ''} />
          )}

          <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-xs">
            <h3 className="text-sm font-bold text-slate-900 mb-3">
              Evidence-Linked Chronological Reconstruction
            </h3>
            <div className="space-y-2.5">
              {analysis.evidence.timeline.map((item, idx) => (
                <div key={idx} className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded border border-slate-200 bg-slate-50/60">
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-xs font-semibold text-[#0B1B36] bg-white border border-slate-200 px-2 py-1 rounded">
                      {item.time.replace('T', ' ').slice(0, 19)}
                    </span>
                    <span className="text-xs text-slate-800 font-medium">{item.event}</span>
                  </div>
                  <div className="flex items-center gap-2 text-[11px] font-mono">
                    <span className="bg-blue-50 text-blue-800 px-2 py-0.5 rounded border border-blue-200">
                      Source: {item.evidenceId}
                    </span>
                    <span className="text-slate-500">sha256:{item.hashShort}...</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: MONEY TRAIL & EXPLAINABLE NEXT-HOP */}
      {activeTab === 'money' && (
        <div className="space-y-4">
          <FundFlowGraph nodes={analysis.moneyTrail.nodes} edges={analysis.moneyTrail.edges} />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Golden-Hour Hold Queue */}
            <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-xs">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-bold text-slate-900">
                  Golden-Hour Proportionate Hold Queue (High Court Compliant)
                </h3>
                <span className="text-[11px] font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200 px-2 py-0.5 rounded">
                  Lien Disputed Sum Only
                </span>
              </div>
              <div className="space-y-2.5">
                {analysis.moneyTrail.goldenHourHoldQueue.map((h) => (
                  <div key={h.priority} className="p-3 rounded-md border border-slate-200 bg-slate-50">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[#0B1B36]">
                        Priority #{h.priority}: {h.account}
                      </span>
                      <span className="font-mono text-sm font-bold text-red-700">
                        Hold ₹{h.recommendedLienAmount.toLocaleString('en-IN')}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-600 mt-1">{h.rationale}</div>
                    <div className="text-[10px] font-semibold text-emerald-700 mt-1">{h.hcCompliance}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Explainable Next-Hop Predictor */}
            <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-xs">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-bold text-slate-900">
                  Explainable Next-Hop Predictor (Early Bank Warning Leads)
                </h3>
                <span className="text-[11px] font-semibold bg-amber-50 text-amber-800 border border-amber-200 px-2 py-0.5 rounded">
                  Leads Only — Not Proof
                </span>
              </div>
              <div className="space-y-2.5">
                {analysis.moneyTrail.nextHopLeads.length > 0 ? (
                  analysis.moneyTrail.nextHopLeads.map((lead, idx) => (
                    <div key={idx} className="p-3 rounded-md border border-amber-200 bg-amber-50/40">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-mono font-bold text-slate-900">{lead.account}</span>
                        <span className="text-xs font-mono font-bold bg-amber-100 text-amber-900 px-2 py-0.5 rounded">
                          Likelihood {lead.confidenceScore}%
                        </span>
                      </div>
                      <ul className="mt-1.5 space-y-0.5 text-[11px] text-slate-700">
                        {lead.explainableSignals.map((sig, i) => (
                          <li key={i}>• {sig}</li>
                        ))}
                      </ul>
                      <div className="text-[10px] text-amber-900/80 mt-1.5 italic">{lead.disclaimer}</div>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-slate-500">No multi-hop downstream accounts predicted beyond Layer 1.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: CROSS-CASE SYNDICATE LINKING */}
      {activeTab === 'linking' && (
        <div className="space-y-4">
          <SyndicateGraph caseData={caseData} linking={analysis.linking} onSelectCase={onSelectCase} />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-xs">
              <h3 className="text-sm font-bold text-slate-900 mb-2.5">
                Matched Historical Cases ({analysis.linking.linkedCases.length})
              </h3>
              {analysis.linking.linkedCases.length > 0 ? (
                <div className="space-y-2">
                  {analysis.linking.linkedCases.map((lc) => (
                    <div
                      key={lc.caseId}
                      onClick={() => onSelectCase(lc.caseId)}
                      className="p-2.5 rounded border border-slate-200 hover:border-[#0B1B36] hover:bg-slate-50 cursor-pointer transition"
                    >
                      <div className="flex justify-between items-center text-xs">
                        <span className="font-mono font-bold text-[#0B1B36]">{lc.firNumber}</span>
                        <span className="font-semibold text-blue-800">{lc.district} CCPS</span>
                      </div>
                      <div className="text-xs text-slate-600 mt-0.5">
                        ₹{lc.disputedAmount.toLocaleString('en-IN')} • {lc.reasons.join(' | ')}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-500">No linked cases in the 50-case synthetic database.</p>
              )}
            </div>

            <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-xs space-y-3">
              <h3 className="text-sm font-bold text-slate-900">
                I4C Suspect Registry & TN-S4C Honeypot Matches
              </h3>
              {analysis.linking.registryHits.map((r) => (
                <div key={r.id} className="p-2.5 rounded border border-red-200 bg-red-50/60 text-xs">
                  <div className="flex justify-between font-semibold text-red-900">
                    <span>{r.id}: {r.identifier}</span>
                    <span>{r.riskTier}</span>
                  </div>
                  <div className="text-red-800 text-[11px] mt-0.5">
                    Flagged by: {r.flaggedBy} • Districts: {r.linkedDistricts.join(', ')}
                  </div>
                </div>
              ))}
              {analysis.linking.honeypotHits.map((h) => (
                <div key={h.id} className="p-2.5 rounded border border-purple-200 bg-purple-50/60 text-xs">
                  <div className="flex justify-between font-semibold text-purple-900">
                    <span>Honeypot IOC Match ({h.id})</span>
                    <span>{h.scamChannel}</span>
                  </div>
                  <div className="text-purple-800 text-[11px] mt-0.5">
                    Captured Script: {h.scriptSnippet}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: LEGAL DRAFTS & OFFICER APPROVALS */}
      {activeTab === 'drafts' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-xs flex flex-col">
            <div className="flex items-center justify-between mb-2">
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  1. Disputed-Amount Bank Hold Request (BNSS Sec. 106 & 94)
                </h3>
                <p className="text-[11px] text-slate-500">Proportionate lien only — compliant with Bombay & Karnataka HC rulings.</p>
              </div>
              <button
                disabled={busy || caseData.holdApproved}
                onClick={() => onOfficerAction('APPROVE_HOLD')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-bold cursor-pointer ${
                  caseData.holdApproved
                    ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                    : 'bg-[#0B1B36] hover:bg-[#142D57] text-white'
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                {caseData.holdApproved ? 'Hold Approved & Logged' : 'Approve & Dispatch Hold'}
              </button>
            </div>
            <textarea
              value={bankHoldDraft}
              onChange={(e) => setBankHoldDraft(e.target.value)}
              rows={13}
              className="w-full font-mono text-[11.5px] leading-relaxed p-3 rounded border border-slate-300 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0B1B36]"
            />
          </div>

          <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-xs flex flex-col">
            <div className="flex items-center justify-between mb-2">
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  2. Electronic Evidence Certificate (BSA Section 63)
                </h3>
                <p className="text-[11px] text-slate-500">Auto-populated with SHA-256 digests of all sealed digital exhibits.</p>
              </div>
              <span className="text-[11px] font-semibold bg-blue-50 text-blue-800 px-2 py-0.5 rounded border border-blue-200">
                Court Admissibility Draft
              </span>
            </div>
            <textarea
              value={bsaDraft}
              onChange={(e) => setBsaDraft(e.target.value)}
              rows={13}
              className="w-full font-mono text-[11.5px] leading-relaxed p-3 rounded border border-slate-300 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0B1B36]"
            />
          </div>

          <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-xs">
            <h3 className="text-sm font-bold text-slate-900 mb-2">
              3. Telecom / Platform Data Requisition (BNSS Sec. 94)
            </h3>
            <textarea
              value={telecomDraft}
              onChange={(e) => setTelecomDraft(e.target.value)}
              rows={8}
              className="w-full font-mono text-[11.5px] leading-relaxed p-3 rounded border border-slate-300 bg-slate-50 focus:bg-white"
            />
          </div>

          <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-xs">
            <div className="flex items-center justify-between mb-2">
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  4. Officer-Approved Victim Status Update (Tamil + English)
                </h3>
                <p className="text-[11px] text-slate-500">Zero sensitive investigative details leaked; dispatched only after IO sign-off.</p>
              </div>
              <button
                disabled={busy || caseData.victimNotified}
                onClick={() => onOfficerAction('APPROVE_VICTIM_SMS')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-bold cursor-pointer ${
                  caseData.victimNotified
                    ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                    : 'bg-[#0D7377] hover:bg-[#0A5A5D] text-white'
                }`}
              >
                <Send className="w-3.5 h-3.5" />
                {caseData.victimNotified ? 'Victim Notified' : 'Approve & Send Update'}
              </button>
            </div>
            <textarea
              value={victimDraft}
              onChange={(e) => setVictimDraft(e.target.value)}
              rows={8}
              className="w-full text-xs leading-relaxed p-3 rounded border border-slate-300 bg-slate-50 focus:bg-white"
            />
          </div>
        </div>
      )}

      {/* TAB 6: VERIFIER GATE, PLANNER & REQUEST TRACKER */}
      {activeTab === 'verifier' && (
        <div className="space-y-4">
          {/* Verifier Flag Alert Box */}
          {analysis.verifier.flaggedClaims.length > 0 ? (
            <div className="bg-red-50 border-2 border-red-400 rounded-lg p-4 shadow-xs">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-red-900 font-bold text-sm">
                    <ShieldAlert className="w-5 h-5 text-red-600" />
                    VERIFIER AGENT BLOCKED EXPORT: {analysis.verifier.flaggedCount} Ungrounded Claim Detected
                  </div>
                  <p className="text-xs text-red-800">
                    Every AI output must link to a sealed exhibit. The claim below has no supporting evidence and is quarantined out of the Court Case Pack until you resolve or remove it.
                  </p>
                </div>
                <button
                  disabled={busy}
                  onClick={() =>
                    onResolveFlag(
                      'REMOVE',
                      'Officer excluded ungrounded IMEI geolocation claim pending BNSS Sec. 94 CDR confirmation.'
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-bold bg-red-700 hover:bg-red-800 text-white cursor-pointer"
                >
                  <Unlock className="w-3.5 h-3.5" /> Exclude Ungrounded Claim & Unlock Case Pack
                </button>
              </div>
              {analysis.verifier.flaggedClaims.map((fc) => (
                <div key={fc.id} className="mt-3 p-3 rounded bg-white border border-red-200 text-xs">
                  <div className="font-mono font-bold text-red-800">
                    [{fc.id}] {fc.agent}
                  </div>
                  <div className="text-slate-900 font-medium mt-1">{fc.claim}</div>
                  <div className="text-red-700 font-mono text-[11px] mt-1">{fc.blockReason}</div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-emerald-50 border border-emerald-300 rounded-lg p-3.5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 text-emerald-900 text-xs font-semibold">
                <ShieldCheck className="w-5 h-5 text-emerald-700" />
                <span>
                  VERIFIER GATE PASSED: All {analysis.verifier.verifiedCount} AI claims are strictly linked to SHA-256 sealed source exhibits. Court Case Pack is unlocked.
                </span>
              </div>
              <button
                onClick={handleExportPdf}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-bold bg-emerald-700 hover:bg-emerald-800 text-white cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" /> Download Court Case Pack PDF
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Verified Claims Ledger */}
            <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-xs">
              <h3 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                Evidence-Grounded Claims ({analysis.verifier.verifiedCount})
              </h3>
              <div className="space-y-2">
                {analysis.verifier.verifiedClaims.map((vc) => (
                  <div key={vc.id} className="p-2.5 rounded border border-slate-200 bg-slate-50/70 text-xs">
                    <div className="flex justify-between font-mono text-[11px]">
                      <span className="font-bold text-[#0B1B36]">{vc.agent}</span>
                      <span className="bg-emerald-100 text-emerald-800 px-1.5 py-0.2 rounded font-semibold">
                        Linked: {vc.evidenceId}
                      </span>
                    </div>
                    <div className="text-slate-800 mt-1">{vc.claim}</div>
                    <div className="text-slate-500 text-[11px] mt-0.5">{vc.evidenceSnippet}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Planner Checklist & Request Escalation Tracker */}
            <div className="space-y-4">
              <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-xs">
                <h3 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-2">
                  <ListChecks className="w-4 h-4 text-[#0B1B36]" />
                  Planner Agent — Prioritized Officer Actions
                </h3>
                <div className="space-y-2">
                  {analysis.planner.tasks.map((t) => (
                    <div key={t.id} className="p-2.5 rounded border border-slate-200 bg-slate-50 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded ${
                            t.priority.includes('BLOCKER') || t.priority.includes('CRITICAL')
                              ? 'bg-red-100 text-red-800'
                              : 'bg-blue-100 text-blue-800'
                          }`}
                        >
                          {t.priority}
                        </span>
                        <span className="text-[11px] font-semibold text-slate-600">{t.status}</span>
                      </div>
                      <div className="font-semibold text-slate-900 mt-1">{t.title}</div>
                      <div className="text-slate-600 text-[11px] mt-0.5">{t.detail}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-xs">
                <h3 className="text-sm font-bold text-slate-900 mb-2.5 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-600" />
                  Bank & Telecom Request Tracker (SLA & Escalation)
                </h3>
                <div className="space-y-2">
                  {(caseData.requests || []).length > 0 ? (
                    caseData.requests.map((r) => (
                      <div
                        key={r.id}
                        className={`p-2.5 rounded border text-xs flex flex-wrap items-center justify-between gap-2 ${
                          r.overdue ? 'border-red-300 bg-red-50' : 'border-slate-200 bg-slate-50'
                        }`}
                      >
                        <div>
                          <div className="font-semibold text-slate-900">{r.recipient}</div>
                          <div className="text-[11px] text-slate-600">
                            {r.type} • Target: <span className="font-mono">{r.targetAccount}</span>
                          </div>
                          <div className={`text-[11px] font-semibold mt-0.5 ${r.overdue ? 'text-red-700' : 'text-emerald-700'}`}>
                            {r.status}
                          </div>
                        </div>
                        {r.overdue && (
                          <button
                            disabled={busy}
                            onClick={() => onOfficerAction('ESCALATE_REQUEST', { requestId: r.id })}
                            className="px-2.5 py-1.5 rounded bg-red-700 hover:bg-red-800 text-white text-[11px] font-bold cursor-pointer"
                          >
                            Escalate Nodal Head
                          </button>
                        )}
                      </div>
                    ))
                  ) : (
                    <p className="text-xs text-slate-500">No external requests dispatched yet for this case.</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
