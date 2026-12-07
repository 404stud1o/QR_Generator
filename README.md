# QR Code Generator

A styled QR code generator that runs entirely in the browser, hosted on GitHub Pages.

## Features

- **Live link editing**: the QR code regenerates as you type, and your style, colour and logo settings stay as they are.
- **Styles**: three dot styles (square, dots, rounded), square or rounded-square marker borders, and square or circle marker centres.
- **Colours**: hex / RGB colour pickers, a background colour or a transparent background, and either separate colours for the dots, marker borders and marker centres, or one linear / radial gradient across the whole code.
- **Multi-stop gradients**: a Figma-style gradient editor. Click the bar to add colours, drag stops to move them, or type exact positions in %. Add as many colours as you like.
- **Logo**: upload or drag in a square or circular logo. It is kept in memory only and is never uploaded or saved. Error correction is raised automatically while a logo is in place so the code still scans.
- **Downloads**: PNG (128 to 4096 px, transparency supported), JPG, SVG and EPS (PostScript Level 3, vector, with gradients and the logo embedded).
- **Languages**: British English (en-GB) and Traditional Chinese, Hong Kong (zh-HK), chosen from the flagged dropdown in the app bar. English uses Outfit; Chinese uses Zev Hei TC with Noto Sans HK as a fallback.
- **Theme**: follows the system light / dark setting, with a sun / moon switch in the app bar.
- Responsive layout for desktop, tablet and mobile.

## Project structure

```
index.html
assets/
  logo_v2_1x1_circled.png    favicon, header and footer logo
  flags/                     language flags (flag-icons, MIT)
  css/style.css              Material 3 styling, theming and responsive layout
  js/theme.js                light / dark toggle
  js/i18n.js                 en-GB and zh-HK strings and font loading
  js/app.js                  UI wiring, gradient editor and downloads
  js/qr-render.js            QR geometry plus the SVG, canvas and EPS exporters
  js/vendor/qrcode.js        qrcode-generator 2.0.4 (MIT, Kazuhiko Arase)
```

Built on [Material Design Lite](https://github.com/google/material-design-lite) with [Material Symbols](https://github.com/google/material-design-icons), [Outfit](https://fonts.google.com/specimen/Outfit), [Zev Hei TC](https://github.com/chiron-fonts/zev-hei-tc) and [Noto Sans HK](https://fonts.google.com/noto/specimen/Noto+Sans+HK).

## Running locally

Open `index.html` through any static server, for example:

```
python -m http.server 8000
```

## Issues

[Report or suggest an issue](https://github.com/404stud1o/QR_Generator/issues)

© 2026, 404 Studio.
