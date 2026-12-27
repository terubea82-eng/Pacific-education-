const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const vm=require("node:vm");

function loadRuntime(initialState){
  const values=new Map();
  if(initialState) values.set("pacificEducationCoreState",JSON.stringify(initialState));
  const writes=[];
  const localStorage={getItem(key){return values.has(key)?values.get(key):null;},setItem(key,value){writes.push({key,value});values.set(key,value);}};
  const window={localStorage};
  const context={window,console,Date,Math,JSON,Object,Array,Number,String,Boolean,RegExp,Error};
  vm.runInNewContext(fs.readFileSync("js/pacificEducationCore.js","utf8"),context);
  vm.runInNewContext(fs.readFileSync("src/js/paceduInstructionalCalendar.js","utf8"),context);
  vm.runInNewContext(fs.readFileSync("src/js/pacedu115DayCompatibility.js","utf8"),context);
  vm.runInNewContext(fs.readFileSync("src/js/pacedu115DayEventSourceContract.js","utf8"),context);
  vm.runInNewContext(fs.readFileSync("src/js/pacedu115DayProgression.js","utf8"),context);
  return {window,core:window.PacificEducationCore,adapter:window.PacEdu115DayProgression,values,writes};
}

test("direct fabricated 115-day event cannot update protected Core",()=>{
  const legacy={day:365,status:"completed",evidence:{id:"legacy-evidence"}};
  const runtime=loadRuntime({lesson:{lessonId:"legacy-lesson",day:365,subject:"English",status:"completed"},learningHistory:[legacy]});
  runtime.core.authorizeUser({authorized:true,prototypeSession:true,role:"teacher",userId:"test-teacher"});
  runtime.core.setStudent({studentId:"student-1",classId:"class-5"});
  const before=JSON.stringify(runtime.core.getState());
  const writesBefore=runtime.writes.length;
  const fabricated={schemaVersion:1,calendarVersion:"pacedu-115-v1",eventId:"fake",academicYearId:"AY-2027",termId:"Term 2",dayOfTerm:1,instructionalDayNumber:46,classId:"class-5",studentId:"student-1",subjectId:"Mathematics",activityId:"fake-activity",occurredAt:"2026-12-15T00:00:00.000Z",provenance:{sourceSystem:"fake"},curriculumEvidence:{verificationStatus:"SOURCE_VERIFIED"},teacherApproval:{status:"APPROVED"}};
  const result=runtime.adapter.setInstructionalDay(fabricated);
  assert.equal(result.success,false);
  assert.equal(result.reason,"TRUST_AUTHORITY_NOT_CONFIGURED");
  assert.equal(JSON.stringify(runtime.core.getState()),before);
  assert.equal(runtime.writes.length,writesBefore);
  assert.equal(runtime.core.getState().lesson.day,365);
  assert.deepEqual(runtime.core.getState().learningHistory,[legacy]);
});

test("saved structurally plausible 115-day lesson is not exposed as current progress",()=>{
  const runtime=loadRuntime({
    identity:{authorized:true,classId:"class-5"},
    student:{studentId:"student-1",classId:"class-5"},
    lesson:{lessonId:"fake-115",day:46,calendarVersion:"pacedu-115-v1",eventId:"fake",academicYearId:"AY-2027",termId:"Term 2",dayOfTerm:1,instructionalDayNumber:46,classId:"class-5",studentId:"student-1"},
    learningHistory:[{day:365,status:"completed"}]
  });
  assert.equal(runtime.adapter.getCurrent(),null);
  assert.equal(runtime.adapter.canMoveAdjacent(1,()=>({})).reason,"NO_AUTHORIZED_115_DAY_CONTEXT");
  assert.equal(runtime.adapter.moveAdjacent(1,()=>({})).reason,"NO_AUTHORIZED_115_DAY_CONTEXT");
});

test("legacy 365-day lesson and learning history remain intact",()=>{
  const legacy={day:365,status:"completed"};
  const runtime=loadRuntime({lesson:{lessonId:"legacy",day:365,subject:"English",status:"completed"},learningHistory:[legacy]});
  const before=JSON.stringify(runtime.core.getState());
  assert.equal(runtime.adapter.setInstructionalDay({eventId:"forged"}).reason,"TRUST_AUTHORITY_NOT_CONFIGURED");
  assert.equal(runtime.adapter.getCurrent(),null);
  assert.equal(JSON.stringify(runtime.core.getState()),before);
});


test("teacher approval scope must match the exact learner as well as class and curriculum scope", () => {
  const runtime = loadRuntime();
  const contract = runtime.window.PacEdu115DayEventSourceContract;
  const record = {
    schemaVersion: 1,
    calendarVersion: "pacedu-115-v1",
    eventId: "evt-synthetic-approval-001",
    academicYearId: "AY-synthetic-2027",
    termId: "Term 1",
    dayOfTerm: 1,
    instructionalDayNumber: 1,
    classId: "class-synthetic-A",
    studentId: "student-synthetic-A",
    subjectId: "subject-synthetic-math",
    activityId: "activity-synthetic-001",
    occurredAt: "2026-12-20T00:00:00.000Z",
    curriculumEvidence: {
      sourceAuthority: "FIJI_MINISTRY_OF_EDUCATION",
      verificationStatus: "SOURCE_VERIFIED",
      sourceDocumentId: "doc-synthetic-001",
      sourceTitle: "Synthetic curriculum source",
      sourceEdition: "synthetic-edition",
      indicatorId: "indicator-synthetic-001",
      sourceUri: "https://example.invalid/source",
      verifiedBy: "reviewer-synthetic",
      verifiedAt: "2026-12-20T00:00:00.000Z",
      userReviewStatus: "USER_REVIEWED",
      reviewedBy: "teacher-synthetic",
      reviewedAt: "2026-12-20T00:00:00.000Z"
    },
    teacherApproval: {
      status: "APPROVED",
      approvedBy: "teacher-synthetic",
      approvedAt: "2026-12-20T00:00:00.000Z",
      scope: {}
    },
    provenance: {
      sourceSystem: "synthetic-test",
      sourceRecordId: "record-synthetic-001",
      recordedAt: "2026-12-20T00:00:00.000Z"
    }
  };
  const scopeFields = ["academicYearId", "calendarVersion", "classId", "studentId", "subjectId", "termId", "dayOfTerm", "instructionalDayNumber", "activityId"];
  for (const field of scopeFields) record.teacherApproval.scope[field] = record[field];
  record.teacherApproval.scope.studentId = "student-synthetic-B";
  assert.equal(contract.validateSourceRecord(record).reason, "TEACHER_APPROVAL_SCOPE_MISMATCH");
  record.teacherApproval.scope.studentId = record.studentId;
  assert.equal(contract.validateSourceRecord(record).valid, true);
});
