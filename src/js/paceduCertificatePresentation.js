'use strict';

/**
 * PacEdu certificate presentation policy.
 * Presentation-only: this module does not authenticate, issue, persist,
 * verify, sign, or authorize certificates. Call only with server-confirmed data.
 */
const TEMPLATES = Object.freeze([
  Object.freeze({ id: 'gold', label: 'Gold', visual: 'warm-gold' }),
  Object.freeze({ id: 'silver', label: 'Silver', visual: 'cool-silver' }),
  Object.freeze({ id: 'bronze', label: 'Bronze', visual: 'earth-bronze' }),
  Object.freeze({ id: 'copper', label: 'Copper', visual: 'soft-copper' })
]);

function requiredText(value, field) {
  if (typeof value !== 'string' || !value.trim()) {
    throw new Error('Missing certificate field: ' + field);
  }
  return value.trim();
}

// Stable template choice uses an opaque certificate seed only, never marks,
// grade, rank, ability, subscription, disability or school performance.
function selectCertificateTemplate(certificateSeed) {
  const seed = requiredText(certificateSeed, 'certificateSeed');
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i += 1) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return TEMPLATES[(hash >>> 0) % TEMPLATES.length];
}

function buildCertificatePresentation(record) {
  if (!record || typeof record !== 'object') throw new TypeError('A server-confirmed certificate record is required.');
  const learnerName = requiredText(record.learnerName, 'learnerName');
  const certificateSerial = requiredText(record.certificateSerial, 'certificateSerial');
  const issuedAt = requiredText(record.issuedAt, 'issuedAt');
  const institutionName = requiredText(record.institutionName, 'institutionName');
  const jurisdiction = requiredText(record.jurisdiction, 'jurisdiction');
  const academicPeriod = requiredText(record.academicPeriod, 'academicPeriod');
  const level = requiredText(record.level, 'level');
  if (record.serverConfirmed !== true || record.reportApproved !== true || record.issuanceAuthorized !== true) {
    throw new Error('Certificate presentation requires server-confirmed approved report and authorized issuance.');
  }
  if (!Array.isArray(record.subjectResults) || record.subjectResults.length === 0) {
    throw new Error('At least one subject result is required.');
  }

  const earlyYears = record.level === 'ECE';
  const subjects = record.subjectResults.map((subject) => {
    const name = requiredText(subject.subject, 'subject');
    if (!Number.isFinite(subject.awardedMarks) || !Number.isFinite(subject.availableMarks) ||
        subject.availableMarks <= 0 || subject.awardedMarks < 0 ||
        subject.awardedMarks > subject.availableMarks) {
      throw new RangeError('Subject marks must be valid and within the available marks.');
    }
    const percentage = Math.round((subject.awardedMarks / subject.availableMarks) * 10000) / 100;
    let grade = null;
    let gradeStatus = earlyYears ? 'DESCRIPTIVE_ECE_NO_COMPETITIVE_GRADE' : 'PENDING_POLICY';
    if (!earlyYears && record.gradingPolicy && record.gradingPolicy.status === 'SOURCE_VERIFIED' &&
        typeof record.gradingPolicy.policyId === 'string' && record.gradingPolicy.policyId.trim() &&
        record.gradingPolicy.jurisdiction === jurisdiction &&
        record.gradingPolicy.academicPeriod === academicPeriod &&
        record.gradingPolicy.level === level &&
        record.gradingPolicy.subject === name &&
        typeof subject.grade === 'string' && subject.grade.trim()) {
      grade = subject.grade.trim();
      gradeStatus = 'SOURCE_VERIFIED';
    }
    return Object.freeze({
      subject: name,
      awardedMarks: subject.awardedMarks,
      availableMarks: subject.availableMarks,
      percentage,
      grade,
      gradeStatus
    });
  });

  const awardedMarks = subjects.reduce((sum, subject) => sum + subject.awardedMarks, 0);
  const availableMarks = subjects.reduce((sum, subject) => sum + subject.availableMarks, 0);
  const overallPercentage = Math.round((awardedMarks / availableMarks) * 10000) / 100;
  const template = selectCertificateTemplate(certificateSerial);

  return Object.freeze({
    certificateSerial,
    learnerName,
    institutionName,
    jurisdiction,
    academicPeriod,
    level,
    issuedAt,
    template,
    subjects: Object.freeze(subjects),
    overall: Object.freeze({
      awardedMarks,
      availableMarks,
      percentage: overallPercentage,
      grade: null,
      gradeStatus: earlyYears ? 'DESCRIPTIVE_ECE_NO_COMPETITIVE_GRADE' : 'PENDING_POLICY'
    }),
    issuer: 'PacEdu',
    statement: 'This is a PacEdu-generated educational record. It is not issued by, and does not imply endorsement by, any government or Ministry of Education.',
    presentationOnly: true
  });
}

module.exports = { TEMPLATES, selectCertificateTemplate, buildCertificatePresentation };
