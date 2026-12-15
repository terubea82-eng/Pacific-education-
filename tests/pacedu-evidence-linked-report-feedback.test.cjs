'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { makeEvidenceLinkedFeedback, reviewFeedbackDraft } = require('../src/js/paceduEvidenceLinkedReportFeedback');

const base = {
  status: 'MARKED', learnerId: 'learner-1', examinationId: 'exam-1',
  subject: 'Mathematics', academicYear: '2026', teacherId: 'teacher-marker-1',
  teacherApproved: true,
  questions: [{
    questionId: 'q-division-1', questionNumber: 1, criterionId: 'division-method',
    curriculumOutcomeId: 'outcome-division-01', curriculumVerificationStatus: 'SOURCE_VERIFIED',
    awardedMarks: 2, availableMarks: 5, teacherMarked: true, evidenceVerified: true,
    teacherObservation: 'The learner selected the correct operation but did not complete all division steps.',
    teacherNextStep: 'Model division with counters, then practise guided examples.',
    verifiedImprovementActivities: [{
      activityId: 'activity-division-01', title: 'Guided division with counters',
      curriculumOutcomeId: 'outcome-division-01', verificationStatus: 'SOURCE_VERIFIED', sequence: 1
    }]
  }]
};

test('creates comments tied to exact marked question and verified outcome', () => {
  const draft = makeEvidenceLinkedFeedback(base);
  assert.equal(draft.publishable, false);
  assert.equal(draft.comments[0].questionId, 'q-division-1');
  assert.equal(draft.comments[0].awardedMarks, 2);
  assert.match(draft.comments[0].draftComment, /not yet fully demonstrated/);
  assert.equal(draft.improvementPlan[0].activityId, 'activity-division-01');
});

test('does not make a deficit comment for a full-mark response', () => {
  const draft = makeEvidenceLinkedFeedback({ ...base, questions: [{
    ...base.questions[0], awardedMarks: 5
  }] });
  assert.match(draft.comments[0].draftComment, /demonstrated the assessed skill/);
  assert.equal(draft.improvementPlan.length, 0);
});

test('returns no comments for absent or pending marking', () => {
  for (const status of ['ABSENT', 'PENDING_MARKING', 'NOT_SUBMITTED', 'SCAN_UNCLEAR']) {
    const result = makeEvidenceLinkedFeedback({ status });
    assert.equal(result.publishable, false);
    assert.equal(result.comments.length, 0);
  }
});

test('rejects unapproved marking, unverified evidence and unverified outcomes', () => {
  assert.throws(() => makeEvidenceLinkedFeedback({ ...base, teacherApproved: false }), /teacher-approved/);
  assert.throws(() => makeEvidenceLinkedFeedback({ ...base, questions: [{ ...base.questions[0], evidenceVerified: false }] }), /verified evidence/);
  assert.throws(() => makeEvidenceLinkedFeedback({ ...base, questions: [{ ...base.questions[0], curriculumVerificationStatus: 'PENDING_TEACHER_REVIEW' }] }), /unverified curriculum/);
});

test('rejects improvement activities mapped to a different outcome', () => {
  assert.throws(() => makeEvidenceLinkedFeedback({ ...base, questions: [{
    ...base.questions[0], verifiedImprovementActivities: [{
      activityId: 'wrong', title: 'Wrong outcome activity',
      curriculumOutcomeId: 'another-outcome', verificationStatus: 'SOURCE_VERIFIED'
    }]
  }] }), /same curriculum outcome/);
});

test('requires teacher action when no verified improvement activity exists', () => {
  const draft = makeEvidenceLinkedFeedback({ ...base, questions: [{
    ...base.questions[0], verifiedImprovementActivities: []
  }] });
  assert.equal(draft.improvementPlan[0].status, 'TEACHER_ACTION_REQUIRED');
  assert.equal(draft.improvementPlan[0].activityId, null);
});

