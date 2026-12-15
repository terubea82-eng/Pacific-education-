const test=require("node:test");
const assert=require("node:assert/strict");
const retention=require("../src/js/paceduEvidenceRetention.js");

function storageWith(raw,failWrite=false){
  let value=raw;const writes=[];
  return {writes,getItem(){return value;},setItem(k,v){writes.push([k,v]);if(failWrite)throw new Error("quota");value=v;},raw(){return value;}};
}

test("appends beyond the former 500-row cap without truncating earlier evidence",()=>{
  const initial=Array.from({length:501},(_,i)=>({responseId:"r-"+i,day:i+1}));
  const s=storageWith(JSON.stringify(initial));
  const result=retention.append(s,"pacificEducationActivityResponses",{responseId:"r-new",day:502});
  const saved=JSON.parse(s.raw());
  assert.equal(result.ok,true);
  assert.equal(saved.length,502);
  assert.equal(saved[0].responseId,"r-0");
  assert.equal(saved[500].responseId,"r-500");
  assert.equal(saved[501].responseId,"r-new");
});

test("refuses malformed JSON without overwriting the original raw value",()=>{
  const malformed="{unreadable-evidence";
  const s=storageWith(malformed);
  const result=retention.append(s,"pacificEducationActivityResponses",{responseId:"new"});
  assert.equal(result.status,"malformed-json");
  assert.equal(s.raw(),malformed);
  assert.equal(s.writes.length,0);
});

test("refuses a wrong-shaped object instead of replacing it with an array",()=>{
  const raw=JSON.stringify({pending:true,records:[{id:"old"}]});
  const s=storageWith(raw);
  const result=retention.append(s,"pacificEducationHomeSubmissions",{id:"new"});
  assert.equal(result.status,"wrong-shape");
  assert.equal(s.raw(),raw);
  assert.equal(s.writes.length,0);
});

test("failed quota write reports failure and leaves prior evidence unchanged",()=>{
  const raw=JSON.stringify([{id:"existing"}]);
  const s=storageWith(raw,true);
  const result=retention.append(s,"pacificEducationHomeSubmissions",{id:"new"});
  assert.equal(result.status,"write-failed-preserved-previous-value");
  assert.equal(s.raw(),raw);
});

test("updates one review record without applying a retention cap",()=>{
  const rows=Array.from({length:501},(_,i)=>({id:i,reviewStatus:"pending"}));
  const s=storageWith(JSON.stringify(rows));
  const result=retention.replaceAt(s,"pacificEducationActivityResponses",0,row=>({...row,reviewStatus:"teacher-approved"}));
  const saved=JSON.parse(s.raw());
  assert.equal(result.ok,true);
  assert.equal(saved.length,501);
  assert.equal(saved[0].reviewStatus,"teacher-approved");
  assert.equal(saved[500].id,500);
});

test("rejects invalid update targets without writing",()=>{
  const s=storageWith(JSON.stringify([{id:1}]));
  const result=retention.replaceAt(s,"evidence",-1,row=>row);
  assert.equal(result.status,"invalid-update-target");
  assert.equal(s.writes.length,0);
});

test("documents that the guard is not a concurrency transaction and remains unconnected",()=>{
  const fs=require("node:fs");
  const source=fs.readFileSync(require.resolve("../src/js/paceduEvidenceRetention.js"),"utf8");
  const runtime=fs.readFileSync(require.resolve("../src/js/pacificEducationLearnerActivityRuntime.js"),"utf8");
  assert.match(source,/localStorage has no cross-tab transaction/);
  assert.doesNotMatch(runtime,/PacEduEvidenceRetention/);
});
