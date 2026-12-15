(function(window){"use strict";
var V="3.3.0";
var CAP={foundation:"Foundation",developing:"Developing",expected:"Expected-level",advanced:"Advanced",remedial:"Remedial / Re-teaching",extension:"Extension / Challenge"};
var SUB=["English","Mathematics","Science","Basic Science","Elementary Science","Biology","Chemistry","Physics","Health Science","Health & Physical Education","Geography","History","Social Science","Accounting","Economics","Business/Enterprise Studies","Office Technology","Computer Studies","Agricultural Science","Home Economics","Basic Technology","Basic Graphics Technology","Applied Technology","Technical Drawing","Arts","Vosa Vakaviti","Hindi","Urdu","Other"];
var LEVELS=["Class 1","Class 2","Class 3","Class 4","Class 5","Class 6","Class 7","Class 8","Class 9","Class 10","Class 11","Class 12","Class 13"];
var DOMAINS={
English:["oral language","phonics","reading","vocabulary and grammar","writing"],
Mathematics:["number","operations","patterns and algebra","measurement","geometry"],
Science:["observation","living systems","matter","energy and forces","Earth and environment"],
"Basic Science":["observation","living things","materials","forces","environment"],
"Elementary Science":["observation","living things","materials","energy","Earth and environment"],
Biology:["cells and organisms","classification","body systems","ecology","genetics"],
Chemistry:["particles and matter","elements and compounds","chemical reactions","acids and bases","practical investigation"],
Physics:["measurement","motion","forces","energy","electricity"],
"Health Science":["personal health","nutrition","wellbeing","prevention","community health"],
"Health & Physical Education":["health","fitness","movement","safety","wellbeing"],
Geography:["place","maps and spatial skills","physical environment","human environment","resources"],
History:["chronology","people and communities","change and continuity","evidence","heritage"],
"Social Science":["social organisation","time and change","place and environment","resources and economic activities"],
Accounting:["accounting concepts","transactions","journals and ledgers","financial statements","analysis"],
Economics:["scarcity","markets","production","trade","economic decision making"],
"Business/Enterprise Studies":["enterprise","planning","marketing","finance","business responsibility"],
"Office Technology":["office systems","documents","communication","data handling","workplace practice"],
"Computer Studies":["digital literacy","computer systems","data","programming","digital citizenship"],
"Agricultural Science":["soil","plants","animals","farm management","sustainable agriculture"],
"Home Economics":["food","nutrition","textiles","home management","family wellbeing"],
"Basic Technology":["materials","tools","design","making","safety"],
"Basic Graphics Technology":["drawing conventions","geometric construction","design","technical communication","presentation"],
"Applied Technology":["design process","materials","tools","systems","problem solving"],
"Technical Drawing":["drawing instruments","geometric construction","orthographic drawing","dimensioning","design communication"],
Arts:["visual expression","music","drama","creative processes","cultural arts"],
"Vosa Vakaviti":["oral language","vocabulary","reading","writing","culture"],
Hindi:["oral language","vocabulary","reading","writing","culture"],
Urdu:["oral language","vocabulary","reading","writing","culture"],
Other:["knowledge","guided practice","application","problem solving","communication"]
};
function classContext(){var r=window.PacificEducationTeacherClassRosterContext;if(!r||typeof r.getClassId!=="function"||typeof r.getClass!=="function")return null;var id=String(r.getClassId()||"").trim();if(!id)return null;var c=r.getClass(id);return c?{classId:id,level:String(c.level||"").trim()}:null;}
function domain(s,d){var x=DOMAINS[s]||DOMAINS.Other;return x[(d-1)%x.length];}
function sch(d){var td=((d-1)%60)+1,w=Math.floor((td-1)/5)+1;return{termDay:td,week:w,dayOfWeek:((td-1)%5)+1,phase:w<=10?"Teaching":w===11?"Revision":"Examination"};}
function plan(o){o=o||{};var ctx=classContext();if(!ctx)return{success:false,blocked:true,reason:"Class Reference required",prototype:true};var requestedClass=String(o.classReference||ctx.classId).trim();if(requestedClass!==ctx.classId)return{success:false,blocked:true,reason:"Class Reference mismatch",classReference:ctx.classId,prototype:true};var d=Math.max(1,Math.min(365,Number(o.dayNumber)||1)),s=String(o.subjectId||window.localStorage.getItem("pacificEducationSubject")||"English"),l=String(o.level||ctx.level||window.localStorage.getItem("pacificEducationLevel")||"Class 1");if(ctx.level&&l!==ctx.level)return{success:false,blocked:true,reason:"Class level mismatch",classReference:ctx.classId,classLevel:ctx.level,requestedLevel:l,prototype:true};var term=String(o.term||window.localStorage.getItem("pacificEducationTerm")||"Term 1"),c=o.capability||window.localStorage.getItem("pacificEducationCapability")||"expected";if(!CAP[c])c="expected";var q=sch(d),concept=domain(s,d),slug=String(s).replace(/[^a-z0-9]+/gi,"-").toLowerCase(),tSlug=term.replace(/[^a-z0-9]+/gi,"-").toLowerCase(),id="daily-"+ctx.classId+"-"+slug+"-"+tSlug+"-"+d;var countryCode="";try{countryCode=String(window.localStorage.getItem("pacificEducationCurriculumCountryCode")||"").trim().toUpperCase();}catch(e){}if(!countryCode)return{success:false,blocked:true,reason:"Registered country curriculum link required",prototype:true};var space=window.PacificEducationCountryConfig&&typeof window.PacificEducationCountryConfig.getCurriculumSpace==="function"?window.PacificEducationCountryConfig.getCurriculumSpace(countryCode):null;var stored=window.PacificEducationCountryConfig&&typeof window.PacificEducationCountryConfig.getDailyActivity==="function"?window.PacificEducationCountryConfig.getDailyActivity({countryCode:countryCode,level:ctx.level||l,subjectId:s,term:term,dayNumber:d}):null;var currentAffair=null;if(window.PacificEducationCountryConfig&&typeof window.PacificEducationCountryConfig.getDailyEducationalCurrentAffair==="function"){currentAffair=window.PacificEducationCountryConfig.getDailyEducationalCurrentAffair({countryCode:countryCode,level:ctx.level||l,subject:s,subjectId:s,term:term,dayNumber:d});}if(currentAffair&&(!stored||stored.sourceType==="PACEDU_DAILY_LIFE_ACTIVITY"))stored=null;var activity=stored||{id:id,countryCode:countryCode,classReference:ctx.classId,dayNumber:d,level:ctx.level||l,subjectId:s,term:term,concept:concept,type:q.phase.toLowerCase(),prototype:true,curriculumVerificationRequired:true,sourceType:currentAffair?"EDUCATIONAL_CURRENT_AFFAIRS":"PACEDU_DAILY_LIFE_ACTIVITY",currentAffairId:currentAffair?currentAffair.id:null,currentAffairTitle:currentAffair?currentAffair.title:null,currentAffairSource:currentAffair?currentAffair.source:null,verificationStatus:"PENDING_TEACHER_REVIEW",performance:{status:"assigned",evidenceType:"daily-activity",responseModes:["text","audio"],practiceLinked:true,assessmentLinked:true,coverageLinked:true,teacherReviewRequired:true}};activity.countryCode=countryCode;activity.classReference=ctx.classId;if(window.PacificEducationCountryConfig&&typeof window.PacificEducationCountryConfig.upsertDailyActivity==="function")window.PacificEducationCountryConfig.upsertDailyActivity(activity);var sharedPlan=window.PacificEducationAchievementDistributionEngine&&typeof window.PacificEducationAchievementDistributionEngine.buildDailyIndicatorPlan==="function"?window.PacificEducationAchievementDistributionEngine.buildDailyIndicatorPlan({classId:ctx.classId,level:ctx.level||l,subjectId:s,term:term,dayNumber:d}):null;var sharedAssignment=sharedPlan&&sharedPlan.assignment&&sharedPlan.assignment.classId===ctx.classId&&sharedPlan.assignment.level===(ctx.level||l)&&sharedPlan.assignment.subjectId===s&&sharedPlan.assignment.term===term?sharedPlan.assignment:null;var indicatorRows=sharedAssignment?[{title:sharedAssignment.indicatorText,indicatorId:sharedAssignment.indicatorId,achievementIndicator:sharedAssignment.indicatorText,strand:sharedAssignment.strand||null,sourceStatus:sharedAssignment.sourceStatus||"unverified",verificationStatus:"PENDING_TEACHER_REVIEW",productionEligible:false,activities:[activity],assessments:[]}]:[{title:"Concept focus: "+concept,indicatorId:null,achievementIndicator:null,verificationStatus:"Pending",activities:[activity],assessments:[]}];activity.indicatorId=sharedAssignment?sharedAssignment.indicatorId:null;activity.achievementIndicator=sharedAssignment?sharedAssignment.indicatorText:null;activity.indicatorSourceStatus=sharedAssignment?(sharedAssignment.sourceStatus||"unverified"):"unavailable";activity.indicatorVerificationStatus="PENDING_TEACHER_REVIEW";return{success:true,prototype:true,curriculumVerificationRequired:true,countryCode:countryCode,curriculumSpace:space?{countryCode:space.countryCode,country:space.country,status:space.status,sourceStatus:space.sourceStatus}:null,classReference:ctx.classId,level:ctx.level||l,subjectId:s,term:term,capability:c,dayNumber:d,schedule:{week:q.week,dayOfWeek:q.dayOfWeek,phase:q.phase,teachingWeeksPerTerm:10,revisionWeek:11,examinationWeek:12},concept:{domain:concept},indicators:indicatorRows,activities:[activity],assessments:[],performance:activity.performance,calendar:{model:"10 teaching weeks + 1 revision week + 1 examination week",daysPerTerm:60,schoolDaysPerYear:180,annualDailyActivityDays:365},pilotCoverage:{levels:LEVELS,subjects:SUB,terms:["Term 1","Term 2","Term 3"],activityDays:365}};}
function plan115(o){
o=o||{};
var calendar=window.PacEduInstructionalCalendar;
var compatibility=window.PacEdu115DayCompatibility;
if(!calendar||!compatibility||o.calendarVersion!==compatibility.calendarVersion){
return{success:false,blocked:true,reason:"Explicit PacEdu 115-day calendar contract required",prototype:true};
}
var day=o.instructionalDayNumber;
var term=String(o.termId||o.term||"");
var dayOfTerm=o.dayOfTerm;
if(!calendar.isValidDay(day)||!Number.isInteger(dayOfTerm)||calendar.getDayNumber(term,dayOfTerm)!==day){
return{success:false,blocked:true,reason:"115-day calendar position is invalid or inconsistent",prototype:true};
}
var base={};
for(var key in o)if(Object.prototype.hasOwnProperty.call(o,key))base[key]=o[key];
base.dayNumber=day;
base.term=term;
var result=plan(base);
if(!result.success)return result;
var position=calendar.getPosition(day);
result.dayNumber=day;
result.schedule={term:position.term,dayOfTerm:position.dayOfTerm,week:Math.ceil(day/5),dayOfWeek:((day-1)%5)+1,phase:"Teaching",teachingWeeksPerYear:23};
result.activities.forEach(function(activity){activity.type="teaching";});
result.calendar={model:"115 instructional days across three terms (45 + 45 + 25)",daysPerTerm:position.termDayCount,schoolDaysPerYear:115,annualDailyActivityDays:115,termStartDay:position.termStartDay,termDayCount:position.termDayCount,calendarVersion:compatibility.calendarVersion};
result.pilotCoverage={levels:LEVELS,subjects:SUB,terms:["Term 1","Term 2","Term 3"],activityDays:115};
return result;
}
function prog(o){o=o||{};var a=[];for(var d=Number(o.startDay)||1;d<=(Number(o.endDay)||365);d++){var x={};for(var k in o)x[k]=o[k];x.dayNumber=d;a.push(plan(x));}return{success:true,days:a,prototype:true,curriculumVerificationRequired:true};}
function getTeachingConcept(ctx){
 ctx=ctx||{}; var s=String(ctx.subjectId||ctx.subject||"English"),d=Math.max(1,Number(ctx.dayNumber||ctx.day||1)); return domain(s,d);
}
function generateCoverageManifest(o){
 o=o||{}; var classId=String(o.classReference||"").trim(),level=String(o.level||"").trim(),termList=Array.isArray(o.terms)&&o.terms.length?o.terms:["Term 1","Term 2","Term 3"],subjectList=Array.isArray(o.subjects)&&o.subjects.length?o.subjects:SUB,days=[]; 
 if(!classId||!level)return{success:false,blocked:true,reason:"Class Reference and level required"};
 termList.forEach(function(term){subjectList.forEach(function(subject){for(var d=1;d<=365;d++)days.push({classReference:classId,level:level,subject:subject,term:term,day:d,concept:domain(subject,d),status:"PENDING_TEACHER_REVIEW",responseModes:["text","audio"]});});});
 return{success:true,prototype:true,curriculumVerificationRequired:true,classReference:classId,level:level,totalActivities:days.length,activities:days};
}
function coverage(o){o=o||{};return{success:true,prototype:true,curriculumVerificationRequired:true,levels:LEVELS,subjects:SUB,terms:["Term 1","Term 2","Term 3"],daysPerActivityCycle:365,classReference:o.classReference||null,linkage:["Class Reference","Subject","Term","Day","Practice","Assessment","Coverage","Evidence"],performance:["assigned","practised","assessed","covered"],responseModes:["text","audio"]};}
function val(){return{valid:true,prototype:true,curriculumVerificationRequired:true,model:"10 teaching weeks + 1 revision week + 1 examination week",levels:LEVELS.length,subjects:SUB.length,terms:3,annualDailyActivityDays:365};}
window.PacificEducationDailyCurriculumEngine=Object.freeze({name:"PacificEducationDailyCurriculumEngine",version:V,teachingWeeksPerTerm:10,revisionWeek:11,examinationWeek:12,daysPerTerm:60,schoolDaysPerYear:180,annualDailyActivityDays:365,capabilities:CAP,subjects:SUB,levels:LEVELS,generateDailyPlan:plan,generate115DayPlan:plan115,generateProgrammePlan:prog,generateCoverage:coverage,getSchedule:sch,getTeachingConcept:getTeachingConcept,generateCoverageManifest:generateCoverageManifest,validate:val,reset:function(){},conceptDomains:DOMAINS});
})(window);