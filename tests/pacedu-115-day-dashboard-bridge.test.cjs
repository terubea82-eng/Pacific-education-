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
  const document={
    readyState:"complete",
    getElementById(id){return nodes[id]||null;},
    addEventListener(name,fn){(listeners["doc:"+name]||(listeners["doc:"+name]=[])).push(fn);}
  };
  const window={
    document,
    addEventListener(name,fn){(listeners[name]||(listeners[name]=[])).push(fn);},
    PacEdu115DayProgression:{getCurrent(){return current;}}
  };
  const context={window,document,Object,String};
  vm.runInNewContext(fs.readFileSync("src/js/pacedu115DayDashboardBridge.js","utf8"),context);
  return {window,nodes,listeners};
}

test("115-day bridge labels existing teacher and parent dashboard fields with term context",()=>{
  const r=runtime({calendarVersion:"pacedu-115-v1",instructionalDayNumber:46,termId:"Term 2",dayOfTerm:1});
  assert.equal(r.nodes.teacherCurrentDay.textContent,"Day 46 of 115 — Term 2, Day 1");
  assert.equal(r.nodes.parentCurrentDay.textContent,"Day 46 of 115 — Term 2, Day 1");
  assert.equal(r.nodes.pacedu115DayLearnerStatus.hidden,false);
  assert.match(r.nodes.pacedu115DayLearnerStatus.textContent,/115-day learning calendar: Day 46 of 115/);
  assert.equal(r.nodes.teacherCurrentDay.attrs["data-pacedu-calendar-version"],"pacedu-115-v1");
});

test("legacy 365-day view is not modified when no explicit 115-day lesson is active",()=>{
  const r=runtime(null);
  assert.equal(r.nodes.teacherCurrentDay.textContent,"Day 365");
  assert.equal(r.nodes.parentCurrentDay.textContent,"Day 365");
  assert.equal(r.nodes.pacedu115DayLearnerStatus.hidden,true);
  const result=r.window.PacEdu115DayDashboardBridge.refresh(r.window,r.window.document);
  assert.equal(result.updated,false);
});

test("bridge refreshes only the existing dashboard day labels on the 115-day event",()=>{
  const r=runtime({calendarVersion:"pacedu-115-v1",instructionalDayNumber:115,termId:"Term 3",dayOfTerm:25});
  r.nodes.teacherCurrentDay.textContent="legacy refresh";
  r.listeners.pacedu115DayChanged[0]();
  assert.equal(r.nodes.teacherCurrentDay.textContent,"Day 115 of 115 — Term 3, Day 25");
  assert.equal(r.nodes.parentCurrentDay.textContent,"Day 115 of 115 — Term 3, Day 25");
});

test("learner status reports 115-day context without replacing legacy navigation",()=>{
  const r=runtime({calendarVersion:"pacedu-115-v1",instructionalDayNumber:46,termId:"Term 2",dayOfTerm:1});
  assert.match(r.nodes.pacedu115DayLearnerStatus.textContent,/legacy Previous Day and Next Day controls remain unchanged/);
  assert.equal(r.nodes.pacedu115DayLearnerStatus.hidden,false);
});
