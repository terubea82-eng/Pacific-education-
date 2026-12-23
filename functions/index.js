"use strict";

const { onCall, HttpsError } = require("firebase-functions/v2/https");
const { setGlobalOptions } = require("firebase-functions/v2");
const { initializeApp } = require("firebase-admin/app");
const { getFirestore, FieldValue } = require("firebase-admin/firestore");
const { createClassAccessHandler } = require("./class-access-service");

setGlobalOptions({ region: "asia-southeast1", maxInstances: 10 });
initializeApp();

const db = getFirestore();
const checkClassAccessHandler = createClassAccessHandler({
  db,
  HttpsError,
  serverTimestamp: () => FieldValue.serverTimestamp(),
});

exports.checkClassAccess = onCall(
  { enforceAppCheck: true },
  checkClassAccessHandler
);
