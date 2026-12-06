const test = require("node:test");
const assert = require("node:assert/strict");
const calendar = require("../src/js/paceduInstructionalCalendar.js");

test("defines exactly 115 instructional days as 45 + 45 + 25", () => {
  assert.equal(calendar.totalInstructionalDays, 115);
  assert.deepEqual(calendar.terms.map(term => term.days), [45, 45, 25]);
  assert.deepEqual(calendar.terms.map(term => term.startDay), [1, 46, 91]);
});

test("maps the first and last day of each term correctly", () => {
  assert.deepEqual(calendar.getPosition(1), {
    dayNumber: 1, term: "Term 1", dayOfTerm: 1, termStartDay: 1, termDayCount: 45
  });
  assert.deepEqual(calendar.getPosition(45), {
    dayNumber: 45, term: "Term 1", dayOfTerm: 45, termStartDay: 1, termDayCount: 45
  });
  assert.deepEqual(calendar.getPosition(46), {
    dayNumber: 46, term: "Term 2", dayOfTerm: 1, termStartDay: 46, termDayCount: 45
  });
  assert.deepEqual(calendar.getPosition(90), {
    dayNumber: 90, term: "Term 2", dayOfTerm: 45, termStartDay: 46, termDayCount: 45
  });
  assert.deepEqual(calendar.getPosition(91), {
    dayNumber: 91, term: "Term 3", dayOfTerm: 1, termStartDay: 91, termDayCount: 25
  });
  assert.deepEqual(calendar.getPosition(115), {
    dayNumber: 115, term: "Term 3", dayOfTerm: 25, termStartDay: 91, termDayCount: 25
  });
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

test("does not invent school calendar dates or revision/exam dates", () => {
  assert.equal(Object.hasOwn(calendar, "schoolDates"), false);
  assert.equal(Object.hasOwn(calendar, "revisionWeek"), false);
  assert.equal(Object.hasOwn(calendar, "examWeek"), false);
});

test("contract and term definitions are immutable", () => {
  assert.equal(Object.isFrozen(calendar), true);
  assert.equal(Object.isFrozen(calendar.terms), true);
  assert.equal(calendar.terms.every(Object.isFrozen), true);
});

test("returned positions are immutable snapshots", () => {
  const position = calendar.getPosition(46);
  assert.equal(Object.isFrozen(position), true);
  assert.throws(() => {
    position.dayNumber = 1;
  }, TypeError);
  assert.equal(calendar.getPosition(46).term, "Term 2");
  assert.equal(calendar.getPosition(46).dayOfTerm, 1);
});

test("does not coerce string or fractional term-day inputs", () => {
  for (const day of ["1", "45", 1.5, NaN, Infinity, null]) {
    assert.equal(calendar.getDayNumber("Term 1", day), null);
  }
});
