/* Pacific Education — Term Baseline Diagnostic */
(function(window,document){
  "use strict";
  var VERSION="1.0.0", KEY="pacificEducationTermBaselineAssessments";
  function core(){return window.PacificEducationCore||null;}
  function context(){var c=core(),state=c&&typeof c.getState==="function"?c.getState():null,s=state&&state.student;return {studentId:s&&(s.studentId||s.id)||"",level:localStorage.getItem("pacificEducationLevel")||"",subjectId:localStorage.getItem("pacificEducationSubject")||"",term:localStorage.getItem("pacificEducationTerm")||""};}
  function contextReady(c){return !!(c&&c.studentId&&c.level&&c.subjectId&&c.term);}
  function records(){try{return JSON.parse(localStorage.getItem(KEY)||"[]");}catch(e){return [];}}
  function save(x){var a=records();a.push(x);localStorage.setItem(KEY,JSON.stringify(a.slice(-500)));}
  function current(){var c=context();return records().find(function(r){return r.studentId===c.studentId&&r.level===c.level&&r.subjectId===c.subjectId&&r.term===c.term;})||null;}
  function subjectAssessment(c){if(!contextReady(c))return null;var provider=window.PacificEducationSubjectBaselineBank;if(!provider||typeof provider.getAssessment!=="function")return null;var a=provider.getAssessment(c.level,c.subjectId,c.term);if(!a||a.level!==c.level||a.subjectId!==c.subjectId||a.productionEligible!==true||!a.markingGuide||!Array.isArray(a.questions)||!a.questions.length)return null;return a;}
  function speak(text){if(typeof window.speakText==="function")window.speakText(text);else if(window.speechSynthesis){window.speechSynthesis.cancel();window.speechSynthesis.speak(new SpeechSynthesisUtterance(text));}}
  function start(){var c=context(), assessment=subjectAssessment(c), qs=assessment&&assessment.questions||[], answers=[],i=0; var target=document.getElementById("pacificEducationTermBaseline");if(!target)return false;if(!contextReady(c)){target.textContent="Baseline cannot start: sign in with a valid learner session and select the learner level, subject and term. No demo learner or default subject will be used.";return false;}if(!assessment){target.textContent="This subject and class do not yet have a source-mapped, quality-checked subject-specific Day 1 assessment with a marking guide. No generic substitute will be used. The worksheet remains unavailable until its own assessment and marking guide are completed and reviewed.";return false;}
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
      var modeLabel=add("label"," Response method ");
      var mode=document.createElement("select");
      mode.id="peBaselineResponseMode";
      [["written","Written response"],["oral-scribed","Oral response (teacher/approved adult scribes)"],["practical-observation","Practical response (teacher records observation)"],["picture-object","Picture or object response (teacher records evidence)"],["aac","AAC or communication support (teacher records response)"]].forEach(function(option){var item=document.createElement("option");item.value=option[0];item.textContent=option[1];mode.appendChild(item);});
      modeLabel.appendChild(mode);
      add("br");
      var answer=document.createElement("textarea");
      answer.id="peBaselineAnswer";
      answer.rows=4;
      answer.style.width="100%";
      answer.placeholder="Learner response or teacher-scribed/observed evidence. Record the response without uploading a voice recording.";
      target.appendChild(answer);
      add("br");
      var next=add("button","Save and continue");
      next.type="button";
      next.id="peBaselineNext";
      var status=add("div","");
      status.id="peBaselineStatus";
      status.setAttribute("aria-live","polite");
      next.onclick=function(){
        var a=answer.value.trim();
        if(!a){status.textContent="Please record the learner response or brief teacher observation before continuing. Choose the response method used.";return;}
        answers.push({skill:q.skill,question:q.q,responseMode:mode.value,answer:a});
        i++;if(i<qs.length)render();else finish();
      };
    }
    function finish(){var answered=answers.filter(function(a){return !!String(a.answer||"").trim();}).length;var completionPercentage=Math.round((answered/qs.length)*100);var r={id:"baseline-"+c.studentId+"-"+c.subjectId+"-"+c.term+"-"+Date.now(),studentId:c.studentId,level:c.level,subjectId:c.subjectId,term:c.term,schoolId:localStorage.getItem("pacificEducationSchoolId")||"",assessmentVersion:assessment.version||"subject-bank-version-pending",answers:answers,completionPercentage:completionPercentage,scorePercentage:null,assessmentType:"subject-day-one-baseline",completedAt:new Date().toISOString(),status:"pending-teacher-review",teacherReviewRequired:true,prototype:true};save(r);target.innerHTML='<h3>Baseline assessment completed</h3><p>Your starting skills evidence has been recorded for the selected term. Teacher review is required.</p>';document.dispatchEvent(new CustomEvent("pacificEducationBaselineCompleted",{detail:r}));}
    render();return true;
  }
  function isComplete(){return !!current();}
  function gate(day){if(day<1||day>5)return false;return !isComplete();}
  window.PacificEducationTermBaselineAssessment=Object.freeze({version:VERSION,start:start,isComplete:isComplete,gate:gate,current:current,hasSubjectSpecificAssessment:function(){return !!subjectAssessment(context());}});
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",function(){var t=document.getElementById("pacificEducationTermBaseline");if(t)t.innerHTML='<p>Every learner must complete a baseline skills assessment during Week 1 of every term.</p><button type="button" id="peStartBaseline">Start mandatory baseline assessment</button>';var b=document.getElementById("peStartBaseline");if(b)b.onclick=start;});
})(window,document);