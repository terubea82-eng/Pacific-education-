const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

function loadRuntime(initialState) {
  const values = new Map();
  if (initialState) values.set("pacificEducationCoreState", JSON.stringify(initialState));
  const writes = [];
  const localStorage = {
    getItem(key) { return values.has(key) ? values.get(key) : null; },
    setItem(key, value) { writes.push({ key, value }); values.set(key, value); }
  };
  const window = { localStorage };
  const context = { window, console, Date, Math, JSON, Object, Array, Number, String, Boolean, RegExp, Error };
  vm.runInNewContext(fs.readFileSync("js/pacificEducationCore.js", "utf8"), context);
  vm.runInNewContext(fs.readFileSync("src/js/paceduInstructionalCalendar.js", "utf8"), context);
  vm.runInNewContext(fs.readFileSync("src/js/pacedu115DayCompatibility.js", "utf8"), context);
  vm.runInNewContext(fs.readFileSync("src/js/pacedu115DayEventSourceContract.js", "utf8"), context);
  vm.runInNewContext(fs.readFileSync("src/js/pacedu115DayProgression.js", "utf8"), context);
  return { window, core: window.PacificEducationCore, adapter: window.PacEdu115DayProgression, values, writes };
}

function validEvent() {
  return {
    schemaVersion: 1,
    calendarVersion: "pacedu-115-v1",
    eventId: "evt-real-core-46",
    academicYearId: "AY-2027",
    termId: "Term 2",
    dayOfTerm: 1,
    instructionalDayNumber: 46,
    classId: "class-5",
    studentId: "student-1",
    subjectId: "Mathematics",
    activityId: "math-46",
    occurredAt: "2026-12-15T00:00:00.000Z",
    provenance: { sourceSystem: "PACEDU_APPROVED_ACTIVITY_REGISTRY", sourceRecordId: "REGISTRY-46", recordedAt: "2026-12-15T00:00:00.000Z" },
    curriculumEvidence: {
      sourceAuthority: "FIJI_MINISTRY_OF_EDUCATION", sourceDocumentId: "DOC-MATH-Y5",
      sourceTitle: "Mathematics Year 5 Syllabus", sourceEdition: "2026 edition",
      indicatorId: "MATH-Y5-OUTCOME-02", sourceUri: "https://education.gov.fj/example",
      verificationStatus: "SOURCE_VERIFIED", verifiedBy: "REVIEWER-1", verifiedAt: "2026-12-14T00:00:00.000Z",
      userReviewStatus: "USER_REVIEWED", reviewedBy: "TEACHER-1", reviewedAt: "2026-12-14T00:00:00.000Z"
    },
    teacherApproval: {
      status: "APPROVED", approvedBy: "TEACHER-1", approvedAt: "2026-12-15T00:00:00.000Z",
      scope: { academicYearId: "AY-2027", calendarVersion: "pacedu-115-v1", classId: "class-5",
        subjectId: "Mathematics", termId: "Term 2", dayOfTerm: 1, instructionalDayNumber: 46, activityId: "math-46" }
    }
  };
}

function targetEvent(day, termId, dayOfTerm, eventId, activityId) {
  const event = {
    ...validEvent(),
    eventId: eventId || "evt-real-core-" + day,
    activityId: activityId || "math-" + day,
    instructionalDayNumber: day,
    termId,
    dayOfTerm
  };
  Object.assign(event.teacherApproval.scope, {
    academicYearId: event.academicYearId,
    calendarVersion: event.calendarVersion,
    classId: event.classId,
    subjectId: event.subjectId,
    termId,
    dayOfTerm,
    instructionalDayNumber: day,
    activityId: event.activityId
  });
  return event;
}

test("real Core blocks unauthorised 115-day updates and leaves lesson/history unchanged", () => {
  const legacy = { day: 365, status: "completed", evidence: { id: "legacy-evidence" } };
  const runtime = loadRuntime({
    lesson: { lessonId: "legacy-lesson", day: 365, subject: "English", status: "completed" },
    learningHistory: [legacy]
  });
  const before = JSON.stringify(runtime.core.getState().learningHistory);
  const result = runtime.adapter.setInstructionalDay(validEvent());
  assert.equal(result.success, false);
  assert.equal(result.reason, "PROTECTED_CORE_REJECTED");
  assert.equal(runtime.core.getState().lesson.day, 365);
  assert.equal(JSON.stringify(runtime.core.getState().learningHistory), before);
});

