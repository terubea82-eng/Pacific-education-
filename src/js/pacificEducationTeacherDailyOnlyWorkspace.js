/* PacEdu — teacher daily-activities-only workspace.
 * Subject first, then registered classes; reuses the existing linked activity planner.
 * Does not alter learner routes, registration, offline storage, or protected #856 voice.
 */
(function(window,document){
  "use strict";
  var SUBJECTS=["English","Mathematics","Phonics","Science","Social Science","Health","Agriculture","Arts","Technology","Home Economics","Computer Studies","Vosa Vakaviti (iTaukei)","Fiji Hindi","Urdu","Rotuman"];
  var hostId="teacherDashboard";
  function node(tag,text){var el=document.createElement(tag);if(text!=null)el.textContent=text;return el;}
  function rosterClasses(){
    try{
      var roster=window.PacificEducationTeacherClassRosterContext;
      return roster&&typeof roster.getClasses==="function"?(roster.getClasses()||{}):{};
    }catch(e){return {};}
  }
  function makeButton(label,kind,value){
    var b=node("button",label);b.type="button";b.setAttribute("data-pacedu-teacher-"+kind,value);
    b.style.cssText="min-height:48px;padding:12px 14px;border:2px solid #7bb9e8;border-radius:9px;background:#f7fcff;color:#17324d;font-weight:700;text-align:left;touch-action:manipulation;";
    return b;
  }
  function selectSubject(subject){
    var grid=document.getElementById("paceduTeacherSubjectGrid");
    var list=document.getElementById("paceduTeacherClassList");
    var planPanel=document.getElementById("pacificEducationLinkedTeacherPlans");
    if(!grid||!list)return;
    grid.querySelectorAll("[data-pacedu-teacher-subject]").forEach(function(b){
      var active=b.getAttribute("data-pacedu-teacher-subject")===subject;
      /* Restore the stable box name before a class-specific display label is applied. */
      b.textContent=b.getAttribute("data-pacedu-teacher-subject")||b.textContent;
      b.setAttribute("aria-pressed",active?"true":"false");
      b.setAttribute("aria-expanded",active?"true":"false");
      b.style.background=active?"#d8efff":"#f7fcff";
      b.style.borderColor=active?"#1877b7":"#7bb9e8";
    });
    var selectedButton=grid.querySelector('[data-pacedu-teacher-subject="'+subject+'"]');
    var selectedCard=selectedButton&&selectedButton.parentNode;
    if(selectedCard){
      selectedCard.appendChild(list);
      if(planPanel)selectedCard.appendChild(planPanel);
    }
    if(planPanel){planPanel.hidden=true;planPanel.setAttribute("aria-hidden","true");}
    list.hidden=false;
    list.textContent="";
    var title=node("h3",subject+" — Choose a Class");
    list.appendChild(title);
    /* Keep English daily packs inside the English subject box. These links
       use the current branch so the draft can be reviewed without changing main. */
    if(subject==="English"){
      var eceCard=node("section");
      eceCard.id="paceduECEDailyEnglishPackLink";
      eceCard.style.cssText="margin:12px 0;padding:12px;border:2px solid #b7791f;border-radius:9px;background:#fffaf0;";
      eceCard.appendChild(node("h4","ECE English — 115 Daily Activities (Copper–Gold)"));
      eceCard.appendChild(node("p","Original play-based activity draft. PENDING_TEACHER_REVIEW — exact current Fiji ECE outcomes and indicators must be verified before learner release."));
      var eceLink=node("a","Open ECE English Days 1–115");
      eceLink.href="https://github.com/terubea82-eng/Pacific-education-/blob/pacedu/english-ece-form7-staging-20261119/docs/curriculum/english-ece-daily-activities-days-1-115.md";
      eceLink.setAttribute("aria-label","Open ECE English daily activities from Day 1 to Day 115");
      eceLink.target="_blank";
      eceLink.rel="noopener noreferrer";
      eceLink.style.cssText="display:inline-block;min-height:44px;padding:10px 12px;border:1px solid #7b5b25;border-radius:7px;font-weight:700;";
      eceCard.appendChild(eceLink);
      list.appendChild(eceCard);

      var packCard=node("section");
      packCard.id="paceduClass1EnglishWorksheetPackLink";
      packCard.style.cssText="margin:12px 0;padding:12px;border:2px solid #b7791f;border-radius:9px;background:#fffaf0;";
      var packTitle=node("h4","Class 1 English — 115 Daily Activities (Copper–Gold)");
      var packStatus=node("p","Original 23-week practice programme with four differentiated pathways. PENDING_TEACHER_REVIEW — verify exact current Fiji English outcomes and the school's approved teaching sequence before learner release.");
      var packLink=node("a","Open Class 1 English Days 1–115");
      packLink.href="https://github.com/terubea82-eng/Pacific-education-/blob/pacedu/english-ece-form7-staging-20261119/docs/curriculum/english-class-1-daily-activities-days-1-115.md";
      packLink.setAttribute("aria-label","Open Class 1 English daily activities from Day 1 to Day 115");
      packLink.target="_blank";
      packLink.rel="noopener noreferrer";
      packLink.style.cssText="display:inline-block;min-height:44px;padding:10px 12px;border:1px solid #7b5b25;border-radius:7px;font-weight:700;";
      packCard.appendChild(packTitle);
      packCard.appendChild(packStatus);
      packCard.appendChild(packLink);
      list.appendChild(packCard);

      var starterNote=node("p","Existing Class 1 five-day diagnostic starter pack remains available for comparison; the new 115-day draft is the expanded programme.");
      packCard.appendChild(starterNote);
    }
    var classes=rosterClasses(),items=[];
    Object.keys(classes).forEach(function(id){
      var c=classes[id]||{};
      /* Class choices are shared across subjects. A roster's optional subject
         field must never hide a class when the teacher changes the subject. */
      items.push({id:id,label:String(c.className||c.level||id),level:String(c.level||c.className||"")});
    });
    if(!items.length){
      items.push({id:"",label:"ECE",level:"ECE"});
      for(var i=1;i<=8;i++)items.push({id:"",label:"Class "+i,level:"Class "+i});
      for(var f=3;f<=7;f++)items.push({id:"",label:"Form "+f,level:"Form "+f});
      var note=node("p","No registered class list is connected yet. These level choices open the existing pilot daily-activity planner; they do not create school records.");
      note.style.cssText="font-size:.9em;";
      list.appendChild(note);
    }
    var mappingNotice=node("p","Choose your class to open matching daily worksheets.");
    mappingNotice.id="paceduTeacherSubjectMappingNotice";
    mappingNotice.setAttribute("role","status");
    list.appendChild(mappingNotice);
    var gridClasses=node("div");
    gridClasses.style.cssText="display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:10px;margin:10px 0 16px;";
    items.forEach(function(item){
      var b=makeButton(item.label,"class",item.id||item.level);
      b.addEventListener("click",function(){
        var panel=document.getElementById("pacificEducationLinkedTeacherPlans");
        var level=document.getElementById("paceduLinkedPlanLevel");
        var subjectSelect=document.getElementById("paceduLinkedPlanSubject");
        if(item.id){
          var roster=window.PacificEducationTeacherClassRosterContext;
          if(roster&&typeof roster.setClassId==="function")roster.setClassId(item.id);
        }
        if(level){
          var option=Array.prototype.find.call(level.options,function(o){return o.value===item.level;});
          if(!option){option=node("option",item.level);option.value=item.level;level.appendChild(option);}
          level.value=item.level;
        }
        if(subjectSelect)subjectSelect.value=subject;
        /* Keep the selected subject/class as one shared context for the learner
           activity, workplan, lesson plan and existing teacher-review controls. */
        try{
          window.localStorage.setItem("pacificEducationSubject",subject);
          window.localStorage.setItem("pacificEducationLevel",item.level);
          window.localStorage.setItem("pacificEducationClassLevel",item.level);
          if(item.id)window.localStorage.setItem("pacificEducationClassId",item.id);
        }catch(e){}
        var planningSubject=document.getElementById("paceduTeacherPlanningSubject");
        if(planningSubject)planningSubject.value=subject;
        var planningClass=document.getElementById("paceduTeacherPlanningClass");
        if(planningClass)planningClass.value=item.level;
        var mappingApi=window.PacEduFijiSubjectMapping||window.PacEduFijiNineSubjectMapping;
        var mapping=mappingApi&&typeof mappingApi.resolve==="function"?mappingApi.resolve(subject,item.level):null;
        var displaySubject=mapping&&mapping.label?mapping.label:subject;
        if(selectedButton)selectedButton.textContent=displaySubject;
        var listTitle=list.querySelector("h3");
        if(listTitle)listTitle.textContent=displaySubject+" — Choose a Class";
        if(mappingNotice){
          mappingNotice.textContent=mapping?mapping.note:"Subject mapping status is unavailable. Ask the curriculum reviewer before using generated content.";
        }
        var packResolver=window.PacEduDownloadableClassPacks&&typeof window.PacEduDownloadableClassPacks.resolveSubject==="function"?window.PacEduDownloadableClassPacks.resolveSubject(subject,item.level):null;
        /* Surface authored Day 001 learner files inside their exact subject/class box.
           Only publish links for files that exist; missing class/subject packs remain explicit. */
        var stagedDayOne={
          "Class 1|Mathematics":"mathematics",
          "Class 1|Science":"science",
          "Class 1|Social Science":"social-studies",
          "Class 1|Health":"health",
          "Class 2|Mathematics":"mathematics",
          "Class 2|Science":"science",
          "Class 2|Social Science":"social-studies",
          "Class 2|Health":"health",
          "Class 3|Mathematics":"mathematics",
          "Class 3|Science":"science",
          "Class 3|Social Science":"social-studies",
          "Class 3|Health":"health",
          "Class 4|Mathematics":"mathematics",
          "Class 4|Science":"science",
          "Class 4|Social Science":"social-studies",
          "Class 4|Health":"health",
          "Class 5|Mathematics":"mathematics",
          "Class 5|Science":"science",
          "Class 5|Health":"health",
          "Class 6|Mathematics":"mathematics",
          "Class 6|Science":"science",
          "Class 6|Social Science":"social-studies",
          "Class 6|Health":"health",
          "Class 7|Mathematics":"mathematics",
          "Class 7|Science":"science",
          "Class 7|Social Science":"social-studies",
          "Class 7|Health":"health",
          "Class 8|Mathematics":"mathematics",
          "Class 8|Science":"science",
          "Class 8|Social Science":"social-studies",
          "Class 8|Health":"health",
          "Form 3|Mathematics":"mathematics",
          "Form 3|Basic Science":"basic-science",
          "Form 4|Mathematics":"mathematics",
          "Form 4|Basic Science":"basic-science",
          "Form 3|Social Science":"social-studies",
          "Form 3|Health":"health",
          "Form 4|Social Science":"social-studies",
          "Form 4|Health":"health",
          "Form 5|Mathematics":"mathematics",
          "Form 5|Biology":"biology",
          "Form 5|Chemistry":"chemistry",
          "Form 5|Physics":"physics",
          "Form 5|Accounting":"accounting",
          "Form 5|Economics":"economics",
          "Form 5|History":"history",
          "Form 5|Agricultural Science":"agricultural-science",
          "Form 5|Geography":"geography",
          "Form 6|Mathematics":"mathematics",
          "Form 7|Mathematics":"mathematics",
          "Form 6|Biology":"biology",
          "Form 7|Biology":"biology",
          "Form 6|Chemistry":"chemistry",
          "Form 7|Chemistry":"chemistry",
          "Form 6|Physics":"physics",
          "Form 7|Physics":"physics",
          "Form 6|Accounting":"accounting",
          "Form 7|Accounting":"accounting",
          "Form 6|Economics":"economics",
          "Form 7|Economics":"economics",
          "Form 6|History":"history",
          "Form 7|History":"history",
          "Form 6|Agricultural Science":"agricultural-science",
          "Form 7|Agricultural Science":"agricultural-science",
          "Form 6|Geography":"geography",
          "Form 7|Geography":"geography",
          "Class 5|Social Science":"social-studies"
        };
        var stagedFolder=stagedDayOne[item.level+"|"+subject];
        var oldWorksheetCard=document.getElementById("paceduStagedWorksheetDayOne");
        if(oldWorksheetCard)oldWorksheetCard.remove();
        if(stagedFolder){
          var worksheetCard=node("section");
          worksheetCard.id="paceduStagedWorksheetDayOne";
          worksheetCard.style.cssText="margin:12px 0;padding:12px;border:2px solid #477b57;border-radius:9px;background:#f5fbf6;";
          worksheetCard.appendChild(node("h4",displaySubject+" — "+item.level+" — Day 001"));
          worksheetCard.appendChild(node("p","Four standalone ability worksheets and a separate teacher marking guide. Staging only; PENDING_TEACHER_REVIEW and official curriculum verification."));
          var worksheetFiles=[
            ["Copper","copper.md"],["Bronze","bronze.md"],["Silver","silver.md"],
            ["Gold","gold.md"],["Teacher marking guide","teacher-marking-guide.md"]
          ];
          worksheetFiles.forEach(function(entry){
            var a=node("a", "Open "+entry[0]);
            var levelSlug=item.level.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
            a.href="https://github.com/terubea82-eng/Pacific-education-/blob/pacedu/worksheet-subject-box-rollout-20261209/docs/worksheets/daily-115/"+levelSlug+"/"+stagedFolder+"/day-001/"+entry[1];
            a.target="_blank";a.rel="noopener noreferrer";
            a.style.cssText="display:inline-block;margin:4px 8px 4px 0;padding:8px 10px;border:1px solid #527b5a;border-radius:6px;";
            worksheetCard.appendChild(a);
          });
          list.appendChild(worksheetCard);
        }
        var contentUnavailable=!!(mapping&&(mapping.status==="missing"||mapping.status==="level-gap"||mapping.contentStatus==="CONTENT_NOT_AVAILABLE"))||!!(packResolver&&!packResolver.available);
        if(contentUnavailable){
          if(panel){panel.hidden=true;panel.setAttribute("aria-hidden","true");}
          if(mappingNotice)mappingNotice.textContent="Learning content is not yet available for "+subject+" — "+item.level+". No other subject's worksheet will be substituted. "+(mapping.note||"");
          list.querySelectorAll("[data-pacedu-teacher-class]").forEach(function(x){x.setAttribute("aria-pressed","false");});
          b.setAttribute("aria-pressed","true");
          b.style.background="#fff3cd";
          return;
        }
        if(mapping&&mapping.status==="partial"&&mappingNotice){
          mappingNotice.textContent="PARTIAL CONTENT — teacher review required. "+mapping.note;
        }
        /* Keep the selected class's daily learning inside its own subject box.
           The shared learner activity keeps the selected subject/class context above. */
        var dailySection=document.getElementById("dailyLesson");
        if(dailySection&&selectedCard){
          var oldDailyHeading=document.getElementById("paceduTeacherSelectedDailyHeading");
          if(oldDailyHeading)oldDailyHeading.remove();
          dailySection.hidden=false;
          dailySection.setAttribute("aria-label",displaySubject+" — "+item.level+" Daily Activities");
          var dailyHeading=node("h3",displaySubject+" — "+item.level+" Daily Activities");
          dailyHeading.id="paceduTeacherSelectedDailyHeading";
          selectedCard.appendChild(dailyHeading);
          selectedCard.appendChild(dailySection);
        }
        if(panel){
          panel.hidden=false;
          panel.removeAttribute("aria-hidden");
          panel.style.removeProperty("display");
          var refreshButton=Array.prototype.find.call(panel.querySelectorAll("button"),function(btn){return /load matching plans/i.test(btn.textContent||"");});
          if(refreshButton)refreshButton.click();
          panel.scrollIntoView({behavior:"smooth",block:"start"});
        }
        list.querySelectorAll("[data-pacedu-teacher-class]").forEach(function(x){x.setAttribute("aria-pressed","false");});
        b.setAttribute("aria-pressed","true");
        b.style.background="#d8efff";
      });
      b.setAttribute("data-pacedu-teacher-class",item.id||item.level);
      gridClasses.appendChild(b);
    });
    list.appendChild(gridClasses);
  }
  function init(){
    var host=document.getElementById(hostId),grid=document.getElementById("paceduTeacherSubjectGrid"),list=document.getElementById("paceduTeacherClassList");
    if(!host)return;
    if(!grid){
      grid=node("div");
      grid.id="paceduTeacherSubjectGrid";
      var existingShell=document.getElementById("paceduTeacherDailyLearningOnlyShell");
      (existingShell||host).appendChild(grid);
    }
    if(!list){
      list=node("div");
      list.id="paceduTeacherClassList";
    }
    var existingButtons=grid.querySelectorAll("[data-pacedu-teacher-subject]");
    var completeGrid=existingButtons.length===SUBJECTS.length&&SUBJECTS.every(function(subject){
      return Array.prototype.some.call(existingButtons,function(button){
        return button.getAttribute("data-pacedu-teacher-subject")===subject;
      });
    });
    /* A stale data-ready flag is not proof that the subject grid still exists.
       Recover an empty/partial grid instead of leaving Teacher Step 2 blank. */
    if(grid.getAttribute("data-ready")==="true"&&completeGrid&&
       host.contains(list)&&grid.contains(list))return;
    grid.textContent="";
    grid.removeAttribute("data-ready");
    grid.setAttribute("data-ready","true");
    grid.style.cssText="display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:10px;margin:14px 0;";
    SUBJECTS.forEach(function(subject){
      var card=node("section");
      card.className="pacedu-teacher-subject-card";
      card.style.cssText="min-width:0;padding:10px;border:1px solid #c8d7e2;border-radius:11px;background:#fff;box-sizing:border-box;";
      var b=makeButton(subject,"subject",subject);
      b.style.width="100%";
      b.setAttribute("aria-expanded","false");
      b.addEventListener("click",function(){selectSubject(subject);});
      card.appendChild(b);
      grid.appendChild(card);
    });
    /* Keep the class/resource panel in the subject-box area from initial load.
       It starts hidden inside the first card, then moves into the selected card. */
    list.hidden=true;
    if(grid.firstElementChild)grid.firstElementChild.appendChild(list);
    list.style.cssText="margin:12px 0;";
    var planSubject=document.getElementById("paceduLinkedPlanSubject");
    if(planSubject&&planSubject.parentElement)planSubject.parentElement.style.display="none";
    var planLevel=document.getElementById("paceduLinkedPlanLevel");
    if(planLevel&&planLevel.parentElement)planLevel.parentElement.style.display="none";
    var planPanel=document.getElementById("pacificEducationLinkedTeacherPlans");
    if(!planPanel&&window.PacificEducationLinkedTeacherPlans&&
       typeof window.PacificEducationLinkedTeacherPlans.render==="function"){
      try{window.PacificEducationLinkedTeacherPlans.render();}catch(e){}
      planPanel=document.getElementById("pacificEducationLinkedTeacherPlans");
    }
    if(planPanel){planPanel.hidden=true;planPanel.setAttribute("aria-hidden","true");}
    renderDailyLearningOnly(host,grid,list,planPanel);
  }
  /* Keep the teacher step focused on learner activities and their matching
     workplans/lesson plans. Preserve the existing subject/class controls and
     linked-plan generator; remove unrelated teacher forms from this workspace
     without touching registration, role routing, global mailbox, or voice code. */
  function renderDailyLearningOnly(host,grid,list,planPanel){
    if(!host||!grid||!list)return;
    var shell=document.getElementById("paceduTeacherDailyLearningOnlyShell");
    if(!shell){
      shell=node("section");
      shell.id="paceduTeacherDailyLearningOnlyShell";
      shell.setAttribute("data-pacedu-step-two-clean","true");
      shell.setAttribute("aria-label","Student daily activities and matching workplans");
      shell.style.cssText="margin:12px 0;padding:14px;border:1px solid #c8d7e2;border-radius:12px;box-sizing:border-box;";
      var heading=node("h2","Daily Worksheets");
      heading.style.cssText="margin-top:0;";
      shell.appendChild(heading);
      shell.appendChild(grid);
      host.textContent="";
      host.appendChild(shell);
    }else if(!shell.contains(grid)){
      shell.appendChild(grid);
    }
    /* Keep the linked-plan/resource panel inside the subject boxes even when
       a dashboard renderer has replaced the grid and the original panel. */
    if(planPanel){
      planPanel.hidden=true;
      planPanel.setAttribute("aria-hidden","true");
      if(grid.firstElementChild)grid.firstElementChild.appendChild(planPanel);
    }
    list.textContent="";
  }
  /* STEP 2 clean view: keep the subject boxes and their class selector only.
     Suppress the extra assessment, planning, library, role-task and resource
     panels named in the pilot review. Other app pages and shared modules remain intact. */
  function cleanTeacherStepTwo(){
    var host=document.getElementById(hostId);
    var shell=document.getElementById("paceduTeacherDailyLearningOnlyShell");
    var grid=document.getElementById("paceduTeacherSubjectGrid");
    if(!host||!shell||!grid)return;
    /* Only remove explicitly identified extra panels. Never remove an ancestor
       section based on its text: it may contain the subject grid itself. */
    [
      "paceduAssessmentBlueprintPanel","paceduFijiWeeklyCurriculumPanel",
      "paceduFijiWeeklyCurriculumPreview","paceduWorldLibraryToggle",
      "paceduWorldLibraryPanel","paceduRoleActivityPack",
      "paceduRoleActivityResponse","paceduRoleActivityDone",
      "paceduRoleActivityStatus"
    ].forEach(function(id){
      var el=document.getElementById(id);
      if(el&&host.contains(el)&&!el.contains(grid)&&!el.contains(shell))el.remove();
    });
    host.querySelectorAll('[id*="paceduRoleActivity"],[id*="paceduAssessment"],[id*="paceduFijiWeekly"],[id*="paceduWorldLibrary"],[id*="paceduSeparateDaily"],[id*="paceduDailyResource"]').forEach(function(el){
      if(el!==grid&&el!==shell&&!el.contains(grid)&&!el.contains(shell))el.remove();
    });
  }
  var teacherStepTwoObserver=null;
  var teacherStepTwoInitQueued=false;
  function queueTeacherStepTwoInit(){
    if(teacherStepTwoInitQueued)return;
    teacherStepTwoInitQueued=true;
    window.setTimeout(function(){
      teacherStepTwoInitQueued=false;
      var host=document.getElementById(hostId);
      var grid=document.getElementById("paceduTeacherSubjectGrid");
      var list=document.getElementById("paceduTeacherClassList");
      if(!host)return;
      var buttons=grid?grid.querySelectorAll("[data-pacedu-teacher-subject]"):[];
      var complete=!!grid&&buttons.length===SUBJECTS.length&&SUBJECTS.every(function(subject){
        return Array.prototype.some.call(buttons,function(button){
          return button.getAttribute("data-pacedu-teacher-subject")===subject;
        });
      });
      /* Re-run the existing builder when the dashboard replaces either
         control, including when the class selector has been detached. */
      if(!grid||!list||grid.getAttribute("data-ready")!=="true"||!complete||
         !host.contains(list)||!grid.contains(list))init();
      cleanTeacherStepTwo();
    },0);
  }
  function observeCleanTeacherStepTwo(){
    cleanTeacherStepTwo();
    if(!window.MutationObserver||!document.body||teacherStepTwoObserver)return;
    var cleaning=false;
    teacherStepTwoObserver=new MutationObserver(function(){
      if(cleaning)return;
      cleaning=true;
      cleanTeacherStepTwo();
      cleaning=false;
      queueTeacherStepTwoInit();
    });
    /* Observe the body so a replaced Teacher Dashboard host is detected too.
       The queued check is bounded: a rebuild is followed by one validation
       pass, and no rebuild occurs once all subject buttons and the class
       selector are back in their required locations. */
    teacherStepTwoObserver.observe(document.body,{childList:true,subtree:true});
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);
  else init();
  window.addEventListener("load",function(){init();observeCleanTeacherStepTwo();});
  if(document.readyState!=="loading")observeCleanTeacherStepTwo();
  else document.addEventListener("DOMContentLoaded",observeCleanTeacherStepTwo);
})(window,document);
