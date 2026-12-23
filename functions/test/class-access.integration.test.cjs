"use strict";

const { after, before, test } = require("node:test");
const assert = require("node:assert/strict");
const { initializeApp, deleteApp } = require("firebase-admin/app");
const { getFirestore, FieldValue } = require("firebase-admin/firestore");
const { HttpsError } = require("firebase-functions/v2/https");
const { createClassAccessHandler } = require("../class-access-service");

const projectId = "demo-pacedu-auth";
const appName = "pacedu-auth-emulator-integration";
let app;
let db;
let checkClassAccess;

before(async () => {
  assert.ok(process.env.FIRESTORE_EMULATOR_HOST, "Firestore emulator must be running; do not run this test against production.");
  app = initializeApp({ projectId }, appName);
  db = getFirestore(app);
  checkClassAccess = createClassAccessHandler({
    db,
    HttpsError,
    serverTimestamp: () => FieldValue.serverTimestamp(),
  });
});

after(async () => {
  if (db) {
    await db.recursiveDelete(db.collection("accounts"));
    await db.recursiveDelete(db.collection("classes"));
    await db.recursiveDelete(db.collection("securityAuditEvents"));
  }
  if (app) await deleteApp(app);
});

async function seedAccount(uid, status = "ACTIVE") {
  await db.doc(`accounts/${uid}`).set({ status });
}

async function seedMembership(classId, uid, role = "student", active = true) {
  await db.doc(`classes/${classId}/members/${uid}`).set({ role, active });
}

async function auditEvents(uid) {
  const snapshot = await db.collection("securityAuditEvents").where("actorUid", "==", uid).get();
  return snapshot.docs.map((entry) => entry.data());
}

test("emulator-backed active learner access reads server records and writes an allow audit event", async () => {
  await seedAccount("synthetic-learner-allow");
  await seedMembership("synthetic-class-allow", "synthetic-learner-allow");
  const result = await checkClassAccess({
    auth: { uid: "synthetic-learner-allow" },
    data: { classId: "synthetic-class-allow", requestedRole: "student" },
  });
  assert.deepEqual(result, {
    authorized: true,
    classId: "synthetic-class-allow",
    role: "student",
  });
  const events = await auditEvents("synthetic-learner-allow");
  assert.equal(events.length, 1);
  assert.equal(events[0].outcome, "ALLOW");
  assert.equal(events[0].eventType, "CLASS_ACCESS_CHECK");
});

test("emulator-backed active teacher access returns the server-held teacher role", async () => {
  await seedAccount("synthetic-teacher");
  await seedMembership("synthetic-class-teacher", "synthetic-teacher", "teacher");
  const result = await checkClassAccess({
    auth: { uid: "synthetic-teacher" },
    data: { classId: "synthetic-class-teacher" },
  });
  assert.equal(result.role, "teacher");
});

test("missing and suspended accounts are denied and produce denial audit events", async () => {
  await seedMembership("synthetic-class-missing-account", "synthetic-no-account");
  await assert.rejects(
    checkClassAccess({
      auth: { uid: "synthetic-no-account" },
      data: { classId: "synthetic-class-missing-account" },
    }),
    (error) => error instanceof HttpsError && error.code === "permission-denied"
  );

  await seedAccount("synthetic-suspended", "SUSPENDED");
  await seedMembership("synthetic-class-suspended", "synthetic-suspended");
  await assert.rejects(
    checkClassAccess({
      auth: { uid: "synthetic-suspended" },
      data: { classId: "synthetic-class-suspended" },
    }),
    (error) => error instanceof HttpsError && error.code === "permission-denied"
  );

  for (const uid of ["synthetic-no-account", "synthetic-suspended"]) {
    const events = await auditEvents(uid);
    assert.equal(events.length, 1);
    assert.equal(events[0].outcome, "DENY");
  }
});

test("missing, inactive and unsupported memberships are denied", async () => {
  await seedAccount("synthetic-no-membership");
  await assert.rejects(
    checkClassAccess({
      auth: { uid: "synthetic-no-membership" },
      data: { classId: "synthetic-class-absent" },
    }),
    (error) => error instanceof HttpsError && error.code === "permission-denied"
  );

  await seedAccount("synthetic-inactive-member");
  await seedMembership("synthetic-class-inactive", "synthetic-inactive-member", "student", false);
  await assert.rejects(
    checkClassAccess({
      auth: { uid: "synthetic-inactive-member" },
      data: { classId: "synthetic-class-inactive" },
    }),
    (error) => error instanceof HttpsError && error.code === "permission-denied"
  );

  await seedAccount("synthetic-owner-role");
  await seedMembership("synthetic-class-owner", "synthetic-owner-role", "owner", true);
  await assert.rejects(
    checkClassAccess({
      auth: { uid: "synthetic-owner-role" },
      data: { classId: "synthetic-class-owner" },
    }),
    (error) => error instanceof HttpsError && error.code === "permission-denied"
  );
});

test("unauthenticated and malformed requests are rejected before database access", async () => {
  await assert.rejects(
    checkClassAccess({ data: { classId: "synthetic-class" } }),
    (error) => error instanceof HttpsError && error.code === "unauthenticated"
  );
  await assert.rejects(
    checkClassAccess({ auth: { uid: "synthetic-invalid-request" }, data: { classId: "" } }),
    (error) => error instanceof HttpsError && error.code === "invalid-argument"
  );
  await assert.rejects(
    checkClassAccess({ auth: { uid: "synthetic-invalid-request" }, data: { classId: "bad/class" } }),
    (error) => error instanceof HttpsError && error.code === "invalid-argument"
  );
  await assert.rejects(
    checkClassAccess({ auth: { uid: "bad/uid" }, data: { classId: "synthetic-class" } }),
    (error) => error instanceof HttpsError && error.code === "unauthenticated"
  );
  assert.deepEqual(await auditEvents("synthetic-invalid-request"), []);
});

test("a client-supplied elevated role cannot override the server membership role", async () => {
  await seedAccount("synthetic-role-mismatch");
  await seedMembership("synthetic-class-role-mismatch", "synthetic-role-mismatch", "student");
  await assert.rejects(
    checkClassAccess({
      auth: { uid: "synthetic-role-mismatch" },
      data: { classId: "synthetic-class-role-mismatch", requestedRole: "owner" },
    }),
    (error) => error instanceof HttpsError && error.code === "permission-denied"
  );
  const events = await auditEvents("synthetic-role-mismatch");
  assert.equal(events.length, 1);
  assert.equal(events[0].outcome, "DENY");
});
