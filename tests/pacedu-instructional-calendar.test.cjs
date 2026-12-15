const test = require("node:test");
const assert = require("node:assert/strict");
const calendar = require("../src/js/paceduInstructionalCalendar.js");

test("defines exactly 115 instructional days as 45 + 45 + 25", () => {
  assert.equal(calendar.totalInstructionalDays, 115);
  assert.deepEqual(calendar.terms.map(term => term.days), [45, 45, 25]);
  assert.deepEqual(calendar.terms.map(term => term.startDay), [1, 46, 91]);
});

test("maps the first and last day of each term correctly", () => {
  const cases = [
    [1, "Term 1", 1], [45, "Term 1", 45],
    [46, "Term 2", 1], [90, "Term 2", 45],
    [91, "Term 3", 1], [115, "Term 3", 25]
  ];
  for (const [day, term, dayOfTerm] of cases) {
    assert.deepEqual(calendar.getPosition(day), {
      dayNumber: day, term, dayOfTerm,
      termStartDay: day - dayOfTerm + 1,
      termDayCount: term === "Term 3" ? 25 : 45
    });
  }
});

test("round-trips every instructional day through term/day coordinates", () => {
  for (let day = 1; day <= 115; day += 1) {
    const position = calendar.getPosition(day);
    assert.ok(position, "day " + day + " must map to a term");
    assert.equal(calendar.getDayNumber(position.term, position.dayOfTerm), day);
  }
});

test("rejects invalid days instead of silently clamping or wrapping", () => {
  for (const day of [0, -1, 116, 365, 1.5, NaN, Infinity, "1", null]) {
    assert.equal(calendar.isValidDay(day), false);
    assert.equal(calendar.getPosition(day), null);
  }
});

test("rejects unknown terms and out-of-range term-local days", () => {
  assert.equal(calendar.getDayNumber("Term 4", 1), null);
  assert.equal(calendar.getDayNumber("Term 1", 0), null);
  assert.equal(calendar.getDayNumber("Term 1", 46), null);
  assert.equal(calendar.getDayNumber("Term 2", 46), null);
  assert.equal(calendar.getDayNumber("Term 3", 26), null);
});

test("does not invent school calendar, revision, or examination dates", () => {
  assert.equal(Object.hasOwn(calendar, "schoolDates"), false);
  assert.equal(Object.hasOwn(calendar, "revisionWeek"), false);
  assert.equal(Object.hasOwn(calendar, "examWeek"), false);
});

test("contract, terms, and returned positions are immutable", () => {
  assert.equal(Object.isFrozen(calendar), true);
  assert.equal(Object.isFrozen(calendar.terms), true);
  assert.equal(calendar.terms.every(Object.isFrozen), true);
  const position = calendar.getPosition(46);
  assert.equal(Object.isFrozen(position), true);
  assert.equal(Reflect.set(position, "dayNumber", 1), false);
  assert.equal(calendar.getPosition(46).term, "Term 2");
});

test("does not coerce string or fractional term-day inputs", () => {
  for (const day of ["1", "45", 1.5, NaN, Infinity, null]) {
    assert.equal(calendar.getDayNumber("Term 1", day), null);
  }
});
