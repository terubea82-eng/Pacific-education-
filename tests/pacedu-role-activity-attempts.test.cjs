const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

const source = fs.readFileSync("src/js/pacificEducationRoleActivityPacks.js", "utf8");

class FakeElement {
  constructor(tag) {
    this.tagName = String(tag || "div").toUpperCase();
    this.children = [];
    this.attributes = {};
    this.listeners = {};
    this.style = {};
    this.parentNode = null;
    this.value = "";
    this.checked = false;
    this.textContent = "";
    this.innerHTML = "";
  }
  appendChild(child) {
    this.children.push(child);
    child.parentNode = this;
    return child;
  }
  removeChild(child) {
    this.children = this.children.filter((item) => item !== child);
    child.parentNode = null;
    return child;
  }
  setAttribute(name, value) { this.attributes[name] = String(value); }
  addEventListener(name, callback) { this.listeners[name] = callback; }
  focus() {}
  click() { if (this.listeners.click) this.listeners.click({ target: this, preventDefault() {} }); }
}

function findElement(root, predicate) {
  if (predicate(root)) return root;
  for (const child of root.children || []) {
    const found = findElement(child, predicate);
    if (found) return found;
  }
  return null;
}

function createHarness() {
  const storage = new Map();
  const failWrites = new Set();
  const events = [];
  const localStorage = {
    getItem(key) { return storage.has(key) ? storage.get(key) : null; },
    setItem(key, value) {
      if (failWrites.has(key)) throw new Error("Simulated storage write failure for " + key);
      storage.set(key, String(value));
    }
  };
  const window = {
    localStorage,
    events,
    dispatchEvent(event) { events.push(event.type); },
    CustomEvent: function (type) { this.type = type; }
  };
  const document = {
    createElement(tag) { return new FakeElement(tag); },
    createTextNode(value) {
      const node = new FakeElement("#text");
      node.textContent = String(value);
      return node;
    },
    getElementById() { return null; }
  };
  vm.runInNewContext(source, { window, document, Date, Math, JSON, String, Object, Array, Number, RegExp });
  return { packs: window.PacificEducationRoleActivityPacks, storage, failWrites, events };
}

test("every learner and non-learner role can render, attempt, and save its workspace activity", () => {
  const roles = [
    ["student", "dailyLesson"],
    ["blind-learner", "dailyLesson"],
    ["deaf-learner", "dailyLesson"],
    ["teacher", "teacherDashboard"],
    ["parent", "parentDashboard"],
    ["professional", "pacificEducationExternalReviewerPortal"],
    ["ngo", "pacificEducationWebsitePilotChecklist"],
    ["education", "pacificEducationCurriculumMasterControlStatus"],
    ["community", "pacificEducationWebsitePilotChecklist"],
    ["head-of-school", "pacificEducationTeacherClassRoster"],
    ["institution-admin", "pacificEducationInstitutionSetup"],
    ["special-education", "specialEducationDashboard"],
    ["owner", "pacificEducationPrivilegedAccessNotice"],
    ["technician", "pacificEducationPrivilegedAccessNotice"]
  ];

  const harness = createHarness();
  for (const [role, stepId] of roles) {
    const host = new FakeElement("div");
    assert.equal(harness.packs.render(role, stepId, host, 1), true, role + " activity should render");
    const card = host.children.find((child) => child.attributes && child.attributes["aria-label"]);
    assert.ok(card, role + " should receive a visible activity card");

    const response = findElement(card, (el) => el.tagName === "TEXTAREA");
    const attempted = findElement(card, (el) => el.tagName === "INPUT" && el.type !== "textarea" && el.type !== undefined && el.type !== "button");
    const save = findElement(card, (el) => el.tagName === "BUTTON");
    assert.ok(response, role + " should have a response field");
    assert.ok(attempted, role + " should have an attempt/completion checkbox");
    assert.ok(save, role + " should have a save action");

    response.value = "Test-only response for " + role;
    attempted.checked = true;
    save.click();

    const saved = JSON.parse(harness.storage.get("pacificEducationRoleActivityEvidenceV1") || "{}");
    const records = Object.values(saved);
    const record = records.find((item) => item.role === role);
    assert.ok(record, role + " attempt should be stored separately as role activity evidence");
    assert.equal(record.response, "Test-only response for " + role);
    assert.equal(record.completed, true);
    assert.match(record.reviewStatus, /^PENDING_|^REQUIRES_/);
    assert.equal(record.storage, "local-device-pilot");
  }
});

test("learner workspace attempts remain separate from formal assessment submissions", () => {
  const harness = createHarness();
  const host = new FakeElement("div");
  assert.equal(harness.packs.render("student", "dailyLesson", host, 1), true);
  const card = host.children[0];
  const response = findElement(card, (el) => el.tagName === "TEXTAREA");
  const attempted = findElement(card, (el) => el.tagName === "INPUT" && el.type !== "button");
  const save = findElement(card, (el) => el.tagName === "BUTTON");
  response.value = "I attempted the daily learning task.";
  attempted.checked = true;
  save.click();

  assert.ok(harness.storage.has("pacificEducationRoleActivityEvidenceV1"));
  assert.ok(harness.storage.has("pacificEducationStudentDailyActivityProgressV1"));
  assert.equal(harness.storage.has("pacificEducationAssessmentSubmissions"), false);
  assert.equal(harness.storage.has("pacificEducationActivityResponses"), false);
});


