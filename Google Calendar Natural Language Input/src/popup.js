import {parseInput, buildEventUrl, describeWhen, describeRecurrence} from './parser.js'
import {ChromeStorage, History, validateCalendar} from './shared-utils.js'

// UI Elements
const input = document.getElementById('quick-event-input');
const highlights = document.getElementById('quick-event-highlights');
const mentionMenu = document.getElementById('mention-menu');
const preview = document.getElementById('quick-event-preview');
const createBtn = document.getElementById('quick-event-create');
const statusText = document.getElementById('quick-event-status');
const helpBtn = document.getElementById('quick-event-help');
const settingsBtn = document.getElementById('quick-event-settings');
const loading = document.getElementById('loading');
const errorMessage = document.getElementById('error-message');
const shortcutLabel = document.getElementById('quick-event-shortcut');
const mainView = document.querySelector('.quick-event-popup-container');
const helpView = document.getElementById('help-view');
const settingsView = document.getElementById('settings-view');

const CALENDAR_SETTINGS_URL = 'https://calendar.google.com/calendar/r/settings';

// ---------------------------------------------------------------------------
// Embedded mode: inside Google Calendar this page runs in an iframe opened by
// the content script's "Quick add" button. It talks to that page with
// postMessage instead of closing a popup window.
// ---------------------------------------------------------------------------

const params = new URLSearchParams(location.search);
const EMBEDDED = params.has('embed') && window.parent !== window;
const HOST_ORIGIN = 'https://calendar.google.com';

function setTheme(theme) {
  if (theme === 'dark' || theme === 'light') document.documentElement.dataset.theme = theme;
}

function postToHost(type, extra = {}) {
  if (EMBEDDED) window.parent.postMessage({ source: 'gcal-nl-panel', type, ...extra }, HOST_ORIGIN);
}

if (EMBEDDED) {
  document.documentElement.classList.add('embedded');
  setTheme(params.get('theme'));

  // Let the host size the iframe to fit whatever view is showing.
  new ResizeObserver(() => {
    postToHost('resize', { height: document.body.getBoundingClientRect().height });
  }).observe(document.body);

  window.addEventListener('message', (event) => {
    if (event.source !== window.parent || event.origin !== HOST_ORIGIN) return;
    const msg = event.data;
    if (!msg || msg.source !== 'gcal-nl-host') return;
    if (msg.type === 'focus') {
      showView('main');
      input.focus();
    }
    if (msg.type === 'theme') setTheme(msg.theme);
  });

}

function openTab(url) {
  chrome.tabs.create({ url });
  if (!EMBEDDED) window.close();
}

// ---------------------------------------------------------------------------
// Keyboard shortcut. Chrome owns extension shortcuts: extensions can read
// them but only the user can change them, at chrome://extensions/shortcuts.
// ---------------------------------------------------------------------------

async function getShortcut() {
  try {
    const commands = await chrome.commands.getAll();
    const action = commands.find(c => c.name === '_execute_action');
    return action?.shortcut || '';
  } catch {
    return '';
  }
}

// "Alt+Shift+C" -> separate keys; Mac returns symbols like "⌘E" or "⇧⌘K".
function shortcutKeys(shortcut) {
  if (shortcut.includes('+')) return shortcut.split('+');
  const keys = [];
  for (const ch of shortcut) {
    if ('⌘⌥⇧⌃'.includes(ch)) keys.push(ch);
    else if (keys.length && !'⌘⌥⇧⌃'.includes(keys[keys.length - 1])) keys[keys.length - 1] += ch;
    else keys.push(ch);
  }
  return keys;
}

function renderShortcut(el, shortcut) {
  el.replaceChildren();
  if (!shortcut) {
    el.textContent = 'No shortcut set';
    el.classList.add('shortcut-missing');
    return;
  }
  el.classList.remove('shortcut-missing');
  for (const key of shortcutKeys(shortcut)) {
    const kbd = document.createElement('kbd');
    kbd.textContent = key;
    el.appendChild(kbd);
  }
}

