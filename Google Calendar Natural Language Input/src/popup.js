import {parseInput, buildEventUrl, describeWhen, describeRecurrence} from './parser.js'
import {ChromeStorage} from './shared-utils.js'

// UI Elements
const input = document.getElementById('quick-event-input');
const highlights = document.getElementById('quick-event-highlights');
const preview = document.getElementById('quick-event-preview');
const createBtn = document.getElementById('quick-event-create');
const statusText = document.getElementById('quick-event-status');
const helpBtn = document.getElementById('quick-event-help');
const settingsBtn = document.getElementById('quick-event-settings');
const loading = document.getElementById('loading');
const errorMessage = document.getElementById('error-message');
const shortcutLabel = document.getElementById('quick-event-shortcut');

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
      hideHelp();
      hideSettings();
      input.focus();
    }
    if (msg.type === 'theme') setTheme(msg.theme);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      postToHost('close');
    }
  });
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
  chrome.tabs.create({ url: 'chrome://extensions/shortcuts' });
  if (!EMBEDDED) window.close();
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

// Saved @nicknames, loaded once and refreshed when settings change.
let savedCalendars = {};
let currentEntries = [];

async function loadCalendarsForPreview() {
  try {
    savedCalendars = await ChromeStorage.getSavedCalendars();
  } catch {
    savedCalendars = {};
  }
  renderPreview();
}

chrome.storage.onChanged.addListener((changes, area) => {
  if (area === 'sync' && changes.savedCalendars) {
    savedCalendars = changes.savedCalendars.newValue || {};
    renderPreview();
  }
});

// Re-parse on every keystroke: parsing takes well under a millisecond.
input.addEventListener('input', () => {
  hideError();
  autoGrow();
  renderPreview();
});

input.addEventListener('scroll', () => {
  highlights.scrollTop = input.scrollTop;
});

// Handle Enter key to create events
input.addEventListener('keydown', async (e) => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    if (!createBtn.disabled) {
      await handleCreateEvents();
    } else {
      showFirstError();
    }
  }
});

// Handle create button click
createBtn.addEventListener('click', async (e) => {
  e.preventDefault();
  if (!createBtn.disabled) {
    await handleCreateEvents();
  }
});

// Handle help button click
helpBtn.addEventListener('click', (e) => {
  e.preventDefault();
  showHelp();
});

// Handle settings button click
settingsBtn.addEventListener('click', (e) => {
  e.preventDefault();
  showSettings();
});

