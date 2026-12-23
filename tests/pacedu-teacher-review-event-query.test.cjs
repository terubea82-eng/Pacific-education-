const { test } = require("node:test");
const assert = require("node:assert/strict");
const EvidenceStore = require("../src/js/pacificEducationEvidenceStore.js");

function indexedDbWith(events) {
  let transactionMode = null;
  const db = {
    transaction(storeName, mode) {
      assert.equal(storeName, "evidenceReviewEvents");
      transactionMode = mode;
      return {
        objectStore() {
          return {
            openCursor() {
              const request = {};
              let index = 0;
              function advance() {
                if (index >= events.length) {
                  request.result = null;
                  if (request.onsuccess) request.onsuccess();
                  return;
                }
                const value = events[index++];
                request.result = {
                  value,
                  continue() { queueMicrotask(advance); }
                };
                if (request.onsuccess) request.onsuccess();
              }
              queueMicrotask(advance);
              return request;
            }
          };
        }
      };
    }
  };
  return {
    api: EvidenceStore.create({
      indexedDB: {
        open() {
          const request = {};
          queueMicrotask(() => {
            request.result = db;
            if (request.onsuccess) request.onsuccess();
          });
          return request;
        }
      }
    }),
    getMode() { return transactionMode; }
  };
}

const sample = [
  { reviewEventId: "review-001", evidenceRecordId: "evidence-a", reviewerId: "teacher-a", classId: "class-a", action: "approved" },
  { reviewEventId: "review-002", evidenceRecordId: "evidence-b", reviewerId: "teacher-a", classId: "class-b", action: "returned" },
  { reviewEventId: "review-003", evidenceRecordId: "evidence-c", reviewerId: "teacher-b", classId: "class-a", action: "approved" }
];

test("review event listing is read-only, filtered, bounded and cursor-paginated", async () => {
  const harness = indexedDbWith(sample);
  const first = await harness.api.listReviewEvents({ classId: "class-a", limit: 1 });
  assert.equal(harness.getMode(), "readonly");
  assert.deepEqual(first.events.map(event => event.reviewEventId), ["review-001"]);
  assert.equal(first.nextCursor, "review-001");
  assert.equal(first.hasMore, true);

  const second = await harness.api.listReviewEvents({
    classId: "class-a", afterReviewEventId: first.nextCursor, limit: 1
  });
  assert.deepEqual(second.events.map(event => event.reviewEventId), ["review-003"]);
  assert.equal(second.nextCursor, null);
  assert.equal(second.hasMore, false);
});

test("review event listing supports exact evidence, reviewer and action filters", async () => {
  const harness = indexedDbWith(sample);
  const result = await harness.api.listReviewEvents({
    evidenceRecordId: "evidence-c", reviewerId: "teacher-b", action: "approved"
  });
  assert.deepEqual(result.events.map(event => event.reviewEventId), ["review-003"]);
});

test("review event listing rejects unsafe page sizes and malformed filters before opening storage", async () => {
  let opened = false;
  const api = EvidenceStore.create({ indexedDB: { open() { opened = true; throw new Error("must not open"); } } });
  await assert.rejects(api.listReviewEvents({ limit: 101 }), error => error.code === "INVALID_PAGE_SIZE");
  await assert.rejects(api.listReviewEvents({ classId: " " }), error => error.code === "INVALID_REVIEW_FILTER");
  assert.equal(opened, false);
});
