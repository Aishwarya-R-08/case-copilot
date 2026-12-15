import express from 'express';
import cors from 'cors';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { sha256, createAuditEntry, verifyAuditChain } from './cryptoAudit.js';
import {
  SUSPECT_REGISTRY,
  HONEYPOT_FEED,
  buildInitialCases,
  buildInitialAuditLog,
  FEATURED_DEMO_TRANSACTIONS,
} from './syntheticData.js';
import { runFullAgentPipeline, parseCsvTransactions } from './agents.js';

const app = express();
app.use(cors());
app.use(express.json({ limit: '10mb' }));

const upload = multer({ storage: multer.memoryStorage() });

// In-memory store initialized with 50 synthetic cases + hash-chained audit ledger
let cases = buildInitialCases();
let auditLog = buildInitialAuditLog(cases[0]);
let anchoredRootHash = auditLog[auditLog.length - 1].entryHash;
let pipelineCache = new Map();

function appendAudit({ actor, role, agent, action, caseId, details, evidenceRef = null }) {
  const prevHash = auditLog[auditLog.length - 1].entryHash;
  const entry = createAuditEntry({
    index: auditLog.length + 1,
    prevHash,
    timestamp: new Date().toISOString(),
    actor,
    role,
    agent,
    action,
    caseId,
    details,
    evidenceRef,
  });
  auditLog.push(entry);
  anchoredRootHash = entry.entryHash;
  return entry;
}

// Pre-compute pipeline for featured demo case
const initialResult = runFullAgentPipeline(cases[0], cases, SUSPECT_REGISTRY, HONEYPOT_FEED);
pipelineCache.set(cases[0].id, initialResult);
appendAudit({
  actor: 'EVIDRA Multi-Agent Orchestrator',
  role: 'AI Pipeline',
  agent: 'All 7 Agents',
  action: 'PIPELINE_INITIALIZED',
  caseId: cases[0].id,
  details: `7-agent pipeline executed; Verifier flagged ${initialResult.verifier.flaggedCount} ungrounded claim(s)`,
  evidenceRef: cases[0].exhibits[0].id,
});

// Summary metrics + case list
app.get('/api/overview', (req, res) => {
  const totalDisputed = cases.reduce((s, c) => s + (c.disputedAmount || 0), 0);
  const districtCounts = {};
  cases.forEach((c) => {
    districtCounts[c.district] = (districtCounts[c.district] || 0) + 1;
  });

  res.json({
    totalCases: cases.length,
    totalDisputed,
    goldenHourCases: cases.filter((c) => (c.goldenHourStatus || '').includes('ACTIVE')).length,
    linkedSyndicateCases: cases.filter((c) => c.syndicateId).length,
    districtCounts,
    suspectRegistryCount: SUSPECT_REGISTRY.length,
    honeypotFeedCount: HONEYPOT_FEED.length,
    auditVerify: verifyAuditChain(auditLog, anchoredRootHash),
    cases: cases.map((c) => ({
      id: c.id,
      firNumber: c.firNumber,
      district: c.district,
      station: c.station,
      victimName: c.victimName,
      crimeType: c.crimeType,
      disputedAmount: c.disputedAmount,
      priority: c.priority,
      status: c.status,
      goldenHourStatus: c.goldenHourStatus,
      syndicateId: c.syndicateId,
      syndicateName: c.syndicateName,
      languageDetected: c.languageDetected,
      isFeaturedDemo: c.isFeaturedDemo,
      reportedTime: c.reportedTime,
    })),
  });
});

app.get('/api/registry', (req, res) => {
  res.json({ registry: SUSPECT_REGISTRY, honeypot: HONEYPOT_FEED });
});

app.get('/api/cases/:id', (req, res) => {
  const c = cases.find((item) => item.id === req.params.id);
  if (!c) return res.status(404).json({ error: 'Case not found' });

  let analysis = pipelineCache.get(c.id);
  if (!analysis) {
    analysis = runFullAgentPipeline(c, cases, SUSPECT_REGISTRY, HONEYPOT_FEED);
    pipelineCache.set(c.id, analysis);
  }
  res.json({
    caseData: c,
    analysis,
    auditLog: auditLog.filter((a) => a.caseId === c.id || a.caseId === 'GLOBAL'),
    auditVerification: verifyAuditChain(auditLog, anchoredRootHash),
  });
});

