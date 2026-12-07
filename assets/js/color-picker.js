/* Figma-style colour picker: saturation / brightness square, hue strip, eyedropper and Hex / RGB fields.
   One popover is shared by every swatch; ColorPicker.open(anchor, hex, { title, onChange }) shows it. */
(function (global) {
  'use strict';

  function t(key) {
    return global.I18N ? global.I18N.plain(global.I18N.t(key)) : key;
  }

  // Colour maths

  function hexToRgb(hex) {
    const v = parseInt(hex.slice(1), 16);
    return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }

  function rgbToHex(rgb) {
    return '#' + rgb.map(function (c) {
      return Math.round(Math.min(255, Math.max(0, c))).toString(16).padStart(2, '0');
    }).join('');
  }

  function rgbToHsv(rgb) {
    const r = rgb[0] / 255;
    const g = rgb[1] / 255;
    const b = rgb[2] / 255;
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const d = max - min;
    let h = 0;
    if (d !== 0) {
      if (max === r) {
        h = ((g - b) / d) % 6;
      } else if (max === g) {
        h = (b - r) / d + 2;
      } else {
        h = (r - g) / d + 4;
      }
      h *= 60;
      if (h < 0) {
        h += 360;
      }
    }
    return { h: h, s: max === 0 ? 0 : d / max, v: max };
  }

  function hsvToRgb(h, s, v) {
    const c = v * s;
    const x = c * (1 - Math.abs((h / 60) % 2 - 1));
    const m = v - c;
    let rgb;
    if (h < 60) {
      rgb = [c, x, 0];
    } else if (h < 120) {
      rgb = [x, c, 0];
    } else if (h < 180) {
      rgb = [0, c, x];
    } else if (h < 240) {
      rgb = [0, x, c];
    } else if (h < 300) {
      rgb = [x, 0, c];
    } else {
      rgb = [c, 0, x];
    }
    return rgb.map(function (ch) {
      return (ch + m) * 255;
    });
  }

  function rgbToHsl(rgb) {
    const r = rgb[0] / 255;
    const g = rgb[1] / 255;
    const b = rgb[2] / 255;
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const l = (max + min) / 2;
    const d = max - min;
    let h = 0;
    let sat = 0;
    if (d !== 0) {
      sat = d / (1 - Math.abs(2 * l - 1));
      h = rgbToHsv(rgb).h;
    }
    return [h, sat * 100, l * 100];
  }

  function hslToRgb(h, sat, l) {
    const s1 = sat / 100;
    const l1 = l / 100;
    const c = (1 - Math.abs(2 * l1 - 1)) * s1;
    const v = l1 + c / 2;
    const sv = v === 0 ? 0 : c / v;
    return hsvToRgb(h % 360, sv, v);
  }

  function rgbToCmyk(rgb) {
    const r = rgb[0] / 255;
    const g = rgb[1] / 255;
    const b = rgb[2] / 255;
    const k = 1 - Math.max(r, g, b);
    if (k >= 1) {
      return [0, 0, 0, 100];
    }
    return [(1 - r - k) / (1 - k) * 100, (1 - g - k) / (1 - k) * 100, (1 - b - k) / (1 - k) * 100, k * 100];
  }

  function cmykToRgb(c, m, y, k) {
    const kk = 1 - k / 100;
    return [255 * (1 - c / 100) * kk, 255 * (1 - m / 100) * kk, 255 * (1 - y / 100) * kk];
  }

  // Number fields for each mode: label, maximum, value from RGB, RGB from values
  const MODES = {
    rgb: {
      label: 'RGB',
      channels: ['R', 'G', 'B'],
      max: [255, 255, 255],
      read: function (rgb) {
        return rgb;
      },
      write: function (v) {
        return v;
      }
    },
    hsl: {
      label: 'HSL',
      channels: ['H', 'S', 'L'],
      max: [360, 100, 100],
      read: rgbToHsl,
      write: function (v) {
        return hslToRgb(v[0], v[1], v[2]);
      }
    },
    cmyk: {
      label: 'CMYK',
      channels: ['C', 'M', 'Y', 'K'],
      max: [100, 100, 100, 100],
      read: rgbToCmyk,
      write: function (v) {
        return cmykToRgb(v[0], v[1], v[2], v[3]);
      }
    }
  };
  const MODE_ORDER = ['hex', 'rgb', 'hsl', 'cmyk'];

  function clamp(v, lo, hi) {
    return Math.min(hi, Math.max(lo, v));
  }

  // State

  const hsv = { h: 0, s: 0, v: 0 };
  let el = null;
  let parts = {};
  let anchor = null;
  let onChange = null;
  let mode = 'hex';

  function currentHex() {
    return rgbToHex(hsvToRgb(hsv.h, hsv.s, hsv.v));
  }

  function build() {
    el = document.createElement('div');
    el.className = 'cp';
    el.setAttribute('role', 'dialog');
    el.hidden = true;
    el.innerHTML =
      '<div class="cp__head">' +
        '<span class="cp__title"></span>' +
        '<button type="button" class="cp__icon-btn cp__close"><span class="material-symbols-rounded" aria-hidden="true">close</span></button>' +
      '</div>' +
      '<div class="cp__sv" tabindex="0" role="slider" aria-valuemin="0" aria-valuemax="100"><div class="cp__sv-thumb"></div></div>' +
      '<div class="cp__row">' +
        '<button type="button" class="cp__icon-btn cp__eye"><span class="material-symbols-rounded" aria-hidden="true">colorize</span></button>' +
        '<div class="cp__hue" tabindex="0" role="slider" aria-valuemin="0" aria-valuemax="360"><div class="cp__hue-thumb"></div></div>' +
      '</div>' +
      '<div class="cp__row cp__fields">' +
        '<div class="cp__mode-wrap">' +
          '<button type="button" class="cp__mode" aria-haspopup="listbox" aria-expanded="false"><span class="cp__mode-label">Hex</span><span class="material-symbols-rounded" aria-hidden="true">unfold_more</span></button>' +
          '<ul class="cp__mode-list" role="listbox" hidden>' +
            '<li role="option" data-mode="hex">Hex</li>' +
            '<li role="option" data-mode="rgb">RGB</li>' +
            '<li role="option" data-mode="hsl">HSL</li>' +
            '<li role="option" data-mode="cmyk">CMYK</li>' +
          '</ul>' +
        '</div>' +
        '<input type="text" class="cp__hex" maxlength="7" autocomplete="off" spellcheck="false" aria-label="Hex">' +
        '<div class="cp__nums" hidden></div>' +
      '</div>' +
      '<div class="cp__channels" aria-hidden="true" hidden></div>' +
      '</div>';
    document.body.appendChild(el);

    parts = {
      title: el.querySelector('.cp__title'),
      close: el.querySelector('.cp__close'),
      sv: el.querySelector('.cp__sv'),
      svThumb: el.querySelector('.cp__sv-thumb'),
      hue: el.querySelector('.cp__hue'),
      hueThumb: el.querySelector('.cp__hue-thumb'),
      eye: el.querySelector('.cp__eye'),
      mode: el.querySelector('.cp__mode'),
      modeLabel: el.querySelector('.cp__mode-label'),
      hex: el.querySelector('.cp__hex'),
      modeList: el.querySelector('.cp__mode-list'),
      nums: el.querySelector('.cp__nums'),
      channels: el.querySelector('.cp__channels'),
      numInputs: []
    };

    if (!global.EyeDropper) {
      parts.eye.hidden = true;
    }

    // Saturation / brightness square
    dragArea(parts.sv, function (x, y) {
      hsv.s = x;
      hsv.v = 1 - y;
      update(null);
    });
    parts.sv.addEventListener('keydown', function (e) {
      const step = e.shiftKey ? 0.1 : 0.01;
      if (e.key === 'ArrowLeft') {
        hsv.s = clamp(hsv.s - step, 0, 1);
      } else if (e.key === 'ArrowRight') {
        hsv.s = clamp(hsv.s + step, 0, 1);
      } else if (e.key === 'ArrowUp') {
        hsv.v = clamp(hsv.v + step, 0, 1);
      } else if (e.key === 'ArrowDown') {
        hsv.v = clamp(hsv.v - step, 0, 1);
      } else {
        return;
      }
      e.preventDefault();
      update(null);
    });

    // Hue strip
    dragArea(parts.hue, function (x) {
      hsv.h = x * 360;
      if (hsv.h >= 360) {
        hsv.h = 359.99;
      }
      update(null);
    });
    parts.hue.addEventListener('keydown', function (e) {
      const step = e.shiftKey ? 10 : 1;
      if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
        hsv.h = clamp(hsv.h - step, 0, 359.99);
      } else if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
        hsv.h = clamp(hsv.h + step, 0, 359.99);
      } else {
        return;
      }
      e.preventDefault();
      update(null);
    });

    // Fields
    parts.hex.addEventListener('input', function () {
      const m = parts.hex.value.trim().match(/^#?([0-9a-f]{6}|[0-9a-f]{3})$/i);
      parts.hex.classList.toggle('is-invalid', !m);
      if (m) {
        let v = m[1];
        if (v.length === 3) {
          v = v[0] + v[0] + v[1] + v[1] + v[2] + v[2];
        }
        setFromHex('#' + v.toLowerCase());
        update(parts.hex);
      }
    });
    parts.hex.addEventListener('blur', function () {
      parts.hex.classList.remove('is-invalid');
      syncFields(null);
    });
    parts.nums.addEventListener('input', function (e) {
      const def = MODES[mode];
      if (!def) {
        return;
      }
      const values = parts.numInputs.map(function (input, i) {
        return clamp(parseFloat(input.value) || 0, 0, def.max[i]);
      });
      setFromHex(rgbToHex(def.write(values)), mode === 'hsl' ? values[0] : null);
      update(e.target);
    });
    parts.nums.addEventListener('focusout', function () {
      syncFields(null);
    });

    // Mode dropdown (Hex / RGB / HSL / CMYK)
    parts.mode.addEventListener('click', function () {
      if (parts.modeList.hidden) {
        openModeList();
      } else {
        closeModeList(true);
      }
    });
    parts.modeList.addEventListener('click', function (e) {
      const item = e.target.closest('[data-mode]');
      if (item) {
        setMode(item.dataset.mode);
        closeModeList(true);
      }
    });
    parts.modeList.addEventListener('keydown', function (e) {
      const items = Array.prototype.slice.call(parts.modeList.children);
      let i = items.indexOf(document.activeElement);
      if (e.key === 'ArrowDown') {
        i = (i + 1) % items.length;
      } else if (e.key === 'ArrowUp') {
        i = (i - 1 + items.length) % items.length;
      } else if (e.key === 'Enter' || e.key === ' ') {
        setMode(items[i].dataset.mode);
        closeModeList(true);
        e.preventDefault();
        return;
      } else if (e.key === 'Escape') {
        closeModeList(true);
        e.preventDefault();
        e.stopPropagation();
        return;
      } else {
        return;
      }
      items[i].focus();
      e.preventDefault();
    });
    el.addEventListener('pointerdown', function (e) {
      if (!parts.modeList.hidden && !e.target.closest('.cp__mode-wrap')) {
        closeModeList(false);
      }
    });

    parts.eye.addEventListener('click', function () {
      new global.EyeDropper().open().then(function (result) {
        setFromHex(result.sRGBHex.toLowerCase());
        update(null);
      }).catch(function () {
        // Cancelled
      });
    });

    parts.close.addEventListener('click', function () {
      close(true);
    });

    // Dismiss on outside press or Escape
    document.addEventListener('pointerdown', function (e) {
      if (!el.hidden && !el.contains(e.target) && !(anchor && anchor.contains(e.target))) {
        close(false);
      }
    }, true);
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !el.hidden) {
        if (!parts.modeList.hidden) {
          closeModeList(true);
          return;
        }
        close(true);
      }
    });
    global.addEventListener('resize', position);
    global.addEventListener('scroll', position, true);
  }

  function dragArea(area, fn) {
    const handle = function (e) {
      const r = area.getBoundingClientRect();
      fn(clamp((e.clientX - r.left) / r.width, 0, 1), clamp((e.clientY - r.top) / r.height, 0, 1));
    };
    area.addEventListener('pointerdown', function (e) {
      area.setPointerCapture(e.pointerId);
      area.focus({ preventScroll: true });
      handle(e);
      e.preventDefault();
    });
    area.addEventListener('pointermove', function (e) {
      if (area.hasPointerCapture(e.pointerId)) {
        handle(e);
      }
    });
  }

  function setFromHex(hex, hue) {
    const next = rgbToHsv(hexToRgb(hex));
    // Keep the hue when the colour is grey, so the strip doesn't jump to red
    if (typeof hue === 'number') {
      hsv.h = clamp(hue, 0, 359.99);
    } else if (next.s > 0 && next.v > 0) {
      hsv.h = next.h;
    }
    hsv.s = next.s;
    hsv.v = next.v;
  }

  function openModeList() {
    parts.modeList.hidden = false;
    parts.mode.setAttribute('aria-expanded', 'true');
    Array.prototype.forEach.call(parts.modeList.children, function (li) {
      li.tabIndex = -1;
      li.setAttribute('aria-selected', li.dataset.mode === mode ? 'true' : 'false');
    });
    const current = parts.modeList.querySelector('[data-mode="' + mode + '"]');
    if (current) {
      current.focus();
    }
  }

  function closeModeList(returnFocus) {
    if (parts.modeList.hidden) {
      return;
    }
    parts.modeList.hidden = true;
    parts.mode.setAttribute('aria-expanded', 'false');
    if (returnFocus) {
      parts.mode.focus();
    }
  }

  function setMode(next) {
    if (MODE_ORDER.indexOf(next) === -1) {
      return;
    }
    mode = next;
    syncMode();
    syncFields(null);
  }

  function syncMode() {
    parts.modeLabel.textContent = mode === 'hex' ? 'Hex' : MODES[mode].label;
    parts.hex.hidden = mode !== 'hex';
    parts.nums.hidden = mode === 'hex';
    parts.channels.hidden = mode === 'hex';
    parts.nums.innerHTML = '';
    parts.channels.innerHTML = '';
    parts.numInputs = [];
    if (mode === 'hex') {
      return;
    }
    const def = MODES[mode];
    def.channels.forEach(function (ch, i) {
      const input = document.createElement('input');
      input.type = 'number';
      input.inputMode = 'numeric';
      input.min = '0';
      input.max = String(def.max[i]);
      input.setAttribute('aria-label', ch);
      parts.nums.appendChild(input);
      parts.numInputs.push(input);
      const label = document.createElement('span');
      label.textContent = ch;
      parts.channels.appendChild(label);
    });
    parts.el = el;
    el.classList.toggle('cp--four', def.channels.length === 4);
  }

  function syncFields(source) {
    const hex = currentHex();
    if (source !== parts.hex) {
      parts.hex.value = hex.slice(1).toUpperCase();
    }
    if (mode === 'hex') {
      return;
    }
    const def = MODES[mode];
    let values = def.read(hexToRgb(hex));
    if (mode === 'hsl') {
      values = [hsv.h, values[1], values[2]];
    }
    parts.numInputs.forEach(function (input, i) {
      if (input !== source) {
        input.value = Math.round(values[i]);
      }
    });
  }

  function paint() {
    const hueRgb = rgbToHex(hsvToRgb(hsv.h, 1, 1));
    parts.sv.style.backgroundColor = hueRgb;
    parts.svThumb.style.left = (hsv.s * 100) + '%';
    parts.svThumb.style.top = ((1 - hsv.v) * 100) + '%';
    parts.svThumb.style.backgroundColor = currentHex();
    parts.hueThumb.style.left = (hsv.h / 360 * 100) + '%';
    parts.hueThumb.style.backgroundColor = hueRgb;
    parts.sv.setAttribute('aria-valuenow', Math.round(hsv.s * 100));
    parts.sv.setAttribute('aria-valuetext', currentHex());
    parts.hue.setAttribute('aria-valuenow', Math.round(hsv.h));
  }

  function update(source) {
    paint();
    syncFields(source);
    if (onChange) {
      onChange(currentHex());
    }
  }

  function position() {
    if (!el || el.hidden || !anchor) {
      return;
    }
    const r = anchor.getBoundingClientRect();
    const w = el.offsetWidth;
    const h = el.offsetHeight;
    const margin = 8;
    let left = r.left;
    let top = r.bottom + 8;
    if (top + h > global.innerHeight - margin) {
      top = r.top - h - 8;
    }
    top = clamp(top, margin, Math.max(margin, global.innerHeight - h - margin));
    left = clamp(left, margin, Math.max(margin, global.innerWidth - w - margin));
    el.style.left = left + 'px';
    el.style.top = top + 'px';
  }

  function labels() {
    parts.close.setAttribute('aria-label', t('picker.close'));
    parts.close.title = t('picker.close');
    parts.eye.setAttribute('aria-label', t('picker.eyedropper'));
    parts.eye.title = t('picker.eyedropper');
    parts.sv.setAttribute('aria-label', t('picker.sv'));
    parts.hue.setAttribute('aria-label', t('picker.hue'));
    parts.mode.setAttribute('aria-label', t('picker.mode'));
    parts.mode.title = t('picker.mode');
    parts.modeList.setAttribute('aria-label', t('picker.mode'));
  }

  function open(target, hex, opts) {
    if (!el) {
      build();
    }
    if (!el.hidden && anchor === target) {
      close(true);
      return;
    }
    if (anchor) {
      anchor.setAttribute('aria-expanded', 'false');
    }
    anchor = target;
    anchor.setAttribute('aria-expanded', 'true');
    onChange = null;
    setFromHex(hex);
    parts.title.textContent = (opts && opts.title) || '';
    el.setAttribute('aria-label', (opts && opts.title) || '');
    labels();
    syncMode();
    paint();
    syncFields(null);
    onChange = opts && opts.onChange;
    el.hidden = false;
    el.classList.remove('is-open');
    position();
    requestAnimationFrame(function () {
      el.classList.add('is-open');
    });
    parts.sv.focus({ preventScroll: true });
  }

  function close(returnFocus) {
    if (!el || el.hidden) {
      return;
    }
    closeModeList(false);
    el.hidden = true;
    el.classList.remove('is-open');
    onChange = null;
    if (anchor) {
      anchor.setAttribute('aria-expanded', 'false');
      if (returnFocus) {
        anchor.focus({ preventScroll: true });
      }
    }
    anchor = null;
  }

  // Keep an open picker in step when its colour is typed into the page's own hex field
  function sync(target, hex) {
    if (el && !el.hidden && anchor === target) {
      setFromHex(hex);
      paint();
      syncFields(null);
    }
  }

  global.ColorPicker = {
    open: open,
    close: close,
    sync: sync,
    isOpen: function () {
      return !!el && !el.hidden;
    },
    anchoredIn: function (node) {
      return !!el && !el.hidden && !!anchor && node.contains(anchor);
    }
  };
})(window);
