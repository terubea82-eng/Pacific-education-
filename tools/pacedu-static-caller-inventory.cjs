"use strict";

// Static source inventory only. This never opens browser storage or executes PacEdu code.
const fs = require("node:fs");
const path = require("node:path");
const cp = require("node:child_process");

const files = cp.execFileSync("git", ["ls-files", "-z"], { encoding: "utf8" })
  .split("\0").filter(Boolean)
  .filter(p => /\.(?:js|mjs|cjs|html|htm|ts|tsx|jsx)$/.test(p));
const rows = [];
const eventRows = [];
const aliasRows = [];
const globalRows = [];
const lifecycleRows = [];
const sourceExt = /\.(?:js|mjs|cjs|html|htm|ts|tsx|jsx)$/;

for (const file of files) {
  let text;
  try { text = fs.readFileSync(file, "utf8"); } catch (_) { continue; }
  if (text.includes("\0")) continue;
  const lines = text.split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const storage = /(?:window\s*\.\s*|global\s*\.\s*|globalThis\s*\.\s*)?(localStorage|sessionStorage)\s*\.\s*(getItem|setItem|removeItem|clear)\s*\(/g;
    let m;
    while ((m = storage.exec(line))) {
      const tail = line.slice(storage.lastIndex);
      const arg = (tail.match(/^\s*([^,)]{1,180})/) || [,""])[1].trim();
      const literals = [...arg.matchAll(/(["'`])([^"'`]{1,160})\1/g)].map(x => x[2]);
      rows.push({file,line:i+1,area:m[1],operation:m[2],argument:arg,keyLiterals:literals,dynamic:!literals.length || /\+|\$\{|\b(?:key|storageKey|storeKey)\b/.test(arg)});
    }
    if (/addEventListener\s*\(|\.on\s*\(/.test(line) && /["']/.test(line)) {
      const names=[...line.matchAll(/["']([A-Za-z][A-Za-z0-9:_-]{2,100})["']/g)].map(x=>x[1]).filter(x=>/Changed|Created|Completed|Updated|Submitted|Approved|Restored|Migrat|Progress|Review|Calendar|Evidence|Queue|Sync/i.test(x));
      for(const name of names) eventRows.push({file,line:i+1,kind:"listener-or-registration-candidate",name});
    }
    if (/dispatchEvent\s*\(|new\s+CustomEvent\s*\(/.test(line)) {
      const name=(line.match(/CustomEvent\s*\(\s*["']([^"']+)/)||[])[1];
      if(name)eventRows.push({file,line:i+1,kind:"dispatch-candidate",name});
    }
    if (/\b(?:localStorage|sessionStorage)\b/.test(line) && /\b(?:var|let|const)\s+\w+\s*=/.test(line) && !/\.\s*(?:getItem|setItem|removeItem|clear)\s*\(/.test(line)) {
      aliasRows.push({file,line:i+1,source:line.trim().slice(0,220)});
    }
    if (/window\s*\.\s*[A-Za-z_$][\w$]*\s*=/.test(line) && /(Calendar|Progress|Evidence|Submission|Review|Storage|Registry|Scheduler)/i.test(line)) {
      globalRows.push({file,line:i+1,source:line.trim().slice(0,220)});
    }
    if (/\b(?:reset|clearAll|clearQueue|clearCalendar|exportData|exportEvidence|exportMappings|exportReferences|backup|restore|migrat\w*)\s*[:=(]/i.test(line)) {
      lifecycleRows.push({file,line:i+1,source:line.trim().slice(0,220)});
    }
  }
}

const result = {
  scanner: "pacedu-static-caller-inventory-v1",
  mode: "static-source-only-no-runtime-storage-access",
  trackedSourceFilesScanned: files.length,
  storageCallSites: rows.length,
  storageCallSitesWithDynamicOrUnresolvedKey: rows.filter(x=>x.dynamic).length,
  eventCandidates: eventRows.length,
  storageAliasCandidates: aliasRows.length,
  globalOwnerCandidates: globalRows.length,
  lifecycleCandidates: lifecycleRows.length,
  storage: rows,
  events: eventRows,
  storageAliases: aliasRows,
  globals: globalRows,
  lifecycle: lifecycleRows
};
const output = process.argv[2] || "artifacts/pacedu-caller-matrix.json";
fs.mkdirSync(path.dirname(output), { recursive: true });
fs.writeFileSync(output, JSON.stringify(result, null, 2) + "\n");
console.log(JSON.stringify({
  scanner: result.scanner,
  trackedSourceFilesScanned: result.trackedSourceFilesScanned,
  storageCallSites: result.storageCallSites,
  unresolvedDynamicStorageKeys: result.storageCallSitesWithDynamicOrUnresolvedKey,
  eventCandidates: result.eventCandidates,
  storageAliasCandidates: result.storageAliasCandidates,
  globalOwnerCandidates: result.globalOwnerCandidates,
  lifecycleCandidates: result.lifecycleCandidates,
  output
}, null, 2));
