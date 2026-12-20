import { createEventUrls } from '../src/helpers.js';
import { parseEvent, parseInput, buildEventUrl, describeRecurrence, splitSegments } from '../src/parser.js';
import { processCalendarSubstitutions, validateCalendar, truncateCalendarId } from '../src/shared-utils.js';

// Test data for calendar substitutions
const mockSavedCalendars = {
  '@work': 'john.doe@company.com',
  '@personal': 'john.doe@gmail.com',
  '@gym': 'fitness@gymclub.com',
  '@family': 'family.calendar@shared.com'
};

// ANSI color codes for console output
const colors = {
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  reset: '\x1b[0m',
  bold: '\x1b[1m'
};

class TestRunner {
  constructor() {
    this.tests = [];
    this.results = {
      passed: 0,
      failed: 0,
      total: 0
    };
  }

  test(name, testFn) {
    this.tests.push({ name, testFn });
  }

  async run() {
    console.log(`${colors.bold}${colors.blue}🧪 Running Google Calendar NLP Tests${colors.reset}\n`);
    
    for (const { name, testFn } of this.tests) {
      try {
        await testFn();
        this.results.passed++;
        console.log(`${colors.green}✅ ${name}${colors.reset}`);
      } catch (error) {
        this.results.failed++;
        console.log(`${colors.red}❌ ${name}${colors.reset}`);
        console.log(`   ${colors.red}Error: ${error.message}${colors.reset}`);
      }
      this.results.total++;
    }

    this.printSummary();
    return this.results.failed === 0;
  }

  printSummary() {
    console.log(`\n${colors.bold}📊 Test Results:${colors.reset}`);
    console.log(`${colors.green}Passed: ${this.results.passed}${colors.reset}`);
    console.log(`${colors.red}Failed: ${this.results.failed}${colors.reset}`);
    console.log(`Total: ${this.results.total}`);
    
    if (this.results.failed === 0) {
      console.log(`\n${colors.bold}${colors.green}🎉 All tests passed!${colors.reset}`);
    } else {
      console.log(`\n${colors.bold}${colors.red}💥 ${this.results.failed} test(s) failed${colors.reset}`);
    }
  }

  expect(actual, message = '') {
    return {
      toBe(expected) {
        if (actual !== expected) {
          throw new Error(`${message}\nExpected: ${JSON.stringify(expected)}\nActual: ${JSON.stringify(actual)}`);
        }
      },
      toContain(expected) {
        if (!actual.includes(expected)) {
          throw new Error(`${message}\nExpected "${actual}" to contain "${expected}"`);
        }
      },
      toMatch(regex) {
        if (!regex.test(actual)) {
          throw new Error(`${message}\nExpected "${actual}" to match ${regex}`);
        }
      },
      toThrow(expectedError) {
        try {
          if (typeof actual === 'function') {
            actual();
          }
          throw new Error(`${message}\nExpected function to throw, but it didn't`);
        } catch (error) {
          if (expectedError && !error.message.includes(expectedError)) {
            throw new Error(`${message}\nExpected error containing "${expectedError}", got "${error.message}"`);
          }
        }
      },
      toHaveLength(expected) {
        if (actual.length !== expected) {
          throw new Error(`${message}\nExpected array length ${expected}, got ${actual.length}`);
        }
      }
    };
  }
}

// Helper function to extract date range from URL
function extractDateRange(url) {
  const match = url.match(/dates=([^&]+)/);
  return match ? decodeURIComponent(match[1]) : null;
}

// Helper function to extract event text from URL
function extractEventText(url) {
  const match = url.match(/text=([^&]+)/);
  return match ? decodeURIComponent(match[1].replace(/\+/g, ' ')) : null;
}

// Helper function to extract calendar source from URL
function extractCalendarSource(url) {
  const match = url.match(/src=([^&]+)/);
  return match ? decodeURIComponent(match[1]) : null;
}

const runner = new TestRunner();

// =============================================================================
// DATE PARSING TESTS
// =============================================================================

runner.test('Numeric date ranges - Original issue fix', () => {
  const urls = createEventUrls('trip 9/1-9/10');
  runner.expect(urls).toHaveLength(1);
  
  const eventText = extractEventText(urls[0]);
  const dateRange = extractDateRange(urls[0]);
  
  runner.expect(eventText).toBe('trip');
  runner.expect(dateRange).toMatch(/^\d{4}0901\/\d{4}0911$/);
});

