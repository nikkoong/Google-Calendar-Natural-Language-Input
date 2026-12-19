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

const EXTENSION_DIR = path.resolve(__dirname, '..', 'chrome-extension');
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
});

beforeEach(async () => {
  page?.isClosed() === false && await page.close();
  page = await context.newPage();
  await page.goto(popupUrl);
  await page.evaluate(() => chrome.storage.sync.clear());
  await page.reload();
});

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
