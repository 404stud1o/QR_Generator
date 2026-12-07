/* QR Code Generator: UI wiring. Nothing here is stored or sent anywhere. */
(function () {
  'use strict';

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
    gradStart: '#1565c0',
    gradEnd: '#2e7d32',
    gradAngle: 45,
    logoShape: 'square',
    logoSize: 0.22,
    // Logo data lives in memory only
    logoCanvas: null,
    logoDataURL: null,
    logoRaster: null
  };

  const $ = function (id) {
    return document.getElementById(id);
  };

  const urlInput = $('url');
  const preview = $('preview');
  const previewStage = $('previewStage');
  const previewMessage = $('previewMessage');
  const previewMessageText = $('previewMessageText');
  const previewMeta = $('previewMeta');
  const downloadButtons = document.querySelectorAll('[data-format]');

  let geometry = null;
  let frame = 0;
  let typingTimer = 0;

  // Colour parsing

  function parseColor(text) {
    const t = text.trim().toLowerCase();
    let m = t.match(/^#?([0-9a-f]{6})$/);
    if (m) {
      return '#' + m[1];
    }
    m = t.match(/^#?([0-9a-f])([0-9a-f])([0-9a-f])$/);
    if (m) {
      return '#' + m[1] + m[1] + m[2] + m[2] + m[3] + m[3];
    }
    m = t.match(/^(?:rgb\s*\(\s*)?(\d{1,3})\s*[, ]\s*(\d{1,3})\s*[, ]\s*(\d{1,3})\s*\)?$/);
    if (m) {
      const parts = [m[1], m[2], m[3]].map(Number);
      if (parts.every(function (v) { return v <= 255; })) {
        return '#' + parts.map(function (v) {
          return v.toString(16).padStart(2, '0');
        }).join('');
      }
    }
    return null;
  }

  function luminance(hex) {
    const v = parseInt(hex.slice(1), 16);
    const ch = [(v >> 16) & 255, (v >> 8) & 255, v & 255].map(function (c) {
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

  // Rendering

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
      gradStart: state.gradStart,
      gradEnd: state.gradEnd,
      gradAngle: state.gradAngle,
      logo: !!state.logoCanvas,
      logoShape: state.logoShape,
      logoSize: state.logoSize
    };
  }

  function showMessage(text) {
    geometry = null;
    preview.innerHTML = '';
    preview.hidden = true;
    previewMessageText.textContent = text;
    previewMessage.hidden = false;
    previewMeta.textContent = '';
    downloadButtons.forEach(function (b) {
      b.disabled = true;
    });
  }

  function render() {
    frame = 0;
    const text = urlInput.value;
    if (!text.trim()) {
      showMessage('Enter a link to generate a QR code');
      return;
    }
    const ecc = state.logoCanvas ? 'H' : 'M';
    let model;
    try {
      model = QRRender.encode(text, ecc);
    } catch (err) {
      showMessage('That is too long to fit in a QR code. Try a shorter link.');
      return;
    }
    geometry = QRRender.build(model, options());
    preview.innerHTML = QRRender.toSVG(geometry, '100%', state.logoDataURL);
    preview.hidden = false;
    previewMessage.hidden = true;
    downloadButtons.forEach(function (b) {
      b.disabled = false;
    });

    const version = (model.n - 17) / 4;
    previewMeta.textContent = 'Version ' + version + ' · ' + model.n + ' × ' + model.n + ' modules · Error correction ' + ecc + (state.logoCanvas ? ' (raised for the logo)' : '');
    updateContrastHint();
  }

  function scheduleRender() {
    if (!frame) {
      frame = requestAnimationFrame(render);
    }
  }

  function updateContrastHint() {
    const bg = state.bgTransparent ? '#ffffff' : state.bgColor;
    const fg = state.colorMode === 'gradient' ? [state.gradStart, state.gradEnd] : [state.dotColor, state.borderColor, state.centreColor];
    const worst = Math.min.apply(null, fg.map(function (c) {
      return contrast(c, bg);
    }));
    $('contrastHint').hidden = worst >= 3;
  }

  // Downloads

  function fileBase() {
    try {
      const host = new URL(urlInput.value.trim()).hostname.replace(/^www\./, '').replace(/[^a-z0-9.-]/gi, '');
      if (host) {
        return 'qr-' + host;
      }
    } catch (err) {
      // Not a URL; fall through
    }
    return 'qr-code';
  }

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

  function download(format) {
    if (!geometry) {
      return;
    }
    const px = parseInt($('exportSize').value, 10);
    const base = fileBase();
    if (format === 'svg') {
      saveBlob(new Blob([QRRender.toSVG(geometry, px, state.logoDataURL)], { type: 'image/svg+xml' }), base + '.svg');
    } else if (format === 'eps') {
      saveBlob(new Blob([QRRender.toEPS(geometry, state.logoRaster)], { type: 'application/postscript' }), base + '.eps');
    } else if (format === 'png') {
      QRRender.toCanvas(geometry, px, state.logoCanvas, null).toBlob(function (blob) {
        saveBlob(blob, base + '.png');
      }, 'image/png');
    } else if (format === 'jpg') {
      QRRender.toCanvas(geometry, px, state.logoCanvas, '#ffffff').toBlob(function (blob) {
        saveBlob(blob, base + '.jpg');
      }, 'image/jpeg', 0.95);
    }
  }

  // Colour fields

  function setColorField(key, hex) {
    state[key] = hex;
    const text = $(key);
    text.value = hex;
    const field = text.parentElement;
    field.classList.remove('is-invalid');
    if (field.MaterialTextfield) {
      field.MaterialTextfield.checkDirty();
    }
    const swatch = document.querySelector('.color-swatch[data-for="' + key + '"]');
    if (swatch) {
      swatch.value = hex;
    }
  }

  document.querySelectorAll('.color-swatch').forEach(function (swatch) {
    const key = swatch.dataset.for;
    const text = $(key);
    swatch.addEventListener('input', function () {
      setColorField(key, swatch.value.toLowerCase());
      scheduleRender();
    });
    text.addEventListener('input', function () {
      const hex = parseColor(text.value);
      text.parentElement.classList.toggle('is-invalid', !hex);
      if (hex) {
        state[key] = hex;
        swatch.value = hex;
        scheduleRender();
      }
    });
    text.addEventListener('blur', function () {
      setColorField(key, state[key]);
    });
  });

  // Radios (style tiles and segmented controls)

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
      syncPanels();
      scheduleRender();
    });
  });

  document.querySelectorAll('.tile-art').forEach(function (el) {
    el.innerHTML = QRRender.tileSVG(el.dataset.kind, el.dataset.value);
  });

  // Background

  $('bgTransparent').addEventListener('change', function (e) {
    state.bgTransparent = e.target.checked;
    $('bgField').classList.toggle('is-disabled', state.bgTransparent);
    $('bgColor').disabled = state.bgTransparent;
    document.querySelector('.color-swatch[data-for="bgColor"]').disabled = state.bgTransparent;
    previewStage.classList.toggle('is-transparent', state.bgTransparent);
    $('jpgHint').hidden = !state.bgTransparent;
    scheduleRender();
  });

  // Gradient

  $('gradAngle').addEventListener('input', function (e) {
    state.gradAngle = Number(e.target.value);
    $('gradAngleValue').textContent = state.gradAngle + '°';
    scheduleRender();
  });

  $('swapGradient').addEventListener('click', function () {
    const start = state.gradStart;
    setColorField('gradStart', state.gradEnd);
    setColorField('gradEnd', start);
    scheduleRender();
  });

  // Link

  urlInput.addEventListener('input', function () {
    clearTimeout(typingTimer);
    typingTimer = setTimeout(render, 120);
  });

  $('clearUrl').addEventListener('click', function () {
    urlInput.value = '';
    if (urlInput.parentElement.MaterialTextfield) {
      urlInput.parentElement.MaterialTextfield.checkDirty();
    }
    urlInput.focus();
    render();
  });

  // Logo (kept in memory only)

  function setSliderEnabled(slider, enabled) {
    if (slider.MaterialSlider) {
      if (enabled) {
        slider.MaterialSlider.enable();
      } else {
        slider.MaterialSlider.disable();
      }
    } else {
      slider.disabled = !enabled;
    }
  }

  function snackbar(message) {
    const bar = $('snackbar');
    if (bar.MaterialSnackbar) {
      bar.MaterialSnackbar.showSnackbar({ message: message, timeout: 4000 });
    }
  }

  function useLogo(img) {
    let w = img.naturalWidth;
    let h = img.naturalHeight;
    if (!w || !h) {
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
    if (img.naturalWidth && img.naturalHeight) {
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

    $('logoThumb').innerHTML = '<img src="' + state.logoDataURL + '" alt="">';
    $('logoThumb').classList.add('has-logo');
    $('logoRemove').disabled = false;
    $('logoUploadLabel').textContent = 'Replace logo';
    setSliderEnabled($('logoSize'), true);
    render();
  }

  $('logoUpload').addEventListener('click', function () {
    $('logoInput').click();
  });

  $('logoInput').addEventListener('change', function (e) {
    const file = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!file) {
      return;
    }
    if (!file.type.startsWith('image/')) {
      snackbar('That file isn\'t an image. Try a PNG, JPG, WebP or SVG.');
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
      snackbar('That image couldn\'t be opened.');
    };
    img.src = objectUrl;
  });

  $('logoRemove').addEventListener('click', function () {
    state.logoCanvas = null;
    state.logoDataURL = null;
    state.logoRaster = null;
    $('logoThumb').innerHTML = '<i class="material-icons">add_photo_alternate</i>';
    $('logoThumb').classList.remove('has-logo');
    $('logoRemove').disabled = true;
    $('logoUploadLabel').textContent = 'Upload logo';
    setSliderEnabled($('logoSize'), false);
    render();
  });

  $('logoSize').addEventListener('input', function (e) {
    state.logoSize = Number(e.target.value) / 100;
    $('logoSizeValue').textContent = e.target.value + '%';
    scheduleRender();
  });

  // Downloads

  downloadButtons.forEach(function (button) {
    button.addEventListener('click', function () {
      download(button.dataset.format);
    });
  });

  // Footer year follows the last deploy (GitHub Pages sends Last-Modified)

  const deployed = new Date(document.lastModified);
  if (!isNaN(deployed) && deployed.getFullYear() >= 2026) {
    $('footerYear').textContent = deployed.getFullYear();
  }

  syncPanels();
  render();
})();
