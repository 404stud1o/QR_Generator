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
      'style.size': 'QR Code Size',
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
      'logo.removeLogo': 'Remove Logo',
      'logo.size': 'Size',
      'logo.privacy': 'Your logo stays on this device. It is never uploaded or saved, and it is cleared when you close or reload the page.',
      'logo.notImage': 'That file isn\'t an image. Try a PNG, JPG, WEBP or SVG.',
      'logo.openFailed': 'That image couldn\'t be opened.',

      'hero.title': 'Make a QR code that looks like yours',
      'hero.subtitle': 'Paste a link, pick a style and colours, add your logo, then download it in the format you need.',
      'picker.close': 'Close',
      'picker.eyedropper': 'Pick a Colour from the Screen',
      'picker.sv': 'Saturation and Brightness',
      'picker.hue': 'Hue',
      'picker.mode': 'Colour Format',
      'theme.label': 'Dark Mode',
      'theme.toLight': 'Switch to Light Mode',
      'theme.toDark': 'Switch to Dark Mode',
      'meta.version': 'Version {version}',
      'meta.grid': '{n} × {n} Grid',
      'download.heading': 'Download',
      'download.format': 'Format',
      'download.button': 'Download {format}',
      'logo.drop': 'Drop an Image Here, or Choose a File',
      'logo.formats': 'PNG, JPG, WEBP, GIF or SVG',
      'footer.logoAlt': '404 Studio logo',
      'footer.repo': 'View on GitHub',
      'footer.issue': 'Report or Suggest an Issue'
    },

    'zh-HK': {
      'doc.title': '二維碼生成器 | 404 Studio',
      'doc.description': '免費二維碼生成器，可自訂點陣及定位標記樣式、顏色、漸變色及標誌，並下載為 PNG、JPG、SVG 或 EPS。所有處理均在你的瀏覽器內進行。',
      'lang.menu': '語言',
      'lang.short': '繁',
      'header.title': '二維碼生成器',
      'header.note': '全部在你的瀏覽器內運行',

      'preview.aria': '二維碼預覽',
      'preview.empty': '輸入連結以生成二維碼',
      'preview.tooLong': '內容太長，無法放入二維碼。請嘗試較短的連結。',

      'download.size': '圖像尺寸',
      'download.px': '{size} × {size} 像素',
      'download.jpgHint': 'JPG 不支援透明背景，因此下載 JPG 時會使用白色背景。',
      'download.vectorHint': 'SVG 及 EPS 為向量檔案，圖像尺寸只適用於 PNG 及 JPG。',

      'link.heading': '連結',
      'link.label': '網址或文字',
      'link.clear': '清除連結',
      'link.hint': '二維碼會在你輸入時即時更新，樣式、顏色及標誌設定維持不變。',

      'style.heading': '樣式',
      'style.dots': '點陣',
      'style.border': '定位標記外框',
      'style.centre': '定位標記中心',
      'style.size': '二維碼大小',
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
      'colour.qr': '二維碼顏色',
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
      'colour.contrast': '二維碼與背景的對比度太低，手機可能無法掃描。',

      'logo.heading': '標誌',
      'logo.shape': '標誌形狀',
      'logo.upload': '上載標誌',
      'logo.replace': '更換標誌',
      'logo.remove': '移除',
      'logo.removeLogo': '移除標誌',
      'logo.size': '大小',
      'logo.privacy': '你的標誌只會留在這部裝置上，不會被上載或儲存，關閉或重新載入頁面後便會清除。',
      'logo.notImage': '該檔案不是圖片，請嘗試 PNG、JPG、WEBP 或 SVG。',
      'logo.openFailed': '無法開啟該圖片。',

      'hero.title': '製作屬於你風格的 QR Code',
      'hero.subtitle': '貼上連結，選擇樣式及顏色，加入你的標誌，然後以所需格式下載。',
      'picker.close': '關閉',
      'picker.eyedropper': '從螢幕選取顏色',
      'picker.sv': '飽和度及亮度',
      'picker.hue': '色相',
      'picker.mode': '顏色格式',
      'theme.label': '深色模式',
      'theme.toLight': '切換至淺色模式',
      'theme.toDark': '切換至深色模式',
      'meta.version': '版本 {version}',
      'meta.grid': '{n} × {n} 網格',
      'download.heading': '下載',
      'download.format': '格式',
      'download.button': '下載 {format}',
      'logo.drop': '將圖片拖放到這裏，或選擇檔案',
      'logo.formats': 'PNG、JPG、WEBP、GIF 或 SVG',
      'footer.logoAlt': '404 Studio 標誌',
      'footer.repo': '在 GitHub 查看',
      'footer.issue': '回報問題或提出建議'
    },
    'ja-JP': {
      'doc.title': 'QR\u00A0コード作成ツール | 404 Studio',
      'doc.description': 'ドットや位置検出パターンのスタイル、色、グラデーション、ロゴを自由に設定できる無料の QR\u00A0コード作成ツール。PNG、JPG、SVG、EPS でダウンロードできます。処理はすべてブラウザ内で行われます。',
      'lang.menu': '言語',
      'lang.short': '日',
      'header.title': 'QR\u00A0コード作成',
      'header.note': 'すべて\u200Bブラウザ内で\u200B動作します',
      'preview.aria': 'QR\u00A0コードの\u200Bプレビュー',
      'preview.empty': 'リンクを\u200B入力すると\u200B QR\u00A0コードが\u200B生成されます',
      'preview.tooLong': '内容が\u200B長すぎて\u200B QR\u00A0コードに\u200B収まりません。\u200B短いリンクを\u200Bお試しください。',
      'download.size': '画像サイズ',
      'download.px': '{size} × {size} px',
      'download.jpgHint': 'JPG は\u200B透明に\u200Bできないため、\u200BJPG で\u200Bダウンロードする\u200B場合は\u200B白い\u200B背景に\u200Bなります。',
      'download.vectorHint': 'SVG と\u200B EPS は\u200Bベクター形式の\u200Bため、\u200B画像サイズは\u200B PNG と\u200B JPG にのみ\u200B適用されます。',
      'link.heading': 'リンク',
      'link.label': 'URL または\u200Bテキスト',
      'link.clear': 'リンクを\u200B消去',
      'link.hint': '入力に\u200B合わせて\u200B QR\u00A0コードが\u200B更新されます。\u200Bスタイル、\u200B色、\u200Bロゴの\u200B設定は\u200Bそのまま\u200B保たれます。',
      'style.heading': 'スタイル',
      'style.dots': 'ドット',
      'style.border': '位置検出パターンの\u200B枠',
      'style.centre': '位置検出パターンの\u200B中心',
      'style.size': 'QR\u00A0コードの\u200Bサイズ',
      'shape.square': '四角',
      'shape.dots': 'ドット',
      'shape.rounded': '角丸',
      'shape.roundedSquare': '角丸四角',
      'shape.circle': '円',
      'colour.heading': '色',
      'colour.background': '背景',
      'colour.backgroundLabel': '背景\u200B（Hex または\u200B RGB）',
      'colour.error': '#RRGGBB または\u200B rgb(r, g, b) の\u200B形式で\u200B入力してください',
      'colour.transparent': '透明な\u200B背景',
      'colour.qr': 'QR\u00A0コードの\u200B色',
      'colour.separate': '個別に\u200B設定',
      'colour.gradient': 'グラデーション',
      'colour.gradientType': 'グラデーションの\u200B種類',
      'colour.linear': '線形',
      'colour.radial': '放射状',
      'colour.dots': 'ドット',
      'colour.border': '位置検出パターンの\u200B枠',
      'colour.centre': '位置検出パターンの\u200B中心',
      'colour.reverse': '反転',
      'colour.stops': 'カラーストップ',
      'colour.addStop': '色を\u200B追加',
      'colour.removeStop': 'この\u200B色を\u200B削除',
      'colour.position': '位置',
      'colour.colour': '色',
      'colour.stopName': 'ストップ {n}',
      'colour.stopLabel': 'カラーストップ {n}\u200B（{pos}%）',
      'colour.trackTitle': 'クリックして\u200B色を\u200B追加',
      'colour.stopHint': 'バーを\u200Bクリックすると\u200B色を\u200B追加でき、\u200Bストップを\u200Bドラッグすると\u200B移動できます。\u200B下で\u200B正確な\u200B位置を\u200B入力する\u200Bこともできます。',
      'colour.angle': '角度',
      'colour.picker': '{name}の\u200Bカラーピッカー',
      'colour.contrast': 'コードと\u200B背景の\u200Bコントラストが\u200B低いと、\u200Bスマートフォンで\u200B読み取れない\u200Bことがあります。',
      'logo.heading': 'ロゴ',
      'logo.shape': 'ロゴの\u200B形',
      'logo.upload': 'ロゴを\u200Bアップロード',
      'logo.replace': 'ロゴを\u200B変更',
      'logo.remove': '削除',
      'logo.removeLogo': 'ロゴを\u200B削除',
      'logo.size': 'サイズ',
      'logo.privacy': 'ロゴは\u200Bこの\u200B端末内にのみ\u200B保持され、\u200Bアップロードや\u200B保存は\u200Bされません。\u200Bページを\u200B閉じるか\u200B再読み込みすると\u200B消去されます。',
      'logo.notImage': '画像ファイルではありません。\u200BPNG、\u200BJPG、\u200BWEBP、\u200BSVG を\u200Bお試しください。',
      'logo.openFailed': 'この\u200B画像を\u200B開けませんでした。',
      'hero.title': 'あなたらしい\u200B QR\u00A0コードを\u200B作ろう',
      'hero.subtitle': 'リンクを\u200B貼り付けて、\u200Bスタイルと\u200B色を\u200B選び、\u200Bロゴを\u200B加えたら、\u200B必要な\u200B形式で\u200Bダウンロードできます。',
      'picker.close': '閉じる',
      'picker.eyedropper': '画面から\u200B色を\u200B取得',
      'picker.sv': '彩度と\u200B明るさ',
      'picker.hue': '色相',
      'picker.mode': 'カラー\u200B形式',
      'theme.label': 'ダークモード',
      'theme.toLight': 'ライトモードに\u200B切り替え',
      'theme.toDark': 'ダークモードに\u200B切り替え',
      'meta.version': 'バージョン {version}',
      'meta.grid': '{n} × {n} グリッド',
      'download.heading': 'ダウンロード',
      'download.format': '形式',
      'download.button': '{format} を\u200Bダウンロード',
      'logo.drop': 'ここに\u200B画像を\u200Bドロップするか、\u200Bファイルを\u200B選択',
      'logo.formats': 'PNG、JPG、WEBP、GIF、SVG',
      'footer.logoAlt': '404 Studio の\u200Bロゴ',
      'footer.repo': 'GitHub\u00A0で\u200B見る',
      'footer.issue': '問題の\u200B報告・提案'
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

  // Japanese strings carry zero-width spaces at phrase boundaries (from BudouX) so lines only break between phrases
  function plain(text) {
    return text.replace(/\u200B/g, '').replace(/\u00A0/g, ' ');
  }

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
          el.setAttribute(parts[0].trim(), plain(t(parts[1].trim())));
        }
      });
    });
    scope.querySelectorAll('[data-i18n-px]').forEach(function (el) {
      el.textContent = t('download.px', { size: el.dataset.i18nPx });
    });
    document.title = plain(t('doc.title'));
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
    plain: plain,
    set: set,
    apply: applyText,
    onChange: function (fn) {
      listeners.push(fn);
    }
  };
})(window);
