'use strict';

/**
 * Evidence-linked report feedback drafts. Client-side review requests never authorize publication.
 * This module never reads scans/OCR, infers misconceptions, or selects
 * unverified curriculum activities. All evidence and activity mappings must
 * be supplied by the authorised marking workflow and reviewed by a teacher.
 */
const NON_FINAL_STATUSES = new Set([
  'NOT_SUBMITTED', 'ABSENT', 'PENDING_MARKING', 'SCHOOL_CLOSED',
  'NOT_APPLICABLE', 'SCAN_UNCLEAR', 'EVIDENCE_UNVERIFIED'
]);

function requiredText(value, field) {
  if (typeof value !== 'string' || !value.trim()) {
    throw new Error('Missing required feedback identity: ' + field);
  }
  return value.trim();
}

function makeEvidenceLinkedFeedback(record) {
  if (!record || typeof record !== 'object') throw new TypeError('A marked examination record is required.');
  const status = String(record.status || '').toUpperCase();
  if (NON_FINAL_STATUSES.has(status)) {
    return { status, publishable: false, comments: [], improvementPlan: [], reason: 'FINAL_TEACHER_MARKING_REQUIRED' };
  }
  if (status !== 'MARKED' || record.teacherApproved !== true) {
    throw new Error('Feedback requires teacher-approved final marking.');
  }

  const identity = {
    learnerId: requiredText(record.learnerId, 'learnerId'),
    examinationId: requiredText(record.examinationId, 'examinationId'),
    subject: requiredText(record.subject, 'subject'),
    academicYear: requiredText(record.academicYear, 'academicYear'),
    teacherId: requiredText(record.teacherId, 'teacherId')
  };
  if (!Array.isArray(record.questions) || record.questions.length === 0) {
    throw new Error('Question-level marked evidence is required.');
  }

  const comments = [];
  const improvementPlan = [];
  const seenQuestionIds = new Set();
  for (const q of record.questions) {
    if (!q || q.teacherMarked !== true || q.evidenceVerified !== true) {
      throw new Error('Every question must have teacher-marked, verified evidence.');
    }
    const questionId = requiredText(q.questionId, 'questionId');
    if (seenQuestionIds.has(questionId)) throw new Error('Question IDs must be unique in a feedback draft.');
    seenQuestionIds.add(questionId);
    const criterionId = requiredText(q.criterionId, 'criterionId');
    const outcomeId = requiredText(q.curriculumOutcomeId, 'curriculumOutcomeId');
    if (q.curriculumVerificationStatus !== 'SOURCE_VERIFIED') {
      throw new Error('Feedback cannot be linked to an unverified curriculum outcome.');
    }
    const awarded = q.awardedMarks;
    const available = q.availableMarks;
    if (!Number.isFinite(awarded) || !Number.isFinite(available) ||
        available <= 0 || awarded < 0 || awarded > available) {
      throw new RangeError('Question marks must be valid and within the available marks.');
    }
    const observation = requiredText(q.teacherObservation, 'teacherObservation');
    const nextStep = requiredText(q.teacherNextStep, 'teacherNextStep');
    const ref = {
      questionId, questionNumber: Number.isInteger(q.questionNumber) ? q.questionNumber : null,
      criterionId, curriculumOutcomeId: outcomeId,
      awardedMarks: awarded, availableMarks: available
    };
    comments.push({
      ...ref,
      evidenceSummary: observation,
      draftComment: awarded === available
        ? 'The learner demonstrated the assessed skill: ' + observation
        : 'The marked response shows that this skill is not yet fully demonstrated: ' + observation,
      suggestedNextStep: nextStep,
      status: 'DRAFT_REQUIRES_TEACHER_REVIEW'
    });

    if (awarded < available) {
      const activities = Array.isArray(q.verifiedImprovementActivities) ? q.verifiedImprovementActivities : [];
      for (const activity of activities) {
        if (!activity || activity.verificationStatus !== 'SOURCE_VERIFIED' ||
            activity.curriculumOutcomeId !== outcomeId ||
            typeof activity.activityId !== 'string' || !activity.activityId.trim() ||
            typeof activity.title !== 'string' || !activity.title.trim()) {
          throw new Error('Improvement activities must be verified and mapped to the same curriculum outcome.');
        }
        improvementPlan.push({
          ...ref, activityId: activity.activityId, title: activity.title,
          sequence: Number.isInteger(activity.sequence) ? activity.sequence : improvementPlan.length + 1,
          status: 'PROPOSED_REQUIRES_TEACHER_APPROVAL'
        });
      }
      if (!activities.length) {
        improvementPlan.push({
          ...ref, activityId: null, title: 'Teacher to assign a verified improvement activity',
          sequence: improvementPlan.length + 1, status: 'TEACHER_ACTION_REQUIRED'
        });
      }
    }
  }

  return {
    ...identity,
    status: 'DRAFT_REQUIRES_TEACHER_REVIEW',
    publishable: false,
    comments,
    improvementPlan,
    teacherApproval: null,
    policy: 'No report comment or improvement activity may be published until teacher approval.'
  };
}

function reviewFeedbackDraft(draft, decision) {
  if (!draft || draft.status !== 'DRAFT_REQUIRES_TEACHER_REVIEW' || draft.publishable !== false) {
    throw new Error('Only an unapproved feedback draft can be reviewed.');
  }
  if (!decision || !['APPROVE', 'EDIT', 'REJECT'].includes(decision.action)) {
    throw new Error('Teacher decision must be APPROVE, EDIT or REJECT.');
  }
  const teacherId = requiredText(decision.teacherId, 'reviewingTeacherId');
  const at = requiredText(decision.reviewedAt, 'reviewedAt');
  if (decision.action === 'REJECT') {
    return { ...draft, status: 'REJECTION_REQUESTED_PENDING_SERVER_AUTHORIZATION', publishable: false,
      teacherApproval: null,
      reviewRequest: { action: 'REJECT', claimedTeacherId: teacherId, requestedAt: at,
        reason: requiredText(decision.reason, 'rejectionReason') } };
  }
  const comments = decision.action === 'EDIT' ? decision.comments : draft.comments;
  const improvementPlan = decision.action === 'EDIT' ? decision.improvementPlan : draft.improvementPlan;
  if (!Array.isArray(comments) || !Array.isArray(improvementPlan)) {
    throw new Error('Edited comments and improvement plan must be supplied as arrays.');
  }
  return { ...draft, comments, improvementPlan,
    status: decision.action === 'APPROVE'
      ? 'APPROVAL_REQUESTED_PENDING_SERVER_AUTHORIZATION'
      : 'DRAFT_REQUIRES_TEACHER_REVIEW',
    publishable: false,
    teacherApproval: null,
    reviewRequest: { action: decision.action, claimedTeacherId: teacherId, requestedAt: at } };
}

module.exports = { makeEvidenceLinkedFeedback, reviewFeedbackDraft };
