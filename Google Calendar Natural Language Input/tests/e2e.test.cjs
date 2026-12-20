#!/usr/bin/env node
// End-to-end tests: load the built extension into a real Chromium and drive
// its popup like a user would. Screenshots of each step are written to
// test-results/e2e/ (CI uploads them so you can see what was tested).
//
// Run: npm run build && npm run test:e2e
// Watch it happen: HEADED=1 npm run test:e2e

const { test, before, after, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const path = require('path');
const fs = require('fs');
const os = require('os');
const crypto = require('crypto');
const { chromium } = require('playwright');

const BUILT_DIR = path.resolve(__dirname, '..', 'chrome-extension');

// The tests load a copy of the built extension with the "tabs" permission
// added, so a test page can read the URLs of tabs the extension opens. The
// shipped manifest doesn't ask for it (the Chrome Web Store rejects
// permissions the extension doesn't use); a test below checks that.
const TEST_COPY_ROOT = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'gcal-nl-ext-')));
const EXTENSION_DIR = path.join(TEST_COPY_ROOT, 'chrome-extension');
fs.cpSync(BUILT_DIR, EXTENSION_DIR, { recursive: true });
{
  const manifestPath = path.join(EXTENSION_DIR, 'manifest.json');
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  manifest.permissions = [...(manifest.permissions || []), 'tabs'];
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));
}
const SHOTS_DIR = path.resolve(__dirname, '..', 'test-results', 'e2e');

// Chrome derives an unpacked extension's ID from its absolute path.
function extensionIdFor(dir) {
  return crypto.createHash('sha256').update(dir).digest('hex').slice(0, 32)
    .split('').map((c) => String.fromCharCode(97 + parseInt(c, 16))).join('');
}

let context;
let page;
let userDataDir;
const popupUrl = `chrome-extension://${extensionIdFor(EXTENSION_DIR)}/popup.html`;

before(async () => {
  fs.mkdirSync(SHOTS_DIR, { recursive: true });
  userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'gcal-nl-e2e-'));
  context = await chromium.launchPersistentContext(userDataDir, {
    channel: 'chromium', // the "new" headless mode, which supports extensions
    headless: !process.env.HEADED,
    viewport: { width: 380, height: 600 },
    deviceScaleFactor: 2,
    args: [
      `--disable-extensions-except=${EXTENSION_DIR}`,
      `--load-extension=${EXTENSION_DIR}`
    ]
  });
  // Never reach the real Google Calendar: tabs the extension opens are
  // recorded through chrome.tabs (see watchCreatedTabs), not loaded.
  await context.setOffline(true);
});

after(async () => {
  await context?.close();
  if (userDataDir) fs.rmSync(userDataDir, { recursive: true, force: true });
  fs.rmSync(TEST_COPY_ROOT, { recursive: true, force: true });
});

test('the shipped manifest asks only for the permissions the extension uses', () => {
  const shipped = JSON.parse(fs.readFileSync(path.join(BUILT_DIR, 'manifest.json'), 'utf8'));
  assert.deepEqual(shipped.permissions, ['storage']);
  assert.equal(shipped.host_permissions, undefined);
  assert.equal(shipped.optional_permissions, undefined);
});

beforeEach(async () => {
  page?.isClosed() === false && await page.close();
  page = await context.newPage();
  await page.goto(popupUrl);
  await page.evaluate(() => Promise.all([chrome.storage.sync.clear(), chrome.storage.local.clear()]));
  await page.reload();
  // Settings and errors are shown inside the popup: a native dialog is a bug.
  page.on('dialog', (dialog) => {
    dialogs.push(dialog.message());
    dialog.dismiss().catch(() => {});
  });
  dialogs = [];
});

let dialogs = [];

async function screenshot(name) {
  const height = await page.evaluate(() =>
    Math.ceil(Math.min(600, document.body.getBoundingClientRect().height))
  );
  await page.screenshot({ path: path.join(SHOTS_DIR, `${name}.png`), clip: { x: 0, y: 0, width: 380, height } });
}

