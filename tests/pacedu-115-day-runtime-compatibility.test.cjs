const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const vm=require("node:vm");
const calendar=require("../src/js/paceduInstructionalCalendar.js");
const compatibility=require("../src/js/pacedu115DayCompatibility.js");

function event(patch={}) {
  const base={schemaVersion:1,calendarVersion:"pacedu-115-v1",eventId:"evt-115-46",academicYearId:"AY-2027",termId:"Term 2",dayOfTerm:1,instructionalDayNumber:46,classId:"class-5",studentId:"student-1",subjectId:"Mathematics",activityId:"math-46",occurredAt:"2026-12-15T00:00:00.000Z",provenance:{sourceSystem:"PACEDU_APPROVED_ACTIVITY_REGISTRY",sourceRecordId:"REGISTRY-46",recordedAt:"2026-12-15T00:00:00.000Z"},curriculumEvidence:{sourceAuthority:"FIJI_MINISTRY_OF_EDUCATION",sourceDocumentId:"DOC-MATH-Y5",sourceTitle:"Mathematics Year 5 Syllabus",sourceEdition:"2026 edition",indicatorId:"MATH-Y5-OUTCOME-02",sourceUri:"https://education.gov.fj/example",verificationStatus:"SOURCE_VERIFIED",verifiedBy:"REVIEWER-1",verifiedAt:"2026-12-14T00:00:00.000Z",userReviewStatus:"USER_REVIEWED",reviewedBy:"TEACHER-1",reviewedAt:"2026-12-14T00:00:00.000Z"},teacherApproval:{status:"APPROVED",approvedBy:"TEACHER-1",approvedAt:"2026-12-15T00:00:00.000Z",scope:{academicYearId:"AY-2027",calendarVersion:"pacedu-115-v1",classId:"class-5",subjectId:"Mathematics",termId:"Term 2",dayOfTerm:1,instructionalDayNumber:46,activityId:"math-46"}}};
  return {...base,...patch};
}
function runtime(core){
  const events=[];
  const window={PacificEducationCore:core,dispatchEvent(e){events.push(e);}};
  const context={window,module:undefined,Date,Number,String,Object,Array,JSON};
  for(const file of ["src/js/paceduInstructionalCalendar.js","src/js/pacedu115DayCompatibility.js","src/js/pacedu115DayEventSourceContract.js","src/js/pacedu115DayProgression.js"])
    vm.runInNewContext(fs.readFileSync(file,"utf8"),context);
  return {api:window.PacEdu115DayProgression,events};
}

test("maps 45+45+25 boundaries exactly",()=>{
  for(const [d,t,td] of [[1,"Term 1",1],[45,"Term 1",45],[46,"Term 2",1],[90,"Term 2",45],[91,"Term 3",1],[115,"Term 3",25]]) {
    const p=calendar.getPosition(d);assert.equal(p.term,t);assert.equal(p.dayOfTerm,td);
  }
  assert.equal(calendar.getPosition(116),null);
});

test("valid event shape can be checked but shape alone is not trusted authority",()=>{
  assert.equal(compatibility.validateNewEvent(event()).valid,true);
  for(const patch of [{instructionalDayNumber:0},{instructionalDayNumber:116},{instructionalDayNumber:365},{instructionalDayNumber:"46"},{dayOfTerm:46},{termId:"Term 1"},{occurredAt:"bad"},{occurredAt:"2026-02-31T00:00:00.000Z"},{occurredAt:"December 15, 2026"}])
    assert.equal(compatibility.validateNewEvent(event(patch)).valid,false);
});

test("direct event submission is disabled even for a structurally valid event",()=>{
  let calls=0;const r=runtime({setLesson(){calls++;return true;}});
  const result=r.api.setInstructionalDay(event());
  assert.deepEqual(JSON.parse(JSON.stringify(result)),{success:false,reason:"TRUST_AUTHORITY_NOT_CONFIGURED"});
  assert.equal(calls,0);assert.equal(r.events.length,0);
});

test("unverified evidence and forged approval cannot bypass the unavailable trust authority",()=>{
  let calls=0;const r=runtime({setLesson(){calls++;return true;}});
  const noSource=event();noSource.curriculumEvidence.verificationStatus="NOT_YET_MAPPED";
  const noApproval=event();noApproval.teacherApproval.status="PENDING";
  assert.equal(r.api.setInstructionalDay(noSource).reason,"TRUST_AUTHORITY_NOT_CONFIGURED");
  assert.equal(r.api.setInstructionalDay(noApproval).reason,"TRUST_AUTHORITY_NOT_CONFIGURED");
  assert.equal(calls,0);
});

test("saved plausible 115-day progress is never exposed without trusted authority",()=>{
  const r=runtime({getState(){return {lesson:event()};},setLesson(){throw new Error("must not write");}});
  assert.equal(r.api.getCurrent(),null);
  assert.equal(r.api.canMoveAdjacent(1,()=>event()).reason,"NO_AUTHORIZED_115_DAY_CONTEXT");
  assert.equal(r.api.moveAdjacent(1,()=>event()).reason,"NO_AUTHORIZED_115_DAY_CONTEXT");
});

test("legacy 365-day history remains unchanged and is never passed to a writer",()=>{
  const legacy={day:365,status:"completed",evidence:{id:"keep"}},before=JSON.stringify(legacy);
  assert.equal(compatibility.classifyRecord(legacy).classification,"legacy-365-history");
  assert.equal(JSON.stringify(legacy),before);
  let calls=0;const r=runtime({setLesson(){calls++;return true;}});
  assert.equal(r.api.setInstructionalDay({day:365}).reason,"TRUST_AUTHORITY_NOT_CONFIGURED");
  assert.equal(calls,0);
});

test("adapter exposes no completion handler and never writes localStorage",()=>{
  const r=runtime({setLesson(){throw new Error("must not be called");}});
  assert.equal(typeof r.api.setInstructionalDay,"function");
  assert.equal(Object.keys(r.api).includes("completeLesson"),false);
  assert.equal(Object.keys(r.api).includes("advanceToNextDay"),false);
});
