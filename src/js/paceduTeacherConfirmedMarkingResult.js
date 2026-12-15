'use strict';

/**
 * PacEdu teacher-confirmed marking calculation.
 *
 * This module calculates results only after an authorised teacher has
 * confirmed every criterion. It does not read camera images, OCR, assign
 * marks, infer grades, or replace server-side authorisation.
 */
const NON_SCORE_STATUSES = new Set([
  'NOT_SUBMITTED',
  'ABSENT',
  'PENDING_MARKING',
  'SCHOOL_CLOSED',
  'NOT_APPLICABLE'
]);

function calculateTeacherConfirmedResult(record) {
  if (!record || typeof record !== 'object') {
    throw new TypeError('A marking record is required.');
  }

  const status = String(record.status || '').toUpperCase();
  if (NON_SCORE_STATUSES.has(status)) {
    return { status, percentage: null, awardedMarks: null, availableMarks: null };
  }
  if (status !== 'MARKED') {
    throw new Error('Unsupported marking status.');
  }

  const required = ['learnerId', 'worksheetId', 'subject', 'academicYear', 'teacherId'];
  for (const field of required) {
    if (typeof record[field] !== 'string' || !record[field].trim()) {
      throw new Error('Missing required marking identity: ' + field);
    }
  }
  if (record.teacherApproved !== true) {
    throw new Error('Only teacher-approved marking can be calculated.');
  }
  if (!Array.isArray(record.criteria) || record.criteria.length === 0) {
    throw new Error('At least one marked criterion is required.');
  }

  let awardedMarks = 0;
  let availableMarks = 0;
  for (const criterion of record.criteria) {
    if (!criterion || criterion.teacherMarked !== true) {
      throw new Error('Every criterion must be marked by the teacher.');
    }
    const awarded = criterion.awardedMarks;
    const available = criterion.availableMarks;
    if (!Number.isFinite(awarded) || !Number.isFinite(available) ||
        available <= 0 || awarded < 0 || awarded > available) {
      throw new RangeError('Criterion marks must be valid and within the available marks.');
    }
    awardedMarks += awarded;
    availableMarks += available;
  }

  return {
    status: 'MARKED',
    learnerId: record.learnerId,
    worksheetId: record.worksheetId,
    subject: record.subject,
    academicYear: record.academicYear,
    teacherId: record.teacherId,
    awardedMarks,
    availableMarks,
    percentage: Math.round((awardedMarks / availableMarks) * 10000) / 100,
    grade: null,
    gradeStatus: 'GRADE_SCALE_NOT_CONFIGURED',
    teacherApproved: true
  };
}

module.exports = { calculateTeacherConfirmedResult };
