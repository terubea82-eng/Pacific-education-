const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

const source = fs.readFileSync("src/js/pacificEducationTeacherReviewQueue.js", "utf8");

function harness(options) {
  const values = new Map([
    ["pacificEducationActivityResponses", JSON.stringify([{
      recordId: "learner-record-001", eventId: "learner-event-001",
      classId: "class-1", studentId: "student-1", response: "4",
      questionText: "2+2?", reviewStatus: "pending-teacher-review"
    }])]
  ]);
  const session = new Map();
  const events = [];
  let submitted = null;
  let closed = 0;
  const localStorage = {
    getItem(key) { return values.has(key) ? values.get(key) : null; },
    setItem(key, value) { if (options && options.failMirrorWrite && key === "pacificEducationActivityResponses") { options.failMirrorWrite = false; throw new Error("quota exceeded"); } values.set(key, String(value)); }
  };
  const document = {
    addEventListener() {},
    getElementById(id) {
      if (id === "trq-0") return { value: "Checked against the activity criteria." };
      return null;
    },
    dispatchEvent(event) { events.push(event); }
  };
  class FakeCustomEvent {
    constructor(type, init) { this.type = type; this.detail = init && init.detail; }
  }
  const store = {
    async getEvidence(recordId) {
      assert.equal(recordId, "learner-record-001");
      if (options && options.missingEvidence) return null;
      return { recordId, revision: 1, classId: "class-1" };
    },
    close() { closed += 1; }
  };
  const window = {
    localStorage,
    sessionStorage: {
      getItem(key) { return session.has(key) ? session.get(key) : null; },
      setItem(key, value) { session.set(key, String(value)); },
      removeItem(key) { session.delete(key); }
    },
    crypto: { randomUUID: () => "stable-test-token" },
    PacificEducationTeacherClassRosterContext: {
      getClass(classId) { return classId === "class-1" ? { classId, teacherRef: options && options.noTeacher ? "" : "teacher-ref-1" } : null; }
    },
    PacificEducationEvidenceStore: { create() { return store; } },
    PacificEducationTeacherReviewSubmission: {
      create({ store: supplied }) {
        assert.equal(supplied, store);
        return {
          async submitReview(input) {
            submitted = input;
            if (options && options.rejectCommit) throw new Error("storage unavailable");
            return { status: "committed", reviewEventId: input.reviewEventId, ready: true };
          }
        };
      }
    }
  };
  vm.runInNewContext(source, {
    window, document, localStorage, CustomEvent: FakeCustomEvent,
    Date, Number, String, JSON, Math, Array, Object, Promise, encodeURIComponent
  });
  return {
    api: window.PacificEducationTeacherReview,
    values, session, events,
    getSubmitted: () => submitted,
    getClosed: () => closed
  };
}

test("linked learner review waits for canonical acknowledgement before updating the device mirror", async () => {
  const h = harness();
  const result = await h.api.review(0, "approved");
  assert.equal(result, true);
  const rows = JSON.parse(h.values.get("pacificEducationActivityResponses"));
  assert.equal(rows[0].reviewStatus, "teacher-approved");
  assert.equal(rows[0].teacherReviewEventId, "teacher-review-stable-test-token");
  assert.equal(h.getSubmitted().evidenceRecordId, "learner-record-001");
  assert.equal(h.getSubmitted().expectedEvidenceRevision, 1);
  assert.equal(h.getSubmitted().reviewerId, "teacher-ref-1");
  assert.equal(h.getSubmitted().action, "approved");
  assert.equal(h.getSubmitted().comment, "Checked against the activity criteria.");
  assert.equal(h.getSubmitted().reviewerAuthorizationLevel, undefined);
  assert.equal(h.session.size, 0);
  assert.equal(h.getClosed(), 1);
  assert.ok(h.events.some(event => event.type === "pacificEducationTeacherReviewCompleted" && event.detail.canonicalCommitted === true));
});

test("failed canonical acknowledgement leaves the learner mirror pending and preserves retry identity", async () => {
  const h = harness({ rejectCommit: true });
  const result = await h.api.review(0, "needs-practice");
  assert.equal(result, false);
  const rows = JSON.parse(h.values.get("pacificEducationActivityResponses"));
  assert.equal(rows[0].reviewStatus, "pending-teacher-review");
  assert.equal(rows[0].teacherReviewEventId, undefined);
  assert.equal(h.getSubmitted().action, "returned");
  assert.equal(h.session.size, 1);
  assert.equal(h.getClosed(), 1);
});

test("linked review fails closed when the canonical evidence or teacher reference is missing", async () => {
  const missingEvidence = harness({ missingEvidence: true });
  assert.equal(await missingEvidence.api.review(0, "approved"), false);
  assert.equal(JSON.parse(missingEvidence.values.get("pacificEducationActivityResponses"))[0].reviewStatus, "pending-teacher-review");

  const noTeacher = harness({ noTeacher: true });
  assert.equal(await noTeacher.api.review(0, "approved"), false);
  assert.equal(noTeacher.getSubmitted(), null);
  assert.equal(noTeacher.session.size, 0);
  assert.equal(JSON.parse(noTeacher.values.get("pacificEducationActivityResponses"))[0].reviewStatus, "pending-teacher-review");
});

test("canonical review retry reuses the same event identity after an interrupted acknowledgement", async () => {
  const settings = { rejectCommit: true };
  const h = harness(settings);
  assert.equal(await h.api.review(0, "approved"), false);
  const first = h.getSubmitted();
  const savedPending = Array.from(h.session.values())[0];
  settings.rejectCommit = false;
  assert.equal(await h.api.review(0, "approved"), true);
  const second = h.getSubmitted();
  assert.equal(second.reviewEventId, first.reviewEventId);
  assert.equal(second.eventId, first.eventId);
  assert.equal(second.expectedEvidenceRevision, first.expectedEvidenceRevision);
  assert.equal(savedPending.includes(first.reviewEventId), true);
  assert.equal(h.session.size, 0);
});

test("canonical acknowledgement retains retry identity until the device mirror is updated", async () => {
  const h = harness({ failMirrorWrite: true });
  assert.equal(await h.api.review(0, "approved"), true);
  const first = h.getSubmitted();
  assert.equal(h.session.size, 1);
  assert.equal(JSON.parse(h.values.get("pacificEducationActivityResponses"))[0].reviewStatus, "pending-teacher-review");
  assert.equal(await h.api.review(0, "approved"), true);
  const second = h.getSubmitted();
  assert.equal(second.reviewEventId, first.reviewEventId);
  assert.equal(second.eventId, first.eventId);
  assert.equal(h.session.size, 0);
  assert.equal(JSON.parse(h.values.get("pacificEducationActivityResponses"))[0].reviewStatus, "teacher-approved");
});
