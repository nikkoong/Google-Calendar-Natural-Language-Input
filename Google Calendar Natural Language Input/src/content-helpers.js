// Exposes the shared parser to the Google Calendar content script.
import {
  parse,
  parseEvent,
  parseInput,
  createEventUrls,
  buildEventUrl,
  describeWhen,
  describeRecurrence
} from './parser.js';

window.GoogleCalendarNLP = {
  parse,
  parseEvent,
  parseInput,
  createEventUrls,
  buildEventUrl,
  describeWhen,
  describeRecurrence
};
