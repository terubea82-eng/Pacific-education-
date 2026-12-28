"use strict";

const ALLOWED_ROLES = new Set(["student", "teacher"]);
const ALLOWED_ACCOUNT_STATUSES = new Set(["ACTIVE", "SUSPENDED"]);

function fail(HttpsError, code, message) {
  throw new HttpsError(code, message);
}

function requireAdmin(request, HttpsError) {
  if (!request || !request.auth || typeof request.auth.uid !== "string" ||
      request.auth.uid.length === 0 || request.auth.uid.length > 128 ||
      request.auth.uid.includes("/")) {
    fail(HttpsError, "unauthenticated", "A valid authenticated administrator is required.");
  }
  if (!request.auth.token || request.auth.token.paceduAdmin !== true) {
    fail(HttpsError, "permission-denied", "Trusted PacEdu administrator access is required.");
  }
  return request.auth.uid;
}

function validateCommon(data, HttpsError) {
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    fail(HttpsError, "invalid-argument", "A valid operation payload is required.");
  }
  const { requestId, reason } = data;
  if (typeof requestId !== "string" || !/^[A-Za-z0-9_-]{8,128}$/.test(requestId)) {
    fail(HttpsError, "invalid-argument", "A valid unique requestId is required.");
  }
  if (typeof reason !== "string" || reason.trim().length < 10 || reason.length > 500) {
    fail(HttpsError, "invalid-argument", "A reason of 10 to 500 characters is required.");
  }
}

function validateTarget(uid, actorUid, HttpsError) {
  if (typeof uid !== "string" || uid.length === 0 || uid.length > 128 || uid.includes("/")) {
    fail(HttpsError, "invalid-argument", "A valid target UID is required.");
  }
  if (uid === actorUid) {
    fail(HttpsError, "failed-precondition", "Administrators cannot change their own account or membership.");
  }
}

