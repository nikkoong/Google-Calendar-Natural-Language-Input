// Shared utilities for both popup and content script

// Calendar ID validation
export const CALENDAR_VALIDATION = {
  // Comprehensive email validation pattern
  emailPattern: /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/,
  
  // Nickname validation pattern (alphanumeric after @)
  nicknamePattern: /^@[a-zA-Z0-9]+$/,
  
  // Maximum calendar ID length (Google Calendar limits)
  maxCalendarIdLength: 254,
  
  // Validation messages
  messages: {
    invalidEmail: 'That doesn\'t look like a calendar ID. It looks like an email address, e.g. abc123@group.calendar.google.com.',
    invalidNickname: 'Nicknames can only use letters and numbers, e.g. @work or @gym2.',
    tooLong: 'That calendar ID is too long (254 characters at most).',
    missingFields: 'Enter a nickname and a calendar ID.'
  }
};

// Truncate calendar ID for display
export function truncateCalendarId(calendarId) {
  if (calendarId.length <= 30) {
    return calendarId;
  }
  return calendarId.substring(0, 30) + '...';
}

// Process calendar ID substitutions in event text
export async function processCalendarSubstitutions(eventText, savedCalendars) {
  // Look for @nickname patterns in the text (alphanumeric only)
  const calendarPattern = /@([a-zA-Z0-9]+)/g;
  const matches = [...eventText.matchAll(calendarPattern)];
  
  if (matches.length === 0) {
    return { processedText: eventText, calendarId: null };
  }
  
  // Use the first calendar ID found in this specific event
  const firstMatch = matches[0];
  const nickname = '@' + firstMatch[1];
  
  // Check if this nickname exists in saved calendars
  const calendarId = savedCalendars[nickname];
  
  if (!calendarId) {
    throw new Error(`Calendar nickname "${nickname}" not found. Please add it in Settings.`);
  }
  
  // Remove only the @nickname from this specific event text
  const processedText = eventText.replace(new RegExp(`@${firstMatch[1]}\\b`, 'g'), '').trim();
  
  return { processedText, calendarId };
}

// Chrome storage operations with error handling
export const ChromeStorage = {
  // Get saved calendars with error handling
  async getSavedCalendars() {
    try {
      const storage = await chrome.storage.sync.get('savedCalendars');
      return storage.savedCalendars || {};
    } catch (error) {
      console.error('Error loading saved calendars:', error);
      throw new Error('Error loading saved calendars. The settings may not display correctly.');
    }
  },

  // Save calendars with error handling
  async setSavedCalendars(savedCalendars) {
    try {
      await chrome.storage.sync.set({ savedCalendars });
    } catch (error) {
      console.error('Error saving calendars:', error);
      let errorMessage = 'Error saving calendar. ';
      
      if (error.message && error.message.includes('QUOTA_BYTES_PER_ITEM quota exceeded')) {
        errorMessage += 'Storage quota exceeded. Please remove some calendars before adding new ones.';
      } else if (error.message && error.message.includes('MAX_WRITE_OPERATIONS_PER_MINUTE quota exceeded')) {
        errorMessage += 'Too many operations. Please wait a moment before trying again.';
      } else {
        errorMessage += 'Please try again.';
      }
      
      throw new Error(errorMessage);
    }
  },

  // Remove a calendar by nickname
  async removeCalendar(nickname) {
    try {
      const savedCalendars = await this.getSavedCalendars();
      delete savedCalendars[nickname];
      await this.setSavedCalendars(savedCalendars);
      if ((await this.getDefaultCalendar()) === nickname) {
        await this.setDefaultCalendar(null);
      }
    } catch (error) {
      console.error('Error removing calendar:', error);
      let errorMessage = 'Error removing calendar. ';
      
      if (error.message && error.message.includes('MAX_WRITE_OPERATIONS_PER_MINUTE quota exceeded')) {
        errorMessage += 'Too many operations. Please wait a moment before trying again.';
      } else {
        errorMessage += 'Please try again.';
      }
      
      throw new Error(errorMessage);
    }
  },

  // Add or update a calendar. Returns { saved: false, existing } when the
  // nickname is taken and overwrite wasn't asked for, so the UI can confirm.
  async saveCalendar(nickname, calendarId, { overwrite = false } = {}) {
    const savedCalendars = await this.getSavedCalendars();
    const existing = savedCalendars[nickname];
    if (existing && existing !== calendarId && !overwrite) {
      return { saved: false, existing };
    }
    savedCalendars[nickname] = calendarId;
    await this.setSavedCalendars(savedCalendars);
    return { saved: true };
  },

  // Calendar used when an event has no @nickname (a nickname, or null).
  async getDefaultCalendar() {
    try {
      const { defaultCalendar } = await chrome.storage.sync.get('defaultCalendar');
      return defaultCalendar || null;
    } catch (error) {
      console.error('Error loading default calendar:', error);
      return null;
    }
  },

  async setDefaultCalendar(nickname) {
    await chrome.storage.sync.set({ defaultCalendar: nickname || null });
  },

  // Get Quick Add button visibility preference
  async getQuickAddButtonVisible() {
    try {
      const storage = await chrome.storage.sync.get('quickAddButtonVisible');
      // Default to false (hidden) as requested
      return storage.quickAddButtonVisible ?? false;
    } catch (error) {
      console.error('Error loading Quick Add button preference:', error);
      return false; // Default to hidden on error
    }
  },

  // Set Quick Add button visibility preference
  async setQuickAddButtonVisible(visible) {
    try {
      await chrome.storage.sync.set({ quickAddButtonVisible: visible });
    } catch (error) {
      console.error('Error saving Quick Add button preference:', error);
      throw new Error('Error saving Quick Add button preference. Please try again.');
    }
  }
};

// Calendar validation functions
export function validateCalendar(nickname, calendarId) {
  if (!nickname || !calendarId) {
    throw new Error(CALENDAR_VALIDATION.messages.missingFields);
  }
  
  // Ensure nickname starts with @
  if (!nickname.startsWith('@')) {
    nickname = '@' + nickname;
  }
  
  // Validate nickname format
  if (!CALENDAR_VALIDATION.nicknamePattern.test(nickname)) {
    throw new Error(CALENDAR_VALIDATION.messages.invalidNickname);
  }
  
  // Validate calendar ID format
  if (!CALENDAR_VALIDATION.emailPattern.test(calendarId)) {
    throw new Error(CALENDAR_VALIDATION.messages.invalidEmail);
  }
  
  // Validate calendar ID length
  if (calendarId.length > CALENDAR_VALIDATION.maxCalendarIdLength) {
    throw new Error(CALENDAR_VALIDATION.messages.tooLong);
  }
  
  return nickname; // Return the properly formatted nickname
}

// Nickname input formatting
export function formatNicknameInput(input) {
  let value = input.value;
  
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
  
  input.value = value;
}

// Recently created entries, newest first, for ↑ in the popup and the
// address-bar keyword. Kept on this device only.
export const HISTORY_LIMIT = 20;

export const History = {
  async get() {
    try {
      const { history } = await chrome.storage.local.get('history');
      return Array.isArray(history) ? history : [];
    } catch (error) {
      return [];
    }
  },

  async add(text) {
    const entry = (text || '').trim();
    if (!entry) return;
    const history = (await this.get()).filter(h => h !== entry);
    history.unshift(entry);
    await chrome.storage.local.set({ history: history.slice(0, HISTORY_LIMIT) });
  }
};
