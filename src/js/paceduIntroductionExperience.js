/* PacEdu introduction experience: Jeremiah 29:11 is the first visible and spoken welcome content.
 * Additive layer only. The protected #856 narrator and single navigation controller remain authoritative.
 * Speech is user-initiated on mobile; the existing automatic Welcome announcement reads the verse first.
 */
(function(window,document){
  "use strict";
  var VERSE="For I know the thoughts that I think toward you, saith the LORD, thoughts of peace, and not of evil, to give you an expected end.";
  var REFERENCE="Jeremiah 29:11 (KJV)";
  function addVerse(){
    var welcome=document.getElementById("pacificEducationWelcome");
    var content=document.getElementById("pacificEducationWelcomeContent")||welcome;
    if(!welcome||!content)return false;
    var card=document.getElementById("paceduJeremiahWelcomeVerse");
    if(!card){
      card=document.createElement("section");
      card.id="paceduJeremiahWelcomeVerse";
      card.setAttribute("aria-labelledby","paceduJeremiahVerseHeading");
      card.className="pacedu-entry-card";
      card.style.cssText="margin:0 0 18px;padding:18px 20px;border:2px solid #c79b28;border-radius:14px;background:#fffdf4;color:#17324d;text-align:center;";
      var brand=document.createElement("img");
      brand.src="../icons/pacific-education-192.svg";
      brand.alt="Pacific Education — Learn, Discover, Practise and Grow";
      brand.width=88;brand.height=88;
      brand.style.cssText="display:block;width:88px;height:88px;object-fit:contain;margin:0 auto 10px;";
      card.appendChild(brand);
      var heading=document.createElement("h2");
      heading.id="paceduJeremiahVerseHeading";
      heading.textContent="A Promise of Hope";
      var quote=document.createElement("p");
      quote.textContent="“"+VERSE+"”";
      quote.style.cssText="font-size:1.12rem;font-weight:700;line-height:1.65;margin:10px 0;";
      var cite=document.createElement("p");
      cite.textContent="— "+REFERENCE;
      cite.style.cssText="font-weight:700;margin:0 0 12px;";
      var actions=document.createElement("div");
      actions.className="pacedu-entry-actions";
      actions.style.cssText="justify-content:center;margin-top:8px;padding-top:8px;";
      var hear=document.createElement("button");
      hear.type="button";hear.id="paceduJeremiahHear";hear.textContent="🔊 Hear Jeremiah 29:11";
      hear.setAttribute("aria-label","Hear Jeremiah chapter 29 verse 11");
      var stop=document.createElement("button");
      stop.type="button";stop.id="paceduJeremiahStop";stop.textContent="🔇 Stop Speech";
      stop.setAttribute("aria-label","Stop PacEdu speech");
      actions.appendChild(hear);actions.appendChild(stop);
      card.appendChild(heading);card.appendChild(quote);card.appendChild(cite);card.appendChild(actions);
      content.insertBefore(card,content.firstChild);
      hear.addEventListener("click",function(){
        var voice=window.PacificEducationMandatoryVoiceNavigation;
        if(voice&&typeof voice.speak==="function")voice.speak(REFERENCE+". "+VERSE);
        else if(window.PacificEducationSpeech&&typeof window.PacificEducationSpeech.speakText==="function")window.PacificEducationSpeech.speakText(REFERENCE+". "+VERSE);
      });
      stop.addEventListener("click",function(){
        var voice=window.PacificEducationMandatoryVoiceNavigation;
        if(voice&&typeof voice.stop==="function")voice.stop();
        else if(window.PacificEducationSpeech&&typeof window.PacificEducationSpeech.stopSpeech==="function")window.PacificEducationSpeech.stopSpeech();
      });
    }
    var navigationVoice=window.PacificEducationMandatoryVoiceNavigation;
    if(navigationVoice&&Array.isArray(navigationVoice.pages)&&navigationVoice.pages.length){
      var first=navigationVoice.pages[0];
      if(first&&typeof first.text==="string"&&first.text.indexOf(REFERENCE)===-1){
        first.text=REFERENCE+". "+VERSE+" "+first.text;
      }
    }
    return true;
  }
  function installStableMotion(){
    if(document.getElementById("pacedu-stable-motion-style"))return;
    var style=document.createElement("style");
    style.id="pacedu-stable-motion-style";
    style.textContent=
      "/* Keep guided navigation calm: no pulsing controls or vertical page jumps. */"+
      ".pacific-mandatory-next,.pacedu-real-next,.pacific-flow-next button,#paceduVisionNext,#paceduRulesContinue,#welcomeNextButton,#registrationNextButton,#prototypeNextButton,#levelNextButton,#subjectNextButton,#termNextButton,#capabilityNextButton,#dailyNextButton,#practiceNextButton,#assessmentNextButton,#peSequentialNext,button[data-pe-back-button='true'],.pacedu-page-sequence-guide,.pacedu-guide-current-box,.pacedu-guide-next,.pacedu-guide-back{animation:none!important;transform:none!important;}"+
      ".pacedu-guided-page-enter{animation:paceduCalmPageEnter 140ms ease-out both!important;transform:none!important;}"+
      "@keyframes paceduCalmPageEnter{from{opacity:.82}to{opacity:1}}"+
      "@media(prefers-reduced-motion:reduce){.pacedu-guided-page-enter,*{scroll-behavior:auto!important;animation:none!important;transition:none!important;}}";
    (document.head||document.documentElement).appendChild(style);
  }
  /* The script is loaded after the Welcome markup and voice controller. Apply before DOMContentLoaded so the first automatic welcome narration already includes the verse. */
  addVerse();installStableMotion();
  window.PaceduIntroductionExperience={version:"1.0.0",addVerse:addVerse,verse:VERSE,reference:REFERENCE};
})(window,document);
