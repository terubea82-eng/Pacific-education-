const test = require("node:test");
const assert = require("node:assert/strict");
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const { chromium } = require("playwright");

test("two real browser tabs preserve all concurrent evidence appends", async () => {
  const source = fs.readFileSync(path.join(process.cwd(), "src/js/paceduEvidenceStore.js"));
  const server = http.createServer((request, response) => {
    if (request.url === "/paceduEvidenceStore.js") {
      response.writeHead(200, { "content-type": "text/javascript; charset=utf-8" });
      response.end(source);
      return;
    }
    response.writeHead(200, { "content-type": "text/html; charset=utf-8" });
    response.end("<!doctype html><meta charset=utf-8><script src='/paceduEvidenceStore.js'></script>");
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const address = server.address();
  const origin = "http://127.0.0.1:" + address.port;
  let browser;
  try {
    browser = await chromium.launch({ headless: true, args: ["--no-sandbox"] });
    const context = await browser.newContext();
    const first = await context.newPage();
    const second = await context.newPage();
    await Promise.all([first.goto(origin), second.goto(origin)]);
    await first.evaluate(() => localStorage.clear());
    const appendBatch = (page, tab) => page.evaluate(async (tabName) => {
      if (!navigator.locks || typeof navigator.locks.request !== "function") {
        throw new Error("Web Locks API unavailable in browser test");
      }
      const store = window.PacEduEvidenceStore;
      await Promise.all(Array.from({ length: 60 }, (_, index) =>
        store.append("sharedEvidence", { id: tabName + "-" + index })));
    }, tab);
    await Promise.all([appendBatch(first, "tab-a"), appendBatch(second, "tab-b")]);
    const records = await first.evaluate(() => window.PacEduEvidenceStore.read("sharedEvidence"));
    assert.equal(records.length, 120);
    assert.equal(new Set(records.map((record) => record.id)).size, 120);
    assert.equal(records.filter((record) => record.id.startsWith("tab-a-")).length, 60);
    assert.equal(records.filter((record) => record.id.startsWith("tab-b-")).length, 60);
  } finally {
    if (browser) await browser.close();
    await new Promise((resolve) => server.close(resolve));
  }
});