// Records the URL of every tab the extension opens, using a second extension
// page as an observer (the popup closes itself after creating events).
async function watchCreatedTabs() {
  const observer = await context.newPage();
  await observer.goto(popupUrl);
  await observer.evaluate(() => {
    window.createdTabUrls = [];
    chrome.tabs.onCreated.addListener((tab) => {
      window.createdTabUrls.push(tab.pendingUrl || tab.url);
      // Close it right away so nothing tries to load the real site.
      chrome.tabs.remove(tab.id).catch(() => {});
    });
  });
  await page.bringToFront();
  return {
    async waitFor(count) {
      await observer.waitForFunction((n) => window.createdTabUrls.length >= n, count, { timeout: 5000 });
      const urls = await observer.evaluate(() => window.createdTabUrls);
      await observer.close();
      return urls.map((u) => new URL(u));
    }
  };
}

async function type(text) {
  await page.fill('#quick-event-input', text);
  // Preview renders synchronously on input; give layout a frame.
  await page.waitForTimeout(50);
}

test('empty popup offers clickable examples that fill the input', async () => {
  await assert.doesNotReject(page.waitForSelector('.example-chip'));
  assert.equal(await page.isDisabled('#quick-event-create'), true);
  await screenshot('01-empty');

  const chip = page.locator('.example-chip').first();
  const chipText = await chip.textContent();
  await chip.click();
  assert.equal(await page.inputValue('#quick-event-input'), chipText);
  assert.equal(await page.locator('.preview-card').count(), 1);
});

test('typing shows a live preview with highlighted tokens', async () => {
  await type('Lunch with Sam Friday 1pm l(Cafe Rio) d(bring the deck) every week');
  const card = page.locator('.preview-card');
  assert.equal(await card.count(), 1);
  assert.equal(await card.locator('.preview-title').textContent(), 'Lunch with Sam');
  assert.match(await card.locator('.preview-row-when').textContent(), /Fri.*1:00\s?PM/);
  assert.match(await card.locator('.preview-row-recurrence').textContent(), /Every week/);
  assert.equal(await card.locator('.preview-row-location').textContent(), 'Cafe Rio');
  assert.equal(await card.locator('.preview-row-details').textContent(), 'bring the deck');

  const marks = await page.locator('#quick-event-highlights mark').evaluateAll((els) =>
    els.map((el) => [el.className, el.textContent])
  );
  assert.deepEqual(marks, [
    ['hl-date', 'Friday 1pm'],
    ['hl-location', 'l(Cafe Rio)'],
    ['hl-details', 'd(bring the deck)'],
    ['hl-recurrence', 'every week']
  ]);
  assert.equal(await page.isDisabled('#quick-event-create'), false);
  await screenshot('02-single-event');
});

test('an unknown @calendar blocks creating and says why', async () => {
  await type('Standup 9am @nope; Gym tomorrow 7am');
  assert.equal(await page.locator('.preview-card').count(), 2);
  assert.equal(await page.locator('.preview-card.has-error').count(), 1);
  assert.match(await page.locator('.preview-row-error').textContent(), /Unknown calendar @nope/);
  assert.equal(await page.textContent('#quick-event-status'), '1 event needs fixing');
  assert.equal(await page.isDisabled('#quick-event-create'), true);
  await screenshot('03-error');
});

test('Enter opens a prefilled Google Calendar event in the saved calendar', async () => {
  await page.evaluate(() => chrome.storage.sync.set({ savedCalendars: { '@work': 'team@company.com' } }));
  await page.reload();
  await type('Dentist tomorrow 3pm for 30 min l(Main St) @work');
  assert.match(await page.locator('.preview-row-calendar').textContent(), /@work\s+team@company\.com/);
  await screenshot('04-saved-calendar');

  const tabs = await watchCreatedTabs();
  await page.press('#quick-event-input', 'Enter');
  const [url] = await tabs.waitFor(1);
  assert.equal(url.origin + url.pathname, 'https://calendar.google.com/calendar/render');
  assert.equal(url.searchParams.get('action'), 'TEMPLATE');
  assert.equal(url.searchParams.get('text'), 'Dentist');
  assert.equal(url.searchParams.get('location'), 'Main St');
  assert.equal(url.searchParams.get('src'), 'team@company.com');
  assert.match(url.searchParams.get('dates'), /^\d{8}T150000\/\d{8}T153000$/);
});

