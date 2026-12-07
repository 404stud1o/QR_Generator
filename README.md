# QR Code Generator

A styled QR code generator that runs entirely in the browser, hosted on GitHub Pages.

## Features

- **Live link editing**: the QR code regenerates as you type, and your style, colour and logo settings stay as they are.
- **Styles**: three dot styles (square, dots, rounded), square or rounded-square marker borders, and square or circle marker centres.
- **Colours**: hex / RGB colour pickers, a background colour or a transparent background, and either separate colours for the dots, marker borders and marker centres or one linear / radial gradient across the whole code.
- **Logo**: upload a square or circular logo. It is kept in memory only and is never uploaded or saved. Error correction is raised to level H while a logo is in place so the code still scans.
- **Downloads**: PNG (512 to 4096 px, transparency supported), JPG, SVG and EPS (PostScript Level 3, vector, with gradients and the logo embedded).
- Automatic light / dark theme that follows your system setting.

## Project structure

```
index.html
assets/
  logo_v2_1x1_circled.png    favicon and footer logo
  css/style.css              layout and light / dark theming
  js/app.js                  UI wiring
  js/qr-render.js            QR geometry plus the SVG, canvas and EPS exporters
  js/vendor/qrcode.js        qrcode-generator 2.0.4 (MIT, Kazuhiko Arase)
```

The UI uses [Material Design Lite](https://github.com/google/material-design-lite) and [Material Icons](https://github.com/google/material-design-icons).

## Running locally

Open `index.html` through any static server, for example:

```
python -m http.server 8000
```

## Issues

[Report or suggest an issue](https://github.com/404stud1o/QR_Generator/issues)

© 2026, 404 Studio.
