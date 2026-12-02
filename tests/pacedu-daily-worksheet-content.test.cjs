const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

const source = fs.readFileSync("src/js/paceduDailyWorksheetContent.js", "utf8");
const termPlanSource = fs.readFileSync("src/js/paceduTermLearningPlan.js", "utf8");

function load() {
  const originalDayOne = { title: "Day 1 diagnostic must be preserved", day: 1 };
  const window = {
    PacificEducationEnglishWorksheetLibrary: {
      getWorksheet() { return originalDayOne; },
      levels: ["ECE", "Class 1"],
      subjects: [],
      abilities: []
    }
  };
  vm.runInNewContext(termPlanSource, { window, Object, Array, String, Number, Math, RegExp });
  vm.runInNewContext(source, { window, Object, Array, String, Number, Math, RegExp });
  return window;
}

test("every listed subject produces four concrete questions with answer explanations", () => {
  const api = load().PacEduDailyWorksheetContent;
  assert.ok(api.subjects.length >= 10);
  for (const subject of api.subjects) {
    const worksheet = api.getWorksheet("Class 1", subject, 2, "developing");
    assert.equal(worksheet.subject, subject);
    assert.equal(worksheet.questions.length, 4, subject);
    assert.equal(worksheet.answerKey.length, 4, subject);
    assert.ok(worksheet.readingText.length > 20, subject);
    assert.ok(worksheet.questions.every(q => q.prompt && q.options && q.answer && q.why && (q.options.length ? q.options[q.correctOption] === q.answer : q.type === "Oral / picture response")), subject);
    assert.ok(worksheet.answerKey.every(a => a.answer && a.explanation), subject);
    assert.equal(worksheet.status, "DRAFT_REQUIRES_OFFICIAL_OUTCOME_MAPPING");
  }
});

test("Maths answer keys calculate correctly for market money and rainfall examples", () => {
  const api = load().PacEduDailyWorksheetContent;
  const market = api.getWorksheet("Class 1", "Mathematics", 3, "expected");
  assert.equal(market.topic, "Market money");
  assert.equal(market.questions[0].answer, "$12");
  assert.equal(market.questions[1].answer, "$8");
  const rain = api.getWorksheet("Form 5", "Mathematics", 4, "expected");
  assert.equal(rain.topic, "Rainfall data");
  assert.equal(rain.questions[1].answer, "16 mm");
  assert.equal(rain.questions[3].answer, "4 mm");
});

test("levels and four ability bands produce differentiated directions", () => {
  const api = load().PacEduDailyWorksheetContent;
  const support = api.getWorksheet("ECE", "English", 2, "support");
  const extension = api.getWorksheet("Form 7", "English", 2, "extension");
  assert.ok(support.tasks[0].includes("COPPER"));
  assert.ok(extension.tasks[0].includes("GOLD"));
  assert.equal(support.responseLines, 2);
  assert.equal(extension.responseLines, 7);
});

test("day one diagnostic is not overwritten and wrapper exposes the daily bank", () => {
  const window = load();
  assert.equal(window.PacificEducationEnglishWorksheetLibrary.getWorksheet("Class 1", "initial-assessment", 1, "English").title,
    "Day 1 diagnostic must be preserved");
  assert.equal(window.PacificEducationEnglishWorksheetLibrary.dailyContentEnhanced, true);
  assert.equal(typeof window.PacificEducationEnglishWorksheetLibrary.getDailyContentWorksheet, "function");
});

test("Fijian language packs require verified teacher-provided text rather than invented translations", () => {
  const api = load().PacEduDailyWorksheetContent;
  for (const subject of ["iTaukei Language", "Hindi"]) {
    const worksheet = api.getWorksheet("Class 4", subject, 2, "developing");
    assert.ok(worksheet.readingText.includes("Teacher: insert"));
    assert.ok(worksheet.sourceNote.includes("current Fiji Ministry syllabus"));
  }
});

test("all Fiji levels and four ability bands return complete differentiated worksheets", () => {
  const api = load().PacEduDailyWorksheetContent;
  assert.deepEqual(JSON.parse(JSON.stringify(api.levels)), [
    "ECE", "Class 1", "Class 2", "Class 3", "Class 4", "Class 5", "Class 6", "Class 7", "Class 8",
    "Form 3", "Form 4", "Form 5", "Form 6", "Form 7"
  ]);
  for (const level of api.levels) {
    for (const subject of api.subjects) {
      for (const ability of ["support", "developing", "expected", "extension"]) {
        const worksheet = api.getWorksheet(level, subject, 2, ability);
        assert.equal(worksheet.level, level);
        assert.equal(worksheet.subject, subject);
        assert.equal(worksheet.ability, ability);
        assert.equal(worksheet.questions.length, 4);
        assert.equal(worksheet.answerKey.length, 4);
        assert.ok(worksheet.tasks.length >= 3);
        assert.ok(worksheet.sourceNote.includes("source mapping pending"));
        for (const q of worksheet.questions) {
          if (q.options.length) assert.equal(q.options[q.correctOption], q.answer);
          else assert.equal(q.type, "Oral / picture response");
        }
      }
    }
  }
});

