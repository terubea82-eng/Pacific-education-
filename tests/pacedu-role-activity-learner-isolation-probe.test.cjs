"use strict";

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
  appendChild(child) { this.children.push(child); child.parentNode = this; return child; }
  removeChild(child) { this.children = this.children.filter((item) => item !== child); child.parentNode = null; return child; }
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
  const storage = new Map([
    ["pacificEducationSubject", "English"],
    ["pacificEducationLevel", "Class 1"],
    ["pacificEducationTerm", "Term 1"],
    ["pacificEducationClassReference", "synthetic-class-1"]
  ]);
  const session = new Map();
  const localStorage = {
    getItem(key) { return storage.has(key) ? storage.get(key) : null; },
    setItem(key, value) { storage.set(key, String(value)); }
  };
  const sessionStorage = {
    getItem(key) { return session.has(key) ? session.get(key) : null; },
    setItem(key, value) { session.set(key, String(value)); }
  };
  const window = {
    localStorage,
    sessionStorage,
    PacificEducationTeacherDailyActivityCoordinator: {
      isTeacherApprovedForStudent() { return true; }
    },
    dispatchEvent() {},
    CustomEvent: function(name, init) { this.type = name; this.detail = init && init.detail; }
  };
  const document = {
    createElement(tag) { return new FakeElement(tag); },
    createTextNode(value) { const node = new FakeElement("#text"); node.textContent = String(value); return node; },
    getElementById() { return null; }
  };
  vm.runInNewContext(source, {
    window,
    document,
    Date,
    Math,
    JSON,
    String,
    Object,
    Array,
    Number,
    RegExp
  });
  return { packs: window.PacificEducationRoleActivityPacks, storage, session };
}

function submitForLearner(h, learnerReference, response) {
  h.session.set("pacificEducationPilotRegistration", JSON.stringify({
    role: "student",
    name: "Synthetic " + learnerReference,
    learnerReference,
    identityStatus: "synthetic-verified",
    identityPending: false
  }));
  const host = new FakeElement("div");
  assert.equal(h.packs.render("student", "dailyLesson", host, 1), true);
  const card = host.children.find((child) => child.attributes && child.attributes["aria-label"]);
  assert.ok(card);
  const input = findElement(card, (el) => el.tagName === "TEXTAREA");
  const done = findElement(card, (el) => el.tagName === "INPUT" && el.type === "checkbox");
  const save = findElement(card, (el) => el.tagName === "BUTTON");
  assert.ok(input && done && save);
  input.value = response;
  done.checked = true;
  save.click();
}

test("same class/day/subject activity saves remain separate for different learner references", () => {
  const h = createHarness();
  submitForLearner(h, "synthetic-learner-A", "Response from synthetic learner A");
  submitForLearner(h, "synthetic-learner-B", "Response from synthetic learner B");

  const records = JSON.parse(h.storage.get("pacificEducationRoleActivityEvidenceV1") || "{}");
  const learnerRecords = Object.values(records).filter((record) =>
    record && ["synthetic-learner-A", "synthetic-learner-B"].includes(record.learnerReference)
  );
  assert.equal(learnerRecords.length, 2);
  assert.deepEqual(
    learnerRecords.map((record) => record.learnerReference).sort(),
    ["synthetic-learner-A", "synthetic-learner-B"]
  );
});


test("daily completion progress is scoped to the learner and class", () => {
  const h = createHarness();
  submitForLearner(h, "synthetic-learner-A", "Response from synthetic learner A");
  submitForLearner(h, "synthetic-learner-B", "Response from synthetic learner B");

  const progress = JSON.parse(h.storage.get("pacificEducationStudentDailyActivityProgressV1") || "{}");
  const learnerReferences = Object.values(progress)
    .map((record) => record && record.learnerReference)
    .filter(Boolean)
    .sort();
  assert.deepEqual(learnerReferences, ["synthetic-learner-A", "synthetic-learner-B"]);
});
