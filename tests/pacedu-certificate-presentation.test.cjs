'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { TEMPLATES, selectCertificateTemplate, buildCertificatePresentation } = require('../src/js/paceduCertificatePresentation');

const base = {
  serverConfirmed: true, reportApproved: true, issuanceAuthorized: true,
  certificateSerial: 'PAC-2026-00001', learnerName: 'Learner Example',
  institutionName: 'Example School', jurisdiction: 'Fiji',
  academicPeriod: '2026', level: 'Class 6', issuedAt: '2026-12-16T00:00:00Z',
  subjectResults: [
    { subject: 'Mathematics', awardedMarks: 72, availableMarks: 100, grade: 'B' },
    { subject: 'English', awardedMarks: 81, availableMarks: 100, grade: 'A' }
  ]
};

test('offers four visual templates without mapping them to achievement', () => {
  assert.deepEqual(TEMPLATES.map(x => x.label), ['Gold', 'Silver', 'Bronze', 'Copper']);
  assert.equal(selectCertificateTemplate('same-serial').id, selectCertificateTemplate('same-serial').id);
  assert.ok(TEMPLATES.some(x => x.id === selectCertificateTemplate('same-serial').id));
});

test('template selection is independent of marks and grade', () => {
  const first = buildCertificatePresentation(base);
  const changed = buildCertificatePresentation({ ...base, subjectResults: base.subjectResults.map(x => ({ ...x, awardedMarks: 0, grade: 'F' })) });
  assert.equal(first.template.id, changed.template.id);
});

test('builds detailed subject and overall marks with non-government wording', () => {
  const result = buildCertificatePresentation(base);
  assert.equal(result.subjects[0].percentage, 72);
  assert.equal(result.overall.awardedMarks, 153);
  assert.equal(result.overall.availableMarks, 200);
  assert.equal(result.overall.percentage, 76.5);
  assert.match(result.statement, /not issued by/);
  assert.equal(result.presentationOnly, true);
});

test('does not invent grades without a source-verified grading policy', () => {
  const result = buildCertificatePresentation(base);
  assert.equal(result.subjects[0].grade, null);
  assert.equal(result.subjects[0].gradeStatus, 'PENDING_POLICY');
  const verified = buildCertificatePresentation({
    ...base, gradingPolicy: { status: 'SOURCE_VERIFIED', policyId: 'FJ-2026-C6-MATH-v1', jurisdiction: 'Fiji', academicPeriod: '2026', level: 'Class 6', subject: 'Mathematics' }
  });
  assert.equal(verified.subjects[0].grade, 'B');
  assert.equal(verified.subjects[0].gradeStatus, 'SOURCE_VERIFIED');
  const wrongScope = buildCertificatePresentation({ ...base, gradingPolicy: { status: 'SOURCE_VERIFIED', policyId: 'FJ-2026-C6-MATH-v1', jurisdiction: 'Fiji', academicPeriod: '2026', level: 'Form 3', subject: 'Mathematics' } });
  assert.equal(wrongScope.subjects[0].grade, null);
});

test('ECE remains descriptive and has no competitive grades', () => {
  const result = buildCertificatePresentation({ ...base, level: 'ECE' });
  assert.equal(result.subjects[0].grade, null);
  assert.equal(result.subjects[0].gradeStatus, 'DESCRIPTIVE_ECE_NO_COMPETITIVE_GRADE');
  assert.equal(result.overall.gradeStatus, 'DESCRIPTIVE_ECE_NO_COMPETITIVE_GRADE');
});

test('refuses unapproved, unauthorized or incomplete issuance data', () => {
  assert.throws(() => buildCertificatePresentation({ ...base, issuanceAuthorized: false }), /authorized issuance/);
  assert.throws(() => buildCertificatePresentation({ ...base, reportApproved: false }), /approved report/);
  assert.throws(() => buildCertificatePresentation({ ...base, certificateSerial: '' }), /certificateSerial/);
  assert.throws(() => buildCertificatePresentation({ ...base, subjectResults: [{ subject: 'Math', awardedMarks: 101, availableMarks: 100 }] }), /valid and within/);
});
