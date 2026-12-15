const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const calendar = require("../src/js/paceduInstructionalCalendar.js");
const compatibility = require("../src/js/pacedu115DayCompatibility.js");

function loadEngine() {
  const values = { pacificEducationCurriculumCountryCode: "FJ" };
  const window = {
    localStorage: { getItem(key) { return Object.prototype.hasOwnProperty.call(values, key) ? values[key] : null; } },
    PacificEducationTeacherClassRosterContext: {
      getClassId() { return "class-fixture"; },
      getClass(id) { return id === "class-fixture" ? { level: "Class 5" } : null; }
    },
    PacificEducationCountryConfig: {
      getCurriculumSpace(code) { return { countryCode: code, country: "Fiji", status: "pilot", sourceStatus: "fixture" }; },
      getDailyActivity() { return null; },
      upsertDailyActivity() {}
    }
  };
  window.PacEduInstructionalCalendar = calendar;
  window.PacEdu115DayCompatibility = compatibility;
  const context = { window, module: undefined, console, Date, Math, Number, String, Object, Array, JSON };
  vm.runInNewContext(fs.readFileSync("src/js/pacificEducationDailyCurriculumEngine.js", "utf8"), context);
  return window.PacificEducationDailyCurriculumEngine;
}

test("explicit 115-day plans map 45 + 45 + 25 without changing legacy plan semantics", () => {
  const engine = loadEngine();
  const cases = [
    [1, "Term 1", 1, 1],
    [45, "Term 1", 45, 9],
    [46, "Term 2", 1, 10],
    [90, "Term 2", 45, 18],
    [91, "Term 3", 1, 19],
    [115, "Term 3", 25, 23]
  ];
  for (const [day, term, dayOfTerm, week] of cases) {
    const plan = engine.generate115DayPlan({
      calendarVersion: "pacedu-115-v1",
      instructionalDayNumber: day,
      term,
      dayOfTerm,
      classReference: "class-fixture",
      subjectId: "Mathematics"
    });
    assert.equal(plan.success, true, "day " + day);
    assert.equal(plan.dayNumber, day);
    assert.equal(plan.schedule.term, term);
    assert.equal(plan.schedule.dayOfTerm, dayOfTerm);
    assert.equal(plan.schedule.week, week);
    assert.equal(plan.calendar.daysPerTerm, term === "Term 3" ? 25 : 45);
    assert.equal(plan.calendar.schoolDaysPerYear, 115);
    assert.equal(plan.calendar.annualDailyActivityDays, 115);
  }

  const legacy = engine.generateDailyPlan({
    dayNumber: 365,
    classReference: "class-fixture",
    subjectId: "Mathematics",
    term: "Term 3"
  });
  assert.equal(legacy.success, true);
  assert.equal(legacy.dayNumber, 365);
  assert.equal(legacy.calendar.annualDailyActivityDays, 365);
});

test("115-day plan rejects missing markers, invalid boundaries, and term mismatches", () => {
  const engine = loadEngine();
  const base = {
    calendarVersion: "pacedu-115-v1",
    instructionalDayNumber: 46,
    term: "Term 2",
    dayOfTerm: 1,
    classReference: "class-fixture",
    subjectId: "Mathematics"
  };
  for (const patch of [
    { calendarVersion: "" },
    { instructionalDayNumber: 116 },
    { instructionalDayNumber: 365 },
    { dayOfTerm: 46 },
    { term: "Term 1" },
    { dayOfTerm: 2 }
  ]) {
    const result = engine.generate115DayPlan({ ...base, ...patch });
    assert.equal(result.success, false);
    assert.equal(result.blocked, true);
  }
});

test("legacy-only calls never get silently reclassified as new 115-day plans", () => {
  const engine = loadEngine();
  assert.equal(engine.generateDailyPlan({ dayNumber: 46, classReference: "class-fixture", subjectId: "English", term: "Term 2" }).calendar.annualDailyActivityDays, 365);
  assert.equal(engine.generateDailyPlan({ dayNumber: 365, classReference: "class-fixture", subjectId: "English", term: "Term 3" }).dayNumber, 365);
});
