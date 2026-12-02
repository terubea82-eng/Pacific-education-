/* PacEdu Harvard referencing completion gate.
 * This validates structured worksheet metadata; it does not fabricate or verify sources.
 */
(function (global) {
  "use strict";
  function clean(value) { return typeof value === "string" && value.trim().length > 0; }
  function authorKey(value) {
    return String(value || "").trim().toLowerCase().replace(/\s+/g, " ");
  }
  function yearKey(value) {
    var text = String(value == null ? "" : value).trim().toLowerCase();
    var match = text.match(/\b(\d{4})\b/);
    if (match) return match[1];
    return /\bn\.d\.(?=$|\s|[,;])/.test(text) ? "n.d." : "";
  }
  function validate(record) {
    record = record || {};
    if (record.requiresResearch !== true) return { status: "NOT_REQUIRED", eligible: true, errors: [] };
    var errors = [];
    var teacher = record.teacherGuide || {};
    var example = record.learnerExample || {};
    var citations = Array.isArray(record.inTextCitations) ? record.inTextCitations : [];
    var references = Array.isArray(record.referenceList) ? record.referenceList : [];
    if (!clean(teacher.harvardGuidance)) errors.push("Teacher guide must explain Harvard author-date referencing.");
    if (!Array.isArray(teacher.references) || teacher.references.length === 0)
      errors.push("Teacher guide must list the verified sources used.");
    if (!clean(example.text) || !(/\([^()]*\b\d{4}\b[^()]*\)/i.test(example.text) ||
        /\([^()]*\bn\.d\.(?=\)|\s|,)[^()]*\)/i.test(example.text)))
      errors.push("Learner example must show an author-date in-text citation.");
    if (!clean(example.referenceListExample))
      errors.push("Learner example must model a matching reference-list entry.");
    if (citations.length === 0) errors.push("Research worksheet must record its in-text citations.");
    if (references.length === 0) errors.push("Research worksheet must provide a reference list.");
    citations.forEach(function (citation, index) {
      if (!citation || !clean(citation.author) || !yearKey(citation.year)) {
        errors.push("In-text citation " + (index + 1) + " needs an author/organisation and year.");
        return;
      }
      var author = authorKey(citation.author), year = yearKey(citation.year);
      var matching = references.some(function (ref) {
        return ref && authorKey(ref.author) === author && yearKey(ref.year) === year &&
          clean(ref.title) && (clean(ref.url) || clean(ref.publisher) || clean(ref.source));
      });
      if (!matching) errors.push("Citation " + citation.author + " (" + year + ") has no matching complete reference.");
    });
    references.forEach(function (ref, index) {
      if (!ref || !clean(ref.author) || !yearKey(ref.year) || !clean(ref.title) ||
          !(clean(ref.url) || clean(ref.publisher) || clean(ref.source))) {
        errors.push("Reference " + (index + 1) + " is missing author/organisation, year, title or publication/source details.");
      }
    });
    return { status: errors.length ? "HARVARD_REFERENCING_INCOMPLETE" : "HARVARD_REFERENCING_CHECKED",
      eligible: errors.length === 0, errors: errors };
  }
  global.PacEduHarvardReferencing = { validate: validate };
})(typeof window !== "undefined" ? window : globalThis);
