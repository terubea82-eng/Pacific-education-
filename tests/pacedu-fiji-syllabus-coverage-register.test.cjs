"use strict";
const test=require("node:test");
const assert=require("node:assert/strict");
const register=require("../src/js/paceduFijiSyllabusCoverageRegister.js");

test("coverage register contains exactly ECE, Classes 1–8 and Forms 3–7",()=>{
  const levels=register.levels();
  assert.equal(levels.length,15);
  assert.deepEqual(levels.map(x=>x.levelId),[
    "ECE","CLASS_1","CLASS_2","CLASS_3","CLASS_4","CLASS_5","CLASS_6","CLASS_7","CLASS_8",
    "FORM_3","FORM_4","FORM_5","FORM_6","FORM_7"
  ]);
});

test("Class 3 and Form 3 remain distinct levels and stages",()=>{
  assert.equal(register.getLevel("CLASS_3").stage,"PRIMARY");
  assert.equal(register.getLevel("FORM_3").stage,"SECONDARY");
  assert.equal(register.getLevel("FORM_3").label,"Form 3");
});

test("ECE is foundation-area planning, not an assumed subject worksheet level",()=>{
  const ece=register.getLevel("ECE");
  assert.equal(ece.structure,"FOUNDATION_AREAS");
  assert.equal(ece.subjectMappings.length,0);
  assert.equal(ece.worksheetEligible,false);
});

test("no level silently inherits a subject offering or syllabus mapping",()=>{
  for(const level of register.levels()){
    assert.deepEqual(level.subjectMappings,[]);
    assert.deepEqual(level.sourceIds,[]);
    assert.equal(level.status,"PENDING_OFFICIAL_SYLLABUS_VERIFICATION");
    assert.equal(level.worksheetEligible,false);
  }
  assert.equal(register.isSubjectMappingEligible(),false);
  assert.equal(register.isWorksheetEligible(),false);
});

test("verification evidence requires exact official syllabus and separate educator review",()=>{
  const requirements=register.evidenceRequirements();
  assert.ok(requirements.some(x=>x.includes("exact syllabus")));
  assert.ok(requirements.some(x=>x.includes("achievement-indicator wording")));
  assert.ok(requirements.some(x=>x.includes("independent source verification")));
  assert.ok(requirements.some(x=>x.includes("separate educator review")));
  assert.ok(requirements.some(x=>x.includes("school programme")));
});

test("register entries and evidence rules are immutable",()=>{
  assert.ok(Object.isFrozen(register.getLevel("FORM_7")));
  assert.ok(Object.isFrozen(register.getLevel("FORM_7").subjectMappings));
  assert.ok(Object.isFrozen(register.evidenceRequirements()));
  assert.equal(register.getLevel("FORM_8"),null);
});
