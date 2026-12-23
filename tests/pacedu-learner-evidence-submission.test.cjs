const { test } = require("node:test");
const assert = require("node:assert/strict");
const Submission = require("../src/js/pacificEducationLearnerEvidenceSubmission.js");

function harness(options) {
  const values = new Map();
  const calls = [];
  const win = {
    crypto: { randomUUID: (() => { let n = 0; return () => "uuid-" + (++n); })() },
    Blob,
    atob,
    sessionStorage: {
      getItem(key) { return values.has(key) ? values.get(key) : null; },
      setItem(key, value) { values.set(key, value); },
      removeItem(key) { values.delete(key); }
    },
    localStorage: {
      getItem(key) { return values.has("local:" + key) ? values.get("local:" + key) : null; },
      setItem(key, value) {
        if (options && options.failMirrorWrite && key === "pacificEducationActivityResponses") {
          options.failMirrorWrite = false;
          throw new Error("simulated localStorage quota failure");
        }
        values.set("local:" + key, value);
      }
    },
    PacificEducationEvidenceRuntime: {
      async start() { calls.push("ready"); return options && options.readiness || { ready: true, status: "completed" }; }
    },
    PacificEducationDailyProgressRecorder: {
      record(value) { calls.push("progress"); if (options && options.captureProgress) options.captureProgress(value); }
    },
    PacificEducationEvidenceStore: {
      create() {
        calls.push("store");
        return {
          async appendEvidence() { throw new Error("adapter mock should handle persistence"); },
          close() { calls.push("close"); }
        };
      }
    },
    PacificEducationEvidenceAdapter: {
      create({ store }) {
        return {
          async submitActivity(input) {
            calls.push("commit");
            if (options && options.capture) options.capture(input);
            if (options && options.commitError) throw options.commitError;
            return { status: options && options.already ? "already_committed" : "committed", ready: true, recordId: input.recordId, revision: 1, mediaCount: input.audioDataUrl ? 1 : 0 };
          }
        };
      }
    }
  };
  return { win, values, calls, service: Submission.create({ window: win }) };
}
function input(overrides) {
  return Object.assign({
    type: "short_answer",
    response: "My answer",
    audioDataUrl: "",
    context: { dayNumber: 1, questionText: "Question?", subjectId: "Mathematics", term: "Term 1" },
    outcome: { status: "pending-teacher-review", evidenceType: "daily-practice", score: null, assessed: false }
  }, overrides || {});
}

test("does not save or mirror until migration readiness is confirmed", async () => {
  const h = harness({ readiness: { ready: false, status: "blocked" } });
  await assert.rejects(h.service.save(input()), error => error.code === "EVIDENCE_MIGRATION_BLOCKED");
  assert.deepEqual(h.calls, ["ready"]);
  assert.equal(h.win.localStorage.getItem("pacificEducationActivityResponses"), null);
});

test("commits canonical evidence before writing the compatibility mirror", async () => {
  const h = harness();
  const result = await h.service.save(input());
  assert.deepEqual(h.calls.slice(0, 3), ["ready", "store", "commit"]);
  assert.equal(result.status, "committed");
  assert.equal(result.legacyMirrored, true);
  const rows = JSON.parse(h.win.localStorage.getItem("pacificEducationActivityResponses"));
  assert.equal(rows.length, 1);
  assert.equal(rows[0].response, "My answer");
  assert.equal(h.win.sessionStorage.getItem("paceduLearnerEvidencePendingV1"), null);
});

test("reuses stable IDs and timestamp after an interrupted retry with the same payload", async () => {
  let first;
  const h = harness({ commitError: new Error("temporary failure"), capture: value => { first = value; } });
  await assert.rejects(h.service.save(input()), /temporary failure/);
  const pending = h.win.sessionStorage.getItem("paceduLearnerEvidencePendingV1");
  assert.ok(pending);
  h.win.PacificEducationEvidenceAdapter.create = () => ({
    async submitActivity(value) {
      assert.equal(value.recordId, first.recordId);
      assert.equal(value.eventId, first.eventId);
      assert.equal(value.createdAt, first.createdAt);
      return { status: "already_committed", recordId: value.recordId, revision: 1, mediaCount: 0 };
    }
  });
  const result = await h.service.save(input());
  assert.equal(result.status, "already_committed");
  assert.equal(h.win.sessionStorage.getItem("paceduLearnerEvidencePendingV1"), null);
});

