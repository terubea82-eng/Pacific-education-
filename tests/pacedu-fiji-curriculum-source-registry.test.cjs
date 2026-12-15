"use strict";
const test=require("node:test");
const assert=require("node:assert/strict");
const registry=require("../src/js/paceduFijiCurriculumSourceRegistry.js");

test("registry is a discovery register, not a curriculum verification authority",()=>{
  assert.equal(registry.version,"1.2.0");
  assert.equal(registry.isWorksheetEligible(),false);
  const records=registry.list();
  assert.ok(records.length>=6);
  for(const record of records){
    assert.ok(record.sourceId);
    assert.ok(record.title);
    assert.ok(record.url.startsWith("https://"));
    assert.equal(record.status,"LOCATED_REQUIRES_APPLICABILITY_REVIEW");
    assert.equal(record.worksheetEligible,false);
    assert.notEqual(record.status,"SOURCE_VERIFIED");
  }
});

test("ECE query returns only sources explicitly scoped to ECE",()=>{
  const results=registry.find({level:"ECE"});
  assert.ok(results.length>=3);
  assert.ok(results.every(record=>record.applicableLevels.includes("ECE")));
});

test("subject query does not treat policy or inclusion guidance as a syllabus",()=>{
  const results=registry.find({subject:"English"});
  assert.ok(results.length>=1);
  assert.ok(results.every(record=>record.subjects.includes("English")));
  assert.ok(results.every(record=>record.sourceType!=="POLICY"&&record.sourceType!=="INCLUSION_GUIDANCE"));
});

test("third-party Year 1 English copy remains a candidate only",()=>{
  const record=registry.get("FJ-CDU-Y1-ENGLISH-2013-REV2019");
  assert.ok(record);
  assert.match(record.hostingAuthority,/Third-party/);
  assert.equal(record.worksheetEligible,false);
  assert.ok(record.doesNotProve.some(item=>item.includes("current adoption")));
});

test("returned records are immutable and unknown IDs fail closed",()=>{
  const record=registry.get("FJ-MOE-NNM-ECE");
  assert.ok(Object.isFrozen(record));
  assert.ok(Object.isFrozen(record.applicableLevels));
  assert.equal(registry.get("UNKNOWN"),null);
});

test("national assessment policy is context only and never a subject indicator source",()=>{
  const record=registry.get("FJ-MOE-NCAR-POLICY-2022");
  assert.ok(record);
  assert.equal(record.sourceType,"ASSESSMENT_AND_REPORTING_POLICY");
  assert.deepEqual(record.subjects,[]);
  assert.equal(record.worksheetEligible,false);
  assert.ok(record.doesNotProve.some(item=>item.includes("subject syllabus outcomes")));
  assert.equal(record.status,"LOCATED_REQUIRES_APPLICABILITY_REVIEW");
});

test("Ministry annual report is a resource-acquisition lead, not a syllabus indicator source",()=>{
  const record=registry.get("FJ-MOE-ANNUAL-REPORT-2022-2023");
  assert.ok(record);
  assert.equal(record.sourceType,"CURRICULUM_RESOURCE_DISTRIBUTION_EVIDENCE");
  assert.deepEqual(record.subjects,[]);
  assert.equal(record.worksheetEligible,false);
  assert.equal(record.status,"LOCATED_REQUIRES_APPLICABILITY_REVIEW");
  assert.ok(record.supports.some(item=>item.includes("FEMIS and Moodle")));
  assert.ok(record.doesNotProve.some(item=>item.includes("achievement-indicator")));
});

test("official Year 6 and Year 8 guide remains a candidate until current adoption is checked",()=>{
  const record=registry.get("FJ-MOE-Y6-Y8-TEACHERS-GUIDE-2015");
  assert.ok(record);
  assert.equal(record.sourceType,"OFFICIAL_TEACHER_GUIDE_CANDIDATE");
  assert.deepEqual(record.subjects,[]);
  assert.deepEqual(record.applicableLevels,["Class 6","Class 8"]);
  assert.equal(record.worksheetEligible,false);
  assert.equal(record.status,"LOCATED_REQUIRES_APPLICABILITY_REVIEW");
  assert.ok(record.doesNotProve.some(item=>item.includes("newer syllabus/guide")));
});