runner.test('Numeric date ranges with spaces - Space handling fix', () => {
  const urls = createEventUrls('trip 9/1 - 9/10');
  runner.expect(urls).toHaveLength(1);
  
  const eventText = extractEventText(urls[0]);
  const dateRange = extractDateRange(urls[0]);
  
  runner.expect(eventText).toBe('trip');
  runner.expect(dateRange).toMatch(/^\d{4}0901\/\d{4}0911$/);
});

runner.test('Various numeric date range formats', () => {
  const testCases = [
    { input: 'vacation 12/25-12/26', expectedText: 'vacation' },
    { input: 'conference 1/1/2026-1/7/2026', expectedText: 'conference' },
    { input: 'workshop 3/15-3/17', expectedText: 'workshop' },
    { input: 'meeting 12/1/25-12/3/25', expectedText: 'meeting' }
  ];

  testCases.forEach(({ input, expectedText }) => {
    const urls = createEventUrls(input);
    runner.expect(urls).toHaveLength(1);
    runner.expect(extractEventText(urls[0])).toBe(expectedText);
  });
});

runner.test('Text-based date ranges still work', () => {
  const urls = createEventUrls('trip sep 1 - sep 10');
  runner.expect(urls).toHaveLength(1);
  
  const eventText = extractEventText(urls[0]);
  const dateRange = extractDateRange(urls[0]);
  
  runner.expect(eventText).toBe('trip');
  runner.expect(dateRange).toMatch(/^\d{4}0901\/\d{4}0911$/);
});

runner.test('Single dates not affected by fix', () => {
  const urls = createEventUrls('meeting 9/1');
  runner.expect(urls).toHaveLength(1);
  runner.expect(extractEventText(urls[0])).toBe('meeting');
});

// =============================================================================
// SINGLE NUMERIC DATE TESTS (M/D FORMAT)
// =============================================================================

runner.test('Single numeric date - basic M/D format (2/2)', () => {
  const urls = createEventUrls('meeting 2/2');
  runner.expect(urls).toHaveLength(1);
  
  const eventText = extractEventText(urls[0]);
  const dateRange = extractDateRange(urls[0]);
  
  runner.expect(eventText).toBe('meeting');
  runner.expect(dateRange).toContain('0202'); // February 2nd
});

runner.test('Single numeric date - M/DD format (7/13)', () => {
  const urls = createEventUrls('dinner 7/13');
  runner.expect(urls).toHaveLength(1);
  
  const eventText = extractEventText(urls[0]);
  const dateRange = extractDateRange(urls[0]);
  
  runner.expect(eventText).toBe('dinner');
  runner.expect(dateRange).toContain('0713'); // July 13th
});

runner.test('Single numeric date - MM/DD format (12/25)', () => {
  const urls = createEventUrls('holiday 12/25');
  runner.expect(urls).toHaveLength(1);
  
  const eventText = extractEventText(urls[0]);
  const dateRange = extractDateRange(urls[0]);
  
  runner.expect(eventText).toBe('holiday');
  runner.expect(dateRange).toContain('1225'); // December 25th
});

runner.test('Single numeric date with time (2/14 7pm)', () => {
  const urls = createEventUrls('dinner 2/14 7pm');
  runner.expect(urls).toHaveLength(1);
  
  const eventText = extractEventText(urls[0]);
  const dateRange = extractDateRange(urls[0]);
  
  runner.expect(eventText).toBe('dinner');
  runner.expect(dateRange).toContain('0214'); // February 14th
  runner.expect(dateRange).toContain('T19'); // 7pm = 19:00
});

runner.test('Single numeric date with description (3/17)', () => {
  const urls = createEventUrls('party 3/17 d(St Patricks Day)');
  runner.expect(urls).toHaveLength(1);
  
  const eventText = extractEventText(urls[0]);
  const dateRange = extractDateRange(urls[0]);
  
  runner.expect(eventText).toBe('party');
  runner.expect(dateRange).toContain('0317'); // March 17th
  runner.expect(urls[0]).toContain('details=St+Patricks+Day');
});

runner.test('Single numeric date with location (5/5)', () => {
  const urls = createEventUrls('lunch 5/5 l(Mexican Restaurant)');
  runner.expect(urls).toHaveLength(1);
  
  const eventText = extractEventText(urls[0]);
  const dateRange = extractDateRange(urls[0]);
  
  runner.expect(eventText).toBe('lunch');
  runner.expect(dateRange).toContain('0505'); // May 5th
  runner.expect(urls[0]).toContain('location=Mexican+Restaurant');
});