test('multiple events open one tab each', async () => {
  await type('Vacation 9/1-9/10; Gym every Mon and Wed 7am');
  assert.equal(await page.textContent('#quick-event-create'), 'Add 2 events');
  await screenshot('05-multiple');

  const tabs = await watchCreatedTabs();
  await page.click('#quick-event-create');
  const urls = await tabs.waitFor(2);
  // The popup closes itself after creating events, like the real one does.
  await page.waitForEvent('close', { timeout: 5000 });

  assert.equal(urls.length, 2);
  assert.equal(urls[0].searchParams.get('text'), 'Vacation');
  assert.match(urls[0].searchParams.get('dates'), /^\d{4}0901\/\d{4}0911$/);
  assert.equal(urls[1].searchParams.get('recur'), 'RRULE:FREQ=WEEKLY;INTERVAL=1;BYDAY=MO,WE');
});

// -----------------------------------------------------------------------------
// Calendars, history and the address-bar keyword
// -----------------------------------------------------------------------------

async function saveCalendars(calendars, extra = {}) {
  await page.evaluate(([c, e]) => chrome.storage.sync.set({ savedCalendars: c, ...e }), [calendars, extra]);
  await page.reload();
}

test('typing @ suggests saved calendars, and Tab fills one in', async () => {
  await saveCalendars({ '@work': 'team@company.com', '@family': 'fam@group.calendar.google.com' });
  await page.click('#quick-event-input');
  await page.keyboard.type('Dinner Friday 7pm @');
  await page.waitForSelector('#mention-menu:not([hidden])');
  assert.deepEqual(await page.locator('.mention-name').allTextContents(), ['@family', '@work']);

  await page.keyboard.type('w');
  assert.deepEqual(await page.locator('.mention-name').allTextContents(), ['@work']);
  // Half-typed nickname: no error yet, but nothing to add either.
  assert.equal(await page.locator('.preview-card.has-error').count(), 0);
  assert.match(await page.locator('.preview-row-calendar').textContent(), /@w… pick a calendar/);
  assert.equal(await page.isHidden('#quick-event-status'), true);
  assert.equal(await page.isDisabled('#quick-event-create'), true);
  await screenshot('07-mention-menu');
  await page.keyboard.press('Tab');
  assert.equal(await page.inputValue('#quick-event-input'), 'Dinner Friday 7pm @work ');
  assert.equal(await page.isHidden('#mention-menu'), true);
  assert.match(await page.locator('.preview-row-calendar').textContent(), /@work/);

  // Escape closes the menu without clearing anything.
  await page.keyboard.type('@');
  await page.waitForSelector('#mention-menu:not([hidden])');
  await page.keyboard.press('Escape');
  assert.equal(await page.isHidden('#mention-menu'), true);
  assert.equal(await page.inputValue('#quick-event-input'), 'Dinner Friday 7pm @work @');
});

test('with no calendars yet, @ points to Settings', async () => {
  await page.click('#quick-event-input');
  await page.keyboard.type('Gym @');
  await page.waitForSelector('.mention-setup');
  await page.keyboard.press('Enter');
  await page.waitForSelector('#settings-view.active');
  assert.equal(await page.evaluate(() => document.activeElement.id), 'new-nickname');
});

