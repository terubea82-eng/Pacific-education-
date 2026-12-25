const { test, expect } = require("@playwright/test");

const baseURL = process.env.PACEDU_TEST_URL || "http://127.0.0.1:4173/src/index.html";

test("teacher quick manual answer entry saves a pending response and clears fields for the next answer", async ({ page }) => {
  await page.goto(baseURL, { waitUntil: "domcontentloaded" });
  await page.evaluate(() => {
    document.body.innerHTML = '<main><section id="teacherDashboard"></section></main>';
    try { localStorage.clear(); sessionStorage.clear(); } catch (_) {}
    window.__canonicalTeacherRows = [];
    window.PacificEducationEvidenceRuntime = { start: async () => ({ ready: true }) };
    window.PacificEducationEvidenceStore = { create: () => ({
      appendEvidence: async record => {
        window.__canonicalTeacherRows.push(record);
        return { status: "committed", recordId: record.recordId, revision: 1 };
      },
      close() {}
    }) };
  });
  await page.addScriptTag({ url: "./js/pacificEducationTeacherQuickManualAnswer.js?v=20261225-canonical-submit-v2" });
  await page.evaluate(() => window.PacificEducationTeacherQuickAnswer.build());

  const panel = page.locator("#pacificEducationTeacherQuickAnswer");
  await expect(panel).toBeVisible();
  await panel.locator("#peQuickAnswerLearner").fill("Learner A");
  await panel.locator("#peQuickAnswerClass").fill("Class 4");
  await panel.locator("#peQuickAnswerSubject").fill("Mathematics");
  await panel.locator("#peQuickAnswerTerm").fill("Term 2");
  await panel.locator("#peQuickAnswerDay").fill("12");
  await panel.locator("#peQuickAnswerQuestion").fill("How many objects are in the group?");
  await panel.locator("#peQuickAnswerResponse").fill("Eight");

  await panel.getByRole("button", { name: "Save answer & next", exact: true }).click();

  await expect(panel.locator("#peQuickAnswerStatus")).toContainText("pending teacher review");
  await expect(panel.locator("#peQuickAnswerQuestion")).toHaveValue("");
  await expect(panel.locator("#peQuickAnswerResponse")).toHaveValue("");

  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("pacificEducationActivityResponses") || "[]"));
  expect(saved).toHaveLength(1);
  expect(saved[0]).toMatchObject({
    response: "Eight",
    questionText: "How many objects are in the group?",
    responseSource: "teacher-entered-on-behalf-of-learner",
    teacherEnteredAnswer: true,
    learnerNameOrReference: "Learner A",
    classId: "Class 4",
    subject: "Mathematics",
    term: "Term 2",
    day: 12,
    reviewStatus: "pending-teacher-review",
    productionEligible: false
  });
  expect(saved[0].originalResponse).toBe("");
  const canonical = await page.evaluate(() => window.__canonicalTeacherRows[0]);
  expect(canonical).toMatchObject({
    recordType: "teacher-manual-answer",
    source: "pacedu-teacher-manual-answer",
    responseSource: "teacher-entered-on-behalf-of-learner",
    identityStatus: "unverified-manual-learner-reference",
    reviewStatus: "pending-teacher-review",
    assessed: false,
    score: null
  });
});


test("teacher quick manual entry preserves malformed queue data instead of replacing it", async ({ page }) => {
  await page.goto(baseURL, { waitUntil: "domcontentloaded" });
  await page.evaluate(() => {
    document.body.innerHTML = '<main><section id="teacherDashboard"></section></main>';
    window.PacificEducationEvidenceRuntime = { start: async () => ({ ready: true }) };
    window.PacificEducationEvidenceStore = { create: () => ({ appendEvidence: async () => ({ status: "committed" }), close() {} }) };
    localStorage.setItem("pacificEducationActivityResponses", "{malformed queue");
  });
  await page.addScriptTag({ url: "./js/pacificEducationTeacherQuickManualAnswer.js?v=20261225-canonical-submit-v2" });
  await page.evaluate(() => window.PacificEducationTeacherQuickAnswer.build());
  const panel = page.locator("#pacificEducationTeacherQuickAnswer");
  await panel.locator("#peQuickAnswerLearner").fill("Learner A");
  await panel.locator("#peQuickAnswerClass").fill("Class 4");
  await panel.locator("#peQuickAnswerSubject").fill("Mathematics");
  await panel.locator("#peQuickAnswerTerm").fill("Term 2");
  await panel.locator("#peQuickAnswerDay").fill("12");
  await panel.locator("#peQuickAnswerQuestion").fill("How many objects?");
  await panel.locator("#peQuickAnswerResponse").fill("Eight");
  await panel.getByRole("button", { name: "Save answer & next", exact: true }).click();
  await expect(panel.locator("#peQuickAnswerStatus")).toContainText("could not be read safely");
  expect(await page.evaluate(() => localStorage.getItem("pacificEducationActivityResponses"))).toBe("{malformed queue");
});

