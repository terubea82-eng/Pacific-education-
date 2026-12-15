/* Controlled Fiji syllabus coverage register.
 * Scope scaffold only: it records required levels and the evidence gate.
 * It deliberately does not infer a subject offering or syllabus indicator.
 */
(function(root,factory){
  "use strict";
  var api=factory();
  if(typeof module==="object"&&module.exports) module.exports=api;
  if(root) root.PacEduFijiSyllabusCoverageRegister=api;
})(typeof window!=="undefined"?window:this,function(){
  "use strict";
  var STATUS="PENDING_OFFICIAL_SYLLABUS_VERIFICATION";
  var levels=[
    {levelId:"ECE",label:"ECE",stage:"EARLY_CHILDHOOD",structure:"FOUNDATION_AREAS",note:"Use Fiji-authorised ECE guidance; do not force a subject worksheet structure."}
  ];
  for(var c=1;c<=8;c++) levels.push({
    levelId:"CLASS_"+c,label:"Class "+c,stage:"PRIMARY",structure:"SUBJECTS_TO_VERIFY",
    note:"Confirm current approved subject and syllabus for this level and school programme."
  });
  for(var f=3;f<=7;f++) levels.push({
    levelId:"FORM_"+f,label:"Form "+f,stage:"SECONDARY",structure:"SUBJECTS_TO_VERIFY",
    note:"Confirm current syllabus and actual school/student subject offering; Form 3 is secondary."
  });
  function deepFreeze(value){
    if(value&&typeof value==="object"&&!Object.isFrozen(value)){
      Object.keys(value).forEach(function(key){deepFreeze(value[key]);});
      Object.freeze(value);
    }
    return value;
  }
  levels=levels.map(function(level){
    level.status=STATUS;
    level.sourceIds=[];
    level.subjectMappings=[];
    level.worksheetEligible=false;
    return deepFreeze(level);
  });
  Object.freeze(levels);
  var evidenceRequirements=deepFreeze([
    "official issuing authority and authorized document copy",
    "exact syllabus or prescription title",
    "edition, publication/revision date and effective/adoption status",
    "level and official subject name/applicability",
    "exact strand, outcome or achievement-indicator wording and identifier",
    "page, section or stable source location",
    "source URI or controlled document identifier",
    "independent source verification record: verifier and verifiedAt",
    "separate educator review record: reviewer and reviewedAt",
    "school programme or learner subject-enrolment applicability where relevant"
  ]);
  function listLevels(){return levels.slice();}
  function getLevel(levelId){
    for(var i=0;i<levels.length;i++) if(levels[i].levelId===levelId) return levels[i];
    return null;
  }
  function isWorksheetEligible(){return false;}
  function isSubjectMappingEligible(){return false;}
  return Object.freeze({
    version:"1.0.0",
    status:STATUS,
    levels:listLevels,
    getLevel:getLevel,
    evidenceRequirements:evidenceRequirements,
    isWorksheetEligible:isWorksheetEligible,
    isSubjectMappingEligible:isSubjectMappingEligible
  });
});