test('Settings: add, replace and remove calendars with inline messages, no dialogs', async () => {
  await page.click('#quick-event-settings');
  await page.waitForSelector('#settings-view.active');
  assert.match(await page.textContent('#calendar-list'), /No nicknames yet/);

  // Inline validation instead of alert().
  await page.fill('#new-nickname', 'work');
  await page.click('#save-calendar');
  assert.match(await page.textContent('#calendar-message'), /Enter a nickname and a calendar ID/);
  await page.fill('#new-calendar-id', 'not-an-id');
  await page.click('#save-calendar');
  assert.match(await page.textContent('#calendar-message'), /doesn't look like a calendar ID/);

  await page.fill('#new-calendar-id', 'team@company.com');
  await page.press('#new-calendar-id', 'Enter');
  await page.waitForSelector('.calendar-item[data-nickname="@work"]');
  assert.match(await page.textContent('#calendar-message'), /Saved/);
  assert.equal(await page.inputValue('#new-nickname'), '');

  // Same nickname again: asks inline, then replaces.
  await page.fill('#new-nickname', '@work');
  await page.fill('#new-calendar-id', 'other@company.com');
  await page.click('#save-calendar');
  assert.match(await page.textContent('#calendar-message'), /@work already points to team@company\.com/);
  await page.click('#calendar-message >> text=Replace');
  await page.waitForFunction(() => document.querySelector('.calendar-item-id')?.textContent === 'other@company.com');

  // Make it the default, then remove it and undo.
  await page.selectOption('#default-calendar', '@work');
  await page.waitForSelector('.calendar-badge');
  await screenshot('08-settings-calendars');
  await page.click('.calendar-item[data-nickname="@work"] .remove-btn');
  await page.waitForSelector('.calendar-empty');
  assert.match(await page.textContent('#calendar-message'), /Removed @work/);
  await page.click('#calendar-message >> text=Undo');
  await page.waitForSelector('.calendar-item[data-nickname="@work"] .calendar-badge');
  assert.equal(await page.inputValue('#default-calendar'), '@work');

  assert.deepEqual(dialogs, []);
});

test('events without an @nickname go to the default calendar', async () => {
  await saveCalendars({ '@work': 'team@company.com' }, { defaultCalendar: '@work' });
  await type('Planning Monday 10am');
  assert.match(await page.locator('.preview-row-calendar').textContent(), /@work\s+\(default\)\s+team@company\.com/);

  const tabs = await watchCreatedTabs();
  await page.press('#quick-event-input', 'Enter');
  const [url] = await tabs.waitFor(1);
  assert.equal(url.searchParams.get('src'), 'team@company.com');
});

test('↑ in an empty box brings back recent entries', async () => {
  await page.evaluate(() => chrome.storage.local.set({ history: ['Newest thing 2pm', 'Older thing 9am'] }));
  await page.reload();
  await page.waitForSelector('.preview-hint');
  await page.click('#quick-event-input');
  await page.keyboard.press('ArrowUp');
  assert.equal(await page.inputValue('#quick-event-input'), 'Newest thing 2pm');
  await page.keyboard.press('ArrowUp');
  assert.equal(await page.inputValue('#quick-event-input'), 'Older thing 9am');
  await page.keyboard.press('ArrowDown');
  assert.equal(await page.inputValue('#quick-event-input'), 'Newest thing 2pm');
  await page.keyboard.press('ArrowDown');
  assert.equal(await page.inputValue('#quick-event-input'), '');

  // Creating an event adds it to the top.
  await type('Haircut Thursday 4pm');
  const tabs = await watchCreatedTabs();
  await page.press('#quick-event-input', 'Enter');
  await tabs.waitFor(1);
  const history = await page.evaluate(() => chrome.storage.local.get('history').then((r) => r.history));
  assert.deepEqual(history, ['Haircut Thursday 4pm', 'Newest thing 2pm', 'Older thing 9am']);
});

test('address-bar keyword "cal" previews and creates events', async () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(EXTENSION_DIR, 'manifest.json'), 'utf8'));
  assert.equal(manifest.omnibox.keyword, 'cal');

  await saveCalendars({ '@work': 'team@company.com' });
  let [worker] = context.serviceWorkers();
  if (!worker) worker = await context.waitForEvent('serviceworker');

  const description = await worker.evaluate(() => self.gcalNL.describeInput('Lunch with Sam fri 1pm @work'));
  assert.match(description, /^<match>Lunch with Sam<\/match> <dim>Fri, .* 1:00\s?PM .* @work<\/dim>$/);
  assert.match(await worker.evaluate(() => self.gcalNL.describeInput('A & B <tomorrow>')), /A &amp; B/);

  const tabs = await watchCreatedTabs();
  await worker.evaluate(() => self.gcalNL.addFromText('Lunch with Sam fri 1pm @work; Call Bob 5pm', 'newForegroundTab'));
  const urls = await tabs.waitFor(2);
  assert.equal(urls[0].searchParams.get('text'), 'Lunch with Sam');
  assert.equal(urls[0].searchParams.get('src'), 'team@company.com');
  assert.equal(urls[1].searchParams.get('text'), 'Call Bob');
  const history = await page.evaluate(() => chrome.storage.local.get('history').then((r) => r.history));
  assert.deepEqual(history, ['Lunch with Sam fri 1pm @work; Call Bob 5pm']);
});

