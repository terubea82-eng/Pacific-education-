"use strict";

const ALLOWED_CLASS_ROLES = new Set(["student", "teacher"]);

function evaluateClassAccess({ uid, classId, account, membership, requestedRole }) {
  if (typeof uid !== "string" || uid.length === 0 || uid.length > 128 || uid.includes("/")) {
    return { allowed: false, reason: "INVALID_AUTHENTICATED_UID" };
  }
  if (typeof classId !== "string" || classId.length === 0 || classId.length > 128 || classId.includes("/")) {
    return { allowed: false, reason: "INVALID_CLASS_ID" };
  }
  if (!account || account.status !== "ACTIVE") {
    return { allowed: false, reason: "ACCOUNT_NOT_ACTIVE" };
  }
  if (!membership || membership.active !== true) {
    return { allowed: false, reason: "CLASS_MEMBERSHIP_NOT_ACTIVE" };
  }
  if (!ALLOWED_CLASS_ROLES.has(membership.role)) {
    return { allowed: false, reason: "CLASS_ROLE_NOT_ALLOWED" };
  }
  if (requestedRole !== undefined && requestedRole !== membership.role) {
    return { allowed: false, reason: "REQUESTED_ROLE_MISMATCH" };
  }
  return { allowed: true, reason: "AUTHORIZED", role: membership.role };
}

module.exports = { evaluateClassAccess };
