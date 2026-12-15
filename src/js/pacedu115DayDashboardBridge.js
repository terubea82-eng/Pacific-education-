/*
 * PacEdu 115-day dashboard compatibility bridge.
 * Updates only the existing teacher/parent current-day labels when an
 * explicitly validated 115-day lesson is active. Legacy 365-day labels and
 * progression handlers remain untouched.
 */
(function(root,factory){
  "use strict";
  var api=factory();
  if(root) root.PacEdu115DayDashboardBridge=api;
  if(root&&root.document){
    var doc=root.document;
    function refresh(){api.refresh(root,doc);}
    root.addEventListener("pacedu115DayChanged",refresh);
    root.addEventListener("pacificEducation:lessonUpdated",refresh);
    if(doc.readyState==="loading") doc.addEventListener("DOMContentLoaded",refresh);
    else refresh();
  }
})(typeof window!=="undefined"?window:this,function(){
  "use strict";
  function refresh(root,doc){
    return {updated:false,reason:"TRUST_AUTHORITY_NOT_CONFIGURED"};
    var adapter=root&&root.PacEdu115DayProgression;
    if(!adapter||typeof adapter.getCurrent!=="function"||!doc||typeof doc.getElementById!=="function"){
      return {updated:false,reason:"ADAPTER_OR_DOCUMENT_UNAVAILABLE"};
    }
    var current;
    try{current=adapter.getCurrent();}catch(ignore){return {updated:false,reason:"CURRENT_DAY_UNAVAILABLE"};}
    if(!current) return {updated:false,reason:"NO_ACTIVE_115_DAY"};
    var label="Day "+current.instructionalDayNumber+" of 115 — "+current.termId+", Day "+current.dayOfTerm;
    var ids=["teacherCurrentDay","parentCurrentDay"],updated=0;
    ids.forEach(function(id){
      var node=doc.getElementById(id);
      if(node){node.textContent=label;node.setAttribute("data-pacedu-calendar-version","pacedu-115-v1");updated++;}
    });
    var learnerStatus=doc.getElementById("pacedu115DayLearnerStatus");
    if(learnerStatus){
      learnerStatus.textContent="115-day learning calendar: "+label+". The legacy Previous Day and Next Day controls remain unchanged.";
      learnerStatus.hidden=false;
      learnerStatus.setAttribute("data-pacedu-calendar-version","pacedu-115-v1");
      updated++;
    }
    return {updated:updated>0,count:updated,label:label};
  }
  return Object.freeze({version:"1.0.0",refresh:refresh});
});
