// Address-bar keyword: type "cal", a space, then an event ("cal lunch fri 1pm").
// Chrome shows a live preview of what will be created; Enter opens the
// Google Calendar event page(s), just like the popup.

import {parseInput, buildEventUrl, describeWhen, describeRecurrence} from './parser.js'
import {ChromeStorage, History} from './shared-utils.js'

const INTRO = 'Add to Google Calendar, e.g. <match>Lunch with Sam Friday 1pm</match>';

function escapeXML(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

async function parse(text) {
  const [calendars, defaultCalendar] = await Promise.all([
    ChromeStorage.getSavedCalendars().catch(() => ({})),
    ChromeStorage.getDefaultCalendar()
  ]);
  return parseInput(text, { now: new Date(), calendars, defaultCalendar });
}

function describeEntry(entry, now) {
  if (!entry.event) return `<dim>${escapeXML(entry.error)}</dim>`;
  const { event } = entry;
  const parts = [describeWhen(event, now)];
  if (event.recurrence) parts.push(describeRecurrence(event.recurrence));
  if (event.location) parts.push(event.location);
  const calendar = entry.calendarName || event.calendar;
  if (calendar) parts.push(calendar);
  const title = event.title ? `<match>${escapeXML(event.title)}</match>` : '(No title)';
  let line = `${title} <dim>${escapeXML(parts.join(' · '))}</dim>`;
  if (!entry.ok) line += ` <dim>(${escapeXML(entry.error)})</dim>`;
  return line;
}

/** The omnibox line for some typed text (exported on self for tests). */
async function describeInput(text) {
  if (!text.trim()) return INTRO;
  const entries = await parse(text);
  const now = new Date();
  if (entries.length === 1) return describeEntry(entries[0], now);
  return `<match>${entries.length} events:</match> ` +
    entries.map(e => describeEntry(e, now)).join(' <dim>|</dim> ');
}

/** Open the Google Calendar page for each event in the text. */
async function addFromText(text, disposition = 'currentTab') {
  const entries = (await parse(text)).filter(e => e.event);
  if (entries.length === 0) return [];
  // An unknown @nickname still creates the event, on the main calendar.
  const urls = entries.map(e => buildEventUrl(e.event, { calendarId: e.calendarId }));
  for (const [i, url] of urls.entries()) {
    if (i === 0 && disposition === 'currentTab') {
      await chrome.tabs.update({ url });
    } else {
      await chrome.tabs.create({ url, active: i === 0 && disposition !== 'newBackgroundTab' });
    }
  }
  await History.add(text);
  return urls;
}

chrome.omnibox.setDefaultSuggestion({ description: INTRO });

chrome.omnibox.onInputChanged.addListener(async (text, suggest) => {
  const description = await describeInput(text);
  chrome.omnibox.setDefaultSuggestion({ description });

  // Recent entries that match what's typed so far.
  const needle = text.trim().toLowerCase();
  const recent = (await History.get())
    .filter(h => h.toLowerCase() !== needle && h.toLowerCase().includes(needle))
    .slice(0, 5)
    .map(h => ({ content: h, description: `${escapeXML(h)} <dim>· recent</dim>` }));
  suggest(recent);
});

chrome.omnibox.onInputStarted.addListener(() => {
  chrome.omnibox.setDefaultSuggestion({ description: INTRO });
});

chrome.omnibox.onInputEntered.addListener((text, disposition) => {
  addFromText(text, disposition);
});

// Handles for the end-to-end tests, which can't type into the address bar.
self.gcalNL = { describeInput, addFromText };
