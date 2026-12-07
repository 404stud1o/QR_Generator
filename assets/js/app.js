/* QR Code Generator: UI wiring. Nothing here is uploaded; the logo lives in memory only. */
(function () {
  'use strict';

  const t = I18N.t;
  // Attribute text (tooltips, labels) without the Japanese line-break hints
  const ta = function (key, vars) {
    return I18N.plain(I18N.t(key, vars));
  };
  let stopSeq = 0;

  function makeStop(color, pos) {
    stopSeq += 1;
    return { id: 's' + stopSeq, color: color, pos: pos };
  }

  const state = {
    dotStyle: 'square',
    borderStyle: 'square',
    centreStyle: 'square',
    bgColor: '#ffffff',
    bgTransparent: false,
    colorMode: 'solid',
    dotColor: '#000000',
    borderColor: '#000000',
    centreColor: '#000000',
    gradType: 'linear',
    gradAngle: 45,
    stops: [makeStop('#1565c0', 0), makeStop('#2e7d32', 100)],
    selectedStop: null,
    qrScale: 0.8,
    logoShape: 'square',
    logoSize: 0.22,
    format: 'png',
    logoCanvas: null,
    logoDataURL: null,
    logoRaster: null
  };
  state.selectedStop = state.stops[0].id;

  const $ = function (id) {
    return document.getElementById(id);
  };

  const urlInput = $('url');
  const preview = $('preview');
  const previewStage = $('previewStage');
  const previewMessage = $('previewMessage');
  const previewMessageText = $('previewMessageText');
  const downloadButton = $('downloadButton');

  let geometry = null;
  let frame = 0;
  let typingTimer = 0;
  let messageKey = null;
  let lastModel = null;

  // Colour helpers

  function parseColor(text) {
    const v = text.trim().toLowerCase();
    let m = v.match(/^#?([0-9a-f]{6})$/);
    if (m) {
      return '#' + m[1];
    }
    m = v.match(/^#?([0-9a-f])([0-9a-f])([0-9a-f])$/);
    if (m) {
      return '#' + m[1] + m[1] + m[2] + m[2] + m[3] + m[3];
    }
    m = v.match(/^(?:rgb\s*\(\s*)?(\d{1,3})\s*[, ]\s*(\d{1,3})\s*[, ]\s*(\d{1,3})\s*\)?$/);
    if (m) {
      const parts = [m[1], m[2], m[3]].map(Number);
      if (parts.every(function (p) { return p <= 255; })) {
        return toHex(parts);
      }
    }
    return null;
  }

  function toRgb(hex) {
    const v = parseInt(hex.slice(1), 16);
    return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }

  function toHex(rgb) {
    return '#' + rgb.map(function (c) {
      return Math.round(c).toString(16).padStart(2, '0');
    }).join('');
  }

  function luminance(hex) {
    const ch = toRgb(hex).map(function (c) {
      const s = c / 255;
      return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2];
  }

  function contrast(a, b) {
    const la = luminance(a);
    const lb = luminance(b);
    return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
  }

  function clamp(v, lo, hi) {
    return Math.min(hi, Math.max(lo, v));
  }

  // Rendering

  function sortedStops() {
    return state.stops.slice().sort(function (a, b) {
      return a.pos - b.pos;
    });
  }

  function options() {
    return {
      dotStyle: state.dotStyle,
      borderStyle: state.borderStyle,
      centreStyle: state.centreStyle,
      bgColor: state.bgColor,
      bgTransparent: state.bgTransparent,
      colorMode: state.colorMode,
      dotColor: state.dotColor,
      borderColor: state.borderColor,
      centreColor: state.centreColor,
      gradType: state.gradType,
      gradAngle: state.gradAngle,
      gradStops: sortedStops().map(function (s) {
        return { offset: s.pos / 100, color: s.color };
      }),
      logo: !!state.logoCanvas,
      logoShape: state.logoShape,
      logoSize: state.logoSize,
      qrScale: state.qrScale
    };
  }

  function showMessage(key) {
    geometry = null;
    messageKey = key;
    lastModel = null;
    updateMeta();
    preview.innerHTML = '';
    preview.hidden = true;
    previewMessageText.textContent = t(key);
    previewMessage.hidden = false;
    downloadButton.disabled = true;
  }

  function render() {
    frame = 0;
    const text = urlInput.value;
    if (!text.trim()) {
      showMessage('preview.empty');
      return;
    }
    // Higher error correction while a logo covers part of the code
    const ecc = state.logoCanvas ? 'H' : 'M';
    let model;
    try {
      model = QRRender.encode(text, ecc);
    } catch (err) {
      showMessage('preview.tooLong');
      return;
    }
    messageKey = null;
    lastModel = model;
    updateMeta();
    geometry = QRRender.build(model, options());
    preview.innerHTML = QRRender.toSVG(geometry, '100%', state.logoDataURL);
    preview.hidden = false;
    previewMessage.hidden = true;
    downloadButton.disabled = false;
    updateContrastHint();
  }

  function updateMeta() {
    const meta = $('previewMeta');
    if (!lastModel) {
      meta.innerHTML = '';
      return;
    }
    meta.innerHTML =
      '<span class="chip">' + t('meta.version', { version: (lastModel.n - 17) / 4 }) + '</span>' +
      '<span class="chip">' + t('meta.grid', { n: lastModel.n }) + '</span>';
  }

  function scheduleRender() {
    if (!frame) {
      frame = requestAnimationFrame(render);
    }
  }

  function updateContrastHint() {
    const bg = state.bgTransparent ? '#ffffff' : state.bgColor;
    const fg = state.colorMode === 'gradient' ? state.stops.map(function (s) { return s.color; }) : [state.dotColor, state.borderColor, state.centreColor];
    const worst = Math.min.apply(null, fg.map(function (c) {
      return contrast(c, bg);
    }));
    $('contrastHint').hidden = worst >= 3;
  }

  // Downloads

  function saveBlob(blob, name) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () {
      URL.revokeObjectURL(a.href);
    }, 4000);
  }

  // iPhone and iPad: save through the share sheet, which works in Safari and in the installed app
  const IS_IOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

  function canvasBlob(canvas, type, quality) {
    // Synchronous, so the share sheet still counts as part of the tap
    const parts = canvas.toDataURL(type, quality).split(',');
    const bin = atob(parts[1]);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) {
      bytes[i] = bin.charCodeAt(i);
    }
    return new Blob([bytes], { type: type });
  }

  function saveFile(blob, name) {
    if (IS_IOS && navigator.canShare && typeof File === 'function') {
      const file = new File([blob], name, { type: blob.type });
      if (navigator.canShare({ files: [file] })) {
        navigator.share({ files: [file] }).catch(function (err) {
          if (err && err.name !== 'AbortError') {
            saveBlob(blob, name);
          }
        });
        return;
      }
    }
    saveBlob(blob, name);
  }

  function download() {
    if (!geometry) {
      return;
    }
    const format = state.format;
    const px = parseInt($('exportSize').value, 10);
    const base = 'qr-code';
    if (format === 'svg') {
      saveFile(new Blob([QRRender.toSVG(geometry, px, state.logoDataURL)], { type: 'image/svg+xml' }), base + '.svg');
    } else if (format === 'eps') {
      saveFile(new Blob([QRRender.toEPS(geometry, state.logoRaster)], { type: 'application/postscript' }), base + '.eps');
    } else if (format === 'png') {
      saveFile(canvasBlob(QRRender.toCanvas(geometry, px, state.logoCanvas, null), 'image/png'), base + '.png');
    } else {
      saveFile(canvasBlob(QRRender.toCanvas(geometry, px, state.logoCanvas, '#ffffff'), 'image/jpeg', 0.95), base + '.jpg');
    }
  }

  function syncDownloadUI() {
    const vector = state.format === 'svg' || state.format === 'eps';
    $('exportSize').disabled = vector;
    $('downloadLabel').textContent = t('download.button', { format: state.format.toUpperCase() });
    $('jpgHint').hidden = !(state.bgTransparent && state.format === 'jpg');
  }

  downloadButton.addEventListener('click', download);

  // Fixed colour fields (background, dots, markers)

  function setSwatch(el, hex) {
    el.style.setProperty('--swatch', hex);
    el.dataset.value = hex;
  }

  function setColorField(key, hex, fromPicker) {
    state[key] = hex;
    const text = $(key);
    text.value = hex.toUpperCase();
    text.parentElement.classList.remove('is-invalid');
    const swatch = document.querySelector('.color-swatch[data-for="' + key + '"]');
    if (swatch) {
      setSwatch(swatch, hex);
      if (!fromPicker) {
        ColorPicker.sync(swatch, hex);
      }
    }
  }

  document.querySelectorAll('.color-swatch[data-for]').forEach(function (swatch) {
    const key = swatch.dataset.for;
    const text = $(key);
    swatch.addEventListener('click', function () {
      ColorPicker.open(swatch, state[key], {
        title: ta(swatch.dataset.name),
        onChange: function (hex) {
          setColorField(key, hex, true);
          scheduleRender();
        }
      });
    });
    text.addEventListener('input', function () {
      const hex = parseColor(text.value);
      text.parentElement.classList.toggle('is-invalid', !hex);
      if (hex) {
        state[key] = hex;
        setSwatch(swatch, hex);
        ColorPicker.sync(swatch, hex);
        scheduleRender();
      }
    });
    text.addEventListener('blur', function () {
      setColorField(key, state[key]);
    });
  });

  function updatePickerLabels() {
    document.querySelectorAll('.color-swatch[data-name]').forEach(function (swatch) {
      swatch.setAttribute('aria-label', ta('colour.picker', { name: ta(swatch.dataset.name) }));
    });
  }

  // Gradient editor

  const track = $('gradientTrack');
  const handles = $('gradientHandles');
  const stopList = $('stopList');
  let drag = null;

  function findStop(id) {
    return state.stops.find(function (s) {
      return s.id === id;
    });
  }

  function colourAt(pos) {
    const stops = sortedStops();
    if (pos <= stops[0].pos) {
      return stops[0].color;
    }
    for (let i = 1; i < stops.length; i++) {
      if (pos <= stops[i].pos) {
        const a = stops[i - 1];
        const b = stops[i];
        const k = b.pos === a.pos ? 0 : (pos - a.pos) / (b.pos - a.pos);
        const ca = toRgb(a.color);
        const cb = toRgb(b.color);
        return toHex([0, 1, 2].map(function (j) {
          return ca[j] + (cb[j] - ca[j]) * k;
        }));
      }
    }
    return stops[stops.length - 1].color;
  }

  function updateBar() {
    const css = sortedStops().map(function (s) {
      return s.color + ' ' + s.pos + '%';
    }).join(', ');
    $('gradientBar').style.background = 'linear-gradient(to right, ' + css + ')';
  }

  function stopIndex(stop) {
    return sortedStops().indexOf(stop) + 1;
  }

  function buildHandles() {
    handles.innerHTML = '';
    state.stops.forEach(function (stop) {
      const h = document.createElement('button');
      h.type = 'button';
      h.className = 'gradient-handle' + (stop.id === state.selectedStop ? ' is-selected' : '');
      h.dataset.id = stop.id;
      h.style.left = stop.pos + '%';
      h.style.setProperty('--stop-colour', stop.color);
      h.setAttribute('aria-label', ta('colour.stopLabel', { n: stopIndex(stop), pos: Math.round(stop.pos) }));
      handles.appendChild(h);
    });
  }

  function updateHandle(stop) {
    const h = handles.querySelector('[data-id="' + stop.id + '"]');
    if (h) {
      h.style.left = stop.pos + '%';
      h.style.setProperty('--stop-colour', stop.color);
    }
  }

  function buildStopList() {
    if (ColorPicker.anchoredIn(stopList)) {
      ColorPicker.close(false);
    }
    stopList.innerHTML = '';
    const canRemove = state.stops.length > 2;
    sortedStops().forEach(function (stop, i) {
      const row = document.createElement('div');
      row.className = 'stop-row' + (stop.id === state.selectedStop ? ' is-selected' : '');
      row.dataset.id = stop.id;
      row.setAttribute('role', 'group');
      row.setAttribute('aria-label', ta('colour.stopName', { n: i + 1 }));
      row.innerHTML =
        '<div class="field field--dense field--suffix">' +
          '<input class="field__input stop-pos" type="number" inputmode="decimal" min="0" max="100" step="1" placeholder=" " id="pos-' + stop.id + '" value="' + Math.round(stop.pos * 10) / 10 + '">' +
          '<label class="field__label" for="pos-' + stop.id + '">' + t('colour.position') + '</label>' +
          '<span class="field__suffix">%</span>' +
        '</div>' +
        '<div class="colour-field">' +
          '<button type="button" class="swatch color-swatch stop-swatch" aria-haspopup="dialog" aria-expanded="false" style="--swatch: ' + stop.color + '" data-value="' + stop.color + '" aria-label="' + ta('colour.picker', { name: ta('colour.stopName', { n: i + 1 }) }) + '"></button>' +
          '<div class="field field--dense">' +
            '<input class="field__input stop-hex hex-field" type="text" placeholder=" " autocomplete="off" spellcheck="false" id="hex-' + stop.id + '" value="' + stop.color.toUpperCase() + '">' +
            '<label class="field__label" for="hex-' + stop.id + '">' + t('colour.colour') + '</label>' +
            '<span class="field__error">' + t('colour.error') + '</span>' +
          '</div>' +
        '</div>' +
        '<button type="button" class="mdl-button mdl-js-button clear-btn round-btn stop-remove" title="' + ta('colour.removeStop') + '" aria-label="' + ta('colour.removeStop') + '"' + (canRemove ? '' : ' disabled') + '><span class="material-symbols-rounded" aria-hidden="true">delete</span></button>';
      stopList.appendChild(row);
    });
  }

  function refreshGradient() {
    updateBar();
    buildHandles();
    buildStopList();
  }

  function selectStop(id) {
    state.selectedStop = id;
    handles.querySelectorAll('.gradient-handle').forEach(function (h) {
      h.classList.toggle('is-selected', h.dataset.id === id);
    });
    stopList.querySelectorAll('.stop-row').forEach(function (r) {
      r.classList.toggle('is-selected', r.dataset.id === id);
    });
  }

  function moveStop(stop, pos) {
    stop.pos = clamp(pos, 0, 100);
    updateHandle(stop);
    updateBar();
    const input = $('pos-' + stop.id);
    if (input && document.activeElement !== input) {
      input.value = Math.round(stop.pos * 10) / 10;
    }
    scheduleRender();
  }

  function addStop(pos, color) {
    const stop = makeStop(color || colourAt(pos), Math.round(clamp(pos, 0, 100)));
    state.stops.push(stop);
    state.selectedStop = stop.id;
    refreshGradient();
    scheduleRender();
    return stop;
  }

  function removeStop(id) {
    if (state.stops.length <= 2) {
      return;
    }
    const removed = findStop(id);
    state.stops = state.stops.filter(function (s) {
      return s.id !== id;
    });
    if (state.selectedStop === id) {
      const nearest = state.stops.slice().sort(function (a, b) {
        return Math.abs(a.pos - removed.pos) - Math.abs(b.pos - removed.pos);
      })[0];
      state.selectedStop = nearest.id;
    }
    refreshGradient();
    scheduleRender();
  }

  function posFromEvent(e) {
    const rect = track.getBoundingClientRect();
    return Math.round(clamp((e.clientX - rect.left) / rect.width * 100, 0, 100));
  }

  track.addEventListener('pointerdown', function (e) {
    const handle = e.target.closest('.gradient-handle');
    let stop;
    if (handle) {
      stop = findStop(handle.dataset.id);
      selectStop(stop.id);
    } else {
      // Clicking the bar adds a stop there, which can be dragged straight away
      stop = addStop(posFromEvent(e));
    }
    drag = { id: stop.id, pointerId: e.pointerId };
    track.setPointerCapture(e.pointerId);
    e.preventDefault();
    const h = handles.querySelector('[data-id="' + stop.id + '"]');
    if (h) {
      h.focus({ preventScroll: true });
    }
  });

  track.addEventListener('pointermove', function (e) {
    if (!drag || e.pointerId !== drag.pointerId) {
      return;
    }
    moveStop(findStop(drag.id), posFromEvent(e));
  });

  function endDrag(e) {
    if (!drag || e.pointerId !== drag.pointerId) {
      return;
    }
    const id = drag.id;
    drag = null;
    buildStopList();
    buildHandles();
    const h = handles.querySelector('[data-id="' + id + '"]');
    if (h) {
      h.focus({ preventScroll: true });
    }
  }

  track.addEventListener('pointerup', endDrag);
  track.addEventListener('pointercancel', endDrag);

  handles.addEventListener('keydown', function (e) {
    const handle = e.target.closest('.gradient-handle');
    if (!handle) {
      return;
    }
    const stop = findStop(handle.dataset.id);
    const step = e.shiftKey ? 10 : 1;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      moveStop(stop, Math.round(stop.pos) - step);
    } else if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      moveStop(stop, Math.round(stop.pos) + step);
    } else if (e.key === 'Delete' || e.key === 'Backspace') {
      removeStop(stop.id);
    } else {
      return;
    }
    e.preventDefault();
    if (e.key === 'Delete' || e.key === 'Backspace') {
      return;
    }
    buildStopList();
  });

  stopList.addEventListener('focusin', function (e) {
    const row = e.target.closest('.stop-row');
    if (row) {
      selectStop(row.dataset.id);
    }
  });

  stopList.addEventListener('pointerdown', function (e) {
    const row = e.target.closest('.stop-row');
    if (row) {
      selectStop(row.dataset.id);
    }
  });

  stopList.addEventListener('input', function (e) {
    const row = e.target.closest('.stop-row');
    if (!row) {
      return;
    }
    const stop = findStop(row.dataset.id);
    if (e.target.classList.contains('stop-pos')) {
      const v = parseFloat(e.target.value);
      e.target.parentElement.classList.toggle('is-invalid', isNaN(v) || v < 0 || v > 100);
      if (!isNaN(v)) {
        moveStop(stop, v);
      }
    } else if (e.target.classList.contains('stop-hex')) {
      const hex = parseColor(e.target.value);
      e.target.parentElement.classList.toggle('is-invalid', !hex);
      if (hex) {
        stop.color = hex;
        const sw = row.querySelector('.stop-swatch');
        setSwatch(sw, hex);
        ColorPicker.sync(sw, hex);
        updateHandle(stop);
        updateBar();
        scheduleRender();
      }
    }
  });

  stopList.addEventListener('change', function (e) {
    // Re-sort and tidy values once an edit is committed
    if (e.target.classList.contains('stop-pos') || e.target.classList.contains('stop-hex')) {
      const id = e.target.closest('.stop-row').dataset.id;
      const cls = e.target.classList.contains('stop-pos') ? '.stop-pos' : '.stop-hex';
      buildStopList();
      buildHandles();
      const again = stopList.querySelector('.stop-row[data-id="' + id + '"] ' + cls);
      if (again && e.target === document.activeElement) {
        again.focus();
      }
    }
  });

  stopList.addEventListener('click', function (e) {
    const sw = e.target.closest('.stop-swatch');
    if (sw) {
      const row = sw.closest('.stop-row');
      const stop = findStop(row.dataset.id);
      ColorPicker.open(sw, stop.color, {
        title: row.getAttribute('aria-label'),
        onChange: function (hex) {
          stop.color = hex;
          setSwatch(sw, hex);
          const hexInput = row.querySelector('.stop-hex');
          hexInput.value = hex.toUpperCase();
          hexInput.parentElement.classList.remove('is-invalid');
          updateHandle(stop);
          updateBar();
          scheduleRender();
        }
      });
      return;
    }
    const btn = e.target.closest('.stop-remove');
    if (btn) {
      removeStop(btn.closest('.stop-row').dataset.id);
    }
  });

  $('addStop').addEventListener('click', function () {
    // Add in the middle of the widest gap
    const stops = sortedStops();
    const points = [0].concat(stops.map(function (s) { return s.pos; }), [100]);
    let best = 0;
    let at = 50;
    for (let i = 1; i < points.length; i++) {
      const gap = points[i] - points[i - 1];
      if (gap > best) {
        best = gap;
        at = (points[i] + points[i - 1]) / 2;
      }
    }
    addStop(at);
  });

  $('reverseGradient').addEventListener('click', function () {
    state.stops.forEach(function (s) {
      s.pos = 100 - s.pos;
    });
    refreshGradient();
    scheduleRender();
  });

  // Radios: style tiles and segmented buttons

  function syncPanels() {
    $('solidPanel').hidden = state.colorMode !== 'solid';
    $('gradientPanel').hidden = state.colorMode !== 'gradient';
    $('angleRow').hidden = state.gradType !== 'linear';
  }

  document.querySelectorAll('input[type="radio"]').forEach(function (radio) {
    radio.addEventListener('change', function () {
      if (!radio.checked) {
        return;
      }
      state[radio.name] = radio.value;
      if (radio.name === 'logoShape') {
        $('logoThumb').classList.toggle('is-circle', radio.value === 'circle');
      }
      if (radio.name === 'format') {
        syncDownloadUI();
        return;
      }
      syncPanels();
      scheduleRender();
    });
  });

  document.querySelectorAll('.tile__art').forEach(function (el) {
    el.innerHTML = QRRender.tileSVG(el.dataset.kind, el.dataset.value);
  });

  // Sliders

  function paintRange(input) {
    const min = Number(input.min);
    const max = Number(input.max);
    input.style.setProperty('--fill', ((Number(input.value) - min) / (max - min) * 100) + '%');
  }

  $('gradAngle').addEventListener('input', function (e) {
    state.gradAngle = Number(e.target.value);
    $('gradAngleValue').textContent = state.gradAngle + '°';
    paintRange(e.target);
    scheduleRender();
  });

  $('qrSize').addEventListener('input', function (e) {
    state.qrScale = Number(e.target.value) / 100;
    $('qrSizeValue').textContent = e.target.value + '%';
    paintRange(e.target);
    scheduleRender();
  });

  $('logoSize').addEventListener('input', function (e) {
    state.logoSize = Number(e.target.value) / 100;
    $('logoSizeValue').textContent = e.target.value + '%';
    paintRange(e.target);
    scheduleRender();
  });

  // Background

  $('bgTransparent').addEventListener('change', function (e) {
    state.bgTransparent = e.target.checked;
    $('bgField').classList.toggle('is-disabled', state.bgTransparent);
    $('bgColor').disabled = state.bgTransparent;
    document.querySelector('.color-swatch[data-for="bgColor"]').disabled = state.bgTransparent;
    previewStage.classList.toggle('is-transparent', state.bgTransparent);
    syncDownloadUI();
    scheduleRender();
  });

  // Link

  urlInput.addEventListener('input', function () {
    clearTimeout(typingTimer);
    typingTimer = setTimeout(render, 120);
  });

  $('clearUrl').addEventListener('click', function () {
    urlInput.value = '';
    urlInput.focus();
    render();
  });

  // Logo (kept in memory only)

  function snackbar(key) {
    const bar = $('snackbar');
    if (bar.MaterialSnackbar) {
      bar.MaterialSnackbar.showSnackbar({ message: t(key), timeout: 4000 });
    }
  }

  function useLogo(img) {
    let w = img.naturalWidth;
    let h = img.naturalHeight;
    const sized = !!(w && h);
    if (!sized) {
      w = 512;
      h = 512;
    }
    const side = Math.min(w, h);
    const out = Math.min(1024, Math.max(256, side));

    // Centre-crop to a square
    const canvas = document.createElement('canvas');
    canvas.width = out;
    canvas.height = out;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingQuality = 'high';
    if (sized) {
      ctx.drawImage(img, (w - side) / 2, (h - side) / 2, side, side, 0, 0, out, out);
    } else {
      ctx.drawImage(img, 0, 0, out, out);
    }

    // Smaller raster for the EPS export
    const small = document.createElement('canvas');
    small.width = 256;
    small.height = 256;
    const sctx = small.getContext('2d');
    sctx.imageSmoothingQuality = 'high';
    sctx.drawImage(canvas, 0, 0, 256, 256);

    state.logoCanvas = canvas;
    state.logoDataURL = canvas.toDataURL('image/png');
    state.logoRaster = { width: 256, height: 256, data: sctx.getImageData(0, 0, 256, 256).data };

    $('logoThumb').innerHTML = '<img src="' + state.logoDataURL + '" alt="" draggable="true">';
    $('logoRemove').hidden = false;
    $('logoSize').disabled = false;
    syncLogoLabel();
    render();
  }

  function openLogo(file) {
    if (!file) {
      return;
    }
    if (!file.type.startsWith('image/')) {
      snackbar('logo.notImage');
      return;
    }
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = function () {
      useLogo(img);
      URL.revokeObjectURL(objectUrl);
    };
    img.onerror = function () {
      URL.revokeObjectURL(objectUrl);
      snackbar('logo.openFailed');
    };
    img.src = objectUrl;
  }

  function syncLogoLabel() {
    $('logoUploadLabel').textContent = t(state.logoCanvas ? 'logo.replace' : 'logo.upload');
  }

  $('logoUpload').addEventListener('click', function (e) {
    e.stopPropagation();
    $('logoInput').click();
  });

  $('logoInput').addEventListener('change', function (e) {
    const file = e.target.files && e.target.files[0];
    e.target.value = '';
    openLogo(file);
  });

  $('logoRemove').addEventListener('click', function (e) {
    e.stopPropagation();
    state.logoCanvas = null;
    state.logoDataURL = null;
    state.logoRaster = null;
    $('logoThumb').innerHTML = '<span class="material-symbols-rounded">add_photo_alternate</span>';
    $('logoRemove').hidden = true;
    $('logoSize').disabled = true;
    syncLogoLabel();
    render();
  });

  const dropzone = $('dropzone');
  ['dragenter', 'dragover'].forEach(function (type) {
    dropzone.addEventListener(type, function (e) {
      e.preventDefault();
      dropzone.classList.add('is-dragging');
    });
  });
  ['dragleave', 'dragend'].forEach(function (type) {
    dropzone.addEventListener(type, function () {
      dropzone.classList.remove('is-dragging');
    });
  });
  dropzone.addEventListener('drop', function (e) {
    e.preventDefault();
    dropzone.classList.remove('is-dragging');
    openLogo(e.dataTransfer.files && e.dataTransfer.files[0]);
  });

  // Theme toggle

  function syncThemeButton() {
    const dark = Theme.effective() === 'dark';
    $('themeButton').setAttribute('aria-checked', dark ? 'true' : 'false');
    const label = ta(dark ? 'theme.toLight' : 'theme.toDark');
    $('themeButton').setAttribute('title', label);
  }

  $('themeButton').addEventListener('click', function () {
    Theme.toggle();
  });
  Theme.onChange(syncThemeButton);
  // Only animate the switch after first paint, so it doesn't slide in on every load
  requestAnimationFrame(function () {
    requestAnimationFrame(function () {
      $('themeButton').classList.add('theme-toggle--animate');
    });
  });

  // Language

  const LANG_NAMES = { 'en-GB': 'English (UK)', 'zh-HK': '繁體中文（香港）', 'ja-JP': '日本語' };
  const langButton = $('langButton');
  const langList = $('langList');
  const langItems = Array.prototype.slice.call(langList.querySelectorAll('[role="option"]'));
  let langActive = 0;

  function setActiveLang(index) {
    langActive = (index + langItems.length) % langItems.length;
    langItems.forEach(function (item, i) {
      item.classList.toggle('is-active', i === langActive);
      item.id = 'lang-opt-' + i;
    });
    langList.setAttribute('aria-activedescendant', 'lang-opt-' + langActive);
  }

  function openLangMenu() {
    langList.hidden = false;
    langButton.setAttribute('aria-expanded', 'true');
    setActiveLang(langItems.findIndex(function (item) {
      return item.dataset.lang === I18N.lang;
    }));
    langList.focus({ preventScroll: true });
  }

  function closeLangMenu(returnFocus) {
    if (langList.hidden) {
      return;
    }
    langList.hidden = true;
    langButton.setAttribute('aria-expanded', 'false');
    if (returnFocus) {
      langButton.focus({ preventScroll: true });
    }
  }

  function chooseLang(index) {
    const lang = langItems[index].dataset.lang;
    closeLangMenu(true);
    if (lang !== I18N.lang) {
      I18N.set(lang);
    }
  }

  langButton.addEventListener('click', function () {
    if (langList.hidden) {
      openLangMenu();
    } else {
      closeLangMenu(true);
    }
  });

  langButton.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      openLangMenu();
    }
  });

  langList.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowDown') {
      setActiveLang(langActive + 1);
    } else if (e.key === 'ArrowUp') {
      setActiveLang(langActive - 1);
    } else if (e.key === 'Home') {
      setActiveLang(0);
    } else if (e.key === 'End') {
      setActiveLang(langItems.length - 1);
    } else if (e.key === 'Enter' || e.key === ' ') {
      chooseLang(langActive);
    } else if (e.key === 'Escape') {
      closeLangMenu(true);
    } else if (e.key === 'Tab') {
      closeLangMenu(false);
      return;
    } else {
      return;
    }
    e.preventDefault();
  });

  langItems.forEach(function (item, i) {
    item.addEventListener('click', function () {
      chooseLang(i);
    });
    item.addEventListener('pointermove', function () {
      if (langActive !== i) {
        setActiveLang(i);
      }
    });
  });

  document.addEventListener('pointerdown', function (e) {
    if (!$('langMenu').contains(e.target)) {
      closeLangMenu(false);
    }
  });

  function syncLanguageUI() {
    $('langLabel').textContent = LANG_NAMES[I18N.lang];
    langItems.forEach(function (item) {
      item.setAttribute('aria-selected', item.dataset.lang === I18N.lang ? 'true' : 'false');
    });
    if (messageKey) {
      previewMessageText.textContent = t(messageKey);
    }
    updateMeta();
    updatePickerLabels();
    syncLogoLabel();
    syncDownloadUI();
    syncThemeButton();
    buildStopList();
    buildHandles();
  }

  I18N.onChange(syncLanguageUI);

  // Site text, icons, flags and logo can't be selected, copied, dragged or saved.
  // Fields you type in, and the logo you uploaded, still work as normal.

  function isEditable(node) {
    return !!(node && node.closest && node.closest('input, textarea, [contenteditable="true"]'));
  }

  function isUserLogo(node) {
    return !!(node && node.closest && node.closest('#logoThumb img'));
  }

  ['copy', 'cut'].forEach(function (type) {
    document.addEventListener(type, function (e) {
      if (!isEditable(e.target) && !isEditable(document.activeElement)) {
        e.preventDefault();
      }
    });
  });

  document.addEventListener('selectstart', function (e) {
    if (!isEditable(e.target)) {
      e.preventDefault();
    }
  });

  document.addEventListener('contextmenu', function (e) {
    if (!isEditable(e.target) && !isUserLogo(e.target)) {
      e.preventDefault();
    }
  });

  document.addEventListener('dragstart', function (e) {
    if (!isEditable(e.target) && !isUserLogo(e.target)) {
      e.preventDefault();
    }
  });

  // Footer year follows the last deploy (GitHub Pages sends Last-Modified)

  const deployed = new Date(document.lastModified);
  if (!isNaN(deployed) && deployed.getFullYear() >= 2026) {
    $('footerYear').textContent = deployed.getFullYear();
  }

  // Installable web app: offline copy through the service worker

  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    navigator.serviceWorker.register('sw.js').catch(function (err) {
      console.warn('Service worker not registered', err);
    });
  }

  // Start

  I18N.apply();
  paintRange($('gradAngle'));
  paintRange($('logoSize'));
  paintRange($('qrSize'));
  refreshGradient();
  syncPanels();
  syncLanguageUI();
  render();
})();
