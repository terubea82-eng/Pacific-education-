"use strict";
const test=require("node:test");
const assert=require("node:assert/strict");
const providerApi=require("../src/js/pacedu115DayEventSourceProvider.js");

const scope={academicYearId:"AY-2027",calendarVersion:"pacedu-115-v1",classId:"CLASS-5A",studentId:"STUDENT-001",subjectId:"MATHEMATICS",termId:"Term 2",dayOfTerm:1,instructionalDayNumber:46};
const provider={providerId:"CALLER-CONTROLLED",readOnly:true,async getEvents(){return [{eventId:"fabricated"}];}};

test("provider fails closed until an application-controlled trust authority is configured",async()=>{
  let called=false;
  const suppliedVerifier=async()=>true;
  const suppliedProvider={...provider,async getEvents(){called=true;return [{eventId:"fabricated"}];}};
  const result=await providerApi.loadApprovedEvents(suppliedProvider,scope,suppliedVerifier);
  assert.equal(result.success,false);
  assert.equal(result.reason,"TRUST_AUTHORITY_NOT_CONFIGURED");
  assert.deepEqual(result.records,[]);
  assert.equal(called,false);
});

test("caller-supplied always-true verifier cannot authorize fabricated events",async()=>{
  const result=await providerApi.loadApprovedEvents(provider,scope,async()=>true);
  assert.equal(result.success,false);
  assert.equal(result.reason,"TRUST_AUTHORITY_NOT_CONFIGURED");
  assert.deepEqual(result.records,[]);
});

test("missing provider and verifier also fail closed without partial records",async()=>{
  const result=await providerApi.loadApprovedEvents(null,scope);
  assert.equal(result.success,false);
  assert.equal(result.reason,"TRUST_AUTHORITY_NOT_CONFIGURED");
  assert.deepEqual(result.records,[]);
});