test("real authorised Core accepts explicit 115-day lesson while preserving legacy history", () => {
  const legacy = { day: 365, status: "completed", evidence: { id: "legacy-evidence" } };
  const runtime = loadRuntime({
    lesson: { lessonId: "legacy-lesson", day: 365, subject: "English", status: "completed" },
    learningHistory: [legacy]
  });
  assert.equal(runtime.core.authorizeUser({
    authorized: true, prototypeSession: true, role: "teacher", userId: "test-teacher"
  }), true);

  assert.ok(runtime.core.setStudent({ studentId: "student-1", classId: "class-5" }));
  const beforeHistory = JSON.stringify(runtime.core.getState().learningHistory);
  const result = runtime.adapter.setInstructionalDay(validEvent());
  assert.equal(result.success, true);
  assert.equal(runtime.core.getState().lesson.day, 46);
  assert.equal(runtime.core.getState().lesson.calendarVersion, "pacedu-115-v1");
  assert.equal(runtime.core.getState().lesson.eventId, "evt-real-core-46");
  assert.equal(JSON.stringify(runtime.core.getState().learningHistory), beforeHistory);

  const persisted = JSON.parse(runtime.values.get("pacificEducationCoreState"));
  assert.equal(persisted.lesson.day, 46);
  assert.deepEqual(persisted.learningHistory, [legacy]);
  assert.ok(runtime.writes.length > 0);
});

test("real Core refuses unverified or unapproved curriculum evidence without changing lesson or legacy history", () => {
  const runtime = loadRuntime({
    lesson: { lessonId: "legacy-lesson", day: 365, subject: "English", status: "completed" },
    learningHistory: [{ day: 365, status: "completed" }]
  });
  assert.equal(runtime.core.authorizeUser({
    authorized: true, prototypeSession: true, role: "teacher", userId: "test-teacher"
  }), true);
  assert.ok(runtime.core.setStudent({ studentId: "student-1", classId: "class-5" }));
  const before = JSON.stringify(runtime.core.getState());
  const unverified = validEvent();
  unverified.curriculumEvidence.verificationStatus = "NOT_YET_MAPPED";
  assert.equal(runtime.adapter.setInstructionalDay(unverified).reason, "CURRICULUM_SOURCE_NOT_VERIFIED");
  const unapproved = validEvent();
  unapproved.teacherApproval.status = "PENDING_TEACHER_REVIEW";
  assert.equal(runtime.adapter.setInstructionalDay(unapproved).reason, "TEACHER_APPROVAL_SCOPE_MISMATCH");
  assert.equal(JSON.stringify(runtime.core.getState()), before);
});

test("real Core rejects an event for a different learner or class without changing the current lesson", () => {
  const runtime = loadRuntime({
    lesson: { lessonId: "legacy-lesson", day: 365, subject: "English", status: "completed" },
    learningHistory: [{ day: 365, status: "completed" }]
  });
  assert.equal(runtime.core.authorizeUser({
    authorized: true, prototypeSession: true, role: "teacher", userId: "test-teacher"
  }), true);
  assert.ok(runtime.core.setStudent({ studentId: "student-1", classId: "class-5" }));
  const before = JSON.stringify(runtime.core.getState().lesson);
  const wrongStudent = validEvent();
  wrongStudent.studentId = "student-2";
  assert.equal(runtime.adapter.setInstructionalDay(wrongStudent).reason, "LEARNER_CONTEXT_MISMATCH");
  const wrongClass = validEvent();
  wrongClass.classId = "class-6";
  assert.equal(runtime.adapter.setInstructionalDay(wrongClass).reason, "LEARNER_CONTEXT_MISMATCH");
  assert.equal(JSON.stringify(runtime.core.getState().lesson), before);
});

