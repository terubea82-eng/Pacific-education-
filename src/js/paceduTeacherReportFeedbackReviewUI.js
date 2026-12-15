/* PacEdu teacher review surface for evidence-linked report feedback.
 * Preview/edit UI only. It never persists approvals or issues reports.
 * A trusted server-side handler must be supplied before decisions can be final.
 */
(function (window, document) {
  "use strict";
  var ROOT_ID = "pacificEducationTeacherSubmissionQueue";
  var activeDraft = null;

  function el(tag, text) {
    var n = document.createElement(tag);
    if (text != null) n.textContent = String(text);
    return n;
  }
  function addField(parent, labelText, value, rows, onInput) {
    var label = el("label", labelText);
    label.style.cssText = "display:block;margin:10px 0;font-weight:600;";
    var input = rows > 1 ? el("textarea") : el("input");
    if (rows > 1) input.rows = rows;
    else input.type = "text";
    input.value = String(value == null ? "" : value);
    input.style.cssText = "display:block;width:100%;box-sizing:border-box;padding:9px;font:inherit;";
    input.addEventListener("input", function () { onInput(input.value); });
    label.appendChild(input);
    parent.appendChild(label);
    return input;
  }
  function render(draft) {
    var root = document.getElementById(ROOT_ID);
    if (!root) return { success: false, error: "Teacher review queue is not available." };
    if (!draft || draft.status !== "DRAFT_REQUIRES_TEACHER_REVIEW" ||
        draft.publishable !== false || !Array.isArray(draft.comments) ||
        !Array.isArray(draft.improvementPlan)) {
      return { success: false, error: "Only a non-publishable feedback draft can be reviewed." };
    }
    activeDraft = JSON.parse(JSON.stringify(draft));
    var panel = el("section");
    panel.id = "paceduEvidenceLinkedReportFeedbackReview";
    panel.style.cssText = "margin:16px 0;padding:14px;border:2px solid #9b7b35;border-radius:12px;";
    panel.setAttribute("aria-label", "Teacher review of PacEdu report comments and improvement plan");
    panel.appendChild(el("h3", "Examination report comments — teacher review"));
    panel.appendChild(el("p", "Check each comment against the learner's marked examination evidence. Edit, approve or reject the draft. This screen does not issue a report."));
    panel.appendChild(el("p", "Learner reference: " + (draft.learnerId || "missing") +
      " · Examination: " + (draft.examinationId || "missing") +
      " · Subject: " + (draft.subject || "missing")));
    var edits = [];
    draft.comments.forEach(function (comment, i) {
      var article = el("article");
      article.style.cssText = "border-top:1px solid #bbb;padding:10px 0;";
      article.appendChild(el("h4", "Question " + (comment.questionNumber || comment.questionId || (i + 1))));
      article.appendChild(el("p", "Marks: " + comment.awardedMarks + " / " + comment.availableMarks +
        " · Curriculum outcome: " + comment.curriculumOutcomeId));
      article.appendChild(el("p", "Evidence: " + comment.evidenceSummary));
      var current = { draftComment: comment.draftComment, suggestedNextStep: comment.suggestedNextStep };
      addField(article, "Teacher-edited report comment", current.draftComment, 3, function (v) { current.draftComment = v; });
      addField(article, "Teacher-edited next learning step", current.suggestedNextStep, 2, function (v) { current.suggestedNextStep = v; });
      edits.push({ original: comment, current: current });
      panel.appendChild(article);
    });
    var plan = el("div");
    plan.appendChild(el("h4", "Proposed improvement activities"));
    var planEdits = draft.improvementPlan.map(function (item, i) {
      var article = el("article");
      article.style.cssText = "border-top:1px solid #bbb;padding:10px 0;";
      article.appendChild(el("p", "Linked question: " + (item.questionNumber || item.questionId || (i + 1)) +
        " · Outcome: " + (item.curriculumOutcomeId || "not recorded") +
        " · Verification: " + (item.verificationStatus || item.status || "not recorded")));
      var current = { title: item.title, teacherInstructions: item.teacherInstructions || "" };
      addField(article, "Teacher-edited activity title", current.title, 1, function (v) { current.title = v; });
      addField(article, "Teacher instructions / support steps", current.teacherInstructions, 2, function (v) { current.teacherInstructions = v; });
      plan.appendChild(article);
      return { original: item, current: current };
    });
    panel.appendChild(plan);
    var rejectionReason = addField(panel, "Reason if rejecting this draft (required for rejection)", "", 2, function () {});
    var status = el("p", "Teacher decision has not been saved. A trusted server-side review service is required.");
    status.setAttribute("role", "status");
    status.setAttribute("aria-live", "polite");
    panel.appendChild(status);

    function send(action) {
      if (action === "REJECT" && !rejectionReason.value.trim()) {
        status.textContent = "Enter a reason before rejecting this draft. Nothing has been saved.";
        rejectionReason.focus();
        return;
      }
      var handler = window.PacEduTeacherReportFeedbackDecisionHandler;
      if (typeof handler !== "function") {
        status.textContent = "Not saved: secure teacher authorization and server-side audit storage are not connected. No report has been approved or issued.";
        return;
      }
      var comments = edits.map(function (entry) {
        return Object.assign({}, entry.original, entry.current);
      });
      var decision = {
        action: action,
        draft: activeDraft,
        comments: comments,
        improvementPlan: planEdits.map(function (entry) {
          return Object.assign({}, entry.original, entry.current);
        }),
        reason: rejectionReason.value.trim(),
        requestedAt: new Date().toISOString()
      };
      Promise.resolve(handler(decision)).then(function (result) {
        if (!result || result.persisted !== true || result.authorized !== true) {
          status.textContent = "Decision not confirmed by the secure review service. The report remains unpublished.";
          return;
        }
        status.textContent = "Teacher decision securely recorded. Report publication remains a separate authorized step.";
        panel.setAttribute("data-review-decision", action);
      }).catch(function () {
        status.textContent = "Secure review could not be completed. The report remains unpublished.";
      });
    }
    [["Save edits for teacher review", "EDIT"], ["Approve comments and plan", "APPROVE"], ["Reject draft", "REJECT"]].forEach(function (choice) {
      var button = el("button", choice[0]);
      button.type = "button";
      button.style.cssText = "min-height:44px;padding:9px 12px;margin:5px;";
      button.addEventListener("click", function () { send(choice[1]); });
      panel.appendChild(button);
    });
    var previous = document.getElementById("paceduEvidenceLinkedReportFeedbackReview");
    if (previous && previous.parentNode) previous.parentNode.removeChild(previous);
    root.appendChild(panel);
    return { success: true, rendered: true, publishable: false };
  }

  window.PacEduTeacherReportFeedbackReviewUI = Object.freeze({
    version: "1.0.0",
    render: render
  });
  document.addEventListener("paceduTeacherReportFeedbackDraftReady", function (event) {
    render(event.detail && event.detail.draft);
  });
})(window, document);
