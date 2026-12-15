'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { buildTeacherApprovedExaminationFeedback } = require('../src/js/paceduExaminationFeedbackAdapter');

const question = {
  questionId: 'exam-q1', questionNumber: 1, criterionId: 'division-steps',
  curriculumOutcomeId: 'FJ-MATH-OUTCOME-01',
  curriculumVerificationStatus: 'SOURCE_VERIFIED',
  awardedMarks: 3, availableMarks: 5,
  teacherMarked: true, evidenceVerified: true,
  teacherObservation: 'The learner chose the correct operation but missed two division steps.',
  teacherNextStep: 'Use counters to model division, then complete guided examples.',
  verifiedImprovementActivities: [{
    activityId: 'division-practice-01', title: 'Guided division practice',
    curriculumOutcomeId: 'FJ-MATH-OUTCOME-01',
    verificationStatus: 'SOURCE_VERIFIED', sequence: 1
  }]
};
const base = {
  status: 'MARKED', learnerId: 'learner-1', worksheetId: 'worksheet-1',
  examinationId: 'exam-1', subject: 'Mathematics', academicYear: '2026',
  teacherId: 'teacher-1', teacherApproved: true, questions: [question]
};

test('integrates approved question marks with a non-publishable feedback draft', () => {
  const out = buildTeacherApprovedExaminationFeedback(base);
  assert.equal(out.result.awardedMarks, 3);
  assert.equal(out.result.availableMarks, 5);
  assert.equal(out.result.percentage, 60);
  assert.equal(out.result.examinationId, 'exam-1');
  assert.equal(out.feedback.comments[0].questionId, 'exam-q1');
  assert.equal(out.feedback.publishable, false);
});

test('does not generate feedback from unapproved or unverified question marking', () => {
  assert.throws(() => buildTeacherApprovedExaminationFeedback({ ...base, teacherApproved: false }), /teacher-approved/);
  assert.throws(() => buildTeacherApprovedExaminationFeedback({ ...base, questions: [{ ...question, evidenceVerified: false }] }), /evidence-verified/);
});

test('rejects duplicate question identifiers so evidence cannot be double counted', () => {
  assert.throws(() => buildTeacherApprovedExaminationFeedback({
    ...base, questions: [question, { ...question }]
  }), /unique question ID/);
});

test('non-score statuses never produce publishable comments', () => {
  const out = buildTeacherApprovedExaminationFeedback({ status: 'ABSENT', questions: [question] });
  assert.equal(out.result.percentage, null);
  assert.equal(out.feedback.publishable, false);
  assert.equal(out.feedback.comments.length, 0);
});