test("audio-only submissions are allowed and mirrored only after canonical commit", async () => {
  let captured;
  const h = harness({ capture: value => { captured = value; } });
  const result = await h.service.save(input({ response: "", audioDataUrl: "data:audio/webm;base64,AQID" }));
  assert.equal(result.mediaCount, 1);
  assert.ok(captured.mediaId);
  const home = JSON.parse(h.win.localStorage.getItem("pacificEducationHomeSubmissions"));
  assert.equal(home[0].audioDataUrl, "data:audio/webm;base64,AQID");
});

test("storage failure never creates a localStorage fallback or success result", async () => {
  const h = harness({ commitError: Object.assign(new Error("quota"), { code: "QUOTA_EXCEEDED" }) });
  await assert.rejects(h.service.save(input()), /quota/);
  assert.equal(h.win.localStorage.getItem("pacificEducationActivityResponses"), null);
  assert.ok(h.win.sessionStorage.getItem("paceduLearnerEvidencePendingV1"));
});

test("retains the canonical retry identity until a failed learner mirror is successfully retried", async () => {
  let firstCommit;
  const settings = { failMirrorWrite: true, capture: value => { firstCommit = value; } };
  const h = harness(settings);
  const submitted = input();

  const first = await h.service.save(submitted);
  assert.equal(first.status, "committed");
  assert.equal(first.legacyMirrored, false);
  const pendingAfterMirrorFailure = JSON.parse(h.win.sessionStorage.getItem("paceduLearnerEvidencePendingV1"));
  assert.equal(pendingAfterMirrorFailure.recordId, firstCommit.recordId);
  assert.equal(h.win.localStorage.getItem("pacificEducationActivityResponses"), null);

  let retryCommit;
  h.win.PacificEducationEvidenceAdapter.create = () => ({
    async submitActivity(value) {
      retryCommit = value;
      return { status: "already_committed", ready: true, recordId: value.recordId, revision: 1, mediaCount: 0 };
    }
  });
  const retried = await h.service.save(submitted);
  assert.equal(retried.status, "already_committed");
  assert.equal(retryCommit.recordId, firstCommit.recordId);
  assert.equal(retryCommit.eventId, firstCommit.eventId);
  assert.equal(retryCommit.createdAt, firstCommit.createdAt);
  assert.equal(retried.legacyMirrored, true);
  assert.equal(JSON.parse(h.win.localStorage.getItem("pacificEducationActivityResponses")).length, 1);
  assert.equal(h.win.sessionStorage.getItem("paceduLearnerEvidencePendingV1"), null);
});

test("does not record learner daily progress when a required compatibility mirror fails", async () => {
  const h = harness({ failMirrorWrite: true });
  const result = await h.service.save(input());
  assert.equal(result.status, "committed");
  assert.equal(result.legacyMirrored, false);
  assert.equal(h.calls.includes("progress"), false);
  assert.ok(h.win.sessionStorage.getItem("paceduLearnerEvidencePendingV1"));
});

test("records learner daily progress only after all compatibility mirrors are durable", async () => {
  const h = harness();
  const result = await h.service.save(input());
  assert.equal(result.legacyMirrored, true);
  assert.equal(h.calls.includes("progress"), true);
});

test("malformed legacy storage is preserved and reported as a mirror warning", async () => {
  const h = harness();
  h.win.localStorage.setItem("pacificEducationActivityResponses", "{broken");
  const result = await h.service.save(input());
  assert.equal(result.status, "committed");
  assert.equal(result.legacyMirrored, false);
  assert.equal(h.win.localStorage.getItem("pacificEducationActivityResponses"), "{broken");
});


