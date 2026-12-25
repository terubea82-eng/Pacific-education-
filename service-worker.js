/* PACIFIC EDUCATION — PERFORMANCE/OFFLINE SERVICE WORKER */
"use strict";

const CACHE_NAME="pacific-education-shell-v44";
const ENTRY="/Pacific-education-/src/index.html";
const CACHE_STATUS_MESSAGE="PACIFIC_CACHE_STATUS";
const NAVIGATION_TIMEOUT_MS=6000;
const RUNTIME_REPAIR="/Pacific-education-/src/js/pacificEducationPilotRuntimeRepair.js";
const FRONT_PAGE_REPAIR="/Pacific-education-/src/js/pacificEducationFrontPageRepair.js";

const CORE_ASSETS=[
  "/Pacific-education-/js/pacificEducationCore.js",
  "/Pacific-education-/src/js/pacificEducationSpeechVoice.js",
  "/Pacific-education-/src/js/pacificEducationPWAInstall.js",
  "/Pacific-education-/src/js/pacificEducationVoiceNextDirective.js",
  "/Pacific-education-/src/js/pacificEducationUniversalButtonVoice.js",
  "/Pacific-education-/src/js/pacificEducationAccessibilityRuntime.js",
  "/Pacific-education-/src/js/pacificEducationOfflineRuntime.js",
  "/Pacific-education-/src/js/pacificEducationOfflineSyncController.js",
  "/Pacific-education-/src/js/pacificEducationEvidenceStore.js?v=20261223-quarantine-idempotent-v3",
  "/Pacific-education-/src/js/pacificEducationTeacherReviewSubmission.js?v=20261223-teacher-review-events-v1",
  "/Pacific-education-/src/js/pacificEducationEvidenceMigration.js?v=20261223-runtime-evidence-v1",
  "/Pacific-education-/src/js/pacificEducationEvidenceRuntime.js?v=20261223-runtime-evidence-v2",
  "/Pacific-education-/src/js/pacificEducationEvidenceAdapter.js?v=20261225-teacher-manual-canonical-v2",
  "/Pacific-education-/src/js/pacificEducationTeacherCanonicalInbox.js?v=20261223-canonical-teacher-inbox-v1",
  "/Pacific-education-/src/js/pacificEducationTeacherReviewQueue.js?v=20261023-evidence-based-ability-v1",
  "/Pacific-education-/src/js/pacificEducationTeacherQuickManualAnswer.js?v=20261225-canonical-submit-v2",
  "/Pacific-education-/src/js/pacificEducationTermBaselineAssessment.js?v=20261223-canonical-baseline-v1",
  "/Pacific-education-/src/js/pacificEducationLearnerEvidenceSubmission.js?v=20261223-role-evidence-mirrors-v2",
  "/Pacific-education-/src/js/pacificEducationLearnerActivityRuntime.js?v=20261223-learner-evidence-commit-v3",
  "/Pacific-education-/src/js/pacificEducationCameraEvidence.js?v=20261223-canonical-camera-evidence-v1",
  "/Pacific-education-/src/js/pacificEducationConnectivity.js",
  "/Pacific-education-/src/js/pacificEducationPerformanceMonitor.js",
  "/Pacific-education-/src/js/pacificEducationPilotRuntimeRepair.js",
  "/Pacific-education-/src/js/pacificEducationFrontPageRepair.js",
  "/Pacific-education-/src/business-advertising.html",
  "/Pacific-education-/src/js/paceduBusinessAdvertising.js?v=20261026-business-advertising",
  "/Pacific-education-/js/pacificEducationAccessibilitySupport.js"
];

function isStatic(request){
  const d=request.destination;
  return d==="script"||d==="style"||d==="image"||d==="font"||d==="worker";
}

function fetchWithTimeout(request,timeoutMs){
  if(typeof AbortController==="undefined")return fetch(request,{cache:"no-store"});
  const controller=new AbortController();
  const timer=setTimeout(()=>controller.abort(),timeoutMs);
  return fetch(request,{cache:"no-store",signal:controller.signal}).finally(()=>clearTimeout(timer));
}

function injectRuntimeRepair(response){
  if(!response||!response.ok)return response;
  const type=response.headers.get("content-type")||"";
  if(type.indexOf("text/html")===-1)return response;
  return response.text().then(function(html){
    const tags=[];
    if(html.indexOf("pacificEducationPilotRuntimeRepair.js")===-1)tags.push('<script src="../src/js/pacificEducationPilotRuntimeRepair.js" defer></script>');
    if(html.indexOf("pacificEducationFrontPageRepair.js")===-1)tags.push('<script src="../src/js/pacificEducationFrontPageRepair.js" defer></script>');
    if(!tags.length)return new Response(html,{status:response.status,statusText:response.statusText,headers:response.headers});
    const updated=html.indexOf("</head>")>=0?html.replace("</head>",tags.join("")+"</head>"):html+tags.join("");
    const headers=new Headers(response.headers);
    headers.delete("content-length");
    return new Response(updated,{status:response.status,statusText:response.statusText,headers:headers});
  }).catch(function(){return response;});
}