runner.test('Single numeric date with recurrence (1/1 every year)', () => {
  const urls = createEventUrls('new year celebration 1/1 every year');
  runner.expect(urls).toHaveLength(1);
  
  const eventText = extractEventText(urls[0]);
  const dateRange = extractDateRange(urls[0]);
  
  runner.expect(eventText).toBe('new year celebration');
  runner.expect(dateRange).toContain('0101'); // January 1st
  runner.expect(urls[0]).toContain('recur=RRULE%3AFREQ%3DYEARLY');
});

runner.test('Multiple events with single numeric dates', () => {
  const urls = createEventUrls('meeting 2/2 3pm; lunch 2/14');
  runner.expect(urls).toHaveLength(2);
  
  runner.expect(extractEventText(urls[0])).toBe('meeting');
  runner.expect(extractDateRange(urls[0])).toContain('0202');
  
  runner.expect(extractEventText(urls[1])).toBe('lunch');
  runner.expect(extractDateRange(urls[1])).toContain('0214');
});

runner.test('Time ranges not affected by fix', () => {
  const urls = createEventUrls('lunch 1pm-2pm');
  runner.expect(urls).toHaveLength(1);
  runner.expect(extractEventText(urls[0])).toBe('lunch');
});

runner.test('Hyphenated words not affected', () => {
  const urls = createEventUrls('co-op meeting tomorrow');
  runner.expect(urls).toHaveLength(1);
  runner.expect(extractEventText(urls[0])).toBe('co-op meeting');
});

// =============================================================================
// DESCRIPTION AND LOCATION TESTS
// =============================================================================

runner.test('Event descriptions with d()', () => {
  const urls = createEventUrls('Meeting tomorrow d(discuss project timeline)');
  runner.expect(urls).toHaveLength(1);
  
  const url = urls[0];
  runner.expect(extractEventText(url)).toBe('Meeting');
  runner.expect(url).toContain('details=discuss+project+timeline');
});

runner.test('Event locations with l()', () => {
  const urls = createEventUrls('Dinner tomorrow l(Applebees)');
  runner.expect(urls).toHaveLength(1);
  
  const url = urls[0];
  runner.expect(extractEventText(url)).toBe('Dinner');
  runner.expect(url).toContain('location=Applebees');
});

runner.test('Combined description and location', () => {
  const urls = createEventUrls('Team meeting tomorrow d(sprint planning) l(Conference Room A)');
  runner.expect(urls).toHaveLength(1);
  
  const url = urls[0];
  runner.expect(extractEventText(url)).toBe('Team meeting');
  runner.expect(url).toContain('details=sprint+planning');
  runner.expect(url).toContain('location=Conference+Room+A');
});

runner.test('Complex descriptions with special characters', () => {
  const urls = createEventUrls('Project review tomorrow d(Review Q3 metrics & discuss next steps)');
  runner.expect(urls).toHaveLength(1);
  
  const url = urls[0];
  runner.expect(extractEventText(url)).toBe('Project review');
  runner.expect(url).toContain('details=Review+Q3+metrics+%26+discuss+next+steps');
});

// =============================================================================
// RECURRENCE TESTS
// =============================================================================

runner.test('Daily recurrence', () => {
  const urls = createEventUrls('Standup every day 9am');
  runner.expect(urls).toHaveLength(1);
  
  const url = urls[0];
  runner.expect(extractEventText(url)).toBe('Standup');
  runner.expect(url).toContain('recur=RRULE%3AFREQ%3DDAILY%3BINTERVAL%3D1');
});

runner.test('Weekly recurrence', () => {
  const urls = createEventUrls('Team meeting tomorrow every week');
  runner.expect(urls).toHaveLength(1);
  
  const url = urls[0];
  runner.expect(extractEventText(url)).toBe('Team meeting');
  runner.expect(url).toContain('recur=RRULE%3AFREQ%3DWEEKLY%3BINTERVAL%3D1');
});

runner.test('Monthly recurrence', () => {
  const urls = createEventUrls('Board meeting tomorrow every month');
  runner.expect(urls).toHaveLength(1);
  
  const url = urls[0];
  runner.expect(url).toContain('recur=RRULE%3AFREQ%3DMONTHLY%3BINTERVAL%3D1');
});

runner.test('Yearly recurrence', () => {
  const urls = createEventUrls('Birthday party tomorrow every year');
  runner.expect(urls).toHaveLength(1);
  
  const url = urls[0];
  runner.expect(url).toContain('recur=RRULE%3AFREQ%3DYEARLY%3BINTERVAL%3D1');
});

runner.test('Custom interval recurrence', () => {
  const urls = createEventUrls('Dentist appointment tomorrow every 6 weeks');
  runner.expect(urls).toHaveLength(1);
  
  const url = urls[0];
  runner.expect(url).toContain('recur=RRULE%3AFREQ%3DWEEKLY%3BINTERVAL%3D6');
});