// Create a brand new case from Tamil/Tanglish/English complaint + optional transactions CSV
app.post('/api/cases', (req, res) => {
  const { victimName, district, station, disputedAmount, rawComplaint, csvTransactions, crimeType } = req.body;
  if (!rawComplaint || !rawComplaint.trim()) {
    return res.status(400).json({ error: 'Complaint text is required' });
  }
  const num = cases.length + 1;
  const pad = String(num).padStart(3, '0');
  const dist = district || 'Tiruchy';
  const id = `CASE-2026-${pad}`;
  const firNumber = `TN-ZFIR-2026-${dist.slice(0, 3).toUpperCase()}-${1000 + num}`;
  const parsedTxs = csvTransactions && csvTransactions.trim() ? parseCsvTransactions(csvTransactions) : FEATURED_DEMO_TRANSACTIONS.slice(0, 4);

  const ex1Hash = sha256(rawComplaint);
  const newCase = {
    id,
    firNumber,
    ncrpAckNo: `3291226001${4000 + num}`,
    sourceChannel: 'Walk-in / Officer Intake',
    district: dist,
    station: station || `${dist} CCPS`,
    investigatingOfficer: 'Insp. Karthikeyan S.',
    victimName: victimName || 'Complainant (Protected)',
    victimPhone: '+91 94430 11223',
    crimeType: crimeType || 'UPI Financial Fraud',
    languageDetected: /[\u0B80-\u0BFF]/.test(rawComplaint) ? 'Tamil + Tanglish' : 'Tanglish / English',
    disputedAmount: Number(disputedAmount) || 75000,
    incidentTime: new Date(Date.now() - 45 * 60000).toISOString(),
    reportedTime: new Date().toISOString(),
    goldenHourStatus: 'ACTIVE (Within 1h Golden Window)',
    priority: 'CRITICAL',
    status: 'Under Investigation',
    syndicateId: null,
    syndicateName: null,
    rawComplaint,
    extractedEntities: { phones: [], upis: [], accounts: [], urls: [], devices: [], lawSectionsSuggested: [] },
    exhibits: [
      {
        id: `EX-${pad}-01`,
        filename: `intake_${pad}.txt`,
        type: 'Officer Intake Statement',
        uploadedAt: new Date().toISOString(),
        sizeBytes: Buffer.byteLength(rawComplaint, 'utf8'),
        sha256: ex1Hash,
        extractedText: rawComplaint,
        ocrConfidence: 1.0,
        status: 'SHA-256 Sealed',
      },
    ],
    transactions: parsedTxs,
    requests: [],
    manualBaselineMins: 260,
    copilotElapsedSeconds: 95,
    isFeaturedDemo: false,
  };

  cases.unshift(newCase);
  const analysis = runFullAgentPipeline(newCase, cases, SUSPECT_REGISTRY, HONEYPOT_FEED);
  pipelineCache.set(newCase.id, analysis);

  appendAudit({
    actor: 'Insp. Karthikeyan S.',
    role: 'Investigating Officer',
    agent: 'Intake & Evidence Agent',
    action: 'NEW_CASE_CREATED_AND_SEALED',
    caseId: newCase.id,
    details: `Opened ${firNumber} (${dist}); sealed EX-${pad}-01 (${ex1Hash.slice(0, 12)}) and ran 7-agent pipeline`,
    evidenceRef: `EX-${pad}-01`,
  });

  res.status(201).json({
    caseData: newCase,
    analysis,
    auditLog: auditLog.filter((a) => a.caseId === newCase.id),
    auditVerification: verifyAuditChain(auditLog, anchoredRootHash),
  });
});

