/* Strict evidence-shape contract for Fiji syllabus mappings.
 * This validates completeness only. It cannot authenticate Ministry documents,
 * prove current adoption, or independently grant worksheet authority.
 */
(function(root,factory){
  "use strict";
  var api=factory();
  if(typeof module==="object"&&module.exports) module.exports=api;
  if(root) root.PacEduFijiSyllabusEvidenceContract=api;
})(typeof window!=="undefined"?window:this,function(){
  "use strict";
  var OFFICIAL="FIJI_MINISTRY_OF_EDUCATION";
  function object(v){return !!v&&typeof v==="object"&&!Array.isArray(v);}
  function text(v){return typeof v==="string"&&v.trim().length>0;}
  function date(v){if(!text(v)||!/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;var parsed=new Date(v+"T00:00:00.000Z");return Number.isFinite(parsed.getTime())&&parsed.toISOString().slice(0,10)===v;}
  function validate(record){
    if(!object(record)) return {valid:false,reason:"NOT_AN_OBJECT"};
    var required=["mappingId","levelId","subjectId","schoolApplicabilityId"];
    for(var i=0;i<required.length;i++) if(!text(record[required[i]])) return {valid:false,reason:"MISSING_"+required[i].toUpperCase()};
    var doc=record.document;
    if(!object(doc)||doc.issuingAuthority!==OFFICIAL) return {valid:false,reason:"NOT_AN_OFFICIAL_MINISTRY_DOCUMENT"};
    var docFields=["documentId","title","edition","effectiveStatus","sourceUri","documentType"];
    for(var d=0;d<docFields.length;d++) if(!text(doc[docFields[d]])) return {valid:false,reason:"INCOMPLETE_OFFICIAL_DOCUMENT"};
    if(doc.documentType!=="SUBJECT_SYLLABUS"&&doc.documentType!=="OFFICIAL_SUBJECT_PRESCRIPTION") return {valid:false,reason:"DOCUMENT_NOT_A_SUBJECT_SYLLABUS"};
    if(doc.effectiveStatus!=="CURRENT_CONFIRMED") return {valid:false,reason:"CURRENT_ADOPTION_NOT_CONFIRMED"};
    var indicator=record.indicator;
    if(!object(indicator)||!text(indicator.strand)||!text(indicator.outcomeId)||!text(indicator.outcomeText)||!text(indicator.indicatorId)||!text(indicator.indicatorText)||!text(indicator.pageOrSection)) return {valid:false,reason:"INCOMPLETE_INDICATOR_EVIDENCE"};
    if(/^(PACEDU_SUGGESTED_INDICATOR|NOT_YET_MAPPED|PENDING_TEACHER_REVIEW)$/i.test(indicator.indicatorId.trim())) return {valid:false,reason:"NON_OFFICIAL_INDICATOR"};
    var verification=record.sourceVerification;
    if(!object(verification)||verification.status!=="SOURCE_VERIFIED"||!text(verification.verifiedBy)||!date(verification.verifiedAt)||!text(verification.authorizedCopyLocation)) return {valid:false,reason:"SOURCE_VERIFICATION_INCOMPLETE"};
    var review=record.educatorReview;
    if(!object(review)||review.status!=="USER_REVIEWED"||!text(review.reviewer)||!date(review.reviewedAt)) return {valid:false,reason:"EDUCATOR_REVIEW_INCOMPLETE"};
    var applicability=record.applicability;
    if(!object(applicability)||!text(applicability.schoolApplicabilityId)||!text(applicability.confirmedBy)||!date(applicability.confirmedAt)||applicability.schoolApplicabilityId!==record.schoolApplicabilityId) return {valid:false,reason:"SCHOOL_APPLICABILITY_UNCONFIRMED"};
    return {valid:true,reason:null,eligibleForIndependentApprovalReview:true};
  }
  function validateBatch(records){
    if(!Array.isArray(records)) return {valid:false,reason:"NOT_AN_ARRAY",results:[]};
    var seen=Object.create(null),results=[];
    for(var i=0;i<records.length;i++){
      var result=validate(records[i]);
      if(result.valid){
        if(seen[records[i].mappingId]) result={valid:false,reason:"DUPLICATE_MAPPING_ID"};
        else seen[records[i].mappingId]=true;
      }
      results.push(result);
      if(!result.valid) return {valid:false,reason:result.reason,index:i,results:results};
    }
    return {valid:true,reason:null,results:results};
  }
  return Object.freeze({version:"1.0.1",validateMapping:validate,validateBatch:validateBatch});
});
