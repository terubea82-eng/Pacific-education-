/*
 * PacEdu 115-day progression adapter.
 * Opt-in only: validates explicit calendar identity, then delegates the lesson
 * update to the existing protected PacificEducationCore authority.
 * It never edits learningHistory or rewrites legacy day aliases.
 */
(function(root,factory){
  "use strict";
  var api=factory(root.PacEduInstructionalCalendar,root.PacEdu115DayCompatibility,root.PacEdu115DayEventSourceContract);
  if(root) root.PacEdu115DayProgression=api;
})(typeof window!=="undefined"?window:this,function(calendar,compatibility,eventSourceContract){
  "use strict";
  function getCore(){return typeof window!=="undefined"?window.PacificEducationCore:null;}
  function setInstructionalDay(event){
    return {success:false,reason:"TRUST_AUTHORITY_NOT_CONFIGURED"};
    if(!calendar||!compatibility||!eventSourceContract) return {success:false,reason:"CALENDAR_DEPENDENCIES_UNAVAILABLE"};
    var validation=compatibility.validateNewEvent(event);
    if(!validation.valid) return {success:false,reason:validation.reason};
    var core=getCore();
    if(!core||typeof core.setLesson!=="function"||typeof core.getState!=="function") return {success:false,reason:"PROTECTED_CORE_UNAVAILABLE"};
    var coreState;
    try{coreState=core.getState()||{};}catch(ignore){return {success:false,reason:"PROTECTED_CORE_UNAVAILABLE"};}
    var identity=coreState.identity||{},student=coreState.student||{};
    var activeClass=student.classId||identity.classId||"";
    if(!activeClass&&typeof window!=="undefined"){
      var roster=window.PacificEducationTeacherClassRosterContext;
      if(roster&&typeof roster.getClassId==="function"){
        try{activeClass=roster.getClassId()||"";}catch(ignore){}
      }
    }
    if(identity.authorized!==true) return {success:false,reason:"PROTECTED_CORE_REJECTED"};
    if(!student.studentId||String(student.studentId)!==String(event.studentId)||!activeClass||String(activeClass)!==String(event.classId)){
      return {success:false,reason:"LEARNER_CONTEXT_MISMATCH"};
    }
    var sourceValidation=eventSourceContract.validateSourceRecord(event);
    if(!sourceValidation.valid) return {success:false,reason:sourceValidation.reason};
    var lesson={
      lessonId:"pacedu-115-"+event.academicYearId+"-"+event.eventId,
      day:event.instructionalDayNumber,
      subject:event.subjectId,
      title:"PacEdu "+event.termId+" — Day "+event.instructionalDayNumber+" of 115",
      concept:"Curriculum activity "+event.activityId,
      status:"not_started",
      schemaVersion:event.schemaVersion,
      calendarVersion:event.calendarVersion,
      eventId:event.eventId,
      academicYearId:event.academicYearId,
      termId:event.termId,
      dayOfTerm:event.dayOfTerm,
      instructionalDayNumber:event.instructionalDayNumber,
      classId:event.classId,
      studentId:event.studentId,
      subjectId:event.subjectId,
      activityId:event.activityId,
      occurredAt:event.occurredAt,
      provenance:event.provenance,
      curriculumEvidence:JSON.parse(JSON.stringify(event.curriculumEvidence)),
      teacherApproval:JSON.parse(JSON.stringify(event.teacherApproval))
    };
    var result;
    try{result=core.setLesson(lesson);}catch(error){return {success:false,reason:"PROTECTED_CORE_REJECTED",error:String(error&&error.message||error)};}
    if(result===false||result==null) return {success:false,reason:"PROTECTED_CORE_REJECTED"};
    if(typeof window!=="undefined"&&typeof window.dispatchEvent==="function"&&typeof window.CustomEvent==="function"){
      window.dispatchEvent(new window.CustomEvent("pacedu115DayChanged",{detail:{calendarVersion:event.calendarVersion,eventId:event.eventId,academicYearId:event.academicYearId,termId:event.termId,dayOfTerm:event.dayOfTerm,instructionalDayNumber:event.instructionalDayNumber}}));
    }
    return {success:true,lesson:result,calendarVersion:event.calendarVersion,instructionalDayNumber:event.instructionalDayNumber};
  }
  function getCurrent(){
    return null;
    var core=getCore();
    if(!core||typeof core.getState!=="function") return null;
    try{
      var state=core.getState(),lesson=state&&state.lesson,identity=state&&state.identity||{},student=state&&state.student||{};
      if(identity.authorized!==true||!student.studentId||!lesson||lesson.calendarVersion!=="pacedu-115-v1"||!calendar.isValidDay(lesson.instructionalDayNumber)||!eventSourceContract||!eventSourceContract.validateSourceRecord(lesson).valid) return null;
      var activeClass=student.classId||identity.classId||"";
      if(!activeClass&&typeof window!=="undefined"){
        var roster=window.PacificEducationTeacherClassRosterContext;
        if(roster&&typeof roster.getClassId==="function"){
          try{activeClass=roster.getClassId()||"";}catch(ignore){}
        }
      }
      if(String(student.studentId)!==String(lesson.studentId)||!activeClass||String(activeClass)!==String(lesson.classId)) return null;
      return {calendarVersion:lesson.calendarVersion,eventId:lesson.eventId,academicYearId:lesson.academicYearId,termId:lesson.termId,dayOfTerm:lesson.dayOfTerm,instructionalDayNumber:lesson.instructionalDayNumber,studentId:lesson.studentId,classId:lesson.classId,subjectId:lesson.subjectId||lesson.subject||""};
    }catch(ignore){return null;}
  }
  function canMoveAdjacent(direction,eventFactory){
    if(direction!==-1&&direction!==1) return {available:false,reason:"INVALID_DIRECTION"};
    var current=getCurrent();
    if(!current) return {available:false,reason:"NO_AUTHORIZED_115_DAY_CONTEXT"};
    var target=current.instructionalDayNumber+direction;
    if(!calendar.isValidDay(target)) return {available:false,reason:"CALENDAR_BOUNDARY"};
    if(typeof eventFactory!=="function") return {available:false,reason:"EVENT_FACTORY_REQUIRED"};
    var position=calendar.getPosition(target);
    return {available:true,targetDay:target,targetTerm:position.term,targetDayOfTerm:position.dayOfTerm};
  }
  function moveAdjacent(direction,eventFactory){
    if(direction!==-1&&direction!==1) return {success:false,reason:"INVALID_DIRECTION"};
    if(typeof eventFactory!=="function") return {success:false,reason:"EVENT_FACTORY_REQUIRED"};
    var current=getCurrent();
    if(!current) return {success:false,reason:"NO_AUTHORIZED_115_DAY_CONTEXT"};
    var target=current.instructionalDayNumber+direction;
    if(!calendar.isValidDay(target)) return {success:false,reason:"CALENDAR_BOUNDARY"};
    var position=calendar.getPosition(target),event;
    try{event=eventFactory(Object.freeze({current:current,targetDay:target,targetTerm:position.term,targetDayOfTerm:position.dayOfTerm}));}
    catch(error){return {success:false,reason:"EVENT_FACTORY_FAILED"};}
    if(!event||event.instructionalDayNumber!==target||event.termId!==position.term||event.dayOfTerm!==position.dayOfTerm) return {success:false,reason:"EVENT_TARGET_MISMATCH"};
    if(String(event.studentId)!==String(current.studentId)||String(event.classId)!==String(current.classId)||String(event.academicYearId)!==String(current.academicYearId)||String(event.subjectId)!==String(current.subjectId)) return {success:false,reason:"EVENT_CONTEXT_MISMATCH"};
    return setInstructionalDay(event);
  }
  return Object.freeze({version:"1.3.0",setInstructionalDay:setInstructionalDay,getCurrent:getCurrent,canMoveAdjacent:canMoveAdjacent,moveAdjacent:moveAdjacent});
});