// Upload a real file exhibit (screenshot, txt, or CSV) & SHA-256 seal it
app.post('/api/cases/:id/exhibits', upload.single('file'), (req, res) => {
  const c = cases.find((item) => item.id === req.params.id);
  if (!c) return res.status(404).json({ error: 'Case not found' });

  const file = req.file;
  const manualText = req.body?.notes || '';
  if (!file && !manualText) {
    return res.status(400).json({ error: 'File or exhibit text required' });
  }

  const buffer = file ? file.buffer : Buffer.from(manualText, 'utf8');
  const hash = sha256(buffer);
  const filename = file ? file.originalname : `exhibit_note_${Date.now()}.txt`;
  const isCsv = filename.toLowerCase().endsWith('.csv');
  const isImage = /\.(png|jpg|jpeg|webp)$/i.test(filename);

  let extractedText = manualText;
  if (!isImage && file) {
    extractedText = file.buffer.toString('utf8');
  } else if (isImage) {
    extractedText =
      manualText ||
      `[OCR Forensic Extraction from ${filename}]\nDetected suspect UPI reference or screenshot metadata. SHA-256 sealed at officer intake.`;
  }

  if (isCsv && extractedText) {
    const importedTxs = parseCsvTransactions(extractedText);
    if (importedTxs.length > 0) {
      c.transactions = [...c.transactions, ...importedTxs];
    }
  }

  const exId = `EX-${String(c.exhibits.length + 1).padStart(3, '0')}`;
  c.exhibits.push({
    id: exId,
    filename,
    type: isCsv ? 'Transaction Ledger CSV' : isImage ? 'Screenshot (SHA-256 + OCR)' : 'Digital Exhibit',
    uploadedAt: new Date().toISOString(),
    sizeBytes: buffer.length,
    sha256: hash,
    extractedText: extractedText.slice(0, 2000),
    ocrConfidence: isImage ? 0.94 : 1.0,
    status: 'SHA-256 Sealed',
  });

  const analysis = runFullAgentPipeline(c, cases, SUSPECT_REGISTRY, HONEYPOT_FEED);
  pipelineCache.set(c.id, analysis);

  appendAudit({
    actor: 'Insp. Karthikeyan S.',
    role: 'Investigating Officer',
    agent: 'Evidence Agent',
    action: 'EXHIBIT_UPLOADED_AND_SEALED',
    caseId: c.id,
    details: `Uploaded & SHA-256 sealed ${filename} as ${exId} (${hash.slice(0, 16)}...)`,
    evidenceRef: exId,
  });

  res.json({
    caseData: c,
    analysis,
    auditLog: auditLog.filter((a) => a.caseId === c.id),
    auditVerification: verifyAuditChain(auditLog, anchoredRootHash),
  });
});

// Re-run all 7 agents on demand
app.post('/api/cases/:id/run-agents', (req, res) => {
  const c = cases.find((item) => item.id === req.params.id);
  if (!c) return res.status(404).json({ error: 'Case not found' });

  const analysis = runFullAgentPipeline(c, cases, SUSPECT_REGISTRY, HONEYPOT_FEED);
  pipelineCache.set(c.id, analysis);

  appendAudit({
    actor: 'Insp. Karthikeyan S.',
    role: 'Investigating Officer',
    agent: 'All 7 Agents',
    action: 'AGENTS_RE_EXECUTED',
    caseId: c.id,
    details: `Executed 7-agent pipeline in ${analysis.executionMs}ms; Verifier status: ${analysis.verifier.status}`,
    evidenceRef: c.exhibits[0]?.id || null,
  });

  res.json({
    caseData: c,
    analysis,
    auditLog: auditLog.filter((a) => a.caseId === c.id),
    auditVerification: verifyAuditChain(auditLog, anchoredRootHash),
  });
});

// Resolve Verifier Agent Flag (Officer Dismiss / Remove Ungrounded Claim)
app.post('/api/cases/:id/resolve-flag', (req, res) => {
  const c = cases.find((item) => item.id === req.params.id);
  if (!c) return res.status(404).json({ error: 'Case not found' });

  const { resolutionNote, actionType } = req.body;
  c.demoHallucinationResolved = true;

  const analysis = runFullAgentPipeline(c, cases, SUSPECT_REGISTRY, HONEYPOT_FEED);
  pipelineCache.set(c.id, analysis);

  appendAudit({
    actor: 'Insp. Karthikeyan S.',
    role: 'Investigating Officer',
    agent: 'Verifier Agent',
    action: actionType === 'REMOVE' ? 'UNGROUNDED_CLAIM_EXCLUDED' : 'VERIFIER_FLAG_RESOLVED',
    caseId: c.id,
    details: resolutionNote || 'Officer excluded ungrounded IMEI claim from Court Case Pack per Verifier Agent check.',
    evidenceRef: 'VERIFIER-GATE',
  });

  res.json({
    caseData: c,
    analysis,
    auditLog: auditLog.filter((a) => a.caseId === c.id),
    auditVerification: verifyAuditChain(auditLog, anchoredRootHash),
  });
});

