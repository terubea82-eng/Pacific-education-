"use strict";

const { onCall, HttpsError } = require("firebase-functions/v2/https");
const { authorizeEvidenceBackup } = require("./backupAuthorization");

/*
 * Server-side gate for PacEdu local evidence backup.
 * App Check and Firebase Authentication are mandatory.
 * This function only authorizes the backup scope; it does not upload data,
 * enable Firebase client integration, or provision owner custom claims.
 */
exports.authorizeEvidenceBackup = onCall({
  region: "asia-southeast1",
  enforceAppCheck: true,
}, (request) => {
  const result = authorizeEvidenceBackup(request.auth);
  if (!result.authorized) {
    const code = result.reason === "UNAUTHENTICATED" ? "unauthenticated" : "permission-denied";
    throw new HttpsError(code, result.reason);
  }
  return result;
});
