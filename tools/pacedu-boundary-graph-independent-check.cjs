"use strict";
const fs=require("node:fs"),path=require("node:path");
const dir=process.argv[2]||"artifacts";
const read=n=>JSON.parse(fs.readFileSync(path.join(dir,n),"utf8"));
let errors=[];
const key=read("pacedu-key-lifecycle-graph.json"),glob=read("pacedu-global-boundary-graph.json"),evt=read("pacedu-event-boundary-review.json");
const cache=new Map();
function source(file){if(!cache.has(file)){if(!fs.existsSync(file)){errors.push("missing source "+file);return "";}cache.set(file,fs.readFileSync(file,"utf8"));}return cache.get(file);}
function validLine(file,line){const s=source(file);const lines=s.split(/\r?\n/);if(!Number.isInteger(line)||line<1||line>lines.length){errors.push("invalid source line "+file+":"+line);return "";}return lines[line-1];}
for(const row of key.keys){
 if(!row.key||!Array.isArray(row.operations)||!Array.isArray(row.sourceFiles)||!Array.isArray(row.lifecycleEvidence))errors.push("malformed key row "+row.key);
 for(const op of row.operations){const line=validLine(op.file,op.line);if(!line.includes(op.operation+"(")&&!line.includes(op.operation+" (")){const window=source(op.file).split(/\r?\n/).slice(op.line-1,op.line+5).join(" ");if(!window.includes(op.operation+"(")&&!window.includes(op.operation+" ("))errors.push("storage operation not found "+op.file+":"+op.line);}}
 for(const ev of row.lifecycleEvidence){const s=source(ev.file),lines=s.split(/\r?\n/);if(!s||ev.start<1||ev.end<ev.start||ev.end>lines.length)errors.push("invalid lifecycle span "+ev.file+":"+ev.start);else{const span=lines.slice(ev.start-1,ev.end).join("\n");if(!span.includes(ev.function)&&ev.function!=="<anonymous>")errors.push("lifecycle function name absent from span "+ev.file+":"+ev.function);if(!span.includes(row.key))errors.push("key evidence absent from lifecycle span "+ev.file+":"+ev.function+" -> "+row.key);}}
}
for(const g of glob.globals){for(const x of [...g.assignments,...g.references]){const line=validLine(x.file,x.line);if(!line.includes(x.name)&&!line.includes('["'+x.name+'"]')&&!line.includes("['"+x.name+"']"))errors.push("global property not present at source line "+x.file+":"+x.line);}}
for(const e of evt.events){for(const x of [...e.listenerSources,...e.dispatchSources,...e.constructionSources])validLine(x.file,x.line);}
const summary={independentSourceCheck:errors.length?"FAIL":"PASS",keyRows:key.keys.length,globalProperties:glob.globals.length,eventNames:evt.events.length,sourceFilesChecked:cache.size,errors:errors.length,semanticSignoff:false};
console.log(JSON.stringify({...summary,firstErrors:errors.slice(0,30)},null,2));
if(errors.length)process.exitCode=1;
