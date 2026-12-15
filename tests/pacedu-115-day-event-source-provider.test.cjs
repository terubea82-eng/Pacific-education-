"use strict";
const test=require("node:test");
const assert=require("node:assert/strict");
const providerApi=require("../src/js/pacedu115DayEventSourceProvider.js");
const contract=require("../src/js/pacedu115DayEventSourceContract.js");

function scope(){
  return {academicYearId:"AY-2027",calendarVersion:"pacedu-115-v1",classId:"CLASS-5A",studentId:"STUDENT-001",subjectId:"MATHEMATICS",termId:"Term 2",dayOfTerm:1,instructionalDayNumber:46};
}
function event(){
  const s=scope();
  return {
    schemaVersion:1,calendarVersion:s.calendarVersion,eventId:"EVT-AY27-MATH-046-001",
    academicYearId:s.academicYearId,classId:s.classId,studentId:s.studentId,subjectId:s.subjectId,
    termId:s.termId,dayOfTerm:s.dayOfTerm,instructionalDayNumber:s.instructionalDayNumber,
    activityId:"ACTIVITY-MATH-046",occurredAt:"2027-05-10T09:00:00.000Z",
    curriculumEvidence:{sourceAuthority:"FIJI_MINISTRY_OF_EDUCATION",sourceDocumentId:"DOC-MATH-Y5-2026",sourceTitle:"Mathematics Year 5 Syllabus",sourceEdition:"2026 edition",indicatorId:"MATH-Y5-STRAND-01-OUTCOME-02",sourceUri:"https://education.gov.fj/example",verificationStatus:"SOURCE_VERIFIED",verifiedBy:"CURRICULUM-REVIEWER-01",verifiedAt:"2027-01-10T00:00:00.000Z",userReviewStatus:"USER_REVIEWED",reviewedBy:"TEACHER-001",reviewedAt:"2027-01-11T00:00:00.000Z"},
    teacherApproval:{status:"APPROVED",approvedBy:"TEACHER-001",approvedAt:"2027-01-12T00:00:00.000Z",scope:{academicYearId:s.academicYearId,calendarVersion:s.calendarVersion,classId:s.classId,subjectId:s.subjectId,termId:s.termId,dayOfTerm:s.dayOfTerm,instructionalDayNumber:s.instructionalDayNumber,activityId:"ACTIVITY-MATH-046"}},
    provenance:{sourceSystem:"PACEDU_APPROVED_ACTIVITY_REGISTRY",sourceRecordId:"REGISTRY-REC-001",recordedAt:"2027-01-12T00:00:00.000Z"}
  };
}
function readOnlyProvider(records){return {providerId:"TEST_READ_ONLY_SOURCE",readOnly:true,async getEvents(request){assert.equal(Object.isFrozen(request),true);return records;}};}
function trusted(){return async providerId=>providerId==="TEST_READ_ONLY_SOURCE"||providerId==="EMPTY_AUTHORITY";}

test("requires complete academic-year, learner, subject and 115-day query scope",()=>{
  assert.equal(providerApi.validateScope(scope()).valid,true);
  const missing=scope();missing.studentId="";
  assert.equal(providerApi.validateScope(missing).reason,"INVALID_QUERY_SCOPE");
});
test("fails closed when no explicitly supplied read-only provider exists",async()=>{
  assert.equal((await providerApi.loadApprovedEvents(null,scope(),trusted())).reason,"TRUSTED_READ_ONLY_PROVIDER_REQUIRED");
  assert.equal((await providerApi.loadApprovedEvents({providerId:"x",getEvents(){return[];}},scope(),trusted())).reason,"TRUSTED_READ_ONLY_PROVIDER_REQUIRED");
});
test("returns only records passing source, curriculum, teacher approval and exact learner scope checks",async()=>{
  const record=event(),before=JSON.stringify(record);
  const result=await providerApi.loadApprovedEvents(readOnlyProvider([record]),scope(),trusted());
  assert.equal(result.success,true);
  assert.equal(result.providerId,"TEST_READ_ONLY_SOURCE");
  assert.equal(result.records.length,1);
  assert.equal(JSON.stringify(record),before);
});
test("rejects a valid record returned for a different learner or query scope",async()=>{
  const record=event();record.studentId="STUDENT-OTHER";
  const result=await providerApi.loadApprovedEvents(readOnlyProvider([record]),scope(),trusted());
  assert.equal(result.success,false);
  assert.equal(result.reason,"SOURCE_SCOPE_MISMATCH");
});
test("rejects unverified and duplicate source records without returning partial data",async()=>{
  const bad=event();bad.curriculumEvidence.verificationStatus="NOT_YET_MAPPED";
  const invalid=await providerApi.loadApprovedEvents(readOnlyProvider([bad]),scope(),trusted());
  assert.equal(invalid.success,false);
  assert.equal(invalid.reason,"SOURCE_RECORD_REJECTED");
  const duplicate=event();
  const dup=await providerApi.loadApprovedEvents(readOnlyProvider([duplicate,event()]),scope(),trusted());
  assert.equal(dup.success,false);
  assert.equal(dup.reason,"SOURCE_RECORD_REJECTED");
});
test("does not fall back to local storage, legacy daily activity or fabricated events",async()=>{
  let called=0;
  const noData={providerId:"EMPTY_AUTHORITY",readOnly:true,async getEvents(){called++;return[];}};
  const result=await providerApi.loadApprovedEvents(noData,scope(),trusted());
  assert.equal(called,1);
  assert.equal(result.success,true);
  assert.deepEqual(result.records,[]);
});

test("requires an independent provider trust verifier and fails closed on rejection",async()=>{
  const provider=readOnlyProvider([event()]);
  assert.equal((await providerApi.loadApprovedEvents(provider,scope())).reason,"TRUSTED_READ_ONLY_PROVIDER_REQUIRED");
  assert.equal((await providerApi.loadApprovedEvents(provider,scope(),async()=>false)).reason,"PROVIDER_NOT_TRUSTED");
  assert.equal((await providerApi.loadApprovedEvents(provider,scope(),async()=>{throw new Error("offline");})).reason,"PROVIDER_NOT_TRUSTED");
});
test("returns detached deeply frozen records so provider mutation cannot alter accepted results",async()=>{
  const source=event();
  const result=await providerApi.loadApprovedEvents(readOnlyProvider([source]),scope(),trusted());
  assert.equal(result.success,true);
  assert.notEqual(result.records[0],source);
  assert.equal(Object.isFrozen(result.records),true);
  assert.equal(Object.isFrozen(result.records[0].curriculumEvidence),true);
  source.studentId="MUTATED-AFTER-READ";
  assert.equal(result.records[0].studentId,"STUDENT-001");
});
