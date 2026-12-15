/* Strict, opt-in contract for a future authoritative 115-day event source.
 * This validates shape and scope only; it does not authenticate a source or grant
 * production authority. It is intentionally not wired into learner progression.
 */
(function(root,factory){
  "use strict";
  var api=factory(typeof module==="object"&&module.exports?require("./paceduInstructionalCalendar.js"):root.PacEduInstructionalCalendar);
  if(typeof module==="object"&&module.exports) module.exports=api;
  if(root) root.PacEdu115DayEventSourceContract=api;
})(typeof window!=="undefined"?window:this,function(calendar){
  "use strict";
  var VERSION="pacedu-115-v1";
  var SCOPE_FIELDS=["academicYearId","calendarVersion","classId","subjectId","termId","dayOfTerm","instructionalDayNumber","activityId"];
  function object(v){return !!v&&typeof v==="object"&&!Array.isArray(v);}
  function nonblank(v){return typeof v==="string"&&v.trim().length>0;}
  function isoDate(v){
    if(!nonblank(v)) return false;
    if(/^\\d{4}-\\d{2}-\\d{2}$/.test(v)){
      var dateOnly=new Date(v+"T00:00:00.000Z");
      return Number.isFinite(dateOnly.getTime())&&dateOnly.toISOString().slice(0,10)===v;
    }
    if(!/^\\d{4}-\\d{2}-\\d{2}T\\d{2}:\\d{2}:\\d{2}(?:\\.\\d{1,3})?(?:Z|[+-]\\d{2}:\\d{2})$/.test(v)) return false;
    var datePart=v.slice(0,10),parsed=new Date(v);
    return Number.isFinite(parsed.getTime())&&parsed.toISOString().slice(0,10)===datePart;
  }
  function sameScope(scope,event){
    if(!object(scope)) return false;
    for(var i=0;i<SCOPE_FIELDS.length;i++){
      var key=SCOPE_FIELDS[i];
      if(scope[key]!==event[key]) return false;
    }
    return true;
  }
  function stableId(v){
    if(!nonblank(v)) return false;
    var id=v.trim();
    if(/^TDA-/i.test(id)) return false;
    if(/^\d{10,17}$/.test(id)) return false;
    if(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/.test(id)) return false;
    return true;
  }
  function validate(record){
    if(!object(record)) return {valid:false,reason:"NOT_AN_OBJECT"};
    if(record.schemaVersion!==1||record.calendarVersion!==VERSION) return {valid:false,reason:"UNSUPPORTED_EVENT_VERSION"};
    var required=["eventId","academicYearId","classId","studentId","subjectId","termId","activityId","occurredAt"];
    for(var i=0;i<required.length;i++) if(!nonblank(record[required[i]])) return {valid:false,reason:"MISSING_"+required[i].toUpperCase()};
    if(!stableId(record.eventId)) return {valid:false,reason:"UNSTABLE_EVENT_ID"};
    if(!Number.isInteger(record.dayOfTerm)||record.dayOfTerm<1) return {valid:false,reason:"INVALID_DAY_OF_TERM"};
    if(!Number.isInteger(record.instructionalDayNumber)||record.instructionalDayNumber<1||record.instructionalDayNumber>115) return {valid:false,reason:"INVALID_INSTRUCTIONAL_DAY"};
    if(!calendar||calendar.getDayNumber(record.termId,record.dayOfTerm)!==record.instructionalDayNumber) return {valid:false,reason:"CALENDAR_POSITION_MISMATCH"};
    if(!isoDate(record.occurredAt)) return {valid:false,reason:"INVALID_OCCURRED_AT"};

    var evidence=record.curriculumEvidence;
    if(!object(evidence)||evidence.sourceAuthority!=="FIJI_MINISTRY_OF_EDUCATION"||evidence.verificationStatus!=="SOURCE_VERIFIED") return {valid:false,reason:"CURRICULUM_SOURCE_NOT_VERIFIED"};
    if(!nonblank(evidence.sourceDocumentId)||!nonblank(evidence.sourceTitle)||!nonblank(evidence.sourceEdition)||!nonblank(evidence.indicatorId)||!nonblank(evidence.sourceUri)||!nonblank(evidence.verifiedBy)||!isoDate(evidence.verifiedAt)) return {valid:false,reason:"INCOMPLETE_CURRICULUM_EVIDENCE"};
    if(/^(PACEDU_SUGGESTED_INDICATOR|NOT_YET_MAPPED|PENDING_TEACHER_REVIEW)$/i.test(evidence.indicatorId.trim())) return {valid:false,reason:"NON_OFFICIAL_INDICATOR"};

    if(evidence.userReviewStatus!=="USER_REVIEWED"||!nonblank(evidence.reviewedBy)||!isoDate(evidence.reviewedAt)) return {valid:false,reason:"USER_REVIEW_NOT_COMPLETE"};
    var approval=record.teacherApproval;
    if(!object(approval)||approval.status!=="APPROVED"||!nonblank(approval.approvedBy)||!isoDate(approval.approvedAt)||!sameScope(approval.scope,record)) return {valid:false,reason:"TEACHER_APPROVAL_SCOPE_MISMATCH"};

    var provenance=record.provenance;
    if(!object(provenance)||!nonblank(provenance.sourceSystem)||!nonblank(provenance.sourceRecordId)||!isoDate(provenance.recordedAt)) return {valid:false,reason:"INVALID_PROVENANCE"};
    return {valid:true,reason:null};
  }
  function validateBatch(records){
    if(!Array.isArray(records)) return {valid:false,reason:"NOT_AN_ARRAY",results:[]};
    var seen=Object.create(null),results=[];
    for(var i=0;i<records.length;i++){
      var result=validate(records[i]);
      if(result.valid){
        var id=records[i].eventId;
        if(seen[id]) result={valid:false,reason:"DUPLICATE_EVENT_ID"};
        else seen[id]=true;
      }
      results.push(result);
      if(!result.valid) return {valid:false,reason:result.reason,index:i,results:results};
    }
    return {valid:true,reason:null,results:results};
  }
  return Object.freeze({version:"1.0.1",calendarVersion:VERSION,validateSourceRecord:validate,validateBatch:validateBatch});
});