function openShortcutSettings() {
  openTab('chrome://extensions/shortcuts');
}

async function loadShortcutLabel() {
  const shortcut = await getShortcut();
  shortcutLabel.replaceChildren();
  if (shortcut) {
    const keys = document.createElement('span');
    keys.className = 'shortcut-keys';
    renderShortcut(keys, shortcut);
    shortcutLabel.append('Open anywhere with ', keys);
  } else {
    const link = document.createElement('button');
    link.type = 'button';
    link.className = 'link-btn';
    link.textContent = 'Set a keyboard shortcut';
    link.addEventListener('click', openShortcutSettings);
    shortcutLabel.append(link);
  }
}

const EXAMPLES = [
  'Lunch with Sam Friday 1pm l(Cafe Rio)',
  'Gym every Mon and Wed 7am',
  "Mom's birthday Nov 5 every year"
];

// Saved @nicknames and the default calendar, refreshed when settings change.
let savedCalendars = {};
let defaultCalendar = null;
let currentEntries = [];
let history = [];

async function loadState() {
  try {
    savedCalendars = await ChromeStorage.getSavedCalendars();
  } catch {
    savedCalendars = {};
  }
  defaultCalendar = await ChromeStorage.getDefaultCalendar();
  history = await History.get();
  renderPreview();
}

chrome.storage.onChanged.addListener((changes, area) => {
  if (area === 'sync' && (changes.savedCalendars || changes.defaultCalendar)) {
    if (changes.savedCalendars) savedCalendars = changes.savedCalendars.newValue || {};
    if (changes.defaultCalendar) defaultCalendar = changes.defaultCalendar.newValue || null;
    renderPreview();
    if (settingsView.classList.contains('active')) renderCalendarList();
  }
  if (area === 'local' && changes.history) {
    history = changes.history.newValue || [];
  }
});

function parseOptions(now = new Date()) {
  return { now, calendars: savedCalendars, defaultCalendar };
}

// Re-parse on every keystroke: parsing takes well under a millisecond.
input.addEventListener('input', () => {
  historyIndex = -1;
  hideError();
  autoGrow();
  renderPreview();
  updateMentionMenu();
});

input.addEventListener('scroll', () => {
  highlights.scrollTop = input.scrollTop;
});

input.addEventListener('click', updateMentionMenu);
input.addEventListener('blur', () => {
  // Let a click on a suggestion land first.
  setTimeout(closeMentionMenu, 150);
});

input.addEventListener('keydown', async (e) => {
  if (mentionState && handleMentionKey(e)) return;
  if (e.key === 'ArrowUp' && handleHistoryKey(1)) {
    e.preventDefault();
    return;
  }
  if (e.key === 'ArrowDown' && handleHistoryKey(-1)) {
    e.preventDefault();
    return;
  }
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    if (!createBtn.disabled) {
      await handleCreateEvents();
    } else {
      showFirstError();
    }
  }
});

createBtn.addEventListener('click', async (e) => {
  e.preventDefault();
  if (!createBtn.disabled) {
    await handleCreateEvents();
  }
});

helpBtn.addEventListener('click', (e) => {
  e.preventDefault();
  showView('help');
});

settingsBtn.addEventListener('click', (e) => {
  e.preventDefault();
  showSettings();
});

function autoGrow() {
  input.style.height = 'auto';
  input.style.height = Math.min(input.scrollHeight + 2, 160) + 'px';
  highlights.style.height = input.style.height;
}

function setInput(value) {
  input.value = value;
  input.focus();
  input.setSelectionRange(value.length, value.length);
  autoGrow();
  renderPreview();
}

// ---------------------------------------------------------------------------
// History: ↑ in an empty box brings back what you added before.
// ---------------------------------------------------------------------------

