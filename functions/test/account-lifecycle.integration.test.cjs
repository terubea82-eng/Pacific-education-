"use strict";

const { after, before, test } = require("node:test");
const assert = require("node:assert/strict");
const { initializeApp, deleteApp } = require("firebase-admin/app");
const { getFirestore, FieldValue } = require("firebase-admin/firestore");
const { HttpsError } = require("firebase-functions/v2/https");
const { createAccountLifecycleHandlers } = require("../account-lifecycle-service");

const projectId = "demo-pacedu-auth";
const appName = "pacedu-account-lifecycle-emulator";
let app;
let db;
let handlers;
const knownAuthUsers = new Set();
let authFailure = null;

before(async () => {
  assert.ok(process.env.FIRESTORE_EMULATOR_HOST, "Firestore emulator must be running; do not run this test against production.");
  app = initializeApp({ projectId }, appName);
  db = getFirestore(app);
  handlers = createAccountLifecycleHandlers({
    db,
    authAdmin: {
      getUser: async (uid) => {
        if (authFailure) throw authFailure;
        if (!knownAuthUsers.has(uid)) {
          const error = new Error("auth user not found");
          error.code = "auth/user-not-found";
          throw error;
        }
        return { uid };
      },
    },
    HttpsError,
    serverTimestamp: () => FieldValue.serverTimestamp(),
  });
});

after(async () => {
  if (db) {
    await db.recursiveDelete(db.collection("accounts"));
    await db.recursiveDelete(db.collection("classes"));
    await db.recursiveDelete(db.collection("adminOperations"));
    await db.recursiveDelete(db.collection("securityAuditEvents"));
  }
  if (app) await deleteApp(app);
  knownAuthUsers.clear();
});

function adminRequest(data, uid = "synthetic-admin") {
  return { auth: { uid, token: { paceduAdmin: true } }, data };
}

function learnerRequest(data) {
  return { auth: { uid: "synthetic-learner", token: {} }, data };
}

function payload(overrides = {}) {
  return {
    targetUid: "synthetic-learner",
    classId: "synthetic-class",
    role: "student",
    requestId: "request_0001",
    reason: "Approved learner enrolment after identity review.",
    ...overrides,
  };
}

test("only a trusted administrator can provision a membership", async () => {
  await assert.rejects(
    handlers.provisionMembership(learnerRequest(payload())),
    (error) => error instanceof HttpsError && error.code === "permission-denied"
  );
  assert.equal((await db.doc("accounts/synthetic-learner").get()).exists, false);
});

test("provisioning requires an existing Firebase Authentication identity", async () => {
  await assert.rejects(
    handlers.provisionMembership(adminRequest(payload())),
    (error) => error instanceof HttpsError && error.code === "not-found"
  );
  assert.equal((await db.doc("accounts/synthetic-learner").get()).exists, false);
});

test("transient Firebase Authentication failures return internal and create no records", async () => {
  const targetUid = "synthetic-transient-learner";
  const requestId = "request_transient_01";
  const error = new Error("temporary Authentication service outage");
  error.code = "auth/internal-error";
  authFailure = error;

  try {
    await assert.rejects(
      handlers.provisionMembership(adminRequest(payload({ targetUid, requestId }))),
      (caught) => caught instanceof HttpsError && caught.code === "internal"
    );
    assert.equal((await db.doc(`accounts/${targetUid}`).get()).exists, false);
    assert.equal((await db.doc(`classes/synthetic-class/members/${targetUid}`).get()).exists, false);
    assert.equal((await db.doc(`adminOperations/${requestId}`).get()).exists, false);
    assert.equal((await db.doc(`securityAuditEvents/${requestId}`).get()).exists, false);
  } finally {
    authFailure = null;
  }
});

test("provisioning atomically creates active account, membership, idempotency record and audit event", async () => {
  knownAuthUsers.add("synthetic-learner");
  const result = await handlers.provisionMembership(adminRequest(payload()));
  assert.equal(result.success, true);
  assert.equal(result.replayed, false);
  assert.equal((await db.doc("accounts/synthetic-learner").get()).data().status, "ACTIVE");
  const member = (await db.doc("classes/synthetic-class/members/synthetic-learner").get()).data();
  assert.equal(member.role, "student");
  assert.equal(member.active, true);
  const audit = (await db.doc("securityAuditEvents/request_0001").get()).data();
  assert.equal(audit.action, "PROVISION_CLASS_MEMBERSHIP");
  assert.equal(audit.outcome, "SUCCESS");
  assert.equal((await db.doc("adminOperations/request_0001").get()).exists, true);
});

