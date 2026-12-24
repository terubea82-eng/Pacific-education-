const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");

const html = fs.readFileSync("src/index.html", "utf8");
const manifest = fs.readFileSync("manifest.webmanifest", "utf8");
const icon192 = fs.readFileSync("icons/pacific-education-192.svg", "utf8");
const icon512 = fs.readFileSync("icons/pacific-education-512.svg", "utf8");
const experience = fs.readFileSync("src/js/paceduIntroductionExperience.js", "utf8");
const voice = fs.readFileSync("src/js/pacificEducationMandatoryVoiceNavigation.js", "utf8");
const globalVoice = fs.readFileSync("src/js/pacificEducationGlobalEducationVoice.js", "utf8");
const entry = fs.readFileSync("src/js/pacificEducationSinglePilotEntry.js", "utf8");
const sequential = fs.readFileSync("src/js/pacificEducationSequentialRoleWorkspaces.js", "utf8");

test("Jeremiah 29:11 is added at the top of the education Welcome page, not the business advertising page", () => {
  assert.match(html, /id="pacificEducationWelcome"/);
  assert.match(experience, /paceduJeremiahWelcomeVerse/);
  assert.match(experience, /pacific-education-192\.svg/);
  assert.match(manifest, /pacific-education-192\.svg/);
  assert.match(manifest, /pacific-education-512\.svg/);
  assert.match(icon192, /aria-label="Pacific Education app icon"/);
  assert.match(icon512, /aria-label="Pacific Education app icon"/);
  assert.match(experience, /Jeremiah 29:11 \(KJV\)/);
  assert.match(experience, /For I know the thoughts that I think toward you/);
  assert.match(experience, /insertBefore\(card,content\.firstChild\)/);
  assert.doesNotMatch(fs.readFileSync("src/business-advertising.html", "utf8"), /paceduJeremiahWelcomeVerse/);
});

test("the existing protected welcome narrator speaks the verse before its welcome message", () => {
  assert.match(html, /paceduIntroductionExperience\.js/);
  assert.match(experience, /navigationVoice\.pages/);
  assert.match(experience, /first\.text=REFERENCE\+"\. "\+VERSE\+" "\+first\.text/);
  assert.match(voice, /PacificEducationMandatoryVoiceNavigation/);
  assert.match(globalVoice, /var WELCOME_VOICE_TEXT = "Jeremiah 29:11, King James Version\. For I know the thoughts that I think toward you/);
  assert.match(globalVoice, /speakConversation\(GLOBAL_LINES\)/);
  assert.match(experience, /PacificEducationMandatoryVoiceNavigation/);
  assert.match(experience, /typeof voice\.stop==="function"/);
});

test("introduction speech has explicit Hear and Stop controls and remains user accessible", () => {
  assert.match(experience, /Hear Jeremiah 29:11/);
  assert.match(experience, /Stop Speech/);
  assert.match(experience, /aria-label/);
  assert.match(experience, /speakText/);
});

test("guided controls and page transitions use calm motion without removing navigation controls", () => {
  assert.match(experience, /animation:none!important/);
  assert.match(experience, /paceduCalmPageEnter/);
  assert.match(html, /id="welcomeNextButton"/);
  assert.match(html, /id="paceduVisionNext"/);
  assert.match(html, /id="paceduRulesContinue"/);
});

test("returning pilot session still routes the saved role to its existing workspace builder", () => {
  assert.match(entry, /pacificEducationPilotRegistered/);
  assert.match(entry, /if \(registered && ROLE_ROUTES\[savedRole\]\)/);
  assert.match(entry, /registerRole\(savedRole/);
  assert.match(sequential, /build:build/);
  assert.match(sequential, /sequence\.unshift\(\["paceduWorkspaceHome","My Workspace"\]\)/);
  assert.match(sequential, /peSequentialHear/);
  assert.match(sequential, /peSequentialStop/);
});