test("corrupt role activity evidence is preserved and new writes fail closed", () => {
  const harness = createHarness();
  const raw = "{broken role evidence";
  harness.storage.set("pacificEducationRoleActivityEvidenceV1", raw);
  const host = new FakeElement("div");
  assert.equal(harness.packs.render("student", "dailyLesson", host, 1), true);
  const card = host.children[0];
  const live = findElement(card, (el) => el.attributes && el.attributes["aria-live"] === "polite");
  const response = findElement(card, (el) => el.tagName === "TEXTAREA");
  const attempted = findElement(card, (el) => el.tagName === "INPUT" && el.type !== "button");
  const save = findElement(card, (el) => el.tagName === "BUTTON");
  response.value = "New response";
  attempted.checked = true;
  save.click();
  assert.equal(harness.storage.get("pacificEducationRoleActivityEvidenceV1"), raw);
  assert.match(live.textContent, /could not be read safely/i);
});

test("role activity review queue appends without silently dropping records after 500", () => {
  const harness = createHarness();
  const existing = Array.from({ length: 501 }, (_, index) => ({ responseId: "old-" + index }));
  harness.storage.set("pacificEducationActivityResponses", JSON.stringify(existing));
  const host = new FakeElement("div");
  assert.equal(harness.packs.render("student", "dailyLesson", host, 1), true);
  const card = host.children[0];
  const response = findElement(card, (el) => el.tagName === "TEXTAREA");
  const attempted = findElement(card, (el) => el.tagName === "INPUT" && el.type !== "button");
  const save = findElement(card, (el) => el.tagName === "BUTTON");
  response.value = "New learner evidence";
  attempted.checked = true;
  save.click();
  const saved = JSON.parse(harness.storage.get("pacificEducationActivityResponses"));
  assert.equal(saved.length, 501);
  assert.equal(saved[0].responseId, "old-0");
  assert.equal(harness.storage.has("pacificEducationStudentDailyActivityProgressV1"), false,
    "daily progress must not claim completion when the teacher-review mirror was not saved");
  const live = findElement(card, (el) => el.attributes && el.attributes["aria-live"] === "polite");
  assert.match(live.textContent, /safe retention limit/i);
});

test("retrying the same local role activity updates one stable teacher-review row", () => {
  const harness = createHarness();
  const host = new FakeElement("div");
  assert.equal(harness.packs.render("student", "dailyLesson", host, 1), true);
  const card = host.children[0];
  const response = findElement(card, (el) => el.tagName === "TEXTAREA");
  const attempted = findElement(card, (el) => el.tagName === "INPUT" && el.type !== "button");
  const save = findElement(card, (el) => el.tagName === "BUTTON");
  response.value = "First saved response";
  attempted.checked = true;
  save.click();
  response.value = "Corrected response on retry";
  save.click();

  const reviewRows = JSON.parse(harness.storage.get("pacificEducationActivityResponses"));
  assert.equal(reviewRows.length, 1, "retry must not create a duplicate review item");
  assert.equal(reviewRows[0].response, "Corrected response on retry");
  assert.match(reviewRows[0].responseId, /^pe-response-/);
  const progress = JSON.parse(harness.storage.get("pacificEducationStudentDailyActivityProgressV1"));
  assert.equal(progress["1:English"].completed, true);
});


test("production role activity handler requires canonical submission when the evidence runtime is present", () => {
  assert.match(source, /canonicalSubmission\.saveRoleActivity/);
  assert.match(source, /Canonical evidence submission is unavailable/);
  assert.match(source, /same evidence ID will be reused/);
});


test("daily progress write failure does not dispatch a saved event or imply progress completion", () => {
  const harness = createHarness();
  harness.failWrites.add("pacificEducationStudentDailyActivityProgressV1");
  const host = new FakeElement("div");
  assert.equal(harness.packs.render("student", "dailyLesson", host, 1), true);
  const card = host.children[0];
  const response = findElement(card, (el) => el.tagName === "TEXTAREA");
  const attempted = findElement(card, (el) => el.tagName === "INPUT" && el.type !== "button");
  const save = findElement(card, (el) => el.tagName === "BUTTON");
  const live = findElement(card, (el) => el.attributes && el.attributes["aria-live"] === "polite");
  response.value = "Learner response";
  attempted.checked = true;
  save.click();

  assert.equal(JSON.parse(harness.storage.get("pacificEducationActivityResponses")).length, 1,
    "teacher review mirror should remain saved");
  assert.equal(harness.storage.has("pacificEducationStudentDailyActivityProgressV1"), false,
    "failed progress write must not create a completion record");
  assert.deepEqual(harness.events, [], "failed progress mirror must not dispatch a saved event");
  assert.match(live.textContent, /daily progress could not be updated/i);
  assert.match(live.textContent, /simulated storage write failure/i);
});