test("115-day reads fail closed when authorization or active learner/class context changes", () => {
  const runtime = loadRuntime({
    lesson: { lessonId: "legacy-lesson", day: 365, subject: "English", status: "completed" },
    learningHistory: [{ day: 365, status: "completed" }]
  });
  assert.equal(runtime.adapter.getCurrent(), null);
  assert.equal(runtime.core.authorizeUser({
    authorized: true, prototypeSession: true, role: "teacher", userId: "test-teacher"
  }), true);
  assert.ok(runtime.core.setStudent({ studentId: "student-1", classId: "class-5" }));
  assert.equal(runtime.adapter.setInstructionalDay(validEvent()).success, true);
  assert.equal(runtime.adapter.getCurrent().instructionalDayNumber, 46);
  assert.ok(runtime.core.setStudent({ studentId: "student-2", classId: "class-5" }));
  assert.equal(runtime.adapter.getCurrent(), null);
  assert.ok(runtime.core.setStudent({ studentId: "student-1", classId: "class-6" }));
  assert.equal(runtime.adapter.getCurrent(), null);
});


test("adjacent 115-day movement requires a real event factory and preserves learner context", () => {
  const runtime = loadRuntime({
    lesson: { lessonId: "legacy-lesson", day: 365, subject: "Mathematics", status: "completed" },
    learningHistory: [{ day: 365, status: "completed" }]
  });
  assert.equal(runtime.core.authorizeUser({
    authorized: true, prototypeSession: true, role: "teacher", userId: "test-teacher"
  }), true);
  assert.ok(runtime.core.setStudent({ studentId: "student-1", classId: "class-5" }));
  assert.equal(runtime.adapter.setInstructionalDay(validEvent()).success, true);
  assert.equal(runtime.adapter.moveAdjacent(1).reason, "EVENT_FACTORY_REQUIRED");
  const moved = runtime.adapter.moveAdjacent(-1, ({ targetDay, targetTerm, targetDayOfTerm }) =>
    targetEvent(targetDay, targetTerm, targetDayOfTerm));
  assert.equal(moved.success, true);
  assert.equal(runtime.adapter.getCurrent().instructionalDayNumber, 45);
  assert.equal(runtime.core.getState().lesson.termId, "Term 1");
  assert.deepEqual(runtime.core.getState().learningHistory, [{ day: 365, status: "completed" }]);
});

test("adjacent 115-day movement rejects fabricated target or changed learner context", () => {
  const runtime = loadRuntime({
    lesson: { lessonId: "legacy-lesson", day: 365, subject: "Mathematics", status: "completed" },
    learningHistory: []
  });
  assert.equal(runtime.core.authorizeUser({
    authorized: true, prototypeSession: true, role: "teacher", userId: "test-teacher"
  }), true);
  assert.ok(runtime.core.setStudent({ studentId: "student-1", classId: "class-5" }));
  assert.equal(runtime.adapter.setInstructionalDay(validEvent()).success, true);
  const before = JSON.stringify(runtime.core.getState().lesson);
  const wrongTarget = runtime.adapter.moveAdjacent(1, () => validEvent());
  assert.equal(wrongTarget.reason, "EVENT_TARGET_MISMATCH");
  const wrongContext = runtime.adapter.moveAdjacent(1, ({ targetDay, targetTerm, targetDayOfTerm }) => ({
    ...targetEvent(targetDay, targetTerm, targetDayOfTerm, "wrong-context"),
    studentId: "student-2"
  }));
  assert.equal(wrongContext.reason, "EVENT_CONTEXT_MISMATCH");
  assert.equal(JSON.stringify(runtime.core.getState().lesson), before);
});

test("adjacent 115-day movement stops at the 1 and 115 calendar boundaries", () => {
  const runtime = loadRuntime({
    lesson: { lessonId: "legacy-lesson", day: 365, subject: "Mathematics", status: "completed" },
    learningHistory: []
  });
  assert.equal(runtime.core.authorizeUser({
    authorized: true, prototypeSession: true, role: "teacher", userId: "test-teacher"
  }), true);
  assert.ok(runtime.core.setStudent({ studentId: "student-1", classId: "class-5" }));
  const eventAt = (day, termId, dayOfTerm) => targetEvent(day, termId, dayOfTerm);
  assert.equal(runtime.adapter.setInstructionalDay(eventAt(1, "Term 1", 1)).success, true);
  assert.equal(runtime.adapter.moveAdjacent(-1, () => { throw new Error("must not request an event"); }).reason, "CALENDAR_BOUNDARY");
  assert.equal(runtime.adapter.setInstructionalDay(eventAt(115, "Term 3", 25)).success, true);
  assert.equal(runtime.adapter.moveAdjacent(1, () => { throw new Error("must not request an event"); }).reason, "CALENDAR_BOUNDARY");
});