test("legacy mirrors remain idempotent when cleanup is interrupted after canonical commit", async () => {
  const h = harness();
  h.win.sessionStorage.removeItem = () => { throw new Error("simulated interruption"); };
  const submission = input({ response: "Spoken answer", audioDataUrl: "data:audio/webm;base64,AQID" });

  const first = await h.service.save(submission);
  assert.equal(first.status, "committed");
  assert.equal(first.legacyMirrored, true);
  const firstPending = JSON.parse(h.win.sessionStorage.getItem("paceduLearnerEvidencePendingV1"));
  assert.ok(firstPending.recordId);
  assert.ok(firstPending.mediaId);

  h.win.PacificEducationEvidenceAdapter.create = () => ({
    async submitActivity(value) {
      assert.equal(value.recordId, firstPending.recordId);
      assert.equal(value.eventId, firstPending.eventId);
      assert.equal(value.mediaId, firstPending.mediaId);
      return { status: "already_committed", recordId: value.recordId, revision: 1, mediaCount: 1 };
    }
  });

  const retried = await h.service.save(submission);
  assert.equal(retried.status, "already_committed");
  const activity = JSON.parse(h.win.localStorage.getItem("pacificEducationActivityResponses"));
  const home = JSON.parse(h.win.localStorage.getItem("pacificEducationHomeSubmissions"));
  assert.equal(activity.length, 1);
  assert.equal(home.length, 1);
  assert.equal(activity[0].recordId, firstPending.recordId);
  assert.equal(home[0].submissionId, firstPending.mediaId);
});


test("does not evict older learner activity mirror rows at the 500-record boundary", async () => {
  const h = harness();
  const existing = Array.from({ length: 500 }, (_, index) => ({ recordId: "old-" + index }));
  h.values.set("local:pacificEducationActivityResponses", JSON.stringify(existing));
  const result = await h.service.save(input());
  assert.equal(result.status, "committed");
  assert.equal(result.legacyMirrored, false);
  const after = JSON.parse(h.win.localStorage.getItem("pacificEducationActivityResponses"));
  assert.equal(after.length, 500);
  assert.equal(after[0].recordId, "old-0");
  assert.ok(h.win.sessionStorage.getItem("paceduLearnerEvidencePendingV1"));
});

test("does not evict older pending audio mirror rows at the 100-record boundary", async () => {
  const h = harness();
  const existing = Array.from({ length: 100 }, (_, index) => ({ submissionId: "old-audio-" + index }));
  h.values.set("local:pacificEducationHomeSubmissions", JSON.stringify(existing));
  const result = await h.service.save(input({ response: "Spoken response", audioDataUrl: "data:audio/webm;base64,AQID" }));
  assert.equal(result.status, "committed");
  assert.equal(result.legacyMirrored, false);
  const activity = JSON.parse(h.win.localStorage.getItem("pacificEducationActivityResponses"));
  const home = JSON.parse(h.win.localStorage.getItem("pacificEducationHomeSubmissions"));
  assert.equal(activity.length, 1);
  assert.equal(home.length, 100);
  assert.equal(home[0].submissionId, "old-audio-0");
  assert.ok(h.win.sessionStorage.getItem("paceduLearnerEvidencePendingV1"));
});


function roleInput(overrides) {
  return Object.assign({
    storageKey: "role:student|activity-1|FJ|class-1|Year 1|Mathematics|Term 1",
    record: {
      activityId: "activity-1", assignmentId: "class-1:Year 1:Mathematics:Term 1:day-1:2026-12-23",
      title: "Count objects", role: "student", response: "I counted five.",
      classReference: "class-1", level: "Year 1", subject: "Mathematics", term: "Term 1",
      countryCode: "FJ", learnerIdentityStatus: "identity-not-available",
      reviewStatus: "PENDING_TEACHER_REVIEW", preparedDate: "2026-12-23", savedAt: "2026-12-23T01:00:00.000Z"
    },
    reviewRow: {
      activityId: "activity-1", title: "Count objects", response: "I counted five.",
      learnerReference: "learner-1", classReference: "class-1", subject: "Mathematics",
      term: "Term 1", day: 1, reviewStatus: "pending-teacher-review"
    },
    progress: {
      learnerReference: "learner-1", classReference: "class-1", level: "Year 1",
      subject: "Mathematics", term: "Term 1", academicYear: "2026",
      day: 1, activityId: "activity-1", reviewStatus: "PENDING_TEACHER_REVIEW"
    }
  }, overrides || {});
}

