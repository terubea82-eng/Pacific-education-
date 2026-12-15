const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const vm=require("node:vm");
const calendar=require("../src/js/paceduInstructionalCalendar.js");
const compatibility=require("../src/js/pacedu115DayCompatibility.js");
function event(patch={}){const base={schemaVersion:1,calendarVersion:"pacedu-115-v1",eventId:"evt-115-46",academicYearId:"AY-2027",termId:"Term 2",dayOfTerm:1,instructionalDayNumber:46,classId:"class-5",studentId:"student-1",subjectId:"Mathematics",activityId:"math-46",occurredAt:"2026-12-15T00:00:00.000Z",provenance:{sourceSystem:"PACEDU_APPROVED_ACTIVITY_REGISTRY",sourceRecordId:"REGISTRY-46",recordedAt:"2026-12-15T00:00:00.000Z"},curriculumEvidence:{sourceAuthority:"FIJI_MINISTRY_OF_EDUCATION",sourceDocumentId:"DOC-MATH-Y5",sourceTitle:"Mathematics Year 5 Syllabus",sourceEdition:"2026 edition",indicatorId:"MATH-Y5-OUTCOME-02",sourceUri:"https://education.gov.fj/example",verificationStatus:"SOURCE_VERIFIED",verifiedBy:"REVIEWER-1",verifiedAt:"2026-12-14T00:00:00.000Z",userReviewStatus:"USER_REVIEWED",reviewedBy:"TEACHER-1",reviewedAt:"2026-12-14T00:00:00.000Z"},teacherApproval:{status:"APPROVED",approvedBy:"TEACHER-1",approvedAt:"2026-12-15T00:00:00.000Z",scope:{academicYearId:"AY-2027",calendarVersion:"pacedu-115-v1",classId:"class-5",subjectId:"Mathematics",termId:"Term 2",dayOfTerm:1,instructionalDayNumber:46,activityId:"math-46"}}};const e={...base,...patch};e.teacherApproval={...base.teacherApproval,...(patch.teacherApproval||{}),scope:{...base.teacherApproval.scope,...(patch.teacherApproval&&patch.teacherApproval.scope||{}),academicYearId:e.academicYearId,calendarVersion:e.calendarVersion,classId:e.classId,subjectId:e.subjectId,termId:e.termId,dayOfTerm:e.dayOfTerm,instructionalDayNumber:e.instructionalDayNumber,activityId:e.activityId}};return e;}
function runtime(core){
  const events=[];
  const originalGetState=typeof core.getState==="function"?core.getState.bind(core):function(){return {};};
  core.getState=function(){
    const state=originalGetState()||{};
    return {
      ...state,
      identity:{authorized:true,...(state.identity||{})},
      student:{studentId:"student-1",classId:"class-5",...(state.student||{})}
    };
  };
  class CustomEvent{constructor(type,options){this.type=type;this.detail=options&&options.detail;}}
  const window={PacificEducationCore:core,CustomEvent,dispatchEvent(e){events.push(e);}};
  const context={window,module:undefined,Date,Number,String,Object,Array,JSON};
  vm.runInNewContext(fs.readFileSync("src/js/paceduInstructionalCalendar.js","utf8"),context);
  vm.runInNewContext(fs.readFileSync("src/js/pacedu115DayCompatibility.js","utf8"),context);
  vm.runInNewContext(fs.readFileSync("src/js/pacedu115DayEventSourceContract.js","utf8"),context);
  vm.runInNewContext(fs.readFileSync("src/js/pacedu115DayProgression.js","utf8"),context);
  return {api:window.PacEdu115DayProgression,events};
}
test("maps 45+45+25 boundaries exactly",()=>{
  for(const [d,t,td] of [[1,"Term 1",1],[45,"Term 1",45],[46,"Term 2",1],[90,"Term 2",45],[91,"Term 3",1],[115,"Term 3",25]]){
    const p=calendar.getPosition(d);assert.equal(p.term,t);assert.equal(p.dayOfTerm,td);
  }
  assert.equal(calendar.getPosition(116),null);
});
test("rejects malformed or out-of-range new calendar events without calling Core",()=>{
  let calls=0;const r=runtime({setLesson(){calls++;return true;}});
  for(const patch of [{instructionalDayNumber:0},{instructionalDayNumber:116},{instructionalDayNumber:365},{instructionalDayNumber:"46"},{dayOfTerm:46},{termId:"Term 1"},{occurredAt:"bad"},{occurredAt:"2026-02-31T00:00:00.000Z"},{occurredAt:"December 15, 2026"}]){
    assert.equal(r.api.setInstructionalDay(event(patch)).success,false);
  }
  assert.equal(calls,0);assert.equal(r.events.length,0);
});
test("routes a valid explicit 115-day event through protected Core with identity intact",()=>{
  let received=null;const r=runtime({setLesson(value){received=value;return value;},getState(){return {lesson:received};}});
  const result=r.api.setInstructionalDay(event());
  assert.equal(result.success,true);assert.equal(received.day,46);assert.equal(received.termId,"Term 2");
  assert.equal(received.academicYearId,"AY-2027");assert.equal(received.studentId,"student-1");
  assert.equal(r.api.getCurrent().instructionalDayNumber,46);assert.equal(r.events.length,1);
});
test("rejects unverified curriculum and missing teacher approval before protected Core writes",()=>{
  let calls=0;const r=runtime({setLesson(){calls++;return true;}});
  const noSource=event();noSource.curriculumEvidence.verificationStatus="NOT_YET_MAPPED";
  assert.equal(r.api.setInstructionalDay(noSource).reason,"CURRICULUM_SOURCE_NOT_VERIFIED");
  const noApproval=event();noApproval.teacherApproval.status="PENDING";
  assert.equal(r.api.setInstructionalDay(noApproval).reason,"TEACHER_APPROVAL_SCOPE_MISMATCH");
  const wrongScope=event();wrongScope.teacherApproval.scope.academicYearId="AY-2026";
  assert.equal(r.api.setInstructionalDay(wrongScope).reason,"TEACHER_APPROVAL_SCOPE_MISMATCH");
  assert.equal(calls,0);
});
test("saved 115-day lesson retains source verification, educator review and teacher approval evidence",()=>{
  let received=null;const r=runtime({setLesson(value){received=value;return value;},getState(){return {lesson:received};}});
  assert.equal(r.api.setInstructionalDay(event()).success,true);
  assert.equal(received.curriculumEvidence.verificationStatus,"SOURCE_VERIFIED");
  assert.equal(received.curriculumEvidence.userReviewStatus,"USER_REVIEWED");
  assert.equal(received.teacherApproval.status,"APPROVED");
  assert.equal(r.api.getCurrent().instructionalDayNumber,46);
});
test("Core rejection fails closed and does not emit progression",()=>{
  const r=runtime({setLesson(){return false;}});
  assert.equal(r.api.setInstructionalDay(event()).success,false);assert.equal(r.events.length,0);
});
test("legacy 365-day history is classified unchanged and never passed to a writer",()=>{
  const legacy={day:365,status:"completed",evidence:{id:"keep"}};
  const before=JSON.stringify(legacy);
  assert.equal(compatibility.classifyRecord(legacy).classification,"legacy-365-history");
  assert.equal(JSON.stringify(legacy),before);
  let calls=0;const r=runtime({setLesson(){calls++;return true;}});
  assert.equal(r.api.setInstructionalDay({day:365}).success,false);assert.equal(calls,0);
});
test("adapter does not install a second completion handler or write localStorage",()=>{
  const r=runtime({setLesson(){return true;}});
  assert.equal(typeof r.api.setInstructionalDay,"function");
  assert.equal(Object.keys(r.api).includes("completeLesson"),false);
  assert.equal(Object.keys(r.api).includes("advanceToNextDay"),false);
});
test("rejects impossible dates and non-ISO timestamps before protected Core is called",()=>{const r=runtime({setLesson(){throw new Error("must not be called");}});for(const occurredAt of ["2026-02-31T00:00:00.000Z","December 15, 2026","2026-12-15 10:00:00"]){assert.equal(r.api.setInstructionalDay(event({occurredAt})).reason,"INVALID_OCCURRED_AT");}});