test("identical request IDs replay safely and conflicting reuse is rejected", async () => {
  const replay = await handlers.provisionMembership(adminRequest(payload()));
  assert.equal(replay.replayed, true);
  await assert.rejects(
    handlers.provisionMembership(adminRequest(payload(), "different-synthetic-admin")),
    (error) => error instanceof HttpsError && error.code === "already-exists"
  );
  await assert.rejects(
    handlers.provisionMembership(adminRequest(payload({ role: "teacher" }))),
    (error) => error instanceof HttpsError && error.code === "already-exists"
  );
  const audit = await db.collection("securityAuditEvents").where("targetUid", "==", "synthetic-learner").get();
  assert.equal(audit.size, 1);
});

test("legacy reconciliation creates an account only for an existing authenticated user with active membership", async () => {
  knownAuthUsers.add("synthetic-legacy-learner");
  await db.doc("classes/synthetic-class/members/synthetic-legacy-learner").set({
    role: "student",
    active: true,
    legacyRecord: true,
  });

  const result = await handlers.reconcileLegacyAccount(adminRequest(payload({
    targetUid: "synthetic-legacy-learner",
    requestId: "request_legacy_01",
    reason: "Verified existing learner identity and active legacy membership.",
  })));
  assert.equal(result.success, true);
  assert.equal(result.status, "ACTIVE");
  const account = (await db.doc("accounts/synthetic-legacy-learner").get()).data();
  assert.equal(account.status, "ACTIVE");
  assert.equal(account.reconciledFromLegacyMembership, true);
  assert.equal(account.reconciliationClassId, "synthetic-class");
  const membership = (await db.doc("classes/synthetic-class/members/synthetic-legacy-learner").get()).data();
  assert.equal(membership.active, true);
  assert.equal(membership.role, "student");
  const audit = (await db.doc("securityAuditEvents/request_legacy_01").get()).data();
  assert.equal(audit.action, "RECONCILE_LEGACY_ACCOUNT");
  assert.equal(audit.outcome, "SUCCESS");
});

test("legacy reconciliation replays the same request idempotently and rejects conflicting reuse", async () => {
  knownAuthUsers.add("synthetic-replay-learner");
  await db.doc("classes/synthetic-class/members/synthetic-replay-learner").set({
    role: "teacher",
    active: true,
    legacyRecord: true,
  });
  const request = adminRequest(payload({
    targetUid: "synthetic-replay-learner",
    requestId: "request_legacy_replay_01",
    reason: "Approved reconciliation after manual identity verification.",
  }));
  const first = await handlers.reconcileLegacyAccount(request);
  const replay = await handlers.reconcileLegacyAccount(request);
  assert.equal(first.replayed, false);
  assert.equal(replay.replayed, true);
  assert.equal((await db.collection("securityAuditEvents").where("targetUid", "==", "synthetic-replay-learner").get()).size, 1);
  assert.equal((await db.collection("adminOperations").where("targetUid", "==", "synthetic-replay-learner").get()).size, 1);
  const account = (await db.doc("accounts/synthetic-replay-learner").get()).data();
  assert.equal(account.status, "ACTIVE");
  assert.equal(account.reconciliationClassId, "synthetic-class");
  await assert.rejects(
    handlers.reconcileLegacyAccount(adminRequest(payload({
      targetUid: "synthetic-replay-learner",
      requestId: "request_legacy_replay_01",
      reason: "Conflicting reuse of the same operation identifier.",
    }))),
    (error) => error instanceof HttpsError && error.code === "already-exists"
  );
  assert.equal((await db.collection("securityAuditEvents").where("targetUid", "==", "synthetic-replay-learner").get()).size, 1);
});