test("teacher quick manual entry preserves all response history beyond 500 rows", async ({ page }) => {
  await page.goto(baseURL, { waitUntil: "domcontentloaded" });
  await page.evaluate(() => {
    document.body.innerHTML = '<main><section id="teacherDashboard"></section></main>';
    window.PacificEducationEvidenceRuntime = { start: async () => ({ ready: true }) };
    window.PacificEducationEvidenceStore = { create: () => ({ appendEvidence: async () => ({ status: "committed" }), close() {} }) };
    localStorage.setItem("pacificEducationActivityResponses", JSON.stringify(
      Array.from({ length: 501 }, (_, i) => ({ responseId: "old-" + i }))
    ));
  });
  await page.addScriptTag({ url: "./js/pacificEducationTeacherQuickManualAnswer.js?v=20261225-canonical-submit-v2" });
  await page.evaluate(() => window.PacificEducationTeacherQuickAnswer.build());
  const panel = page.locator("#pacificEducationTeacherQuickAnswer");
  await panel.locator("#peQuickAnswerLearner").fill("Learner A");
  await panel.locator("#peQuickAnswerClass").fill("Class 4");
  await panel.locator("#peQuickAnswerSubject").fill("Mathematics");
  await panel.locator("#peQuickAnswerTerm").fill("Term 2");
  await panel.locator("#peQuickAnswerDay").fill("12");
  await panel.locator("#peQuickAnswerQuestion").fill("How many objects?");
  await panel.locator("#peQuickAnswerResponse").fill("Eight");
  await panel.getByRole("button", { name: "Save answer & next", exact: true }).click();
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("pacificEducationActivityResponses")));
  expect(saved).toHaveLength(501);
  expect(saved[0].responseId).toBe("old-0");
  await expect(panel.locator("#peQuickAnswerStatus")).toContainText("safe 500-record retention limit");
});

test("teacher manual answer keeps the same canonical retry identity after a failed commit", async ({ page }) => {
  await page.goto(baseURL, { waitUntil: "domcontentloaded" });
  await page.evaluate(() => {
    document.body.innerHTML = '<main><section id="teacherDashboard"></section></main>';
    localStorage.clear();
    sessionStorage.clear();
    window.__teacherCommitAttempts = [];
    window.__teacherCommitFails = true;
    window.PacificEducationEvidenceRuntime = { start: async () => ({ ready: true }) };
    window.PacificEducationEvidenceStore = { create: () => ({
      appendEvidence: async record => {
        window.__teacherCommitAttempts.push(record);
        if (window.__teacherCommitFails) {
          window.__teacherCommitFails = false;
          throw new Error("simulated IndexedDB write failure");
        }
        return { status: "committed", recordId: record.recordId, revision: 1 };
      },
      close() {}
    }) };
  });
  await page.addScriptTag({ url: "./js/pacificEducationTeacherQuickManualAnswer.js?v=20261225-canonical-submit-v2" });
  await page.evaluate(() => window.PacificEducationTeacherQuickAnswer.build());
  const panel = page.locator("#pacificEducationTeacherQuickAnswer");
  await panel.locator("#peQuickAnswerLearner").fill("Learner B");
  await panel.locator("#peQuickAnswerClass").fill("Class 5");
  await panel.locator("#peQuickAnswerSubject").fill("English");
  await panel.locator("#peQuickAnswerTerm").fill("Term 1");
  await panel.locator("#peQuickAnswerDay").fill("3");
  await panel.locator("#peQuickAnswerQuestion").fill("Name one noun.");
  await panel.locator("#peQuickAnswerResponse").fill("Island");
  await panel.getByRole("button", { name: "Save answer & next", exact: true }).click();
  await expect(panel.locator("#peQuickAnswerStatus")).toContainText("simulated IndexedDB write failure");
  await expect(panel.locator("#peQuickAnswerResponse")).toHaveValue("Island");
  const firstPending = await page.evaluate(() => JSON.parse(sessionStorage.getItem("paceduTeacherManualAnswerPendingV1")));
  await panel.getByRole("button", { name: "Save answer & next", exact: true }).click();
  await expect(panel.locator("#peQuickAnswerStatus")).toContainText("pending teacher review");
  const attempts = await page.evaluate(() => window.__teacherCommitAttempts);
  expect(attempts).toHaveLength(2);
  expect(attempts[0].recordId).toBe(firstPending.recordId);
  expect(attempts[1].recordId).toBe(firstPending.recordId);
  expect(attempts[0].eventId).toBe(firstPending.eventId);
  expect(attempts[1].eventId).toBe(firstPending.eventId);
  const rows = await page.evaluate(() => JSON.parse(localStorage.getItem("pacificEducationActivityResponses") || "[]"));
  expect(rows.filter(row => row.recordId === firstPending.recordId)).toHaveLength(1);
});
