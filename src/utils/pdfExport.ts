import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import type { AgentPipelineResult, AuditEntry, AuditVerification, CaseDetail } from '../types';

export function exportCourtCasePackPDF(
  caseData: CaseDetail,
  analysis: AgentPipelineResult,
  auditLog: AuditEntry[],
  auditVerification: AuditVerification,
  editedDrafts?: {
    bankHoldDraft: string;
    bsaCertificateDraft: string;
  }
) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();

  // Official Police Dossier Header
  doc.setFillColor(9, 21, 43);
  doc.rect(0, 0, pageWidth, 28, 'F');
  doc.setFillColor(198, 146, 20);
  doc.rect(0, 28, pageWidth, 1.5, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text('TAMIL NADU POLICE — CYBER CRIME WING (TN-S4C)', 14, 11);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text('EVIDRA CASE COPILOT | COURT-READY DIGITAL EVIDENCE & INVESTIGATION PACK', 14, 18);
  doc.setFontSize(8.5);
  doc.text(`FIR / Ref: ${caseData.firNumber}  |  Generated: ${new Date().toISOString()}  |  IO: ${caseData.investigatingOfficer}`, 14, 24);

  let y = 36;

  // Section 1: Case Metadata
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('1. CASE SUMMARY & STATUTORY CLASSIFICATION', 14, y);
  y += 3;

  autoTable(doc, {
    startY: y,
    theme: 'grid',
    headStyles: { fillColor: [15, 30, 56], textColor: 255, fontSize: 8.5 },
    bodyStyles: { fontSize: 8.5, textColor: [30, 41, 59] },
    head: [['Field', 'Particulars', 'Field', 'Particulars']],
    body: [
      ['Case ID', caseData.id, 'FIR / e-Zero FIR', caseData.firNumber],
      ['Police Station', caseData.station, 'NCRP Ack No.', caseData.ncrpAckNo],
      ['Victim', caseData.victimName, 'Disputed Amount', `INR ${caseData.disputedAmount.toLocaleString('en-IN')}`],
      ['Crime Category', analysis.intake.detectedCategory, 'Verifier Gate', `${analysis.verifier.status} (${analysis.verifier.verifiedCount} verified, ${analysis.verifier.flaggedCount} flagged)`],
      ['Suggested Law Sections', analysis.intake.extractedEntities.lawSectionsSuggested.join('; '), 'Audit Chain Status', auditVerification.valid ? `VERIFIED (${auditVerification.checkedCount} blocks)` : 'WARNING'],
    ],
  });

  y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 8;

  // Section 2: Evidence Register with SHA-256
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('2. DIGITAL EVIDENCE REGISTER (SHA-256 SEALED EXHIBITS)', 14, y);
  y += 3;

  autoTable(doc, {
    startY: y,
    theme: 'striped',
    headStyles: { fillColor: [15, 30, 56], textColor: 255, fontSize: 8 },
    bodyStyles: { fontSize: 7.5, font: 'courier' },
    head: [['Exhibit ID', 'File Name', 'Type', 'SHA-256 Cryptographic Hash']],
    body: analysis.evidence.exhibits.map((ex) => [ex.id, ex.filename, ex.type, ex.sha256]),
  });

  y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 8;

  // Section 3: Evidence-Linked Chronological Timeline
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('3. EVIDENCE-LINKED CHRONOLOGICAL TIMELINE', 14, y);
  y += 3;

  autoTable(doc, {
    startY: y,
    theme: 'grid',
    headStyles: { fillColor: [15, 30, 56], textColor: 255, fontSize: 8 },
    bodyStyles: { fontSize: 8 },
    head: [['Timestamp', 'Event Description', 'Source Exhibit', 'Hash Prefix']],
    body: analysis.evidence.timeline.map((t) => [
      t.time.replace('T', ' ').slice(0, 19),
      t.event,
      t.evidenceId,
      t.hashShort,
    ]),
  });

  y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 8;

  // Section 4: Money Trail & Proportionate Lien Queue
  if (y > 230) {
    doc.addPage();
    y = 18;
  }
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('4. FUND-FLOW TRAIL & PROPORTIONATE HOLD RECOMMENDATIONS', 14, y);
  y += 3;

  autoTable(doc, {
    startY: y,
    theme: 'grid',
    headStyles: { fillColor: [15, 30, 56], textColor: 255, fontSize: 8 },
    bodyStyles: { fontSize: 8 },
    head: [['Priority', 'Account / Bank', 'Recommended Lien', 'Explainable Signals']],
    body: analysis.moneyTrail.goldenHourHoldQueue.map((h) => [
      `#${h.priority}`,
      `${h.account} (${h.bank})`,
      `INR ${h.recommendedLienAmount.toLocaleString('en-IN')}`,
      h.rationale,
    ]),
  });

  y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 8;

  // Section 5: Cross-Case Syndicate Intelligence
  if (y > 235) {
    doc.addPage();
    y = 18;
  }
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text(`5. CROSS-CASE INTELLIGENCE (${analysis.linking.syndicateLabel.toUpperCase()})`, 14, y);
  y += 3;

  autoTable(doc, {
    startY: y,
    theme: 'grid',
    headStyles: { fillColor: [15, 30, 56], textColor: 255, fontSize: 8 },
    bodyStyles: { fontSize: 8 },
    head: [['Linked FIR', 'District', 'Amount', 'Matching Indicators']],
    body:
      analysis.linking.linkedCases.length > 0
        ? analysis.linking.linkedCases.map((lc) => [
            lc.firNumber,
            lc.district,
            `INR ${lc.disputedAmount.toLocaleString('en-IN')}`,
            lc.reasons.join('; '),
          ])
        : [['None', caseData.district, '-', 'No cross-case overlaps detected']],
  });

  // Page 2+: Statutory Drafts (Hold Request + BSA Sec 63 Certificate)
  doc.addPage();
  doc.setFillColor(9, 21, 43);
  doc.rect(0, 0, pageWidth, 14, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text('ANNEXURE A — STATUTORY DRAFTS (OFFICER REVIEWED)', 14, 9);

  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text('A1. Proportionate Disputed-Amount Bank Hold Request (BNSS Sec. 106 / 94)', 14, 24);

  doc.setFont('courier', 'normal');
  doc.setFontSize(8);
  const holdText = editedDrafts?.bankHoldDraft || analysis.drafting.drafts.bankHoldDraft;
  const holdLines = doc.splitTextToSize(holdText, pageWidth - 28);
  doc.text(holdLines, 14, 30);

  let certY = 30 + holdLines.length * 3.8 + 10;
  if (certY > 210) {
    doc.addPage();
    certY = 20;
  }

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text('A2. Electronic Evidence Certificate Draft (BSA Section 63)', 14, certY);
  doc.setFont('courier', 'normal');
  doc.setFontSize(8);
  const bsaText = editedDrafts?.bsaCertificateDraft || analysis.drafting.drafts.bsaCertificateDraft;
  const bsaLines = doc.splitTextToSize(bsaText, pageWidth - 28);
  doc.text(bsaLines, 14, certY + 6);

  // Final Section: Tamper-Evident Audit Log
  doc.addPage();
  doc.setFillColor(9, 21, 43);
  doc.rect(0, 0, pageWidth, 14, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text('ANNEXURE B — HASH-CHAINED TAMPER-EVIDENT AUDIT LOG', 14, 9);

  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.text(`Anchored Ledger Root Hash: ${auditVerification.anchoredRoot}`, 14, 22);
  doc.text(`Chain Verification Status: ${auditVerification.valid ? 'VALID — ZERO TAMPERING DETECTED' : 'FAILED'} (${auditVerification.checkedCount} entries checked)`, 14, 27);

  autoTable(doc, {
    startY: 32,
    theme: 'striped',
    headStyles: { fillColor: [15, 30, 56], textColor: 255, fontSize: 7.5 },
    bodyStyles: { fontSize: 7, font: 'courier' },
    head: [['#', 'Timestamp', 'Actor / Agent', 'Action', 'Entry Hash (Prefix)']],
    body: auditLog.map((a) => [
      String(a.index),
      a.timestamp.replace('T', ' ').slice(0, 19),
      `${a.actor} (${a.agent})`,
      a.action,
      a.entryHash.slice(0, 20) + '...',
    ]),
  });

  doc.save(`EVIDRA_Court_Case_Pack_${caseData.firNumber}.pdf`);
}