let historyIndex = -1;

// direction 1 = older (↑), -1 = newer (↓). Returns true if it handled the key.
function handleHistoryKey(direction) {
  const browsing = historyIndex >= 0 && input.value === history[historyIndex];
  if (!browsing && !(direction === 1 && input.value === '')) return false;
  const next = (browsing ? historyIndex : -1) + direction;
  if (next >= history.length) return true;
  if (next < 0) {
    historyIndex = -1;
    setInput('');
    return true;
  }
  historyIndex = next;
  setInput(history[next]);
  return true;
}

// ---------------------------------------------------------------------------
// @nickname suggestions
// ---------------------------------------------------------------------------

let mentionState = null; // { start, end, items, active }

function updateMentionMenu() {
  const caret = input.selectionStart;
  if (caret !== input.selectionEnd) return closeMentionMenu();
  const before = input.value.slice(0, caret);
  const match = before.match(/(^|\s)@([a-z0-9]*)$/i);
  if (!match) return closeMentionMenu();

  const prefix = match[2].toLowerCase();
  const start = caret - prefix.length - 1;
  const names = Object.keys(savedCalendars).sort();
  const items = names
    .filter(name => name.slice(1).toLowerCase().startsWith(prefix))
    .map(name => ({ name, id: savedCalendars[name] }));

  if (names.length === 0) {
    items.push({ setup: true });
  } else if (items.length === 0 || (items.length === 1 && items[0].name.slice(1).toLowerCase() === prefix)) {
    return closeMentionMenu();
  }

  mentionState = { start, end: caret, items, active: 0 };
  renderMentionMenu();
}

function renderMentionMenu() {
  mentionMenu.replaceChildren();
  mentionState.items.forEach((item, i) => {
    const option = document.createElement('div');
    option.className = 'mention-option' + (i === mentionState.active ? ' active' : '');
    option.setAttribute('role', 'option');
    option.setAttribute('aria-selected', String(i === mentionState.active));
    if (item.setup) {
      option.classList.add('mention-setup');
      option.textContent = 'No calendar nicknames yet. Add one in Settings';
    } else {
      const name = document.createElement('span');
      name.className = 'mention-name';
      name.textContent = item.name;
      const id = document.createElement('span');
      id.className = 'mention-id';
      id.textContent = item.id;
      option.append(name, id);
    }
    option.addEventListener('mousedown', (e) => {
      e.preventDefault();
      mentionState.active = i;
      acceptMention();
    });
    mentionMenu.appendChild(option);
  });
  mentionMenu.hidden = false;
  input.setAttribute('aria-expanded', 'true');
}

function closeMentionMenu() {
  mentionState = null;
  mentionMenu.hidden = true;
  input.setAttribute('aria-expanded', 'false');
}

function acceptMention() {
  const item = mentionState.items[mentionState.active];
  const { start, end } = mentionState;
  closeMentionMenu();
  if (item.setup) {
    showSettings({ focusAdd: true });
    return;
  }
  const after = input.value.slice(end);
  const insert = item.name + (after.startsWith(' ') ? '' : ' ');
  input.value = input.value.slice(0, start) + insert + after;
  const caret = start + insert.length;
  input.setSelectionRange(caret, caret);
  autoGrow();
  renderPreview();
}

// Returns true if the key was used by the menu.
function handleMentionKey(e) {
  const count = mentionState.items.length;
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    e.preventDefault();
    const step = e.key === 'ArrowDown' ? 1 : -1;
    mentionState.active = (mentionState.active + step + count) % count;
    renderMentionMenu();
    return true;
  }
  if (e.key === 'Enter' || e.key === 'Tab') {
    e.preventDefault();
    acceptMention();
    return true;
  }
  if (e.key === 'Escape') {
    e.preventDefault();
    e.stopPropagation();
    closeMentionMenu();
    return true;
  }
  return false;
}

