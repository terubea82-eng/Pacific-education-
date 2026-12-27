"use strict";
const test=require("node:test");
const assert=require("node:assert/strict");
const contract=require("../src/js/pacedu115DayEventSourceContract.js");

function validRecord(){
  const scope={academicYearId:"AY-2027",calendarVersion:"pacedu-115-v1",classId:"CLASS-5A",studentId:"STUDENT-001",subjectId:"MATHEMATICS",termId:"Term 2",dayOfTerm:1,instructionalDayNumber:46,activityId:"ACTIVITY-MATH-046"};
  return {
    schemaVersion:1,calendarVersion:"pacedu-115-v1",eventId:"EVT-AY27-MATH-046-001",
    academicYearId:scope.academicYearId,classId:scope.classId,studentId:"STUDENT-001",
    subjectId:scope.subjectId,termId:scope.termId,dayOfTerm:scope.dayOfTerm,
    instructionalDayNumber:scope.instructionalDayNumber,activityId:scope.activityId,
    occurredAt:"2027-05-10T09:00:00.000Z",
    curriculumEvidence:{sourceAuthority:"FIJI_MINISTRY_OF_EDUCATION",sourceDocumentId:"DOC-MATH-Y5-2026",sourceTitle:"Mathematics Year 5 Syllabus",sourceEdition:"2026 edition",indicatorId:"MATH-Y5-STRAND-01-OUTCOME-02",sourceUri:"https://education.gov.fj/example",verificationStatus:"SOURCE_VERIFIED",verifiedBy:"CURRICULUM-REVIEWER-01",verifiedAt:"2027-01-10T00:00:00.000Z",userReviewStatus:"USER_REVIEWED",reviewedBy:"TEACHER-001",reviewedAt:"2027-01-11T00:00:00.000Z"},
    teacherApproval:{status:"APPROVED",approvedBy:"TEACHER-001",approvedAt:"2027-01-12T00:00:00.000Z",scope},
    provenance:{sourceSystem:"PACEDU_APPROVED_ACTIVITY_REGISTRY",sourceRecordId:"REGISTRY-REC-001",recordedAt:"2027-01-12T00:00:00.000Z"}
  };
}

test("accepts a fully evidenced event with exact academic-year and calendar scope",()=>{
  assert.equal(contract.validateSourceRecord(validRecord()).valid,true);
});

test("rejects timestamp-derived and legacy TDA event identifiers",()=>{
  for(const id of ["1760000000000","TDA-1760000000000","2027-05-10T09:00:00Z"]){
    const r=validRecord();r.eventId=id;
    assert.equal(contract.validateSourceRecord(r).reason,"UNSTABLE_EVENT_ID");
  }
});

test("rejects missing academic year and unsupported calendar version",()=>{
  let r=validRecord();r.academicYearId="";
  assert.equal(contract.validateSourceRecord(r).reason,"MISSING_ACADEMICYEARID");
  r=validRecord();r.calendarVersion="legacy-365";
  assert.equal(contract.validateSourceRecord(r).reason,"UNSUPPORTED_EVENT_VERSION");
});

test("rejects unverified, suggested, or not-yet-mapped curriculum indicators",()=>{
  for(const status of ["NOT_YET_MAPPED","PENDING_TEACHER_REVIEW","UNVERIFIED"]){
    const r=validRecord();r.curriculumEvidence.verificationStatus=status;
    assert.equal(contract.validateSourceRecord(r).reason,"CURRICULUM_SOURCE_NOT_VERIFIED");
  }
  const r=validRecord();r.curriculumEvidence.indicatorId="PACEDU_SUGGESTED_INDICATOR";
  assert.equal(contract.validateSourceRecord(r).reason,"NON_OFFICIAL_INDICATOR");
});

test("keeps source verification and user review as separate required states",()=>{
  const r=validRecord();r.curriculumEvidence.userReviewStatus="PENDING_TEACHER_REVIEW";
  assert.equal(contract.validateSourceRecord(r).reason,"USER_REVIEW_NOT_COMPLETE");
});

test("rejects a term and day that do not match the 115-day calendar",()=>{
  const r=validRecord();r.termId="Term 1";
  assert.equal(contract.validateSourceRecord(r).reason,"CALENDAR_POSITION_MISMATCH");
});

test("rejects approval from an old or mismatched scope",()=>{
  const r=validRecord();r.teacherApproval.scope.academicYearId="AY-2026";
  assert.equal(contract.validateSourceRecord(r).reason,"TEACHER_APPROVAL_SCOPE_MISMATCH");
  const legacy=validRecord();legacy.teacherApproval.scope={classId:legacy.classId,subjectId:legacy.subjectId,termId:legacy.termId,dayOfTerm:legacy.dayOfTerm,instructionalDayNumber:legacy.instructionalDayNumber};
  assert.equal(contract.validateSourceRecord(legacy).reason,"TEACHER_APPROVAL_SCOPE_MISMATCH");
});

test("rejects wrong learner context fields, incomplete provenance, and invalid day",()=>{
  let r=validRecord();r.studentId="";
  assert.equal(contract.validateSourceRecord(r).reason,"MISSING_STUDENTID");
  r=validRecord();r.provenance={sourceSystem:"OLD_COORDINATOR"};
  assert.equal(contract.validateSourceRecord(r).reason,"INVALID_PROVENANCE");
  r=validRecord();r.instructionalDayNumber=116;
  assert.equal(contract.validateSourceRecord(r).reason,"INVALID_INSTRUCTIONAL_DAY");
});

test("rejects duplicate event IDs in a batch",()=>{
  const a=validRecord(),b=validRecord();
  assert.equal(contract.validateBatch([a,b]).reason,"DUPLICATE_EVENT_ID");
});

test("does not mutate source records while validating",()=>{
  const r=validRecord(),before=JSON.stringify(r);
  contract.validateSourceRecord(r);
  assert.equal(JSON.stringify(r),before);
});

test("rejects impossible dates and non-ISO date strings in source evidence",()=>{for(const bad of ["2027-02-31T09:00:00.000Z","May 10, 2027","2027-05-10 09:00:00"]){const r=validRecord();r.occurredAt=bad;assert.equal(contract.validateSourceRecord(r).reason,"INVALID_OCCURRED_AT");}const r=validRecord();r.curriculumEvidence.verifiedAt="2027-02-31";assert.equal(contract.validateSourceRecord(r).reason,"INCOMPLETE_CURRICULUM_EVIDENCE");});
