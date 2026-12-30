/*
 * Pacific Education — Production Release Review Decision
 * Version 1.1.0
 * PROTOTYPE ONLY / FAIL-CLOSED.
 *
 * Records review-board decisions without granting production authority.
 * Browser storage is not an authoritative or durable evidence store.
 */
(function(window){
"use strict";
var KEY="pacificEducationProductionReleaseReviewDecisions",LIMIT=500;
var DECISIONS=["return-for-correction","hold-pending-evidence","hold-pending-external-approval","request-final-independent-review"];
function read(){
try{var raw=localStorage.getItem(KEY),rows=raw===null?[]:JSON.parse(raw);if(!Array.isArray(rows))return {ok:false,error:"decision-storage-unreadable",rows:[]};return {ok:true,rows:rows};}
catch(e){return {ok:false,error:"decision-storage-unreadable",rows:[]};}
}
function save(rows){try{localStorage.setItem(KEY,JSON.stringify(rows));return {ok:true};}catch(e){return {ok:false,error:"decision-storage-write-failed"};}}
function record(input){
if(!input||!DECISIONS.includes(input.decision))return {ok:false,error:"valid-review-decision-required"};
var state=read();if(!state.ok)return {ok:false,error:state.error,productionEligible:false};
if(state.rows.length>=LIMIT)return {ok:false,error:"decision-capacity-reached-export-required",productionEligible:false};
var row={id:"PRD-"+Date.now(),decision:input.decision,reviewerReference:String(input.reviewerReference||""),notes:String(input.notes||""),recordedAt:new Date().toISOString(),productionApproved:false,productionEligible:false};
var saved=save(state.rows.concat([row]));if(!saved.ok)return {ok:false,error:saved.error,productionEligible:false};
document.dispatchEvent(new CustomEvent("pacificEducationProductionReleaseReviewDecisionRecorded",{detail:row}));
return {ok:true,record:row,productionEligible:false};
}
function list(){var state=read();return state.ok?state.rows.slice():[];}
function latest(){var state=read();return state.ok&&state.rows.length?state.rows[state.rows.length-1]:null;}
function validate(){var state=read();return {valid:state.ok&&state.rows.every(function(x){return x&&x.id&&DECISIONS.includes(x.decision)&&x.productionApproved===false&&x.productionEligible===false;}),storageReadable:state.ok,storageError:state.error||null,prototype:true,productionEligible:false};}
function reset(){return {ok:false,error:"decision-reset-disabled-export-required",productionEligible:false};}
window.PacificEducationProductionReleaseReviewDecision=Object.freeze({name:"PacificEducationProductionReleaseReviewDecision",version:"1.1.0",decisions:DECISIONS.slice(),record:record,list:list,latest:latest,validate:validate,reset:reset,storageStatus:function(){var s=read();return {readable:s.ok,error:s.error||null,count:s.rows.length};},prototype:true,productionEligible:false});
})(window);