test("role activity commits canonical evidence before all three idempotent mirrors", async () => {
  const h = harness();
  const result = await h.service.saveRoleActivity(roleInput());
  assert.equal(result.status, "committed");
  assert.equal(result.mirrors.allMirrored, true);
  assert.equal(result.mirrors.roleMirrored, true);
  assert.equal(result.mirrors.reviewMirrored, true);
  assert.equal(result.mirrors.progressMirrored, true);
  const role = JSON.parse(h.win.localStorage.getItem("pacificEducationRoleActivityEvidenceV1"));
  const review = JSON.parse(h.win.localStorage.getItem("pacificEducationActivityResponses"));
  const progress = JSON.parse(h.win.localStorage.getItem("pacificEducationStudentDailyActivityProgressV1"));
  assert.equal(Object.values(role)[0].recordId, result.recordId);
  assert.equal(review.length, 1);
  assert.equal(review[0].recordId, result.recordId);
  assert.equal(Object.keys(progress).length, 1);
  assert.equal(h.win.sessionStorage.getItem("paceduRoleActivityEvidencePendingV1"), null);
});

test("role activity retains retry identity when teacher review queue is full, then completes mirrors without duplicate rows", async () => {
  const h = harness();
  const full = Array.from({ length: 500 }, (_, index) => ({ responseId: "old-" + index }));
  h.win.localStorage.setItem("pacificEducationActivityResponses", JSON.stringify(full));
  const submitted = roleInput();
  const first = await h.service.saveRoleActivity(submitted);
  assert.equal(first.mirrors.roleMirrored, true);
  assert.equal(first.mirrors.reviewMirrored, false);
  assert.equal(first.mirrors.progressMirrored, true);
  const pendingFirst = JSON.parse(h.win.sessionStorage.getItem("paceduRoleActivityEvidencePendingV1"));
  assert.ok(pendingFirst.recordId);
  assert.equal(JSON.parse(h.win.localStorage.getItem("pacificEducationActivityResponses")).length, 500);

  h.win.localStorage.setItem("pacificEducationActivityResponses", JSON.stringify(full.slice(1)));
  const second = await h.service.saveRoleActivity(submitted);
  assert.equal(second.recordId, pendingFirst.recordId);
  assert.equal(second.mirrors.allMirrored, true);
  const review = JSON.parse(h.win.localStorage.getItem("pacificEducationActivityResponses"));
  assert.equal(review.length, 500);
  assert.equal(review.filter(row => row && row.recordId === pendingFirst.recordId).length, 1);
  assert.equal(h.win.sessionStorage.getItem("paceduRoleActivityEvidencePendingV1"), null);
});

test("malformed role evidence or teacher review storage is preserved and never reported as fully mirrored", async () => {
  const h = harness();
  const malformed = "{broken";
  h.win.localStorage.setItem("pacificEducationRoleActivityEvidenceV1", malformed);
  h.win.localStorage.setItem("pacificEducationActivityResponses", "not-an-array");
  const result = await h.service.saveRoleActivity(roleInput());
  assert.equal(result.status, "committed");
  assert.equal(result.mirrors.roleMirrored, false);
  assert.equal(result.mirrors.reviewMirrored, false);
  assert.equal(result.mirrors.progressMirrored, true);
  assert.equal(h.win.localStorage.getItem("pacificEducationRoleActivityEvidenceV1"), malformed);
  assert.equal(h.win.localStorage.getItem("pacificEducationActivityResponses"), "not-an-array");
  assert.ok(h.win.sessionStorage.getItem("paceduRoleActivityEvidencePendingV1"));
});

test("role activity progress keys separate learners and classes sharing a day and subject", async () => {
  const h = harness();
  await h.service.saveRoleActivity(roleInput());
  const second = roleInput({
    storageKey: "role:student|activity-1|FJ|class-2|Year 1|Mathematics|Term 1",
    record: Object.assign({}, roleInput().record, { classReference: "class-2", learnerReference: "learner-2" }),
    reviewRow: Object.assign({}, roleInput().reviewRow, { classReference: "class-2", learnerReference: "learner-2" }),
    progress: Object.assign({}, roleInput().progress, { classReference: "class-2", learnerReference: "learner-2" })
  });
  await h.service.saveRoleActivity(second);
  const progress = JSON.parse(h.win.localStorage.getItem("pacificEducationStudentDailyActivityProgressV1"));
  assert.equal(Object.keys(progress).length, 2);
  assert.ok(Object.keys(progress).some(key => key.includes("learner-1:class-1")));
  assert.ok(Object.keys(progress).some(key => key.includes("learner-2:class-2")));
});