// ---------------------------------------------------------------------------
// Live preview
// ---------------------------------------------------------------------------

const ICONS = {
  when: '<path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 18a8 8 0 1 1 0-16 8 8 0 0 1 0 16zm.5-13H11v6l5.2 3.2.8-1.3-4.5-2.7V7z"/>',
  recurrence: '<path d="M7 7h10v3l4-4-4-4v3H5v6h2V7zm10 10H7v-3l-4 4 4 4v-3h12v-6h-2v4z"/>',
  location: '<path d="M12 2a7 7 0 0 0-7 7c0 5.3 7 13 7 13s7-7.7 7-13a7 7 0 0 0-7-7zm0 9.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5z"/>',
  details: '<path d="M4 6h16v2H4V6zm0 5h16v2H4v-2zm0 5h10v2H4v-2z"/>',
  calendar: '<path d="M19 4h-1V2h-2v2H8V2H6v2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2zm0 16H5V9h14v11z"/>',
  warning: '<path d="M1 21h22L12 2 1 21zm12-3h-2v-2h2v2zm0-4h-2v-4h2v4z"/>',
  error: '<path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/>'
};

function icon(name) {
  return `<svg class="preview-icon" viewBox="0 0 24 24" aria-hidden="true">${ICONS[name]}</svg>`;
}

function escapeHTML(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;');
}

function row(kind, html) {
  return `<div class="preview-row preview-row-${kind}">${icon(kind)}<span>${html}</span></div>`;
}

// "@w" while typing "@work": not an error yet, just unfinished.
function isPartialNickname(entry) {
  const name = !entry.ok && entry.event && entry.event.calendar;
  if (!name) return false;
  return Object.keys(savedCalendars).some(n => {
    const lower = n.toLowerCase();
    return lower !== name && lower.startsWith(name);
  });
}

function renderPreview() {
  const text = input.value;
  const now = new Date();
  currentEntries = text.trim() ? parseInput(text, parseOptions(now)) : [];
  currentEntries.forEach(entry => { entry.partial = isPartialNickname(entry); });

  renderHighlights(text, currentEntries);

  if (currentEntries.length === 0) {
    const recent = history.length
      ? '<p class="preview-hint">Press <kbd>↑</kbd> for recent entries</p>'
      : '';
    preview.innerHTML = `
      <div class="preview-empty">
        <span class="preview-empty-label">Try</span>
        ${EXAMPLES.map(ex => `<button type="button" class="example-chip">${escapeHTML(ex)}</button>`).join('')}
      </div>${recent}`;
    preview.querySelectorAll('.example-chip').forEach(chip => {
      chip.addEventListener('click', () => setInput(chip.textContent));
    });
  } else {
    preview.innerHTML = currentEntries.map(entry => renderCard(entry, now)).join('');
  }

  const okCount = currentEntries.filter(entry => entry.ok).length;
  const hasErrors = currentEntries.some(entry => !entry.ok);
  const errorCount = currentEntries.filter(entry => !entry.ok && !entry.partial).length;
  createBtn.disabled = okCount === 0 || hasErrors;
  const total = currentEntries.length;
  createBtn.textContent = total > 1 ? `Add ${total} events` : 'Add event';
  if (errorCount > 0) {
    statusText.textContent = errorCount === 1 ? '1 event needs fixing' : `${errorCount} events need fixing`;
    statusText.hidden = false;
  } else {
    statusText.hidden = true;
  }
}

