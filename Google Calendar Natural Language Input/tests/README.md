# Google Calendar NLP Tests

This folder contains comprehensive test cases for the Google Calendar Natural Language Input extension.

## Test Coverage

### Source Files Testing (`npm test`)
- ✅ **Date parsing** - Various date formats including the "9/1-9/10" fix
- ✅ **Event descriptions** - Using `d(description)` syntax
- ✅ **Event locations** - Using `l(location)` syntax  
- ✅ **Recurrence patterns** - Daily, weekly, monthly, yearly with intervals
- ✅ **Multiple events** - Semicolon-separated events
- ✅ **Calendar targeting** - Using `@nickname` syntax

### End-to-End Testing (`npm run test:e2e`)
- 🌐 **Real extension in real Chromium** - Loads `chrome-extension/` with Playwright and drives the popup
- ✅ **Live preview** - Cards, highlighted words, example chips
- ✅ **Error handling** - Unknown `@calendar` blocks creating and explains why
- ✅ **Event creation** - Checks the exact Google Calendar URL of every tab opened
- ✅ **Calendars** - `@` suggestions, default calendar, add/replace/remove/undo in Settings with inline messages (fails on any native dialog)
- ✅ **History** - ↑/↓ walk through recent entries; creating adds to the top
- ✅ **Address bar** - The `cal` keyword's preview text and the tabs it opens (via the service worker)
- ✅ **Keyboard shortcut** - Settings shows the active shortcut; Change opens Chrome's shortcuts page
- ✅ **Google Calendar button** - Off by default, appears/disappears without reload, opens the popup as a panel, Escape/click-away close it, follows dark theme (against a stand-in Calendar page)
- 📸 **Screenshots** - Each step is saved to `test-results/e2e/`
- Runs offline, so it never contacts Google. Use `HEADED=1` to watch it.

### Parser Regressions (`npm test`, pinned to a fixed date)
- ✅ Separate date and time ("Monday team sync 9am"), all-day events, date ranges
- ✅ Weekday/weekend/multi-day recurrences, durations, "on the 1st", AM/PM defaults
- ✅ Repeats that end ("until March", "for 6 weeks", "10 times"), "for 3 days" spans, links
- ✅ "Date night", "Morning run": part-of-day words stay in the title unless tied to a day

### Validation & Security
- ✅ **Input sanitization** - XSS prevention
- ✅ **Calendar validation** - Email format and nickname validation
- ✅ **Edge cases** - Empty inputs, whitespace, malformed data

### Integration Tests
- ✅ **Complex events** - Multiple features combined
- ✅ **Full workflow** - End-to-end functionality

### Regression Tests
- ✅ **Per-event calendar targeting** - Bug fix verification
- ✅ **Numeric date parsing** - Original issue verification

## Running Tests

### Source file tests (development):
```bash
npm test
```

### End-to-end tests (real extension in Chromium; build first):
```bash
npm run build && npm run test:e2e
```

### All tests (unit, build, end-to-end):
```bash
npm run test:all
```

### Watch mode (auto-runs on file changes):
```bash
npm run test:watch
```

## Test Structure

The test suite uses a custom lightweight test framework with:
- ✅ Colorized console output
- 📊 Test result summaries  
- 🎯 Detailed assertion failures
- 🧪 Comprehensive coverage

## Adding New Tests

To add new tests, edit `calendar-nlp.test.js`:

```javascript
runner.test('Test description', () => {
  const result = createEventUrls('your test input');
  runner.expect(result).toHaveLength(1);
  runner.expect(extractEventText(result[0])).toBe('expected text');
});
```

## Test Data

Mock calendar data is available for testing calendar substitutions:
- `@work` → `john.doe@company.com`
- `@personal` → `john.doe@gmail.com`  
- `@gym` → `fitness@gymclub.com`
- `@family` → `family.calendar@shared.com`

## Continuous Integration

Tests automatically run on every:
- `npm run build`
- `npm run build:dev`
- `npm run build:patch/minor/major`

This ensures no regressions are introduced during development.
