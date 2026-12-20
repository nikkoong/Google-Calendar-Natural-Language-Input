# Google Calendar Natural Language Input

Quickly create Google Calendar events from natural language - with inspiration from [https://github.com/mtimkovich/rip_quick_add](https://github.com/mtimkovich/rip_quick_add)

![Quick Add Event popup with a live preview of the event](gcal%20pics/1.png)

Quick Add was a Google Calendar feature that enabled creating calendar events from natural language text input. It was removed for no reason, making many people (including myself) unhappy. This is my attempt to carry on its legacy. It uses the [Chrono](https://github.com/wanasit/chrono) library to extract time data from text.

### Samples of supported calendar inputs
1. Go for a run tomorrow 3pm to 430pm
2. Pick up groceries every Wednesday at 730pm
3. Dad's birthday on Nov 5 every year
4. Check with Amazon about returned item refund d(ID was 43300061-901 i think)
5. Date night next Friday; walk dog in 30min 
6. Check engine oil Thursday at 5pm every 6 months; check tires today every 410 days
7. Meeting with team @work 2pm; Personal dentist appointment 4pm (calendar targeting per event)
8. Standup every weekday 9:30am until March; Piano lesson every Tuesday 5pm 10 times
9. Team call Friday 3pm https://zoom.us/j/123 (meeting links become the location)

### Updates December 2026 (v2.5.1)
* **Fewer permissions**: The extension no longer asks for the "active tab" permission or for separate access to Google Calendar's site. Neither was used. The Quick Add button still runs on Google Calendar, and nothing else changes.

### Updates December 2026 (v2.5.0)
* **Live preview**: As you type, a card for each event shows the title, date and time, repeat rule, location, notes and calendar. The words the extension recognized are highlighted in the box in matching colours, and events with a problem (like an unknown `@calendar`) are flagged before anything is created.
* **Smarter parsing**: The parser was rewritten so the popup and the Quick Add button share one engine. Dates without a time become all-day events, date ranges like `Vacation 9/1-9/10` become multi-day events, and `for 90 min` or `for 3 hours` sets the length. Repeats now cover weekdays, weekends, several days (`every Mon and Wed`), `every other Friday`, and repeats that end (`until March`, `for 6 weeks`, `10 times`). `Conference Mar 3 for 3 days` spans three days, and times written inside `d()` no longer change the event time.
* **Links**: Links go into the event description, and Zoom, Meet, Webex, Whereby and Teams links become the location.
* **Fixes**: `Lunch next Tuesday at 1` now means 1 PM, `yesterday` is no longer moved a week ahead, and titles like `Date night` and `Morning run` keep their words instead of being read as a time. Input with no date makes an all-day event today, with a warning.
* **Calendars**: Typing `@` suggests your saved calendars (↑/↓ to move, Tab or Enter to pick). You can pick a default calendar for events without a nickname, and the preview marks it "(default)". Settings has a roomier calendar list, help on finding a calendar ID, and no more pop-up dialogs: errors show in the panel, and removing a nickname offers Undo.
* **Faster entry**: Press ↑ in the empty box to bring back your last 20 entries (stored only on your device). In the address bar, type `cal`, a space and your event, then press Enter.
* **Quick Add button rebuilt**: The button on Google Calendar is now a floating button in the bottom-right corner that no longer breaks when Google changes its page. It opens the full popup, with the live preview and settings, and follows Calendar's light or dark theme.
* **Keyboard shortcut**: The default is now `⌘⇧E` on Mac and `Ctrl+Shift+E` elsewhere. Chrome never assigned the old `Ctrl+E` on Windows and Linux because it clashes with Chrome's own shortcut. Settings shows the active shortcut and links to Chrome's page for changing it.
* **Dark theme**: The popup follows your system's light or dark setting.
* **Tighter permissions**: Google Calendar's page can now only load the popup, not the rest of the extension's files.

### Updates September 2025
* **Quick Add Button Toggle**: Added user control over the Quick Add button visibility. The button is now hidden by default and can be toggled on/off through the extension popup settings menu.
* **Improved User Experience**: Users can now choose whether to show the Quick Add button next to Google Calendar's Create button, giving them full control over their interface.

### Updates August 2025
* Added support for saved calendars. You can now save your favorite calendars and quickly add events to them.
* Added Quick Add button to the Google Calendar UI. This button opens a text input for natural language event creation.
* **Improved calendar targeting**: @nickname now applies only to the specific event it's mentioned in when using semicolons to separate multiple events. Example: "Meeting @work 2pm; Personal lunch 1pm" will only add the meeting to your work calendar.

### Updates 11/4/2024
* Handle multiple events. Just use the `;` to separate the different events you want to enter.
* Handle days of the week in the past week (starting Sunday 00:00). If today was `Tuesday`, when you'd type `Get groceries on Monday at 5pm`, we'd create an event for the *past* Monday (ie `yesterday`). Now, the system recognizes any event start time that was in the last week, not including today or any date specifiers (ie November 1st), and corrects the calendar event to be the *next* Monday.
* Added support for adding locations using the `l()` specifier. Example: `Walk dog l(Fort Greene Park)`.
* Handle special recurrence cases: `every Sunday`, `every Wednesday` now counts as a weekly recurrence. Before, it would parse this as a daily occurence due to the `day` portion of the event.

### Updates 7/23
* Added better `recurrence` handling by allowing `everyday` and `every week` instead of requiring the interval as a number. Now can say `get dinner with Jack B thursday at 5pm every week`
* Added yearly recurrences `every year` to handle birthdays easily. `Wish Dad happy birthday on Aug 5 every year`.
* Added ability to add details to event using the following format: `d(<text to add in description of event>)`. This is useful for adding a link for a TODO, for adding more context to an event, etc.
* Updated UI to make it match Google Calendar Dark Mode.
* Removed foreign languge support (only English now) and context menu support (selecting text and right clicking on it to add it as a calendar event). Slimmed down the package significantly and made it more maintainable.

### Updates 6/13
* Added `recur` functionality using `every n days/weeks/months` to automatically create recurring events
* Example: `Get dinner with friends Friday at 5pm every 3 weeks` or `Go the grocery story on Thursday night every 1 week` will both create recurring events. Note the need to incude the digit `1` before the time intervals in the examples above.
* Widened scope of allowed dates to default dates without a start date to today, starting now, for 1 hour
* Defaulted all events to 1 hour, instead of `allDay`

## How it works

1. Takes a text input e.g. "Dinner friday 7pm"
2. Parses the input to find date info
3. Returns a Google Calendar URL for adding the event to your calendar.

The extension can be used in multiple ways:
- **Popup Interface**: Click the extension icon or press the keyboard shortcut (`⌘⇧E` on Mac, `Ctrl+Shift+E` elsewhere; change it under Settings → Keyboard shortcut) to open the popup and enter event details. Press ↑ in the empty box for recent entries.
- **Address bar**: Type `cal`, a space, then your event (`cal lunch fri 1pm`) and press Enter
- **Quick Add Button**: Enable it in Settings to show a "Quick add" button in the bottom-right corner of Google Calendar, which opens the same window as a panel
- **Calendar Settings**: Set up calendar nicknames (like @work, @personal) for easy event targeting

### Extension Settings
The extension popup includes a settings menu where you can:
- **Toggle Quick Add Button**: Show or hide the Quick Add button on Google Calendar (hidden by default)
- **Manage Calendar Nicknames**: Set up shortcuts like @work or @personal to quickly target specific calendars; they're suggested as you type `@`
- **Default calendar**: Choose where events without a nickname go

Changes that were made to Max's original Chrome Extension:
1. A keyboard shortcut to trigger the text entry popup (for natural language calendar event entry)
2. The textbox is autofocused when the popup is opened
3. Press `Enter` to create a calendar event
4. Prettied up the error messages
5. Removed multiple language support and languages settings (to save space)
6. Added Quick Add button toggle in settings menu for user control
7. Added calendar nickname management for easy event targeting

## Link to Chrome Web Store App
[Chrome Extension Link](https://chromewebstore.google.com/detail/google-calendar-natural-l/dpefadnnccbgjhgnnjilfgefcoallmji)

#### Local Development
If you want to develop locally: the extension should end up in the folder `chrome-extension`, which is the output of the `npm run build` command. This rolls up (using rollup.js) the libraries we need into a single folder, with all of it getting bundled into `background.js` and `popup.js`. 

A good place to start is the `manifest.json` file, which is the master file for all Google Chrome extensions. 

When you're done making changes, simply zip all the files/folders in the `chrome-extension` folder into a single zip file, and that can be uploaded to the Chrome Web Store.

This app uses rollup transpiling to use the JavaScript modules pattern.
* `npm run build`: transpile all scripts into `chrome-extension` directory
* `npm run watch`: transpile all scripts into `chrome-extension` directory and re-transpile automatically on changes
* `npm test`: run the test suite to verify functionality