test('client review requests never authorize publication without a trusted server', () => {
  const draft = makeEvidenceLinkedFeedback(base);
  const approved = reviewFeedbackDraft(draft, { action: 'APPROVE', teacherId: 'teacher-reviewer', reviewedAt: '2026-12-15T21:00:00+12:00' });
  assert.equal(approved.publishable, false);
  assert.equal(approved.status, 'APPROVAL_REQUESTED_PENDING_SERVER_AUTHORIZATION');
  assert.equal(approved.teacherApproval, null);
  assert.equal(approved.reviewRequest.claimedTeacherId, 'teacher-reviewer');
  const edited = reviewFeedbackDraft(draft, {
    action: 'EDIT', teacherId: 'teacher-reviewer', reviewedAt: '2026-12-15T21:00:00+12:00',
    comments: [{ ...draft.comments[0], draftComment: 'Teacher-edited comment.' }],
    improvementPlan: draft.improvementPlan
  });
  assert.equal(edited.comments[0].draftComment, 'Teacher-edited comment.');
  assert.equal(edited.publishable, false);
  assert.equal(edited.teacherApproval, null);
  assert.equal(edited.reviewRequest.action, 'EDIT');
});

test('rejected comments cannot be published', () => {
  const draft = makeEvidenceLinkedFeedback(base);
  const rejected = reviewFeedbackDraft(draft, {
    action: 'REJECT', teacherId: 'teacher-reviewer',
    reviewedAt: '2026-12-15T21:00:00+12:00', reason: 'Evidence needs correction.'
  });
  assert.equal(rejected.publishable, false);
  assert.equal(rejected.status, 'REJECTION_REQUESTED_PENDING_SERVER_AUTHORIZATION');
  assert.equal(rejected.teacherApproval, null);
  assert.equal(rejected.reviewRequest.reason, 'Evidence needs correction.');
});

test('rejects invalid marks and missing question-level evidence', () => {
  assert.throws(() => makeEvidenceLinkedFeedback({ ...base, questions: [] }), /Question-level/);
  assert.throws(() => makeEvidenceLinkedFeedback({ ...base, questions: [{
    ...base.questions[0], awardedMarks: 6
  }] }), /Question marks/);
});


test('browser review UI never trusts a client-global handler as secure approval', () => {
  const fs = require('node:fs');
  const path = require('node:path');
  const ui = fs.readFileSync(path.join(__dirname, '../src/js/paceduTeacherReportFeedbackReviewUI.js'), 'utf8');
  assert.doesNotMatch(ui, /PacEduTeacherReportFeedbackDecisionHandler/);
  assert.doesNotMatch(ui, /persisted\s*!==?\s*true|authorized\s*!==?\s*true/);
  assert.doesNotMatch(ui, /Teacher decision securely recorded/);
  assert.match(ui, /authenticated server-side teacher authorization and immutable audit storage are not connected/);
  assert.match(ui, /Edits are visible in this preview only/);
});

test('preserves a genuine 0 percent result as a marked learning gap with evidence-linked next steps', () => {
  const zero = makeEvidenceLinkedFeedback({ ...base, questions: [{
    ...base.questions[0], awardedMarks: 0, availableMarks: 5,
    teacherObservation: 'No correct division steps were shown in this response.',
    teacherNextStep: 'Begin with concrete sharing using counters and teacher modelling.'
  }] });
  assert.equal(zero.comments[0].awardedMarks, 0);
  assert.equal(zero.comments[0].availableMarks, 5);
  assert.match(zero.comments[0].draftComment, /not yet fully demonstrated/);
  assert.equal(zero.improvementPlan[0].activityId, 'activity-division-01');
  assert.equal(zero.publishable, false);
});

test('rejects duplicate question IDs even when feedback builder is called directly', () => {
  assert.throws(() => makeEvidenceLinkedFeedback({
    ...base, questions: [base.questions[0], { ...base.questions[0] }]
  }), /Question IDs must be unique/);
});

test('review UI labels every decision as an unsaved request', () => {
  const fs = require('node:fs');
  const path = require('node:path');
  const ui = fs.readFileSync(path.join(__dirname, '../src/js/paceduTeacherReportFeedbackReviewUI.js'), 'utf8');
  assert.match(ui, /Request approval \(not saved\)/);
  assert.match(ui, /Request rejection \(not saved\)/);
  assert.match(ui, /Final approval and rejection are unavailable/);
});