// =============================================================================
// MULTIPLE EVENTS TESTS
// =============================================================================

runner.test('Multiple events separated by semicolon', () => {
  const urls = createEventUrls('Meeting 2pm; Lunch 5pm');
  runner.expect(urls).toHaveLength(2);
  
  runner.expect(extractEventText(urls[0])).toBe('Meeting');
  runner.expect(extractEventText(urls[1])).toBe('Lunch');
});

runner.test('Multiple events with different features', () => {
  const urls = createEventUrls('Meeting d(important) 2pm; Lunch l(cafe) 1pm; Workout every day 6am');
  runner.expect(urls).toHaveLength(3);
  
  // Check first event has description
  runner.expect(urls[0]).toContain('details=important');
  
  // Check second event has location
  runner.expect(urls[1]).toContain('location=cafe');
  
  // Check third event has recurrence
  runner.expect(urls[2]).toContain('recur=RRULE%3AFREQ%3DDAILY');
});

runner.test('Multiple events with date ranges', () => {
  const urls = createEventUrls('Vacation 9/1-9/10; Conference 10/15-10/17');
  runner.expect(urls).toHaveLength(2);
  
  runner.expect(extractEventText(urls[0])).toBe('Vacation');
  runner.expect(extractEventText(urls[1])).toBe('Conference');
});

// =============================================================================
// CALENDAR SUBSTITUTION TESTS
// =============================================================================

runner.test('Calendar substitution - basic nickname', async () => {
  const result = await processCalendarSubstitutions('Meeting tomorrow 2pm @work', mockSavedCalendars);
  
  runner.expect(result.processedText).toBe('Meeting tomorrow 2pm');
  runner.expect(result.calendarId).toBe('john.doe@company.com');
});

runner.test('Calendar substitution - multiple nicknames uses first', async () => {
  const result = await processCalendarSubstitutions('Meeting @work and @personal', mockSavedCalendars);
  
  runner.expect(result.processedText).toBe('Meeting  and @personal');
  runner.expect(result.calendarId).toBe('john.doe@company.com');
});

runner.test('Calendar substitution - no nickname returns null', async () => {
  const result = await processCalendarSubstitutions('Meeting tomorrow 2pm', mockSavedCalendars);
  
  runner.expect(result.processedText).toBe('Meeting tomorrow 2pm');
  runner.expect(result.calendarId).toBe(null);
});

runner.test('Calendar substitution - unknown nickname throws error', async () => {
  try {
    await processCalendarSubstitutions('Meeting @unknown', mockSavedCalendars);
    throw new Error('Should have thrown an error');
  } catch (error) {
    runner.expect(error.message).toContain('Calendar nickname "@unknown" not found');
  }
});

runner.test('Calendar substitution - with date ranges', async () => {
  const result = await processCalendarSubstitutions('Vacation 9/1-9/10 @personal', mockSavedCalendars);
  
  runner.expect(result.processedText).toBe('Vacation 9/1-9/10');
  runner.expect(result.calendarId).toBe('john.doe@gmail.com');
});

runner.test('Calendar substitution - with description and location', async () => {
  const result = await processCalendarSubstitutions('Meeting d(important) l(office) @work', mockSavedCalendars);
  
  runner.expect(result.processedText).toBe('Meeting d(important) l(office)');
  runner.expect(result.calendarId).toBe('john.doe@company.com');
});

// =============================================================================
// VALIDATION TESTS
// =============================================================================

runner.test('Calendar validation - valid email and nickname', () => {
  const result = validateCalendar('@work', 'john.doe@company.com');
  runner.expect(result).toBe('@work');
});

runner.test('Calendar validation - auto-adds @ to nickname', () => {
  const result = validateCalendar('work', 'john.doe@company.com');
  runner.expect(result).toBe('@work');
});

runner.test('Calendar validation - invalid email throws error', () => {
  runner.expect(() => validateCalendar('@work', 'invalid-email')).toThrow("doesn't look like a calendar ID");
});

runner.test('Calendar validation - invalid nickname throws error', () => {
  runner.expect(() => validateCalendar('@work-team', 'john@company.com')).toThrow('Nicknames can only use letters and numbers');
});

runner.test('Calendar validation - missing fields throws error', () => {
  runner.expect(() => validateCalendar('', 'john@company.com')).toThrow('Enter a nickname and a calendar ID');
  runner.expect(() => validateCalendar('@work', '')).toThrow('Enter a nickname and a calendar ID');
});

// =============================================================================
// UTILITY FUNCTION TESTS
// =============================================================================

