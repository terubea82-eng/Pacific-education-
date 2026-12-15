'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { calculateTeacherConfirmedResult } = require('../src/js/paceduTeacherConfirmedMarkingResult');

const base = {
  status: 'MARKED',
  learnerId: 'learner-1',
  worksheetId: 'worksheet-1',
  subject: 'Mathematics',
  academicYear: '2026',
  teacherId: 'teacher-1',
  teacherApproved: true,
  criteria: [
    { awardedMarks: 0, availableMarks: 5, teacherMarked: true },
    { awardedMarks: 0, availableMarks: 5, teacherMarked: true }
  ]
};

test('records a genuine teacher-marked zero as 0 percent', () => {
  const result = calculateTeacherConfirmedResult(base);
  assert.equal(result.percentage, 0);
  assert.equal(result.awardedMarks, 0);
  assert.equal(result.status, 'MARKED');
});

test('does not turn unsubmitted or unmarked work into zero', () => {
  for (const status of ['NOT_SUBMITTED', 'ABSENT', 'PENDING_MARKING', 'SCHOOL_CLOSED', 'NOT_APPLICABLE']) {
    const result = calculateTeacherConfirmedResult({ status });
    assert.equal(result.percentage, null);
  }
});

test('calculates percentages from teacher-entered criterion marks', () => {
  const result = calculateTeacherConfirmedResult({
    ...base,
    criteria: [{ awardedMarks: 3, availableMarks: 4, teacherMarked: true }]
  });
  assert.equal(result.percentage, 75);
});

test('rejects marking not approved by a teacher', () => {
  assert.throws(() => calculateTeacherConfirmedResult({ ...base, teacherApproved: false }), /teacher-approved/);
});

test('rejects any criterion not marked by the teacher', () => {
  assert.throws(() => calculateTeacherConfirmedResult({
    ...base,
    criteria: [{ awardedMarks: 1, availableMarks: 2, teacherMarked: false }]
  }), /Every criterion/);
});

test('rejects invalid marks and missing learner identity', () => {
  assert.throws(() => calculateTeacherConfirmedResult({
    ...base,
    criteria: [{ awardedMarks: 3, availableMarks: 2, teacherMarked: true }]
  }), /valid and within/);
  assert.throws(() => calculateTeacherConfirmedResult({ ...base, learnerId: '' }), /identity/);
});

test('does not invent a grade when no approved grading scale is supplied', () => {
  const result = calculateTeacherConfirmedResult(base);
  assert.equal(result.grade, null);
  assert.equal(result.gradeStatus, 'GRADE_SCALE_NOT_CONFIGURED');
});
