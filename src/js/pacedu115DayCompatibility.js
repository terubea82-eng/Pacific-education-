/* Explicit 115-day event validation; legacy 365-day records are never rewritten. */
(function(root,factory){
  "use strict";
  var api=factory(typeof module==="object"&&module.exports?require("./paceduInstructionalCalendar.js"):root.PacEduInstructionalCalendar);
  if(typeof module==="object"&&module.exports) module.exports=api;
  if(root) root.PacEdu115DayCompatibility=api;
})(typeof window!=="undefined"?window:this,function(calendar){
  "use strict";
  var VERSION="pacedu-115-v1";
  var FIELDS=["eventId","academicYearId","termId","dayOfTerm","instructionalDayNumber","classId","studentId","subjectId","activityId","occurredAt","provenance"];
  function object(v){return !!v&&typeof v==="object"&&!Array.isArray(v);}
  function text(v){return typeof v==="string"&&v.trim().length>0;}
  function validISODateTime(v){
    if(!text(v)||!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?(?:Z|[+-]\d{2}:\d{2})$/.test(v)) return false;
    var datePart=v.slice(0,10),parsed=new Date(v);
    return Number.isFinite(parsed.getTime())&&parsed.toISOString().slice(0,10)===datePart;
  }
  function validate(event){
    if(!object(event)) return {valid:false,reason:"NOT_AN_OBJECT"};
    if(event.schemaVersion!==1) return {valid:false,reason:"UNSUPPORTED_SCHEMA_VERSION"};
    if(event.calendarVersion!==VERSION) return {valid:false,reason:"UNSUPPORTED_CALENDAR_VERSION"};
    for(var i=0;i<FIELDS.length;i++){
      var f=FIELDS[i];
      if(f==="dayOfTerm"||f==="instructionalDayNumber"||f==="provenance") continue;
      if(!text(event[f])) return {valid:false,reason:"MISSING_"+f.toUpperCase()};
    }
    if(!object(event.provenance)) return {valid:false,reason:"INVALID_PROVENANCE"};
    if(!Number.isInteger(event.dayOfTerm)) return {valid:false,reason:"INVALID_DAY_OF_TERM"};
    if(!Number.isInteger(event.instructionalDayNumber)||!calendar.isValidDay(event.instructionalDayNumber)) return {valid:false,reason:"INVALID_INSTRUCTIONAL_DAY"};
    if(calendar.getDayNumber(event.termId,event.dayOfTerm)!==event.instructionalDayNumber) return {valid:false,reason:"CALENDAR_POSITION_MISMATCH"};
    if(!validISODateTime(event.occurredAt)) return {valid:false,reason:"INVALID_OCCURRED_AT"};
    return {valid:true,reason:null};
  }
  function classify(record){
    if(!object(record)) return {classification:"manual-review",reason:"INVALID_RECORD_SHAPE"};
    var marked=Object.prototype.hasOwnProperty.call(record,"calendarVersion")||Object.prototype.hasOwnProperty.call(record,"instructionalDayNumber");
    if(marked){var result=validate(record);return {classification:result.valid?"new-115-day-event":"manual-review",reason:result.reason};}
    if(Number.isInteger(record.day)&&record.day>=1&&record.day<=365) return {classification:"legacy-365-history",reason:"LEGACY_FORMAT_PRESERVED"};
    if(Number.isInteger(record.dayNumber)&&record.dayNumber>=1&&record.dayNumber<=365) return {classification:"legacy-365-history",reason:"LEGACY_FORMAT_PRESERVED"};
    return {classification:"manual-review",reason:"AMBIGUOUS_OR_UNRECOGNIZED_RECORD"};
  }
  return Object.freeze({version:"1.0.1",calendarVersion:VERSION,validateNewEvent:validate,classifyRecord:classify});
});