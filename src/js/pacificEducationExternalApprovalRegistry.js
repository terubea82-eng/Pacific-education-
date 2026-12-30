/*
 * Pacific Education — External Approval Registry
 * Version 1.1.0
 * PROTOTYPE ONLY / FAIL-CLOSED.
 *
 * Records references to independent specialist/external reviews.
 * A browser record is evidence of a reference only; it is not certification.
 * Browser storage is not an authoritative or durable evidence store.
 */
(function(window){
"use strict";
var KEY="pacificEducationExternalApprovals",LIMIT=1000;
var TYPES=["curriculum","security","privacy","safeguarding","accessibility","infrastructure","testing","payments"];
function read(){
try{var raw=localStorage.getItem(KEY),rows=raw===null?[]:JSON.parse(raw);if(!Array.isArray(rows))return {ok:false,error:"approval-storage-unreadable",rows:[]};return {ok:true,rows:rows};}
catch(e){return {ok:false,error:"approval-storage-unreadable",rows:[]};}
}
function save(rows){try{localStorage.setItem(KEY,JSON.stringify(rows));return {ok:true};}catch(e){return {ok:false,error:"approval-storage-write-failed"};}}
function list(){var state=read();return state.ok?state.rows.slice():[];}
function get(id){return list().find(function(x){return x.id===id;})||null;}
function record(input){
if(!input||!input.id||!input.requirementId||!input.approvalType)return {ok:false,error:"id-requirementId-approvalType-required"};
if(!TYPES.includes(input.approvalType))return {ok:false,error:"invalid-approval-type"};
if(!input.evidenceReference||!input.reviewerReference)return {ok:false,error:"independent-evidence-and-reviewer-reference-required"};
var state=read();if(!state.ok)return {ok:false,error:state.error,productionEligible:false};
if(state.rows.length>=LIMIT)return {ok:false,error:"approval-capacity-reached-export-required",productionEligible:false};
if(state.rows.some(function(x){return x&&x.id===String(input.id);}))return {ok:false,error:"approval-id-already-exists-append-only",productionEligible:false};
var row={id:String(input.id),requirementId:String(input.requirementId),approvalType:input.approvalType,status:input.status==="verified"?"verified":"pending",evidenceReference:String(input.evidenceReference),reviewerReference:String(input.reviewerReference),notes:String(input.notes||""),recordedAt:new Date().toISOString()};
var saved=save(state.rows.concat([row]));if(!saved.ok)return {ok:false,error:saved.error,productionEligible:false};
document.dispatchEvent(new CustomEvent("pacificEducationExternalApprovalChanged",{detail:row}));
return {ok:true,record:row,productionEligible:false};
}
function getForRequirement(id){return list().filter(function(x){return x.requirementId===id;});}
function isVerified(id){return getForRequirement(id).some(function(x){return x.status==="verified";});}
function summary(){var state=read(),r=state.ok?state.rows:[];return {total:r.length,verified:r.filter(function(x){return x.status==="verified";}).length,pending:r.filter(function(x){return x.status!=="verified";}).length,storageReadable:state.ok,storageError:state.error||null,productionEligible:false};}
function validate(){var state=read();return {valid:state.ok&&state.rows.every(function(x){return x&&x.id&&x.requirementId&&TYPES.includes(x.approvalType)&&x.evidenceReference&&x.reviewerReference;}),storageReadable:state.ok,storageError:state.error||null,prototype:true,productionEligible:false};}
function reset(){return {ok:false,error:"approval-reset-disabled-export-required",productionEligible:false};}
window.PacificEducationExternalApprovalRegistry=Object.freeze({name:"PacificEducationExternalApprovalRegistry",version:"1.1.0",types:TYPES.slice(),list:list,get:get,record:record,getForRequirement:getForRequirement,isVerified:isVerified,summary:summary,validate:validate,reset:reset,storageStatus:function(){var s=read();return {readable:s.ok,error:s.error||null,count:s.rows.length};},prototype:true,productionEligible:false});
})(window);
