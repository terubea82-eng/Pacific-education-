"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const root = path.resolve(__dirname, "../..");
function source(relativePath) {
  return fs.readFileSync(path.join(root, relativePath), "utf8");
}
function load(relativePaths) {
  const window = {
    sessionStorage: { getItem: () => "student" },
    localStorage: { getItem: () => null, setItem: () => {}, removeItem: () => {} },
    addEventListener() {},
    dispatchEvent() {}
  };
  const context = vm.createContext({
    window, document: { getElementById: () => null },
    console, Date, Math, JSON, Object, Array, String, Number, Error,
    CustomEvent: function CustomEvent(name, options) { this.type = name; this.detail = options && options.detail; }
  });
  for (const relativePath of relativePaths) {
    vm.runInContext(source(relativePath), context, { filename: relativePath });
  }
  return window;
}

const enginePath = "js/js/nationalTermCalendar.js";
const prototypePath = "src/src/js/nationalCalendarSetup.js";
const engineMethods = [
  "start", "getCalendar", "getStatus", "checkLessonChange",
  "registerUnknownSource", "verifySource", "createCurriculumRecord",
  "curriculumIsAuthoritative", "createTeacherRecord", "validateTeacherRecord",
  "realignSchoolCalendar", "prepareAnnualProgramme", "addRevisionWindow",
  "addExaminationWindow", "clearCurrentCalendar"
];

test("canonical national calendar engine owns the established global", () => {
  const w = load([enginePath]);
  assert.ok(w.PacificEducationNationalCalendarSetup);
  for (const method of engineMethods) {
    assert.equal(typeof w.PacificEducationNationalCalendarSetup[method], "function", method);
  }
});

test("prototype loaded after engine cannot replace canonical global", () => {
  const w = load([enginePath, prototypePath]);
  assert.ok(w.PacificEducationNationalCalendarSetup);
  assert.equal(typeof w.PacificEducationNationalCalendarSetup.getCalendar, "function");
  assert.equal(typeof w.PacificEducationNationalCalendarSetupPrototype.start, "function");
  assert.notEqual(w.PacificEducationNationalCalendarSetup, w.PacificEducationNationalCalendarSetupPrototype);
});

test("engine loaded after prototype keeps both independent globals", () => {
  const w = load([prototypePath, enginePath]);
  assert.equal(typeof w.PacificEducationNationalCalendarSetup.getCalendar, "function");
  assert.equal(typeof w.PacificEducationNationalCalendarSetupPrototype.start, "function");
  assert.notEqual(w.PacificEducationNationalCalendarSetup, w.PacificEducationNationalCalendarSetupPrototype);
});

test("teacher calendar public API and compatibility return shapes remain available", () => {
  const w = load(["src/js/pacificEducationTeacherCalendar.js"]);
  const api = w.PacificEducationTeacherCalendar;
  for (const method of [
    "configure", "getConfiguration", "addHoliday", "addRevisionDate",
    "addExamDate", "addRevisionDay", "addExamDay", "addTeacherOverride",
    "getDayByDate", "getDayByNumber", "getRemainingLearningDays", "reset"
  ]) assert.equal(typeof api[method], "function", method);

  const configured = api.configure({ startDate: "2026-01-05", startDay: 1, daysPerYear: 365 });
  assert.equal(typeof configured, "object");
  assert.equal(api.addHoliday("2026-01-06").holidays.includes("2026-01-06"), true);
  assert.deepEqual(Object.keys(api.getDayByNumber(2)).sort(), ["date", "dayNumber", "type"]);
  assert.equal(api.reset(), undefined);
  assert.equal(api.getConfiguration().startDate, null);
});

test("scheduler retains public methods and rejects non-authorized role with failure shape", () => {
  const w = load(["src/js/pacificEducationRevisionExamScheduler.js"]);
  const api = w.PacificEducationRevisionExamScheduler;
  for (const method of [
    "addRevisionDay", "addExamDay", "getCalendarDay", "redistribute",
    "redistributeRemaining", "buildRemainingPlan", "buildDayPlan", "validate"
  ]) assert.equal(typeof api[method], "function", method);

  const result = api.addRevisionDay(1, "synthetic");
  assert.equal(result.success, false);
  assert.equal(typeof result.error, "string");
});

// CI trigger: exercise the isolated compatibility suite after workflow registration.
