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
    assert.equal(plan.activities[0].type, "teaching");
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
    { instructionalDayNumber: "46" },
    { dayOfTerm: "1" },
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

test("daily lessons bridge routes explicit calendar requests through the 115-day engine", () => {
  const calls = [];
  const window = {
    PacificEducationDailyCurriculumEngine: {
      generate115DayPlan(input) { calls.push(["115", input]); return { success: true, dayNumber: 46, term: "Term 2", level: "Class 5", subjectId: "Mathematics", indicators: [], activities: [], assessments: [], calendar: { schoolDaysPerYear: 115 } }; },
      generateDailyPlan(input) { calls.push(["legacy", input]); return { success: true, dayNumber: 365, term: "Term 3", level: "Class 5", subjectId: "Mathematics", indicators: [], activities: [], assessments: [], calendar: { schoolDaysPerYear: 180, annualDailyActivityDays: 365 } }; }
    }
  };
  const context = { window, module: undefined, Object, JSON };
  vm.runInNewContext(fs.readFileSync("src/js/pacificEducationCurriculumDailyLessonsBridge.js", "utf8"), context);
  const bridge = window.PacificEducationCurriculumDailyLessonsBridge;
  const current = bridge.generateDailyLesson({ calendarVersion: "pacedu-115-v1", instructionalDayNumber: 46, dayOfTerm: 1 });
  const legacy = bridge.generateDailyLesson({ dayNumber: 365 });
  assert.equal(current.success, true);
  assert.equal(current.lesson.calendar.schoolDaysPerYear, 115);
  assert.equal(legacy.success, true);
  assert.equal(legacy.dayNumber, 365);
  assert.deepEqual(calls.map(call => call[0]), ["115", "legacy"]);
});

test("daily progress recorder preserves explicit 115-day input over legacy local day setting", () => {
  const values = {
    pacificEducationCurrentDay: "365",
    pacificEducationSubject: "Mathematics",
    pacificEducationTerm: "Term 3"
  };
  const localStorage = { getItem(key) { return Object.prototype.hasOwnProperty.call(values, key) ? values[key] : null; } };
  const window = {
    localStorage,
    PacificEducationTeacherClassRosterContext: {
      getClassId() { return "class-fixture"; },
      getClass(id) { return id === "class-fixture" ? { level: "Class 5" } : null; }
    },
    PacificEducationStudentCoverageContext: { getStudentId() { return "student-fixture"; } },
    PacificEducationWorldClock: true,
    PacificEducationIndividualUserAlignment: true,
    PacificEducationGlobalEducationVoice: true
  };
  const document = { readyState: "complete", getElementById() { return {}; } };
  const context = { window, document, localStorage, module: undefined, console, Number, String, Object, Array, JSON };
  vm.runInNewContext(fs.readFileSync("src/js/pacificEducationDailyProgressRecorder.js", "utf8"), context);
  const recorder = window.PacificEducationDailyProgressRecorder;
  const current = recorder.getConfig({ calendarVersion: "pacedu-115-v1", instructionalDayNumber: 46, dayOfTerm: 1, term: "Term 2", subjectId: "Mathematics" });
  assert.equal(current.dayNumber, 46);
  assert.equal(current.instructionalDayNumber, 46);
  assert.equal(current.dayOfTerm, 1);
  assert.equal(current.calendarVersion, "pacedu-115-v1");
  assert.equal(current.term, "Term 2");
  const untrustedTypes = recorder.getConfig({ calendarVersion: "pacedu-115-v1", instructionalDayNumber: "46", dayOfTerm: "1", term: "Term 2" });
  assert.equal(typeof untrustedTypes.instructionalDayNumber, "string");
  assert.equal(typeof untrustedTypes.dayOfTerm, "string");
  const legacy = recorder.getConfig({ dayNumber: 7 });
  assert.equal(legacy.dayNumber, 365);
  assert.equal(legacy.calendarVersion, "");
});

test("application loads calendar and compatibility before the engine, bridge, and recorder", () => {
  const html = fs.readFileSync("src/index.html", "utf8");
  const paths = [
    "paceduInstructionalCalendar.js",
    "pacedu115DayCompatibility.js",
    "pacificEducationDailyCurriculumEngine.js",
    "pacificEducationCurriculumDailyLessonsBridge.js",
    "pacificEducationCurriculumCoverageEngine.js",
    "pacificEducationDailyProgressRecorder.js"
  ];
  const positions = paths.map(path => html.indexOf(path));
  assert.ok(positions.every(position => position >= 0), "all required runtime scripts are loaded");
  for (let index = 1; index < positions.length; index += 1) {
    assert.ok(positions[index - 1] < positions[index], paths[index] + " must load after " + paths[index - 1]);
  }
});