test("the scheduled curriculum workspace uses the selected subject, not a hard-coded English worksheet", () => {
  const api = load().PacEduDailyWorksheetContent;
  const library = fs.readFileSync("src/js/pacificEducationEnglishWorksheetLibrary.js", "utf8");
  assert.match(library, /var isCurriculumSchedule/);
  assert.match(library, /subject: subjectSelect\.value, term: termSelect\.value/);
  assert.match(library, /makeWorksheet\(levelSelect\.value, "initial-assessment", 1, subjectSelect\.value\)/);
  for (const subject of api.subjects) {
    const worksheet = api.getCurriculumWorksheet({
      level: "Class 4", subject, term: "T1", week: 2, day: 3, ability: "developing"
    });
    assert.equal(worksheet.subject, subject);
    assert.equal(worksheet.curriculumSchedule.verificationStatus, "NOT_YET_MAPPED");
    assert.equal(worksheet.questions.length, 4);
    assert.equal(worksheet.answerKey.length, 4);
  }
});

test("every scheduled subject and supported level receives a five-step see-read-hear lesson with an honest curriculum trace", () => {
  const api = load().PacEduDailyWorksheetContent;
  const levels = ["ECE","Class 1","Class 2","Class 3","Class 4","Class 5","Class 6","Class 7","Class 8","Form 3","Form 4","Form 5","Form 6","Form 7"];
  for (const level of levels) {
    for (const subject of api.subjects) {
      const worksheet = api.getCurriculumWorksheet({
        level, subject, term: "T1", week: 1, day: 2, ability: "developing"
      });
      assert.equal(worksheet.level, level);
      assert.equal(worksheet.subject, subject);
      assert.ok(worksheet.dailyLesson, level + " / " + subject);
      assert.equal(worksheet.dailyLesson.steps.length, 5);
      assert.equal(Array.from(worksheet.dailyLesson.steps, x => x.mode).join("|"),
        ["SEE / VIDEO FRAME", "READ", "HEAR / AUDIO", "TRY", "CHECK / REFLECT"].join("|"));
      assert.ok(worksheet.dailyLesson.audioNarration.transcript.length > 80);
      assert.ok(worksheet.dailyLesson.learnerText.passage.length > 10);
      assert.ok(worksheet.dailyLesson.workedExample.length > 10);
      assert.equal(worksheet.dailyLesson.curriculumAlignment.level, level);
      assert.equal(worksheet.dailyLesson.curriculumAlignment.subject, subject);
      assert.equal(worksheet.dailyLesson.curriculumAlignment.achievementIndicator, null);
      assert.equal(worksheet.dailyLesson.curriculumAlignment.verificationStatus, "NOT_YET_MAPPED");
      assert.match(worksheet.dailyLesson.curriculumAlignment.rule, /Do not invent an official achievement indicator/);
    }
  }
});

test("daily concept focus changes by day and each supported class has its own learning target", () => {
  const api = load().PacEduDailyWorksheetContent;
  const levels = ["ECE","Class 1","Class 2","Class 3","Class 4","Class 5","Class 6","Class 7","Class 8","Form 3","Form 4","Form 5","Form 6","Form 7"];
  const objectives = levels.map(level => api.getCurriculumWorksheet({
    level,subject:"Mathematics",term:"T1",week:2,day:3,ability:"expected"
  }).dailyLesson.classLevelObjective);
  assert.equal(new Set(objectives).size, levels.length);
  const dailyConcepts = [1,2,3,4,5].map(day => api.getCurriculumWorksheet({
    level:"Class 4",subject:"Science",term:"T1",week:2,day,ability:"developing"
  }).dailyLesson.learningConcept);
  assert.equal(new Set(dailyConcepts).size, 5);
  const learner = api.getCurriculumWorksheet({
    level:"Class 4",subject:"Science",term:"T1",week:2,day:4,ability:"developing"
  }).dailyLesson;
  assert.match(learner.learningIntention, /apply the skill to a new example/i);
  assert.match(learner.classLevelObjective, /Class 4|Explain the concept/i);
});