// Approve Hold Request / Victim Update / Escalate Overdue Request
app.post('/api/cases/:id/action', (req, res) => {
  const c = cases.find((item) => item.id === req.params.id);
  if (!c) return res.status(404).json({ error: 'Case not found' });

  const { action, requestId, note } = req.body;

  if (action === 'APPROVE_HOLD') {
    c.holdApproved = true;
    c.status = 'Hold Dispatched (Proportionate Lien)';
    c.requests = (c.requests || []).map((r) =>
      r.type.includes('Lien') ? { ...r, status: 'Approved & Dispatched by IO', sentAt: new Date().toISOString() } : r
    );
    appendAudit({
      actor: 'Insp. Karthikeyan S.',
      role: 'Investigating Officer',
      agent: 'Drafting Agent',
      action: 'PROPORTIONATE_LIEN_APPROVED',
      caseId: c.id,
      details: note || 'Officer approved and dispatched proportionate BNSS Sec. 106 disputed-amount bank hold request.',
      evidenceRef: 'EX-003',
    });
  } else if (action === 'APPROVE_VICTIM_SMS') {
    c.victimNotified = true;
    appendAudit({
      actor: 'Insp. Karthikeyan S.',
      role: 'Investigating Officer',
      agent: 'Drafting Agent',
      action: 'VICTIM_STATUS_DISPATCHED',
      caseId: c.id,
      details: 'Officer-approved bilingual victim status update sent (zero sensitive details exposed).',
      evidenceRef: null,
    });
  } else if (action === 'ESCALATE_REQUEST' && requestId) {
    c.requests = (c.requests || []).map((r) =>
      r.id === requestId ? { ...r, overdue: false, status: 'Escalated to Nodal Head (BNSS Sec. 94 Reminder)' } : r
    );
    appendAudit({
      actor: 'Insp. Karthikeyan S.',
      role: 'Investigating Officer',
      agent: 'Planner Agent',
      action: 'OVERDUE_REQUEST_ESCALATED',
      caseId: c.id,
      details: `Escalated overdue request ${requestId} to Nodal Compliance Head.`,
      evidenceRef: requestId,
    });
  } else if (action === 'EXPORT_CASE_PACK') {
    appendAudit({
      actor: 'Insp. Karthikeyan S.',
      role: 'Investigating Officer',
      agent: 'Court Pack Exporter',
      action: 'COURT_CASE_PACK_EXPORTED',
      caseId: c.id,
      details: 'Exported Court-Ready Case Pack PDF with SHA-256 register, BSA Sec. 63 certificate, and verified audit chain.',
      evidenceRef: anchoredRootHash.slice(0, 16),
    });
  }

  const analysis = runFullAgentPipeline(c, cases, SUSPECT_REGISTRY, HONEYPOT_FEED);
  pipelineCache.set(c.id, analysis);

  res.json({
    caseData: c,
    analysis,
    auditLog: auditLog.filter((a) => a.caseId === c.id),
    auditVerification: verifyAuditChain(auditLog, anchoredRootHash),
  });
});

// Audit log endpoint + tamper-detection simulation endpoint (for live demo!)
app.get('/api/audit', (req, res) => {
  res.json({
    entries: auditLog,
    anchoredRootHash,
    verification: verifyAuditChain(auditLog, anchoredRootHash),
  });
});

app.post('/api/audit/simulate-tamper', (req, res) => {
  const { reset } = req.body || {};
  if (reset) {
    auditLog = buildInitialAuditLog(cases[0]);
    anchoredRootHash = auditLog[auditLog.length - 1].entryHash;
    const analysis = runFullAgentPipeline(cases[0], cases, SUSPECT_REGISTRY, HONEYPOT_FEED);
    pipelineCache.set(cases[0].id, analysis);
    appendAudit({
      actor: 'System Ledger Guard',
      role: 'Integrity Engine',
      agent: 'Audit Chain',
      action: 'LEDGER_RESTORED',
      caseId: cases[0].id,
      details: 'Restored verified hash-chained ledger from anchored snapshot.',
      evidenceRef: null,
    });
    return res.json({
      tampered: false,
      entries: auditLog,
      anchoredRootHash,
      verification: verifyAuditChain(auditLog, anchoredRootHash),
    });
  }

  // Intentionally alter an earlier audit record's details WITHOUT recomputing hashes to prove tamper detection!
  if (auditLog.length > 0) {
    auditLog[0] = {
      ...auditLog[0],
      details: '[TAMPERED TEST] Disputed amount silently altered from ₹1,45,000 to ₹14,500',
    };
  }

  res.json({
    tampered: true,
    entries: auditLog,
    anchoredRootHash,
    verification: verifyAuditChain(auditLog, anchoredRootHash),
  });
});

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const distDir = path.join(__dirname, '..', 'dist');
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

const PORT = 3001;
app.listen(PORT, () => {
  console.log(`EVIDRA Case Copilot listening on http://localhost:${PORT}`);
});
