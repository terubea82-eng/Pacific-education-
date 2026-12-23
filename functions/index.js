"use strict";

const { onCall, HttpsError } = require("firebase-functions/v2/https");
const { setGlobalOptions } = require("firebase-functions/v2");
const { initializeApp } = require("firebase-admin/app");
const { getFirestore, FieldValue } = require("firebase-admin/firestore");
const { evaluateClassAccess } = require("./authorization");

setGlobalOptions({ region: "asia-southeast1", maxInstances: 10 });
initializeApp();

exports.checkClassAccess = onCall(
  { enforceAppCheck: true },
  async (request) => {
    if (!request.auth || typeof request.auth.uid !== "string") {
      throw new HttpsError("unauthenticated", "Sign-in is required.");
    }

    const uid = request.auth.uid;
    const classId = request.data && request.data.classId;
    if (typeof classId !== "string" || classId.length === 0 || classId.length > 128) {
      throw new HttpsError("invalid-argument", "A valid classId is required.");
    }

    const db = getFirestore();
    const [accountSnapshot, membershipSnapshot] = await Promise.all([
      db.doc(`accounts/${uid}`).get(),
      db.doc(`classes/${classId}/members/${uid}`).get(),
    ]);

    const decision = evaluateClassAccess({
      uid,
      classId,
      account: accountSnapshot.exists ? accountSnapshot.data() : null,
      membership: membershipSnapshot.exists ? membershipSnapshot.data() : null,
      requestedRole: request.data.requestedRole,
    });

    // Server-only audit write. Client rules must not grant writes to this collection.
    await db.collection("securityAuditEvents").add({
      actorUid: uid,
      eventType: "CLASS_ACCESS_CHECK",
      classId,
      outcome: decision.allowed ? "ALLOW" : "DENY",
      reasonCode: decision.reason,
      createdAt: FieldValue.serverTimestamp(),
    });

    if (!decision.allowed) {
      throw new HttpsError("permission-denied", "Class access was not authorized.");
    }

    return { authorized: true, classId, role: decision.role };
  }
);
