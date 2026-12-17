const test = require("node:test");
const assert = require("node:assert/strict");
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const { chromium } = require("playwright");

test("backup controls fail closed when production authorization is disabled", async () => {
  const page = await openPage({ productionIntegrationEnabled: false, prototypeOnly: true });
  try {
    assert.equal(await page.locator("button").count(), 0);
    assert.match(await page.locator("[role=status]").innerText(), /authorization is not available/i);
  } finally { await page.context().browser().close(); }
});

test("authorized backup control exports only the server-authorized evidence keys", async () => {
  const page = await openPage({
    productionIntegrationEnabled: true,
    prototypeOnly: false,
    authorization: { authorized: true, scopes: ["evidence:backup"], keys: ["allowedEvidence"] }
  });
  try {
    await page.evaluate(() => localStorage.setItem("allowedEvidence", JSON.stringify([{ id: "approved-record" }])));
    const downloadPromise = page.waitForEvent("download");
    await page.getByRole("button", { name: "Export evidence backup" }).click();
    const download = await downloadPromise;
    const filePath = await download.path();
    const backup = JSON.parse(fs.readFileSync(filePath, "utf8"));
    assert.deepEqual(backup.records.map((record) => record.key), ["allowedEvidence"]);
    assert.equal(JSON.parse(backup.records[0].raw)[0].id, "approved-record");
  } finally { await page.context().browser().close(); }
});

test("restore rejects a backup containing keys outside the authorized allowlist", async () => {
  const page = await openPage({
    productionIntegrationEnabled: true,
    prototypeOnly: false,
    authorizeEvidenceBackup: async () => ({
      authorized: true, scopes: ["evidence:backup"], keys: ["allowedEvidence"]
    })
  });
  try {
    page.on("dialog", (dialog) => dialog.accept());
    const backup = {
      format: "pacedu-evidence-backup", version: 1,
      records: [{ key: "unapprovedEvidence", kind: "array", raw: "[]", checksum: "00000000" }]
    };
    await page.locator('input[type="file"]').setInputFiles({
      name: "untrusted.json", mimeType: "application/json",
      buffer: Buffer.from(JSON.stringify(backup))
    });
    await page.waitForFunction(() => document.querySelector('[role="status"]').textContent.includes("EVIDENCE_BACKUP_CONTAINS_UNAUTHORIZED_KEYS"));
    assert.equal(await page.evaluate(() => localStorage.getItem("unapprovedEvidence")), null);
  } finally { await page.context().browser().close(); }
});

test("backup export rechecks authorization at the moment of use", async () => {
  const page = await openPage({
    productionIntegrationEnabled: true,
    prototypeOnly: false,
    authorization: { authorized: true, scopes: ["evidence:backup"], keys: ["allowedEvidence"] }, recheckDenies: true
  });
  try {
    await page.getByRole("button", { name: "Export evidence backup" }).click();
    await page.waitForFunction(() => document.querySelector('[role="status"]').textContent.includes("Backup could not be created"));
    assert.equal(await page.locator("a[download]").count(), 0);
  } finally { await page.context().browser().close(); }
});

async function openPage(firebaseConfig) {
  const server = http.createServer((request, response) => {
    if (request.url === "/store.js") {
      response.writeHead(200, { "content-type": "text/javascript" });
      response.end(fs.readFileSync(path.join(process.cwd(), "src/js/paceduEvidenceStore.js")));
    } else if (request.url === "/controls.js") {
      response.writeHead(200, { "content-type": "text/javascript" });
      response.end(fs.readFileSync(path.join(process.cwd(), "src/js/paceduEvidenceBackupControls.js")));
    } else {
      response.writeHead(200, { "content-type": "text/html" });
      response.end("<!doctype html><meta charset=utf-8><main id='panel'></main><script src='/store.js'></script><script src='/controls.js'></script><script>PacEduEvidenceBackupControls.mount(document.getElementById('panel'))</script>");
    }
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const browser = await chromium.launch({ headless: true, args: ["--no-sandbox"] });
  const page = await browser.newPage({ acceptDownloads: true });
  await page.addInitScript((config) => {
    window.__authCalls = 0;
    window.PacificEducationFirebase = {
      productionIntegrationEnabled: config.productionIntegrationEnabled,
      prototypeOnly: config.prototypeOnly,
      authorizeEvidenceBackup: async () => {
        window.__authCalls += 1;
        if (config.recheckDenies && window.__authCalls > 1) return { authorized: false, scopes: [], keys: [] };
        return config.authorization || { authorized: false, scopes: [], keys: [] };
      }
    };
  }, firebaseConfig);
  page.once("close", () => server.close());
  page.__testBrowser = browser;
  // Close the context browser through the page's owning browser in test cleanup.
  await page.goto("http://127.0.0.1:" + server.address().port);
  return page;
}
