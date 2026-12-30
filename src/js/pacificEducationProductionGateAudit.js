/*
 * Pacific Education — Production Gate Audit
 * Version 1.1.0
 * PROTOTYPE ONLY / FAIL-CLOSED.
 *
 * Creates an owner-readable snapshot of the combined production gate.
 * It does not approve, publish, deploy, or change any requirement.
 * Browser storage is not an authoritative or durable evidence store.
 */
(function(window){
"use strict";
var KEY="pacificEducationProductionGateAudit",LIMIT=200;
function read(){
try{
var raw=localStorage.getItem(KEY);
var rows=raw===null?[]:JSON.parse(raw);
if(!Array.isArray(rows))return {ok:false,error:"audit-storage-unreadable",rows:[]};
return {ok:true,rows:rows};
}catch(e){return {ok:false,error:"audit-storage-unreadable",rows:[]};}
}
function write(rows){try{localStorage.setItem(KEY,JSON.stringify(rows));return {ok:true};}catch(e){return {ok:false,error:"audit-storage-write-failed"};}}
function snapshot(){
var s=window.PacificEducationProductionGateSynchronizer;
var x=s?s.evaluate():{status:"BLOCKED",ready:false,productionApproved:false,productionEligible:false,blockers:["synchronizer-unavailable"]};
return {id:"PGA-"+Date.now(),createdAt:new Date().toISOString(),status:x.status,ready:false,productionApproved:false,productionEligible:false,failClosed:true,blockers:(x.blockers||[]).slice()};
}
function createSnapshot(){
var state=read();if(!state.ok)return {ok:false,error:state.error,productionEligible:false};
if(state.rows.length>=LIMIT)return {ok:false,error:"audit-capacity-reached-export-required",productionEligible:false};
var row=snapshot(),rows=state.rows.concat([row]),saved=write(rows);
if(!saved.ok)return {ok:false,error:saved.error,productionEligible:false};
document.dispatchEvent(new CustomEvent("pacificEducationProductionGateAuditCreated",{detail:row}));
return {ok:true,snapshot:row,productionEligible:false};
}
function list(){var state=read();return state.ok?state.rows.slice():[];}
function latest(){var state=read();return state.ok&&state.rows.length?state.rows[state.rows.length-1]:null;}
function validate(){var state=read();return {valid:state.ok&&state.rows.every(function(x){return x&&x.id&&x.createdAt&&x.status==="BLOCKED"&&x.productionApproved===false&&x.productionEligible===false;}),storageReadable:state.ok,storageError:state.error||null,prototype:true,productionEligible:false};}
function reset(){return {ok:false,error:"audit-reset-disabled-export-required",productionEligible:false};}
window.PacificEducationProductionGateAudit=Object.freeze({name:"PacificEducationProductionGateAudit",version:"1.1.0",createSnapshot:createSnapshot,snapshot:snapshot,list:list,latest:latest,validate:validate,reset:reset,storageStatus:function(){var s=read();return {readable:s.ok,error:s.error||null,count:s.rows.length};},prototype:true,productionEligible:false});
})(window);
