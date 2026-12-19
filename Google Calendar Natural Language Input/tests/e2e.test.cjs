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
    Math.ceil(document.querySelector('.quick-event-popup-container').getBoundingClientRect().height)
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
    chrome.tabs.onCreated.addListener((tab) => window.createdTabUrls.push(tab.pendingUrl || tab.url));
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
