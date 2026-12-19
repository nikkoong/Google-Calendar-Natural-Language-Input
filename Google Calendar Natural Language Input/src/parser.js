// Natural language event parser — the single source of truth for turning text
// like "Lunch with Sam Friday 1pm l(Cafe Rio) @work" into a calendar event.
//
// Design notes
// - Special tokens (d(), l(), @calendar, recurrence, duration, "all day") are
//   pulled out BEFORE date parsing, so e.g. a time inside d(...) can never be
//   mistaken for the event time.
// - Extracted text is replaced with spaces of equal length, so every match
//   keeps its position in the original input. That lets the popup highlight
//   exactly which words were understood.
// - Everything is computed in local time against an injectable `now`, which
//   keeps the tests deterministic.

import * as chrono from 'chrono-node';

const DAY_MS = 24 * 60 * 60 * 1000;
const DEFAULT_DURATION_MIN = 60;
const CALENDAR_BASE_URL = 'https://calendar.google.com/calendar/render';

// ---------------------------------------------------------------------------
// chrono setup
// ---------------------------------------------------------------------------

// Adds support for "on the 1st", "the 15th" (day of month without a month).
function buildChrono() {
  const custom = chrono.casual.clone();
  custom.parsers.push({
    pattern: () => /\b(?:on\s+)?the\s+(\d{1,2})(?:st|nd|rd|th)\b(?!\s+(?:of\s+)?[a-z]{3})/i,
    extract: (context, match) => {
      const day = parseInt(match[1], 10);
      if (day < 1 || day > 31) return null;
      const ref = context.refDate;
      let month = ref.getMonth();
      let year = ref.getFullYear();
      if (day < ref.getDate()) {
        month += 1;
        if (month > 11) { month = 0; year += 1; }
      }
      return { day, month: month + 1, year };
    }
  });
  return custom;
}

const parser = buildChrono();

// ---------------------------------------------------------------------------
// Token extraction helpers
// ---------------------------------------------------------------------------

const WEEKDAY_PATTERN = '(?:mon(?:day)?|tue(?:s(?:day)?)?|wed(?:nesday)?|thu(?:r(?:s(?:day)?)?)?|fri(?:day)?|sat(?:urday)?|sun(?:day)?)s?';
const WEEKDAY_CODES = { mo: 'MO', tu: 'TU', we: 'WE', th: 'TH', fr: 'FR', sa: 'SA', su: 'SU' };
const WEEKDAY_ORDER = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];
const WEEKDAY_SHORT = { SU: 'Sun', MO: 'Mon', TU: 'Tue', WE: 'Wed', TH: 'Thu', FR: 'Fri', SA: 'Sat' };

const NUMBER_WORDS = {
  a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6,
  seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, other: 2
};

function toNumber(word) {
  if (word == null) return 1;
  const w = String(word).trim().toLowerCase();
  if (w in NUMBER_WORDS) return NUMBER_WORDS[w];
  const n = parseFloat(w);
  return Number.isFinite(n) ? n : 1;
}

// Replace [start, end) with spaces so positions stay aligned with the input.
function mask(text, start, end) {
  return text.slice(0, start) + ' '.repeat(end - start) + text.slice(end);
}

// Finds `d(...)` / `l(...)` at a word boundary, with balanced parentheses.
// An unclosed token runs to the end of the text (useful while typing).
function extractParenToken(text, letter) {
  const re = new RegExp(`(^|[\\s,;])(${letter})\\(`, 'i');
  const m = re.exec(text);
  if (!m) return null;
  const start = m.index + m[1].length;
  const contentStart = start + 2;
  let depth = 1;
  let i = contentStart;
  for (; i < text.length; i++) {
    if (text[i] === '(') depth++;
    else if (text[i] === ')') {
      depth--;
      if (depth === 0) break;
    }
  }
  const closed = i < text.length;
  const end = closed ? i + 1 : text.length;
  const value = text.slice(contentStart, closed ? i : text.length).trim();
  return { start, end, value };
}

function extractCalendar(text) {
  const re = /(^|\s)@([a-z0-9]+)\b/gi;
  const found = [];
  let m;
  while ((m = re.exec(text)) !== null) {
    const start = m.index + m[1].length;
    found.push({ start, end: start + 1 + m[2].length, nickname: '@' + m[2].toLowerCase() });
  }
  return found;
}

