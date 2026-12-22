/* PACIFIC EDUCATION — OFFLINE RUNTIME
 * Prototype only. Queue contains learning progress metadata only.
 * Never use this client queue as production authentication,
 * authorization, payment verification, or safeguarding storage.
 */
(function (window) {
  "use strict";

  var VERSION = "1.4.0";
  var QUEUE_KEY = "pacificEducationOfflineProgressQueue";
  var ALLOWED_TYPES = { progress: true, lesson_completion: true, "lesson-completed": true };
  var CONTEXT_FIELDS = [
    "learnerId", "classId", "subjectId", "term",
    "academicYear", "calendarVersion", "activityId", "eventId"
  ];

  function safeString(value, max) {
    if (typeof value !== "string") return null;
    var text = value.trim();
    if (!text || text.length > max || /[<>"'`\r\n]/.test(text)) return null;
    return text;
  }

  function safeDay(value) {
    var number = Number(value);
    return Number.isInteger(number) && number >= 1 && number <= 365 ? number : null;
  }

  function readQueue() {
    var raw;
    try {
      raw = localStorage.getItem(QUEUE_KEY);
    } catch (error) {
      return { success: false, reason: "STORAGE_READ_FAILED", items: [] };
    }
    if (raw === null) return { success: true, items: [] };
    try {
      var value = JSON.parse(raw);
      if (!Array.isArray(value)) {
        return { success: false, reason: "STORAGE_DATA_INVALID", items: [] };
      }
      for (var i = 0; i < value.length; i++) {
        var item = value[i];
        if (!item || typeof item !== "object" || Array.isArray(item) ||
            !ALLOWED_TYPES[item.type] ||
            safeString(item.lessonId, 128) !== item.lessonId ||
            safeDay(item.dayNumber) !== item.dayNumber ||
            typeof item.completed !== "boolean" ||
            typeof item.queuedAt !== "string" || !item.queuedAt || item.queuedAt.length > 64) {
          return { success: false, reason: "STORAGE_RECORD_INVALID", index: i, items: [] };
        }
        for (var j = 0; j < CONTEXT_FIELDS.length; j++) {
          var field = CONTEXT_FIELDS[j];
          if (item[field] !== undefined && item[field] !== null && item[field] !== "" &&
              safeString(item[field], 128) !== item[field]) {
            return { success: false, reason: "STORAGE_RECORD_INVALID", index: i, field: field, items: [] };
          }
        }
      }
      return { success: true, items: value };
    } catch (error) {
      return { success: false, reason: "STORAGE_DATA_INVALID", items: [] };
    }
  }

  function saveQueue(items) {
    var serialized;
    try {
      serialized = JSON.stringify(items);
      localStorage.setItem(QUEUE_KEY, serialized);
    } catch (error) {
      return { success: false, reason: "STORAGE_WRITE_FAILED" };
    }
    try {
      if (localStorage.getItem(QUEUE_KEY) !== serialized) {
        return { success: false, reason: "STORAGE_READBACK_FAILED" };
      }
    } catch (error) {
      return { success: false, reason: "STORAGE_READBACK_FAILED" };
    }
    return { success: true };
  }

  function eventIdentity(item) {
    if (item.eventId) return JSON.stringify(["event", item.eventId]);
    var context = [
      item.type || "",
      item.learnerId || "",
      item.classId || "",
      item.subjectId || "",
      item.term || "",
      item.academicYear || "",
      item.calendarVersion || "",
      item.activityId || "",
      item.lessonId || "",
      item.dayNumber
    ];
    return JSON.stringify(["legacy", context, Boolean(item.completed)]);
  }

  function eventPayloadIdentity(item) {
    var copy = {};
    Object.keys(item || {}).sort().forEach(function (key) {
      if (key !== "queuedAt") copy[key] = item[key];
    });
    return JSON.stringify(copy);
  }

  function queueProgress(input) {
    input = input && typeof input === "object" ? input : {};
    var type = safeString(input.type, 32) || "progress";
    var lessonId = safeString(input.lessonId, 128);
    var dayNumber = safeDay(input.dayNumber);
    if (!ALLOWED_TYPES[type] || !lessonId || dayNumber === null) {
      return { success: false, reason: "INVALID_PROTOTYPE_QUEUE_ITEM", prototype: true };
    }
    var eventId = safeString(input.eventId, 128);
    if (!eventId) {
      return { success: false, reason: "DURABLE_EVENT_ID_REQUIRED", queuePreserved: true, prototype: true };
    }

    var safe = {
      type: type,
      lessonId: lessonId,
      dayNumber: dayNumber,
      completed: Boolean(input.completed),
      queuedAt: new Date().toISOString()
    };

    for (var i = 0; i < CONTEXT_FIELDS.length; i++) {
      var field = CONTEXT_FIELDS[i];
      if (input[field] !== undefined && input[field] !== null && input[field] !== "") {
        var value = safeString(input[field], 128);
        if (!value) {
          return { success: false, reason: "INVALID_PROTOTYPE_QUEUE_ITEM", field: field, prototype: true };
        }
        safe[field] = value;
      }
    }

    var loaded = readQueue();
    if (!loaded.success) {
      return { success: false, reason: loaded.reason, prototype: true };
    }

    var duplicate = null;
    for (var q = 0; q < loaded.items.length; q++) {
      var existing = loaded.items[q];
      if (existing && eventIdentity(existing) === eventIdentity(safe)) {
        duplicate = existing;
        break;
      }
    }
    if (duplicate) {
      if (safe.eventId && eventPayloadIdentity(duplicate) !== eventPayloadIdentity(safe)) {
        return {
          success: false, reason: "EVENT_ID_CONFLICT",
          eventId: safe.eventId, queuePreserved: true, prototype: true
        };
      }
      return {
        success: true, queued: duplicate, duplicate: true,
        count: loaded.items.length, prototype: true
      };
    }

    var next = loaded.items.concat([safe]);
    var saved = saveQueue(next);
    if (!saved.success) {
      return { success: false, reason: saved.reason, queued: safe, prototype: true };
    }
    return {
      success: true, queued: safe, duplicate: false,
      count: next.length, prototype: true
    };
  }

  function getQueue() {
    var loaded = readQueue();
    return {
      success: loaded.success,
      reason: loaded.reason || null,
      items: loaded.items,
      count: loaded.items.length,
      prototype: true
    };
  }

  function getQueueStatus() {
    var result = getQueue();
    return {
      success: result.success,
      reason: result.reason,
      count: result.count,
      items: result.items.slice(),
      prototype: true
    };
  }

  function getQueueConflictCandidates() {
    var queue = getQueue();
    var seen = {};
    var duplicates = [];
    (queue.items || []).forEach(function (item) {
      var key = [
        item && item.type || "",
        item && item.learnerId || "",
        item && item.classId || "",
        item && item.subjectId || "",
        item && item.term || "",
        item && item.academicYear || "",
        item && item.calendarVersion || "",
        item && item.activityId || "",
        item && item.lessonId || "",
        item && item.dayNumber == null ? "" : item.dayNumber
      ].join("|");
      if (seen[key] && seen[key].completed !== item.completed) {
        duplicates.push({ key: key, requiresReview: true });
      } else if (!seen[key]) {
        seen[key] = item;
      }
    });
    return {
      success: queue.success,
      reason: queue.reason,
      count: duplicates.length,
      requiresManualReview: duplicates.length > 0,
      items: duplicates,
      prototype: true
    };
  }

  function clearQueue() {
    var result = saveQueue([]);
    return { success: result.success, reason: result.reason || null, prototype: true };
  }

  function registerServiceWorker() {
    if (!("serviceWorker" in navigator)) {
      return Promise.resolve({ registered: false, reason: "SERVICE_WORKER_UNAVAILABLE", prototype: true });
    }
    return navigator.serviceWorker.register("../service-worker.js").then(function (registration) {
      return { registered: true, scope: registration.scope, prototype: true };
    }).catch(function () {
      return { registered: false, reason: "SERVICE_WORKER_REGISTRATION_FAILED", prototype: true };
    });
  }

  function connection() {
    var value = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    return value ? {
      effectiveType: value.effectiveType || null,
      downlinkMbps: typeof value.downlink === "number" ? value.downlink : null,
      rttMs: typeof value.rtt === "number" ? value.rtt : null,
      saveData: value.saveData === true
    } : null;
  }

  function status() {
    var queue = getQueue();
    return {
      version: VERSION,
      online: navigator.onLine,
      queuedProgressCount: queue.count,
      queueReadable: queue.success,
      queueReadError: queue.reason,
      serviceWorkerSupported: "serviceWorker" in navigator,
      serviceWorkerControlled: !!(navigator.serviceWorker && navigator.serviceWorker.controller),
      connection: connection(),
      lowBandwidthFallback: true,
      queueContainsLessonMetadataOnly: true,
      clientCacheMustNotContainSecrets: true,
      productionApproved: false,
      realDeviceTestingRequired: true
    };
  }

  function listenConnectivity(callback) {
    if (typeof callback !== "function") return function () {};
    var handler = function () { callback(status()); };
    window.addEventListener("online", handler);
    window.addEventListener("offline", handler);
    var value = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    if (value && value.addEventListener) value.addEventListener("change", handler);
    return function () {
      window.removeEventListener("online", handler);
      window.removeEventListener("offline", handler);
      if (value && value.removeEventListener) value.removeEventListener("change", handler);
    };
  }

  window.PacificEducationOfflineRuntime = Object.freeze({
    name: "PacificEducationOfflineRuntime",
    version: VERSION,
    queueProgress: queueProgress,
    getQueue: getQueue,
    getQueueStatus: getQueueStatus,
    getQueueConflictCandidates: getQueueConflictCandidates,
    clearQueue: clearQueue,
    registerServiceWorker: registerServiceWorker,
    status: status,
    listenConnectivity: listenConnectivity
  });
})(window);
