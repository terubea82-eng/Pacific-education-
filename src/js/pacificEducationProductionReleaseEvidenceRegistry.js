/*
 * Pacific Education — Production Release Evidence Registry
 * Version 1.0.0
 * PROTOTYPE ONLY / FAIL-CLOSED.
 *
 * Stores references to evidence for each release-checklist item.
 * Evidence references do not themselves constitute certification.
 */
(function(window){
"use strict";
var KEY="pacificEducationProductionReleaseEvidence";
var REQUIRED=[
"release-packet-generated","curriculum-approved","owner-approved","database-ready",
"authentication-ready","hosting-ready","security-reviewed","privacy-reviewed",
"safeguarding-reviewed","accessibility-reviewed","pilot-tested","payments-verified",
"release-authorized"
];
var MAX_RECORDS=1000;
function load(){
var raw;
try{raw=localStorage.getItem(KEY);}catch(e){var readError=new Error("evidence-storage-unreadable");readError.cause=e;throw readError;}
if(raw===null||raw==="")return [];
try{
var parsed=JSON.parse(raw);
if(!Array.isArray(parsed))throw new Error("stored-evidence-is-not-an-array");
return parsed;
}catch(e){var parseError=new Error("evidence-storage-unreadable");parseError.cause=e;throw parseError;}
}
function save(v){localStorage.setItem(KEY,JSON.stringify(v));}
function list(){return load();}
function getForItem(itemId){return list().filter(function(x){return x.itemId===itemId;});}
function record(input){
if(!input||!input.itemId||REQUIRED.indexOf(input.itemId)<0)return {ok:false,error:"valid-itemId-required"};
if(!input.evidenceReference||!input.reviewerReference)return {ok:false,error:"evidence-and-reviewer-reference-required"};
var v;
try{v=load();}catch(e){return {ok:false,error:"evidence-storage-unreadable",productionEligible:false};}
if(v.length>=MAX_RECORDS)return {ok:false,error:"evidence-capacity-reached-export-required",productionEligible:false};
var row={id:"PRE-"+Date.now(),itemId:String(input.itemId),evidenceReference:String(input.evidenceReference),reviewerReference:String(input.reviewerReference),status:input.status==="verified"?"verified":"pending",notes:String(input.notes||""),recordedAt:new Date().toISOString()};
v.push(row);
try{save(v);}catch(e){return {ok:false,error:"evidence-storage-write-failed",productionEligible:false};}
document.dispatchEvent(new CustomEvent("pacificEducationProductionReleaseEvidenceChanged",{detail:row}));
return {ok:true,record:row,productionEligible:false};
}
function evaluate(){
var rows;
try{rows=list();}catch(e){return {required:REQUIRED.slice(),verified:0,missing:REQUIRED.slice(),complete:false,storageError:"evidence-storage-unreadable",productionEligible:false,prototype:true};}
var missing=REQUIRED.filter(function(id){return !rows.some(function(x){return x.itemId===id&&x.status==="verified";});});
return {required:REQUIRED.slice(),verified:REQUIRED.length-missing.length,missing:missing,complete:missing.length===0,productionEligible:false,prototype:true};
}
function validate(){
try{return {valid:list().every(function(x){return x&&x.id&&REQUIRED.indexOf(x.itemId)>=0&&x.evidenceReference&&x.reviewerReference;})&&evaluate().complete===true,prototype:true,productionEligible:false};}
catch(e){return {valid:false,storageError:"evidence-storage-unreadable",prototype:true,productionEligible:false};}
}
function reset(){return {ok:false,error:"evidence-reset-disabled-export-required",productionEligible:false};}
window.PacificEducationProductionReleaseEvidenceRegistry=Object.freeze({name:"PacificEducationProductionReleaseEvidenceRegistry",version:"1.0.0",required:REQUIRED.slice(),list:list,getForItem:getForItem,record:record,evaluate:evaluate,validate:validate,reset:reset,prototype:true,productionEligible:false});
})(window);
