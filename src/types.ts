export interface Exhibit {
  id: string;
  filename: string;
  type: string;
  uploadedAt: string;
  sizeBytes: number;
  sha256: string;
  extractedText: string;
  ocrConfidence: number;
  status: string;
  flaggedUrls?: string[];
  integrityVerified?: boolean;
}

export interface Transaction {
  txId: string;
  timestamp: string;
  fromAccount: string;
  fromId: string;
  toAccount: string;
  toId: string;
  toBank: string;
  toUpi: string;
  amount: number;
  channel: string;
  layer: number;
  accountAgeDays: number;
  fanOutCount: number;
  velocityMins: number;
  registryMatch: string | null;
  note: string;
}

export interface ServiceRequest {
  id: string;
  recipient: string;
  type: string;
  targetAccount: string;
  lienAmount: number;
  status: string;
  sentAt: string | null;
  slaHours: number;
  overdue: boolean;
}

export interface CaseSummary {
  id: string;
  firNumber: string;
  district: string;
  station: string;
  victimName: string;
  crimeType: string;
  disputedAmount: number;
  priority: string;
  status: string;
  goldenHourStatus: string;
  syndicateId: string | null;
  syndicateName: string | null;
  languageDetected: string;
  isFeaturedDemo: boolean;
  reportedTime: string;
}

export interface CaseDetail extends CaseSummary {
  ncrpAckNo: string;
  sourceChannel: string;
  investigatingOfficer: string;
  victimPhone: string;
  incidentTime: string;
  rawComplaint: string;
  extractedEntities: {
    phones: string[];
    upis: string[];
    accounts: string[];
    urls: string[];
    devices: string[];
    lawSectionsSuggested: string[];
  };
  exhibits: Exhibit[];
  transactions: Transaction[];
  requests: ServiceRequest[];
  manualBaselineMins: number;
  copilotElapsedSeconds: number;
  demoHallucinationResolved?: boolean;
  holdApproved?: boolean;
  victimNotified?: boolean;
}

export interface AgentClaim {
  id: string;
  agent: string;
  claim: string;
  evidenceId: string | null;
  evidenceSnippet: string;
  status: string;
  verificationStatus?: 'VERIFIED' | 'FLAGGED_BLOCKED';
  blockReason?: string;
}

export interface TrailNode {
  id: string;
  label: string;
  layer: number;
  role: string;
  inflow: number;
  outflow: number;
  bank: string;
  upi: string;
  muleScore: number;
  reasons: string[];
  registryMatch: string | null;
  disputedLienRecommended: number;
}

export interface TrailEdge {
  id: string;
  from: string;
  to: string;
  amount: number;
  channel: string;
  timestamp: string;
  note: string;
}

export interface AgentPipelineResult {
  caseId: string;
  executedAt: string;
  executionMs: number;
  intake: {
    agent: string;
    status: string;
    languageProfile: string;
    detectedCategory: string;
    disputedAmount: number;
    goldenHourPriority: string;
    extractedEntities: {
      phones: string[];
      upis: string[];
      accounts: string[];
      urls: string[];
      lawSectionsSuggested: string[];
    };
    normalizedTranslation: string;
    claims: AgentClaim[];
  };
  evidence: {
    agent: string;
    status: string;
    exhibits: Exhibit[];
    timeline: Array<{
      time: string;
      event: string;
      evidenceId: string;
      hashShort: string;
    }>;
    claims: AgentClaim[];
  };
  moneyTrail: {
    agent: string;
    status: string;
    nodes: TrailNode[];
    edges: TrailEdge[];
    nextHopLeads: Array<{
      account: string;
      bank: string;
      upi: string;
      confidenceScore: number;
      amountAtRisk: number;
      explainableSignals: string[];
      disclaimer: string;
    }>;
    goldenHourHoldQueue: Array<{
      priority: number;
      account: string;
      bank: string;
      upi: string;
      recommendedLienAmount: number;
      rationale: string;
      hcCompliance: string;
    }>;
    claims: AgentClaim[];
  };
  linking: {
    agent: string;
    status: string;
    syndicateLabel: string;
    linkedCases: Array<{
      caseId: string;
      firNumber: string;
      district: string;
      disputedAmount: number;
      crimeType: string;
      reasons: string[];
    }>;
    sharedDistricts: string[];
    registryHits: RegistryEntry[];
    honeypotHits: HoneypotEntry[];
    totalSyndicateExposure: number;
    claims: AgentClaim[];
  };
  drafting: {
    agent: string;
    status: string;
    drafts: {
      bankHoldDraft: string;
      telecomRequestDraft: string;
      bsaCertificateDraft: string;
      victimUpdateDraft: string;
    };
    claims: AgentClaim[];
  };
  verifier: {
    agent: string;
    status: 'ACTION_REQUIRED' | 'PASSED';
    verifiedCount: number;
    flaggedCount: number;
    exportBlocked: boolean;
    verifiedClaims: AgentClaim[];
    flaggedClaims: AgentClaim[];
  };
  planner: {
    agent: string;
    status: string;
    tasks: Array<{
      id: string;
      priority: string;
      title: string;
      detail: string;
      owner: string;
      status: string;
    }>;
  };
}

export interface AuditEntry {
  index: number;
  prevHash: string;
  timestamp: string;
  actor: string;
  role: string;
  agent: string;
  action: string;
  caseId: string;
  details: string;
  evidenceRef: string | null;
  entryHash: string;
}

export interface AuditVerification {
  valid: boolean;
  checkedCount: number;
  brokenAt: number | null;
  reason: string;
  computedRoot: string;
  anchoredRoot: string;
  anchorMatches: boolean;
}

export interface RegistryEntry {
  id: string;
  identifierType: string;
  identifier: string;
  bankName: string;
  upiId: string;
  riskTier: string;
  flaggedBy: string;
  linkedDistricts: string[];
  totalFlaggedAmount: number;
  lastSeen: string;
}

export interface HoneypotEntry {
  id: string;
  timestamp: string;
  decoyPersona: string;
  scamChannel: string;
  capturedPhone: string;
  capturedUpi: string;
  capturedUrl: string;
  scriptSnippet: string;
  matchedSyndicate: string;
  authorization: string;
}