test("a matching class-specific indicator is attached only as a candidate until reviewed", () => {
  const window = load();
  window.PacificEducationAchievementDistributionEngine = {
    buildDailyIndicatorPlan(filters) {
      assert.equal(filters.classId, "CLASS-1-A");
      assert.equal(filters.level, "Class 1");
      assert.equal(filters.subjectId, "English");
      assert.equal(filters.term, "Term 1");
      return {assignment:{
        classId:"CLASS-1-A",level:"Class 1",subjectId:"English",term:"Term 1",
        indicatorId:"C1-ENG-P-002",indicatorText:"Respond to a short spoken message.",
        strand:"Speaking and Listening",sourceStatus:"unverified",productionEligible:false
      }};
    }
  };
  const worksheet = window.PacEduDailyWorksheetContent.getCurriculumWorksheet({
    level:"Class 1",subject:"English",term:"T1",curriculumTerm:"Term 1",
    week:1,day:2,dayNumber:2,ability:"developing",classReference:"CLASS-1-A"
  });
  assert.equal(worksheet.dailyLesson.curriculumAlignment.candidateIndicator.id,"C1-ENG-P-002");
  assert.equal(worksheet.dailyLesson.curriculumAlignment.candidateIndicator.status,"PENDING_TEACHER_REVIEW");
  assert.equal(worksheet.dailyLesson.curriculumAlignment.achievementIndicator,null);
  assert.equal(worksheet.dailyLesson.curriculumAlignment.verificationStatus,"NOT_YET_MAPPED");
  const mismatched = window.PacEduDailyWorksheetContent.getCurriculumWorksheet({
    level:"Class 1",subject:"English",term:"T1",curriculumTerm:"Term 1",
    week:1,day:2,dayNumber:2,ability:"developing",classReference:"OTHER-CLASS"
  });
  assert.equal(mismatched.dailyLesson.curriculumAlignment.candidateIndicator,undefined);
});

test("Class 1 English Day 2 starts with the planned introduction activity", () => {
  const worksheet = load().PacEduDailyWorksheetContent.getWorksheet("Class 1", "English", 2, "expected");
  assert.equal(worksheet.topic, "Who am I? — Class 1 Term 1 Week 1");
  assert.equal(worksheet.answerKey[0].answer, "Class 1");
});


test("term-week-day scheduler returns concrete worksheets with explicit curriculum verification fields", () => {
  const api = load().PacEduDailyWorksheetContent;
  assert.equal(typeof api.getCurriculumWorksheet, "function");
  for (const term of [
    ["T1", 9], ["T2", 9], ["T3", 5], ["ASSESSMENT", 1],
    ["INTERVENTION", 5], ["REVISION", 2], ["EXAMS", 2]
  ]) {
    for (let week = 1; week <= term[1]; week += 1) {
      for (let day = 2; day <= 5; day += 1) {
        const worksheet = api.getCurriculumWorksheet({
          level: "Class 1", subject: "English", term: term[0],
          week, day, ability: "developing"
        });
        if (term[0] === "T1" && week === 1 && day === 1) {
          assert.equal(worksheet.status, "NOT_FOUND", "Day 1 baseline is handled by the separate diagnostic flow");
          continue;
        }
        assert.notEqual(worksheet.status, "NOT_FOUND");
        assert.equal(worksheet.curriculumSchedule.termId, term[0]);
        assert.equal(worksheet.curriculumSchedule.week, week);
        assert.equal(worksheet.curriculumSchedule.day, day);
        assert.equal(worksheet.questions.length, 4);
        assert.equal(worksheet.answerKey.length, 4);
        assert.equal(worksheet.curriculumSchedule.verificationStatus, "NOT_YET_MAPPED");
        assert.equal(worksheet.curriculumSchedule.achievementIndicator, null);
      }
    }
  }
  assert.equal(api.getCurriculumWorksheet({term:"T3",week:6,day:1}).status, "NOT_FOUND");
  assert.equal(api.getCurriculumWorksheet({term:"T1",week:10,day:1}).status, "NOT_FOUND");
  assert.equal(api.getCurriculumWorksheet({term:"T2",week:10,day:1}).status, "NOT_FOUND");
});


