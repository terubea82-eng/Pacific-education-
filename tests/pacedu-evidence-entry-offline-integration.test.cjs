"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const index = fs.readFileSync(path.join(root, "src/index.html"), "utf8");
const serviceWorker = fs.readFileSync(path.join(root, "service-worker.js"), "utf8");

const evidenceScripts = [
  "pacificEducationEvidenceStore.js",
  "pacificEducationTeacherReviewSubmission.js",
  "pacificEducationEvidenceMigration.js",
  "pacificEducationEvidenceRuntime.js",
  "pacificEducationEvidenceAdapter.js",
  "pacificEducationTermBaselineAssessment.js",
  "pacificEducationLearnerEvidenceSubmission.js",
  "pacificEducationLearnerActivityRuntime.js",
  "pacificEducationCameraEvidence.js",
  "pacificEducationTeacherCanonicalInbox.js",
  "pacificEducationTeacherReviewQueue.js",
  "pacificEducationTeacherQuickManualAnswer.js"
];

function entryScriptUrls() {
  return Array.from(index.matchAll(/<script\b[^>]*\bsrc=["']([^"']+)["'][^>]*>/gi), match => {
    const url = new URL(match[1], "https://pacedu.invalid/Pacific-education-/src/index.html");
    return url.pathname + url.search;
  });
}

function coreAssetUrls() {
  const match = serviceWorker.match(/const CORE_ASSETS=\[([\s\S]*?)\];/);
  assert.ok(match, "service worker must expose its core precache manifest");
  return Array.from(match[1].matchAll(/["']([^"']+)["']/g), item => item[1]);
}

test("entry page loads the evidence chain in dependency order exactly once", () => {
  const urls = entryScriptUrls();
  const positions = evidenceScripts.map(name => {
    const matches = urls.map((url, index) => ({ url, index })).filter(item => item.url.includes("/" + name + "?"));
    assert.equal(matches.length, 1, name + " must be loaded exactly once");
    return matches[0].index;
  });
  for (let index = 1; index < positions.length; index += 1) {
    assert.ok(positions[index] > positions[index - 1],
      evidenceScripts[index] + " must load after " + evidenceScripts[index - 1]);
  }
});

test("every entry evidence script URL including its query string is in the core offline precache", () => {
  const entryUrls = entryScriptUrls();
  const coreUrls = new Set(coreAssetUrls());
  for (const name of evidenceScripts) {
    const url = entryUrls.find(item => item.includes("/" + name + "?"));
    assert.ok(url, "entry page must reference " + name);
    assert.ok(coreUrls.has(url), "core precache must exactly match " + url);
  }
});

test("evidence-shell cache version advances when the core evidence precache changes", () => {
  assert.match(serviceWorker, /CACHE_NAME="pacific-education-shell-v44"/);
});
