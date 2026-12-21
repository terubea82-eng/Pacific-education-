/**
 * PacEdu storage-recovery fixtures — SYNTHETIC ONLY.
 *
 * Test data contract for the Stage 1138+ persistence repair.
 * No browser profile, learner account, Firebase project, or production data
 * may be loaded by this module. This file defines fixtures only; it does not
 * implement storage, migration, recovery, or concurrency control.
 */

"use strict";

const SYNTHETIC_ONLY = true;

const preservation = Object.freeze({
  activityResponsesRaw: JSON.stringify([
    {
      responseId: "SYN-RESP-0001",
      studentId: "SYN-STUDENT-0001",
      classId: "SYN-CLASS-0001",
      schoolId: "SYN-SCHOOL-0001",
      institutionId: "SYN-INSTITUTION-0001",
      countryCode: "FJ",
      subjectId: "English",
      term: "Term 1",
      activityId: "SYN-ACTIVITY-0001",
      photoEvidenceIds: ["SYN-PHOTO-0001"],
      audioEvidenceIds: ["SYN-AUDIO-0001"],
      review: {
        reviewId: "SYN-REVIEW-0001",
        teacherId: "SYN-TEACHER-0001",
        status: "pending"
      }
    }
  ]),
  homeSubmissionsRaw: JSON.stringify([
    {
      submissionId: "SYN-SUBMISSION-0001",
      studentId: "SYN-STUDENT-0001",
      classId: "SYN-CLASS-0001",
      activityId: "SYN-ACTIVITY-0001",
      audioEvidenceId: "SYN-AUDIO-0001",
      status: "pending-review"
    }
  ]),
  offlineQueueRaw: JSON.stringify([
    {
      eventId: "SYN-EVENT-0001",
      studentId: "SYN-STUDENT-0001",
      classId: "SYN-CLASS-0001",
      subjectId: "English",
      term: "Term 1",
      activityId: "SYN-ACTIVITY-0001",
      attempt: 1
    }
  ]),
  mediaRelationshipExpectations: Object.freeze({
    "SYN-RESP-0001": Object.freeze({
      photoEvidenceIds: ["SYN-PHOTO-0001"],
      audioEvidenceIds: ["SYN-AUDIO-0001"],
      reviewId: "SYN-REVIEW-0001"
    })
  })
});

const malformed = Object.freeze({
  truncatedJsonRaw: '{"responseId":"SYN-BROKEN-0001","studentId":"SYN-STUDENT-0001"',
  validJsonWrongShapeRaw: JSON.stringify({
    unexpectedEnvelope: {
      recordId: "SYN-WRONG-SHAPE-0001",
      payload: "synthetic-only"
    }
  }),
  invalidRecordRaw: JSON.stringify([
    null,
    { responseId: "", studentId: null, classId: "SYN-CLASS-0001" },
    { responseId: "SYN-ORPHAN-0001", studentId: "SYN-MISSING-STUDENT" }
  ])
});

const concurrentWrites = Object.freeze({
  storageKey: "SYNTHETIC:pacedu:activityResponses",
  initialVersion: 12,
  initialRaw: JSON.stringify([
    { responseId: "SYN-RESP-BASE-0001", studentId: "SYN-STUDENT-0001" }
  ]),
  writerA: Object.freeze({
    operationId: "SYN-OP-A-0001",
    expectedVersion: 12,
    append: {
      responseId: "SYN-RESP-A-0001",
      studentId: "SYN-STUDENT-0001"
    }
  }),
  writerB: Object.freeze({
    operationId: "SYN-OP-B-0001",
    expectedVersion: 12,
    append: {
      responseId: "SYN-RESP-B-0001",
      studentId: "SYN-STUDENT-0002"
    }
  }),
  expectedInvariant: "Both accepted writes must survive, or one must receive an explicit version-conflict result and retry against the latest version; silent last-writer-wins loss is forbidden."
});

const interruptedRecovery = Object.freeze({
  transactionId: "SYN-TXN-0001",
  storageKey: "SYNTHETIC:pacedu:offlineQueue",
  originalRaw: JSON.stringify([
    { eventId: "SYN-EVENT-BASE-0001", studentId: "SYN-STUDENT-0001" }
  ]),
  stagedRaw: JSON.stringify([
    { eventId: "SYN-EVENT-BASE-0001", studentId: "SYN-STUDENT-0001" },
    { eventId: "SYN-EVENT-NEW-0001", studentId: "SYN-STUDENT-0001" }
  ]),
  journal: Object.freeze({
    schemaVersion: 1,
    transactionId: "SYN-TXN-0001",
    phase: "staged-and-verified",
    originalChecksum: "SYNTHETIC-CHECKSUM-ORIGINAL",
    stagedChecksum: "SYNTHETIC-CHECKSUM-STAGED",
    commitMarkerPresent: false
  }),
  expectedInvariant: "After simulated restart, recovery must deterministically complete or roll back, preserve the original bytes until verified commit, and be idempotent on repeated recovery."
});

const forbiddenTargets = Object.freeze([
  "real learner browser localStorage",
  "real learner browser sessionStorage",
  "Firebase or Firestore",
  "production backups",
  "APK or Android WebView profile"
]);

module.exports = Object.freeze({
  SYNTHETIC_ONLY,
  preservation,
  malformed,
  concurrentWrites,
  interruptedRecovery,
  forbiddenTargets
});