test("teacher weekly planner selects a day and displays the daily example, questions and teacher key", () => {
  const planner = fs.readFileSync("src/js/paceduFijiCurriculumWeeklyActivities.js", "utf8");
  assert.match(planner, /paceduFijiCurriculumDay/);
  assert.match(planner, /getCurriculumWorksheet/);
  assert.match(planner, /Practice example:/);
  assert.match(planner, /Teacher answer key and curriculum check/);
  assert.match(planner, /daily\.questions\.forEach/);
  assert.match(planner, /Print student worksheet/);
  assert.match(planner, /pacedu-print-daily-worksheet/);
  assert.match(planner, /#paceduFijiWeeklyCurriculumPreview details\{display:none!important\}/);
});


test("scheduled English worksheets provide level-appropriate reading and four answer-keyed questions", () => {
  const api = load().PacEduDailyWorksheetContent;
  const levels = ["ECE","Class 1","Class 3","Class 6","Class 8","Form 3","Form 5","Form 7"];
  for (const level of levels) {
    for (const ability of ["support","developing","expected","extension"]) {
      const baseline = api.getCurriculumWorksheet({
        level, subject: "English", term: "T1", week: 1, day: 1, ability
      });
      assert.equal(baseline.status, "NOT_FOUND");
      for (let day = 2; day <= 5; day += 1) {
        const worksheet = api.getCurriculumWorksheet({
          level, subject: "English", term: "T1", week: 1, day, ability
        });
        assert.equal(worksheet.level, level);
        assert.equal(worksheet.subject, "English");
        assert.equal(worksheet.ability, ability);
        assert.equal(worksheet.questions.length, 4);
        assert.equal(worksheet.answerKey.length, 4);
        assert.ok(worksheet.readingText.length > 40);
        assert.ok(worksheet.topic.includes(["main topic","important words","connect sentences","evidence","independent response"][day-1]));
        assert.equal(worksheet.curriculumSchedule.verificationStatus, "NOT_YET_MAPPED");
        assert.equal(worksheet.status, "DRAFT_REQUIRES_OFFICIAL_OUTCOME_MAPPING");
        assert.ok(worksheet.answerKey.every(item => item.answer && item.explanation));
        for (const question of worksheet.questions) {
          if (question.options.length) assert.equal(question.options[question.correctOption], question.answer);
        }
      }
    }
  }
  const ece = api.getCurriculumWorksheet({level:"ECE",subject:"English",term:"T1",week:1,day:2,ability:"support"});
  const form7 = api.getCurriculumWorksheet({level:"Form 7",subject:"English",term:"T1",week:1,day:2,ability:"extension"});
  assert.notEqual(ece.readingText, form7.readingText);
  assert.match(ece.tasks[0], /COPPER/);
  assert.match(form7.tasks[0], /GOLD/);
});


test("English curriculum worksheet carries candidate source metadata without falsely certifying alignment", () => {
  const api = load().PacEduDailyWorksheetContent;
  const candidate = api.getCurriculumWorksheet({level:"Class 1",subject:"English",term:"T1",week:1,day:2,ability:"developing"});
  assert.equal(candidate.curriculumSchedule.verificationStatus, "NOT_YET_MAPPED");
  assert.equal(candidate.status, "DRAFT_REQUIRES_OFFICIAL_OUTCOME_MAPPING");
  assert.equal(candidate.curriculumSchedule.candidateSource.title, "Year 1 English — Language, Literacy and Communication");
  assert.match(candidate.curriculumSchedule.candidateSource.url, /^https:\/\//);
  assert.match(candidate.curriculumSchedule.candidateSource.authorityStatus, /THIRD_PARTY_HOSTED_COPY/);
  assert.match(candidate.sourceNote, /current authorized school\/FEMIS\/Ministry copy/);
  const other = api.getCurriculumWorksheet({level:"Form 7",subject:"English",term:"T2",week:3,day:1,ability:"extension"});
  assert.equal(other.curriculumSchedule.candidateSource, null);
  assert.equal(other.curriculumSchedule.verificationStatus, "NOT_YET_MAPPED");
});


test("English practice targets progress specifically by class from ECE through Form 7", () => {
  const api = load().PacEduDailyWorksheetContent;
  const levels = ["ECE","Class 1","Class 2","Class 3","Class 4","Class 5","Class 6","Class 7","Class 8","Form 3","Form 4","Form 5","Form 6","Form 7"];
  const targets = levels.map(level => {
    const worksheet = api.getCurriculumWorksheet({level,subject:"English",term:"T1",week:1,day:2,ability:"expected"});
    assert.ok(worksheet.tasks.some(task => task.startsWith("Class-level target: ")), level);
    assert.ok(worksheet.tasks.some(task => task.includes("Write") || task.includes("Show,")), level);
    assert.match(worksheet.readingText, /Class-level practice target:/, level);
    assert.equal(worksheet.status, "DRAFT_REQUIRES_OFFICIAL_OUTCOME_MAPPING");
    return worksheet.tasks.find(task => task.startsWith("Class-level target: "));
  });
  assert.equal(new Set(targets).size, levels.length);
  assert.equal(api.getCurriculumWorksheet({level:"ECE",subject:"English",term:"T1",week:1,day:2,ability:"expected"}).responseLines, 2);
  assert.equal(api.getCurriculumWorksheet({level:"Form 7",subject:"English",term:"T1",week:1,day:2,ability:"expected"}).responseLines, 14);
});

test("term plan follows nine weeks in Terms 1 and 2 and five weeks in Term 3", () => {
  const api = load().PacEduTermLearningPlan;
  assert.equal(api.getTermPlan({term:"T1"}).weeks, 9);
  assert.equal(api.getTermPlan({term:"T2"}).weeks, 9);
  assert.equal(api.getTermPlan({term:"T3"}).weeks, 5);
  assert.equal(api.getTermPlan({term:"T1"}).teachingDays, 45);
  assert.equal(api.getTermPlan({term:"T2"}).weeksPlan.length, 9);
  assert.equal(api.getTermPlan({term:"T3"}).weeksPlan.length, 5);
  assert.match(api.getTermPlan({term:"T1"}).note, /current authorised Fiji syllabus/i);
});

test("revision practice is generated by class, subject and ability without claiming official exam status", () => {
  const window = load();
  for (const subject of ["English","Mathematics","Science","Social Studies","Healthy Living","Physical Education","Arts and Crafts","Music","Digital Literacy","iTaukei Language","Hindi"]) {
    const paper = window.PacEduTermLearningPlan.getRevisionPaper({level:"Class 4",subject,term:"T2",ability:"support"});
    assert.equal(paper.subject, subject);
    assert.equal(paper.term, "Term 2");
    assert.equal(paper.ability, "support");
    assert.equal(paper.officialExamPaper, false);
    assert.equal(paper.status, "PRACTICE_PAPER_REQUIRES_TEACHER_REVIEW");
    assert.ok(paper.questions.length > 0, subject);
    assert.equal(paper.questions.length, paper.answerKey.length, subject);
  }
  const form7 = window.PacEduTermLearningPlan.getRevisionPaper({level:"Form 7",subject:"Mathematics",term:"T3",ability:"extension"});
  assert.equal(form7.level,"Form 7");
  assert.equal(form7.ability,"extension");
  assert.ok(form7.questions.length > 0);
});

test("unsupported subjects fail closed and never receive English fallback content", () => {
  const api = load().PacEduDailyWorksheetContent;
  for (const subject of ["Phonics", "Agriculture", "Home Economics", "Computer Studies", "Urdu", "Rotuman", "Unlisted Subject"]) {
    const worksheet = api.getWorksheet("Class 4", subject, 2, "expected");
    assert.equal(worksheet.status, "NOT_FOUND", subject);
    assert.equal(worksheet.subject, subject);
    assert.equal(worksheet.contentCompleteness, "NOT_IMPLEMENTED");
    assert.equal(worksheet.uniqueDailyContentVerified, false);
    assert.equal(worksheet.releaseEligible, false);
    assert.deepEqual(worksheet.questions, []);
    assert.deepEqual(worksheet.answerKey, []);
    assert.match(worksheet.instructions, /Do not substitute another subject/);
  }
});

test("Class 3 Mathematics Day 2 is connected to the subject worksheet bank for all four pathways", () => {
  const api = load().PacEduDailyWorksheetContent;
  for (const ability of ["support", "developing", "expected", "extension"]) {
    const worksheet = api.getWorksheet("Class 3", "Mathematics", 2, ability);
    assert.equal(worksheet.topic, "Place value: hundreds, tens and ones");
    assert.equal(worksheet.questions.length, 4);
    assert.equal(worksheet.answerKey.length, 4);
    assert.ok(worksheet.tasks.length >= 3);
    assert.equal(worksheet.status, "PENDING_TEACHER_REVIEW");
    assert.match(worksheet.sourceNote, /source mapping pending/);
    for (const q of worksheet.questions) assert.equal(q.options[q.correctOption], q.answer);
  }
});

test("Class 3 Mathematics Day 3 comparison worksheet is connected for all four pathways", () => {
  const api = load().PacEduDailyWorksheetContent;
  for (const ability of ["support", "developing", "expected", "extension"]) {
    const worksheet = api.getWorksheet("Class 3", "Mathematics", 3, ability);
    assert.equal(worksheet.topic, "Compare and order three-digit numbers");
    assert.equal(worksheet.questions.length, 4);
    assert.equal(worksheet.answerKey.length, 4);
    assert.ok(worksheet.tasks.length >= 3);
    assert.equal(worksheet.status, "PENDING_TEACHER_REVIEW");
    assert.match(worksheet.sourceNote, /source mapping pending/i);
    for (const q of worksheet.questions) assert.equal(q.options[q.correctOption], q.answer);
  }
});


test("Class 3 Mathematics Day 4 addition worksheet is connected for all four pathways", () => {
  const api = load().PacEduDailyWorksheetContent;
  for (const ability of ["support", "developing", "expected", "extension"]) {
    const worksheet = api.getWorksheet("Class 3", "Mathematics", 4, ability);
    assert.equal(worksheet.topic, "Add three-digit numbers without regrouping");
    assert.equal(worksheet.questions.length, 4);
    assert.equal(worksheet.answerKey.length, 4);
    assert.ok(worksheet.tasks.length >= 3);
    assert.equal(worksheet.status, "PENDING_TEACHER_REVIEW");
    assert.match(worksheet.sourceNote, /source mapping pending/i);
    for (const q of worksheet.questions) assert.equal(q.options[q.correctOption], q.answer);
  }
});


test("Class 3 Mathematics Day 5 regrouping worksheet is connected for all four pathways", () => {
  const api = load().PacEduDailyWorksheetContent;
  for (const ability of ["support", "developing", "expected", "extension"]) {
    const worksheet = api.getWorksheet("Class 3", "Mathematics", 5, ability);
    assert.equal(worksheet.topic, "Add three-digit numbers with regrouping");
    assert.equal(worksheet.questions.length, 4);
    assert.equal(worksheet.answerKey.length, 4);
    assert.equal(worksheet.status, "PENDING_TEACHER_REVIEW");
    assert.match(worksheet.sourceNote, /source mapping pending/i);
    for (const q of worksheet.questions) assert.equal(q.options[q.correctOption], q.answer);
  }
});


test("Class 3 Mathematics Day 6 subtraction worksheet is connected for all four pathways", () => {
  const api = load().PacEduDailyWorksheetContent;
  for (const ability of ["support", "developing", "expected", "extension"]) {
    const worksheet = api.getWorksheet("Class 3", "Mathematics", 6, ability);
    assert.equal(worksheet.topic, "Subtract three-digit numbers without regrouping");
    assert.equal(worksheet.day, 6);
    assert.equal(worksheet.questions.length, 4);
    assert.equal(worksheet.answerKey.length, 4);
    assert.equal(worksheet.status, "PENDING_TEACHER_REVIEW");
    assert.match(worksheet.sourceNote, /source mapping pending/i);
    for (const q of worksheet.questions) assert.equal(q.options[q.correctOption], q.answer);
  }
});

test("Class 3 Mathematics Day 7 multiplication worksheet is connected for all four pathways", () => {
  const api = load().PacEduDailyWorksheetContent;
  for (const ability of ["support", "developing", "expected", "extension"]) {
    const worksheet = api.getWorksheet("Class 3", "Mathematics", 7, ability);
    assert.equal(worksheet.topic, "Multiplication as equal groups and arrays");
    assert.equal(worksheet.day, 7);
    assert.equal(worksheet.questions.length, 4);
    assert.equal(worksheet.answerKey.length, 4);
    assert.equal(worksheet.status, "PENDING_TEACHER_REVIEW");
    assert.match(worksheet.sourceNote, /source mapping pending/i);
    for (const q of worksheet.questions) assert.equal(q.options[q.correctOption], q.answer);
  }
});

test("Class 3 Mathematics Day 8 array worksheet is connected for all four pathways", () => {
  const api = load().PacEduDailyWorksheetContent;
  for (const ability of ["support", "developing", "expected", "extension"]) {
    const worksheet = api.getWorksheet("Class 3", "Mathematics", 8, ability);
    assert.equal(worksheet.topic, "Use arrays to represent and compare multiplication");
    assert.equal(worksheet.day, 8);
    assert.equal(worksheet.questions.length, 4);
    assert.equal(worksheet.answerKey.length, 4);
    assert.equal(worksheet.status, "PENDING_TEACHER_REVIEW");
    assert.match(worksheet.sourceNote, /source mapping pending/i);
    for (const q of worksheet.questions) assert.equal(q.options[q.correctOption], q.answer);
  }
});

test("Class 3 Mathematics Day 9 equal-group word-problem worksheet is connected for all four pathways", () => {
  const api = load().PacEduDailyWorksheetContent;
  for (const ability of ["support", "developing", "expected", "extension"]) {
    const worksheet = api.getWorksheet("Class 3", "Mathematics", 9, ability);
    assert.equal(worksheet.topic, "Solve equal-group multiplication word problems");
    assert.equal(worksheet.day, 9);
    assert.equal(worksheet.questions.length, 4);
    assert.equal(worksheet.answerKey.length, 4);
    assert.equal(worksheet.status, "PENDING_TEACHER_REVIEW");
    assert.match(worksheet.sourceNote, /source mapping pending/i);
    for (const q of worksheet.questions) assert.equal(q.options[q.correctOption], q.answer);
  }
});

test("Class 3 Mathematics Day 10 addition-strategies worksheet is connected for all four pathways", () => {
  const api = load().PacEduDailyWorksheetContent;
  for (const ability of ["support", "developing", "expected", "extension"]) {
    const worksheet = api.getWorksheet("Class 3", "Mathematics", 10, ability);
    assert.equal(worksheet.topic, "Addition strategies using counting on and tens and ones");
    assert.equal(worksheet.day, 10);
    assert.equal(worksheet.questions.length, 4);
    assert.equal(worksheet.answerKey.length, 4);
    assert.equal(worksheet.status, "PENDING_TEACHER_REVIEW");
    assert.match(worksheet.sourceNote, /source mapping pending/i);
    for (const q of worksheet.questions) assert.equal(q.options[q.correctOption], q.answer);
  }
});

test("curriculum schedule maps the 9-9-5 calendar continuously from baseline Day 1 through Day 115", () => {
  const api = load().PacEduDailyWorksheetContent;
  const slot = (term, week, day) => api.getCurriculumWorksheet({
    level: "Class 3", subject: "Mathematics", term, week, day,
    ability: "expected", skipTermPlan: true
  });
  assert.equal(slot("T1", 1, 1).status, "NOT_FOUND", "Day 1 baseline stays in the separate diagnostic flow");
  assert.equal(slot("T1", 1, 2).day, 2);
  assert.equal(slot("T1", 9, 5).day, 45);
  assert.equal(slot("T2", 1, 1).day, 46);
  assert.equal(slot("T2", 9, 5).day, 90);
  assert.equal(slot("T3", 1, 1).day, 91);
  assert.equal(slot("T3", 5, 5).day, 115);
  assert.equal(slot("T3", 5, 5).curriculumSchedule.termId, "T3");
});

test("bulk Mathematics generator supplies days 11–115 for all levels and four abilities", () => {
  const api = load().PacEduDailyWorksheetContent;
  const abilities = ["support", "developing", "expected", "extension"];
  for (const level of api.levels) {
    for (let day = 11; day <= 115; day++) {
      for (const ability of abilities) {
        const worksheet = api.getWorksheet(level, "Mathematics", day, ability);
        assert.equal(worksheet.level, level, level + " day " + day + " " + ability);
        assert.equal(worksheet.subject, "Mathematics");
        assert.equal(worksheet.day, day);
        assert.equal(worksheet.ability, ability);
        assert.equal(worksheet.questions.length, 4);
        assert.equal(worksheet.answerKey.length, 4);
        assert.ok(["PENDING_TEACHER_REVIEW", "DRAFT_REQUIRES_OFFICIAL_OUTCOME_MAPPING"].includes(worksheet.status));
        assert.match(worksheet.sourceNote, /source mapping pending|official Fiji Mathematics syllabus/i);
        for (const q of worksheet.questions) {
          assert.equal(q.options.length, 4);
          assert.equal(q.options[q.correctOption], q.answer);
        }
      }
    }
  }
});

test("Class 3 Mathematics Day 11 onward uses the bulk draft bank while curated Day 2–10 drafts remain routed", () => {
  const api = load().PacEduDailyWorksheetContent;
  assert.equal(api.getWorksheet("Class 3", "Mathematics", 10, "extension").topic,
    "Addition strategies using counting on and tens and ones");
  const day11 = api.getWorksheet("Class 3", "Mathematics", 11, "extension");
  assert.equal(day11.day, 11);
  assert.equal(day11.subject, "Mathematics");
  assert.equal(day11.ability, "extension");
  assert.equal(day11.status, "PENDING_TEACHER_REVIEW");
});

test("scheduled Mathematics subject view keeps its selected draft marked for teacher review", () => {
  const api = load().PacEduDailyWorksheetContent;
  const worksheet = api.getCurriculumWorksheet({
    level: "Class 3", subject: "Mathematics", term: "T1",
    week: 3, day: 1, ability: "extension", skipTermPlan: true
  });
  assert.equal(worksheet.day, 11);
  assert.equal(worksheet.subject, "Mathematics");
  assert.equal(worksheet.ability, "extension");
  assert.equal(worksheet.status, "PENDING_TEACHER_REVIEW");
  assert.equal(worksheet.curriculumSchedule.verificationStatus, "NOT_YET_MAPPED");
  assert.equal(worksheet.questions.length, 4);
});

test("non-Mathematics repeated sample rotation is explicitly marked incomplete and never release-eligible", () => {
  const api = load().PacEduDailyWorksheetContent;
  for (const subject of api.subjects.filter(name => name !== "Mathematics")) {
    const first = api.getWorksheet("Class 1", subject, 2, "developing");
    assert.equal(first.contentCompleteness, "AUTHORED_SAMPLE", subject);
    const later = api.getWorksheet("Class 1", subject, 40, "developing");
    assert.equal(later.contentCompleteness, "REUSED_SAMPLE_NOT_UNIQUE_DAILY_CONTENT", subject);
    assert.equal(later.uniqueDailyContentVerified, false, subject);
    assert.equal(later.releaseEligible, false, subject);
  }
});

test("every staged non-Mathematics level and ability exposes repeated days as incomplete", () => {
  const api = load().PacEduDailyWorksheetContent;
  const abilities = ["support", "developing", "expected", "extension"];
  for (const level of api.levels) {
    for (const subject of api.subjects.filter(name => name !== "Mathematics")) {
      for (const ability of abilities) {
        const early = api.getWorksheet(level, subject, 2, ability);
        const repeated = api.getWorksheet(level, subject, 40, ability);
        assert.equal(early.releaseEligible, false, `${level}/${subject}/${ability} early`);
        assert.equal(repeated.releaseEligible, false, `${level}/${subject}/${ability} repeated`);
        assert.equal(repeated.uniqueDailyContentVerified, false, `${level}/${subject}/${ability}`);
        assert.equal(repeated.contentCompleteness, "REUSED_SAMPLE_NOT_UNIQUE_DAILY_CONTENT", `${level}/${subject}/${ability}`);
        assert.equal(repeated.subject, subject);
        assert.equal(repeated.level, level);
        assert.equal(repeated.ability, ability);
      }
    }
  }
});

test("Class 3 Day 2 has distinct subject-specific drafts for seven English-delivery subjects", () => {
  const api = load().PacEduDailyWorksheetContent;
  const subjects = ["Science", "Social Studies", "Healthy Living", "Physical Education", "Arts and Crafts", "Music", "Digital Literacy"];
  const abilities = ["support", "developing", "expected", "extension"];
  for (const subject of subjects) {
    for (const ability of abilities) {
      const worksheet = api.getWorksheet("Class 3", subject, 2, ability);
      assert.equal(worksheet.level, "Class 3", subject);
      assert.equal(worksheet.subject, subject);
      assert.equal(worksheet.day, 2);
      assert.equal(worksheet.ability, ability);
      assert.equal(worksheet.contentCompleteness, "AUTHORED_SAMPLE");
      assert.equal(worksheet.uniqueDailyContentVerified, true);
      assert.equal(worksheet.releaseEligible, false);
      assert.equal(worksheet.status, "PENDING_TEACHER_REVIEW");
      assert.equal(worksheet.questions.length, 4);
      assert.equal(worksheet.answerKey.length, 4);
      assert.ok(worksheet.readingText.length > 80, subject);
      assert.ok(worksheet.tasks.length >= 3, subject);
      assert.ok(worksheet.questions.every(q => q.options.length === 4 && q.options[q.correctOption] === q.answer && q.why), subject);
    }
  }
});

test("Class 3 Day 3 has distinct subject-specific drafts for seven English-delivery subjects", () => {
  const api = load().PacEduDailyWorksheetContent;
  const subjects = ["Science", "Social Studies", "Healthy Living", "Physical Education", "Arts and Crafts", "Music", "Digital Literacy"];
  const abilities = ["support", "developing", "expected", "extension"];
  for (const subject of subjects) {
    for (const ability of abilities) {
      const worksheet = api.getWorksheet("Class 3", subject, 3, ability);
      assert.equal(worksheet.level, "Class 3", subject);
      assert.equal(worksheet.subject, subject);
      assert.equal(worksheet.day, 3);
      assert.equal(worksheet.ability, ability);
      assert.equal(worksheet.contentCompleteness, "AUTHORED_SAMPLE");
      assert.equal(worksheet.uniqueDailyContentVerified, true);
      assert.equal(worksheet.releaseEligible, false);
      assert.equal(worksheet.status, "PENDING_TEACHER_REVIEW");
      assert.equal(worksheet.questions.length, 4);
      assert.equal(worksheet.answerKey.length, 4);
      assert.ok(worksheet.readingText.length > 80, subject);
      assert.ok(worksheet.tasks.length >= 3, subject);
      assert.ok(worksheet.questions.every(q => q.options.length === 4 && q.options[q.correctOption] === q.answer && q.why), subject);
    }
  }
});

test("Class 3 Day 4 has unique subject-specific drafts across four pathways", () => {
  const api = load().PacEduDailyWorksheetContent;
  const subjects = ["Science", "Social Studies", "Healthy Living", "Physical Education", "Arts and Crafts", "Music", "Digital Literacy"];
  const abilities = ["support", "developing", "expected", "extension"];
  for (const subject of subjects) for (const ability of abilities) {
    const worksheet = api.getWorksheet("Class 3", subject, 4, ability);
    assert.equal(worksheet.level, "Class 3");
    assert.equal(worksheet.subject, subject);
    assert.equal(worksheet.day, 4);
    assert.equal(worksheet.ability, ability);
    assert.equal(worksheet.contentCompleteness, "AUTHORED_SAMPLE");
    assert.equal(worksheet.uniqueDailyContentVerified, true);
    assert.equal(worksheet.releaseEligible, false);
    assert.equal(worksheet.status, "PENDING_TEACHER_REVIEW");
    assert.equal(worksheet.questions.length, 4);
    assert.equal(worksheet.answerKey.length, 4);
    assert.ok(worksheet.readingText.length > 80);
    assert.ok(worksheet.tasks.length >= 3);
    assert.ok(worksheet.questions.every(q => q.options.length === 4 && q.options[q.correctOption] === q.answer && q.why));
  }
});
