'use strict';

const { calculateTeacherConfirmedResult } = require('./paceduTeacherConfirmedMarkingResult');
const { makeEvidenceLinkedFeedback } = require('./paceduEvidenceLinkedReportFeedback');

/**
 * Connects the teacher-confirmed examination result to the evidence-linked
 * feedback draft. This is a pure adapter, not a UI, database writer or
 * authorization boundary. The caller must supply authenticated teacher
 * identity and persist the resulting audit record through an approved backend.
 */
function buildTeacherApprovedExaminationFeedback(record) {
  if (!record || typeof record !== 'object') throw new TypeError('An examination marking record is required.');
  if (!Array.isArray(record.questions) || record.questions.length === 0) {
    throw new Error('Question-level marking evidence is required.');
  }

  const seenQuestions = new Set();
  const criteria = record.questions.map((question) => {
    if (!question || question.teacherMarked !== true || question.evidenceVerified !== true) {
      throw new Error('Every question must be teacher-marked and evidence-verified.');
    }
    if (typeof question.questionId !== 'string' || !question.questionId.trim() ||
        seenQuestions.has(question.questionId)) {
      throw new Error('Every question must have a unique question ID.');
    }
    seenQuestions.add(question.questionId);
    return {
      criterionId: question.criterionId,
      teacherMarked: true,
      awardedMarks: question.awardedMarks,
      availableMarks: question.availableMarks
    };
  });

  const result = calculateTeacherConfirmedResult({
    status: record.status,
    learnerId: record.learnerId,
    worksheetId: record.worksheetId,
    subject: record.subject,
    academicYear: record.academicYear,
    teacherId: record.teacherId,
    teacherApproved: record.teacherApproved,
    criteria
  });

  if (result.status !== 'MARKED') {
    return {
      result,
      feedback: { status: result.status, publishable: false, comments: [], improvementPlan: [] }
    };
  }

  const feedback = makeEvidenceLinkedFeedback(record);
  return {
    result: {
      ...result,
      examinationId: record.examinationId,
      questionCount: record.questions.length
    },
    feedback
  };
}

module.exports = { buildTeacherApprovedExaminationFeedback };
