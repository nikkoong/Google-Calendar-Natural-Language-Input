import resolve from 'rollup-plugin-node-resolve';
import commonJS from 'rollup-plugin-commonjs';

export default [
  // Popup (also shown inside Google Calendar's Quick add panel). Bundles the
  // parser and chrono-node.
  {
    input: 'src/popup.js',
    output: {
      file: 'chrome-extension/popup.js',
      format: 'iife'
    },
    plugins: [
      resolve(),
      commonJS({
        include: ['node_modules/**']
      })
    ]
  },
  // Service worker: the "cal" address-bar keyword. Bundles the parser too.
  {
    input: 'src/background.js',
    output: {
      file: 'chrome-extension/background.js',
      format: 'iife'
    },
    plugins: [
      resolve(),
      commonJS({
        include: ['node_modules/**']
      })
    ]
  },
  // Google Calendar content script: the floating Quick add button.
  {
    input: 'src/content.js',
    output: {
      file: 'chrome-extension/content.js',
      format: 'iife',
      name: 'GoogleCalendarContent'
    },
    plugins: []
  }
];
