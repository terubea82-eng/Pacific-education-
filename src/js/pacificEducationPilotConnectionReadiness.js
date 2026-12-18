/* Pacific Education — Pilot Connection Readiness */
(function(window, document){
  "use strict";
  var VERSION="1.0.0";
  function check(){
    var coverageEngine=window.PacificEducationCurriculumCoverageEngine;
    var coverageStorageStatus={readable:false,error:"COVERAGE_STORAGE_STATUS_UNAVAILABLE"};
    try{
      if(coverageEngine&&typeof coverageEngine.readStatus==="function") coverageStorageStatus=coverageEngine.readStatus();
    }catch(error){coverageStorageStatus={readable:false,error:"COVERAGE_STORAGE_STATUS_FAILED"};}
    var checks=[
      ["Core authorization",!!window.PacificEducationCore],
      ["Daily curriculum engine",!!window.PacificEducationDailyCurriculumEngine],
      ["Curriculum alignment registry",!!window.PacificEducationCurriculumAlignmentRegistry],
      ["Achievement indicator mapper",!!window.PacificEducationAchievementIndicatorActivityMapper],
      ["Daily lesson renderer",!!window.PacificEducationCurriculumLessonRenderer],
      ["Daily progress recorder",!!window.PacificEducationDailyProgressRecorder],
      ["Curriculum coverage engine",!!coverageEngine],
      ["Curriculum coverage storage readable",coverageStorageStatus.readable===true],
      ["Student progress dashboard",!!window.PacificEducationStudentProgressDashboardUI],
      ["Teacher class dashboard",!!window.PacificEducationTeacherClassDashboardUI],
      ["Assessment bridge",!!window.PacificEducationAssessmentBridge],
      ["Home/audio submission",!!window.PacificEducationHomeSubmission],
      ["Pilot user workspaces",!!window.PacificEducationPilotUserWorkspaces]
    ];
    var passed=checks.filter(function(x){return x[1];}).length;
    var target=document.getElementById("pacificEducationPilotConnectionReadiness");
    if(!target)return {passed:passed,total:checks.length,ready:passed===checks.length,coverageStorageStatus:coverageStorageStatus};
    target.innerHTML="<h3>Pilot Connection Readiness</h3><p><strong>"+passed+"/"+checks.length+"</strong> core pilot modules connected.</p><ul>"+checks.map(function(x){return "<li>"+(x[1]?"✓ ":"✗ ")+x[0]+"</li>";}).join("")+"</ul>"+(coverageStorageStatus.readable?"":"<p role=\"alert\">Curriculum evidence storage is not readable. Pilot readiness remains blocked; existing evidence has not been cleared.</p>")+"<p><small>This is a technical pilot connection check, not production approval or official curriculum certification.</small></p>";
    return {passed:passed,total:checks.length,ready:passed===checks.length,coverageStorageStatus:coverageStorageStatus};
  }
  window.PacificEducationPilotConnectionReadiness=Object.freeze({version:VERSION,check:check});
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",check);else check();
})(window,document);