runner.test('Truncate calendar ID - short IDs unchanged', () => {
  const shortId = 'test@example.com';
  runner.expect(truncateCalendarId(shortId)).toBe(shortId);
});

runner.test('Truncate calendar ID - long IDs truncated', () => {
  const longId = 'very.long.calendar.name.that.exceeds.thirty.characters@example.com';
  const truncated = truncateCalendarId(longId);
  
  runner.expect(truncated).toHaveLength(33); // 30 chars + '...'
  runner.expect(truncated).toContain('...');
});

// =============================================================================
// INTEGRATION TESTS
// =============================================================================

runner.test('Full integration - complex event with all features', () => {
  const urls = createEventUrls('Team sprint planning tomorrow d(Plan next 2 weeks of work) l(Conference Room B) every 2 weeks');
  runner.expect(urls).toHaveLength(1);
  
  const url = urls[0];
  runner.expect(extractEventText(url)).toBe('Team sprint planning');
  runner.expect(url).toContain('details=Plan+next+2+weeks+of+work');
  runner.expect(url).toContain('location=Conference+Room+B');
  runner.expect(url).toContain('recur=RRULE%3AFREQ%3DWEEKLY%3BINTERVAL%3D2');
});

runner.test('Full integration - multiple complex events', () => {
  const urls = createEventUrls('Project kickoff tomorrow d(Initial planning) l(Main office); Daily standup tomorrow every day; Retrospective tomorrow every 2 weeks');
  runner.expect(urls).toHaveLength(3);
  
  // Kickoff event
  runner.expect(urls[0]).toContain('details=Initial+planning');
  runner.expect(urls[0]).toContain('location=Main+office');
  
  // Daily standup
  runner.expect(urls[1]).toContain('recur=RRULE%3AFREQ%3DDAILY');
  
  // Retrospective  
  runner.expect(urls[2]).toContain('recur=RRULE%3AFREQ%3DWEEKLY%3BINTERVAL%3D2');
});

runner.test('Edge case - empty input', () => {
  const urls = createEventUrls('');
  runner.expect(urls).toHaveLength(0);
});

runner.test('Edge case - only semicolons', () => {
  const urls = createEventUrls(';;;');
  runner.expect(urls).toHaveLength(0);
});

runner.test('Edge case - whitespace only', () => {
  const urls = createEventUrls('   ');
  runner.expect(urls).toHaveLength(0);
});

// =============================================================================
// ADDITIONAL EDGE CASE TESTS
// =============================================================================

runner.test('Edge case - calendar nickname with numbers', async () => {
  const testCalendars = { '@gym123': 'fitness123@example.com' };
  const result = await processCalendarSubstitutions('Workout @gym123', testCalendars);
  
  runner.expect(result.processedText).toBe('Workout');
  runner.expect(result.calendarId).toBe('fitness123@example.com');
});

runner.test('Edge case - mixed date formats work correctly', () => {
  const urls = createEventUrls('Meeting 9/1 2pm; Conference sep 15 - sep 17; Daily standup tomorrow every day');
  runner.expect(urls).toHaveLength(3);
  
  // First event should have single date
  runner.expect(extractEventText(urls[0])).toBe('Meeting');
  
  // Second event should have date range  
  runner.expect(extractEventText(urls[1])).toBe('Conference');
  
  // Third event should have recurrence
  runner.expect(urls[2]).toContain('recur=RRULE%3AFREQ%3DDAILY');
});

runner.test('Edge case - special characters in event names', () => {
  const urls = createEventUrls('Mom & Dad\'s anniversary dinner tomorrow');
  runner.expect(urls).toHaveLength(1);
  runner.expect(extractEventText(urls[0])).toBe("Mom & Dad's anniversary dinner");
});

runner.test('Edge case - very long event text', () => {
  const longText = 'Quarterly business review meeting to discuss Q3 performance metrics, analyze market trends, review budget allocations, and plan strategic initiatives for Q4 tomorrow';
  const urls = createEventUrls(longText);
  runner.expect(urls).toHaveLength(1);
  runner.expect(extractEventText(urls[0])).toContain('Quarterly business review meeting');
});

runner.test('Regression - recurrence parsing order fix', () => {
  // Ensure "every month" is parsed as MONTHLY, not WEEKLY
  const urls = createEventUrls('Board meeting tomorrow every month');
  runner.expect(urls).toHaveLength(1);
  runner.expect(urls[0]).toContain('recur=RRULE%3AFREQ%3DMONTHLY%3BINTERVAL%3D1');
  
  // Ensure actual day names still work as WEEKLY
  const urls2 = createEventUrls('Team sync tomorrow every monday');
  runner.expect(urls2).toHaveLength(1);
  runner.expect(urls2[0]).toContain('recur=RRULE%3AFREQ%3DWEEKLY%3BINTERVAL%3D1');
});

