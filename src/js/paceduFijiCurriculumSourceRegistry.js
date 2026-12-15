/* Versioned Fiji curriculum source discovery register.
 * Entries are discovery leads only. None is promoted to SOURCE_VERIFIED by
 * this registry; exact syllabus applicability and indicator evidence require
 * current authorized-document review by a qualified Fiji educator.
 */
(function(root,factory){
  "use strict";
  var api=factory();
  if(typeof module==="object"&&module.exports) module.exports=api;
  if(root) root.PacEduFijiCurriculumSourceRegistry=api;
})(typeof window!=="undefined"?window:this,function(){
  "use strict";
  var STATUS="LOCATED_REQUIRES_APPLICABILITY_REVIEW";
  var records=[
    {
      sourceId:"FJ-MOE-NNM-ECE",
      title:"Na Noda Mataniciva — Kindergarten Curriculum Guidelines for the Fiji Islands",
      issuingAuthority:"Fiji Ministry of Education",
      hostingAuthority:"Fiji Ministry of Education",
      url:"https://www.education.gov.fj/wp-content/uploads/2022/06/Na-Noda-Mataniciva.pdf",
      sourceType:"ECE_GUIDELINE",
      applicableLevels:["ECE"],
      subjects:[],
      supports:["ECE foundation areas and broad developmental outcomes","outcomes-based ECE planning context"],
      doesNotProve:["current subject-specific syllabus indicators for Classes 1–8 or Forms 3–7","current applicability or replacement status without Ministry confirmation"],
      status:STATUS,
      worksheetEligible:false
    },
    {
      sourceId:"FJ-MOE-PPE-POLICY-2025",
      title:"Pre-Primary Education Policy",
      issuingAuthority:"Fiji Ministry of Education",
      hostingAuthority:"Fiji Ministry of Education",
      url:"https://www.education.gov.fj/wp-content/uploads/2025/04/PPE_Policy_WEB.pdf",
      sourceType:"POLICY",
      applicableLevels:["ECE"],
      subjects:[],
      supports:["pre-primary policy context","relationship of the National Curriculum Framework to education from early childhood through Year 13"],
      doesNotProve:["individual subject outcomes or achievement indicators","a complete ECE teaching sequence"],
      status:STATUS,
      worksheetEligible:false
    },
    {
      sourceId:"FJ-MOE-DIE-GUIDE-2024",
      title:"Teacher's Guide to Disability-Inclusive Education in Fiji",
      issuingAuthority:"Fiji Ministry of Education",
      hostingAuthority:"Fiji Ministry of Education",
      url:"https://www.education.gov.fj/wp-content/uploads/2024/09/SIE-guide-high-res-web-version-1.pdf",
      sourceType:"INCLUSION_GUIDANCE",
      applicableLevels:["ECE","Classes 1–8","Forms 3–7"],
      subjects:[],
      supports:["accessible teaching and assessment design","flexible participation and inclusion practices"],
      doesNotProve:["subject-specific syllabus outcomes or achievement indicators"],
      status:STATUS,
      worksheetEligible:false
    },
    {
      sourceId:"FJ-MOE-LITERACY-GUIDE-Y3-Y4",
      title:"Literacy Guide for Years 3 & 4",
      issuingAuthority:"Fiji Ministry of Education",
      hostingAuthority:"Fiji Ministry of Education",
      url:"https://www.education.gov.fj/wp-content/uploads/2022/06/Literacy_Guide_-for_years_34.pdf",
      sourceType:"TEACHING_GUIDANCE",
      applicableLevels:["Class 3","Class 4"],
      subjects:["English"],
      supports:["literacy teaching approaches and reading-monitoring practice"],
      doesNotProve:["a substitute for the current English syllabus","a complete class-specific achievement-indicator database"],
      status:STATUS,
      worksheetEligible:false
    },
    {
      sourceId:"FJ-CDU-Y1-ENGLISH-2013-REV2019",
      title:"Year 1 English — Language, Literacy and Communication",
      issuingAuthority:"Resource identifies Fiji Curriculum Development Unit, Ministry of Education, Heritage and Arts",
      hostingAuthority:"Third-party host; authorized Ministry/school copy not yet checked",
      url:"https://fliphtml5.com/gjgbb/miwv/Year_1_English_-_Language%2C_Literacy_and_Communication/",
      sourceType:"CANDIDATE_SUBJECT_RESOURCE",
      applicableLevels:["Class 1"],
      subjects:["English"],
      supports:["candidate resource for introductory units and literacy activities, subject to checking the authorized copy"],
      doesNotProve:["current adoption or effective status","exact current achievement-indicator IDs or wording","official week/day placement"],
      statedEdition:"2013; revised 2019; reprinted 2020 (as stated by resource)",
      status:STATUS,
      worksheetEligible:false
    },
    {
      sourceId:"FJ-FNCF-2007-HISTORICAL",
      title:"Fiji Islands National Curriculum Framework (2007 reference)",
      issuingAuthority:"Fiji education authority (historical framework reference)",
      hostingAuthority:"UNESCO/NEQMAP repository",
      url:"https://neqmap.bangkok.unesco.org/wp-content/uploads/2019/08/The-Fiji-Islands-National-Curriculum-Framework.pdf",
      sourceType:"HISTORICAL_FRAMEWORK_REFERENCE",
      applicableLevels:["ECE","Classes 1–8","Forms 3–7"],
      subjects:[],
      supports:["historical broad curriculum context"],
      doesNotProve:["current framework status","current class-and-subject outcomes or achievement indicators"],
      status:STATUS,
      worksheetEligible:false
    },
    {
      sourceId:"FJ-NEPF-2024-2033",
      title:"Fiji National Education Policy Framework 2024–2033",
      issuingAuthority:"Fiji Ministry of Education",
      hostingAuthority:"Fiji Ministry of Education",
      url:"https://www.education.gov.fj/wp-content/uploads/2024/02/2023-Denarau-Declration.pdf",
      sourceType:"EDUCATION_POLICY",
      applicableLevels:["ECE","Classes 1–8","Forms 3–7"],
      subjects:[],
      supports:["national education policy context"],
      doesNotProve:["individual subject syllabus outcomes or achievement indicators"],
      status:STATUS,
      worksheetEligible:false
    }
    ,{
      sourceId:"FJ-MOE-NCAR-POLICY-2022",
      title:"Policy in National Curriculum Assessment and Reporting",
      issuingAuthority:"Fiji Ministry of Education",
      hostingAuthority:"Fiji Ministry of Education",
      url:"https://www.education.gov.fj/wp-content/uploads/2022/11/POLICY-IN-NATIONAL-CURRICULUM-ASSESSMENT-AND-REPORTING.pdf",
      sourceType:"ASSESSMENT_AND_REPORTING_POLICY",
      applicableLevels:["ECE","Classes 1–8","Forms 3–7"],
      subjects:[],
      supports:["assessment and reporting policy context","requirement to report achievement against outcomes from appropriate syllabuses","developmentally appropriate assessment principles"],
      doesNotProve:["individual subject syllabus outcomes or achievement indicators","the current edition or applicability of any subject prescription"],
      status:STATUS,
      worksheetEligible:false
    }
    ,{
      sourceId:"FJ-MOE-ANNUAL-REPORT-2022-2023",
      title:"Ministry of Education Annual Report 2022–2023",
      issuingAuthority:"Fiji Ministry of Education",
      hostingAuthority:"Parliament of Fiji document repository",
      url:"https://www.parliament.gov.fj/wp-content/uploads/2025/04/Ministry-of-Education-Annual-Report-2022%E2%80%932023.pdf",
      sourceType:"CURRICULUM_RESOURCE_DISTRIBUTION_EVIDENCE",
      applicableLevels:["Classes 1–4"],
      subjects:[],
      supports:["report that final syllabuses and literacy/numeracy guides for Years 1–4 were supplied to schools","report that curriculum documents such as syllabuses were uploaded to FEMIS and Moodle"],
      doesNotProve:["the exact current syllabus text, edition or effective status for any subject","specific achievement-indicator wording or identifiers","that a historical document remains the currently adopted version"],
      statedEdition:"Annual Report 2022–2023",
      status:STATUS,
      worksheetEligible:false
    }
    ,{
      sourceId:"FJ-MOE-Y6-Y8-TEACHERS-GUIDE-2015",
      title:"Year 6 & Year 8 Teacher's Guide",
      issuingAuthority:"Fiji Ministry of Education, Curriculum Development Unit",
      hostingAuthority:"Fiji Ministry of Education",
      url:"https://www.education.gov.fj/wp-content/uploads/2022/07/Y6_Y8_Guideline_2-Teachers_Guide.pdf",
      sourceType:"OFFICIAL_TEACHER_GUIDE_CANDIDATE",
      applicableLevels:["Class 6","Class 8"],
      subjects:[],
      supports:["official Ministry-hosted teacher guide with learning-outcome and achievement-indicator sections in the located document"],
      doesNotProve:["current school adoption or whether a newer syllabus/guide supersedes this 2015 edition","complete subject coverage or current class-specific syllabus status","worksheet eligibility until exact relevant indicator, page and current applicability are verified"],
      statedEdition:"First edition 2015 (as stated in the guide)",
      status:STATUS,
      worksheetEligible:false
    }
  ];
  function freeze(value){
    if(value&&typeof value==="object"&&!Object.isFrozen(value)){
      Object.keys(value).forEach(function(key){freeze(value[key]);});
      Object.freeze(value);
    }
    return value;
  }
  freeze(records);
  function list(){return records.slice();}
  function get(sourceId){
    for(var i=0;i<records.length;i++) if(records[i].sourceId===sourceId) return records[i];
    return null;
  }
  function find(filters){
    filters=filters&&typeof filters==="object"?filters:{};
    return records.filter(function(record){
      if(filters.level&&record.applicableLevels.indexOf(filters.level)<0) return false;
      if(filters.subject&&record.subjects.indexOf(filters.subject)<0) return false;
      if(filters.sourceType&&record.sourceType!==filters.sourceType) return false;
      return true;
    });
  }
  return Object.freeze({
    version:"1.1.0",
    status:STATUS,
    list:list,
    get:get,
    find:find,
    isWorksheetEligible:function(){return false;}
  });
});
