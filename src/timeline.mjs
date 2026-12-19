// Dates that keep the site's wording current without manual edits.
// Used in the browser on every page load, and by the build to write the
// same text into index.html (so the page is also correct without JavaScript).

// Moved from Uzbekistan to the United States on 13 September 2025.
// Only the month and year are shown; the day makes the month count exact.
export const MOVE = { year: 2025, month: 8, day: 13 }; // month: 0 = January

// 7th grade in the 2026 to 2027 school year; up one grade every 1 September.
export const GRADE = { grade: 7, schoolYear: 2026 };
const NEW_SCHOOL_YEAR_MONTH = 8; // September

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const ORDINAL = ['', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth', 'eleventh', 'twelfth'];
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
const numeral = (n) => n + (n % 100 >= 11 && n % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');

/** Whole months since the move, in local time. */
export function monthsInUS(now = new Date()) {
  let m = (now.getFullYear() - MOVE.year) * 12 + (now.getMonth() - MOVE.month);
  if (now.getDate() < MOVE.day) m -= 1;
  return Math.max(0, m);
}

/** "1 year and 3 months", "2 years", "11 months". */
export function durationText(months) {
  const y = Math.floor(months / 12);
  const m = months % 12;
  if (!y && !m) return 'less than a month';
  if (!y) return plural(m, 'month');
  if (!m) return plural(y, 'year');
  return `${plural(y, 'year')} and ${plural(m, 'month')}`;
}

/** Current grade: 7 in the 2026 to 2027 school year, 8 from 1 September 2027, and so on. */
export function gradeNow(now = new Date()) {
  const schoolYear = now.getMonth() >= NEW_SCHOOL_YEAR_MONTH ? now.getFullYear() : now.getFullYear() - 1;
  return Math.min(12, Math.max(1, GRADE.grade + schoolYear - GRADE.schoolYear));
}

/** Every piece of text that depends on today's date, keyed by data-t value. */
export function timelineText(now = new Date()) {
  const g = gradeNow(now);
  const word = ORDINAL[g];
  const article = /^[aeiou]/.test(word) ? 'an' : 'a';
  return {
    move: `${MONTHS[MOVE.month]} ${MOVE.year}`,
    since: durationText(monthsInUS(now)),
    'grade-a': `${article} ${word}-grade`, // "a seventh-grade" / "an eighth-grade"
    'grade-cap': `${cap(word)}-grade`, // "Seventh-grade"
    'grade-num': `${numeral(g)} grade`, // "7th grade"
    year: String(now.getFullYear()),
  };
}

/** Fill every [data-t] element, and keep the page description in step. */
export function applyTimeline(doc = document, now = new Date()) {
  const t = timelineText(now);
  doc.querySelectorAll('[data-t]').forEach((el) => {
    const v = t[el.dataset.t];
    if (v != null && el.textContent !== v) el.textContent = v;
  });
  const meta = doc.querySelector('meta[name="description"]');
  if (meta) meta.content = meta.content.replace(/\ban? \w+-grade\b/, t['grade-a']);
  return t;
}