function autoGrow() {
  input.style.height = 'auto';
  input.style.height = Math.min(input.scrollHeight + 2, 160) + 'px';
  highlights.style.height = input.style.height;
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

function renderPreview() {
  const text = input.value;
  const now = new Date();
  currentEntries = text.trim() ? parseInput(text, { now, calendars: savedCalendars }) : [];

  renderHighlights(text, currentEntries);

  if (currentEntries.length === 0) {
    preview.innerHTML = `
      <div class="preview-empty">
        <span class="preview-empty-label">Try</span>
        ${EXAMPLES.map(ex => `<button type="button" class="example-chip">${escapeHTML(ex)}</button>`).join('')}
      </div>`;
    preview.querySelectorAll('.example-chip').forEach(chip => {
      chip.addEventListener('click', () => {
        input.value = chip.textContent;
        input.focus();
        input.setSelectionRange(input.value.length, input.value.length);
        autoGrow();
        renderPreview();
      });
    });
  } else {
    preview.innerHTML = currentEntries.map(entry => renderCard(entry, now)).join('');
  }

  const okCount = currentEntries.filter(entry => entry.ok).length;
  const hasErrors = currentEntries.some(entry => !entry.ok);
  const errorCount = currentEntries.length - okCount;
  createBtn.disabled = okCount === 0 || hasErrors;
  const total = currentEntries.length;
  createBtn.textContent = total > 1 ? `Add ${total} events` : 'Add event';
  if (hasErrors) {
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
  if (event.calendar) {
    const label = entry.calendarId
      ? `${escapeHTML(event.calendar)} <span class="preview-muted">${escapeHTML(entry.calendarId)}</span>`
      : escapeHTML(event.calendar);
    rows.push(row('calendar', label));
  }
  event.warnings
    .filter(w => !(w.startsWith('No title') && event.title))
    .forEach(w => rows.push(row('warning', escapeHTML(w))));
  if (!entry.ok) rows.push(row('error', escapeHTML(entry.error)));

  return `<div class="preview-card${entry.ok ? '' : ' has-error'}">${title}${rows.join('')}</div>`;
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
  const entries = parseInput(input.value, { now: new Date(), calendars: savedCalendars });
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

    // Clear input and show success
    input.value = '';
    renderPreview();

    if (EMBEDDED) {
      // Inside Google Calendar: hand back to the page instead of closing.
      postToHost('created');
    } else {
      // Close popup after short delay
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

// Show loading state
function showLoading() {
  loading.classList.add('show');
  createBtn.disabled = true;
  helpBtn.disabled = true;
}

// Hide loading state
function hideLoading() {
  loading.classList.remove('show');
  helpBtn.disabled = false;
  renderPreview();
}

// Show error message
function showError(message) {
  errorMessage.textContent = message;
  errorMessage.classList.add('show');
}

// Hide error message
function hideError() {
  errorMessage.classList.remove('show');
}

// Show help information
function showHelp() {
  // Hide the main container and show help
  const mainContainer = document.querySelector('.quick-event-popup-container');
  let helpContainer = document.querySelector('.help-container');
  
  if (!helpContainer) {
    helpContainer = createHelpContainer();
    document.body.appendChild(helpContainer);
  }
  
  mainContainer.style.display = 'none';
  helpContainer.style.display = 'block';
}

// Create help container
function createHelpContainer() {
  const container = document.createElement('div');
  container.className = 'help-container';
  
  container.innerHTML = `
    <div class="help-header">
      <h3 class="help-title">Natural Language Event Creation Help</h3>
      <button class="help-back-btn" id="help-back">← Back</button>
    </div>
    
    <div class="help-content">
      <div class="help-section">
        <h4>Basic Examples:</h4>
        <ul>
          <li>"Clean the house tomorrow 2pm"</li>
          <li>"Lunch Friday 1pm to 2pm"</li>
          <li>"Doctor appointment next Monday 10am"</li>
        </ul>
      </div>

      <div class="help-section">
        <h4>Advanced Features:</h4>
        <ul>
          <li><strong>Descriptions:</strong> "Meeting d(discuss project timeline)"</li>
          <li><strong>Locations:</strong> "Dinner l(Applebees)"</li>
          <li><strong>Recurring:</strong> "Team standup every Monday 9am"</li>
          <li><strong>Multiple events:</strong> "Jam session 1pm; Carlos Birthday 5pm every year"</li>
          <li><strong>Calendar targeting:</strong> "Meeting tomorrow 2pm @work"</li>
        </ul>
      </div>

      <div class="help-section">
        <h4>Time Formats:</h4>
        <ul>
          <li>"tomorrow", "next week", "Friday"</li>
          <li>"2pm", "19:40", "2:30pm"</li>
          <li>"10am to 5pm", "9am-10am", "for 90 min", "for 2 hours"</li>
          <li>No time = all-day event: "Offsite Jan 12", "Trip 9/1-9/10"</li>
        </ul>
      </div>

      <div class="help-section">
        <h4>Recurrence Patterns:</h4>
        <ul>
          <li>"every day", "every week", "every month"</li>
          <li>"every Monday", "every Mon and Wed", "every other Friday"</li>
          <li>"every weekday", "every 2 weeks", "every year", "... daily"</li>
        </ul>
      </div>

      <div class="help-section">
        <h4>Calendar Nicknames:</h4>
        <ul>
          <li>Set up calendar nicknames in Settings (⚙️ button)</li>
          <li>Use @nickname to target specific calendars</li>
          <li>Examples: @work, @personal, @gym</li>
          <li>Use Settings for my calendars > Integrate calendar > Calendar ID to get email address for calendar</li>
        </ul>
      </div>

      <div class="help-section">
        <h4>Tips:</h4>
        <ul>
          <li>To change the keyboard shortcut that opens this window, go to Settings (⚙️) → Keyboard shortcut.</li>
        </ul>
      </div>
    </div>
  `;
  
  // Add event listener for back button
  const backBtn = container.querySelector('#help-back');
  backBtn.addEventListener('click', () => {
    hideHelp();
  });
  
  return container;
}

// Hide help and show main container
function hideHelp() {
  const mainContainer = document.querySelector('.quick-event-popup-container');
  const helpContainer = document.querySelector('.help-container');
  
  if (helpContainer) {
    helpContainer.style.display = 'none';
  }
  mainContainer.style.display = 'flex';
}

// Show settings dialog
async function showSettings() {
  // Hide the main container and show settings
  const mainContainer = document.querySelector('.quick-event-popup-container');
  let settingsContainer = document.querySelector('.settings-container');
  
  if (!settingsContainer) {
    settingsContainer = createSettingsContainer();
    document.body.appendChild(settingsContainer);
  }
  
  mainContainer.style.display = 'none';
  settingsContainer.style.display = 'block';
  
  // Load and display saved calendars
  await loadSavedCalendars();
  
  // Load and display Quick Add button preference
  await loadQuickAddButtonPreference();

  renderShortcut(document.querySelector('#shortcut-current'), await getShortcut());
}

// Create settings container
function createSettingsContainer() {
  const container = document.createElement('div');
  container.className = 'settings-container';
  
  container.innerHTML = `
    <div class="settings-header">
      <h3 class="settings-title">Settings</h3>
      <button class="settings-back-btn" id="settings-back">← Back</button>
    </div>
    
    <div class="settings-section">
      <h4 class="settings-section-title">Keyboard shortcut</h4>
      <div class="shortcut-row">
        <span class="shortcut-keys" id="shortcut-current"></span>
        <button class="quick-event-btn quick-event-btn-secondary" id="shortcut-change">Change</button>
      </div>
      <p class="settings-description settings-description-flush">
        Opens this window from any tab. Chrome manages extension shortcuts, so
        <strong>Change</strong> opens Chrome's shortcuts page: find this extension
        and click the pencil next to "Activate the extension".
      </p>
    </div>

    <div class="settings-section">
      <h4 class="settings-section-title">Quick Add Button</h4>
      <div class="settings-option">
        <label class="toggle-container">
          <input type="checkbox" id="quick-add-toggle" class="toggle-input">
          <span class="toggle-label">Show Quick Add button on Google Calendar</span>
        </label>
        <p class="settings-description">
          Shows a "Quick add" button in the bottom-right corner of Google Calendar that opens this window.
        </p>
      </div>
    </div>
    
    <div class="settings-section">
      <h4 class="settings-section-title">Calendar Nicknames</h4>
      <div class="calendar-table-container">
      <table class="calendar-table">
        <thead>
          <tr>
            <th>Nickname</th>
            <th>Calendar ID</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody id="calendar-table-body">
          <tr class="add-row">
            <td>
              <input type="text" class="nickname-input" placeholder="@nickname" maxlength="50" id="new-nickname">
            </td>
            <td>
              <input type="text" class="calendar-id-input" placeholder="calendar@example.com" maxlength="180" id="new-calendar-id">
            </td>
            <td>
              <button class="save-btn" id="save-calendar">Save</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  `;
  
  // Add event listeners
  setupSettingsListeners(container);
  
  return container;
}

// Setup settings event listeners
function setupSettingsListeners(container) {
  const backBtn = container.querySelector('#settings-back');
  const saveBtn = container.querySelector('#save-calendar');
  const nicknameInput = container.querySelector('#new-nickname');
  const calendarIdInput = container.querySelector('#new-calendar-id');
  const quickAddToggle = container.querySelector('#quick-add-toggle');

  container.querySelector('#shortcut-change').addEventListener('click', openShortcutSettings);
  
  // Back button
  backBtn.addEventListener('click', () => {
    hideSettings();
  });
  
  // Quick Add button toggle
  quickAddToggle.addEventListener('change', async (e) => {
    try {
      // Open Google Calendar tabs pick this up through chrome.storage.onChanged.
      await ChromeStorage.setQuickAddButtonVisible(e.target.checked);
    } catch (error) {
      console.error('Error saving Quick Add button preference:', error);
      // Revert the toggle if save failed
      e.target.checked = !e.target.checked;
      alert('Error saving preference: ' + error.message);
    }
  });
  
  // Save button
  saveBtn.addEventListener('click', async () => {
    await saveNewCalendar();
  });
  
  // Auto-format nickname with @ symbol and validate characters
  nicknameInput.addEventListener('input', (e) => {
    let value = e.target.value;
    
    // Ensure it starts with @
    if (value && !value.startsWith('@')) {
      value = '@' + value;
    }
    
    // Remove invalid characters (keep only alphanumeric after @)
    if (value.length > 1) {
      const afterAt = value.substring(1);
      const cleanAfterAt = afterAt.replace(/[^a-zA-Z0-9]/g, '');
      value = '@' + cleanAfterAt;
    }
    
    e.target.value = value;
  });
  
  // Enter key to save
  calendarIdInput.addEventListener('keydown', async (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      await saveNewCalendar();
    }
  });
}

// Load saved calendars from storage
async function loadSavedCalendars() {
  try {
    const storage = await chrome.storage.sync.get('savedCalendars');
    const savedCalendars = storage.savedCalendars || {};
    
    displayCalendars(savedCalendars);
  } catch (error) {
    console.error('Error loading saved calendars:', error);
    // Show user-friendly error message
    alert('Error loading saved calendars. The settings may not display correctly.');
    // Still try to display empty calendars as fallback
    displayCalendars({});
  }
}

// Display calendars in the table
function displayCalendars(calendars) {
  const tbody = document.querySelector('#calendar-table-body');
  const addRow = tbody.querySelector('.add-row');
  
  // Clear existing rows (except add row)
  const existingRows = tbody.querySelectorAll('tr:not(.add-row)');
  existingRows.forEach(row => row.remove());
  
  // Add calendar rows
  Object.entries(calendars).forEach(([nickname, calendarId]) => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td class="nickname-cell">${sanitizeInputForHTML(nickname)}</td>
      <td class="calendar-id-cell" title="${sanitizeInputForHTML(calendarId)}">${truncateCalendarId(sanitizeInputForHTML(calendarId))}</td>
      <td>
        <button class="remove-btn" data-nickname="${sanitizeInputForHTML(nickname)}">Remove</button>
      </td>
    `;
    
    // Add remove functionality
    const removeBtn = row.querySelector('.remove-btn');
    removeBtn.addEventListener('click', async () => {
      await removeCalendar(nickname);
    });
    
    tbody.insertBefore(row, addRow);
  });
}

// Truncate calendar ID for display
function truncateCalendarId(calendarId) {
  if (calendarId.length <= 30) {
    return calendarId;
  }
  return calendarId.substring(0, 30) + '...';
}

// Sanitize user input to prevent XSS (for HTML display only)
function sanitizeInputForHTML(input) {
  if (typeof input !== 'string') return '';
  
  return input
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .replace(/\//g, '&#x2F;')
    .trim();
}

// Light sanitization for event text (preserves slashes for date parsing)
function sanitizeInput(input) {
  if (typeof input !== 'string') return '';
  
  return input
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .trim();
}

// Save new calendar
async function saveNewCalendar() {
  const nicknameInput = document.querySelector('#new-nickname');
  const calendarIdInput = document.querySelector('#new-calendar-id');
  
  let nickname = sanitizeInput(nicknameInput.value);
  const calendarId = sanitizeInput(calendarIdInput.value);
  
  if (!nickname || !calendarId) {
    alert('Please enter both nickname and calendar ID');
    return;
  }
  
  // Ensure nickname starts with @
  if (!nickname.startsWith('@')) {
    nickname = '@' + nickname;
  }
  
  // Validate nickname format (only alphanumeric characters after @)
  const nicknamePattern = /^@[a-zA-Z0-9]+$/;
  if (!nicknamePattern.test(nickname)) {
    alert('Invalid nickname format. Nicknames must start with @ and contain only alphanumeric characters (letters and numbers). No spaces, hyphens, or special characters allowed.\n\nExample: @work, @personal, @gym123');
    return;
  }
  
  // Validate calendar ID format (comprehensive email validation)
  const emailPattern = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;
  if (!emailPattern.test(calendarId)) {
    alert('Invalid calendar ID format. Calendar IDs must be valid email addresses.\n\nExamples:\n• your-calendar@gmail.com\n• calendar+work@example.com\n• calendar123@domain.co.uk\n• work.calendar@company.org');
    return;
  }
  
  // Additional validation for calendar ID length (Google Calendar limits)
  if (calendarId.length > 254) {
    alert('Calendar ID is too long. Please use a shorter email address (maximum 254 characters).');
    return;
  }
  
  try {
    // Get existing calendars
    const storage = await chrome.storage.sync.get('savedCalendars');
    const savedCalendars = storage.savedCalendars || {};
    
    // Check for duplicate nickname and confirm overwrite
    if (savedCalendars[nickname]) {
      const confirmOverwrite = confirm(`The nickname "${nickname}" already exists with calendar ID:\n${savedCalendars[nickname]}\n\nDo you want to overwrite it with the new calendar ID:\n${calendarId}?`);
      if (!confirmOverwrite) {
        return;
      }
    }
    
    // Add new calendar
    savedCalendars[nickname] = calendarId;
    
    // Save to storage
    await chrome.storage.sync.set({ savedCalendars });
    
    // Clear inputs
    nicknameInput.value = '';
    calendarIdInput.value = '';
    
    // Reload display
    await loadSavedCalendars();
    
  } catch (error) {
    console.error('Error saving calendar:', error);
    let errorMessage = 'Error saving calendar. ';
    
    if (error.message && error.message.includes('QUOTA_BYTES_PER_ITEM quota exceeded')) {
      errorMessage += 'Storage quota exceeded. Please remove some calendars before adding new ones.';
    } else if (error.message && error.message.includes('MAX_WRITE_OPERATIONS_PER_MINUTE quota exceeded')) {
      errorMessage += 'Too many operations. Please wait a moment before trying again.';
    } else {
      errorMessage += 'Please try again.';
    }
    
    alert(errorMessage);
  }
}

// Remove calendar
async function removeCalendar(nickname) {
  try {
    const storage = await chrome.storage.sync.get('savedCalendars');
    const savedCalendars = storage.savedCalendars || {};
    
    delete savedCalendars[nickname];
    
    await chrome.storage.sync.set({ savedCalendars });
    
    // Reload display
    await loadSavedCalendars();
    
  } catch (error) {
    console.error('Error removing calendar:', error);
    let errorMessage = 'Error removing calendar. ';
    
    if (error.message && error.message.includes('MAX_WRITE_OPERATIONS_PER_MINUTE quota exceeded')) {
      errorMessage += 'Too many operations. Please wait a moment before trying again.';
    } else {
      errorMessage += 'Please try again.';
    }
    
    alert(errorMessage);
  }
}

// Load Quick Add button preference and update toggle
async function loadQuickAddButtonPreference() {
  try {
    const isVisible = await ChromeStorage.getQuickAddButtonVisible();
    const toggle = document.querySelector('#quick-add-toggle');
    if (toggle) {
      toggle.checked = isVisible;
    }
  } catch (error) {
    console.error('Error loading Quick Add button preference:', error);
    // Default to false (unchecked) if loading fails
    const toggle = document.querySelector('#quick-add-toggle');
    if (toggle) {
      toggle.checked = false;
    }
  }
}

// Hide settings and show main container
function hideSettings() {
  const mainContainer = document.querySelector('.quick-event-popup-container');
  const settingsContainer = document.querySelector('.settings-container');
  
  if (settingsContainer) {
    settingsContainer.style.display = 'none';
  }
  mainContainer.style.display = 'flex';
}

// Auto-focus input when popup opens
document.addEventListener('DOMContentLoaded', () => {
  input.focus();
});

renderPreview();
loadCalendarsForPreview();
loadShortcutLabel();
