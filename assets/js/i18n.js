/* Language support: British English (en-GB) and Traditional Chinese, Hong Kong (zh-HK).
   Loaded in <head> so the page language and fonts are set before first paint. */
(function (global) {
  'use strict';

  const LANGS = ['en-GB', 'zh-HK', 'ja-JP'];

  const FONT_LINKS = {
    'zh-HK': [
      'https://cdn.jsdelivr.net/npm/@chiron-fonts/zev-hei-tc-webfont@0.0.8/css/zevheitc_n.css',
      'https://fonts.googleapis.com/css2?family=Noto+Sans+HK:wght@300;400;500;700&display=swap'
    ],
    'ja-JP': [
      'https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@300;400;500;700&display=swap'
    ]
  };

  const STRINGS = {
    'en-GB': {
      'doc.title': 'QR Code Generator | 404 Studio',
      'doc.description': 'Free QR code generator with custom dot and marker styles, colours, gradients and logos. Download as PNG, JPG, SVG or EPS. Everything runs in your browser.',
      'lang.menu': 'Language',
      'lang.short': 'EN',
      'header.title': 'QR Code Generator',
      'header.note': 'Runs Entirely in Your Browser',

      'preview.aria': 'QR code preview',
      'preview.empty': 'Enter a link to generate a QR code',
      'preview.tooLong': 'That is too long to fit in a QR code. Try a shorter link.',

      'download.size': 'Image Size',
      'download.px': '{size} × {size} px',
      'download.jpgHint': 'JPG can\'t be transparent, so a white background is used for JPG downloads.',
      'download.vectorHint': 'SVG and EPS are vector files, so the image size only applies to PNG and JPG.',

      'link.heading': 'Link',
      'link.label': 'URL or Text',
      'link.clear': 'Clear the Link',
      'link.hint': 'The QR code updates as you type. Your style, colour and logo settings stay as they are.',

      'style.heading': 'Style',
      'style.dots': 'Dots',
      'style.border': 'Marker Border',
      'style.centre': 'Marker Centre',
      'shape.square': 'Square',
      'shape.dots': 'Dots',
      'shape.rounded': 'Rounded',
      'shape.roundedSquare': 'Rounded Square',
      'shape.circle': 'Circle',

      'colour.heading': 'Colours',
      'colour.background': 'Background',
      'colour.backgroundLabel': 'Background (Hex or RGB)',
      'colour.error': 'Use #RRGGBB or rgb(r, g, b)',
      'colour.transparent': 'Transparent Background',
      'colour.qr': 'QR Code Colour',
      'colour.separate': 'Separate Colours',
      'colour.gradient': 'Gradient',
      'colour.gradientType': 'Gradient Type',
      'colour.linear': 'Linear',
      'colour.radial': 'Radial',
      'colour.dots': 'Dots',
      'colour.border': 'Marker Border',
      'colour.centre': 'Marker Centre',
      'colour.reverse': 'Reverse',
      'colour.stops': 'Colour Stops',
      'colour.addStop': 'Add a Colour',
      'colour.removeStop': 'Remove This Colour',
      'colour.position': 'Position',
      'colour.colour': 'Colour',
      'colour.stopName': 'Stop {n}',
      'colour.stopLabel': 'Colour Stop {n} at {pos}%',
      'colour.trackTitle': 'Click to Add a Colour',
      'colour.stopHint': 'Click the bar to add a colour, drag a stop to move it, or type an exact position below.',
      'colour.angle': 'Angle',
      'colour.picker': '{name} Colour Picker',
      'colour.contrast': 'Low contrast between the code and the background can stop phones from scanning it.',

      'logo.heading': 'Logo',
      'logo.shape': 'Logo Shape',
      'logo.upload': 'Upload Logo',
      'logo.replace': 'Replace Logo',
      'logo.remove': 'Remove',
      'logo.size': 'Size',
      'logo.privacy': 'Your logo stays on this device. It is never uploaded or saved, and it is cleared when you close or reload the page.',
      'logo.notImage': 'That file isn\'t an image. Try a PNG, JPG, WebP or SVG.',
      'logo.openFailed': 'That image couldn\'t be opened.',

      'hero.title': 'Make a QR code that looks like yours',
      'hero.subtitle': 'Paste a link, pick a style and colours, add your logo, then download it in the format you need.',
      'picker.close': 'Close',
      'picker.eyedropper': 'Pick a Colour from the Screen',
      'picker.sv': 'Saturation and Brightness',
      'picker.hue': 'Hue',
      'picker.mode': 'Switch Between Hex and RGB',
      'theme.label': 'Dark Mode',
      'theme.toLight': 'Switch to Light Mode',
      'theme.toDark': 'Switch to Dark Mode',
      'meta.version': 'Version {version}',
      'meta.grid': '{n} × {n} Grid',
      'download.heading': 'Download',
      'download.format': 'Format',
      'download.button': 'Download {format}',
      'logo.drop': 'Drop an Image Here, or Choose a File',
      'logo.formats': 'PNG, JPG, WebP, GIF or SVG',
      'footer.logoAlt': '404 Studio logo',
      'footer.issue': 'Report or Suggest an Issue'
    },

    'zh-HK': {
      'doc.title': 'QR Code 生成器 | 404 Studio',
      'doc.description': '免費 QR Code 生成器，可自訂點陣及定位標記樣式、顏色、漸變色及標誌，並下載為 PNG、JPG、SVG 或 EPS。所有處理均在你的瀏覽器內進行。',
      'lang.menu': '語言',
      'lang.short': '繁',
      'header.title': 'QR Code 生成器',
      'header.note': '全部在你的瀏覽器內運行',

      'preview.aria': 'QR Code 預覽',
      'preview.empty': '輸入連結以產生 QR Code',
      'preview.tooLong': '內容太長，無法放入 QR Code。請嘗試較短的連結。',

      'download.size': '圖像尺寸',
      'download.px': '{size} × {size} 像素',
      'download.jpgHint': 'JPG 不支援透明背景，因此下載 JPG 時會使用白色背景。',
      'download.vectorHint': 'SVG 及 EPS 為向量檔案，圖像尺寸只適用於 PNG 及 JPG。',

      'link.heading': '連結',
      'link.label': '網址或文字',
      'link.clear': '清除連結',
      'link.hint': 'QR Code 會在你輸入時即時更新，樣式、顏色及標誌設定維持不變。',

      'style.heading': '樣式',
      'style.dots': '點陣',
      'style.border': '定位標記外框',
      'style.centre': '定位標記中心',
      'shape.square': '方形',
      'shape.dots': '圓點',
      'shape.rounded': '圓角',
      'shape.roundedSquare': '圓角方形',
      'shape.circle': '圓形',

      'colour.heading': '顏色',
      'colour.background': '背景',
      'colour.backgroundLabel': '背景（Hex 或 RGB）',
      'colour.error': '請使用 #RRGGBB 或 rgb(r, g, b)',
      'colour.transparent': '透明背景',
      'colour.qr': 'QR Code 顏色',
      'colour.separate': '分開設定顏色',
      'colour.gradient': '漸變色',
      'colour.gradientType': '漸變類型',
      'colour.linear': '線性',
      'colour.radial': '放射',
      'colour.dots': '點陣',
      'colour.border': '定位標記外框',
      'colour.centre': '定位標記中心',
      'colour.reverse': '反轉',
      'colour.stops': '色標',
      'colour.addStop': '新增顏色',
      'colour.removeStop': '移除此顏色',
      'colour.position': '位置',
      'colour.colour': '顏色',
      'colour.stopName': '色標 {n}',
      'colour.stopLabel': '色標 {n}，位置 {pos}%',
      'colour.trackTitle': '點擊以新增顏色',
      'colour.stopHint': '點擊漸變條可新增顏色，拖動色標可移動位置，亦可在下方輸入準確位置。',
      'colour.angle': '角度',
      'colour.picker': '{name}顏色選擇器',
      'colour.contrast': 'QR Code 與背景的對比度太低，手機可能無法掃描。',

      'logo.heading': '標誌',
      'logo.shape': '標誌形狀',
      'logo.upload': '上載標誌',
      'logo.replace': '更換標誌',
      'logo.remove': '移除',
      'logo.size': '大小',
      'logo.privacy': '你的標誌只會留在這部裝置上，不會被上載或儲存，關閉或重新載入頁面後便會清除。',
      'logo.notImage': '該檔案不是圖片，請嘗試 PNG、JPG、WebP 或 SVG。',
      'logo.openFailed': '無法開啟該圖片。',

      'hero.title': '製作屬於你風格的 QR Code',
      'hero.subtitle': '貼上連結，選擇樣式及顏色，加入你的標誌，然後以所需格式下載。',
      'picker.close': '關閉',
      'picker.eyedropper': '從螢幕選取顏色',
      'picker.sv': '飽和度及亮度',
      'picker.hue': '色相',
      'picker.mode': '切換 Hex 及 RGB',
      'theme.label': '深色模式',
      'theme.toLight': '切換至淺色模式',
      'theme.toDark': '切換至深色模式',
      'meta.version': '版本 {version}',
      'meta.grid': '{n} × {n} 網格',
      'download.heading': '下載',
      'download.format': '格式',
      'download.button': '下載 {format}',
      'logo.drop': '將圖片拖放到這裏，或選擇檔案',
      'logo.formats': 'PNG、JPG、WebP、GIF 或 SVG',
      'footer.logoAlt': '404 Studio 標誌',
      'footer.issue': '回報問題或提出建議'
    },
    'ja-JP': {
      'doc.title': 'QR コード生成ツール | 404 Studio',
      'doc.description': 'ドットや位置検出パターンのスタイル、色、グラデーション、ロゴを自由に設定できる無料の QR コード生成ツール。PNG、JPG、SVG、EPS でダウンロードできます。処理はすべてブラウザ内で行われます。',
      'lang.menu': '言語',
      'lang.short': '日',
      'header.title': 'QR コード生成ツール',
      'header.note': 'すべてブラウザ内で動作します',
      'preview.aria': 'QR コードのプレビュー',
      'preview.empty': 'リンクを入力すると QR コードが生成されます',
      'preview.tooLong': '内容が長すぎて QR コードに収まりません。短いリンクをお試しください。',
      'download.size': '画像サイズ',
      'download.px': '{size} × {size} px',
      'download.jpgHint': 'JPG は透明にできないため、JPG でダウンロードする場合は白い背景になります。',
      'download.vectorHint': 'SVG と EPS はベクター形式のため、画像サイズは PNG と JPG にのみ適用されます。',
      'link.heading': 'リンク',
      'link.label': 'URL またはテキスト',
      'link.clear': 'リンクを消去',
      'link.hint': '入力に合わせて QR コードが更新されます。スタイル、色、ロゴの設定はそのまま保たれます。',
      'style.heading': 'スタイル',
      'style.dots': 'ドット',
      'style.border': '位置検出パターンの枠',
      'style.centre': '位置検出パターンの中心',
      'shape.square': '四角',
      'shape.dots': 'ドット',
      'shape.rounded': '角丸',
      'shape.roundedSquare': '角丸四角',
      'shape.circle': '円',
      'colour.heading': '色',
      'colour.background': '背景',
      'colour.backgroundLabel': '背景（Hex または RGB）',
      'colour.error': '#RRGGBB または rgb(r, g, b) の形式で入力してください',
      'colour.transparent': '透明な背景',
      'colour.qr': 'QR コードの色',
      'colour.separate': '個別に設定',
      'colour.gradient': 'グラデーション',
      'colour.gradientType': 'グラデーションの種類',
      'colour.linear': '線形',
      'colour.radial': '放射状',
      'colour.dots': 'ドット',
      'colour.border': '位置検出パターンの枠',
      'colour.centre': '位置検出パターンの中心',
      'colour.reverse': '反転',
      'colour.stops': 'カラーストップ',
      'colour.addStop': '色を追加',
      'colour.removeStop': 'この色を削除',
      'colour.position': '位置',
      'colour.colour': '色',
      'colour.stopName': 'ストップ {n}',
      'colour.stopLabel': 'カラーストップ {n}（{pos}%）',
      'colour.trackTitle': 'クリックして色を追加',
      'colour.stopHint': 'バーをクリックすると色を追加でき、ストップをドラッグすると移動できます。下で正確な位置を入力することもできます。',
      'colour.angle': '角度',
      'colour.picker': '{name}のカラーピッカー',
      'colour.contrast': 'コードと背景のコントラストが低いと、スマートフォンで読み取れないことがあります。',
      'logo.heading': 'ロゴ',
      'logo.shape': 'ロゴの形',
      'logo.upload': 'ロゴをアップロード',
      'logo.replace': 'ロゴを変更',
      'logo.remove': '削除',
      'logo.size': 'サイズ',
      'logo.privacy': 'ロゴはこの端末内にのみ保持され、アップロードや保存はされません。ページを閉じるか再読み込みすると消去されます。',
      'logo.notImage': '画像ファイルではありません。PNG、JPG、WebP、SVG をお試しください。',
      'logo.openFailed': 'この画像を開けませんでした。',
      'hero.title': 'あなたらしい QR コードを作ろう',
      'hero.subtitle': 'リンクを貼り付けて、スタイルと色を選び、ロゴを加えたら、必要な形式でダウンロードできます。',
      'picker.close': '閉じる',
      'picker.eyedropper': '画面から色を取得',
      'picker.sv': '彩度と明るさ',
      'picker.hue': '色相',
      'picker.mode': 'Hex と RGB を切り替え',
      'theme.label': 'ダークモード',
      'theme.toLight': 'ライトモードに切り替え',
      'theme.toDark': 'ダークモードに切り替え',
      'meta.version': 'バージョン {version}',
      'meta.grid': '{n} × {n} グリッド',
      'download.heading': 'ダウンロード',
      'download.format': '形式',
      'download.button': '{format} をダウンロード',
      'logo.drop': 'ここに画像をドロップするか、ファイルを選択',
      'logo.formats': 'PNG、JPG、WebP、GIF、SVG',
      'footer.logoAlt': '404 Studio のロゴ',
      'footer.issue': '問題の報告・提案'
    }
  };

  function storageGet() {
    try {
      return localStorage.getItem('lang');
    } catch (err) {
      return null;
    }
  }

  function storageSet(lang) {
    try {
      localStorage.setItem('lang', lang);
    } catch (err) {
      // Storage unavailable; the choice still applies for this visit
    }
  }

  function detect() {
    const param = new URLSearchParams(location.search).get('lang');
    if (LANGS.indexOf(param) !== -1) {
      return param;
    }
    const saved = storageGet();
    if (LANGS.indexOf(saved) !== -1) {
      return saved;
    }
    const prefs = navigator.languages || [navigator.language || ''];
    for (const p of prefs) {
      const l = String(p).toLowerCase();
      if (l.indexOf('zh') === 0) {
        return 'zh-HK';
      }
      if (l.indexOf('ja') === 0) {
        return 'ja-JP';
      }
      if (l.indexOf('en') === 0) {
        return 'en-GB';
      }
    }
    return 'en-GB';
  }

  function loadFonts(lang) {
    (FONT_LINKS[lang] || []).forEach(function (href) {
      if (document.querySelector('link[href="' + href + '"]')) {
        return;
      }
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = href;
      document.head.appendChild(link);
    });
  }

  let current = detect();
  const listeners = [];

  function has(key) {
    return !!((STRINGS[current] && STRINGS[current][key]) || STRINGS['en-GB'][key]);
  }

  function t(key, vars) {
    let s = (STRINGS[current] && STRINGS[current][key]) || STRINGS['en-GB'][key] || key;
    if (vars) {
      Object.keys(vars).forEach(function (k) {
        s = s.split('{' + k + '}').join(vars[k]);
      });
    }
    return s;
  }

  function applyText(root) {
    const scope = root || document;
    scope.querySelectorAll('[data-i18n]').forEach(function (el) {
      if (has(el.dataset.i18n)) {
        el.textContent = t(el.dataset.i18n);
      }
    });
    scope.querySelectorAll('[data-i18n-attr]').forEach(function (el) {
      el.dataset.i18nAttr.split(';').forEach(function (pair) {
        const parts = pair.split(':');
        if (parts.length === 2 && has(parts[1].trim())) {
          el.setAttribute(parts[0].trim(), t(parts[1].trim()));
        }
      });
    });
    scope.querySelectorAll('[data-i18n-px]').forEach(function (el) {
      el.textContent = t('download.px', { size: el.dataset.i18nPx });
    });
    document.title = t('doc.title');
    const desc = document.querySelector('meta[name="description"]');
    if (desc) {
      desc.setAttribute('content', t('doc.description'));
    }
  }

  function set(lang) {
    if (LANGS.indexOf(lang) === -1) {
      return;
    }
    current = lang;
    storageSet(lang);
    document.documentElement.lang = lang;
    loadFonts(lang);
    applyText();
    listeners.forEach(function (fn) {
      fn(lang);
    });
  }

  // Before first paint: set the page language and start loading its fonts
  document.documentElement.lang = current;
  loadFonts(current);

  global.I18N = {
    langs: LANGS,
    get lang() {
      return current;
    },
    t: t,
    set: set,
    apply: applyText,
    onChange: function (fn) {
      listeners.push(fn);
    }
  };
})(window);
