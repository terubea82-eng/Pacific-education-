/* PACIFIC EDUCATION — OFFLINE RUNTIME
 * Prototype only. Queue contains lesson progress metadata only.
 * Never use this client queue as production authentication,
 * authorization, payment verification, or safeguarding storage.
 */
(function(window){
"use strict";
var VERSION="1.4.0",QUEUE_KEY="pacificEducationOfflineProgressQueue";
var ALLOWED_TYPES={progress:true,lesson_completion:true};
function evidenceStore(){var store=window.PacEduEvidenceStore;if(!store||typeof store.read!=="function"||typeof store.update!=="function")throw new Error("EVIDENCE_STORE_NOT_INITIALIZED");return store;}
function q(){return evidenceStore().read(QUEUE_KEY);}
function safeString(v,max){if(typeof v!=="string")return null;var t=v.trim();if(!t||t.length>max||/[<>"'\`\r\n]/.test(t))return null;return t;}
function safeDay(v){var n=Number(v);return Number.isInteger(n)&&n>=1&&n<=365?n:null;}
function queueProgress(item){
 item=item&&typeof item==="object"?item:{};
 var type=safeString(item.type,32)||"progress",lessonId=safeString(item.lessonId,128),dayNumber=safeDay(item.dayNumber);
 if(!ALLOWED_TYPES[type]||dayNumber===null)return Promise.resolve({success:false,reason:"INVALID_PROTOTYPE_QUEUE_ITEM",prototype:true});
 var safe={type:type,lessonId:lessonId,dayNumber:dayNumber,completed:Boolean(item.completed),queuedAt:new Date().toISOString()};
 var duplicate=false;
 try {
  return evidenceStore().update(QUEUE_KEY,function(list){
   duplicate=list.some(function(x){return x&&x.lessonId===safe.lessonId&&x.dayNumber===safe.dayNumber&&x.completed===safe.completed;});
   if(!duplicate)list.push(safe);
   return list;
  }).then(function(count){return{success:true,queued:safe,duplicate:duplicate,count:count,prototype:true};}).catch(function(error){return{success:false,reason:error&&error.message||"OFFLINE_QUEUE_SAVE_FAILED",queuePreserved:true,prototype:true};});
 } catch(error) {
  return Promise.resolve({success:false,reason:error&&error.message||"OFFLINE_QUEUE_SAVE_FAILED",queuePreserved:true,prototype:true});
 }
}
function getQueueConflictCandidates(){
 var result=getQueue();
 if(result.available===false)return{available:false,count:0,requiresManualReview:true,items:[],reason:result.reason,queuePreserved:true,prototype:true};
 var seen={},duplicates=[];
 (result.items||[]).forEach(function(item){
   var key=[item&&item.type||"",item&&item.lessonId||"",item&&item.dayNumber==null?"":item.dayNumber].join("|");
   if(seen[key]&&seen[key].completed!==item.completed)duplicates.push({key:key,requiresReview:true});
   else if(!seen[key])seen[key]=item;
 });
 return {available:true,count:duplicates.length,requiresManualReview:duplicates.length>0,items:duplicates,prototype:true};
}
function getQueueStatus(){
 var result=getQueue();
 var items=result&&Array.isArray(result.items)?result.items:[];
 return {available:result.available!==false,count:items.length,items:items.slice(),reason:result.reason||null,queuePreserved:result.queuePreserved===true,prototype:true};
}
function getQueue(){
 try{var items=q();return{available:true,items:items,count:items.length,prototype:true};}
 catch(error){return{available:false,items:[],count:0,reason:error&&error.message||"OFFLINE_QUEUE_UNAVAILABLE",queuePreserved:true,prototype:true};}
}
function clearQueue(){
 try{return evidenceStore().update(QUEUE_KEY,function(){return[];}).then(function(){return{success:true,prototype:true};}).catch(function(error){return{success:false,reason:error&&error.message||"OFFLINE_QUEUE_CLEAR_FAILED",queuePreserved:true,prototype:true};});}
 catch(error){return Promise.resolve({success:false,reason:error&&error.message||"OFFLINE_QUEUE_CLEAR_FAILED",queuePreserved:true,prototype:true});}
}
function registerServiceWorker(){if(!("serviceWorker"in navigator))return Promise.resolve({registered:false,reason:"SERVICE_WORKER_UNAVAILABLE",prototype:true});/* The pilot entry page is under /src while dependencies also live under /js; use the root-scoped prototype worker consistently. */return navigator.serviceWorker.register("../service-worker.js").then(function(r){return{registered:true,scope:r.scope,prototype:true};}).catch(function(){return{registered:false,reason:"SERVICE_WORKER_REGISTRATION_FAILED",prototype:true};});}
function connection(){var c=navigator.connection||navigator.mozConnection||navigator.webkitConnection;return c?{effectiveType:c.effectiveType||null,downlinkMbps:typeof c.downlink==="number"?c.downlink:null,rttMs:typeof c.rtt==="number"?c.rtt:null,saveData:c.saveData===true}:null;}
function status(){var queue=getQueue();return{version:VERSION,online:navigator.onLine,queuedProgressCount:queue.count,queueEvidenceAvailable:queue.available!==false,queueError:queue.reason||null,queuePreserved:queue.queuePreserved===true,serviceWorkerSupported:"serviceWorker"in navigator,serviceWorkerControlled:!!(navigator.serviceWorker&&navigator.serviceWorker.controller),connection:connection(),lowBandwidthFallback:true,queueContainsLessonMetadataOnly:true,clientCacheMustNotContainSecrets:true,productionApproved:false,realDeviceTestingRequired:true};}
function listenConnectivity(callback){if(typeof callback!=="function")return function(){};var handler=function(){callback(status());};window.addEventListener("online",handler);window.addEventListener("offline",handler);var c=navigator.connection||navigator.mozConnection||navigator.webkitConnection;if(c&&c.addEventListener)c.addEventListener("change",handler);return function(){window.removeEventListener("online",handler);window.removeEventListener("offline",handler);if(c&&c.removeEventListener)c.removeEventListener("change",handler);};}
window.PacificEducationOfflineRuntime=Object.freeze({name:"PacificEducationOfflineRuntime",version:VERSION,queueProgress:queueProgress,getQueue:getQueue,
 getQueueStatus:getQueueStatus,
 getQueueConflictCandidates:getQueueConflictCandidates,clearQueue:clearQueue,registerServiceWorker:registerServiceWorker,status:status,listenConnectivity:listenConnectivity});
})(window);