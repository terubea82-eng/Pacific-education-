/*
 * PacEdu instructional calendar contract
 * Owner-approved instructional-day structure: 45 + 45 + 25 = 115.
 *
 * Contract only: this module does not change existing runtime progression.
 * Runtime consumers must be migrated together in a separately reviewed change.
 */
(function (root, factory) {
  "use strict";
  var api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.PacEduInstructionalCalendar = api;
})(typeof window !== "undefined" ? window : this, function () {
  "use strict";

  var TERMS = Object.freeze([
    Object.freeze({ id: "Term 1", startDay: 1, days: 45 }),
    Object.freeze({ id: "Term 2", startDay: 46, days: 45 }),
    Object.freeze({ id: "Term 3", startDay: 91, days: 25 })
  ]);
  var TOTAL_DAYS = 115;

  function integerInRange(value, min, max) {
    return Number.isInteger(value) && value >= min && value <= max;
  }

  function getPosition(dayNumber) {
    if (!integerInRange(dayNumber, 1, TOTAL_DAYS)) return null;
    for (var i = 0; i < TERMS.length; i += 1) {
      var term = TERMS[i];
      var endDay = term.startDay + term.days - 1;
      if (dayNumber >= term.startDay && dayNumber <= endDay) {
        return Object.freeze({
          dayNumber: dayNumber,
          term: term.id,
          dayOfTerm: dayNumber - term.startDay + 1,
          termStartDay: term.startDay,
          termDayCount: term.days
        });
      }
    }
    return null;
  }

  function getDayNumber(termId, dayOfTerm) {
    for (var i = 0; i < TERMS.length; i += 1) {
      var term = TERMS[i];
      if (term.id === termId) {
        if (!integerInRange(dayOfTerm, 1, term.days)) return null;
        return term.startDay + dayOfTerm - 1;
      }
    }
    return null;
  }

  return Object.freeze({
    version: "1.0.0",
    totalInstructionalDays: TOTAL_DAYS,
    terms: TERMS,
    isValidDay: function (dayNumber) {
      return integerInRange(dayNumber, 1, TOTAL_DAYS);
    },
    getPosition: getPosition,
    getDayNumber: getDayNumber
  });
});