function weekdayCodesIn(text) {
  const re = new RegExp(`\\b${WEEKDAY_PATTERN}\\b`, 'gi');
  const codes = [];
  let m;
  while ((m = re.exec(text)) !== null) {
    const code = WEEKDAY_CODES[m[0].slice(0, 2).toLowerCase()];
    if (code && !codes.includes(code)) codes.push(code);
  }
  return codes.sort((a, b) => WEEKDAY_ORDER.indexOf(a) - WEEKDAY_ORDER.indexOf(b));
}

const RECURRENCE_RULES = [
  {
    // every weekday / every weekend
    re: /\bevery\s+(week\s*day|week\s*end)s?\b/i,
    build: (m) => ({
      freq: 'WEEKLY',
      interval: 1,
      byday: /end/i.test(m[1]) ? ['SA', 'SU'] : ['MO', 'TU', 'WE', 'TH', 'FR']
    })
  },
  {
    // every Monday, every other Friday, every Mon and Wed, every tue/thu
    re: new RegExp(`\\bevery\\s+(other\\s+)?(${WEEKDAY_PATTERN}(?:\\s*(?:,|/|&|\\band\\b|\\bor\\b)?\\s*${WEEKDAY_PATTERN})*)\\b`, 'i'),
    build: (m) => ({ freq: 'WEEKLY', interval: m[1] ? 2 : 1, byday: weekdayCodesIn(m[2]) })
  },
  {
    // every day, every 2 weeks, every other month, every three years
    re: /\bevery\s+(?:(\d+|other|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)\s+)?(day|week|fortnight|month|quarter|year)s?\b/i,
    build: (m) => {
      const unit = m[2].toLowerCase();
      const n = toNumber(m[1]);
      if (unit === 'day') return { freq: 'DAILY', interval: n };
      if (unit === 'week') return { freq: 'WEEKLY', interval: n };
      if (unit === 'fortnight') return { freq: 'WEEKLY', interval: 2 * n };
      if (unit === 'month') return { freq: 'MONTHLY', interval: n };
      if (unit === 'quarter') return { freq: 'MONTHLY', interval: 3 * n };
      return { freq: 'YEARLY', interval: n };
    }
  },
  {
    re: /\beveryday\b/i,
    build: () => ({ freq: 'DAILY', interval: 1 })
  },
  {
    // Bare adverbs only at the very end ("Water plants 9am daily"), so a
    // title like "Weekly review" keeps its first word.
    re: /\b(daily|weekly|biweekly|fortnightly|monthly|quarterly|yearly|annually)\s*$/i,
    build: (m) => {
      const w = m[1].toLowerCase();
      if (w === 'daily') return { freq: 'DAILY', interval: 1 };
      if (w === 'weekly') return { freq: 'WEEKLY', interval: 1 };
      if (w === 'biweekly' || w === 'fortnightly') return { freq: 'WEEKLY', interval: 2 };
      if (w === 'monthly') return { freq: 'MONTHLY', interval: 1 };
      if (w === 'quarterly') return { freq: 'MONTHLY', interval: 3 };
      return { freq: 'YEARLY', interval: 1 };
    }
  }
];

function extractRecurrence(text) {
  let best = null;
  for (const rule of RECURRENCE_RULES) {
    const m = rule.re.exec(text);
    if (m && (!best || m.index < best.start)) {
      const rec = rule.build(m);
      if (rec.byday && rec.byday.length === 0) continue;
      rec.interval = Math.max(1, Math.round(rec.interval));
      best = { start: m.index, end: m.index + m[0].length, recurrence: rec };
    }
  }
  return best;
}

const DURATION_RULES = [
  {
    re: /\bfor\s+(?:half\s+an?\s+hour|30\s*mins?)\b/i,
    minutes: () => 30
  },
  {
    re: /\bfor\s+an?\s+hour\s+and\s+a\s+half\b/i,
    minutes: () => 90
  },
  {
    // for 2 hours, for 1.5h, for an hour, for 1h30m, for 2 hrs and 15 mins
    re: /\bfor\s+(\d+(?:\.\d+)?|an?|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)\s*(?:hours?|hrs?|h)(?![a-z])(?:\s*(?:and\s+)?(\d+)\s*(?:minutes?|mins?|m)\b)?/i,
    minutes: (m) => Math.round(toNumber(m[1]) * 60) + (m[2] ? parseInt(m[2], 10) : 0)
  },
  {
    re: /\bfor\s+(\d+)\s*(?:minutes?|mins?|m)\b/i,
    minutes: (m) => parseInt(m[1], 10)
  }
];

