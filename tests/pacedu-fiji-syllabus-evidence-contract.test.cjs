"use strict";
const test=require("node:test");
const assert=require("node:assert/strict");
const contract=require("../src/js/paceduFijiSyllabusEvidenceContract.js");

function valid(){
  return {
    mappingId:"FJ-MAP-Y6-MATH-001",levelId:"CLASS_6",subjectId:"MATHEMATICS",schoolApplicabilityId:"SCHOOL-PROGRAMME-2027",
    document:{issuingAuthority:"FIJI_MINISTRY_OF_EDUCATION",documentId:"MOE-SYL-EXAMPLE",title:"Mathematics Syllabus",edition:"2025 edition",effectiveStatus:"CURRENT_CONFIRMED",sourceUri:"https://education.gov.fj/example.pdf",documentType:"SUBJECT_SYLLABUS"},
    indicator:{strand:"Number",outcomeId:"OUT-01",outcomeText:"Demonstrates understanding of number concepts",indicatorId:"MOE-IND-001",indicatorText:"Uses place value to represent whole numbers",pageOrSection:"p. 18, Indicator 1"},
    sourceVerification:{status:"SOURCE_VERIFIED",verifiedBy:"Authorized source verifier",verifiedAt:"2026-12-15",authorizedCopyLocation:"Controlled Ministry copy reference"},
    educatorReview:{status:"USER_REVIEWED",reviewer:"Qualified Fiji educator",reviewedAt:"2026-12-15"},
    applicability:{schoolApplicabilityId:"SCHOOL-PROGRAMME-2027",confirmedBy:"School curriculum lead",confirmedAt:"2026-12-15"}
  };
}
test("complete source mapping passes shape validation but awaits independent approval",()=>{
  const result=contract.validateMapping(valid()); assert.equal(result.valid,true); assert.equal(result.eligibleForIndependentApprovalReview,true);
});
test("policies, frameworks and teacher guides cannot masquerade as subject syllabuses",()=>{
  for(const documentType of ["POLICY","FRAMEWORK","TEACHER_GUIDE","ASSESSMENT_POLICY"]){const r=valid();r.document.documentType=documentType;assert.equal(contract.validateMapping(r).reason,"DOCUMENT_NOT_A_SUBJECT_SYLLABUS");}
});
test("unconfirmed or superseded document editions fail closed",()=>{const r=valid();r.document.effectiveStatus="CURRENT_STATUS_UNKNOWN";assert.equal(contract.validateMapping(r).reason,"CURRENT_ADOPTION_NOT_CONFIRMED");});
test("suggested or pending indicators are never official evidence",()=>{const r=valid();r.indicator.indicatorId="PACEDU_SUGGESTED_INDICATOR";assert.equal(contract.validateMapping(r).reason,"NON_OFFICIAL_INDICATOR");});
test("source verification and educator review are separate mandatory records",()=>{const a=valid();delete a.sourceVerification;assert.equal(contract.validateMapping(a).reason,"SOURCE_VERIFICATION_INCOMPLETE");const b=valid();delete b.educatorReview;assert.equal(contract.validateMapping(b).reason,"EDUCATOR_REVIEW_INCOMPLETE");});
test("school applicability must match the mapping scope",()=>{const r=valid();r.applicability.schoolApplicabilityId="OTHER-SCHOOL";assert.equal(contract.validateMapping(r).reason,"SCHOOL_APPLICABILITY_UNCONFIRMED");});
test("missing exact indicator wording or page reference fails closed",()=>{const r=valid();r.indicator.indicatorText="";assert.equal(contract.validateMapping(r).reason,"INCOMPLETE_INDICATOR_EVIDENCE");});
test("duplicate mapping IDs are rejected in batches",()=>{const a=valid(),b=valid();b.levelId="CLASS_7";const r=contract.validateBatch([a,b]);assert.equal(r.valid,false);assert.equal(r.reason,"DUPLICATE_MAPPING_ID");});
test("contract does not accept a missing or non-array batch",()=>{assert.equal(contract.validateBatch(null).reason,"NOT_AN_ARRAY");});

test("impossible calendar dates are rejected in verification, review and applicability records",()=>{
  const source=valid();source.sourceVerification.verifiedAt="2026-02-31";
  assert.equal(contract.validateMapping(source).reason,"SOURCE_VERIFICATION_INCOMPLETE");
  const review=valid();review.educatorReview.reviewedAt="2026-02-31";
  assert.equal(contract.validateMapping(review).reason,"EDUCATOR_REVIEW_INCOMPLETE");
  const applicability=valid();applicability.applicability.confirmedAt="2026-02-31";
  assert.equal(contract.validateMapping(applicability).reason,"SCHOOL_APPLICABILITY_UNCONFIRMED");
});
