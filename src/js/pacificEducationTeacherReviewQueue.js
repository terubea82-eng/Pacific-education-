/* Pacific Education — Teacher Review Queue
 * Controlled pilot only. Teacher review is not production authorization.
 */
(function(window, document){
"use strict";
var KEY="pacificEducationActivityResponses", HOME="pacificEducationHomeSubmissions";
function read(k){
 var raw;
 try{raw=window.localStorage.getItem(k);}catch(e){return null;}
 if(raw==null||raw==="")return[];
 try{var v=JSON.parse(raw);return Array.isArray(v)?v:null;}catch(e){return null;}
}
function write(k,v){
 if(!Array.isArray(v)||!Array.isArray(read(k)))return false;
 try{window.localStorage.setItem(k,JSON.stringify(v));return true;}catch(e){return false;}
}
function safePhoto(v){return typeof v==="string"&&v.length<=900000&&/^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(v)?v:"";}
function node(tag,text){var n=document.createElement(tag);if(text!==undefined&&text!==null)n.textContent=String(text);return n;}
function appendText(parent,tag,label,value){var p=node(tag);p.appendChild(node("strong",label));p.appendChild(document.createTextNode(" "+String(value==null?"":value)));parent.appendChild(p);return p;}
function renderCanonicalInbox(root){
 if(!root||!window.PacificEducationTeacherCanonicalInboxModule||
    !window.PacificEducationEvidenceStore)return;
 var panel=node("section");
 panel.className="pacedu-canonical-teacher-inbox";
 panel.style.cssText="border:2px solid #4b83a8;padding:12px;margin:12px 0;border-radius:8px";
 panel.appendChild(node("h3","Canonical learner evidence — read-only"));
 panel.appendChild(node("p","This view reads the canonical evidence and append-only review records. It does not change learner work. Teacher decisions in the older queue below remain device-only until a separately tested review-action integration is completed."));
 panel.appendChild(node("p","Loading canonical evidence…"));
 root.appendChild(panel);
 var store=window.PacificEducationEvidenceStore.create();
 var inbox;
 try{inbox=window.PacificEducationTeacherCanonicalInboxModule.create({store:store,pageSize:100,maxRecords:500});}
 catch(error){store.close();panel.appendChild(node("p","Canonical inbox unavailable: "+String(error.message||error)));return;}
 inbox.load().then(function(result){
  panel.replaceChildren(node("h3","Canonical learner evidence — read-only"));
  panel.appendChild(node("p","Records are read from the canonical store. No learner evidence is changed by this view."));
  panel.appendChild(node("p","Canonical evidence items: "+result.items.length));
  if(!result.items.length)panel.appendChild(node("p","No canonical learner responses are available in this page of the evidence store."));
  result.items.forEach(function(item){
   var article=node("article");
   article.style.cssText="border-top:1px solid #ccc;padding:10px 0";
   var identity=String(item.studentName||"Name not recorded");
   if(item.studentReference)identity+=" · Reference: "+item.studentReference;
   else if(item.studentId)identity+=" · Student ID: "+item.studentId;
   appendText(article,"p","Learner:",identity);
   appendText(article,"p","Class / subject / term:",[item.classLevel,item.subject,item.term].filter(Boolean).join(" / "));
   appendText(article,"p","Day / activity:","Day "+(item.day||"—")+" / "+item.activityType);
   if(item.questionText)appendText(article,"p","Question:",item.questionText);
   if(item.response)appendText(article,"p","Answer:",item.response);
   if(item.hasAudio)appendText(article,"p","Audio evidence:","Attached or deferred media is recorded; playback is not provided in this read-only view.");
   appendText(article,"p","Identity status:",item.identityVerification||"not verified");
   appendText(article,"p","Review status:",item.reviewStatus);
   if(item.latestReviewEvent){
    appendText(article,"p","Latest teacher event:",item.latestReviewEvent.action+" — "+(item.latestReviewEvent.createdAt||"time unavailable"));
    if(item.latestReviewEvent.comment)appendText(article,"p","Teacher comment:",item.latestReviewEvent.comment);
    if(item.latestReviewEvent.score!==null&&item.latestReviewEvent.score!==undefined)appendText(article,"p","Teacher mark:",item.latestReviewEvent.score);
   }
   panel.appendChild(article);
  });
  if(result.evidenceTruncated||result.reviewsTruncated)panel.appendChild(node("p","This view is limited to the first 500 canonical evidence records and/or review events. Older records may require additional pages."));
 }).catch(function(error){
  panel.appendChild(node("p","Canonical inbox could not be loaded. Existing evidence has not been changed. "+String(error.code||error.message||"READ_FAILED")));
 }).finally(function(){store.close();});
}
function render(){
 var root=document.getElementById("pacificEducationTeacherSubmissionQueue"); if(!root)return;
 var storedActivities=read(KEY);
 var activities=(Array.isArray(storedActivities)?storedActivities:[]).map(function(x,i){return Object.assign({},x,{__index:i});});
 var pending=activities.filter(function(x){return x.reviewStatus==="pending-teacher-review"||!x.reviewStatus;});
 var storedAudio=read(HOME);
 var audio=(Array.isArray(storedAudio)?storedAudio:[]).filter(function(x){return x.type==="daily-activity-audio"||x.status==="pending-special-education-review";});
 var wrap=node("div");wrap.className="activity";
 wrap.appendChild(node("h3","Teacher Review Queue"));
 var count=node("p");count.appendChild(node("strong","Pending learner responses: "+pending.length));wrap.appendChild(count);
 if(!pending.length)wrap.appendChild(node("p","No pending text responses."));
 pending.slice(-25).reverse().forEach(function(x){
  var index=x.__index, article=node("article");
  article.setAttribute("data-pe-review-index",String(index));
  article.style.cssText="border:1px solid #ccc;padding:12px;margin:8px 0";
  /* Show identity on every learner response so the teacher can match work to the correct roster entry. */
  var learnerLabel=String(x.studentName||x.displayName||x.learnerNameOrReference||"").trim();
  var learnerRef=String(x.studentReference||x.learnerReference||"").trim();
  var learnerId=String(x.studentId||"").trim();
  var learnerLine=node("p");learnerLine.className="pe-review-learner-identity";
  learnerLine.appendChild(node("strong","Learner:"));
  learnerLine.appendChild(document.createTextNode(" "+(learnerLabel||"Name not recorded")));
  if(learnerRef) learnerLine.appendChild(document.createTextNode(" · Learner reference: "+learnerRef));
  else if(learnerId) learnerLine.appendChild(document.createTextNode(" · Student ID: "+learnerId));
  article.appendChild(learnerLine);
  var day=node("p");day.appendChild(node("strong","Day "+(Number(x.day)||0)+" — "+String(x.type||"activity")));article.appendChild(day);
  appendText(article,"p","Question:",x.questionText||"");
  appendText(article,"p","Answer:",x.response||"");
  var photo=safePhoto(x.photoDataUrl);
  if(photo){
   var photoTitle=node("p");photoTitle.appendChild(node("strong","Student work photo — teacher review required"));article.appendChild(photoTitle);
   var img=node("img");img.alt="Student work submitted for teacher review";img.setAttribute("src",photo);img.style.cssText="display:block;max-width:100%;max-height:320px;object-fit:contain;border:1px solid #ccc;margin:8px 0";article.appendChild(img);
   article.appendChild(node("p","Photo evidence is not automatically marked. Check readability and the answer against the activity criteria."));
  }
  appendText(article,"p","Context:",(x.classLevel||"")+" / "+(x.subject||"")+" / "+(x.term||""));
  if(x.assignmentId)appendText(article,"p","Assignment reference:",x.assignmentId);
  if(x.preparedDate||x.savedAt)appendText(article,"p","Prepared / submitted:",(x.preparedDate||"date unavailable")+" / "+(x.savedAt||"submission time unavailable"));
  if(x.learnerIdentityStatus)appendText(article,"p","Learner ID verification:",x.learnerIdentityStatus+(x.learnerIdentityPending?" — pending; do not treat as verified":""));
  if(x.teacherEnteredAnswer)appendText(article,"p","Assignment:",x.assignmentStatus==="verified-roster-match"?"Roster verified":"UNVERIFIED — check learner and class reference");
  var label=node("label","Teacher guidance ");
  var textarea=node("textarea");textarea.id="trq-"+index;textarea.rows=2;textarea.style.width="100%";label.appendChild(textarea);article.appendChild(label);
  article.appendChild(node("br"));
  var canonicalLinked=typeof x.recordId==="string"&&!!x.recordId.trim();
  var approve=node("button",canonicalLinked?"Approve — save to canonical record":"Approve — device-only prototype");approve.type="button";
  var needs=node("button",canonicalLinked?"Needs more practice — save to canonical record":"Needs more practice — device-only prototype");needs.type="button";
  var actionStatus=node("p");actionStatus.setAttribute("role","status");actionStatus.className="pe-review-action-status";
  if(!canonicalLinked)actionStatus.textContent="This older response has no exact canonical record link. Any review here remains on this device only and is not an append-only teacher audit event.";
  approve.addEventListener("click",function(){review(index,"approved",actionStatus);});
  needs.addEventListener("click",function(){review(index,"needs-practice",actionStatus);});
  article.appendChild(approve);article.appendChild(document.createTextNode(" "));article.appendChild(needs);article.appendChild(actionStatus);
  wrap.appendChild(article);
 });
 var audioLine=node("p");audioLine.appendChild(node("strong","Audio/special-education submissions: "+audio.length));wrap.appendChild(audioLine);
 root.replaceChildren(wrap);
 renderCanonicalInbox(root);
}
function applyAdaptiveReview(item,status){
 /* A single reviewed activity is evidence, not a complete ability classification.
    Keep the result on the learner's response record. PacEdu's evidence engine
    waits for sufficient marked daily work plus a marked term examination. */
 if(item&&item.teacherEnteredAnswer){
  document.dispatchEvent(new CustomEvent("pacificEducationTeacherManualAnswerReviewed",{detail:{status:status,responseId:item.responseId||null,learnerNameOrReference:item.learnerNameOrReference||"",classId:item.classId||null,subject:item.subject||"",term:item.term||"",day:Number(item.day)||0,prototype:true}}));
  return;
 }
 document.dispatchEvent(new CustomEvent("pacificEducationEvidenceBasedAbilityUpdated",{detail:{
  status:status,responseId:item&&item.responseId||null,studentId:item&&item.studentId||null,
  classId:item&&item.classId||null,subject:item&&item.subject||"",term:item&&item.term||"",
  day:Number(item&&item.day)||0,teacherReviewed:true,provisionalOnly:true,prototype:true
 }}));
}
function review(index,status,statusNode){
 if(status!=="approved"&&status!=="needs-practice")return Promise.resolve(false);
 var a=read(KEY);if(!Array.isArray(a)||!a[index])return Promise.resolve(false);
 var item=a[index];
 if(typeof item.recordId==="string"&&item.recordId.trim()){
  return reviewCanonical(item,status,statusNode,index).then(function(result){
   if(!result)return false;
   var current=read(KEY);
   var mirrorUpdated=false;
   if(Array.isArray(current)){
    var match=current.find(function(row){return row&&row.recordId===item.recordId;});
    if(match){
     match.reviewStatus=status==="approved"?"teacher-approved":"teacher-needs-practice";
     match.teacherGuidance=result.comment;
     match.teacherReviewedAt=result.createdAt;
     match.teacherReviewEventId=result.reviewEventId;
     mirrorUpdated=write(KEY,current);
    }
   }
   if(mirrorUpdated){try{window.sessionStorage.removeItem(result.pendingKey);}catch(e){}}
   applyAdaptiveReview(item,status);
   if(window.PacificEducationDailyProgressRecorder&&status==="approved"&&!item.teacherEnteredAnswer){
    try{window.PacificEducationDailyProgressRecorder.recordPractised({activityId:"reviewed-"+String(item.type||"activity")+"-day-"+String(item.day||0),dayNumber:Number(item.day)||1,notes:"Teacher-approved learner response: "+String(item.questionText||"")+" Guidance: "+String(result.comment||"")});}catch(e){}
   }
   document.dispatchEvent(new CustomEvent("pacificEducationTeacherReviewCompleted",{detail:{status:status,index:index,responseId:item.responseId||null,recordId:item.recordId,reviewEventId:result.reviewEventId,canonicalCommitted:true,mirrorUpdated:mirrorUpdated,teacherEnteredAnswer:!!item.teacherEnteredAnswer,learnerNameOrReference:item.learnerNameOrReference||"",classId:item.classId||null,subject:item.subject||"",term:item.term||"",day:Number(item.day)||0}}));
   if(statusNode)statusNode.textContent=mirrorUpdated?"Teacher review saved to the canonical record.":"Teacher review saved canonically; the older device copy could not be refreshed.";
   render();
   return true;
  }).catch(function(error){
   if(statusNode)statusNode.textContent="Review NOT saved. "+String(error&&error.message||"Canonical acknowledgement unavailable.")+" Your learner record was not changed.";
   return false;
  });
 }
 /* Unlinked legacy/manual responses remain explicitly device-only; never invent a canonical evidence ID. */
 var note=document.getElementById("trq-"+index);
 item.reviewStatus=status==="approved"?"teacher-approved":"teacher-needs-practice";
 item.teacherGuidance=note?note.value:"";item.teacherReviewedAt=new Date().toISOString();
 if(!write(KEY,a))return Promise.resolve(false);
 applyAdaptiveReview(item,status);
 if(window.PacificEducationDailyProgressRecorder&&status==="approved"&&!item.teacherEnteredAnswer){
  try{window.PacificEducationDailyProgressRecorder.recordPractised({activityId:"reviewed-"+String(item.type||"activity")+"-day-"+String(item.day||0),dayNumber:Number(item.day)||1,notes:"Teacher-approved learner response: "+String(item.questionText||"")+" Guidance: "+String(item.teacherGuidance||"")});}catch(e){}
 }
 document.dispatchEvent(new CustomEvent("pacificEducationTeacherReviewCompleted",{detail:{status:status,index:index,responseId:item.responseId||null,teacherEnteredAnswer:!!item.teacherEnteredAnswer,learnerNameOrReference:item.learnerNameOrReference||"",classId:item.classId||null,subject:item.subject||"",term:item.term||"",day:Number(item.day)||0,deviceOnly:true}}));
 if(statusNode)statusNode.textContent="Device-only prototype review saved on this device; no canonical audit event was created.";
 render();
 return Promise.resolve(true);
}
function reviewCanonical(item,status,statusNode,index){
 var roster=window.PacificEducationTeacherClassRosterContext;
 if(!roster||typeof roster.getClass!=="function")return Promise.reject(new Error("Teacher class context is unavailable."));
 if(!item.classId)return Promise.reject(new Error("A class reference is required; no review event was written."));
 var assigned=roster.getClass(item.classId);
 var reviewerId=assigned&&String(assigned.teacherRef||"").trim();
 if(!reviewerId)return Promise.reject(new Error("The selected class has no teacher reference. Add a teacher reference before reviewing."));
 var submission=window.PacificEducationTeacherReviewSubmission;
 var storeApi=window.PacificEducationEvidenceStore;
 if(!submission||typeof submission.create!=="function"||!storeApi||typeof storeApi.create!=="function")return Promise.reject(new Error("Canonical teacher review modules are unavailable."));
 var commentNode=document.getElementById("trq-"+index);
 var comment=commentNode?String(commentNode.value||""):"";
 var action=status==="approved"?"approved":"returned";
 var fingerprint=JSON.stringify({recordId:item.recordId,action:action,reviewerId:reviewerId,classId:String(item.classId),comment:comment});
 var pendingKey="paceduTeacherReviewPendingV1:"+encodeURIComponent(item.recordId);
 var pending=null;
 try{pending=JSON.parse(window.sessionStorage.getItem(pendingKey)||"null");}catch(e){return Promise.reject(new Error("Pending review retry data is unreadable; no review was written."));}
 if(pending&&pending.fingerprint!==fingerprint)return Promise.reject(new Error("An earlier review is awaiting confirmation. Retry it with the original teacher guidance before starting a different review."));
 if(!pending){
  if(!window.crypto||typeof window.crypto.randomUUID!=="function")return Promise.reject(new Error("Secure review event IDs are unavailable; no review was written."));
  var token=window.crypto.randomUUID();
  pending={fingerprint:fingerprint,reviewEventId:"teacher-review-"+token,eventId:"teacher-review-event-"+token,createdAt:new Date().toISOString()};
  try{window.sessionStorage.setItem(pendingKey,JSON.stringify(pending));}catch(e){return Promise.reject(new Error("Review retry identity could not be saved; no review was written."));}
 }
 var store=storeApi.create();
 return store.getEvidence(item.recordId).then(function(evidence){
  if(!evidence)throw new Error("The exact canonical evidence record was not found.");
  if(String(evidence.classId||"")!==String(item.classId))throw new Error("The canonical evidence class does not match this queue item.");
  if(!Number.isInteger(evidence.revision)||evidence.revision<1)throw new Error("Canonical evidence revision is invalid.");
  if(!pending.expectedEvidenceRevision){
   pending.expectedEvidenceRevision=evidence.revision;
   window.sessionStorage.setItem(pendingKey,JSON.stringify(pending));
  }
  var service=submission.create({store:store});
  return service.submitReview({reviewEventId:pending.reviewEventId,eventId:pending.eventId,evidenceRecordId:item.recordId,expectedEvidenceRevision:pending.expectedEvidenceRevision,action:action,reviewerId:reviewerId,reviewerRole:"teacher",classId:String(item.classId),comment:comment,createdAt:pending.createdAt}).then(function(result){
   return {reviewEventId:result.reviewEventId,createdAt:pending.createdAt,comment:comment,pendingKey:pendingKey};
  }).catch(function(error){
   if(error&&error.code==="REVIEW_REVISION_CONFLICT"){try{window.sessionStorage.removeItem(pendingKey);}catch(e){}}
   throw error;
  });
 }).finally(function(){if(store&&typeof store.close==="function")store.close();});
}
window.PacificEducationTeacherReview={version:"1.0.1",render:render,review:review};
document.addEventListener("DOMContentLoaded",render);
document.addEventListener("pacificEducationDailyProgressRecorded",render);
})(window,document);
