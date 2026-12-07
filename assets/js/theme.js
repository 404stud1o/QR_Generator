/* Light / dark theme. Follows the system setting until the user toggles it.
   Toggling back to the system's own theme returns to following the system.
   Loaded in <head> so the saved theme applies before first paint. */
(function (global) {
  'use strict';

  const root = document.documentElement;
  const media = global.matchMedia('(prefers-color-scheme: dark)');
  const listeners = [];

  function stored() {
    try {
      return localStorage.getItem('theme');
    } catch (err) {
      return null;
    }
  }

  function store(value) {
    try {
      if (value) {
        localStorage.setItem('theme', value);
      } else {
        localStorage.removeItem('theme');
      }
    } catch (err) {
      // Storage unavailable; the choice still applies for this visit
    }
  }

  function system() {
    return media.matches ? 'dark' : 'light';
  }

  function effective() {
    return root.dataset.theme || system();
  }

  function notify() {
    listeners.forEach(function (fn) {
      fn(effective());
    });
  }

  function toggle() {
    const next = effective() === 'dark' ? 'light' : 'dark';
    if (next === system()) {
      delete root.dataset.theme;
      store(null);
    } else {
      root.dataset.theme = next;
      store(next);
    }
    notify();
  }

  const saved = stored();
  if (saved === 'light' || saved === 'dark') {
    root.dataset.theme = saved;
  }

  if (media.addEventListener) {
    media.addEventListener('change', notify);
  }

  global.Theme = {
    effective: effective,
    toggle: toggle,
    onChange: function (fn) {
      listeners.push(fn);
    }
  };
})(window);