test("remaining lesson runtime consumers require explicit markers and retain legacy fallback", () => {
  const renderer = fs.readFileSync("src/js/pacificEducationCurriculumLessonRenderer.js", "utf8");
  const dashboard = fs.readFileSync("src/js/pacificEducationStudentProgressDashboardUI.js", "utf8");
  const dailyLessons = fs.readFileSync("js/dailyLessons.js", "utf8");

  assert.match(renderer, /function generateAndRender\(calendarContext\)/);
  assert.match(renderer, /if \(explicit115 && typeof e\.generate115DayPlan !== "function"\)/);
  assert.match(renderer, /No legacy day was substituted/);
  assert.match(renderer, /e\.generateDailyPlan\(request\)/);

  assert.match(dashboard, /function render\(targetId, calendarContext\)/);
  assert.match(dashboard, /currentEngine\.generate115DayPlan\(dailyPlanRequest\)/);
  assert.match(dashboard, /currentEngine\.generateDailyPlan\(dailyPlanRequest\)/);
  assert.match(dashboard, /calendarVersion: explicit115 \? calendarContext\.calendarVersion : ""/);
  assert.match(dashboard, /dayNumber: dailyPlanRequest\.dayNumber/);

  assert.match(dailyLessons, /function getDailyLesson\(dayNumber, calendarContext\)/);
  assert.match(dailyLessons, /!explicit115 && level === "Class 1"/);
  assert.match(dailyLessons, /explicit115 \? engine\.generate115DayPlan\(request\) : engine\.generateDailyPlan\(request\)/);
});


test("curriculum renderer fails closed instead of routing an explicit 115-day request into the legacy engine", () => {
  const renderer = fs.readFileSync("src/js/pacificEducationCurriculumLessonRenderer.js", "utf8");
  assert.match(renderer, /if \(explicit115 && typeof e\.generate115DayPlan !== "function"\)/);
  assert.match(renderer, /No legacy day was substituted/);
  assert.match(renderer, /var result = explicit115 \?\s*e\.generate115DayPlan\(request\) : e\.generateDailyPlan\(request\)/);
});


test("daily progress flow refuses calendar-context requests without touching legacy Core or storage", () => {
  const writes = [];
  let coreWrites = 0;
  const events = [];
  const window = {
    localStorage: {
      getItem() { return "17"; },
      setItem(key, value) { writes.push([key, value]); }
    },
    PacificEducationCore: {
      getState() { return { lesson: { day: 17 } }; },
      setLesson() { coreWrites += 1; return true; }
    }
  };
  class CustomEvent {
    constructor(type, init) { this.type = type; this.detail = init && init.detail; }
  }
  const document = {
    readyState: "loading",
    addEventListener() {},
    dispatchEvent(event) { events.push(event); }
  };
  const context = { window, document, CustomEvent, console, Number, Math, Object };
  vm.runInNewContext(fs.readFileSync("src/js/pacificEducationDailyProgressFlow.js", "utf8"), context);

  const rejected = window.PacificEducationDailyProgressFlow.setDay(46, {
    calendarVersion: "pacedu-115-v1",
    instructionalDayNumber: 46,
    termId: "Term 2",
    dayOfTerm: 1
  });

  assert.equal(rejected, false);
  assert.equal(coreWrites, 0);
  assert.deepEqual(writes, []);
  assert.deepEqual(events, []);
  assert.equal(window.PacificEducationDailyProgressFlow.getDay(), 17);
});

test("daily progress flow retains its unmarked legacy 365-day setter", () => {
  const writes = [];
  let coreInput = null;
  const window = {
    localStorage: {
      getItem() { return "17"; },
      setItem(key, value) { writes.push([key, value]); }
    },
    PacificEducationCore: {
      getState() { return { lesson: { day: 17 } }; },
      setLesson(input) { coreInput = input; return true; }
    }
  };
  class CustomEvent {
    constructor(type, init) { this.type = type; this.detail = init && init.detail; }
  }
  const document = {
    readyState: "loading",
    addEventListener() {},
    dispatchEvent() {}
  };
  const context = { window, document, CustomEvent, console, Number, Math, Object };
  vm.runInNewContext(fs.readFileSync("src/js/pacificEducationDailyProgressFlow.js", "utf8"), context);

  assert.equal(window.PacificEducationDailyProgressFlow.setDay(365), 365);
  assert.equal(coreInput.day, 365);
  assert.equal(coreInput.lessonId, "class1-day-365");
  assert.deepEqual(writes, [
    ["currentDayNumber", "365"],
    ["currentDay", "Day 365"],
    ["dailyLessonDay", "365"]
  ]);
});