function renderCard(entry, now) {
  const event = entry.event;
  if (!event) {
    return `<div class="preview-card has-error">${row('error', escapeHTML(entry.error))}</div>`;
  }

  const title = event.title
    ? `<div class="preview-title">${escapeHTML(event.title)}</div>`
    : '<div class="preview-title preview-muted">(No title)</div>';

  const rows = [row('when', escapeHTML(describeWhen(event, now)))];
  if (event.recurrence) rows.push(row('recurrence', escapeHTML(describeRecurrence(event.recurrence))));
  if (event.location) rows.push(row('location', escapeHTML(event.location)));
  if (event.details) rows.push(row('details', `<span class="preview-clamp">${escapeHTML(event.details)}</span>`));
  const calendarName = entry.calendarName || event.calendar;
  if (calendarName) {
    let label = escapeHTML(calendarName);
    if (entry.usedDefault) label += ' <span class="preview-muted">(default)</span>';
    if (entry.calendarId) label += ` <span class="preview-muted">${escapeHTML(entry.calendarId)}</span>`;
    if (entry.partial) label += '… <span class="preview-muted">pick a calendar</span>';
    rows.push(row('calendar', label));
  }
  event.warnings
    .filter(w => !(w.startsWith('No title') && event.title))
    .forEach(w => rows.push(row('warning', escapeHTML(w))));
  if (!entry.ok && !entry.partial) {
    rows.push(row('error', escapeHTML(entry.error)));
  }

  const failed = !entry.ok && !entry.partial;
  return `<div class="preview-card${failed ? ' has-error' : ''}">${title}${rows.join('')}</div>`;
}

function showFirstError() {
  preview.querySelector('.preview-card.has-error')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
}

statusText.addEventListener('click', showFirstError);

// Mirror the textarea text behind it, wrapping recognised words in <mark>s.
function renderHighlights(text, entries) {
  const spans = [];
  for (const entry of entries) {
    if (!entry.event) continue;
    for (const span of entry.event.spans) {
      spans.push({ kind: span.kind, start: entry.offset + span.start, end: entry.offset + span.end });
    }
  }
  spans.sort((a, b) => a.start - b.start);

  let html = '';
  let cursor = 0;
  for (const span of spans) {
    if (span.start < cursor) continue;
    html += escapeHTML(text.slice(cursor, span.start));
    html += `<mark class="hl-${span.kind}">${escapeHTML(text.slice(span.start, span.end))}</mark>`;
    cursor = span.end;
  }
  html += escapeHTML(text.slice(cursor));
  // A trailing newline needs a character after it to take up space.
  highlights.innerHTML = html + '\u200b';
  highlights.scrollTop = input.scrollTop;
}

// ---------------------------------------------------------------------------
// Create
// ---------------------------------------------------------------------------

async function handleCreateEvents() {
  const text = input.value;
  const entries = parseInput(text, parseOptions());
  const failed = entries.filter(entry => !entry.ok);
  if (entries.length === 0) return;
  if (failed.length > 0) {
    renderPreview();
    return;
  }

  try {
    showLoading();
    hideError();

    const urls = entries.map(entry => buildEventUrl(entry.event, { calendarId: entry.calendarId }));
    urls.forEach(url => {
      chrome.tabs.create({ url });
    });
    await History.add(text);

    input.value = '';
    historyIndex = -1;
    renderPreview();

    if (EMBEDDED) {
      // Inside Google Calendar: hand back to the page instead of closing.
      postToHost('created');
    } else {
      setTimeout(() => {
        window.close();
      }, 500);
    }
  } catch (error) {
    showError(`${error.message}. Please try a different format, like "Gym tomorrow 2pm"`);
  } finally {
    hideLoading();
  }
}

function showLoading() {
  loading.classList.add('show');
  createBtn.disabled = true;
  helpBtn.disabled = true;
}

function hideLoading() {
  loading.classList.remove('show');
  helpBtn.disabled = false;
  renderPreview();
}

function showError(message) {
  errorMessage.textContent = message;
  errorMessage.classList.add('show');
}

function hideError() {
  errorMessage.classList.remove('show');
}

// ---------------------------------------------------------------------------
// Views: main, help, settings
// ---------------------------------------------------------------------------

function showView(name) {
  closeMentionMenu();
  mainView.style.display = name === 'main' ? 'flex' : 'none';
  helpView.classList.toggle('active', name === 'help');
  settingsView.classList.toggle('active', name === 'settings');
  if (name === 'main') input.focus();
}

