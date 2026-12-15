(function(window){"use strict";
var VERSION="1.1.0";
function copy(v){return JSON.parse(JSON.stringify(v));}
function initialize(){var d=window.PacificEducationCurriculumData;if(!d)return{success:false,error:"Curriculum Data unavailable"};return d.registerWithRegistry();}
function validateConnection(){var names=["PacificEducationCurriculumData","PacificEducationCurriculumAlignmentRegistry","PacificEducationCurriculumAssessmentMap","PacificEducationCurriculumIntegrationEngine","PacificEducationTeacherCalendar","PacificEducationCurriculumValidationGuard","PacificEducationDailyCurriculumEngine"];var missing=names.filter(function(n){return!window[n]});return{connected:missing.length===0,missing:missing};}
function generateDailyLesson(c){c=c||{};var e=window.PacificEducationDailyCurriculumEngine;if(!e)return{success:false,error:"Daily Curriculum Engine unavailable"};var explicit115=Object.prototype.hasOwnProperty.call(c,"calendarVersion")||Object.prototype.hasOwnProperty.call(c,"instructionalDayNumber")||Object.prototype.hasOwnProperty.call(c,"dayOfTerm");var p;if(explicit115){if(typeof e.generate115DayPlan!=="function")return{success:false,blocked:true,reason:"115-day progression engine unavailable"};p=e.generate115DayPlan(c);}else{p=e.generateDailyPlan(c);}if(!p.success)return p;return{success:true,status:"generated",dayNumber:p.dayNumber,lesson:{dayNumber:p.dayNumber,level:p.level,subjectId:p.subjectId,term:p.term,title:(p.level||"Learner")+" — "+(p.subjectId||"Learning")+" — Day "+p.dayNumber,learningAreas:copy(p.indicators),activities:copy(p.activities),assessments:copy(p.assessments),calendar:copy(p.calendar),prototype:true},sourcePlan:p};}
function recordTeacherEvidence(c){
var b=window.PacificEducationCurriculumAssessmentBridge;
if(!b||typeof b.recordTeacherEvidence!=="function")
return{success:false,error:"Assessment Coverage Bridge unavailable"};
var result=b.recordTeacherEvidence(c||{});
if(!result.recorded)return{success:false,blocked:true,reason:result.reason,indicatorCheck:result.indicatorCheck||null};
return{success:true,evidence:result.evidence,decision:b.getCoverageDecision(c||{})};
}
function getAssessmentForIndicator(id){var m=window.PacificEducationCurriculumAssessmentMap;return m?m.getForIndicator(id):[];}
function getIntegrationForIndicator(i,l,s){var e=window.PacificEducationCurriculumIntegrationEngine;return e?e.buildFromIndicator(i,l,s):null;}
function getCalendarStatus(d){var c=window.PacificEducationTeacherCalendar;return c?c.getDayByDate(d):null;}
function boot(){initialize();return{connection:validateConnection(),validation:window.PacificEducationCurriculumValidationGuard?window.PacificEducationCurriculumValidationGuard.runFullValidation():null};}
window.PacificEducationCurriculumDailyLessonsBridge=Object.freeze({name:"PacificEducationCurriculumDailyLessonsBridge",version:VERSION,initialize:initialize,boot:boot,validateConnection:validateConnection,generateDailyLesson:generateDailyLesson,recordTeacherEvidence:recordTeacherEvidence,getAssessmentForIndicator:getAssessmentForIndicator,getIntegrationForIndicator:getIntegrationForIndicator,getCalendarStatus:getCalendarStatus});})(window);