test("teacher daily activity coordinator refuses explicit 115-day context without legacy writes", () => {
  const writes = [];
  let upserts = 0;
  const values = {
    pacificEducationCurriculumCountryCode: "FJ",
    currentDayNumber: "365",
    pacificEducationSubject: "Mathematics",
    pacificEducationTerm: "Term 3"
  };
  const localStorage = {
    getItem(key) { return Object.prototype.hasOwnProperty.call(values, key) ? values[key] : null; },
    setItem(key, value) { writes.push([key, value]); }
  };
  const window = {
    localStorage,
    PacificEducationSchoolIdentity: { getProfile() { return { schoolName: "Synthetic School", schoolId: "school-fixture" }; } },
    PacificEducationCountryConfig: { upsertDailyActivity() { upserts += 1; } },
    addEventListener() {}
  };
  const document = { readyState: "loading", addEventListener() {} };
  const context = { window, document, localStorage, console, Date, Math, Number, String, Object, Array, JSON, setTimeout() {} };
  vm.runInNewContext(fs.readFileSync("src/js/pacificEducationTeacherDailyActivityCoordinator.js", "utf8"), context);

  const result = window.PacificEducationTeacherDailyActivityCoordinator.request({
    calendarVersion: "pacedu-115-v1",
    academicYearId: "synthetic-year",
    termId: "T2",
    dayOfTerm: 1,
    instructionalDayNumber: 46,
    subjectId: "Mathematics",
    classId: "class-fixture"
  });

  assert.equal(result.success, false);
  assert.match(result.reason, /not yet integrated/);
  assert.deepEqual(writes, []);
  assert.equal(upserts, 0);
});


test("legacy dashboard completion refuses explicit 115-day context before Core or storage access", () => {
  const source = fs.readFileSync("js/dashboards.js", "utf8");
  const start = source.indexOf("function completeLesson(calendarContext)");
  assert.notEqual(start, -1);
  const guard = source.indexOf("if (calendarContext && typeof calendarContext === \"object\")", start);
  const auth = source.indexOf("if (!isAuthorized())", start);
  assert.ok(guard > start && guard < auth, "calendar guard must run before authorization, Core reads or writes");
  assert.match(source.slice(start, auth), /return false;/);
});


test("daily progress recorder blocks 115-day evidence until coverage schema carries calendar identity", () => {
  let coverageWrites = 0;
  let events = 0;
  const window = {
    localStorage: { getItem() { return "365"; } },
    PacificEducationTeacherClassRosterContext: {
      getClassId() { return "class-fixture"; },
      getClass() { return { level: "Class 5" }; }
    },
    PacificEducationCurriculumCoverageEngine: { record() { coverageWrites += 1; return { success: true, record: {} }; } },
    PacificEducationCurriculumDailyLessonsBridge: {
      generateDailyLesson() { return { success: true, lesson: { learningAreas: [{ id: "indicator-fixture" }] } }; }
    }
  };
  const document = { dispatchEvent() { events += 1; }, getElementById() { return null; }, createElement() { return { set src(value) {}, onerror: null }; }, head: { appendChild() {} } };
  const context = {
    window, document, console, Date, Math, Number, String, Object, Array, JSON,
    CustomEvent: function CustomEvent() {}
  };
  vm.runInNewContext(fs.readFileSync("src/js/pacificEducationDailyProgressRecorder.js", "utf8"), context);
  const result = window.PacificEducationDailyProgressRecorder.record({
    calendarVersion: "pacedu-115-v1",
    instructionalDayNumber: 46,
    dayOfTerm: 1,
    term: "Term 2",
    subjectId: "Mathematics",
    classId: "class-fixture",
    studentId: "synthetic-student"
  });
  assert.equal(result.success, false);
  assert.match(result.error, /no evidence was written/);
  assert.equal(coverageWrites, 0);
  assert.equal(events, 0);
});
