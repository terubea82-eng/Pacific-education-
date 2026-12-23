"use strict";

const { evaluateClassAccess } = require("./authorization");

function createClassAccessHandler({ db, HttpsError, serverTimestamp }) {
  if (!db || typeof db.doc !== "function" || typeof HttpsError !== "function" || typeof serverTimestamp !== "function") {
    throw new TypeError("db, HttpsError and serverTimestamp dependencies are required.");
  }

  return async function checkClassAccess(request) {
    if (!request || !request.auth || typeof request.auth.uid !== "string" ||
        request.auth.uid.length === 0 || request.auth.uid.length > 128 ||
        request.auth.uid.includes("/")) {
      throw new HttpsError("unauthenticated", "A valid authenticated identity is required.");
    }

    const uid = request.auth.uid;
    const data = request.data || {};
    const classId = data.classId;
    if (typeof classId !== "string" || classId.length === 0 ||
        classId.length > 128 || classId.includes("/")) {
      throw new HttpsError("invalid-argument", "A valid classId is required.");
    }

    const [accountSnapshot, membershipSnapshot] = await Promise.all([
      db.doc(`accounts/${uid}`).get(),
      db.doc(`classes/${classId}/members/${uid}`).get(),
    ]);

    const decision = evaluateClassAccess({
      uid,
      classId,
      account: accountSnapshot.exists ? accountSnapshot.data() : null,
      membership: membershipSnapshot.exists ? membershipSnapshot.data() : null,
      requestedRole: data.requestedRole,
    });

    await db.collection("securityAuditEvents").add({
      actorUid: uid,
      eventType: "CLASS_ACCESS_CHECK",
      classId,
      outcome: decision.allowed ? "ALLOW" : "DENY",
      reasonCode: decision.reason,
      createdAt: serverTimestamp(),
    });

    if (!decision.allowed) {
      throw new HttpsError("permission-denied", "Class access was not authorized.");
    }

    return { authorized: true, classId, role: decision.role };
  };
}

module.exports = { createClassAccessHandler };
