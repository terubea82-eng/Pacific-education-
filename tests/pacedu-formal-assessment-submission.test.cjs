const { test } = require("node:test");
const assert = require("node:assert/strict");
const Module = require("../src/js/pacificEducationFormalAssessmentSubmission.js");

function harness(overrides) {
  const values = new Map();
  let uuid = 0;
  const calls = [];
  const win = {
    sessionStorage: {
      getItem(key) { return values.has(key) ? values.get(key) : null; },
      setItem(key, value) { values.set(key, String(value)); },
      removeItem(key) { values.delete(key); }
    },
    crypto: { randomUUID() { uuid += 1; return "uuid-" + uuid; } },
    Blob,
    atob,
    PacificEducationEvidenceRuntime: { async start() { return { ready: true }; } },
    PacificEducationEvidenceStore: {
      create() { return { close() { calls.push({ type: "close" }); } }; }
    },
    PacificEducationEvidenceAdapter: {
      create() {
        return { async submitActivity(input) {
          calls.push({ type: "submit", input });
          return { status: "committed", recordId: input.recordId, revision: 1 };
        } };
      }
    }
  };
  Object.assign(win, overrides || {});
  return { win, calls, service: Module.create({ window: win }) };
}

function input(overrides) {
  return {
    result: {
      assessmentId: "assessment-alphabet-day-30-session-1",
      type: "alphabet",
      classId: "class-1",
      day: 30,
      score: 3,
      total: 3,
      percentage: 100,
      passed: true,
      completedAt: "2026-12-25T00:00:00.000Z"
    },
    context: {
      studentId: "learner-1",
      classLevel: "Class 1",
      subject: "English",
      term: "Term 1"
    },
    ...(overrides || {})
  };
}

test("formal assessment result is acknowledged only after canonical evidence commit", async () => {
  const h = harness();
  const saved = await h.service.submitResult(input());
  assert.equal(saved.status, "committed");
  assert.equal(saved.ready, true);
  const submission = h.calls.find(call => call.type === "submit").input;
  assert.equal(submission.recordType, "formal-assessment-result");
  assert.equal(submission.classId, "class-1");
  assert.equal(JSON.parse(submission.response).percentage, 100);
  assert.equal(submission.assessmentId, "assessment-alphabet-day-30-session-1");
  assert.equal(h.calls.at(-1).type, "close");
  assert.ok(h.service.getPendingResult(saved.assessmentId));
  assert.equal(h.service.acknowledge(saved.assessmentId), true);
  assert.equal(h.service.getPendingResult(saved.assessmentId), null);
});

test("interrupted result retry reuses stable canonical record and event IDs", async () => {
  const h = harness();
  const first = await h.service.submitResult(input());
  const firstPayload = h.calls.find(call => call.type === "submit").input;
  const second = await h.service.submitResult(input());
  const submits = h.calls.filter(call => call.type === "submit");
  assert.equal(second.status, "committed");
  assert.equal(submits.length, 2);
  assert.equal(submits[0].input.recordId, submits[1].input.recordId);
  assert.equal(submits[0].input.eventId, submits[1].input.eventId);
  assert.equal(firstPayload.recordId, first.recordId);
});

test("interrupted save retry remains idempotent after the submission service is recreated", async () => {
  const h = harness();
  const original = input();
  const first = await h.service.submitResult(original);
  const firstSubmission = h.calls.find(call => call.type === "submit").input;
  const afterReload = Module.create({ window: h.win });
  const retried = await afterReload.submitResult(original);
  const submissions = h.calls.filter(call => call.type === "submit");
  assert.equal(retried.status, "committed");
  assert.equal(submissions.length, 2);
  assert.equal(submissions[0].input.recordId, submissions[1].input.recordId);
  assert.equal(submissions[0].input.eventId, submissions[1].input.eventId);
  assert.equal(first.recordId, firstSubmission.recordId);
});

test("formal assessment result fails closed when migration is not ready", async () => {
  const h = harness({
    PacificEducationEvidenceRuntime: { async start() { return { ready: false }; } }
  });
  await assert.rejects(h.service.submitResult(input()), error => error.code === "EVIDENCE_MIGRATION_BLOCKED");
  assert.equal(h.calls.filter(call => call.type === "submit").length, 0);
});

test("formal assessment result fails closed without canonical modules", async () => {
  const h = harness({ PacificEducationEvidenceAdapter: null });
  await assert.rejects(h.service.submitResult(input()), error => error.code === "EVIDENCE_MODULE_UNAVAILABLE");
});

test("assessment ID cannot be reused for different result content", async () => {
  const h = harness();
  await h.service.submitResult(input());
  await assert.rejects(
    h.service.submitResult(input({ result: Object.assign({}, input().result, { percentage: 50 }) })),
    error => error.code === "ASSESSMENT_ID_COLLISION"
  );
});
