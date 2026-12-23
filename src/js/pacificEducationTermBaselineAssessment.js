/* Pacific Education — Term Baseline Diagnostic */
(function(window,document){
  "use strict";
  var VERSION="1.0.0", KEY="pacificEducationTermBaselineAssessments";
  function core(){return window.PacificEducationCore||null;}
  function studentId(){var c=core(),s=c&&typeof c.getState==="function"?c.getState().student:null;return s&&(s.studentId||s.id)||"pilot-student-demo";}
  function context(){return {studentId:studentId(),level:localStorage.getItem("pacificEducationLevel")||"Class 1",subjectId:localStorage.getItem("pacificEducationSubject")||"English",term:localStorage.getItem("pacificEducationTerm")||"Term 1"};}
  function records(){
    var raw;
    try { raw = localStorage.getItem(KEY); } catch (e) { return null; }
    if (raw == null || raw === "") return [];
    try { var value = JSON.parse(raw); return Array.isArray(value) ? value : null; }
    catch (e) { return null; }
  }
  async function save(x){
    var existing=records();
    if(!Array.isArray(existing))return false;
    if(existing.some(function(r){return r&&r.id===x.id;}))return true;
    if(existing.length>=500)return false;
    var runtime=window.PacificEducationEvidenceRuntime;
    var storeApi=window.PacificEducationEvidenceStore;
    var adapterApi=window.PacificEducationEvidenceAdapter;
    if(!runtime||typeof runtime.start!=="function"||!storeApi||typeof storeApi.create!=="function"||
       !adapterApi||typeof adapterApi.create!=="function")return false;
    var readiness=await runtime.start();
    if(!readiness||readiness.ready!==true)return false;
    if(!window.crypto||!window.crypto.subtle||typeof window.crypto.randomUUID!=="function")return false;
    var fingerprintInput=JSON.stringify({id:x.id,studentId:x.studentId,level:x.level,subjectId:x.subjectId,term:x.term,answers:x.answers});
    var digest=await window.crypto.subtle.digest("SHA-256",new TextEncoder().encode(fingerprintInput));
    var fingerprint=Array.prototype.map.call(new Uint8Array(digest),function(b){return b.toString(16).padStart(2,"0");}).join("");
    var pendingKey="paceduTermBaselinePendingV1";
    var pending;
    try{pending=JSON.parse(window.sessionStorage.getItem(pendingKey)||"null");}
    catch(e){return false;}
    if(pending&&pending.fingerprint!==fingerprint)return false;
    if(!pending){
      pending={fingerprint:fingerprint,items:x.answers.map(function(){return {recordId:"baseline-answer-"+window.crypto.randomUUID(),eventId:"baseline-event-"+window.crypto.randomUUID(),mediaId:"baseline-media-"+window.crypto.randomUUID()};})};
      try{window.sessionStorage.setItem(pendingKey,JSON.stringify(pending));}catch(e){return false;}
    }
    if(!Array.isArray(pending.items)||pending.items.length!==x.answers.length)return false;
    var store=storeApi.create();
    try{
      var adapter=adapterApi.create({store:store,crypto:window.crypto,Blob:window.Blob,atob:window.atob});
      for(var i=0;i<x.answers.length;i++){
        var answer=x.answers[i]||{},ids=pending.items[i];
        var response=String(answer.answer||"").trim()||"No response supplied.";
        await adapter.submitActivity({
          recordId:ids.recordId,eventId:ids.eventId,mediaId:answer.audioDataUrl?ids.mediaId:null,
          activityId:x.id+"-answer-"+(i+1),recordType:"term-baseline-answer",
          response:response,audioDataUrl:answer.audioDataUrl||"",
          questionText:String(answer.question||answer.skill||"Term baseline question"),
          createdAt:x.completedAt,studentId:x.studentId,
          identityStatus:"pilot-identity-not-server-verified",classId:null,
          classLevel:x.level,subject:x.subjectId,term:x.term,day:1,type:"term-baseline",
          activityTitle:"Term baseline — "+String(answer.skill||"Learner response"),
          curriculumContext:{baselineAttemptId:x.id,answerIndex:i+1,skill:answer.skill||"",percentage:x.percentage,
            scorePercentage:x.scorePercentage,schoolId:x.schoolId||"",teacherReviewRequired:true,prototype:true},
          reviewStatus:"pending-teacher-review",score:null,assessed:false,passingScore:null,
          assessmentId:x.id
        });
      }
      var latest=records();
      if(!Array.isArray(latest))return false;
      if(!latest.some(function(r){return r&&r.id===x.id;})){
        if(latest.length>=500)return false;
        latest.push(x);
        var serialized=JSON.stringify(latest);
        localStorage.setItem(KEY,serialized);
        if(localStorage.getItem(KEY)!==serialized)return false;
      }
      try{window.sessionStorage.removeItem(pendingKey);}catch(e){}
      return true;
    }finally{if(store&&typeof store.close==="function")store.close();}
  }
  function current(){var c=context(),all=records();if(!Array.isArray(all))return null;return all.filter(function(r){return r&&r.studentId===c.studentId&&r.level===c.level&&r.term===c.term;}).sort(function(a,b){return String(b.completedAt||"").localeCompare(String(a.completedAt||""));})[0]||null;}
  function questions(){return [
    {skill:"Reading / language",q:"Read or listen to this instruction and explain what you understand.",mode:"open"},
    {skill:"Communication",q:"Tell us one thing you can explain clearly about something you learned.",mode:"open"},
    {skill:"Numeracy",q:"Solve a simple number problem suitable for your selected class and explain how you solved it.",mode:"open"},
    {skill:"Problem solving",q:"Describe or say how you would solve a new problem when you are not sure of the answer.",mode:"open"},
    {skill:"Learning independence",q:"Show or explain how you normally complete a learning activity.",mode:"open"}
  ];}
  function speak(text){if(typeof window.speakText==="function")window.speakText(text);else if(window.speechSynthesis){window.speechSynthesis.cancel();window.speechSynthesis.speak(new SpeechSynthesisUtterance(text));}}
  function start(){var c=context(), qs=questions(), answers=[],i=0,completedRecord=null; var target=document.getElementById("pacificEducationTermBaseline");if(!target)return false;
    function render(){
      var q=qs[i];
      /* Build UI with DOM APIs and textContent. Learner/term/question text is
         data, never HTML, so text containing markup characters stays inert. */
      while(target.firstChild) target.removeChild(target.firstChild);
      function add(tag, textValue, parent){
        var node=document.createElement(tag);
        if(textValue!==undefined && textValue!==null) node.textContent=String(textValue);
        (parent||target).appendChild(node);
        return node;
      }
      add("h3","Mandatory Term Baseline Assessment");
      add("p","Term: "+c.term+" • "+c.level);
      add("p","Question "+(i+1)+" of "+qs.length+" — "+q.skill);
      add("p",q.q);
      var listen=add("button","🔊 Listen");
      listen.type="button";
      listen.id="peBaselineListen";
      listen.onclick=function(){speak(q.q);};
      var audioLabel=add("label"," Answer by voice ");
      var audio=document.createElement("input");
      audio.type="file";
      audio.accept="audio/*";
      audio.setAttribute("capture","");
      audio.id="peBaselineAudio";
      audioLabel.appendChild(audio);
      add("br");
      var answer=document.createElement("textarea");
      answer.id="peBaselineAnswer";
      answer.rows=4;
      answer.style.width="100%";
      answer.placeholder="Written answer (optional when using audio)";
      target.appendChild(answer);
      add("br");
      var next=add("button","Save and continue");
      next.type="button";
      next.id="peBaselineNext";
      var status=add("div","");
      status.id="peBaselineStatus";
      status.setAttribute("aria-live","polite");
      next.onclick=function(){
        var a=answer.value.trim(),f=audio.files&&audio.files[0],reader;
        function done(audioData){answers.push({skill:q.skill,question:q.q,answer:a,audioDataUrl:audioData||""});i++;if(i<qs.length)render();else finish();}
        if(f){
          reader=new FileReader();
          reader.onload=function(){done(String(reader.result||""));};
          reader.onerror=function(){status.textContent="Audio could not be read. Please try again or provide a written answer.";};
          reader.readAsDataURL(f);
        }else done("");
      };
    }
    async function finish(){if(!completedRecord){var answered=answers.filter(function(a){return !!(String(a.answer||"").trim()||String(a.audioDataUrl||""));}).length;var percentage=Math.round((answered/qs.length)*100);completedRecord={id:"baseline-"+c.studentId+"-"+c.term+"-"+Date.now(),studentId:c.studentId,level:c.level,subjectId:c.subjectId,term:c.term,schoolId:localStorage.getItem("pacificEducationSchoolId")||"",answers:answers,percentage:percentage,scorePercentage:percentage,assessmentType:"term-baseline",completedAt:new Date().toISOString(),status:"completed",teacherReviewRequired:true,prototype:true};}var r=completedRecord;target.textContent="Saving baseline evidence safely…";try{if(!await save(r)){target.textContent="Your baseline evidence could not be confirmed. Existing attempts were preserved; use Retry save before starting another attempt.";var retry=document.createElement("button");retry.type="button";retry.textContent="Retry save";retry.onclick=finish;target.appendChild(retry);return;}completedRecord=null;target.textContent="Baseline assessment completed. Your starting skills evidence is recorded for teacher review.";document.dispatchEvent(new CustomEvent("pacificEducationBaselineCompleted",{detail:r}));}catch(error){target.textContent="Baseline evidence could not be confirmed. Please retry; do not submit a different attempt yet.";var retryButton=document.createElement("button");retryButton.type="button";retryButton.textContent="Retry save";retryButton.onclick=finish;target.appendChild(retryButton);}}
    render();return true;
  }
  function isComplete(){return !!current();}
  function gate(day){if(day<1||day>5)return false;return !isComplete();}
  window.PacificEducationTermBaselineAssessment=Object.freeze({version:"1.1.0",start:start,isComplete:isComplete,gate:gate,current:current,save:save});
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",function(){var t=document.getElementById("pacificEducationTermBaseline");if(t)t.innerHTML='<p>Every learner must complete a baseline skills assessment during Week 1 of every term.</p><button type="button" id="peStartBaseline">Start mandatory baseline assessment</button>';var b=document.getElementById("peStartBaseline");if(b)b.onclick=start;});
})(window,document);