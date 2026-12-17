"use strict";

const MAX_BACKUP_KEYS = 50;
const KEY_PATTERN = /^pacedu[A-Za-z0-9:_-]{1,120}$/;

/*
 * This authorization decision consumes Firebase Auth custom claims only.
 * Claims must be assigned by a trusted Admin SDK process; no client API in
 * this repository can grant them. The callable endpoint never accepts keys
 * from request.data.
 */
function authorizeEvidenceBackup(auth) {
  if (!auth || typeof auth.uid !== "string" || !auth.uid) {
    return { authorized: false, reason: "UNAUTHENTICATED" };
  }

  const token = auth.token || {};
  if (token.role !== "owner" || token.paceduEvidenceBackup !== true) {
    return { authorized: false, reason: "BACKUP_SCOPE_NOT_GRANTED" };
  }

  const keys = token.paceduEvidenceBackupKeys;
  if (!Array.isArray(keys) || keys.length === 0 || keys.length > MAX_BACKUP_KEYS ||
      keys.some((key) => typeof key !== "string" || !KEY_PATTERN.test(key)) ||
      new Set(keys).size !== keys.length) {
    return { authorized: false, reason: "BACKUP_KEY_CLAIM_INVALID" };
  }

  return {
    authorized: true,
    scopes: ["evidence:backup"],
    keys: keys.slice().sort(),
  };
}

module.exports = { authorizeEvidenceBackup, MAX_BACKUP_KEYS };