function createAccountLifecycleHandlers({ db, authAdmin, HttpsError, serverTimestamp }) {
  if (!db || typeof db.doc !== "function" || typeof db.runTransaction !== "function" ||
      !authAdmin || typeof authAdmin.getUser !== "function" ||
      typeof HttpsError !== "function" || typeof serverTimestamp !== "function") {
    throw new TypeError("db, authAdmin, HttpsError and serverTimestamp dependencies are required.");
  }

  async function commitOperation({ actorUid, requestId, operation, targetUid, classId, payload, mutate }) {
    const operationRef = db.doc(`adminOperations/${requestId}`);
    const auditRef = db.doc(`securityAuditEvents/${requestId}`);
    const fingerprint = JSON.stringify({ actorUid, operation, targetUid, classId: classId || null, payload });
    return db.runTransaction(async (transaction) => {
      const prior = await transaction.get(operationRef);
      if (prior.exists) {
        const previous = prior.data();
        if (previous.fingerprint !== fingerprint) {
          fail(HttpsError, "already-exists", "requestId has already been used for a different operation.");
        }
        return { success: true, replayed: true, requestId };
      }

      const result = await mutate(transaction);
      const now = serverTimestamp();
      transaction.create(auditRef, {
        actorUid,
        action: operation,
        targetUid,
        ...(classId ? { classId } : {}),
        reason: payload.reason.trim(),
        outcome: "SUCCESS",
        requestId,
        createdAt: now,
      });
      transaction.create(operationRef, {
        actorUid,
        action: operation,
        targetUid,
        ...(classId ? { classId } : {}),
        fingerprint,
        createdAt: now,
      });
      return { success: true, replayed: false, requestId, ...result };
    });
  }

  async function provisionMembership(request) {
    const actorUid = requireAdmin(request, HttpsError);
    const data = request.data || {};
    validateCommon(data, HttpsError);
    validateTarget(data.targetUid, actorUid, HttpsError);
    if (typeof data.classId !== "string" || data.classId.length === 0 ||
        data.classId.length > 128 || data.classId.includes("/")) {
      fail(HttpsError, "invalid-argument", "A valid classId is required.");
    }
    if (!ALLOWED_ROLES.has(data.role)) {
      fail(HttpsError, "invalid-argument", "Only student or teacher membership can be provisioned.");
    }

    try {
      await authAdmin.getUser(data.targetUid);
    } catch (error) {
      if (error && error.code === "auth/user-not-found") {
        fail(HttpsError, "not-found", "The target must be an existing Firebase Authentication user.");
      }
      fail(HttpsError, "internal", "Firebase Authentication could not verify the target identity.");
    }

    return commitOperation({
      actorUid,
      requestId: data.requestId,
      operation: "PROVISION_CLASS_MEMBERSHIP",
      targetUid: data.targetUid,
      classId: data.classId,
      payload: { role: data.role, reason: data.reason },
      mutate: async (transaction) => {
        const accountRef = db.doc(`accounts/${data.targetUid}`);
        const membershipRef = db.doc(`classes/${data.classId}/members/${data.targetUid}`);
        const [accountSnapshot, membershipSnapshot] = await Promise.all([
          transaction.get(accountRef),
          transaction.get(membershipRef),
        ]);
        if (membershipSnapshot.exists) {
          fail(HttpsError, "already-exists", "A membership record already exists; use a reviewed lifecycle operation.");
        }
        if (accountSnapshot.exists && accountSnapshot.data().status !== "ACTIVE") {
          fail(HttpsError, "failed-precondition", "A non-active account cannot receive a new membership.");
        }
        const now = serverTimestamp();
        if (!accountSnapshot.exists) {
          transaction.create(accountRef, {
            status: "ACTIVE",
            createdBy: actorUid,
            createdAt: now,
            updatedAt: now,
          });
        }
        transaction.create(membershipRef, {
          role: data.role,
          active: true,
          provisionedBy: actorUid,
          provisionedAt: now,
          updatedAt: now,
        });
        return { targetUid: data.targetUid, classId: data.classId, role: data.role };
      },
    });
  }

  async function reconcileLegacyAccount(request) {
    const actorUid = requireAdmin(request, HttpsError);
    const data = request.data || {};
    validateCommon(data, HttpsError);
    validateTarget(data.targetUid, actorUid, HttpsError);
    if (typeof data.classId !== "string" || data.classId.length === 0 ||
        data.classId.length > 128 || data.classId.includes("/")) {
      fail(HttpsError, "invalid-argument", "A valid classId is required.");
    }

    try {
      await authAdmin.getUser(data.targetUid);
    } catch (error) {
      if (error && error.code === "auth/user-not-found") {
        fail(HttpsError, "not-found", "The target must be an existing Firebase Authentication user.");
      }
      fail(HttpsError, "internal", "Firebase Authentication could not verify the target identity.");
    }

    return commitOperation({
      actorUid,
      requestId: data.requestId,
      operation: "RECONCILE_LEGACY_ACCOUNT",
      targetUid: data.targetUid,
      classId: data.classId,
      payload: { reason: data.reason },
      mutate: async (transaction) => {
        const accountRef = db.doc(`accounts/${data.targetUid}`);
        const membershipRef = db.doc(`classes/${data.classId}/members/${data.targetUid}`);
        const [accountSnapshot, membershipSnapshot] = await Promise.all([
          transaction.get(accountRef),
          transaction.get(membershipRef),
        ]);
        if (accountSnapshot.exists) {
          fail(HttpsError, "already-exists", "An account record already exists; reconciliation is not applicable.");
        }
        if (!membershipSnapshot.exists || membershipSnapshot.data().active !== true ||
            !ALLOWED_ROLES.has(membershipSnapshot.data().role)) {
          fail(HttpsError, "failed-precondition", "An existing active server-managed student or teacher membership is required.");
        }
        const now = serverTimestamp();
        transaction.create(accountRef, {
          status: "ACTIVE",
          createdBy: actorUid,
          createdAt: now,
          updatedAt: now,
          reconciledFromLegacyMembership: true,
          reconciliationClassId: data.classId,
        });
        return { targetUid: data.targetUid, classId: data.classId, status: "ACTIVE" };
      },
    });
  }

  async function setAccountStatus(request) {
    const actorUid = requireAdmin(request, HttpsError);
    const data = request.data || {};
    validateCommon(data, HttpsError);
    validateTarget(data.targetUid, actorUid, HttpsError);
    if (!ALLOWED_ACCOUNT_STATUSES.has(data.status)) {
      fail(HttpsError, "invalid-argument", "Account status must be ACTIVE or SUSPENDED.");
    }

    return commitOperation({
      actorUid,
      requestId: data.requestId,
      operation: data.status === "SUSPENDED" ? "SUSPEND_ACCOUNT" : "REACTIVATE_ACCOUNT",
      targetUid: data.targetUid,
      payload: { status: data.status, reason: data.reason },
      mutate: async (transaction) => {
        const accountRef = db.doc(`accounts/${data.targetUid}`);
        const accountSnapshot = await transaction.get(accountRef);
        if (!accountSnapshot.exists) {
          fail(HttpsError, "not-found", "The target account does not exist.");
        }
        if (accountSnapshot.data().status === data.status) {
          fail(HttpsError, "failed-precondition", "The account already has the requested status.");
        }
        transaction.update(accountRef, {
          status: data.status,
          statusChangedBy: actorUid,
          statusChangedAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        return { targetUid: data.targetUid, status: data.status };
      },
    });
  }

  async function revokeMembership(request) {
    const actorUid = requireAdmin(request, HttpsError);
    const data = request.data || {};
    validateCommon(data, HttpsError);
    validateTarget(data.targetUid, actorUid, HttpsError);
    if (typeof data.classId !== "string" || data.classId.length === 0 ||
        data.classId.length > 128 || data.classId.includes("/")) {
      fail(HttpsError, "invalid-argument", "A valid classId is required.");
    }

    return commitOperation({
      actorUid,
      requestId: data.requestId,
      operation: "REVOKE_CLASS_MEMBERSHIP",
      targetUid: data.targetUid,
      classId: data.classId,
      payload: { reason: data.reason },
      mutate: async (transaction) => {
        const membershipRef = db.doc(`classes/${data.classId}/members/${data.targetUid}`);
        const membershipSnapshot = await transaction.get(membershipRef);
        if (!membershipSnapshot.exists || membershipSnapshot.data().active !== true) {
          fail(HttpsError, "not-found", "An active membership was not found.");
        }
        transaction.update(membershipRef, {
          active: false,
          revokedBy: actorUid,
          revokedAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        return { targetUid: data.targetUid, classId: data.classId, revoked: true };
      },
    });
  }

  return { provisionMembership, reconcileLegacyAccount, setAccountStatus, revokeMembership };
}

module.exports = { createAccountLifecycleHandlers };
