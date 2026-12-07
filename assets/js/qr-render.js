/*
 * QR geometry and exporters.
 * One shape model drives the live SVG preview, the PNG / JPG canvas export,
 * the SVG export and the EPS export, so every format looks identical.
 * All coordinates are in QR modules. The space around the code (quiet zone) comes from the
 * QR Code Size setting: at 100% the code fills the image, at 10% it takes a tenth of the width.
 */
(function (global) {
  'use strict';

  const DEFAULT_SCALE = 0.8;
  const KAPPA = 0.5522847498;
  const DOT_RADIUS = 0.45;
  const EPS_SIZE = 360;

  // Encoding

  function encode(text, ecc) {
    qrcode.stringToBytes = qrcode.stringToBytesFuncs['UTF-8'];
    const qr = qrcode(0, ecc);
    qr.addData(text, 'Byte');
    qr.make();
    const n = qr.getModuleCount();
    const dark = [];
    for (let r = 0; r < n; r++) {
      const row = [];
      for (let c = 0; c < n; c++) {
        row.push(qr.isDark(r, c));
      }
      dark.push(row);
    }
    return { n: n, dark: dark };
  }

  // Path model

  class Path {
    constructor() {
      this.cmds = [];
    }

    move(x, y) {
      this.cmds.push(['M', x, y]);
    }

    line(x, y) {
      const last = this.cmds[this.cmds.length - 1];
      const lx = last[last.length - 2];
      const ly = last[last.length - 1];
      if (Math.abs(lx - x) > 1e-9 || Math.abs(ly - y) > 1e-9) {
        this.cmds.push(['L', x, y]);
      }
    }

    curve(x1, y1, x2, y2, x, y) {
      this.cmds.push(['C', x1, y1, x2, y2, x, y]);
    }

    close() {
      this.cmds.push(['Z']);
    }

    roundRect(x, y, w, h, tl, tr, br, bl) {
      const k = KAPPA;
      this.move(x + tl, y);
      this.line(x + w - tr, y);
      if (tr > 0) {
        this.curve(x + w - tr + tr * k, y, x + w, y + tr - tr * k, x + w, y + tr);
      }
      this.line(x + w, y + h - br);
      if (br > 0) {
        this.curve(x + w, y + h - br + br * k, x + w - br + br * k, y + h, x + w - br, y + h);
      }
      this.line(x + bl, y + h);
      if (bl > 0) {
        this.curve(x + bl - bl * k, y + h, x, y + h - bl + bl * k, x, y + h - bl);
      }
      this.line(x, y + tl);
      if (tl > 0) {
        this.curve(x, y + tl - tl * k, x + tl - tl * k, y, x + tl, y);
      }
      this.close();
    }

    rect(x, y, w, h) {
      this.roundRect(x, y, w, h, 0, 0, 0, 0);
    }

    circle(cx, cy, r) {
      this.roundRect(cx - r, cy - r, 2 * r, 2 * r, r, r, r, r);
    }

    isEmpty() {
      return this.cmds.length === 0;
    }
  }

  // Geometry

  function gradientSpec(opts, n, quiet) {
    const c = quiet + n / 2;
    const half = n / 2;
    const stops = opts.gradStops.slice().sort(function (a, b) {
      return a.offset - b.offset;
    });
    if (opts.gradType === 'radial') {
      return { type: 'radial', stops: stops, cx: c, cy: c, r: half * Math.SQRT2 };
    }
    const a = opts.gradAngle * Math.PI / 180;
    const cos = Math.cos(a);
    const sin = Math.sin(a);
    const len = half * (Math.abs(cos) + Math.abs(sin));
    return {
      type: 'linear',
      stops: stops,
      x1: c - cos * len,
      y1: c - sin * len,
      x2: c + cos * len,
      y2: c + sin * len
    };
  }

  function build(model, opts) {
    const n = model.n;
    const dark = model.dark;
    const scale = Math.min(1, Math.max(0.1, opts.qrScale || DEFAULT_SCALE));
    const QUIET = (n / scale - n) / 2;
    const size = n + 2 * QUIET;

    const inFinder = function (r, c) {
      return (r < 7 && c < 7) || (r < 7 && c >= n - 7) || (r >= n - 7 && c < 7);
    };

    let logo = null;
    if (opts.logo) {
      const s = n * opts.logoSize;
      logo = { x: QUIET + (n - s) / 2, y: QUIET + (n - s) / 2, s: s, shape: opts.logoShape };
    }

    const hiddenByLogo = function (r, c) {
      if (!logo) {
        return false;
      }
      const half = logo.s / 2;
      const dx = QUIET + c + 0.5 - (logo.x + half);
      const dy = QUIET + r + 0.5 - (logo.y + half);
      if (logo.shape === 'circle') {
        return Math.hypot(dx, dy) < half + 0.85;
      }
      return Math.abs(dx) < half + 0.8 && Math.abs(dy) < half + 0.8;
    };

    const on = [];
    for (let r = 0; r < n; r++) {
      const row = [];
      for (let c = 0; c < n; c++) {
        row.push(dark[r][c] && !inFinder(r, c) && !hiddenByLogo(r, c));
      }
      on.push(row);
    }
    const isOn = function (r, c) {
      return r >= 0 && c >= 0 && r < n && c < n && on[r][c];
    };

    const dots = new Path();
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        if (!on[r][c]) {
          continue;
        }
        const x = QUIET + c;
        const y = QUIET + r;
        if (opts.dotStyle === 'dots') {
          dots.circle(x + 0.5, y + 0.5, DOT_RADIUS);
        } else if (opts.dotStyle === 'rounded') {
          const up = isOn(r - 1, c);
          const down = isOn(r + 1, c);
          const left = isOn(r, c - 1);
          const right = isOn(r, c + 1);
          const rad = 0.5;
          dots.roundRect(x, y, 1, 1,
            !up && !left ? rad : 0,
            !up && !right ? rad : 0,
            !down && !right ? rad : 0,
            !down && !left ? rad : 0);
        } else {
          dots.rect(x, y, 1, 1);
        }
      }
    }

    const border = new Path();
    const centre = new Path();
    const finders = [[0, 0], [n - 7, 0], [0, n - 7]];
    for (const pos of finders) {
      const x = QUIET + pos[0];
      const y = QUIET + pos[1];
      if (opts.borderStyle === 'rounded') {
        border.roundRect(x, y, 7, 7, 2.2, 2.2, 2.2, 2.2);
        border.roundRect(x + 1, y + 1, 5, 5, 1.3, 1.3, 1.3, 1.3);
      } else {
        border.rect(x, y, 7, 7);
        border.rect(x + 1, y + 1, 5, 5);
      }
      if (opts.centreStyle === 'circle') {
        centre.circle(x + 3.5, y + 3.5, 1.5);
      } else {
        centre.rect(x + 2, y + 2, 3, 3);
      }
    }

    let paints;
    if (opts.colorMode === 'gradient') {
      const g = gradientSpec(opts, n, QUIET);
      paints = { dots: g, border: g, centre: g };
    } else {
      paints = {
        dots: { type: 'solid', color: opts.dotColor },
        border: { type: 'solid', color: opts.borderColor },
        centre: { type: 'solid', color: opts.centreColor }
      };
    }

    return {
      n: n,
      size: size,
      background: opts.bgTransparent ? null : opts.bgColor,
      logo: logo,
      groups: [
        { id: 'dots', path: dots, rule: 'nonzero', paint: paints.dots },
        { id: 'border', path: border, rule: 'evenodd', paint: paints.border },
        { id: 'centre', path: centre, rule: 'nonzero', paint: paints.centre }
      ]
    };
  }

  // Helpers

  function num(v) {
    return String(Math.round(v * 1000) / 1000);
  }

  function hexToRgb(hex) {
    const v = parseInt(hex.slice(1), 16);
    return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }

  function psColor(hex) {
    return hexToRgb(hex).map(function (v) {
      return num(v / 255);
    }).join(' ');
  }

  function logoShapePath(logo) {
    const p = new Path();
    if (logo.shape === 'circle') {
      p.circle(logo.x + logo.s / 2, logo.y + logo.s / 2, logo.s / 2);
    } else {
      p.rect(logo.x, logo.y, logo.s, logo.s);
    }
    return p;
  }

  // SVG

  function svgPathData(path) {
    return path.cmds.map(function (cmd) {
      return cmd[0] + cmd.slice(1).map(num).join(' ');
    }).join('');
  }

  function toSVG(geo, px, logoHref) {
    const S = geo.size;
    const defs = [];
    let gradientDefined = false;

    const fillFor = function (paint) {
      if (paint.type === 'solid') {
        return paint.color;
      }
      if (!gradientDefined) {
        gradientDefined = true;
        const stops = paint.stops.map(function (st) {
          return '<stop offset="' + num(st.offset) + '" stop-color="' + st.color + '"/>';
        }).join('');
        if (paint.type === 'radial') {
          defs.push('<radialGradient id="qrGradient" gradientUnits="userSpaceOnUse" cx="' + num(paint.cx) + '" cy="' + num(paint.cy) + '" r="' + num(paint.r) + '">' + stops + '</radialGradient>');
        } else {
          defs.push('<linearGradient id="qrGradient" gradientUnits="userSpaceOnUse" x1="' + num(paint.x1) + '" y1="' + num(paint.y1) + '" x2="' + num(paint.x2) + '" y2="' + num(paint.y2) + '">' + stops + '</linearGradient>');
        }
      }
      return 'url(#qrGradient)';
    };

    const body = [];
    if (geo.background) {
      body.push('<rect width="' + S + '" height="' + S + '" fill="' + geo.background + '"/>');
    }
    for (const g of geo.groups) {
      if (g.path.isEmpty()) {
        continue;
      }
      body.push('<path d="' + svgPathData(g.path) + '" fill="' + fillFor(g.paint) + '"' + (g.rule === 'evenodd' ? ' fill-rule="evenodd"' : '') + '/>');
    }
    if (geo.logo && logoHref) {
      defs.push('<clipPath id="qrLogoClip"><path d="' + svgPathData(logoShapePath(geo.logo)) + '"/></clipPath>');
      body.push('<image xlink:href="' + logoHref + '" x="' + num(geo.logo.x) + '" y="' + num(geo.logo.y) + '" width="' + num(geo.logo.s) + '" height="' + num(geo.logo.s) + '" preserveAspectRatio="none" clip-path="url(#qrLogoClip)"/>');
    }

    return '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="' + px + '" height="' + px + '" viewBox="0 0 ' + S + ' ' + S + '">' +
      (defs.length ? '<defs>' + defs.join('') + '</defs>' : '') +
      body.join('') +
      '</svg>';
  }

  // Canvas (PNG / JPG)

  function trace(ctx, path) {
    for (const cmd of path.cmds) {
      if (cmd[0] === 'M') {
        ctx.moveTo(cmd[1], cmd[2]);
      } else if (cmd[0] === 'L') {
        ctx.lineTo(cmd[1], cmd[2]);
      } else if (cmd[0] === 'C') {
        ctx.bezierCurveTo(cmd[1], cmd[2], cmd[3], cmd[4], cmd[5], cmd[6]);
      } else {
        ctx.closePath();
      }
    }
  }

  function canvasPaint(ctx, paint) {
    if (paint.type === 'solid') {
      return paint.color;
    }
    let grad;
    if (paint.type === 'radial') {
      grad = ctx.createRadialGradient(paint.cx, paint.cy, 0, paint.cx, paint.cy, paint.r);
    } else {
      grad = ctx.createLinearGradient(paint.x1, paint.y1, paint.x2, paint.y2);
    }
    paint.stops.forEach(function (st) {
      grad.addColorStop(st.offset, st.color);
    });
    return grad;
  }

  function toCanvas(geo, px, logoCanvas, fallbackBackground) {
    const canvas = document.createElement('canvas');
    canvas.width = px;
    canvas.height = px;
    const ctx = canvas.getContext('2d');
    const k = px / geo.size;
    ctx.setTransform(k, 0, 0, k, 0, 0);

    const bg = geo.background || fallbackBackground;
    if (bg) {
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, geo.size, geo.size);
    }
    for (const g of geo.groups) {
      if (g.path.isEmpty()) {
        continue;
      }
      ctx.beginPath();
      trace(ctx, g.path);
      ctx.fillStyle = canvasPaint(ctx, g.paint);
      ctx.fill(g.rule);
    }
    if (geo.logo && logoCanvas) {
      ctx.save();
      ctx.beginPath();
      trace(ctx, logoShapePath(geo.logo));
      ctx.clip();
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(logoCanvas, geo.logo.x, geo.logo.y, geo.logo.s, geo.logo.s);
      ctx.restore();
    }
    return canvas;
  }

  // EPS (PostScript Language Level 3)

  function psPath(path) {
    const lines = ['newpath'];
    for (const cmd of path.cmds) {
      if (cmd[0] === 'M') {
        lines.push(num(cmd[1]) + ' ' + num(cmd[2]) + ' m');
      } else if (cmd[0] === 'L') {
        lines.push(num(cmd[1]) + ' ' + num(cmd[2]) + ' l');
      } else if (cmd[0] === 'C') {
        lines.push(cmd.slice(1).map(num).join(' ') + ' c');
      } else {
        lines.push('h');
      }
    }
    return lines;
  }

  // Multi-stop gradients become a stitching function (FunctionType 3) of linear segments
  function psGradientFunction(stops) {
    const pts = stops.map(function (st) {
      return { offset: Math.min(1, Math.max(0, st.offset)), color: st.color };
    });
    if (pts[0].offset > 0) {
      pts.unshift({ offset: 0, color: pts[0].color });
    }
    if (pts[pts.length - 1].offset < 1) {
      pts.push({ offset: 1, color: pts[pts.length - 1].color });
    }
    for (let i = 1; i < pts.length; i++) {
      if (pts[i].offset <= pts[i - 1].offset) {
        pts[i].offset = Math.min(1, pts[i - 1].offset + 0.0001);
      }
    }
    const segment = function (a, b) {
      return '<< /FunctionType 2 /Domain [0 1] /C0 [' + psColor(a.color) + '] /C1 [' + psColor(b.color) + '] /N 1 >>';
    };
    if (pts.length === 2) {
      return segment(pts[0], pts[1]);
    }
    const fns = [];
    const bounds = [];
    const encode = [];
    for (let i = 0; i < pts.length - 1; i++) {
      fns.push(segment(pts[i], pts[i + 1]));
      encode.push('0 1');
      if (i > 0) {
        bounds.push(num(pts[i].offset));
      }
    }
    return '<< /FunctionType 3 /Domain [0 1] /Functions [' + fns.join(' ') + '] /Bounds [' + bounds.join(' ') + '] /Encode [' + encode.join(' ') + '] >>';
  }

  function psShading(paint) {
    const fn = '/Function ' + psGradientFunction(paint.stops);
    if (paint.type === 'radial') {
      return '<< /ShadingType 3 /ColorSpace /DeviceRGB /Coords [' + [paint.cx, paint.cy, 0, paint.cx, paint.cy, paint.r].map(num).join(' ') + '] ' + fn + ' /Extend [true true] >> shfill';
    }
    return '<< /ShadingType 2 /ColorSpace /DeviceRGB /Coords [' + [paint.x1, paint.y1, paint.x2, paint.y2].map(num).join(' ') + '] ' + fn + ' /Extend [true true] >> shfill';
  }

  function hexBytes(bytes) {
    const lines = [];
    let line = '';
    for (let i = 0; i < bytes.length; i++) {
      line += (bytes[i] < 16 ? '0' : '') + bytes[i].toString(16);
      if (line.length >= 78) {
        lines.push(line);
        line = '';
      }
    }
    if (line) {
      lines.push(line);
    }
    return lines;
  }

  // logoRaster: { width, height, data } with RGBA pixels, top row first
  function toEPS(geo, logoRaster) {
    const S = geo.size;
    const W = EPS_SIZE;
    const k = W / S;
    const out = [
      '%!PS-Adobe-3.0 EPSF-3.0',
      '%%BoundingBox: 0 0 ' + W + ' ' + W,
      '%%HiResBoundingBox: 0 0 ' + W + '.000 ' + W + '.000',
      '%%Title: QR Code',
      '%%Creator: QR Code Generator | 404 Studio',
      '%%CreationDate: ' + new Date().toISOString(),
      '%%LanguageLevel: 3',
      '%%DocumentData: Clean7Bit',
      '%%Pages: 1',
      '%%EndComments',
      '%%BeginProlog',
      '/m { moveto } bind def',
      '/l { lineto } bind def',
      '/c { curveto } bind def',
      '/h { closepath } bind def',
      '%%EndProlog',
      '%%Page: 1 1',
      'save',
      '0 ' + W + ' translate',
      num(k) + ' ' + num(-k) + ' scale'
    ];

    if (geo.background) {
      out.push(psColor(geo.background) + ' setrgbcolor');
      out.push('0 0 ' + S + ' ' + S + ' rectfill');
    }

    for (const g of geo.groups) {
      if (g.path.isEmpty()) {
        continue;
      }
      Array.prototype.push.apply(out, psPath(g.path));
      if (g.paint.type === 'solid') {
        out.push(psColor(g.paint.color) + ' setrgbcolor');
        out.push(g.rule === 'evenodd' ? 'eofill' : 'fill');
      } else {
        out.push('gsave');
        out.push(g.rule === 'evenodd' ? 'eoclip' : 'clip');
        out.push('newpath');
        out.push(psShading(g.paint));
        out.push('grestore');
      }
    }

    if (geo.logo && logoRaster) {
      const w = logoRaster.width;
      const h = logoRaster.height;
      const src = logoRaster.data;
      const bytes = new Uint8Array(w * h * 4);
      for (let i = 0; i < w * h; i++) {
        // Mask sample first, then R G B (InterleaveType 1)
        bytes[i * 4] = src[i * 4 + 3] >= 128 ? 255 : 0;
        bytes[i * 4 + 1] = src[i * 4];
        bytes[i * 4 + 2] = src[i * 4 + 1];
        bytes[i * 4 + 3] = src[i * 4 + 2];
      }
      out.push('gsave');
      Array.prototype.push.apply(out, psPath(logoShapePath(geo.logo)));
      out.push('clip');
      out.push('newpath');
      out.push(num(geo.logo.x) + ' ' + num(geo.logo.y) + ' translate');
      out.push(num(geo.logo.s) + ' ' + num(geo.logo.s) + ' scale');
      out.push('/DeviceRGB setcolorspace');
      out.push('<< /ImageType 3 /InterleaveType 1');
      out.push('/DataDict << /ImageType 1 /Width ' + w + ' /Height ' + h + ' /BitsPerComponent 8 /Decode [0 1 0 1 0 1] /ImageMatrix [' + w + ' 0 0 ' + h + ' 0 0] /DataSource currentfile /ASCIIHexDecode filter >>');
      out.push('/MaskDict << /ImageType 1 /Width ' + w + ' /Height ' + h + ' /BitsPerComponent 8 /Decode [1 0] /ImageMatrix [' + w + ' 0 0 ' + h + ' 0 0] >>');
      out.push('>> image');
      Array.prototype.push.apply(out, hexBytes(bytes));
      out.push('>');
      out.push('grestore');
    }

    out.push('restore');
    out.push('showpage');
    out.push('%%Trailer');
    out.push('%%EOF');
    return out.join('\n') + '\n';
  }

  // Small previews for the style picker tiles

  function tileSVG(kind, value) {
    const p = new Path();
    let fillRule = 'nonzero';
    if (kind === 'dotStyle') {
      const pattern = [
        [1, 1, 0, 1, 1],
        [1, 0, 0, 0, 1],
        [0, 1, 1, 1, 0],
        [1, 1, 0, 1, 0],
        [0, 1, 0, 1, 1]
      ];
      const on = function (r, c) {
        return r >= 0 && c >= 0 && r < 5 && c < 5 && pattern[r][c] === 1;
      };
      for (let r = 0; r < 5; r++) {
        for (let c = 0; c < 5; c++) {
          if (!on(r, c)) {
            continue;
          }
          if (value === 'dots') {
            p.circle(c + 0.5, r + 0.5, DOT_RADIUS);
          } else if (value === 'rounded') {
            p.roundRect(c, r, 1, 1,
              !on(r - 1, c) && !on(r, c - 1) ? 0.5 : 0,
              !on(r - 1, c) && !on(r, c + 1) ? 0.5 : 0,
              !on(r + 1, c) && !on(r, c + 1) ? 0.5 : 0,
              !on(r + 1, c) && !on(r, c - 1) ? 0.5 : 0);
          } else {
            p.rect(c, r, 1, 1);
          }
        }
      }
      return '<svg viewBox="-0.5 -0.5 6 6" aria-hidden="true"><path d="' + svgPathData(p) + '" fill="currentColor"/></svg>';
    }
    if (kind === 'borderStyle') {
      fillRule = 'evenodd';
      if (value === 'rounded') {
        p.roundRect(0, 0, 7, 7, 2.2, 2.2, 2.2, 2.2);
        p.roundRect(1, 1, 5, 5, 1.3, 1.3, 1.3, 1.3);
      } else {
        p.rect(0, 0, 7, 7);
        p.rect(1, 1, 5, 5);
      }
      return '<svg viewBox="-0.75 -0.75 8.5 8.5" aria-hidden="true"><path d="' + svgPathData(p) + '" fill="currentColor" fill-rule="' + fillRule + '"/></svg>';
    }
    if (kind === 'centreStyle') {
      const q = new Path();
      q.rect(0, 0, 7, 7);
      q.rect(1, 1, 5, 5);
      if (value === 'circle') {
        p.circle(3.5, 3.5, 1.5);
      } else {
        p.rect(2, 2, 3, 3);
      }
      return '<svg viewBox="-0.75 -0.75 8.5 8.5" aria-hidden="true"><path d="' + svgPathData(q) + '" fill="currentColor" fill-rule="evenodd" opacity="0.3"/><path d="' + svgPathData(p) + '" fill="currentColor"/></svg>';
    }
    if (kind === 'logoShape') {
      if (value === 'circle') {
        p.circle(3.5, 3.5, 3.5);
      } else {
        p.rect(0, 0, 7, 7);
      }
      return '<svg viewBox="-0.75 -0.75 8.5 8.5" aria-hidden="true"><path d="' + svgPathData(p) + '" fill="currentColor"/></svg>';
    }
    return '';
  }

  global.QRRender = {
    encode: encode,
    build: build,
    toSVG: toSVG,
    toCanvas: toCanvas,
    toEPS: toEPS,
    tileSVG: tileSVG
  };
})(window);
