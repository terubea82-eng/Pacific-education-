/* PacEdu instructional calendar contract: 45 + 45 + 25 = 115. */
(function(root,factory){
  "use strict";
  var api=factory();
  if(typeof module==="object"&&module.exports) module.exports=api;
  if(root) root.PacEduInstructionalCalendar=api;
})(typeof window!=="undefined"?window:this,function(){
  "use strict";
  var TERMS=Object.freeze([
    Object.freeze({id:"Term 1",startDay:1,days:45}),
    Object.freeze({id:"Term 2",startDay:46,days:45}),
    Object.freeze({id:"Term 3",startDay:91,days:25})
  ]);
  var TOTAL=115;
  function validInt(value,min,max){return Number.isInteger(value)&&value>=min&&value<=max;}
  function getPosition(day){
    if(!validInt(day,1,TOTAL)) return null;
    for(var i=0;i<TERMS.length;i++){
      var t=TERMS[i],end=t.startDay+t.days-1;
      if(day>=t.startDay&&day<=end) return Object.freeze({dayNumber:day,term:t.id,dayOfTerm:day-t.startDay+1,termStartDay:t.startDay,termDayCount:t.days});
    }
    return null;
  }
  function getDayNumber(termId,dayOfTerm){
    for(var i=0;i<TERMS.length;i++){
      var t=TERMS[i];
      if(t.id===termId) return validInt(dayOfTerm,1,t.days)?t.startDay+dayOfTerm-1:null;
    }
    return null;
  }
  return Object.freeze({version:"1.0.0",totalInstructionalDays:TOTAL,terms:TERMS,isValidDay:function(day){return validInt(day,1,TOTAL);},getPosition:getPosition,getDayNumber:getDayNumber});
});