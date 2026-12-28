"use strict";

const { onCall, HttpsError } = require("firebase-functions/v2/https");
const { setGlobalOptions } = require("firebase-functions/v2");
const { initializeApp } = require("firebase-admin/app");
const { getAuth } = require("firebase-admin/auth");
const { getFirestore, FieldValue } = require("firebase-admin/firestore");
const { createClassAccessHandler } = require("./class-access-service");
const { createAccountLifecycleHandlers } = require("./account-lifecycle-service");

setGlobalOptions({ region: "asia-southeast1", maxInstances: 10 });
initializeApp();

const db = getFirestore();
const authAdmin = getAuth();
const checkClassAccessHandler = createClassAccessHandler({
  db,
  HttpsError,
  serverTimestamp: () => FieldValue.serverTimestamp(),
});
const accountLifecycle = createAccountLifecycleHandlers({
  db,
  authAdmin,
  HttpsError,
  serverTimestamp: () => FieldValue.serverTimestamp(),
});

exports.checkClassAccess = onCall(
  { enforceAppCheck: true },
  checkClassAccessHandler
);

exports.provisionClassMembership = onCall(
  { enforceAppCheck: true },
  accountLifecycle.provisionMembership
);

exports.reconcileLegacyPacEduAccount = onCall(
  { enforceAppCheck: true },
  accountLifecycle.reconcileLegacyAccount
);

exports.setPacEduAccountStatus = onCall(
  { enforceAppCheck: true },
  accountLifecycle.setAccountStatus
);

exports.revokeClassMembership = onCall(
  { enforceAppCheck: true },
  accountLifecycle.revokeMembership
);
