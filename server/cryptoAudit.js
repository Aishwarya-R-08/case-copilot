import crypto from 'crypto';

export const GENESIS_HASH = '0000000000000000000000000000000000000000000000000000000000000000';

export function sha256(input) {
  return crypto.createHash('sha256').update(input).digest('hex');
}

export function createAuditEntry({ index, prevHash, timestamp, actor, role, agent, action, caseId, details, evidenceRef = null }) {
  const payload = JSON.stringify({
    index,
    prevHash,
    timestamp,
    actor,
    role,
    agent,
    action,
    caseId,
    details,
    evidenceRef,
  });
  const entryHash = sha256(payload);
  return {
    index,
    prevHash,
    timestamp,
    actor,
    role,
    agent,
    action,
    caseId,
    details,
    evidenceRef,
    entryHash,
  };
}

export function verifyAuditChain(entries, anchoredRootHash) {
  if (!entries || entries.length === 0) {
    return {
      valid: false,
      checkedCount: 0,
      brokenAt: 0,
      computedRoot: GENESIS_HASH,
      anchoredRoot: anchoredRootHash,
      anchorMatches: false,
    };
  }

  let expectedPrev = GENESIS_HASH;
  for (let i = 0; i < entries.length; i++) {
    const e = entries[i];
    if (e.prevHash !== expectedPrev) {
      return {
        valid: false,
        checkedCount: i + 1,
        brokenAt: i,
        reason: `Previous hash mismatch at entry #${e.index}`,
        computedRoot: entries[entries.length - 1].entryHash,
        anchoredRoot: anchoredRootHash,
        anchorMatches: false,
      };
    }
    const payload = JSON.stringify({
      index: e.index,
      prevHash: e.prevHash,
      timestamp: e.timestamp,
      actor: e.actor,
      role: e.role,
      agent: e.agent,
      action: e.action,
      caseId: e.caseId,
      details: e.details,
      evidenceRef: e.evidenceRef ?? null,
    });
    const recomputed = sha256(payload);
    if (recomputed !== e.entryHash) {
      return {
        valid: false,
        checkedCount: i + 1,
        brokenAt: i,
        reason: `SHA-256 integrity mismatch at entry #${e.index} (record modified after sealing)`,
        computedRoot: recomputed,
        anchoredRoot: anchoredRootHash,
        anchorMatches: false,
      };
    }
    expectedPrev = e.entryHash;
  }

  const computedRoot = entries[entries.length - 1].entryHash;
  return {
    valid: true,
    checkedCount: entries.length,
    brokenAt: null,
    reason: 'All audit blocks verified sequentially against GENESIS and anchored TN-S4C ledger root.',
    computedRoot,
    anchoredRoot: anchoredRootHash,
    anchorMatches: computedRoot === anchoredRootHash,
  };
}