test("adjacent-day availability reports authorization, provider and calendar boundaries without writes", () => {
  const runtime = loadRuntime({
    lesson: { lessonId: "legacy-lesson", day: 365, subject: "Mathematics", status: "completed" },
    learningHistory: [{ day: 365, status: "completed" }]
  });
  assert.equal(runtime.adapter.canMoveAdjacent(1, () => ({})).reason, "NO_AUTHORIZED_115_DAY_CONTEXT");
  assert.equal(runtime.core.authorizeUser({
    authorized: true, prototypeSession: true, role: "teacher", userId: "test-teacher"
  }), true);
  assert.ok(runtime.core.setStudent({ studentId: "student-1", classId: "class-5" }));
  assert.equal(runtime.adapter.setInstructionalDay(validEvent()).success, true);
  assert.equal(runtime.adapter.canMoveAdjacent(1).reason, "EVENT_FACTORY_REQUIRED");
  assert.equal(runtime.adapter.canMoveAdjacent(0, () => ({})).reason, "INVALID_DIRECTION");
  const next = runtime.adapter.canMoveAdjacent(1, () => ({}));
  assert.equal(next.available, true);
  assert.equal(next.targetDay, 47);
  assert.equal(next.targetTerm, "Term 2");
  assert.equal(next.targetDayOfTerm, 2);
  const writesBeforeAvailability = runtime.writes.length;
  assert.equal(runtime.adapter.canMoveAdjacent(1, () => ({})).available, true);
  assert.equal(runtime.writes.length, writesBeforeAvailability);
  assert.equal(runtime.adapter.setInstructionalDay({
    ...validEvent(), instructionalDayNumber: 1, termId: "Term 1", dayOfTerm: 1
  }).success, true);
  const writesAtBoundary = runtime.writes.length;
  assert.equal(runtime.adapter.canMoveAdjacent(-1, () => ({})).reason, "CALENDAR_BOUNDARY");
  assert.equal(runtime.writes.length, writesAtBoundary);
  assert.equal(runtime.core.getState().lesson.day, 1);
  assert.equal(JSON.stringify(runtime.core.getState().learningHistory), JSON.stringify([{ day: 365, status: "completed" }]));
});

test("adjacent 115-day movement fails closed when the protected Core state read fails", () => {
  const runtime = loadRuntime({
    lesson: { lessonId: "legacy-lesson", day: 365, subject: "Mathematics", status: "completed" },
    learningHistory: [{ day: 365, status: "completed" }]
  });
  assert.equal(runtime.core.authorizeUser({
    authorized: true, prototypeSession: true, role: "teacher", userId: "test-teacher"
  }), true);
  assert.ok(runtime.core.setStudent({ studentId: "student-1", classId: "class-5" }));
  assert.equal(runtime.adapter.setInstructionalDay(validEvent()).success, true);

  const originalGetState = runtime.core.getState.bind(runtime.core);
  let reads = 0;
  runtime.window.PacificEducationCore = {
    getState() {
      reads += 1;
      if (reads === 2) throw new Error("simulated protected Core state failure");
      return originalGetState();
    },
    setLesson: runtime.core.setLesson.bind(runtime.core)
  };

  let result;
  assert.doesNotThrow(() => {
    result = runtime.adapter.moveAdjacent(1, ({ targetDay, targetTerm, targetDayOfTerm }) =>
      targetEvent(targetDay, targetTerm, targetDayOfTerm));
  });
  assert.equal(result.success, false);
  assert.equal(result.reason, "PROTECTED_CORE_UNAVAILABLE");
  assert.equal(originalGetState().lesson.day, 46);
  assert.deepEqual(originalGetState().learningHistory, [{ day: 365, status: "completed" }]);
});
