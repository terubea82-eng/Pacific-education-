const { test, expect } = require("@playwright/test");

const baseURL = process.env.PACEDU_TEST_URL || "http://127.0.0.1:4173/src/index.html";

async function prepare(page) {
  await page.goto(baseURL, { waitUntil: "domcontentloaded" });
  await page.evaluate(() => {
    localStorage.removeItem("pacificEducationTermBaselineAssessments");
    sessionStorage.removeItem("paceduTermBaselinePendingV1");
    window.__baselineCommitted = new Map();
    window.__baselineCalls = [];
    window.__baselineFailAt = 0;
    window.PacificEducationEvidenceRuntime = { start: async () => ({ ready: true }) };
    window.PacificEducationEvidenceStore = {
      create: () => ({ close() {} })
    };
    window.PacificEducationEvidenceAdapter = {
      create: () => ({
        submitActivity: async item => {
          window.__baselineCalls.push(item);
          if (window.__baselineFailAt && window.__baselineCalls.length === window.__baselineFailAt) {
            window.__baselineFailAt = 0;
            throw new Error("simulated interrupted commit");
          }
          if (!window.__baselineCommitted.has(item.recordId)) {
            window.__baselineCommitted.set(item.recordId, item);
          }
          return { status: "committed", recordId: item.recordId, revision: 1, mediaCount: item.audioDataUrl ? 1 : 0 };
        }
      })
    };
  });
  await page.addScriptTag({ path: "src/js/pacificEducationTermBaselineAssessment.js" });
}

function attempt(id, completedAt, answerText) {
  return {
    id, studentId: "pilot-student-demo", level: "Class 1", subjectId: "English",
    term: "Term 1", schoolId: "school-demo",
    answers: [
      { skill: "Reading", question: "Read the sentence.", answer: answerText, audioDataUrl: "" },
      { skill: "Numeracy", question: "Solve 2 + 2.", answer: "4", audioDataUrl: "" }
    ],
    percentage: 100, scorePercentage: 100, assessmentType: "term-baseline",
    completedAt, status: "completed", teacherReviewRequired: true, prototype: true
  };
}

test("baseline attempts append without replacing the learner's previous same-term attempt", async ({ page }) => {
  await prepare(page);
  const result = await page.evaluate(async () => {
    const api = window.PacificEducationTermBaselineAssessment;
    const first = {
      id: "baseline-attempt-one", studentId: "pilot-student-demo", level: "Class 1",
      subjectId: "English", term: "Term 1", schoolId: "school-demo",
      answers: [{ skill: "Reading", question: "Read.", answer: "First", audioDataUrl: "" }],
      percentage: 100, scorePercentage: 100, completedAt: "2026-12-01T00:00:00.000Z"
    };
    const second = {
      ...first, id: "baseline-attempt-two", completedAt: "2026-12-02T00:00:00.000Z",
      answers: [{ skill: "Reading", question: "Read.", answer: "Second", audioDataUrl: "" }]
    };
    const a = await api.save(first);
    const b = await api.save(second);
    return {
      a, b, rows: JSON.parse(localStorage.getItem("pacificEducationTermBaselineAssessments")),
      canonicalCount: window.__baselineCommitted.size,
      current: api.current()
    };
  });
  expect(result.a).toBe(true);
  expect(result.b).toBe(true);
  expect(result.rows.map(row => row.id)).toEqual(["baseline-attempt-one", "baseline-attempt-two"]);
  expect(result.canonicalCount).toBe(2);
  expect(result.current.id).toBe("baseline-attempt-two");
});

test("malformed baseline storage is preserved and blocks a new save", async ({ page }) => {
  await prepare(page);
  const result = await page.evaluate(async () => {
    const malformed = "{broken baseline history";
    localStorage.setItem("pacificEducationTermBaselineAssessments", malformed);
    const saved = await window.PacificEducationTermBaselineAssessment.save({
      id: "baseline-attempt", studentId: "pilot-student-demo", level: "Class 1",
      subjectId: "English", term: "Term 1", answers: [],
      completedAt: "2026-12-01T00:00:00.000Z"
    });
    return { saved, original: localStorage.getItem("pacificEducationTermBaselineAssessments"), commits: window.__baselineCommitted.size };
  });
  expect(result.saved).toBe(false);
  expect(result.original).toBe("{broken baseline history");
  expect(result.commits).toBe(0);
});

test("interrupted baseline commit retries with the same canonical answer IDs", async ({ page }) => {
  await prepare(page);
  const fixture = attempt("baseline-retry-attempt", "2026-12-03T00:00:00.000Z", "Retry answer");
  const result = await page.evaluate(async value => {
    window.__baselineFailAt = 2;
    let firstFailed = false;
    try { await window.PacificEducationTermBaselineAssessment.save(value); }
    catch (_) { firstFailed = true; }
    const pendingAfterFailure = JSON.parse(sessionStorage.getItem("paceduTermBaselinePendingV1") || "null");
    const firstIds = pendingAfterFailure && pendingAfterFailure.items.map(item => item.recordId);
    const retry = await window.PacificEducationTermBaselineAssessment.save(value);
    const secondIds = window.__baselineCalls.slice(-value.answers.length).map(item => item.recordId);
    return {
      firstFailed, retry, firstIds, secondIds,
      canonicalCount: window.__baselineCommitted.size,
      history: JSON.parse(localStorage.getItem("pacificEducationTermBaselineAssessments")),
      pending: sessionStorage.getItem("paceduTermBaselinePendingV1")
    };
  }, fixture);
  expect(result.firstFailed).toBe(true);
  expect(result.retry).toBe(true);
  expect(result.secondIds).toEqual(result.firstIds);
  expect(result.canonicalCount).toBe(2);
  expect(result.history).toHaveLength(1);
  expect(result.pending).toBeNull();
});