// -----------------------------------------------------------------------------
// Keyboard shortcut
// -----------------------------------------------------------------------------

test('the active keyboard shortcut is shown, and Change opens Chrome\'s shortcut page', async () => {
  // In this test browser the Linux default applies. (Chrome silently refuses
  // defaults that clash with its own keys, which is why the old Ctrl+E was
  // never assigned on Windows/Linux.)
  const keys = () => page.locator('#quick-event-shortcut kbd').allTextContents();
  await page.waitForSelector('#quick-event-shortcut kbd');
  assert.deepEqual(await keys(), ['Ctrl', 'Shift', 'E']);

  await page.click('#quick-event-settings');
  await page.waitForSelector('#shortcut-current kbd');
  assert.deepEqual(await page.locator('#shortcut-current kbd').allTextContents(), ['Ctrl', 'Shift', 'E']);
  await screenshot('06-settings');

  // Extensions can't read chrome:// tab URLs without the "tabs" permission,
  // so ask the browser for the new page instead.
  const [shortcutsPage] = await Promise.all([
    context.waitForEvent('page'),
    page.click('#shortcut-change')
  ]);
  await shortcutsPage.waitForURL('chrome://extensions/shortcuts', { waitUntil: 'commit' }).catch(() => {});
  assert.equal(shortcutsPage.url(), 'chrome://extensions/shortcuts');
  await shortcutsPage.close();
});

// -----------------------------------------------------------------------------
// Quick add button on Google Calendar (against a stand-in page)
// -----------------------------------------------------------------------------

const CALENDAR_URL = 'https://calendar.google.com/calendar/u/0/r/week';

function calendarStub(theme) {
  const dark = theme === 'dark';
  return `<!doctype html><html><head><title>Google Calendar</title></head>
    <body style="margin:0;font-family:Roboto,Arial,sans-serif;background:${dark ? '#1b1b1b' : '#ffffff'};color:${dark ? '#e3e3e3' : '#1f1f1f'}">
      <div style="height:64px;border-bottom:1px solid ${dark ? '#333' : '#dadce0'};display:flex;align-items:center;padding:0 24px;font-size:22px">Calendar</div>
      <div style="display:grid;grid-template-columns:repeat(7,1fr);height:calc(100vh - 65px)">
        ${Array.from({ length: 7 }, () => `<div style="border-right:1px solid ${dark ? '#333' : '#dadce0'}"></div>`).join('')}
      </div>
    </body></html>`;
}

