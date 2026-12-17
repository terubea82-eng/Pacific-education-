/*
 * PacEdu Evidence Backup Controls — Stage 818
 *
 * UI boundary only. It does not authenticate users or make localStorage private.
 * Controls remain disabled unless the Firebase service is production-enabled
 * and a server-verified authorization provider returns the explicit backup scope.
 * Never replace this check with localStorage role flags or a client-side password.
 */
(function (window, document) {
  "use strict";

  function element(tag, text) {
    var node = document.createElement(tag);
    if (text) node.textContent = text;
    return node;
  }

  function showUnavailable(container, message) {
    container.replaceChildren();
    container.hidden = false;
    var heading = element("h2", "PacEdu evidence backup");
    var status = element("p", message || "Secure backup authorization is not available. Backup and restore are disabled.");
    status.setAttribute("role", "status");
    container.appendChild(heading);
    container.appendChild(status);
    return { enabled: false, reason: message || "authorization-unavailable" };
  }

  async function mount(container) {
    if (!container || typeof container.replaceChildren !== "function") {
      throw new Error("PACEDU_BACKUP_CONTAINER_REQUIRED");
    }
    var firebase = window.PacificEducationFirebase;
    var store = window.PacEduEvidenceStore;
    if (!firebase || firebase.productionIntegrationEnabled !== true ||
        firebase.prototypeOnly === true ||
        typeof firebase.authorizeEvidenceBackup !== "function" ||
        !store || typeof store.exportEvidence !== "function" ||
        typeof store.restoreEvidence !== "function") {
      return showUnavailable(container);
    }

    var authorization;
    try {
      authorization = await firebase.authorizeEvidenceBackup();
    } catch (error) {
      return showUnavailable(container);
    }
    if (!authorization || authorization.authorized !== true ||
        !Array.isArray(authorization.scopes) ||
        authorization.scopes.indexOf("evidence:backup") < 0 ||
        !Array.isArray(authorization.keys) || authorization.keys.length === 0 ||
        authorization.keys.some(function (key) { return typeof key !== "string" || !key; }) ||
        new Set(authorization.keys).size !== authorization.keys.length) {
      return showUnavailable(container);
    }

    var keys = authorization.keys.slice();
    if (keys.length > 50) return showUnavailable(container);
    async function reauthorize() {
      var fresh = await firebase.authorizeEvidenceBackup();
      return !!fresh && fresh.authorized === true &&
        Array.isArray(fresh.scopes) && fresh.scopes.indexOf("evidence:backup") >= 0 &&
        Array.isArray(fresh.keys) && fresh.keys.length === keys.length &&
        new Set(fresh.keys).size === keys.length &&
        fresh.keys.every(function (key) { return keys.indexOf(key) >= 0; });
    }
    container.replaceChildren();
    container.hidden = false;
    var heading = element("h2", "PacEdu evidence backup");
    var warning = element("p", "Backup files may contain learner and teacher records. Save them only in a private, trusted location. Anyone with the file may be able to read its contents.");
    var exportButton = element("button", "Export evidence backup");
    exportButton.type = "button";
    var importLabel = element("label", "Restore from a PacEdu backup file");
    var fileInput = element("input");
    fileInput.type = "file";
    fileInput.accept = ".json,application/json";
    var status = element("p", "Secure authorization verified for this session.");
    status.setAttribute("role", "status");
    importLabel.appendChild(fileInput);
    container.appendChild(heading);
    container.appendChild(warning);
    container.appendChild(exportButton);
    container.appendChild(importLabel);
    container.appendChild(status);

    exportButton.addEventListener("click", async function () {
      exportButton.disabled = true;
      try {
        if (!await reauthorize()) throw new Error("PACEDU_BACKUP_AUTHORIZATION_EXPIRED");
        var backupText = await store.exportEvidence(keys);
        var blob = new Blob([backupText], { type: "application/json" });
        var url = URL.createObjectURL(blob);
        var link = element("a", "Download PacEdu evidence backup");
        link.href = url;
        link.download = "pacedu-evidence-backup-" + new Date().toISOString().replace(/[:.]/g, "-") + ".json";
        container.appendChild(link);
        link.click();
        link.remove();
        window.setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
        status.textContent = "Backup prepared. Keep the downloaded file private and verify that it is stored safely.";
      } catch (error) {
        status.textContent = "Backup could not be created. Your stored evidence was not intentionally changed.";
      } finally {
        exportButton.disabled = false;
      }
    });

    fileInput.addEventListener("change", async function () {
      var file = fileInput.files && fileInput.files[0];
      if (!file) return;
      if (file.size > 25 * 1024 * 1024) {
        status.textContent = "This backup is larger than the 25 MB safety limit.";
        fileInput.value = "";
        return;
      }
      if (!window.confirm("Restore this backup? Existing PacEdu records will not be overwritten. Conflicting records will be left unchanged. Only continue if you trust this file.")) {
        status.textContent = "Restore cancelled. Existing evidence was not changed.";
        fileInput.value = "";
        return;
      }
      try {
        if (!await reauthorize()) throw new Error("PACEDU_BACKUP_AUTHORIZATION_EXPIRED");
        var backupText = await file.text();
        var parsedBackup = JSON.parse(backupText);
        if (!parsedBackup || parsedBackup.format !== "pacedu-evidence-backup" ||
            parsedBackup.version !== 1 || !Array.isArray(parsedBackup.records) ||
            parsedBackup.records.some(function (record) {
              return !record || typeof record.key !== "string" || keys.indexOf(record.key) < 0;
            })) {
          throw new Error("EVIDENCE_BACKUP_CONTAINS_UNAUTHORIZED_KEYS");
        }
        var result = await store.restoreEvidence(backupText);
        status.textContent = "Restore finished. Restored: " + result.restored +
          "; already present: " + result.unchanged +
          "; conflicts left unchanged: " + result.conflicts.length +
          "; quarantined: " + result.quarantined + ".";
      } catch (error) {
        status.textContent = "Restore stopped safely: " + String(error && error.message || "backup validation failed") + ".";
      } finally {
        fileInput.value = "";
      }
    });

    return { enabled: true, keys: keys.length };
  }

  window.PacEduEvidenceBackupControls = Object.freeze({ mount: mount });
})(window, document);
