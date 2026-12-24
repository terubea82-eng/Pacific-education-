const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");

const serviceWorker = fs.readFileSync("service-worker.js", "utf8");

test("service worker precaches the current accessibility runtime", () => {
  assert.match(serviceWorker, /CACHE_NAME="pacific-education-shell-v\d+"/);
  assert.match(serviceWorker, /pacificEducationAccessibilityRuntime\.js/);
});

test("service worker cache keys preserve asset version query strings", () => {
  assert.match(serviceWorker, /url\.origin\+url\.pathname\+url\.search/);
  assert.doesNotMatch(serviceWorker, /const cacheKey=new Request\(url\.origin\+url\.pathname,/);
});

test("navigation pages keep separate offline cache entries and preserve the app entry", () => {
  assert.ok(serviceWorker.includes("const navigationCacheKey=new Request(url.origin+url.pathname"));
  assert.ok(serviceWorker.includes("cache=>cache.put(navigationCacheKey,copy)"));
  assert.ok(serviceWorker.includes("caches.match(navigationCacheKey)"));
  assert.ok(serviceWorker.includes("if(isAppEntry)"));
  assert.ok(!serviceWorker.includes("cache.put(ENTRY,copy)"));
  assert.ok(serviceWorker.includes('"/Pacific-education-/src/business-advertising.html"'));
  assert.ok(serviceWorker.includes('"/Pacific-education-/src/js/paceduBusinessAdvertising.js?v=20261026-business-advertising"'));
});

test("cache status correctly reports versioned core assets", () => {
  assert.ok(serviceWorker.includes("return cachedUrl.pathname+cachedUrl.search;"));
  assert.ok(serviceWorker.includes("var assetUrl=new URL(url,self.location.origin);return {url:url,cached:urls.indexOf(assetUrl.pathname+assetUrl.search)>=0};"));
});


test("install rejects incomplete core precache and preserves the previous shell", () => {
  assert.match(serviceWorker, /if\(!response\|\|!response\.ok\)throw new Error\("PACEDU_CORE_ASSET_PRECACHE_FAILED:"\+url\)/);
  assert.match(serviceWorker, /await caches\.delete\(CACHE_NAME\);\s*throw error;/);
  assert.match(serviceWorker, /await self\.skipWaiting\(\);/);
  assert.ok(serviceWorker.indexOf("await Promise.all(responses.map") < serviceWorker.indexOf("await self.skipWaiting()"));
  assert.match(serviceWorker, /CACHE_NAME="pacific-education-shell-v43"/);
});


test("install rejects HTML fallback responses served for JavaScript core assets", () => {
  assert.match(serviceWorker, /const contentType=\(response\.headers\.get\("content-type"\)\|\|""\)\.split\(";"\)\[0\]\.trim\(\)\.toLowerCase\(\)/);
  assert.match(serviceWorker, /PACEDU_CORE_ASSET_CONTENT_TYPE_INVALID/);
  assert.match(serviceWorker, /const validHtml=contentType==="text\/html"/);
  assert.match(serviceWorker, /const validScript=contentType==="text\/javascript"\|\|contentType==="application\/javascript"/);
  assert.match(serviceWorker, /CACHE_NAME="pacific-education-shell-v43"/);
});
