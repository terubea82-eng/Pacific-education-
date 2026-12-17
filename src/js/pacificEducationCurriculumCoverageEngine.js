/* PacEdu curriculum coverage — atomic evidence-store adapter.
 * Prototype only. localStorage is device-local and is not production durability.
 */
(function(window) {
  "use strict";
  var VERSION="1.2.0", STORAGE_KEY="pacificEducationCurriculumCoverage";
  var STATES=["not-started","taught","practised","assessed","covered"];
  var STAGE_TYPES=["teach","guided-practice","independent-practice","application","check-assessment","remedial-extension"];

  function classId(input) {
    if(input&&input.classId)return String(input.classId).trim();
    var roster=window.PacificEducationTeacherClassRosterContext;
    return roster&&typeof roster.getClassId==="function"?roster.getClassId():null;
  }
  function clone(value){return JSON.parse(JSON.stringify(value));}
  function store(){
    var s=window.PacEduEvidenceStore;
    if(!s||typeof s.read!=="function"||typeof s.update!=="function")throw new Error("EVIDENCE_STORE_UNAVAILABLE");
    return s;
  }
  function load(){return store().read(STORAGE_KEY);}
  function find(records,indicatorId,studentId,cid){
    return records.find(function(r){return r.evidenceType!=="indicator-stage"&&r.classId===String(cid||"")&&r.indicatorId===indicatorId&&(r.studentId||null)===(studentId||null);});
  }
  function makeRecord(input,cid,now,records){
    if(!input.indicatorId)return {error:"indicatorId required"};
    var state=STATES.indexOf(input.status)>=0?input.status:"taught";
    var isStage=input.evidenceType==="indicator-stage";
    var stage=input.stageType||input.activityType||null;
    if(isStage&&STAGE_TYPES.indexOf(stage)<0)return {error:"Valid indicator stage type required"};
    var existing=find(records,input.indicatorId,input.studentId,cid);
    if(!isStage&&state==="covered"&&input.teacherConfirmed!==true)return {error:"Teacher confirmation is required for covered status"};
    if(isStage)return {record:{
      indicatorId:input.indicatorId,classId:cid,studentId:input.studentId||null,
      firstRecordedAt:now,prototype:true,status:state,date:input.date||now,
      assessmentId:input.assessmentId||null,level:input.level||null,subjectId:input.subjectId||null,
      term:input.term||null,activityId:input.activityId||null,dayNumber:input.dayNumber||null,
      evidenceType:"indicator-stage",stageType:stage,activityType:input.activityType||stage,
      teacherConfirmed:input.teacherConfirmed===true,notes:input.notes||"",
      score:Number.isFinite(Number(input.score))?Number(input.score):null,
      passingScore:Number.isFinite(Number(input.passingScore))?Number(input.passingScore):null,
      productionEligible:false,updatedAt:now
    },append:true};
    var item=existing||{indicatorId:input.indicatorId,classId:cid,studentId:input.studentId||null,firstRecordedAt:now,prototype:true};
    item=clone(item);
    item.status=state;item.date=input.date||now;item.assessmentId=input.assessmentId||item.assessmentId||null;
    item.level=input.level||item.level||null;item.subjectId=input.subjectId||item.subjectId||null;
    item.term=input.term||item.term||null;item.evidenceType=input.evidenceType||item.evidenceType||null;
    item.teacherConfirmed=input.teacherConfirmed===true;item.notes=input.notes||item.notes||"";
    item.productionEligible=false;item.updatedAt=now;
    return {record:item,append:!existing};
  }
  function recordMany(inputs){
    inputs=Array.isArray(inputs)?inputs:[];
    if(!inputs.length)return Promise.resolve({success:false,error:"No coverage records supplied"});
    var cid=null;
    for(var i=0;i<inputs.length;i++){
      cid=classId(inputs[i]);
      if(!cid)return Promise.resolve({success:false,error:"Class Reference required"});
      if(!inputs[i]||!inputs[i].indicatorId)return Promise.resolve({success:false,error:"indicatorId required"});
      if(inputs[i].evidenceType==="indicator-stage"&&STAGE_TYPES.indexOf(inputs[i].stageType||inputs[i].activityType)<0)
        return Promise.resolve({success:false,error:"Valid indicator stage type required"});
      if(inputs[i].status==="covered"&&inputs[i].teacherConfirmed!==true&&inputs[i].evidenceType!=="indicator-stage")
        return Promise.resolve({success:false,error:"Teacher confirmation is required for covered status"});
    }
    var saved=[];
    return store().update(STORAGE_KEY,function(records){
      inputs.forEach(function(input){
        var result=makeRecord(input,cid,new Date().toISOString(),records);
        if(result.error)throw new Error(result.error);
        if(result.append)records.push(result.record);
        else {
          var index=records.findIndex(function(r){return r.evidenceType!=="indicator-stage"&&r.classId===cid&&r.indicatorId===input.indicatorId&&(r.studentId||null)===(input.studentId||null);});
          if(index<0)records.push(result.record);else records[index]=result.record;
        }
        saved.push(clone(result.record));
      });
      return records;
    }).then(function(){
      return {success:true,status:"recorded",records:saved,record:saved[saved.length-1],prototype:true,productionEligible:false};
    });
  }
  function record(input){return recordMany([input||{}]).then(function(result){return result.success?{success:true,record:result.record,records:result.records,prototype:true}:{success:false,error:result.error};});}
  function get(indicatorId,studentId,cid){var item=find(load(),indicatorId,studentId,cid);return item?clone(item):null;}
  function list(filters){
    filters=filters||{};var cid=classId(filters);
    return load().filter(function(r){return cid&&r.classId===String(cid)&&(!filters.indicatorId||r.indicatorId===filters.indicatorId)&&(!filters.studentId||r.studentId===filters.studentId)&&(!filters.level||r.level===filters.level)&&(!filters.subjectId||r.subjectId===filters.subjectId)&&(!filters.term||r.term===filters.term)&&(!filters.status||r.status===filters.status);}).map(clone);
  }
  function summarize(filters){
    var records=list(filters),out={totalIndicators:0,notStarted:0,taught:0,practised:0,assessed:0,covered:0,remaining:0,prototype:true};
    var reg=window.PacificEducationCurriculumAlignmentRegistry;
    var indicators=reg&&typeof reg.list==="function"?reg.list(filters||[]):[];
    out.totalIndicators=indicators.length;
    indicators.forEach(function(indicator){var item=find(records,indicator.id,filters&&filters.studentId,filters&&filters.classId);if(!item){out.notStarted++;return;}if(STATES.indexOf(item.status)>0)out[item.status.replace("-","")]++;else out.notStarted++;});
    out.remaining=Math.max(0,out.totalIndicators-out.covered);return out;
  }
  function getRemaining(filters){
    filters=filters||{};var reg=window.PacificEducationCurriculumAlignmentRegistry;
    if(!reg||typeof reg.list!=="function")return [];
    return reg.list(filters).filter(function(item){var r=get(item.id,filters.studentId,filters.classId);return !r||r.status!=="covered";}).map(clone);
  }
  function validate(){
    var errors=[];var records=load();
    records.forEach(function(r){if(!r.classId)errors.push(r.indicatorId+": Coverage record missing Class Reference");if(!r.indicatorId)errors.push("Coverage record missing indicatorId");if(STATES.indexOf(r.status)<0)errors.push(r.indicatorId+": invalid coverage status");if(r.status==="covered"&&r.teacherConfirmed!==true)errors.push(r.indicatorId+": covered record lacks teacher confirmation");if(r.productionEligible===true)errors.push(r.indicatorId+": production eligibility cannot be granted here");});
    return {valid:errors.length===0,errors:errors,recordCount:records.length,prototype:true};
  }
  function reset(){return store().update(STORAGE_KEY,function(){return [];});}
  window.PacificEducationCurriculumCoverageEngine=Object.freeze({
    name:"PacificEducationCurriculumCoverageEngine",version:VERSION,states:STATES,
    record:record,recordMany:recordMany,get:get,list:list,summarize:summarize,
    getRemaining:getRemaining,validate:validate,reset:reset
  });
})(window);
