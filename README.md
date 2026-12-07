# QR Code Generator

A styled QR code generator that runs entirely in the browser, hosted on GitHub Pages.

## Features

- **Live link editing**: the QR code regenerates as you type, and your style, colour and logo settings stay as they are.
- **Styles**: three dot styles (square, dots, rounded), square or rounded-square marker borders, square or circle marker centres, and a QR code size slider (10% to 100% of the image).
- **Colours**: hex / RGB colour pickers, a background colour or a transparent background, and either separate colours for the dots, marker borders and marker centres, or one linear / radial gradient across the whole code.
- **Multi-stop gradients**: a Figma-style gradient editor. Click the bar to add colours, drag stops to move them, or type exact positions in %. Add as many colours as you like.
- **Logo**: upload or drag in a square or circular logo. It is kept in memory only and is never uploaded or saved. Error correction is raised automatically while a logo is in place so the code still scans.
- **Downloads**: PNG (128 to 4096 px, transparency supported), JPG, SVG and EPS (PostScript Level 3, vector, with gradients and the logo embedded).
- **Languages**: British English (en-GB), Traditional Chinese, Hong Kong (zh-HK) and Japanese (ja-JP), chosen from the flagged menu in the app bar. English uses Outfit, Chinese uses Zev Hei TC with Noto Sans HK as a fallback, and Japanese uses Noto Sans JP.
- **Theme**: orange from the 404 Studio logo; follows the system light / dark setting, with a sun / moon switch in the app bar.
- **Colour picker**: a Figma-style picker (saturation / brightness, hue, eyedropper where supported, and Hex, RGB, HSL or CMYK fields) for every colour, including gradient stops.
- **Installable**: add it to the home screen on iPhone, iPad or Android and it runs as an app, offline included. On iPhone and iPad, downloads open the share sheet so you can save to Photos or Files.
- Responsive layout for desktop, tablet and mobile.

## Project structure

```
index.html
manifest.webmanifest         web app manifest
sw.js                        service worker (offline copy)
assets/
  logo_v2_1x1_circled.png    favicon, header and footer logo
  flags/                     language flags (flag-icons, MIT)
  icons/                     home-screen app icons
  css/style.css              Material 3 styling, theming and responsive layout
  js/theme.js                light / dark toggle
  js/i18n.js                 en-GB, zh-HK and ja-JP strings and font loading
  js/app.js                  UI wiring, gradient editor and downloads
  js/color-picker.js         Figma-style colour picker
  js/qr-render.js            QR geometry plus the SVG, canvas and EPS exporters
  js/vendor/qrcode.js        qrcode-generator 2.0.4 (MIT, Kazuhiko Arase)
```

Built on [Material Design Lite](https://github.com/google/material-design-lite) with [Material Symbols](https://github.com/google/material-design-icons), [Outfit](https://fonts.google.com/specimen/Outfit), [Zev Hei TC](https://github.com/chiron-fonts/zev-hei-tc), [Noto Sans HK](https://fonts.google.com/noto/specimen/Noto+Sans+HK) and [Noto Sans JP](https://fonts.google.com/noto/specimen/Noto+Sans+JP).

## Running locally

Open `index.html` through any static server, for example:

```
python -m http.server 8000
```

## Issues

[Report or suggest an issue](https://github.com/404stud1o/QR_Generator/issues)

© 2026, 404 Studio.