document.querySelectorAll('[data-back]').forEach(btn => {
  btn.addEventListener('click', () => showView('main'));
});

// Escape backs out of help and settings; on the main view inside Google
// Calendar it closes the panel. (The @ menu handles its own Escape first.)
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape' || e.defaultPrevented) return;
  if (mainView.style.display === 'none') {
    e.preventDefault();
    showView('main');
  } else if (EMBEDDED) {
    e.preventDefault();
    postToHost('close');
  }
});

document.querySelectorAll('[data-open-calendar-settings]').forEach(btn => {
  btn.addEventListener('click', () => openTab(CALENDAR_SETTINGS_URL));
});

// ---------------------------------------------------------------------------
// Settings
// ---------------------------------------------------------------------------

const calendarList = document.getElementById('calendar-list');
const defaultSelect = document.getElementById('default-calendar');
const nicknameInput = document.getElementById('new-nickname');
const calendarIdInput = document.getElementById('new-calendar-id');
const saveCalendarBtn = document.getElementById('save-calendar');
const calendarMessage = document.getElementById('calendar-message');
const quickAddToggle = document.getElementById('quick-add-toggle');
const toggleMessage = document.getElementById('toggle-message');

async function showSettings({ focusAdd = false } = {}) {
  showView('settings');
  renderCalendarList();
  quickAddToggle.checked = await ChromeStorage.getQuickAddButtonVisible();
  renderShortcut(document.getElementById('shortcut-current'), await getShortcut());
  if (focusAdd) nicknameInput.focus();
}

document.getElementById('shortcut-change').addEventListener('click', openShortcutSettings);

quickAddToggle.addEventListener('change', async (e) => {
  showMessage(toggleMessage, null);
  try {
    // Open Google Calendar tabs pick this up through chrome.storage.onChanged.
    await ChromeStorage.setQuickAddButtonVisible(e.target.checked);
  } catch (error) {
    e.target.checked = !e.target.checked;
    showMessage(toggleMessage, { kind: 'error', text: error.message });
  }
});

// An inline message under a settings control. `actions` are buttons like
// Undo or Replace; null clears the message.
function showMessage(el, message) {
  el.replaceChildren();
  el.className = 'inline-message';
  if (!message) {
    el.hidden = true;
    return;
  }
  el.classList.add(`inline-message-${message.kind}`);
  const text = document.createElement('span');
  text.textContent = message.text;
  el.appendChild(text);
  for (const action of message.actions || []) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'link-btn';
    btn.textContent = action.label;
    btn.addEventListener('click', action.run);
    el.appendChild(btn);
  }
  el.hidden = false;
}

function renderCalendarList() {
  const names = Object.keys(savedCalendars).sort();
  calendarList.replaceChildren();

  if (names.length === 0) {
    const empty = document.createElement('li');
    empty.className = 'calendar-empty';
    empty.textContent = 'No nicknames yet. Events go to your main calendar.';
    calendarList.appendChild(empty);
  }

  for (const name of names) {
    const item = document.createElement('li');
    item.className = 'calendar-item';
    item.dataset.nickname = name;

    const text = document.createElement('div');
    text.className = 'calendar-item-text';
    const nick = document.createElement('span');
    nick.className = 'calendar-item-name';
    nick.textContent = name;
    if (name === defaultCalendar) {
      const badge = document.createElement('span');
      badge.className = 'calendar-badge';
      badge.textContent = 'Default';
      nick.append(' ', badge);
    }
    const id = document.createElement('span');
    id.className = 'calendar-item-id';
    id.textContent = savedCalendars[name];
    id.title = savedCalendars[name];
    text.append(nick, id);

    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'icon-btn remove-btn';
    remove.title = `Remove ${name}`;
    remove.setAttribute('aria-label', `Remove ${name}`);
    remove.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 3h6l1 1h4v2H4V4h4l1-1zm-3 5h12l-1 13H7L6 8z"/></svg>';
    remove.addEventListener('click', () => removeCalendar(name));

    item.append(text, remove);
    calendarList.appendChild(item);
  }

  // Default calendar picker.
  defaultSelect.replaceChildren(new Option('Your main calendar', ''));
  for (const name of names) defaultSelect.appendChild(new Option(name, name));
  defaultSelect.value = names.includes(defaultCalendar) ? defaultCalendar : '';
  defaultSelect.disabled = names.length === 0;
}