function extractDuration(text) {
  for (const rule of DURATION_RULES) {
    const m = rule.re.exec(text);
    if (m) {
      const minutes = rule.minutes(m);
      if (minutes > 0) return { start: m.index, end: m.index + m[0].length, minutes };
    }
  }
  return null;
}

// Links: pasted URLs go to the description; a video-call link becomes the
// location when none was given.
const MEETING_LINK = /(?:^|\.)(?:zoom\.us|meet\.google\.com|teams\.microsoft\.com|teams\.live\.com|webex\.com|whereby\.com)(?:[/:?#]|$)/i;

function extractLinks(text) {
  const re = /(^|[\s(])((?:https?:\/\/|www\.)[^\s]+)/gi;
  const links = [];
  let m;
  while ((m = re.exec(text)) !== null) {
    let url = m[2];
    // Drop trailing punctuation that is almost never part of a link.
    while (/[.,;:!?'"]$/.test(url) || (url.endsWith(')') && !url.includes('('))) {
      url = url.slice(0, -1);
    }
    const start = m.index + m[1].length;
    const href = /^www\./i.test(url) ? `https://${url}` : url;
    let host = '';
    try { host = new URL(href).hostname; } catch { /* keep empty */ }
    links.push({ start, end: start + url.length, url: href, meeting: MEETING_LINK.test(host) });
  }
  return links;
}

// How a repeating series ends: "until March 1", "for 6 weeks", "10 times".
// "for N days/weeks" on a one-off event instead makes it span that long.
const SPAN_RE = /\bfor\s+(\d+|a|an|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)\s+(day|week|month|year)s?\b/i;
const COUNT_RE = /\b(?:for\s+)?(\d+|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)\s+times\b/i;
const UNTIL_RE = /\b(?:until|till|til|through|thru|ending(?:\s+on)?)\s+/gi;

function extractUntil(text, now) {
  UNTIL_RE.lastIndex = 0;
  let m;
  while ((m = UNTIL_RE.exec(text)) !== null) {
    const after = m.index + m[0].length;
    const [result] = parser.parse(text.slice(after), now, { forwardDate: true });
    if (result && result.index === 0 && hasDate(result) && !hasTime(result)) {
      return { start: m.index, end: after + result.text.length, date: startOfDay(result.start.date()) };
    }
  }
  return null;
}

function addUnits(d, n, unit) {
  const r = new Date(d);
  if (unit === 'day') r.setDate(r.getDate() + n);
  if (unit === 'week') r.setDate(r.getDate() + 7 * n);
  if (unit === 'month') r.setMonth(r.getMonth() + n);
  if (unit === 'year') r.setFullYear(r.getFullYear() + n);
  return r;
}

// ---------------------------------------------------------------------------
// Date helpers
// ---------------------------------------------------------------------------

// chrono still handles "tonight" itself; other part-of-day words are handled
// by extractPartOfDay below.
const FUZZY_TIME_HOURS = [
  [/\btonight\b/i, 19]
];

// "morning", "night", "noon"... are a time only when tied to a day or framed
// as a time ("this morning", "Friday night", "at noon", "tomorrow evening").
// Otherwise they're part of the title: "Date night", "Morning run".
const PART_OF_DAY_HOURS = { morning: 9, afternoon: 14, evening: 19, night: 20, noon: 12, midnight: 0 };
const PART_OF_DAY_RE = new RegExp(
  `\\b(?:(this|in\\s+the|at|by|tomorrow|today|yesterday|${WEEKDAY_PATTERN})\\s+)?(morning|afternoon|evening|night|noon|midnight)\\b`,
  'gi'
);
const DAY_QUALIFIER = new RegExp(`^(?:tomorrow|today|yesterday|${WEEKDAY_PATTERN})$`, 'i');

function extractPartOfDay(text) {
  PART_OF_DAY_RE.lastIndex = 0;
  let time = null;    // first qualified match: { start, end, hour }
  const hide = [];    // unqualified words: kept in the title, hidden from chrono
  let m;
  while ((m = PART_OF_DAY_RE.exec(text)) !== null) {
    const hour = PART_OF_DAY_HOURS[m[2].toLowerCase()];
    const wordStart = m.index + m[0].length - m[2].length;
    const word = m[2].toLowerCase();
    if (!m[1] && word !== 'noon' && word !== 'midnight') {
      hide.push({ start: wordStart, end: m.index + m[0].length });
    } else if (!time) {
      // Leave a day word ("Friday", "tomorrow") for chrono to read as the date.
      const start = DAY_QUALIFIER.test(m[1]) ? wordStart : m.index;
      // "this morning" / "today at noon" stay today even when already past.
      const today = !!m[1] && /^(?:this|today)$/i.test(m[1]);
      time = { start, end: m.index + m[0].length, hour, today };
    }
  }
  return { time, hide };
}

const RELATIVE_DAY_WORDS = /\b(today|tomorrow|tonight|yesterday|week|month|year|weekend)\b/i;

function fuzzyHour(text) {
  for (const [re, hour] of FUZZY_TIME_HOURS) {
    if (re.test(text)) return hour;
  }
  return null;
}

function hasTime(result) {
  return result.start.isCertain('hour') || fuzzyHour(result.text) !== null;
}

function hasDate(result) {
  const s = result.start;
  return s.isCertain('day') || s.isCertain('weekday') || s.isCertain('month') ||
    RELATIVE_DAY_WORDS.test(result.text) || !hasTime(result);
}

function startOfDay(d) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

function addDays(d, n) {
  const r = new Date(d);
  r.setDate(r.getDate() + n);
  return r;
}

function withTime(day, hours, minutes) {
  return new Date(day.getFullYear(), day.getMonth(), day.getDate(), hours, minutes, 0, 0);
}

// Hour for a result, fixing chrono's choices for vague and AM/PM-less times:
// "at 1" / "2:30" mean afternoon, not 1am; "tonight" means 7pm, not 10pm.
function resolveHour(component, text) {
  let hour = component.get('hour');
  const minute = component.get('minute') || 0;
  if (!component.isCertain('hour')) {
    const fuzzy = fuzzyHour(text);
    if (fuzzy !== null) return { hour: fuzzy, minute: 0 };
  } else if (!component.isCertain('meridiem') && hour >= 1 && hour <= 7) {
    hour += 12;
  }
  return { hour, minute };
}

function formatGoogleDate(d, allDay) {
  const p = (n) => String(n).padStart(2, '0');
  const date = `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}`;
  if (allDay) return date;
  return `${date}T${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}`;
}

// ---------------------------------------------------------------------------
// Main parse
// ---------------------------------------------------------------------------

/**
 * Parse one event's text.
 * @param {string} text
 * @param {{ now?: Date }} [options]
 * @returns {{
 *   title: string, start: Date, end: Date, allDay: boolean,
 *   recurrence: null | { freq: string, interval: number, byday?: string[] },
 *   rrule: string | null, details: string, location: string,
 *   calendar: string | null, hasDate: boolean,
 *   spans: Array<{ kind: string, start: number, end: number }>,
 *   warnings: string[]
 * }}
 */
export function parseEvent(text, options = {}) {
  const now = options.now ? new Date(options.now) : new Date();
  const original = String(text ?? '');
  if (!original.trim()) {
    throw new Error('Type an event, like "Lunch tomorrow 1pm"');
  }

  let work = original;
  const spans = [];
  const warnings = [];

  // 1. Explicit tokens: d(details), l(location), @calendar
  let details = '';
  const detailToken = extractParenToken(work, 'd');
  if (detailToken) {
    details = detailToken.value;
    spans.push({ kind: 'details', start: detailToken.start, end: detailToken.end });
    work = mask(work, detailToken.start, detailToken.end);
  }

  let location = '';
  const locationToken = extractParenToken(work, 'l');
  if (locationToken) {
    location = locationToken.value;
    spans.push({ kind: 'location', start: locationToken.start, end: locationToken.end });
    work = mask(work, locationToken.start, locationToken.end);
  }

  const links = extractLinks(work);
  for (const link of links) {
    if (link.meeting && !location) {
      location = link.url;
    } else {
      details = details ? `${details}\n${link.url}` : link.url;
    }
    spans.push({ kind: link.meeting && location === link.url ? 'location' : 'details', start: link.start, end: link.end });
    work = mask(work, link.start, link.end);
  }

  let calendar = null;
  for (const c of extractCalendar(work)) {
    if (!calendar) calendar = c.nickname;
    spans.push({ kind: 'calendar', start: c.start, end: c.end });
    work = mask(work, c.start, c.end);
  }

  // 2. Recurrence, duration, "all day"
  let recurrence = null;
  const recurrenceToken = extractRecurrence(work);
  if (recurrenceToken) {
    recurrence = recurrenceToken.recurrence;
    spans.push({ kind: 'recurrence', start: recurrenceToken.start, end: recurrenceToken.end });
    work = mask(work, recurrenceToken.start, recurrenceToken.end);
  }

  let span = null; // { n, unit }: "for 6 weeks"
  const spanMatch = SPAN_RE.exec(work);
  if (spanMatch && (recurrence || /day|week/i.test(spanMatch[2]))) {
    span = { n: toNumber(spanMatch[1]), unit: spanMatch[2].toLowerCase() };
    spans.push({ kind: recurrence ? 'recurrence' : 'duration', start: spanMatch.index, end: spanMatch.index + spanMatch[0].length });
    work = mask(work, spanMatch.index, spanMatch.index + spanMatch[0].length);
  }

  if (recurrence) {
    const countMatch = COUNT_RE.exec(work);
    if (countMatch) {
      recurrence.count = Math.max(1, Math.round(toNumber(countMatch[1])));
      spans.push({ kind: 'recurrence', start: countMatch.index, end: countMatch.index + countMatch[0].length });
      work = mask(work, countMatch.index, countMatch.index + countMatch[0].length);
    } else if (!span) {
      const until = extractUntil(work, now);
      if (until) {
        recurrence.until = until.date;
        spans.push({ kind: 'recurrence', start: until.start, end: until.end });
        work = mask(work, until.start, until.end);
      }
    }
  }

  let durationMinutes = null;
  const durationToken = extractDuration(work);
  if (durationToken) {
    durationMinutes = durationToken.minutes;
    spans.push({ kind: 'duration', start: durationToken.start, end: durationToken.end });
    work = mask(work, durationToken.start, durationToken.end);
  }

  let explicitAllDay = false;
  const allDayMatch = /\ball[\s-]?day\b/i.exec(work);
  if (allDayMatch) {
    explicitAllDay = true;
    spans.push({ kind: 'date', start: allDayMatch.index, end: allDayMatch.index + allDayMatch[0].length });
    work = mask(work, allDayMatch.index, allDayMatch.index + allDayMatch[0].length);
  }

  const partOfDay = extractPartOfDay(work);
  if (partOfDay.time) {
    spans.push({ kind: 'date', start: partOfDay.time.start, end: partOfDay.time.end });
    work = mask(work, partOfDay.time.start, partOfDay.time.end);
  }

  // 3. Dates and times. "9/1-9/10" confuses chrono; an en dash (same length,
  //    so positions don't shift) makes it a proper range.
  let chronoText = work.replace(
    /(\d{1,2}\/\d{1,2}(?:\/\d{2,4})?)-(\d{1,2}\/\d{1,2}(?:\/\d{2,4})?)/g,
    '$1\u2013$2'
  );
  for (const h of partOfDay.hide) chronoText = mask(chronoText, h.start, h.end);
  const results = parser.parse(chronoText, now, { forwardDate: true });

  let dateSource = null;   // result that tells us the day
  let timeSource = null;   // result that tells us the time of day
  let rangeEndDate = null; // end day of a multi-day range ("9/1 to 9/10")
  const used = [];

  for (const r of results) {
    const rHasTime = hasTime(r);
    const rHasDate = hasDate(r);
    if (used.length === 0) {
      used.push(r);
      if (rHasDate) dateSource = r;
      if (rHasTime) timeSource = r;
      continue;
    }
    // Merge a separate time into a date-only match ("Monday team sync 9am")
    if (!timeSource && rHasTime && !(r.start.isCertain('day') || r.start.isCertain('weekday'))) {
      timeSource = r;
      used.push(r);
      continue;
    }
    // Merge a separate date into a time-only match ("9am standup tomorrow")
    if (!dateSource && rHasDate && !rHasTime) {
      dateSource = r;
      used.push(r);
      continue;
    }
    // Two plain dates next to each other form a range ("9/1 9/10")
    const prev = used[used.length - 1];
    const gap = chronoText.slice(prev.index + prev.text.length, r.index);
    if (dateSource && !timeSource && !dateSource.end && rHasDate && !rHasTime &&
        /^\s*(?:-|\u2013|to|through|thru|until|till)?\s*$/i.test(gap)) {
      rangeEndDate = startOfDay(r.start.date());
      used.push(r);
    }
  }

  for (const r of used) {
    spans.push({ kind: 'date', start: r.index, end: r.index + r.text.length });
  }

  const partOfDayHour = partOfDay.time ? partOfDay.time.hour : null;
  const timed = !explicitAllDay && (timeSource !== null || durationMinutes !== null || partOfDayHour !== null);
  let start;
  let end;

  // Day of the event
  let day;
  if (dateSource) {
    day = startOfDay(dateSource.start.date());
  } else {
    day = startOfDay(now);
  }

  if (timed) {
    let hour;
    let minute;
    if (timeSource) {
      ({ hour, minute } = resolveHour(timeSource.start, timeSource.text));
      // Relative times like "in 30 minutes" carry their own exact date.
      if (timeSource === dateSource && timeSource.start.isCertain('day') &&
          timeSource.start.isCertain('hour') && timeSource.start.isCertain('minute') &&
          /\b(in|ago|from now|later)\b/i.test(timeSource.text)) {
        day = startOfDay(timeSource.start.date());
      }
    } else if (partOfDayHour !== null) {
      hour = partOfDayHour;
      minute = 0;
    } else {
      // Duration but no time: start at the next quarter hour today, or 9am.
      if (day.getTime() === startOfDay(now).getTime()) {
        const next = new Date(now);
        next.setSeconds(0, 0);
        next.setMinutes(Math.ceil((next.getMinutes() + 1) / 15) * 15);
        hour = next.getHours();
        minute = next.getMinutes();
        day = startOfDay(next);
      } else {
        hour = 9;
        minute = 0;
      }
    }
    start = withTime(day, hour, minute);

    // A bare time that has already passed today means tomorrow.
    if (!dateSource && start < now && !(partOfDay.time && partOfDay.time.today)) {
      start = addDays(start, 1);
      day = startOfDay(start);
    }
  } else {
    start = day;
  }

  // Weekly rules with specific days: start on the first matching day.
  if (recurrence && recurrence.byday && recurrence.byday.length) {
    let candidate = startOfDay(start);
    const explicitDay = dateSource && dateSource.start.isCertain('day');
    if (!explicitDay && timed && candidate.getTime() === startOfDay(now).getTime() && start < now) {
      candidate = addDays(candidate, 1);
    }
    for (let i = 0; i < 7; i++) {
      const code = WEEKDAY_ORDER[addDays(candidate, i).getDay()];
      if (recurrence.byday.includes(code)) {
        candidate = addDays(candidate, i);
        break;
      }
    }
    start = timed ? withTime(candidate, start.getHours(), start.getMinutes()) : candidate;
  }

  // End
  if (timed) {
    const endComponent = timeSource && timeSource.end;
    if (endComponent && endComponent.isCertain('hour')) {
      let endHour = endComponent.get('hour');
      const endMinute = endComponent.get('minute') || 0;
      if (!endComponent.isCertain('meridiem') && endHour < 12 &&
          withTime(start, endHour, endMinute) <= start) {
        endHour += 12;
      }
      end = withTime(start, endHour, endMinute);
      if (end <= start) end = addDays(end, 1);
    } else {
      end = new Date(start.getTime() + (durationMinutes || DEFAULT_DURATION_MIN) * 60 * 1000);
    }
  } else {
    let lastDay = rangeEndDate;
    if (!lastDay && dateSource && dateSource.end) {
      lastDay = startOfDay(dateSource.end.date());
    }
    if (lastDay && lastDay >= start) {
      end = addDays(lastDay, 1); // Google all-day end dates are exclusive
    } else {
      end = addDays(start, 1);
    }
  }

  // "for 6 weeks": a repeating series ends after that long; a one-off event
  // spans that many days.
  if (span) {
    if (recurrence) {
      recurrence.until = addDays(addUnits(startOfDay(start), span.n, span.unit), -1);
    } else if (timed) {
      end = addUnits(end, span.n, span.unit);
      end = addDays(end, -1);
    } else {
      end = addUnits(start, span.n, span.unit);
    }
  }
  if (recurrence && recurrence.until && recurrence.until < startOfDay(start)) {
    warnings.push('The repeat ends before the first event');
  }

  // 4. Title = whatever wasn't recognised, minus dangling connector words.
  let title = buildTitle(original, spans);
  // "Every Monday team sync" -> "Team sync": keep the user's capitalisation.
  const firstChar = original.trimStart()[0] || '';
  if (title && firstChar !== firstChar.toLowerCase() && title[0] === title[0].toLowerCase()) {
    title = title[0].toUpperCase() + title.slice(1);
  }

  const hasDateInfo = used.length > 0 || explicitAllDay || durationMinutes !== null || !!span ||
    partOfDayHour !== null ||
    !!(recurrence && recurrence.byday);
  if (!hasDateInfo) {
    warnings.push('No date found, so this is all day today');
  }
  if (!title) {
    warnings.push('No title yet');
  }

  return {
    title,
    start,
    end,
    allDay: !timed,
    recurrence,
    rrule: recurrence ? toRRule(recurrence, !timed) : null,
    details,
    location,
    calendar,
    hasDate: hasDateInfo,
    spans: spans.sort((a, b) => a.start - b.start),
    warnings
  };
}

const CONNECTOR_BEFORE = /\b(?:at|on|from|starting|beginning|by|due|this|next|until|till|til|through|thru)\s*$/i;

function buildTitle(original, spans) {
  const sorted = [...spans].sort((a, b) => a.start - b.start);
  let out = '';
  let cursor = 0;
  for (const span of sorted) {
    if (span.start < cursor) {
      cursor = Math.max(cursor, span.end);
      continue;
    }
    let piece = original.slice(cursor, span.start);
    // Drop a connector like "at" / "on" that only introduced the removed text.
    if (span.kind === 'date' || span.kind === 'recurrence') {
      piece = piece.replace(CONNECTOR_BEFORE, '');
    }
    out += piece + ' ';
    cursor = span.end;
  }
  out += original.slice(cursor);
  return out
    .replace(/\(\s*\)|\[\s*\]/g, ' ')
    .replace(/\s+/g, ' ')
    .replace(/\s+([,.!?])/g, '$1')
    .replace(/([,.!?])(?=[,.!?])/g, '')
    .replace(/^[\s,;:\-\u2013]+|[\s,;:.\-\u2013]+$/g, '')
    .trim();
}

export function toRRule(recurrence, allDay = false) {
  let rule = `RRULE:FREQ=${recurrence.freq};INTERVAL=${recurrence.interval}`;
  if (recurrence.byday && recurrence.byday.length) {
    rule += `;BYDAY=${recurrence.byday.join(',')}`;
  }
  if (recurrence.count) {
    rule += `;COUNT=${recurrence.count}`;
  } else if (recurrence.until) {
    if (allDay) {
      rule += `;UNTIL=${formatGoogleDate(recurrence.until, true)}`;
    } else {
      // Timed series: the end of that day in local time, written in UTC.
      const u = new Date(recurrence.until);
      u.setHours(23, 59, 59, 0);
      const p = (n) => String(n).padStart(2, '0');
      rule += `;UNTIL=${u.getUTCFullYear()}${p(u.getUTCMonth() + 1)}${p(u.getUTCDate())}T${p(u.getUTCHours())}${p(u.getUTCMinutes())}${p(u.getUTCSeconds())}Z`;
    }
  }
  return rule;
}

// ---------------------------------------------------------------------------
// Multiple events
// ---------------------------------------------------------------------------

/** Split on ';' that are not inside parentheses. Keeps each piece's offset. */
export function splitSegments(text) {
  const segments = [];
  let depth = 0;
  let start = 0;
  const input = String(text ?? '');
  for (let i = 0; i <= input.length; i++) {
    const ch = input[i];
    if (ch === '(') depth++;
    else if (ch === ')') depth = Math.max(0, depth - 1);
    if (i === input.length || (ch === ';' && depth === 0)) {
      const raw = input.slice(start, i);
      const lead = raw.length - raw.trimStart().length;
      const trimmed = raw.trim();
      if (trimmed) segments.push({ text: trimmed, offset: start + lead });
      start = i + 1;
    }
  }
  return segments;
}

/**
 * Parse everything the user typed. Each entry is either a parsed event or an
 * error, so callers can show problems per event instead of dropping them.
 * @param {string} text
 * @param {{ now?: Date, calendars?: Record<string,string> }} [options]
 */
export function parseInput(text, options = {}) {
  const calendars = normalizeCalendars(options.calendars);
  return splitSegments(text).map(({ text: segment, offset }) => {
    try {
      const event = parseEvent(segment, options);
      let calendarId = null;
      let usedDefault = false;
      const fallback = options.defaultCalendar ? options.defaultCalendar.toLowerCase() : null;
      if (!event.calendar && fallback && calendars[fallback]) {
        calendarId = calendars[fallback];
        usedDefault = true;
      } else if (event.calendar) {
        calendarId = calendars[event.calendar] || null;
        if (!calendarId && options.calendars) {
          return {
            ok: false,
            text: segment,
            offset,
            event,
            error: `Unknown calendar ${event.calendar}. Add it in Settings.`
          };
        }
      }
      return { ok: true, text: segment, offset, event, calendarId, usedDefault, calendarName: usedDefault ? fallback : event.calendar };
    } catch (error) {
      return { ok: false, text: segment, offset, event: null, error: error.message };
    }
  });
}

function normalizeCalendars(calendars) {
  const out = {};
  for (const [nick, id] of Object.entries(calendars || {})) {
    out[nick.toLowerCase()] = id;
  }
  return out;
}

// ---------------------------------------------------------------------------
// Output: Google Calendar URLs and human-readable descriptions
// ---------------------------------------------------------------------------

export function googleDates(event) {
  return `${formatGoogleDate(event.start, event.allDay)}/${formatGoogleDate(event.end, event.allDay)}`;
}

function localTimeZone() {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || '';
  } catch {
    return '';
  }
}

export function buildEventUrl(event, { calendarId } = {}) {
  const params = new URLSearchParams();
  params.set('action', 'TEMPLATE');
  params.set('text', event.title);
  params.set('dates', googleDates(event));
  if (event.details) params.set('details', event.details);
  if (event.location) params.set('location', event.location);
  if (event.rrule) params.set('recur', event.rrule);
  if (!event.allDay) {
    const tz = localTimeZone();
    if (tz) params.set('ctz', tz);
  }
  if (calendarId) params.set('src', calendarId);
  return `${CALENDAR_BASE_URL}?${params}`;
}

/** Backwards-compatible helper: URLs for every event that parses. */
export function createEventUrls(text, _lang, options = {}) {
  return parseInput(text, options)
    .filter((entry) => entry.ok)
    .map((entry) => buildEventUrl(entry.event, { calendarId: entry.calendarId }));
}

/** Backwards-compatible helper with the old return shape. */
export function parse(text, _lang, options = {}) {
  const event = parseEvent(text, options);
  return {
    text: event.title,
    dates: googleDates(event),
    recur: event.rrule,
    details: event.details,
    location: event.location
  };
}

function sameDay(a, b) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

function formatDay(d, now) {
  const today = startOfDay(now);
  const diff = Math.round((startOfDay(d) - today) / DAY_MS);
  const dateLabel = d.toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    ...(d.getFullYear() !== now.getFullYear() ? { year: 'numeric' } : {})
  });
  if (diff === 0) return `Today, ${dateLabel}`;
  if (diff === 1) return `Tomorrow, ${dateLabel}`;
  if (diff === -1) return `Yesterday, ${dateLabel}`;
  return dateLabel;
}

function formatTime(d) {
  return d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
}

/** e.g. "Tomorrow, Sun, Dec 20 · 2:00 PM – 3:00 PM" or "Tue, Sep 1 – Thu, Sep 10 · All day" */
export function describeWhen(event, now = new Date()) {
  if (event.allDay) {
    const lastDay = addDays(event.end, -1);
    if (sameDay(event.start, lastDay)) {
      return `${formatDay(event.start, now)} · All day`;
    }
    return `${formatDay(event.start, now)} – ${formatDay(lastDay, now)} · All day`;
  }
  if (sameDay(event.start, event.end)) {
    return `${formatDay(event.start, now)} · ${formatTime(event.start)} – ${formatTime(event.end)}`;
  }
  return `${formatDay(event.start, now)} ${formatTime(event.start)} – ${formatDay(event.end, now)} ${formatTime(event.end)}`;
}

/** e.g. "Every week on Mon, Wed", "Every 2 weeks", "Every weekday" */
export function describeRecurrence(recurrence) {
  if (!recurrence) return '';
  const base = describeRepeat(recurrence);
  if (recurrence.count) return `${base}, ${recurrence.count} times`;
  if (recurrence.until) {
    const u = recurrence.until;
    const label = u.toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      ...(u.getFullYear() !== new Date().getFullYear() ? { year: 'numeric' } : {})
    });
    return `${base}, until ${label}`;
  }
  return base;
}

function describeRepeat(recurrence) {
  const { freq, interval, byday } = recurrence;
  const unit = { DAILY: 'day', WEEKLY: 'week', MONTHLY: 'month', YEARLY: 'year' }[freq];
  if (byday && byday.length) {
    const key = byday.join(',');
    if (interval === 1 && key === 'MO,TU,WE,TH,FR') return 'Every weekday (Mon–Fri)';
    if (interval === 1 && key === 'SU,SA') return 'Every weekend';
    const days = byday.map((c) => WEEKDAY_SHORT[c]).join(', ');
    return interval === 1 ? `Every week on ${days}` : `Every ${interval} weeks on ${days}`;
  }
  return interval === 1 ? `Every ${unit}` : `Every ${interval} ${unit}s`;
}
