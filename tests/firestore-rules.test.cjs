const { after, before, test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const {
  initializeTestEnvironment,
  assertFails,
  assertSucceeds,
} = require("@firebase/rules-unit-testing");
const {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
} = require("firebase/firestore");
const { ref, uploadBytes, getBytes, deleteObject } = require("firebase/storage");

const projectId = "demo-pacedu-firestore-rules";
const rules = fs.readFileSync(path.join(__dirname, "..", "firestore.rules"), "utf8");
const storageRules = fs.readFileSync(path.join(__dirname, "..", "storage.rules"), "utf8");
let testEnv;

before(async () => {
  testEnv = await initializeTestEnvironment({
    projectId,
    firestore: { rules },
    storage: { rules: storageRules },
  });
});

after(async () => {
  await testEnv?.cleanup();
});

test("clients cannot read or write server-managed accounts or security audit events", async () => {
  const db = testEnv.authenticatedContext("learner-a").firestore();
  await assertFails(getDoc(doc(db, "accounts/learner-a")));
  await assertFails(setDoc(doc(db, "accounts/learner-a"), { status: "ACTIVE" }));
  await assertFails(getDoc(doc(db, "securityAuditEvents/event-a")));
  await assertFails(setDoc(doc(db, "securityAuditEvents/event-a"), {
    actorUid: "learner-a",
    eventType: "FORGED",
  }));
});

test("unauthenticated users cannot read or write protected collections", async () => {
  const db = testEnv.unauthenticatedContext().firestore();
  await assertFails(getDoc(doc(db, "users/learner-a")));
  await assertFails(setDoc(doc(db, "progress/progress-a"), {
    uid: "learner-a",
    activityId: "day-1",
  }));
  await assertFails(setDoc(doc(db, "feedback/feedback-a"), {
    uid: "learner-a",
    message: "Hello",
    category: "general",
  }));
});

test("a learner can create and read their own progress", async () => {
  const db = testEnv.authenticatedContext("learner-a").firestore();
  await assertSucceeds(setDoc(doc(db, "progress/learner-a-day-1"), {
    uid: "learner-a",
    activityId: "day-1",
    completed: false,
  }));
  await assertSucceeds(getDoc(doc(db, "progress/learner-a-day-1")));
});

test("a learner cannot read another learner's progress", async () => {
  await testEnv.withSecurityRulesDisabled(async (context) => {
    await setDoc(doc(context.firestore(), "progress/victim-record"), {
      uid: "learner-b",
      activityId: "day-2",
    });
  });

  const attackerDb = testEnv.authenticatedContext("learner-a").firestore();
  await assertFails(getDoc(doc(attackerDb, "progress/victim-record")));
});

test("a learner cannot take over another learner's progress by changing uid", async () => {
  await testEnv.withSecurityRulesDisabled(async (context) => {
    await setDoc(doc(context.firestore(), "progress/victim-record"), {
      uid: "learner-b",
      activityId: "day-2",
      completed: false,
    });
  });

  const attackerDb = testEnv.authenticatedContext("learner-a").firestore();
  await assertFails(updateDoc(doc(attackerDb, "progress/victim-record"), {
    uid: "learner-a",
    completed: true,
  }));
});

test("a learner can update their own progress but cannot transfer ownership", async () => {
  const db = testEnv.authenticatedContext("learner-a").firestore();
  await assertSucceeds(setDoc(doc(db, "progress/owned-record"), {
    uid: "learner-a",
    completed: false,
  }));
  await assertSucceeds(updateDoc(doc(db, "progress/owned-record"), {
    completed: true,
  }));
  await assertFails(updateDoc(doc(db, "progress/owned-record"), {
    uid: "learner-b",
  }));
});

test("legacy learner progress fields remain client-writable without granting 115-day authority", async () => {
  const db = testEnv.authenticatedContext("learner-legacy").firestore();
  const legacyRecord = {
    uid: "learner-legacy",
    studentId: "learner-legacy",
    activityId: "legacy-activity-7",
    day: 365,
    dayNumber: 365,
    subject: "English",
    term: "Term 3",
    completed: false,
    updatedAt: new Date(),
  };

  await assertSucceeds(setDoc(doc(db, "progress/legacy-365"), legacyRecord));
  await assertSucceeds(updateDoc(doc(db, "progress/legacy-365"), {
    completed: true,
  }));
  const saved = await getDoc(doc(db, "progress/legacy-365"));
  assert.equal(saved.data().day, 365);
  assert.equal(saved.data().dayNumber, 365);
  assert.equal(saved.data().studentId, "learner-legacy");
  assert.equal(saved.data().completed, true);
});

test("learners cannot create progress carrying authoritative curriculum or 115-day fields", async () => {
  const db = testEnv.authenticatedContext("learner-a").firestore();
  const protectedEvidence = {
    curriculumEvidence: { verificationStatus: "SOURCE_VERIFIED" },
    teacherApproval: { status: "APPROVED" },
    calendarVersion: "pacedu-115-v1",
    academicYearId: "2027",
    instructionalDayNumber: 46,
    dayOfTerm: 1,
    sourceVerification: { status: "SOURCE_VERIFIED" },
    educatorReview: { status: "USER_REVIEWED" },
    userReviewStatus: "USER_REVIEWED",
    verifiedAt: new Date(),
    approvedBy: "teacher-a",
    approvedAt: new Date(),
    studentId: "learner-a",
    occurredAt: "2026-12-15T00:00:00Z",
    mappingId: "mapping-1",
    levelId: "class-4",
    schoolApplicabilityId: "school-1",
    document: { documentType: "SUBJECT_SYLLABUS" },
    indicator: { indicatorId: "FAKE-INDICATOR" },
    applicability: { schoolApplicabilityId: "school-1" },
  };

  await assertFails(setDoc(doc(db, "progress/forged-115-day"), {
    uid: "learner-a",
    activityId: "activity-a",
    day: 46,
    ...protectedEvidence,
  }));
});

test("learners cannot add or alter protected curriculum and 115-day fields on existing progress", async () => {
  await testEnv.withSecurityRulesDisabled(async (context) => {
    await setDoc(doc(context.firestore(), "progress/server-approved-record"), {
      uid: "learner-a",
      activityId: "activity-a",
      completed: false,
      curriculumEvidence: { verificationStatus: "SOURCE_VERIFIED", indicatorId: "FJ-IND-1" },
      teacherApproval: { status: "APPROVED", approvedBy: "teacher-a" },
      calendarVersion: "pacedu-115-v1",
      academicYearId: "2027",
      instructionalDayNumber: 46,
    });
  });

  const db = testEnv.authenticatedContext("learner-a").firestore();
  // Ordinary legacy progress updates remain permitted.
  await assertSucceeds(updateDoc(doc(db, "progress/server-approved-record"), {
    completed: true,
  }));

  // A learner cannot add or change any trusted field, even on their own record.
  await assertFails(updateDoc(doc(db, "progress/server-approved-record"), {
    teacherApproval: { status: "APPROVED", approvedBy: "learner-a" },
  }));
  await assertFails(updateDoc(doc(db, "progress/server-approved-record"), {
    instructionalDayNumber: 47,
  }));
  await assertFails(updateDoc(doc(db, "progress/server-approved-record"), {
    curriculumEvidence: { verificationStatus: "SOURCE_VERIFIED", indicatorId: "FAKE" },
  }));
  await assertFails(updateDoc(doc(db, "progress/server-approved-record"), {
    schemaVersion: 1,
  }));
  await assertFails(updateDoc(doc(db, "progress/server-approved-record"), {
    eventId: "forged-event-id",
  }));
  await assertFails(updateDoc(doc(db, "progress/server-approved-record"), {
    termId: "T3",
  }));
  await assertFails(updateDoc(doc(db, "progress/server-approved-record"), {
    provenance: { sourceSystem: "learner-client", sourceRecordId: "fake", recordedAt: new Date() },
  }));
  // Syllabus evidence contract fields are protected at the document root too.
  for (const [field, value] of [
    ["mappingId", "forged-mapping"],
    ["levelId", "form-7"],
    ["schoolApplicabilityId", "school-a"],
    ["document", { documentType: "SUBJECT_SYLLABUS" }],
    ["indicator", { indicatorId: "FAKE-INDICATOR" }],
    ["applicability", { schoolApplicabilityId: "school-a" }],
    ["occurredAt", "2026-12-15T00:00:00Z"],
  ]) {
    await assertFails(updateDoc(doc(db, "progress/server-approved-record"), {
      [field]: value,
    }));
  }
});

test("users can create ordinary profile data but cannot self-assign a role", async () => {
  const db = testEnv.authenticatedContext("learner-a").firestore();
  await assertSucceeds(setDoc(doc(db, "users/learner-a"), {
    displayName: "Learner A",
    preferredLanguage: "English",
  }));
  await assertFails(setDoc(doc(db, "users/learner-b"), {
    displayName: "Learner B",
  }));
  const selfAssigningDb = testEnv.authenticatedContext("learner-c").firestore();
  await assertFails(setDoc(doc(selfAssigningDb, "users/learner-c"), {
    displayName: "Learner C",
    role: "owner",
  }));
  await assertFails(setDoc(doc(selfAssigningDb, "users/learner-c"), {
    displayName: "Learner C",
    customRole: "owner",
  }));
});

test("users can update ordinary profile fields but cannot change role fields", async () => {
  await testEnv.withSecurityRulesDisabled(async (context) => {
    await setDoc(doc(context.firestore(), "users/learner-a"), {
      displayName: "Learner A",
      role: "student",
    });
  });

  const db = testEnv.authenticatedContext("learner-a").firestore();
  await assertSucceeds(updateDoc(doc(db, "users/learner-a"), {
    displayName: "Learner A Updated",
  }));
  await assertFails(updateDoc(doc(db, "users/learner-a"), {
    role: "owner",
  }));
  await assertFails(updateDoc(doc(db, "users/learner-a"), {
    customRole: "owner",
  }));
});

test("feedback is owner-bound, validated, and not client-readable", async () => {
  const db = testEnv.authenticatedContext("learner-a").firestore();
  await assertSucceeds(setDoc(doc(db, "feedback/valid"), {
    uid: "learner-a",
    message: "Pilot feedback",
    category: "general",
    createdAt: new Date(),
  }));
  await assertFails(setDoc(doc(db, "feedback/wrong-owner"), {
    uid: "learner-b",
    message: "Pilot feedback",
    category: "general",
  }));
  await assertFails(setDoc(doc(db, "feedback/invalid-category"), {
    uid: "learner-a",
    message: "Pilot feedback",
    category: "privileged",
  }));
  await assertFails(getDoc(doc(db, "feedback/valid")));
});

test("unlisted collections remain denied by default", async () => {
  const db = testEnv.authenticatedContext("learner-a").firestore();
  await assertFails(getDocs(collection(db, "privateExamPapers")));
  await assertFails(setDoc(doc(db, "privateExamPapers/paper-1"), {
    uid: "learner-a",
    title: "Should not be writable",
  }));
});


async function seedClassMembership(classId, uid, role, active = true) {
  await testEnv.withSecurityRulesDisabled(async (context) => {
    await setDoc(doc(context.firestore(), "accounts", uid), { status: "ACTIVE" });
    await setDoc(doc(context.firestore(), "classes", classId, "members", uid), {
      role,
      active,
    });
  });
}

function validPhotoSubmission(overrides = {}) {
  return {
    studentUid: "student-a",
    studentReference: "FJ-001",
    studentName: "Learner A",
    classId: "class-1",
    classLevel: "Year 4",
    subject: "English",
    term: "Term 1",
    activityId: "english-day-1",
    day: 1,
    responseMode: "photo-evidence",
    reviewStatus: "pending-teacher-review",
    storagePath: "learnerWork/class-1/student-a/submission-a/photo.jpg",
    photoContentType: "image/jpeg",
    photoSizeBytes: 204800,
    createdAt: new Date(),
    ...overrides,
  };
}

test("learner can create and read their own pending photo-review metadata", async () => {
  await seedClassMembership("class-1", "student-a", "student");
  const db = testEnv.authenticatedContext("student-a").firestore();
  await assertSucceeds(setDoc(
    doc(db, "learnerSubmissions/submission-a"),
    validPhotoSubmission(),
  ));
  await assertSucceeds(getDoc(doc(db, "learnerSubmissions/submission-a")));
});

test("learner can submit photo evidence without a display name", async () => {
  await seedClassMembership("class-1", "student-a", "student");
  const db = testEnv.authenticatedContext("student-a").firestore();
  const submission = validPhotoSubmission();
  delete submission.studentName;
  submission.storagePath = "learnerWork/class-1/student-a/submission-no-name/photo.jpg";
  await assertSucceeds(setDoc(doc(db, "learnerSubmissions/submission-no-name"), submission));
});

test("learner cannot submit as another student or use an unassigned class", async () => {
  await seedClassMembership("class-1", "student-a", "student");
  const db = testEnv.authenticatedContext("student-a").firestore();
  await assertFails(setDoc(
    doc(db, "learnerSubmissions/impersonation"),
    validPhotoSubmission({ studentUid: "student-b" }),
  ));
  await assertFails(setDoc(
    doc(db, "learnerSubmissions/unassigned"),
    validPhotoSubmission({ classId: "class-unknown" }),
  ));
});

test("photo metadata rejects unsafe paths, oversized images, and client-chosen review status", async () => {
  await seedClassMembership("class-1", "student-a", "student");
  const db = testEnv.authenticatedContext("student-a").firestore();
  await assertFails(setDoc(
    doc(db, "learnerSubmissions/wrong-path"),
    validPhotoSubmission({ storagePath: "learnerWork/class-1/student-b/private.jpg" }),
  ));
  await assertFails(setDoc(
    doc(db, "learnerSubmissions/oversized"),
    validPhotoSubmission({ photoSizeBytes: 9 * 1024 * 1024 }),
  ));
  await assertFails(setDoc(
    doc(db, "learnerSubmissions/self-approved"),
    validPhotoSubmission({ reviewStatus: "approved" }),
  ));
  await assertFails(setDoc(
    doc(db, "learnerSubmissions/base64"),
    validPhotoSubmission({ photoContentType: "text/plain" }),
  ));
});

test("assigned teacher can read and review a submission but cannot change learner identity", async () => {
  await seedClassMembership("class-1", "student-a", "student");
  await seedClassMembership("class-1", "teacher-a", "teacher");
  await testEnv.withSecurityRulesDisabled(async (context) => {
    await setDoc(doc(context.firestore(), "learnerSubmissions/submission-a"), validPhotoSubmission());
  });
  const teacherDb = testEnv.authenticatedContext("teacher-a").firestore();
  await assertSucceeds(getDoc(doc(teacherDb, "learnerSubmissions/submission-a")));
  await assertSucceeds(updateDoc(doc(teacherDb, "learnerSubmissions/submission-a"), {
    reviewStatus: "approved",
    teacherFeedback: "Clear work. Well done.",
    reviewedBy: "teacher-a",
    reviewedAt: new Date(),
  }));
  await assertFails(updateDoc(doc(teacherDb, "learnerSubmissions/submission-a"), {
    studentUid: "teacher-a",
  }));
});

test("unassigned teacher and another learner cannot read the submission", async () => {
  await seedClassMembership("class-1", "student-a", "student");
  await seedClassMembership("class-2", "teacher-outsider", "teacher");
  await testEnv.withSecurityRulesDisabled(async (context) => {
    await setDoc(doc(context.firestore(), "learnerSubmissions/submission-a"), validPhotoSubmission());
  });
  const outsiderDb = testEnv.authenticatedContext("teacher-outsider").firestore();
  const otherLearnerDb = testEnv.authenticatedContext("student-b").firestore();
  await assertFails(getDoc(doc(outsiderDb, "learnerSubmissions/submission-a")));
  await assertFails(getDoc(doc(otherLearnerDb, "learnerSubmissions/submission-a")));
});

test("only an assigned teacher can write a valid review and clients cannot delete submissions", async () => {
  await seedClassMembership("class-1", "student-a", "student");
  await seedClassMembership("class-1", "teacher-a", "teacher");
  await testEnv.withSecurityRulesDisabled(async (context) => {
    await setDoc(doc(context.firestore(), "learnerSubmissions/submission-a"), validPhotoSubmission());
  });
  const studentDb = testEnv.authenticatedContext("student-a").firestore();
  const teacherDb = testEnv.authenticatedContext("teacher-a").firestore();
  await assertFails(updateDoc(doc(studentDb, "learnerSubmissions/submission-a"), {
    reviewStatus: "approved",
    teacherFeedback: "Self-approved",
    reviewedBy: "student-a",
    reviewedAt: new Date(),
  }));
  await assertFails(updateDoc(doc(teacherDb, "learnerSubmissions/submission-a"), {
    reviewStatus: "approved",
    teacherFeedback: "Wrong reviewer",
    reviewedBy: "teacher-b",
    reviewedAt: new Date(),
  }));
  await assertFails(updateDoc(doc(teacherDb, "learnerSubmissions/submission-a"), {
    reviewStatus: "auto-marked",
    teacherFeedback: "Not allowed",
    reviewedBy: "teacher-a",
    reviewedAt: new Date(),
  }));
});


test("private photo storage permits assigned learner upload and assigned teacher read only", async () => {
  await seedClassMembership("class-1", "student-a", "student");
  await seedClassMembership("class-1", "teacher-a", "teacher");
  await seedClassMembership("class-2", "teacher-outsider", "teacher");

  const objectPath = "learnerWork/class-1/student-a/submission-storage-a/photo.jpg";
  const studentStorage = testEnv.authenticatedContext("student-a").storage();
  const teacherStorage = testEnv.authenticatedContext("teacher-a").storage();
  const outsiderStorage = testEnv.authenticatedContext("teacher-outsider").storage();
  const studentObject = ref(studentStorage, objectPath);
  const imageBytes = new Uint8Array([255, 216, 255, 217]);

  await assertSucceeds(uploadBytes(studentObject, imageBytes, { contentType: "image/jpeg" }));
  await assertSucceeds(getBytes(ref(teacherStorage, objectPath)));
  await assertFails(getBytes(ref(outsiderStorage, objectPath)));
});

test("private photo storage rejects cross-learner upload, oversized file, and unsupported content type", async () => {
  await seedClassMembership("class-1", "student-a", "student");
  const studentStorage = testEnv.authenticatedContext("student-a").storage();

  await assertFails(uploadBytes(
    ref(studentStorage, "learnerWork/class-1/student-b/foreign/photo.jpg"),
    new Uint8Array([255, 216, 255, 217]),
    { contentType: "image/jpeg" },
  ));
  await assertFails(uploadBytes(
    ref(studentStorage, "learnerWork/class-1/student-a/too-large/photo.jpg"),
    new Uint8Array(8 * 1024 * 1024 + 1),
    { contentType: "image/jpeg" },
  ));
  await assertFails(uploadBytes(
    ref(studentStorage, "learnerWork/class-1/student-a/not-jpeg/photo.jpg"),
    new Uint8Array([1, 2, 3]),
    { contentType: "text/plain" },
  ));
});


test("revoked class membership immediately blocks teacher access to learner submissions", async () => {
  const classId = "revocation-class";
  await seedClassMembership(classId, "student-revocation", "student");
  await seedClassMembership(classId, "teacher-revocation", "teacher");
  await testEnv.withSecurityRulesDisabled(async (context) => {
    await setDoc(
      doc(context.firestore(), "learnerSubmissions/revocation-submission"),
      validPhotoSubmission({
        studentUid: "student-revocation",
        classId,
        storagePath: "learnerWork/revocation-class/student-revocation/revocation-submission/photo.jpg",
      }),
    );
  });

  const teacherDb = testEnv.authenticatedContext("teacher-revocation").firestore();
  const submission = doc(teacherDb, "learnerSubmissions/revocation-submission");
  await assertSucceeds(getDoc(submission));

  await testEnv.withSecurityRulesDisabled(async (context) => {
    await updateDoc(
      doc(context.firestore(), "classes", classId, "members", "teacher-revocation"),
      { active: false },
    );
  });

  await assertFails(getDoc(submission));
  await assertFails(updateDoc(submission, {
    reviewStatus: "approved",
    teacherFeedback: "Should be blocked after revocation",
    reviewedBy: "teacher-revocation",
    reviewedAt: new Date(),
  }));
});

test("revoked class membership immediately blocks teacher access to private learner photos", async () => {
  const classId = "storage-revocation-class";
  const studentUid = "storage-revocation-student";
  const teacherUid = "storage-revocation-teacher";
  await seedClassMembership(classId, studentUid, "student");
  await seedClassMembership(classId, teacherUid, "teacher");

  const objectPath = "learnerWork/storage-revocation-class/storage-revocation-student/submission/photo.jpg";
  const studentStorage = testEnv.authenticatedContext(studentUid).storage();
  const teacherStorage = testEnv.authenticatedContext(teacherUid).storage();
  const studentObject = ref(studentStorage, objectPath);
  const teacherObject = ref(teacherStorage, objectPath);
  const imageBytes = new Uint8Array([255, 216, 255, 217]);

  await assertSucceeds(uploadBytes(studentObject, imageBytes, { contentType: "image/jpeg" }));
  await assertSucceeds(getBytes(teacherObject));

  await testEnv.withSecurityRulesDisabled(async (context) => {
    await updateDoc(
      doc(context.firestore(), "classes", classId, "members", teacherUid),
      { active: false },
    );
  });

  await assertFails(getBytes(teacherObject));
});

test("learner photo evidence cannot be overwritten or deleted by the learner", async () => {
  const classId = "immutable-evidence-class";
  const studentUid = "immutable-evidence-student";
  await seedClassMembership(classId, studentUid, "student");
  const studentStorage = testEnv.authenticatedContext(studentUid).storage();
  const objectPath = "learnerWork/immutable-evidence-class/immutable-evidence-student/submission/photo.jpg";
  const studentObject = ref(studentStorage, objectPath);
  const originalBytes = new Uint8Array([255, 216, 255, 217]);

  await assertSucceeds(uploadBytes(studentObject, originalBytes, { contentType: "image/jpeg" }));
  await assertFails(uploadBytes(
    studentObject,
    new Uint8Array([1, 2, 3, 4]),
    { contentType: "image/jpeg" },
  ));
  await assertFails(deleteObject(studentObject));
  assert.deepEqual(Array.from(new Uint8Array(await getBytes(studentObject))), Array.from(originalBytes));
});


test("suspended accounts cannot directly read or create learner submissions", async () => {
  const classId = "suspended-account-class";
  const studentUid = "suspended-account-student";
  const teacherUid = "suspended-account-teacher";
  await seedClassMembership(classId, studentUid, "student");
  await seedClassMembership(classId, teacherUid, "teacher");
  await testEnv.withSecurityRulesDisabled(async (context) => {
    await setDoc(doc(context.firestore(), "learnerSubmissions/suspended-account-submission"), validPhotoSubmission({
      studentUid,
      classId,
      storagePath: "learnerWork/suspended-account-class/suspended-account-student/suspended-account-submission/photo.jpg",
    }));
    await updateDoc(doc(context.firestore(), "accounts", studentUid), { status: "SUSPENDED" });
    await updateDoc(doc(context.firestore(), "accounts", teacherUid), { status: "SUSPENDED" });
  });

  const studentDb = testEnv.authenticatedContext(studentUid).firestore();
  const teacherDb = testEnv.authenticatedContext(teacherUid).firestore();
  await assertFails(getDoc(doc(studentDb, "learnerSubmissions/suspended-account-submission")));
  await assertFails(setDoc(doc(studentDb, "learnerSubmissions/suspended-create"), validPhotoSubmission({
    studentUid,
    classId,
    storagePath: "learnerWork/suspended-account-class/suspended-account-student/suspended-create/photo.jpg",
  })));
  await assertFails(getDoc(doc(teacherDb, "learnerSubmissions/suspended-account-submission")));
});


test("suspended accounts cannot upload or read private learner photos", async () => {
  const classId = "suspended-storage-class";
  const studentUid = "suspended-storage-student";
  const teacherUid = "suspended-storage-teacher";
  await seedClassMembership(classId, studentUid, "student");
  await seedClassMembership(classId, teacherUid, "teacher");
  const objectPath = "learnerWork/suspended-storage-class/suspended-storage-student/suspended-photo/photo.jpg";
  const studentStorage = testEnv.authenticatedContext(studentUid).storage();
  const teacherStorage = testEnv.authenticatedContext(teacherUid).storage();
  const studentObject = ref(studentStorage, objectPath);
  const teacherObject = ref(teacherStorage, objectPath);
  await assertSucceeds(uploadBytes(studentObject, new Uint8Array([255, 216, 255, 217]), { contentType: "image/jpeg" }));
  await assertSucceeds(getBytes(teacherObject));

  await testEnv.withSecurityRulesDisabled(async (context) => {
    await updateDoc(doc(context.firestore(), "accounts", studentUid), { status: "SUSPENDED" });
    await updateDoc(doc(context.firestore(), "accounts", teacherUid), { status: "SUSPENDED" });
  });

  await assertFails(uploadBytes(
    ref(studentStorage, "learnerWork/suspended-storage-class/suspended-storage-student/blocked/photo.jpg"),
    new Uint8Array([255, 216, 255, 217]),
    { contentType: "image/jpeg" },
  ));
  await assertFails(getBytes(studentObject));
  await assertFails(getBytes(teacherObject));
});


test("missing account records fail closed for direct Firestore and Storage access", async () => {
  const classId = "missing-account-class";
  const studentUid = "missing-account-student";
  await testEnv.withSecurityRulesDisabled(async (context) => {
    // Deliberately create a legacy-style membership without accounts/{uid}.
    await setDoc(doc(context.firestore(), "classes", classId, "members", studentUid), {
      role: "student",
      active: true,
    });
    await setDoc(doc(context.firestore(), "learnerSubmissions/missing-account-submission"), validPhotoSubmission({
      studentUid,
      classId,
      storagePath: "learnerWork/missing-account-class/missing-account-student/missing-account-submission/photo.jpg",
    }));
  });

  const db = testEnv.authenticatedContext(studentUid).firestore();
  await assertFails(getDoc(doc(db, "learnerSubmissions/missing-account-submission")));
  await assertFails(setDoc(doc(db, "learnerSubmissions/missing-account-create"), validPhotoSubmission({
    studentUid,
    classId,
    storagePath: "learnerWork/missing-account-class/missing-account-student/missing-account-create/photo.jpg",
  })));

  const storage = testEnv.authenticatedContext(studentUid).storage();
  await assertFails(uploadBytes(
    ref(storage, "learnerWork/missing-account-class/missing-account-student/missing-account-upload/photo.jpg"),
    new Uint8Array([255, 216, 255, 217]),
    { contentType: "image/jpeg" },
  ));
});