// =============================================================================
// REGRESSION TESTS
// =============================================================================

runner.test('Regression - per-event calendar targeting', async () => {
  // Test that @nickname only applies to the specific event, not all events
  const event1Result = await processCalendarSubstitutions('Meeting @work', mockSavedCalendars);
  const event2Result = await processCalendarSubstitutions('Lunch', mockSavedCalendars);
  
  runner.expect(event1Result.calendarId).toBe('john.doe@company.com');
  runner.expect(event2Result.calendarId).toBe(null);
});

runner.test('Regression - numeric date parsing', () => {
  // Ensure the original bug fix still works
  const originalProblem = createEventUrls('trip 9/1-9/10');
  runner.expect(originalProblem).toHaveLength(1);
  runner.expect(extractEventText(originalProblem[0])).toBe('trip');
  
  const dateRange = extractDateRange(originalProblem[0]);
  runner.expect(dateRange).toMatch(/^\d{4}0901\/\d{4}0911$/);
});

// =============================================================================
// PARSER REGRESSIONS (fixed "now": Saturday Dec 19 2026, 5:45 PM local time)
// =============================================================================

const NOW = new Date(2026, 11, 19, 17, 45);

function ymd(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function hm(d) {
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

function check(input, expected) {
  const e = parseEvent(input, { now: NOW });
  const where = `for input "${input}"`;
  if ('title' in expected) runner.expect(e.title, where).toBe(expected.title);
  if ('day' in expected) runner.expect(ymd(e.start), where).toBe(expected.day);
  if ('allDay' in expected) runner.expect(e.allDay, where).toBe(expected.allDay);
  if ('start' in expected) runner.expect(hm(e.start), where).toBe(expected.start);
  if ('end' in expected) runner.expect(hm(e.end), where).toBe(expected.end);
  if ('endDay' in expected) runner.expect(ymd(e.end), where).toBe(expected.endDay);
  if ('rrule' in expected) runner.expect(e.rrule, where).toBe(expected.rrule);
  if ('details' in expected) runner.expect(e.details, where).toBe(expected.details);
  if ('location' in expected) runner.expect(e.location, where).toBe(expected.location);
  if ('calendar' in expected) runner.expect(e.calendar, where).toBe(expected.calendar);
  return e;
}

runner.test('Parser - title cleanup after recurrence (README example)', () => {
  check('Pick up groceries every Wednesday at 730pm', {
    title: 'Pick up groceries', day: '2026-12-23', start: '19:30', end: '20:30',
    rrule: 'RRULE:FREQ=WEEKLY;INTERVAL=1;BYDAY=WE'
  });
});

runner.test('Parser - capitalised "Every" and separated date + time', () => {
  check('Every Monday team sync 9am', {
    title: 'Team sync', day: '2026-12-21', start: '09:00',
    rrule: 'RRULE:FREQ=WEEKLY;INTERVAL=1;BYDAY=MO'
  });
  check('Monday team sync 9am', { title: 'Team sync', day: '2026-12-21', start: '09:00' });
  check('9am standup tomorrow', { title: 'standup', day: '2026-12-20', start: '09:00' });
});

runner.test('Parser - times inside d() are not used as the event time', () => {
  check('Meeting d(prep the 5pm deadline) tomorrow 2pm', {
    title: 'Meeting', day: '2026-12-20', start: '14:00', details: 'prep the 5pm deadline'
  });
});

runner.test('Parser - d() and l() only match as their own word, with nested parens', () => {
  check('Sync with Ed(dy) tomorrow 2pm', { title: 'Sync with Ed(dy)', details: '' });
  check('Notes d(see (attached) doc; thanks) tomorrow 10am', {
    title: 'Notes', details: 'see (attached) doc; thanks', start: '10:00'
  });
  check('Lunch with Fred l(Cafe Rio) Friday 1pm', {
    title: 'Lunch with Fred', location: 'Cafe Rio', day: '2026-12-25', start: '13:00'
  });
});

runner.test('Parser - dates without a time are all-day', () => {
  check("Dad's birthday Nov 5 every year", {
    title: "Dad's birthday", allDay: true, day: '2027-11-05', endDay: '2027-11-06',
    rrule: 'RRULE:FREQ=YEARLY;INTERVAL=1'
  });
  check('Flight to NYC 12/20', { allDay: true, day: '2026-12-20', endDay: '2026-12-21' });
  check('Offsite Jan 12 all day @work', { title: 'Offsite', allDay: true, calendar: '@work' });
});

runner.test('Parser - date ranges become multi-day all-day events', () => {
  check('Vacation 9/1-9/10', { title: 'Vacation', allDay: true, day: '2027-09-01', endDay: '2027-09-11' });
  check('trip 9/1 - 9/10', { title: 'trip', allDay: true, day: '2027-09-01', endDay: '2027-09-11' });
});

runner.test('Parser - weekdays, weekends and multiple days', () => {
  check('Standup every weekday 9am', {
    title: 'Standup', day: '2026-12-21', start: '09:00',
    rrule: 'RRULE:FREQ=WEEKLY;INTERVAL=1;BYDAY=MO,TU,WE,TH,FR'
  });
  check('Gym every Mon and Wed 7am', {
    title: 'Gym', day: '2026-12-21', start: '07:00',
    rrule: 'RRULE:FREQ=WEEKLY;INTERVAL=1;BYDAY=MO,WE'
  });
  check('Retro every other Friday 3pm', {
    title: 'Retro', day: '2026-12-25', rrule: 'RRULE:FREQ=WEEKLY;INTERVAL=2;BYDAY=FR'
  });
  check('Water plants 9am daily', { title: 'Water plants', rrule: 'RRULE:FREQ=DAILY;INTERVAL=1' });
  check('Weekly review Friday 4pm', { title: 'Weekly review', rrule: null });
});

runner.test('Parser - "yesterday" is no longer pushed a week ahead', () => {
  check('Read the news yesterday 5pm', { day: '2026-12-18', start: '17:00' });
});

runner.test('Parser - durations', () => {
  check('Concert Saturday 8pm for 3 hours', { title: 'Concert', start: '20:00', end: '23:00' });
  check('Call mom for 20 min', { title: 'Call mom', allDay: false, start: '18:00', end: '18:20' });
  check('Deep work tomorrow 9am for 1h30m', { start: '09:00', end: '10:30' });
});

runner.test('Parser - times without am/pm default to sensible hours', () => {
  check('Lunch next Tuesday at 1', { title: 'Lunch', day: '2026-12-22', start: '13:00' });
  check('Dentist 3/4 at 10', { day: '2027-03-04', start: '10:00' });
  check('Dinner tonight', { title: 'Dinner', day: '2026-12-19', start: '19:00' });
  check('Party Friday from 8 to 11pm', { start: '20:00', end: '23:00' });
});

runner.test('Parser - day of month and input with no date', () => {
  check('Pay rent on the 1st every month', {
    title: 'Pay rent', allDay: true, day: '2027-01-01', rrule: 'RRULE:FREQ=MONTHLY;INTERVAL=1'
  });
  const e = check('Call mom', { title: 'Call mom', allDay: true, day: '2026-12-19' });
  runner.expect(e.warnings.length).toBe(1);
});

runner.test('Parser - text is not HTML-escaped and emails are not calendars', () => {
  check('a < b review tomorrow 2pm', { title: 'a < b review' });
  check('Email bob@x.com about invoice tomorrow', { title: 'Email bob@x.com about invoice', calendar: null });
});

runner.test('Parser - spans point at the recognised text', () => {
  const input = 'Lunch l(Cafe) Friday 1pm every week';
  const e = parseEvent(input, { now: NOW });
  const kinds = Object.fromEntries(e.spans.map(s => [s.kind, input.slice(s.start, s.end)]));
  runner.expect(kinds.location).toBe('l(Cafe)');
  runner.expect(kinds.date).toBe('Friday 1pm');
  runner.expect(kinds.recurrence).toBe('every week');
});

runner.test('Parser - semicolons inside d() do not split events', () => {
  const segments = splitSegments('A tomorrow d(x; y); B friday');
  runner.expect(segments).toHaveLength(2);
  runner.expect(segments[1].offset).toBe(20);
});

runner.test('Parser - parseInput reports bad events instead of dropping them', () => {
  const entries = parseInput('Lunch 1pm @work; Gym 6pm @nope; ', { now: NOW, calendars: { '@Work': 'w@x.com' } });
  runner.expect(entries).toHaveLength(2);
  runner.expect(entries[0].ok).toBe(true);
  runner.expect(entries[0].calendarId).toBe('w@x.com');
  runner.expect(entries[1].ok).toBe(false);
  runner.expect(entries[1].error).toContain('@nope');
});

runner.test('Parser - URLs omit empty params and include calendar + timezone', () => {
  const e = parseEvent('Lunch tomorrow 1pm', { now: NOW });
  const url = buildEventUrl(e, { calendarId: 'w@x.com' });
  runner.expect(url).toContain('https://calendar.google.com/calendar/render?action=TEMPLATE');
  runner.expect(url).toContain('src=w%40x.com');
  runner.expect(url).toContain('ctz=');
  runner.expect(url.includes('recur=')).toBe(false);
  runner.expect(url.includes('details=')).toBe(false);
});

runner.test('Parser - recurrence descriptions', () => {
  runner.expect(describeRecurrence({ freq: 'WEEKLY', interval: 1, byday: ['MO', 'TU', 'WE', 'TH', 'FR'] })).toBe('Every weekday (Mon–Fri)');
  runner.expect(describeRecurrence({ freq: 'WEEKLY', interval: 2, byday: ['FR'] })).toBe('Every 2 weeks on Fri');
  runner.expect(describeRecurrence({ freq: 'MONTHLY', interval: 1 })).toBe('Every month');
});

// Export the test runner for external use
export { runner };


runner.test('Parser - "night" and "morning" inside titles', () => {
  check('Date night next Friday', { title: 'Date night', day: '2026-12-25', allDay: true });
  check('Game night 8pm', { title: 'Game night', start: '20:00' });
  check('Movie night tonight', { title: 'Movie night', day: '2026-12-19', start: '19:00' });
  check('Morning run tomorrow 7am', { title: 'Morning run', day: '2026-12-20', start: '07:00' });
  check('Good morning standup Monday', { title: 'Good morning standup', day: '2026-12-21', allDay: true });
});

runner.test('Parser - part-of-day words tied to a day are times', () => {
  check('Friday night drinks', { title: 'Drinks', day: '2026-12-25', start: '20:00' });
  check('Call mom tomorrow evening', { title: 'Call mom', day: '2026-12-20', start: '19:00' });
  check('Lunch at noon tomorrow', { title: 'Lunch', day: '2026-12-20', start: '12:00' });
  check('Gym this morning', { title: 'Gym', day: '2026-12-19', start: '09:00' });
  check('Lunch noon', { title: 'Lunch', day: '2026-12-20', start: '12:00' });
});

runner.test('Parser - repeats that end', () => {
  check('Standup every Monday until March', {
    title: 'Standup', day: '2026-12-21',
    rrule: 'RRULE:FREQ=WEEKLY;INTERVAL=1;BYDAY=MO;UNTIL=20270301'
  });
  check('Yoga every week for 6 weeks', {
    title: 'Yoga', rrule: 'RRULE:FREQ=WEEKLY;INTERVAL=1;UNTIL=20270129'
  });
  check('Class every Tuesday 6pm 10 times', {
    title: 'Class', day: '2026-12-22', start: '18:00',
    rrule: 'RRULE:FREQ=WEEKLY;INTERVAL=1;BYDAY=TU;COUNT=10'
  });
  const e = check('Review notes until Friday', { title: 'Review notes', day: '2026-12-25' });
  runner.expect(e.rrule).toBe(null);
});

runner.test('Parser - "for N days" makes a multi-day event', () => {
  check('Conference Mar 3 for 3 days', {
    title: 'Conference', day: '2027-03-03', endDay: '2027-03-06', allDay: true
  });
  check('Work 9am until 5pm', { title: 'Work', start: '09:00', end: '17:00' });
});

runner.test('Parser - links go to details, meeting links to location', () => {
  check('Call (https://meet.google.com/abc-defg-hij) Friday 3pm', {
    title: 'Call', location: 'https://meet.google.com/abc-defg-hij', start: '15:00'
  });
  check('Read www.example.com/article. Friday', {
    title: 'Read', details: 'https://www.example.com/article', day: '2026-12-25'
  });
});


runner.test('parseInput - default calendar applies only without an @nickname', () => {
  const calendars = { '@work': 'team@company.com', '@home': 'me@gmail.com' };
  const [a, b] = parseInput('Planning Monday 10am; Dinner 7pm @home', { now: NOW, calendars, defaultCalendar: '@work' });
  runner.expect(a.calendarId).toBe('team@company.com');
  runner.expect(a.usedDefault).toBe(true);
  runner.expect(b.calendarId).toBe('me@gmail.com');
  runner.expect(b.usedDefault).toBe(false);
  // A default that no longer exists is ignored.
  const [c] = parseInput('Planning Monday 10am', { now: NOW, calendars, defaultCalendar: '@gone' });
  runner.expect(c.calendarId).toBe(null);
});

// Run tests if this file is executed directly
if (import.meta.url === new URL(import.meta.url).href) {
  const success = await runner.run();
  process.exit(success ? 0 : 1);
}