test("legacy reconciliation rejects missing or inactive memberships without creating accounts", async () => {
  knownAuthUsers.add("synthetic-no-membership");
  await assert.rejects(
    handlers.reconcileLegacyAccount(adminRequest(payload({
      targetUid: "synthetic-no-membership",
      requestId: "request_legacy_02",
      reason: "Attempt to reconcile an account without a membership.",
    }))),
    (error) => error instanceof HttpsError && error.code === "failed-precondition"
  );
  assert.equal((await db.doc("accounts/synthetic-no-membership").get()).exists, false);

  knownAuthUsers.add("synthetic-inactive-member");
  await db.doc("classes/synthetic-class/members/synthetic-inactive-member").set({
    role: "student",
    active: false,
  });
  await assert.rejects(
    handlers.reconcileLegacyAccount(adminRequest(payload({
      targetUid: "synthetic-inactive-member",
      requestId: "request_legacy_03",
      reason: "Attempt to reconcile an inactive legacy membership.",
    }))),
    (error) => error instanceof HttpsError && error.code === "failed-precondition"
  );
  assert.equal((await db.doc("accounts/synthetic-inactive-member").get()).exists, false);
});

test("legacy reconciliation rejects existing accounts and unknown authentication identities", async () => {
  await db.doc("accounts/synthetic-existing-account").set({ status: "ACTIVE" });
  await db.doc("classes/synthetic-class/members/synthetic-existing-account").set({
    role: "student",
    active: true,
  });
  knownAuthUsers.add("synthetic-existing-account");
  await assert.rejects(
    handlers.reconcileLegacyAccount(adminRequest(payload({
      targetUid: "synthetic-existing-account",
      requestId: "request_legacy_04",
      reason: "Attempt to reconcile an account that already exists.",
    }))),
    (error) => error instanceof HttpsError && error.code === "already-exists"
  );

  await assert.rejects(
    handlers.reconcileLegacyAccount(adminRequest(payload({
      targetUid: "synthetic-unknown-auth",
      requestId: "request_legacy_05",
      reason: "Attempt to reconcile an unknown authentication identity.",
    }))),
    (error) => error instanceof HttpsError && error.code === "not-found"
  );
  assert.equal((await db.doc("accounts/synthetic-unknown-auth").get()).exists, false);
});

test("account suspension and reactivation are audited and update server authority", async () => {
  const suspended = await handlers.setAccountStatus(adminRequest(payload({
    requestId: "request_suspend_01",
    status: "SUSPENDED",
  })));
  assert.equal(suspended.status, "SUSPENDED");
  assert.equal((await db.doc("accounts/synthetic-learner").get()).data().status, "SUSPENDED");
  assert.equal((await db.doc("securityAuditEvents/request_suspend_01").get()).data().action, "SUSPEND_ACCOUNT");

  const reactivated = await handlers.setAccountStatus(adminRequest(payload({
    requestId: "request_reactivate_01",
    status: "ACTIVE",
  })));
  assert.equal(reactivated.status, "ACTIVE");
  assert.equal((await db.doc("accounts/synthetic-learner").get()).data().status, "ACTIVE");
});

test("membership revocation is audited and prevents future class access", async () => {
  const result = await handlers.revokeMembership(adminRequest(payload({
    requestId: "request_revoke_01",
  })));
  assert.equal(result.revoked, true);
  const membership = (await db.doc("classes/synthetic-class/members/synthetic-learner").get()).data();
  assert.equal(membership.active, false);
  assert.equal((await db.doc("securityAuditEvents/request_revoke_01").get()).data().action, "REVOKE_CLASS_MEMBERSHIP");
});

test("administrators cannot change their own account or membership", async () => {
  await assert.rejects(
    handlers.setAccountStatus(adminRequest(payload({ targetUid: "synthetic-admin", status: "SUSPENDED" }))),
    (error) => error instanceof HttpsError && error.code === "failed-precondition"
  );
});

test("malformed lifecycle requests are rejected before any write", async () => {
  await assert.rejects(
    handlers.provisionMembership(adminRequest(payload({ requestId: "bad", role: "owner" }))),
    (error) => error instanceof HttpsError && error.code === "invalid-argument"
  );
  assert.equal((await db.doc("accounts/synthetic-other").get()).exists, false);
});