test("repairs incomplete mirrors with an existing matching evidence ID before clearing retry identity", async () => {
  let committed;
  const settings = { failMirrorWrite: true, capture: value => { committed = value; } };
  const h = harness(settings);
  const submitted = roleInput();

  const first = await h.service.saveRoleActivity(submitted);
  assert.equal(first.mirrors.roleMirrored, true);
  assert.equal(first.mirrors.reviewMirrored, false);
  assert.equal(first.mirrors.progressMirrored, true);
  const pendingKey = "paceduRoleActivityEvidencePendingV1";
  assert.equal(JSON.parse(h.win.sessionStorage.getItem(pendingKey)).recordId, committed.recordId);

  const roleKey = "pacificEducationRoleActivityEvidenceV1";
  const roleMap = JSON.parse(h.win.localStorage.getItem(roleKey));
  const roleEntry = Object.keys(roleMap)[0];
  roleMap[roleEntry] = { recordId: committed.recordId, response: "" };
  h.win.localStorage.setItem(roleKey, JSON.stringify(roleMap));

  const reviewKey = "pacificEducationActivityResponses";
  h.win.localStorage.setItem(reviewKey, JSON.stringify([{
    responseId: "pe-response-" + committed.recordId,
    recordId: committed.recordId,
    response: ""
  }]));

  const progressKey = "pacificEducationStudentDailyActivityProgressV1";
  const progressMap = JSON.parse(h.win.localStorage.getItem(progressKey));
  const progressEntry = Object.keys(progressMap)[0];
  progressMap[progressEntry] = { recordId: committed.recordId, completed: false };
  h.win.localStorage.setItem(progressKey, JSON.stringify(progressMap));

  const retried = await h.service.saveRoleActivity(submitted);
  assert.equal(retried.recordId, committed.recordId);
  assert.equal(retried.mirrors.allMirrored, true);
  assert.equal(JSON.parse(h.win.localStorage.getItem(roleKey))[roleEntry].response, submitted.record.response);
  const review = JSON.parse(h.win.localStorage.getItem(reviewKey));
  assert.equal(review.length, 1);
  assert.equal(review[0].response, submitted.reviewRow.response);
  assert.equal(review[0].eventId, committed.eventId);
  const progress = JSON.parse(h.win.localStorage.getItem(progressKey))[progressEntry];
  assert.equal(progress.completed, true);
  assert.equal(progress.subject, submitted.progress.subject);
  assert.equal(progress.recordId, committed.recordId);
  assert.equal(h.win.sessionStorage.getItem(pendingKey), null);
});


test("repairs a damaged learner mirror with a matching record ID and removes duplicate retry rows", async () => {
  const h = harness();
  h.win.sessionStorage.removeItem = () => { throw new Error("simulated cleanup interruption"); };
  const submitted = input();
  const first = await h.service.save(submitted);
  assert.equal(first.legacyMirrored, true);
  const pending = JSON.parse(h.win.sessionStorage.getItem("paceduLearnerEvidencePendingV1"));
  const key = "pacificEducationActivityResponses";
  h.win.localStorage.setItem(key, JSON.stringify([
    { recordId: pending.recordId, response: "damaged" },
    { recordId: pending.recordId, response: "duplicate damaged row" },
    { recordId: "unrelated-record", response: "keep me" }
  ]));
  h.win.PacificEducationEvidenceAdapter.create = () => ({
    async submitActivity(value) {
      assert.equal(value.recordId, pending.recordId);
      return { status: "already_committed", ready: true, recordId: value.recordId, revision: 1, mediaCount: 0 };
    }
  });
  const retried = await h.service.save(submitted);
  assert.equal(retried.legacyMirrored, true);
  const rows = JSON.parse(h.win.localStorage.getItem(key));
  assert.equal(rows.length, 2);
  assert.equal(rows.filter(row => row.recordId === pending.recordId).length, 1);
  assert.equal(rows.find(row => row.recordId === pending.recordId).response, submitted.response);
  assert.equal(rows.find(row => row.recordId === "unrelated-record").response, "keep me");
});
