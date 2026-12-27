/* PACIFIC EDUCATION — OFFLINE RUNTIME
 * Prototype only. Queue contains lesson progress metadata only.
 * Never use this client queue as production authentication,
 * authorization, payment verification, or safeguarding storage.
 */
(function(window){
"use strict";
var VERSION="1.4.0",QUEUE_KEY="pacificEducationOfflineProgressQueue";
var ITEM_PREFIX=QUEUE_KEY+":item:";
var ALLOWED_TYPES={progress:true,lesson_completion:true};
function readLegacyQueue(){
 var raw;
 try{raw=localStorage.getItem(QUEUE_KEY);}catch(e){return null;}
 if(raw==null||raw==="")return[];
 try{var v=JSON.parse(raw);return Array.isArray(v)?v:null;}catch(e){return null;}
}
function itemStorageKeys(){
 var keys=[];
 try{
  for(var i=0;i<localStorage.length;i++){
   var key=localStorage.key(i);
   if(typeof key==="string"&&key.indexOf(ITEM_PREFIX)===0)keys.push(key);
  }
 }catch(e){return null;}
 return keys;
}
function q(){
 var legacy=readLegacyQueue();
 if(!Array.isArray(legacy))return null;
 var keys=itemStorageKeys();
 if(!Array.isArray(keys))return null;
 var result=legacy.slice();
 try{
  keys.forEach(function(key){
   var raw=localStorage.getItem(key),item=raw==null?null:JSON.parse(raw);
   if(!item||typeof item!=="object"||Array.isArray(item)||
      typeof item.type!=="string"||typeof item.lessonId!=="string"||
      !Number.isInteger(item.dayNumber)||typeof item.completed!=="boolean"||
      typeof item.queuedAt!=="string")throw new Error("QUEUE_ITEM_CORRUPT");
   result.push(item);
  });
 }catch(e){return null;}
 return result;
}
function safeString(v,max){if(typeof v!=="string")return null;var t=v.trim();if(!t||t.length>max||/[<>"'\`\r\n]/.test(t))return null;return t;}
function safeDay(v){var n=Number(v);return Number.isInteger(n)&&n>=1&&n<=365?n:null;}
function identityScopeKey(item){
 var fields=["academicYearId","calendarVersion","termId","dayOfTerm","instructionalDayNumber","classId","studentId","subjectId","activityId"];
 if(!item||!fields.every(function(field){return item[field]!==undefined;}))return "legacy";
 return JSON.stringify(fields.map(function(field){return item[field];}));
}
function sameQueuePayload(a,b){
 var fields=["type","lessonId","dayNumber","completed","eventId","schemaVersion","calendarVersion","academicYearId","termId","dayOfTerm","instructionalDayNumber","classId","studentId","subjectId","activityId"];
 return fields.every(function(field){return (a&&a[field])===(b&&b[field]);});
}
function itemKey(item){
 if(item.eventId)return ITEM_PREFIX+"event:"+encodeURIComponent(item.eventId);
 return ITEM_PREFIX+encodeURIComponent(identityScopeKey(item))+"|"+encodeURIComponent(item.type)+"|"+encodeURIComponent(item.lessonId||"")+"|"+item.dayNumber+"|"+(item.completed?"1":"0");
}
function queueProgress(item){
 item=item&&typeof item==="object"?item:{};
 var type=safeString(item.type,32)||"progress",lessonId=safeString(item.lessonId,128),dayNumber=safeDay(item.dayNumber);
 var eventId=item.eventId==null?null:safeString(item.eventId,128);
 if(!ALLOWED_TYPES[type]||dayNumber===null||(item.eventId!=null&&!eventId))return{success:false,reason:"INVALID_PROTOTYPE_QUEUE_ITEM",prototype:true};
 var safe={type:type,lessonId:lessonId,dayNumber:dayNumber,completed:Boolean(item.completed),queuedAt:new Date().toISOString()};
 if(eventId)safe.eventId=eventId;
 var identityFields=["schemaVersion","calendarVersion","academicYearId","termId","dayOfTerm","instructionalDayNumber","classId","studentId","subjectId","activityId"];
 var hasIdentity=identityFields.some(function(field){return item[field]!==undefined;});
 if(hasIdentity){
  for(var i=0;i<identityFields.length;i++){
   var field=identityFields[i],value=item[field];
   if(field==="schemaVersion"||field==="dayOfTerm"||field==="instructionalDayNumber"){
    if(!Number.isInteger(value)||value<1||(field==="instructionalDayNumber"&&value>115))return{success:false,reason:"INVALID_IDENTITY_ENVELOPE",prototype:true};
   }else{
    value=safeString(value,128);
    if(!value)return{success:false,reason:"INVALID_IDENTITY_ENVELOPE",prototype:true};
   }
   safe[field]=value;
  }
 }
 var list=q();
 if(!Array.isArray(list))return{success:false,reason:"QUEUE_STORAGE_CORRUPT",prototype:true};
 if(eventId){
  var priorEvent=list.find(function(x){return x&&x.eventId===eventId;});
  if(priorEvent){
   if(!sameQueuePayload(priorEvent,safe))return{success:false,reason:"EVENT_ID_PAYLOAD_CONFLICT",prototype:true};
   return{success:true,queued:priorEvent,duplicate:true,count:list.length,prototype:true};
  }
 }else{
  var duplicate=list.some(function(x){return x&&!x.eventId&&identityScopeKey(x)===identityScopeKey(safe)&&x.type===safe.type&&x.lessonId===safe.lessonId&&x.dayNumber===safe.dayNumber&&x.completed===safe.completed;});
  if(duplicate)return{success:true,queued:safe,duplicate:true,count:list.length,prototype:true};
 }
 /* Each logical event gets its own immutable localStorage key. Distinct tabs
    therefore never read-modify-write the shared queue array and cannot erase
    one another's concurrent additions. A same-event race converges on one key. */
 try{
  var key=itemKey(safe),existing=localStorage.getItem(key);
  if(existing!=null){
   var prior=JSON.parse(existing);
   if(!sameQueuePayload(prior,safe))
    return{success:false,reason:eventId?"EVENT_ID_PAYLOAD_CONFLICT":"QUEUE_ITEM_KEY_CONFLICT",prototype:true};
   return{success:true,queued:prior,duplicate:true,count:list.length+1,prototype:true};
  }
  localStorage.setItem(key,JSON.stringify(safe));
  var verify=JSON.parse(localStorage.getItem(key)||"null");
  if(!verify||!sameQueuePayload(verify,safe))
   return{success:false,reason:"QUEUE_WRITE_UNVERIFIED",prototype:true};
  return{success:true,queued:safe,duplicate:false,count:list.length+1,prototype:true};
 }catch(e){return{success:false,reason:"QUEUE_WRITE_FAILED",prototype:true};}
}
function getQueueConflictCandidates(){
 var queue=getQueue(),seen={},duplicates=[];
 (queue.items||[]).forEach(function(item){
  var key=[identityScopeKey(item),item&&item.type||"",item&&item.lessonId||"",item&&item.dayNumber==null?"":item.dayNumber].join("|");
  if(seen[key]&&seen[key].completed!==item.completed)duplicates.push({key:key,requiresReview:true});
  else if(!seen[key])seen[key]=item;
 });
 return{count:duplicates.length,requiresManualReview:duplicates.length>0,items:duplicates,prototype:true};
}
function getQueueStatus(){
 var result=getQueue(),items=result&&Array.isArray(result.items)?result.items:[];
 return{count:items.length,items:items.slice(),storageError:result.storageError||null,prototype:true};
}
function getQueue(){
 var items=q();
 return{items:Array.isArray(items)?items:[],count:Array.isArray(items)?items.length:0,storageError:Array.isArray(items)?null:"QUEUE_STORAGE_CORRUPT",prototype:true};
}
function clearQueue(){
 if(!Array.isArray(q()))return{success:false,reason:"QUEUE_STORAGE_CORRUPT",prototype:true};
 var keys=itemStorageKeys();
 if(!Array.isArray(keys))return{success:false,reason:"QUEUE_STORAGE_UNAVAILABLE",prototype:true};
 try{
  keys.forEach(function(key){localStorage.removeItem(key);});
  localStorage.setItem(QUEUE_KEY,"[]");
  return{success:true,prototype:true};
 }catch(e){return{success:false,reason:"QUEUE_CLEAR_FAILED",prototype:true};}
}
function registerServiceWorker(){if(!("serviceWorker"in navigator))return Promise.resolve({registered:false,reason:"SERVICE_WORKER_UNAVAILABLE",prototype:true});/* The pilot entry page is under /src while dependencies also live under /js; use the root-scoped prototype worker consistently. */return navigator.serviceWorker.register("../service-worker.js").then(function(r){return{registered:true,scope:r.scope,prototype:true};}).catch(function(){return{registered:false,reason:"SERVICE_WORKER_REGISTRATION_FAILED",prototype:true};});}
function connection(){var c=navigator.connection||navigator.mozConnection||navigator.webkitConnection;return c?{effectiveType:c.effectiveType||null,downlinkMbps:typeof c.downlink==="number"?c.downlink:null,rttMs:typeof c.rtt==="number"?c.rtt:null,saveData:c.saveData===true}:null;}
function status(){var queued=q();return{version:VERSION,online:navigator.onLine,queuedProgressCount:Array.isArray(queued)?queued.length:0,queueStorageHealthy:Array.isArray(queued),serviceWorkerSupported:"serviceWorker"in navigator,serviceWorkerControlled:!!(navigator.serviceWorker&&navigator.serviceWorker.controller),connection:connection(),lowBandwidthFallback:true,queueContainsLessonMetadataOnly:true,clientCacheMustNotContainSecrets:true,productionApproved:false,realDeviceTestingRequired:true};}
function listenConnectivity(callback){if(typeof callback!=="function")return function(){};var handler=function(){callback(status());};window.addEventListener("online",handler);window.addEventListener("offline",handler);var c=navigator.connection||navigator.mozConnection||navigator.webkitConnection;if(c&&c.addEventListener)c.addEventListener("change",handler);return function(){window.removeEventListener("online",handler);window.removeEventListener("offline",handler);if(c&&c.removeEventListener)c.removeEventListener("change",handler);};}
window.PacificEducationOfflineRuntime=Object.freeze({name:"PacificEducationOfflineRuntime",version:VERSION,queueProgress:queueProgress,getQueue:getQueue,
 getQueueStatus:getQueueStatus,
 getQueueConflictCandidates:getQueueConflictCandidates,clearQueue:clearQueue,registerServiceWorker:registerServiceWorker,status:status,listenConnectivity:listenConnectivity});
})(window);
