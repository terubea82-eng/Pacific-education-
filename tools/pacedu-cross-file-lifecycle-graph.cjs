"use strict";
const cp=require("node:child_process"),fs=require("node:fs"),path=require("node:path"),{scanFiles,lex}=require("./pacedu-storage-source-parser.cjs");
const files=cp.execFileSync("git",["ls-files","-z"],{encoding:"utf8"}).split("\0").filter(Boolean).filter(p=>/\.(?:js|mjs|cjs|html|htm|ts|tsx|jsx)$/.test(p));
const scan=scanFiles(files),source=new Map();
for(const f of files){try{source.set(f,fs.readFileSync(f,"utf8"));}catch{}}
const keyMap=new Map();
for(const r of scan.storage){
 const expanded=r.callerKeys?.length?r.callerKeys:[{key:r.key,keyStatus:r.keyStatus,line:r.line}];
 for(const c of expanded){
  const graphKey=c.key||(r.keyStatus==="not-applicable"?"<all-keys-clear>":"<unresolved:"+r.keyStatus+"> "+String(r.argument||""));
  const x=keyMap.get(graphKey)||{key:graphKey,keyStatus:r.callerKeys?.length?"caller-resolved":r.keyStatus,operations:[],sourceFiles:new Set(),lifecycleEvidence:[]};
  x.operations.push({operation:r.operation,file:r.file,line:r.line,keyStatus:r.callerKeys?.length?"caller-resolved":r.keyStatus});
  x.sourceFiles.add(r.file);keyMap.set(graphKey,x);
 }
}
const lifeRx=/\b(?:reset|clear|export|backup|restore|import|migrate|recover|reconcile|rollback|purge|archive|snapshot|hydrate|load|save|remove|delete|initialize|init)[A-Z_$][A-Za-z0-9_$]*\s*\(/g;
const funcs=[];
for(const [file,text] of source){
 const toks=lex(text);
 for(let i=0;i<toks.length;i++){
  if(toks[i].v!=="function")continue;
  let n=i+1;if(toks[n]?.v==="*")n++;
  const name=toks[n]?.t==="id"?toks[n].v:null;
  let op=n+(name?1:0);while(op<toks.length&&toks[op].v!=="("&&toks[op].v!=="{")op++;
  if(toks[op]?.v!=="(")continue;
  let d=0,pe=-1;for(let j=op;j<toks.length;j++){if(toks[j].v==="(")d++;else if(toks[j].v===")"&&--d===0){pe=j;break;}}
  if(pe<0)continue;let b=pe+1;while(b<toks.length&&toks[b].v!=="{")b++;if(b>=toks.length)continue;
  d=0;let e=b;for(;e<toks.length;e++){if(toks[e].v==="{")d++;else if(toks[e].v==="}"&&--d===0)break;}if(e>=toks.length)continue;
  const body=toks.slice(b,e),bodyText=body.map(x=>x.v).join(" ");
  const calls=[...bodyText.matchAll(/\b([A-Za-z_$][\w$]*)\s*\(/g)].map(m=>m[1]);
  funcs.push({file,name:name||"<anonymous>",start:toks[i].line,end:toks[e].line,body,bodyText,calls});
 }
}
const functionNames=new Map();for(const f of funcs){if(!functionNames.has(f.name))functionNames.set(f.name,[]);functionNames.get(f.name).push(f);}
for(const [key,row] of keyMap){
 const literal=JSON.stringify(key);
 for(const f of funcs){
  const hasLiteral=f.body.some(t=>t.t==="str"&&t.v===key);
  const mentions=f.bodyText.includes(key)||f.bodyText.includes(literal.slice(1,-1));
  if(hasLiteral||mentions){
   const names=[...f.bodyText.matchAll(/\b([A-Za-z_$][\w$]*)\b/g)].map(m=>m[1]);
   const lifecycleName=/^(reset|clear|export|backup|restore|import|migrate|recover|reconcile|rollback|purge|archive|snapshot|hydrate|load|save|remove|delete|initialize|init)/i.test(f.name);
   if(lifecycleName||/\b(?:removeItem|setItem|getItem|clear)\b/.test(f.bodyText))row.lifecycleEvidence.push({file:f.file,function:f.name,start:f.start,end:f.end,kind:lifecycleName?"lifecycle-function-mentions-key":"storage-function-mentions-key"});
  }
 }
 row.sourceFiles=[...row.sourceFiles].sort();
 row.lifecycleEvidence=[...new Map(row.lifecycleEvidence.map(e=>[e.file+":"+e.function,e])).values()];
 row.classification=row.lifecycleEvidence.length?"LIFECYCLE_CANDIDATE_FOUND":"NO_DIRECT_LIFECYCLE_REFERENCE_FOUND";
 row.reviewStatus="STATIC_CANDIDATE_ONLY";
}
const globalMap=new Map();
for(const g of scan.globals){
 const k=g.root+"."+g.name,x=globalMap.get(k)||{root:g.root,name:g.name,assignments:[],references:[]};
 (g.kind==="assignment"?x.assignments:x.references).push({file:g.file,line:g.line});
 globalMap.set(k,x);
}
const globalGraph=[...globalMap.values()].map(g=>({...g,classification:g.assignments.length===1?"SINGLE_ASSIGNMENT_CANDIDATE":g.assignments.length>1?"MULTIPLE_ASSIGNMENTS":"REFERENCE_WITHOUT_IN_REPO_ASSIGNMENT",reviewStatus:"STATIC_CANDIDATE_ONLY"}));
const eventGraph=scan.eventPairs.map(e=>({...e,classification:e.status==="paired"?"IN_REPO_PAIRED":e.eventClass==="browser-native"?"BROWSER_NATIVE_EVENT":e.status==="dispatch-only"?"DISPATCH_WITHOUT_IN_REPO_LISTENER":"LISTENER_WITHOUT_IN_REPO_DISPATCHER",reviewStatus:"EXTERNAL_BOUNDARY_NOT_YET_VERIFIED"}));
const unresolvedEvents=scan.events.filter(e=>/dynamic/.test(e.kind));
const outDir=process.argv[2]||"artifacts";
fs.mkdirSync(outDir,{recursive:true});
const keyRows=[...keyMap.values()].sort((a,b)=>a.key.localeCompare(b.key));
const summary={mode:"static-source-only",sourceFilesScanned:files.length,storageKeyBuckets:keyRows.length,storageOperationSites:scan.storage.length,keyRowsWithLifecycleCandidates:keyRows.filter(x=>x.lifecycleEvidence.length).length,keyRowsWithoutDirectLifecycleReferences:keyRows.filter(x=>!x.lifecycleEvidence.length).length,globalProperties:globalGraph.length,globalPropertiesWithAssignments:globalGraph.filter(x=>x.assignments.length).length,globalPropertiesWithoutAssignments:globalGraph.filter(x=>!x.assignments.length).length,eventNames:eventGraph.length,pairedEvents:eventGraph.filter(x=>x.status==="paired").length,dispatchOnly:eventGraph.filter(x=>x.status==="dispatch-only").length,listenerOnly:eventGraph.filter(x=>x.status==="listener-only").length,dynamicEventCandidates:unresolvedEvents.length,semanticSignoff:false};
fs.writeFileSync(path.join(outDir,"pacedu-key-lifecycle-graph.json"),JSON.stringify({summary,keys:keyRows},null,2)+"\n");
fs.writeFileSync(path.join(outDir,"pacedu-global-boundary-graph.json"),JSON.stringify({summary,globals:globalGraph},null,2)+"\n");
fs.writeFileSync(path.join(outDir,"pacedu-event-boundary-review.json"),JSON.stringify({summary,events:eventGraph,unresolvedDynamicEvents:unresolvedEvents},null,2)+"\n");
const csv=(rows,cols)=>[cols.join(","),...rows.map(r=>cols.map(c=>'"'+String(r[c]??"").replace(/"/g,'""')+'"').join(","))].join("\n")+"\n";
fs.writeFileSync(path.join(outDir,"pacedu-key-lifecycle-graph.csv"),csv(keyRows.map(x=>({key:x.key,operationSites:x.operations.length,sourceFiles:x.sourceFiles.join(";"),lifecycleFunctions:x.lifecycleEvidence.map(e=>e.file+":"+e.function+"@"+e.start).join(";"),classification:x.classification,reviewStatus:x.reviewStatus})),["key","operationSites","sourceFiles","lifecycleFunctions","classification","reviewStatus"]));
console.log(JSON.stringify(summary,null,2));
