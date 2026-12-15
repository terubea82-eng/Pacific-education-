const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

function runtime(current){
  const nodes={
    teacherCurrentDay:{textContent:"Day 365",attrs:{},setAttribute(k,v){this.attrs[k]=v;}},
    parentCurrentDay:{textContent:"Day 365",attrs:{},setAttribute(k,v){this.attrs[k]=v;}},
    pacedu115DayLearnerStatus:{textContent:"",hidden:true,attrs:{},setAttribute(k,v){this.attrs[k]=v;}}
  };
  const listeners={};
  const document={readyState:"complete",getElementById(id){return nodes[id]||null;},addEventListener(){}};
  const window={document,addEventListener(name,fn){(listeners[name]||(listeners[name]=[])).push(fn);},PacEdu115DayProgression:{getCurrent(){return current;}}};
  vm.runInNewContext(fs.readFileSync("src/js/pacedu115DayDashboardBridge.js","utf8"),{window,document,Object,String});
  return {window,nodes,listeners};
}

test("115-day dashboard remains disabled even if a caller supplies a plausible current event",()=>{
  const fake={calendarVersion:"pacedu-115-v1",instructionalDayNumber:46,termId:"Term 2",dayOfTerm:1};
  const r=runtime(fake);
  assert.equal(r.nodes.teacherCurrentDay.textContent,"Day 365");
  assert.equal(r.nodes.parentCurrentDay.textContent,"Day 365");
  assert.equal(r.nodes.pacedu115DayLearnerStatus.hidden,true);
  assert.equal(r.window.PacEdu115DayDashboardBridge.refresh(r.window,r.window.document).reason,"TRUST_AUTHORITY_NOT_CONFIGURED");
});

test("legacy 365-day labels remain unchanged while trusted 115-day authority is unavailable",()=>{
  const r=runtime(null);
  r.listeners.pacedu115DayChanged?.forEach(fn=>fn());
  assert.equal(r.nodes.teacherCurrentDay.textContent,"Day 365");
  assert.equal(r.nodes.parentCurrentDay.textContent,"Day 365");
  assert.equal(r.nodes.pacedu115DayLearnerStatus.hidden,true);
});