defaultSelect.addEventListener('change', async () => {
  try {
    await ChromeStorage.setDefaultCalendar(defaultSelect.value || null);
  } catch (error) {
    showMessage(calendarMessage, { kind: 'error', text: 'Could not save the default calendar. Please try again.' });
  }
});

nicknameInput.addEventListener('input', () => {
  const value = nicknameInput.value;
  const name = value.replace(/[^a-zA-Z0-9]/g, '');
  nicknameInput.value = name || value.startsWith('@') ? '@' + name : '';
  showMessage(calendarMessage, null);
});

calendarIdInput.addEventListener('input', () => showMessage(calendarMessage, null));

[nicknameInput, calendarIdInput].forEach(el => {
  el.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      saveNewCalendar();
    }
  });
});

saveCalendarBtn.addEventListener('click', () => saveNewCalendar());

async function saveNewCalendar({ overwrite = false } = {}) {
  const calendarId = calendarIdInput.value.trim();
  let nickname;
  try {
    nickname = validateCalendar(nicknameInput.value.trim(), calendarId);
  } catch (error) {
    showMessage(calendarMessage, { kind: 'error', text: error.message });
    return;
  }

  try {
    const result = await ChromeStorage.saveCalendar(nickname, calendarId, { overwrite });
    if (!result.saved) {
      showMessage(calendarMessage, {
        kind: 'warning',
        text: `${nickname} already points to ${result.existing}.`,
        actions: [
          { label: 'Replace', run: () => saveNewCalendar({ overwrite: true }) },
          { label: 'Cancel', run: () => showMessage(calendarMessage, null) }
        ]
      });
      return;
    }
    savedCalendars = await ChromeStorage.getSavedCalendars();
    nicknameInput.value = '';
    calendarIdInput.value = '';
    renderCalendarList();
    showMessage(calendarMessage, { kind: 'success', text: `Saved. Type ${nickname} in an event to use it.` });
    nicknameInput.focus();
  } catch (error) {
    showMessage(calendarMessage, { kind: 'error', text: error.message });
  }
}

async function removeCalendar(nickname) {
  const calendarId = savedCalendars[nickname];
  const wasDefault = defaultCalendar === nickname;
  try {
    await ChromeStorage.removeCalendar(nickname);
    savedCalendars = await ChromeStorage.getSavedCalendars();
    if (wasDefault) defaultCalendar = null;
    renderCalendarList();
    showMessage(calendarMessage, {
      kind: 'info',
      text: `Removed ${nickname}.`,
      actions: [{
        label: 'Undo',
        run: async () => {
          await ChromeStorage.saveCalendar(nickname, calendarId, { overwrite: true });
          if (wasDefault) await ChromeStorage.setDefaultCalendar(nickname);
          savedCalendars = await ChromeStorage.getSavedCalendars();
          defaultCalendar = await ChromeStorage.getDefaultCalendar();
          renderCalendarList();
          showMessage(calendarMessage, null);
        }
      }]
    });
  } catch (error) {
    showMessage(calendarMessage, { kind: 'error', text: error.message });
  }
}

// Auto-focus input when popup opens
document.addEventListener('DOMContentLoaded', () => {
  input.focus();
});

renderPreview();
loadState();
loadShortcutLabel();
