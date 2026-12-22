(function(){
  "use strict";

  /*
   * Browser-side identity boundary only.
   * This prototype must never issue, persist, infer or recover a permanent
   * PacEdu ID. Production issuance belongs to a verified trusted server.
   */
  var ISSUE_BLOCKED_MESSAGE =
    "Permanent PacEdu IDs cannot be issued by this browser prototype. " +
    "Complete identity verification through the authorised server service.";

  function create(){
    throw new Error(ISSUE_BLOCKED_MESSAGE);
  }

  function render(){
    var el=document.getElementById("pacificEducationIdentityRegistration");
    if(!el)return;

    /* Preserve the pilot registration form rendered by src/index.html. */
    if(document.getElementById("pilotRegistrationName") &&
       document.getElementById("pilotRegistrationRole") &&
       document.getElementById("pilotRegistrationSaveButton"))return;

    el.innerHTML =
      "<h2>Identity Registration</h2>" +
      "<p><strong>One person → one permanent Pacific Education ID → one account.</strong></p>" +
      "<p>Permanent IDs are not issued by this browser prototype. " +
      "Identity verification and secure ID delivery require the authorised server service.</p>" +
      "<p id=\"peIdentityStatus\" aria-live=\"polite\">Prototype only — no permanent ID issued.</p>";
  }

  window.PacificEducationIdentityRegistry=Object.freeze({
    version:"1.1.0",
    prototype:true,
    productionEligible:false,
    status:"SERVER_IDENTITY_SERVICE_REQUIRED",
    createIdentity:create,
    render:render
  });

  if(document.readyState==="loading"){
    document.addEventListener("DOMContentLoaded",render);
  }else{
    render();
  }
})();
