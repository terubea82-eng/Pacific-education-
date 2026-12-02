const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

function load() {
  const window = {};
  vm.runInNewContext(fs.readFileSync("src/js/paceduHarvardReferencing.js", "utf8"), { window, String, Array, RegExp, Object });
  return window.PacEduHarvardReferencing;
}
const complete = {
  requiresResearch: true,
  teacherGuide: {
    harvardGuidance: "Use author-date citations and a matching reference list.",
    references: [{ author: "Fiji Ministry of Education", year: "2024", title: "Inclusive Education Guide", publisher: "Ministry" }]
  },
  learnerExample: {
    text: "Learners can use accessible options (Fiji Ministry of Education, 2024).",
    referenceListExample: "Fiji Ministry of Education (2024) Inclusive Education Guide. Ministry."
  },
  inTextCitations: [{ author: "Fiji Ministry of Education", year: "2024" }],
  referenceList: [{ author: "Fiji Ministry of Education", year: "2024", title: "Inclusive Education Guide", publisher: "Ministry" }]
};

test("research-free worksheet is exempt from forced referencing", () => {
  assert.equal(load().validate({ requiresResearch: false }).status, "NOT_REQUIRED");
  assert.equal(load().validate({}).eligible, true);
});

test("complete Harvard teacher guide, learner example and matched reference passes", () => {
  const result = load().validate(complete);
  assert.equal(result.status, "HARVARD_REFERENCING_CHECKED");
  assert.equal(result.eligible, true);
  assert.deepEqual(Array.from(result.errors), []);
});

test("research worksheet fails closed when guide, learner example or references are missing", () => {
  const result = load().validate({ requiresResearch: true });
  assert.equal(result.status, "HARVARD_REFERENCING_INCOMPLETE");
  assert.equal(result.eligible, false);
  assert.ok(result.errors.length >= 5);
});

test("in-text citation must match a complete reference by author and year", () => {
  const record = JSON.parse(JSON.stringify(complete));
  record.referenceList[0].year = "2021";
  const result = load().validate(record);
  assert.equal(result.eligible, false);
  assert.ok(result.errors.some(error => error.includes("no matching complete reference")));
});

test("reference entries require title and traceable publication or source details", () => {
  const record = JSON.parse(JSON.stringify(complete));
  record.referenceList[0].title = "";
  record.referenceList[0].publisher = "";
  const result = load().validate(record);
  assert.equal(result.eligible, false);
  assert.ok(result.errors.some(error => error.includes("missing author/organisation")));
});