self.addEventListener("install",event=>{
  event.waitUntil((async function(){
    const urls=[ENTRY].concat(CORE_ASSETS);
    const cache=await caches.open(CACHE_NAME);
    try{
      /* A shell is usable only when every required entry/core asset has been
         fetched successfully. Never activate a partial cache over a working
         previous version. */
      const responses=await Promise.all(urls.map(async function(url){
        const response=await fetch(url,{cache:"no-store"});
        if(!response||!response.ok)throw new Error("PACEDU_CORE_ASSET_PRECACHE_FAILED:"+url);
        const contentType=(response.headers.get("content-type")||"").split(";")[0].trim().toLowerCase();
        const path=new URL(url,self.location.origin).pathname.toLowerCase();
        const isHtml=path.endsWith(".html");
        const isScript=path.endsWith(".js");
        const validHtml=contentType==="text/html";
        const validScript=contentType==="text/javascript"||contentType==="application/javascript"||contentType==="text/ecmascript"||contentType==="application/ecmascript";
        if((isHtml&&!validHtml)||(isScript&&!validScript))throw new Error("PACEDU_CORE_ASSET_CONTENT_TYPE_INVALID:"+url+":"+contentType);
        return {url:url,response:response};
      }));
      await Promise.all(responses.map(function(item){
        return cache.put(new Request(item.url),item.response);
      }));
      await self.skipWaiting();
    }catch(error){
      await caches.delete(CACHE_NAME);
      throw error;
    }
  })());
});

self.addEventListener("message",event=>{
  if(event.data&&event.data.type===CACHE_STATUS_MESSAGE){
    event.waitUntil(caches.open(CACHE_NAME).then(function(cache){return cache.keys();}).then(function(keys){
      var urls=keys.map(function(request){var cachedUrl=new URL(request.url);return cachedUrl.pathname+cachedUrl.search;});
      if(event.ports&&event.ports[0])event.ports[0].postMessage({cacheName:CACHE_NAME,entryCached:urls.indexOf(ENTRY)>=0,coreCached:CORE_ASSETS.map(function(url){var assetUrl=new URL(url,self.location.origin);return {url:url,cached:urls.indexOf(assetUrl.pathname+assetUrl.search)>=0};}),cachedCount:urls.length});
    }));
  }
});

self.addEventListener("activate",event=>{
  event.waitUntil(
    caches.keys().then(keys=>Promise.all(
      keys.filter(k=>k.indexOf("pacific-education-shell-")===0&&k!==CACHE_NAME)
        .map(k=>caches.delete(k))
    )).then(()=>self.clients.claim())
  );
});

self.addEventListener("fetch",event=>{
  const request=event.request;
  if(request.method!=="GET")return;

  const url=new URL(request.url);
  if(url.origin!==self.location.origin)return;

  if(request.mode==="navigate"||request.destination==="document"){
    /* Cache each HTML route under its own path. A secondary page must never
       overwrite the offline app entry in ENTRY. Query parameters are excluded
       so stateful entry URLs share the stable HTML shell without storing state. */
    const navigationCacheKey=new Request(url.origin+url.pathname,{method:"GET"});
    const appRoot=ENTRY.replace(/src\/index\.html$/,"");
    const isAppEntry=url.pathname===ENTRY||url.pathname===appRoot||url.pathname===appRoot+"index.html";
    function offlineNavigationResponse(fallbackResponse){
      return caches.match(navigationCacheKey).then(function(cached){
        if(cached)return cached;
        if(isAppEntry){
          return caches.match(ENTRY).then(function(entry){
            return entry||fallbackResponse||new Response("Pacific Education is offline or the connection is taking too long.",{status:503,headers:{"Content-Type":"text/plain; charset=utf-8"}});
          });
        }
        return fallbackResponse||new Response("This Pacific Education page is not cached for offline use. Connect to the internet and open it once.",{status:503,headers:{"Content-Type":"text/plain; charset=utf-8"}});
      }).catch(function(){
        return fallbackResponse||new Response("Pacific Education is offline or the connection is taking too long.",{status:503,headers:{"Content-Type":"text/plain; charset=utf-8"}});
      });
    }
    const forceFreshNavigation=url.searchParams.has("pacedu_refresh");
    event.respondWith(
      fetchWithTimeout(request,forceFreshNavigation?20000:NAVIGATION_TIMEOUT_MS).then(response=>{
        if(!response.ok){
          return offlineNavigationResponse(response);
        }
        return injectRuntimeRepair(response).then(function(repaired){
          const copy=repaired.clone();
          caches.open(CACHE_NAME).then(cache=>cache.put(navigationCacheKey,copy)).catch(()=>{});
          return repaired;
        });
      }).catch(function(){
        return offlineNavigationResponse(null);
      })
    );
    return;
  }

  if(isStatic(request)){
    /* Network-first makes Refresh Now load the latest JavaScript and styles
       immediately; the saved copy remains available when the device is offline. */
    const cacheKey=new Request(url.origin+url.pathname+url.search,{method:"GET"});
    event.respondWith(
      caches.match(cacheKey).then(cached=>{
        return fetch(request,{cache:"no-store"}).then(response=>{
          if(response.ok){
            caches.open(CACHE_NAME).then(cache=>cache.put(cacheKey,response.clone()));
          }
          return response;
        }).catch(function(){
          return cached||new Response("Pacific Education asset unavailable while offline.",{status:503,headers:{"Content-Type":"text/plain; charset=utf-8"}});
        });
      })
    );
  }
});