async function openCalendar(theme = 'light') {
  await context.unroute(/calendar\.google\.com\/calendar\/u\//).catch(() => {});
  await context.route(/calendar\.google\.com\/calendar\/u\//, (route) =>
    route.fulfill({ status: 200, contentType: 'text/html', body: calendarStub(theme) })
  );
  const cal = await context.newPage();
  await cal.setViewportSize({ width: 1100, height: 700 });
  await cal.goto(CALENDAR_URL);
  return cal;
}

async function setButtonVisible(visible) {
  await page.evaluate((v) => chrome.storage.sync.set({ quickAddButtonVisible: v }), visible);
}

test('Quick add button is off by default and appears as soon as it is enabled', async () => {
  const cal = await openCalendar();
  await cal.waitForTimeout(300);
  assert.equal(await cal.locator('#gcal-nl-quick-add').count(), 0);

  await setButtonVisible(true); // no reload needed
  const fab = cal.locator('#gcal-nl-quick-add .gcal-nl-fab');
  await fab.waitFor();
  const box = await fab.boundingBox();
  assert.ok(box.x + box.width > 1100 - 120 && box.y + box.height > 700 - 40, 'button sits in the bottom-right corner');
  await cal.screenshot({ path: path.join(SHOTS_DIR, '07-calendar-button.png') });

  await setButtonVisible(false);
  await cal.locator('#gcal-nl-quick-add').waitFor({ state: 'detached' });
  await cal.close();
});

test('the button opens the same popup as a panel, with live preview', async () => {
  await setButtonVisible(true);
  const cal = await openCalendar();
  await cal.click('#gcal-nl-quick-add .gcal-nl-fab');
  const panel = cal.locator('#gcal-nl-quick-add .gcal-nl-panel');
  await panel.waitFor();
  const frame = cal.frameLocator('#gcal-nl-quick-add iframe');

  await frame.locator('#quick-event-input').waitFor();
  // The input is focused, so typing goes straight in.
  await cal.waitForFunction(() => document.activeElement?.tagName === 'IFRAME');
  await cal.keyboard.type('Lunch with Sam Friday 1pm l(Cafe Rio)');
  assert.equal(await frame.locator('.preview-title').textContent(), 'Lunch with Sam');

  // The iframe grows to fit its content.
  await cal.waitForFunction(() => document.querySelector('#gcal-nl-quick-add iframe').offsetHeight > 250);
  await cal.screenshot({ path: path.join(SHOTS_DIR, '08-calendar-panel.png') });

  // Escape closes it and returns focus to the button.
  await cal.keyboard.press('Escape');
  await panel.waitFor({ state: 'hidden' });
  assert.equal(await cal.evaluate(() => document.activeElement?.classList.contains('gcal-nl-fab')), true);

  // Clicking elsewhere on the page also closes it.
  await cal.click('#gcal-nl-quick-add .gcal-nl-fab');
  await panel.waitFor();
  await cal.mouse.click(200, 300);
  await panel.waitFor({ state: 'hidden' });
  await cal.close();
});

test('creating from the panel opens the event and closes the panel', async () => {
  await setButtonVisible(true);
  const cal = await openCalendar();
  await cal.click('#gcal-nl-quick-add .gcal-nl-fab');
  const frame = cal.frameLocator('#gcal-nl-quick-add iframe');
  await frame.locator('#quick-event-input').fill('Dentist tomorrow 3pm');

  const tabs = await watchCreatedTabs();
  await cal.bringToFront();
  await frame.locator('#quick-event-input').press('Enter');
  const [url] = await tabs.waitFor(1);
  assert.equal(url.searchParams.get('text'), 'Dentist');
  await cal.locator('#gcal-nl-quick-add .gcal-nl-panel').waitFor({ state: 'hidden' });
  await cal.close();
});

test('button and panel follow Google Calendar\'s dark theme', async () => {
  await setButtonVisible(true);
  const cal = await openCalendar('dark');
  const root = cal.locator('#gcal-nl-quick-add');
  await root.waitFor();
  assert.equal(await root.getAttribute('data-theme'), 'dark');

  await cal.click('#gcal-nl-quick-add .gcal-nl-fab');
  const frame = cal.frameLocator('#gcal-nl-quick-add iframe');
  await frame.locator('#quick-event-input').fill('Gym every Mon and Wed 7am @work');
  assert.equal(await frame.locator('html').getAttribute('data-theme'), 'dark');
  await cal.waitForTimeout(150);
  await cal.screenshot({ path: path.join(SHOTS_DIR, '09-calendar-dark.png') });
  await cal.close();
});
