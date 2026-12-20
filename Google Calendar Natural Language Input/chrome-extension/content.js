(function () {
  'use strict';

  // Google Calendar content script: an optional floating "Quick add" button.
  //
  // Why a floating button: the old version searched Google's markup for the
  // "Create" button and inserted itself next to it. That markup is internal,
  // changes without notice, and is translated, so the button showed up in the
  // wrong place or not at all. A fixed button doesn't depend on any of that.
  //
  // The panel it opens is the extension's own popup page in an iframe, so the
  // preview, settings and help are exactly the same as in the toolbar popup.

  const ROOT_ID = 'gcal-nl-quick-add';
  const PANEL_ORIGIN = new URL(chrome.runtime.getURL('')).origin;

  let root = null;      // container for the button and the panel
  let panel = null;     // iframe wrapper, created on first open
  let iframe = null;
  let enabled = false;
  let rootObserver = null;

  // ---------------------------------------------------------------------------
  // Theme: follow Google Calendar's own light/dark setting
  // ---------------------------------------------------------------------------

  function isDark() {
    const color = getComputedStyle(document.body || document.documentElement).backgroundColor;
    const m = color.match(/\d+(\.\d+)?/g);
    if (!m || (m.length === 4 && parseFloat(m[3]) === 0)) {
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    const [r, g, b] = m.map(Number);
    return 0.2126 * r + 0.7152 * g + 0.0722 * b < 128;
  }

  function applyTheme() {
    if (root) root.dataset.theme = isDark() ? 'dark' : 'light';
  }

  // ---------------------------------------------------------------------------
  // Button and panel
  // ---------------------------------------------------------------------------

  const BOLT_ICON = `
  <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">
    <path d="M7 2v11h3v9l7-12h-4l4-8z"/>
  </svg>`;

  function buildRoot() {
    const el = document.createElement('div');
    el.id = ROOT_ID;
    el.innerHTML = `
    <button type="button" class="gcal-nl-fab" aria-label="Quick add event" aria-expanded="false"
            title="Quick add event">
      ${BOLT_ICON}
      <span class="gcal-nl-fab-label">Quick add</span>
    </button>`;
    el.querySelector('.gcal-nl-fab').addEventListener('click', (e) => {
      e.stopPropagation();
      togglePanel();
    });
    return el;
  }

  function buildPanel() {
    const wrapper = document.createElement('div');
    wrapper.className = 'gcal-nl-panel';
    wrapper.setAttribute('role', 'dialog');
    wrapper.setAttribute('aria-label', 'Quick add event');
    wrapper.hidden = true;

    iframe = document.createElement('iframe');
    iframe.className = 'gcal-nl-frame';
    iframe.title = 'Quick add event';
    iframe.allow = '';
    iframe.src = chrome.runtime.getURL(`popup.html?embed=1&theme=${root.dataset.theme}`);
    iframe.addEventListener('load', () => {
      if (!wrapper.hidden) focusPanel();
    });
    wrapper.appendChild(iframe);
    return wrapper;
  }

  function focusPanel() {
    iframe.focus();
    iframe.contentWindow?.postMessage({ source: 'gcal-nl-host', type: 'focus' }, PANEL_ORIGIN);
  }

  function openPanel() {
    applyTheme();
    if (!panel) {
      panel = buildPanel();
      root.appendChild(panel);
    } else {
      iframe.contentWindow?.postMessage({ source: 'gcal-nl-host', type: 'theme', theme: root.dataset.theme }, PANEL_ORIGIN);
    }
    panel.hidden = false;
    root.classList.add('is-open');
    root.querySelector('.gcal-nl-fab').setAttribute('aria-expanded', 'true');
    focusPanel();
  }

  function closePanel({ restoreFocus = true } = {}) {
    if (!panel || panel.hidden) return;
    panel.hidden = true;
    root.classList.remove('is-open');
    const fab = root.querySelector('.gcal-nl-fab');
    fab.setAttribute('aria-expanded', 'false');
    if (restoreFocus) fab.focus();
  }

  function togglePanel() {
    if (panel && !panel.hidden) closePanel();
    else openPanel();
  }

  // Messages from the embedded popup (validated by source window and origin).
  window.addEventListener('message', (event) => {
    if (!iframe || event.source !== iframe.contentWindow || event.origin !== PANEL_ORIGIN) return;
    const msg = event.data;
    if (!msg || msg.source !== 'gcal-nl-panel') return;
    if (msg.type === 'close') closePanel();
    if (msg.type === 'created') closePanel({ restoreFocus: false });
    if (msg.type === 'resize' && Number.isFinite(msg.height)) {
      iframe.style.height = `${Math.ceil(msg.height)}px`;
    }
  });

  // Close when clicking anywhere else on the page, or pressing Escape there.
  document.addEventListener('mousedown', (e) => {
    if (panel && !panel.hidden && root && !root.contains(e.target)) closePanel({ restoreFocus: false });
  }, true);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && panel && !panel.hidden) closePanel();
  }, true);

  // ---------------------------------------------------------------------------
  // Mount / unmount
  // ---------------------------------------------------------------------------

  function mount() {
    if (!document.body) return;
    if (!root) {
      root = buildRoot();
      applyTheme();
    }
    if (!root.isConnected) document.body.appendChild(root);

    // Google Calendar rarely replaces <body> children, but if it does, put the
    // button back. Only direct children are watched, so this stays cheap.
    if (!rootObserver) {
      rootObserver = new MutationObserver(() => {
        if (enabled && root && !root.isConnected) document.body.appendChild(root);
      });
      rootObserver.observe(document.body, { childList: true });
    }
  }

  function unmount() {
    rootObserver?.disconnect();
    rootObserver = null;
    closePanel({ restoreFocus: false });
    root?.remove();
  }

  function setEnabled(value) {
    enabled = !!value;
    if (enabled) mount();
    else unmount();
  }

  async function init() {
    try {
      const { quickAddButtonVisible } = await chrome.storage.sync.get('quickAddButtonVisible');
      setEnabled(quickAddButtonVisible ?? false);
    } catch {
      setEnabled(false);
    }
  }

  // The Settings toggle (in any window) takes effect immediately in every tab.
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === 'sync' && 'quickAddButtonVisible' in changes) {
      setEnabled(changes.quickAddButtonVisible.newValue);
    }
  });

  // Re-check the theme when the tab becomes visible again (the user may have
  // switched Calendar's theme in another tab).
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) applyTheme();
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }

})();
