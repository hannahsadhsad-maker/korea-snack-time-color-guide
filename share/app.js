/* ==========================================================================
   Korea Snack Time — Share Your Snack! v10 Share Card Studio
   100% client-side: the uploaded photo never leaves the browser.

   Layers drawn on one canvas (preview === export, 1080px wide):
     1. photo-frame background illustration (Pocha Night / K-Tray × 4:5, 1:1, 9:16)
     2. user photo (zoom · pan · rotate · tilt · Fit/Fill — aspect ratio never distorted)
     3. photo corner tabs
     4. optional food badge (50-page dropdown)
     5. brand header  — Share Your Snack! / KOREA SNACK TIME + approved moari & heeheemon PNGs
     6. brand footer  — Colored by @name (hidden when empty) / #KoreaSnackTime #moari #heeheemon / handles
     7. user-placed digital stickers (never auto-inserted)
   ========================================================================== */
(function () {
  'use strict';

  /* ---------------------------------------------------------------- data */
  var DATA = (window.KOREA_SNACK_TIME_DATA && window.KOREA_SNACK_TIME_DATA.items) || [];
  var itemById = {};
  DATA.forEach(function (it) { itemById[it.id] = it; });

  var HASHTAG_LINE = '#KoreaSnackTime #moari #heeheemon #KoreanFoodColoring #MyKoreaTime @moaristory @heeheemonstory';
  var CARD_HASHTAGS = '#KoreaSnackTime #moari #heeheemon';
  var HANDLES_TEXT = '@moaristory  ·  @heeheemonstory';
  var SHARE_TITLE = 'Korea Snack Time — Share Your Snack!';

  var F_FRED = '"Fredoka", "Jua", "Gowun Dodum", sans-serif';
  var F_JUA = '"Jua", "Gowun Dodum", sans-serif';
  var F_BODY = '"Gowun Dodum", sans-serif';

  var RATIOS = {
    '4:5': { key: '4:5', w: 1080, h: 1350, short: '4:5', name: 'Portrait' },
    '1:1': { key: '1:1', w: 1080, h: 1080, short: '1:1', name: 'Square' },
    '9:16': { key: '9:16', w: 1080, h: 1920, short: '9:16', name: 'Story' }
  };
  var RATIO_ORDER = ['4:5', '1:1', '9:16'];

  var PAPER_INK = '#3F2A1E';
  var CORNER_TABS = ['#E8552F', '#F7C63F', '#2E9C86', '#F29AB0'];

  /* Frame registry — add future seasonal frames here (or via SEASONAL_ROADMAP).
     window: photo window measured from the frame art, as fractions of the canvas.
     headerBand / footerTop: plain areas of the artwork reserved for text. */
  var FRAME_REGISTRY = [
    {
      id: 'pocha-night',
      name: 'Pocha Night',
      tagline: 'Seoul night stall · lanterns, red stools & fish cake steam',
      thumb: './assets/thumbs/pocha-night-thumb.webp',
      headerCap: 1.06,
      defaultMode: 'fill',
      palette: {
        compact: true,
        sub: '#F7C63F', title: '#FFF8EC', line: '#F4B942',
        textShadow: 'rgba(24, 7, 5, 0.62)',
        artist: '#FBE9D0', hashtag: '#F7C63F', handles: '#FBE9D0',
        badgeBg: '#FFF6E3', badgeLine: '#3F2A1E'
      },
      layout: {
        '4:5': { bg: './assets/frames/pocha-night-4x5.webp', window: { x: 0.2145, y: 0.2080, w: 0.5709, h: 0.5946 }, headerBand: 0.2080, footerTop: 0.8026, windowRadius: 0.036 },
        '1:1': { bg: './assets/frames/pocha-night-1x1.webp', window: { x: 0.2539, y: 0.2031, w: 0.4932, h: 0.5947 }, headerBand: 0.2031, footerTop: 0.7978, windowRadius: 0.036 },
        '9:16': { bg: './assets/frames/pocha-night-9x16.webp', window: { x: 0.2156, y: 0.2597, w: 0.5688, h: 0.4807 }, headerBand: 0.2597, footerTop: 0.7404, windowRadius: 0.036 }
      }
    },
    {
      id: 'k-tray',
      name: 'K-Tray',
      tagline: 'School lunch tray · gimbap, kimchi & danmuji on gingham',
      thumb: './assets/thumbs/k-tray-thumb.webp',
      headerCap: 0.94,
      defaultMode: 'fit',
      palette: {
        compact: false,
        sub: '#8A1F1F', title: '#8A1F1F', line: '#4E9A57',
        textShadow: null,
        artist: '#3F2A1E', hashtag: '#8A1F1F', handles: '#3F2A1E',
        badgeBg: '#FFFDF7', badgeLine: '#3F2A1E'
      },
      layout: {
        '4:5': { bg: './assets/frames/k-tray-4x5.webp', window: { x: 0.1810, y: 0.4277, w: 0.6380, h: 0.3536 }, headerBand: 0.172, footerTop: 0.832, windowRadius: 0.05 },
        '1:1': { bg: './assets/frames/k-tray-1x1.webp', window: { x: 0.1914, y: 0.4287, w: 0.6162, h: 0.3467 }, headerBand: 0.164, footerTop: 0.85, windowRadius: 0.05 },
        '9:16': { bg: './assets/frames/k-tray-9x16.webp', window: { x: 0.1812, y: 0.4494, w: 0.6376, h: 0.2485 }, headerBand: 0.262, footerTop: 0.735, windowRadius: 0.05 }
      }
    }
  ];

  /* Future seasonal frames — structure ready, art to be produced per season. */
  var SEASONAL_ROADMAP = [
    { id: 'spring-picnic', name: 'Spring Picnic', season: 'Spring' },
    { id: 'summer-bingsu', name: 'Summer Bingsu', season: 'Summer' },
    { id: 'autumn-snack', name: 'Autumn Snack', season: 'Autumn' },
    { id: 'winter-street-food', name: 'Winter Street Food', season: 'Winter' }
  ];

  /* Completion-screen themes — "Snack Captured!" (6 random themes, never the same twice in a row).
     Each theme: illustration WebP (cropped from Hanna's 2026-12-22 design sheet, characters + food only —
     all text and buttons are real HTML/CSS) + eyedropper-sampled colours. See assets/completion/themes.json. */
  var COMPLETION_THEMES = [
    { id: 'tteokbokki-party', name: 'Tteokbokki Party', ko: '떡볶이 파티',
      src: './assets/completion/tteokbokki-party.webp', w: 426, h: 235,
      alt: 'moari and heeheemon cheering with tteokbokki and rice cakes',
      colors: { bg: '#FCE9D5', border: '#AC6045', accent: '#D04E2F', title: '#D04E2F', label: '#582819', ink: '#432318', slogan: '#44271B', btnBg: '#E35731', btnBorder: '#591603', btnText: '#FFF4EA', secondaryBg: '#FBE0B9', secondaryBorder: '#591E05', secondaryText: '#6B3117', btnRim: '#FBA07E', btnInline: '#B23F1D', btnShelf: '#C94E2B' },
      buttons: { save: { src: './assets/completion/buttons/tteokbokki-party-save.webp', w: 90, h: 52 }, make: { src: './assets/completion/buttons/tteokbokki-party-make.webp', w: 108, h: 43 } } },
    { id: 'gimbap-picnic', name: 'Gimbap Picnic', ko: '김밥 피크닉',
      src: './assets/completion/gimbap-picnic.webp', w: 425, h: 231,
      alt: 'moari and heeheemon sharing a plate of gimbap',
      colors: { bg: '#F2F4DA', border: '#6E8A4C', accent: '#547F2C', title: '#547F2C', label: '#412B1D', ink: '#32291A', slogan: '#362D1B', btnBg: '#768C56', btnBorder: '#2A2717', btnText: '#F7FAE8', secondaryBg: '#FBE8C5', secondaryBorder: '#3C2814', secondaryText: '#63301C', btnRim: '#EDE4DC', btnInline: '#6F6853', btnShelf: '#8E867C' },
      buttons: { save: { src: './assets/completion/buttons/gimbap-picnic-save.webp', w: 83, h: 50 }, make: { src: './assets/completion/buttons/gimbap-picnic-make.webp', w: 97, h: 62 } } },
    { id: 'bungeoppang-cheers', name: 'Bungeoppang Cheers', ko: '붕어빵 건배',
      src: './assets/completion/bungeoppang-cheers.webp', w: 426, h: 224,
      alt: 'moari and heeheemon toasting with bungeoppang fish bread',
      colors: { bg: '#FCF0CB', border: '#A57E32', accent: '#A76916', title: '#A76916', label: '#572815', ink: '#452814', slogan: '#492915', btnBg: '#B86E2D', btnBorder: '#531A00', btnText: '#FFF7E9', secondaryBg: '#FBE6BF', secondaryBorder: '#4F1A03', secondaryText: '#6A2F17', btnRim: '#FDCD86', btnInline: '#9B5518', btnShelf: '#A9652A' },
      buttons: { save: { src: './assets/completion/buttons/bungeoppang-cheers-save.webp', w: 86, h: 49 }, make: { src: './assets/completion/buttons/bungeoppang-cheers-make.webp', w: 78, h: 45 } } },
    { id: 'mango-bingsu-date', name: 'Mango Bingsu Date', ko: '망고빙수 데이트',
      src: './assets/completion/mango-bingsu-date.webp', w: 425, h: 230,
      alt: 'moari and heeheemon sharing a bowl of mango bingsu',
      colors: { bg: '#FCE9DF', border: '#BE885A', accent: '#CE491F', title: '#CE491F', label: '#5F2119', ink: '#2E1C19', slogan: '#44221E', btnBg: '#E89215', btnBorder: '#561500', btnText: '#FFF9E7', secondaryBg: '#FCE1BE', secondaryBorder: '#5C1F06', secondaryText: '#6C2C14', btnRim: '#FFDC7E', btnInline: '#CD8A12', btnShelf: '#C97F0D' },
      buttons: { save: { src: './assets/completion/buttons/mango-bingsu-date-save.webp', w: 92, h: 84 }, make: { src: './assets/completion/buttons/mango-bingsu-date-make.webp', w: 106, h: 52 } } },
    { id: 'happy-kfood-tray', name: 'Happy K-Food Tray', ko: '해피 K푸드 트레이',
      src: './assets/completion/happy-kfood-tray.webp', w: 425, h: 227,
      alt: 'moari and heeheemon with a tray of banana milk, gimbap and dumplings',
      colors: { bg: '#F4E2FA', border: '#A07FAB', accent: '#7E407B', title: '#7E407B', label: '#472235', ink: '#2B1722', slogan: '#39222E', btnBg: '#A26C97', btnBorder: '#3E141E', btnText: '#FEF4FD', secondaryBg: '#FCEFD6', secondaryBorder: '#4E1D16', secondaryText: '#632F22', btnRim: '#F2CDE8', btnInline: '#93547F', btnShelf: '#8F5E82', btnWell: '#F3E0E4' },
      buttons: { save: { src: './assets/completion/buttons/happy-kfood-tray-save.webp', w: 125, h: 68 }, make: { src: './assets/completion/buttons/happy-kfood-tray-make.webp', w: 80, h: 45 } } },
    { id: 'snack-photo-time', name: 'Snack Photo Time', ko: '스낵 포토 타임',
      src: './assets/completion/snack-photo-time.webp', w: 424, h: 223,
      alt: 'moari and heeheemon taking a snack photo with a camera and a photo card',
      colors: { bg: '#E5F4E7', border: '#679280', accent: '#1A654D', title: '#1A654D', label: '#1A291F', ink: '#1E1D16', slogan: '#312721', btnBg: '#3A796E', btnBorder: '#263A2E', btnText: '#F3F9F5', secondaryBg: '#FCEFD5', secondaryBorder: '#46190B', secondaryText: '#642E1A', btnRim: '#A7E3D2', btnInline: '#1E6B5C', btnShelf: '#2C7163' },
      buttons: { save: { src: './assets/completion/buttons/snack-photo-time-save.webp', w: 96, h: 75 }, make: { src: './assets/completion/buttons/snack-photo-time-make.webp', w: 88, h: 74 } } }
  ];
  var completionThemeMap = {};
  COMPLETION_THEMES.forEach(function (t) { completionThemeMap[t.id] = t; });
  var COMPLETION_STORAGE_KEY = 'kst-share-card-completion-theme';

  /* Digital stickers — every file is a transparent PNG→WebP.
     defaultScale = sticker width as a fraction of the card width. */
  var STICKERS = [
    { id: 'char-moari', cat: 'characters', label: 'moari', src: './assets/stickers/char-moari.webp', defaultScale: 0.30 },
    { id: 'char-heeheemon', cat: 'characters', label: 'heeheemon', src: './assets/stickers/char-heeheemon.webp', defaultScale: 0.30 },

    { id: 'kfood-tteokbokki', cat: 'kfood', label: 'Tteokbokki', src: './assets/stickers/kfood-tteokbokki.webp', defaultScale: 0.26 },
    { id: 'kfood-gimbap', cat: 'kfood', label: 'Gimbap', src: './assets/stickers/kfood-gimbap.webp', defaultScale: 0.26 },
    { id: 'kfood-bungeoppang', cat: 'kfood', label: 'Bungeoppang', src: './assets/stickers/kfood-bungeoppang.webp', defaultScale: 0.26 },
    { id: 'kfood-ramyeon', cat: 'kfood', label: 'Ramyeon', src: './assets/stickers/kfood-ramyeon.webp', defaultScale: 0.24 },
    { id: 'kfood-bibimbap', cat: 'kfood', label: 'Bibimbap', src: './assets/stickers/kfood-bibimbap.webp', defaultScale: 0.25 },
    { id: 'kfood-chicken', cat: 'kfood', label: 'Chicken', src: './assets/stickers/kfood-chicken.webp', defaultScale: 0.26 },
    { id: 'kfood-dalgona', cat: 'kfood', label: 'Dalgona', src: './assets/stickers/kfood-dalgona.webp', defaultScale: 0.25 },
    { id: 'kfood-kimchi', cat: 'kfood', label: 'Kimchi', src: './assets/stickers/kfood-kimchi.webp', defaultScale: 0.25 },
    { id: 'kfood-mango-bingsu', cat: 'kfood', label: 'Mango Bingsu', src: './assets/stickers/kfood-mango-bingsu.webp', defaultScale: 0.23 },
    { id: 'kfood-tanghulu', cat: 'kfood', label: 'Tanghulu', src: './assets/stickers/kfood-tanghulu.webp', defaultScale: 0.20 },
    { id: 'kfood-banana-milk', cat: 'kfood', label: 'Banana Milk', src: './assets/stickers/kfood-banana-milk.webp', defaultScale: 0.22 },
    { id: 'kfood-eomuk', cat: 'kfood', label: 'Eomuk', src: './assets/stickers/kfood-eomuk.webp', defaultScale: 0.24 },

    { id: 'prop-chopsticks', cat: 'props', label: 'Chopsticks', src: './assets/stickers/prop-chopsticks.webp', defaultScale: 0.22 },
    { id: 'prop-tray', cat: 'props', label: 'K-Tray', src: './assets/stickers/prop-tray.webp', defaultScale: 0.24 },
    { id: 'prop-sauce-dish', cat: 'props', label: 'Sauce dish', src: './assets/stickers/prop-sauce-dish.webp', defaultScale: 0.22 },
    { id: 'prop-spoon', cat: 'props', label: 'Spoon', src: './assets/stickers/prop-spoon.webp', defaultScale: 0.17 },

    { id: 'deco-heart', cat: 'deco', label: 'Heart', src: './assets/stickers/deco-heart.webp', defaultScale: 0.15 },
    { id: 'deco-star', cat: 'deco', label: 'Star', src: './assets/stickers/deco-star.webp', defaultScale: 0.15 },
    { id: 'deco-flower', cat: 'deco', label: 'Flower', src: './assets/stickers/deco-flower.webp', defaultScale: 0.14 },
    { id: 'deco-sparkle', cat: 'deco', label: 'Sparkle', src: './assets/stickers/deco-sparkle.webp', defaultScale: 0.15 },
    { id: 'deco-joyburst', cat: 'deco', label: 'Joy lines', src: './assets/stickers/deco-joyburst.webp', defaultScale: 0.14 },
    { id: 'deco-twinkle', cat: 'deco', label: 'Twinkle', src: './assets/stickers/deco-twinkle.webp', defaultScale: 0.18 }
  ];
  var stickerById = {};
  STICKERS.forEach(function (s) { stickerById[s.id] = s; });

  /* --------------------------------------------------------------- state */
  var state = {
    frame: 'pocha-night',
    ratio: '4:5',
    foodId: '',
    artist: '',
    stampOn: true,
    stickers: [],          // { uid, id, x, y (0-1), scale (fraction of W), rot (deg) }
    selected: null,        // sticker uid
    activeCat: 'characters',
    photo: { img: null, name: '', zoom: 1, rot: 0, tilt: 0, panX: 0, panY: 0, mode: 'fill', modeTouched: false },
    completionTheme: ''    // id of the completion-screen theme currently shown
  };

  var assets = {
    frames: {},            // path -> HTMLImageElement
    brand: { moari: null, heeheemon: null },
    stickers: {},          // id -> { img, w, h }
    completion: {}         // theme id -> HTMLImageElement (preloaded)
  };

  var els = {};
  var uidSeq = 0;
  var rafId = 0;
  var toastTimer = 0;
  var copyResetTimer = 0;
  var drag = null;
  var lastExport = null;
  var fontsReady = false;
  var lastCompletionThemeId = null;   // memory copy of the last shown completion theme (never repeat)
  var saveFallbackFile = null;        // PNG File for "Share / Save Image" inside the in-app fallback modal

  /* ------------------------------------------------------------- helpers */
  function $(id) { return document.getElementById(id); }
  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  function normArtist(raw) {
    var s = String(raw || '').replace(/\s+/g, ' ').trim();
    if (!s) return '';
    if (!/\s/.test(s) && s.charAt(0) !== '@' && /^[A-Za-z0-9._]+$/.test(s)) s = '@' + s;
    s = s.replace(/@@+/g, '@');
    if (s.length > 28) s = s.slice(0, 28);
    return s;
  }
  function artistDisplay() { return normArtist(state.artist); }
  function getFrame(id) {
    for (var i = 0; i < FRAME_REGISTRY.length; i++) if (FRAME_REGISTRY[i].id === id) return FRAME_REGISTRY[i];
    return FRAME_REGISTRY[0];
  }
  function currentFrame() { return getFrame(state.frame); }
  function foodItem() { return state.foodId && itemById[state.foodId] ? itemById[state.foodId] : null; }
  function selectedSticker() {
    if (state.selected == null) return null;
    for (var i = 0; i < state.stickers.length; i++) if (state.stickers[i].uid === state.selected) return state.stickers[i];
    return null;
  }
  function stickerIndex(uid) {
    for (var i = 0; i < state.stickers.length; i++) if (state.stickers[i].uid === uid) return i;
    return -1;
  }

  function roundRectPath(ctx, x, y, w, h, r) {
    var rr = Math.max(0, Math.min(r, w / 2, h / 2));
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  }

  /* ------------------------------------------------------- window / photo */
  function currentWindow(ratioKey) {
    var frame = currentFrame();
    var lay = frame.layout[ratioKey || state.ratio];
    var R = RATIOS[ratioKey || state.ratio];
    var W = R.w, H = R.h;
    var inset = 0.004 * W;
    return {
      W: W, H: H,
      x: lay.window.x * W + inset,
      y: lay.window.y * H + inset,
      w: lay.window.w * W - 2 * inset,
      h: lay.window.h * H - 2 * inset,
      r: lay.windowRadius * W
    };
  }

  function photoMetrics() {
    var p = state.photo;
    if (!p.img) return null;
    var win = currentWindow(state.ratio);
    var rad = (p.rot + p.tilt) * Math.PI / 180;
    var c = Math.abs(Math.cos(rad)), s = Math.abs(Math.sin(rad));
    var iw = p.img.naturalWidth || p.img.width;
    var ih = p.img.naturalHeight || p.img.height;
    var rotW = iw * c + ih * s;
    var rotH = iw * s + ih * c;
    var base = p.mode === 'fill' ? Math.max(win.w / rotW, win.h / rotH) : Math.min(win.w / rotW, win.h / rotH);
    var sc = base * p.zoom;
    var maxX = p.mode === 'fill' ? Math.max(0, (rotW * sc - win.w) / 2) : win.w * 0.45;
    var maxY = p.mode === 'fill' ? Math.max(0, (rotH * sc - win.h) / 2) : win.h * 0.45;
    return { win: win, rad: rad, iw: iw, ih: ih, sc: sc, maxX: maxX, maxY: maxY, rotW: rotW, rotH: rotH };
  }

  function clampPan() {
    var m = photoMetrics();
    if (!m) return;
    state.photo.panX = clamp(state.photo.panX, -m.maxX, m.maxX);
    state.photo.panY = clamp(state.photo.panY, -m.maxY, m.maxY);
  }

  /* ------------------------------------------------------- drawing: photo */
  function drawPlaceholder(ctx, win) {
    ctx.save();
    roundRectPath(ctx, win.x, win.y, win.w, win.h, win.r);
    ctx.clip();
    ctx.fillStyle = '#FFF8EC';
    ctx.fillRect(win.x, win.y, win.w, win.h);
    var cx = win.x + win.w / 2, cy = win.y + win.h / 2;
    var s = Math.min(win.w, win.h);
    // dashed guide
    roundRectPath(ctx, win.x + s * 0.06, win.y + s * 0.06, win.w - s * 0.12, win.h - s * 0.12, win.r * 0.6);
    ctx.setLineDash([s * 0.035, s * 0.028]);
    ctx.lineWidth = Math.max(4, s * 0.012);
    ctx.strokeStyle = '#D8B991';
    ctx.stroke();
    ctx.setLineDash([]);
    // little picture icon
    var iw = s * 0.19;
    ctx.save();
    ctx.translate(cx, cy - s * 0.11);
    ctx.fillStyle = '#F3E3CB';
    roundRectPath(ctx, -iw, -iw * 0.8, iw * 2, iw * 1.6, iw * 0.22);
    ctx.fill();
    ctx.fillStyle = '#F7C63F';
    ctx.beginPath(); ctx.arc(-iw * 0.38, -iw * 0.3, iw * 0.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#BFE3D6';
    ctx.beginPath();
    ctx.moveTo(-iw * 0.95, iw * 0.72);
    ctx.lineTo(-iw * 0.18, -iw * 0.02);
    ctx.lineTo(iw * 0.22, iw * 0.36);
    ctx.lineTo(iw * 0.55, iw * 0.08);
    ctx.lineTo(iw * 0.95, iw * 0.72);
    ctx.closePath(); ctx.fill();
    ctx.restore();
    // captions
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    var fs1 = Math.max(20, Math.round(s * 0.072));
    var fs2 = Math.max(14, Math.round(s * 0.046));
    ctx.font = '700 ' + fs1 + 'px ' + F_FRED;
    ctx.fillStyle = '#B08D6E';
    ctx.fillText('Your colored page', cx, cy + s * 0.12);
    ctx.font = '400 ' + fs2 + 'px ' + F_BODY;
    ctx.fillStyle = '#C0A388';
    ctx.fillText('add a photo to place it here', cx, cy + s * 0.12 + fs1 * 1.05);
    ctx.restore();
  }

  function drawPhoto(ctx, win, exportMode) {
    var p = state.photo;
    ctx.save();
    roundRectPath(ctx, win.x, win.y, win.w, win.h, win.r);
    ctx.clip();
    ctx.fillStyle = '#FFFDF7';
    ctx.fillRect(win.x, win.y, win.w, win.h);
    if (p.img) {
      var m = photoMetrics();
      ctx.save();
      ctx.translate(win.x + win.w / 2 + p.panX, win.y + win.h / 2 + p.panY);
      ctx.rotate(m.rad);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(p.img, -m.iw * m.sc / 2, -m.ih * m.sc / 2, m.iw * m.sc, m.ih * m.sc);
      ctx.restore();
    } else if (!exportMode) {
      drawPlaceholder(ctx, win);
    }
    ctx.restore();

    // soft inner edge so the photo sits inside the printed outline
    ctx.save();
    roundRectPath(ctx, win.x + 1.5, win.y + 1.5, win.w - 3, win.h - 3, win.r);
    ctx.lineWidth = 3;
    ctx.strokeStyle = 'rgba(78, 42, 30, 0.16)';
    ctx.stroke();
    ctx.restore();
  }

  function drawCornerTabs(ctx, win, W) {
    var size = 0.05 * W;
    var off = 0.018 * W;
    var rad = 0.014 * W;
    var lw = Math.max(2.5, 0.0034 * W);
    var pts = [
      [win.x + off, win.y + off, CORNER_TABS[0]],
      [win.x + win.w - off - size, win.y + off, CORNER_TABS[1]],
      [win.x + off, win.y + win.h - off - size, CORNER_TABS[2]],
      [win.x + win.w - off - size, win.y + win.h - off - size, CORNER_TABS[3]]
    ];
    ctx.save();
    pts.forEach(function (pt) {
      ctx.shadowColor = 'rgba(40, 18, 10, 0.25)';
      ctx.shadowBlur = 8;
      ctx.shadowOffsetY = 3;
      ctx.fillStyle = pt[2];
      roundRectPath(ctx, pt[0], pt[1], size, size, rad);
      ctx.fill();
      ctx.shadowColor = 'transparent';
      ctx.shadowBlur = 0;
      ctx.shadowOffsetY = 0;
      ctx.lineWidth = lw;
      ctx.strokeStyle = PAPER_INK;
      roundRectPath(ctx, pt[0], pt[1], size, size, rad);
      ctx.stroke();
    });
    ctx.restore();
  }

  /* -------------------------------------------------------- drawing: badge */
  function foodBadgeMetrics(ctx, food, scale) {
    var sc = scale || 1;
    var sNum = Math.round(23 * sc), sKo = Math.round(29 * sc), sEn = Math.round(23 * sc);
    ctx.save();
    ctx.font = '700 ' + sNum + 'px ' + F_FRED;
    var wNum = ctx.measureText('#' + food.id).width;
    ctx.font = '400 ' + sKo + 'px ' + F_JUA;
    var wKo = ctx.measureText(food.ko).width;
    ctx.font = '400 ' + sEn + 'px ' + F_BODY;
    var wEn = ctx.measureText(food.en).width;
    ctx.restore();
    var g = 9 * sc, dot = 7 * sc, padX = 20 * sc, h = 52 * sc;
    return { sc: sc, sNum: sNum, sKo: sKo, sEn: sEn, wNum: wNum, wKo: wKo, wEn: wEn, g: g, dot: dot, padX: padX, h: h, w: Math.ceil(wNum + g + wKo + g + dot + g + wEn + padX * 2) };
  }

  function drawFoodBadge(ctx, win, food, frame) {
    if (!food) return;
    var m = foodBadgeMetrics(ctx, food, 1);
    var maxW = win.w * 0.86;
    if (m.w > maxW) m = foodBadgeMetrics(ctx, food, maxW / m.w);
    var cx = win.x + win.w / 2;
    var cy = win.y + win.h - 2;
    var x = cx - m.w / 2, y = cy - m.h / 2;
    ctx.save();
    ctx.shadowColor = 'rgba(40, 18, 10, 0.28)';
    ctx.shadowBlur = 12;
    ctx.shadowOffsetY = 4;
    ctx.fillStyle = frame.palette.badgeBg;
    roundRectPath(ctx, x, y, m.w, m.h, m.h / 2);
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;
    ctx.lineWidth = 3;
    ctx.strokeStyle = frame.palette.badgeLine;
    roundRectPath(ctx, x, y, m.w, m.h, m.h / 2);
    ctx.stroke();
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    var tx = x + m.padX, mid = cy + 1;
    ctx.font = '700 ' + m.sNum + 'px ' + F_FRED;
    ctx.fillStyle = '#C4432A';
    ctx.fillText('#' + food.id, tx, mid);
    tx += m.wNum + m.g;
    ctx.font = '400 ' + m.sKo + 'px ' + F_JUA;
    ctx.fillStyle = PAPER_INK;
    ctx.fillText(food.ko, tx, mid + 1);
    tx += m.wKo + m.g;
    ctx.fillStyle = '#9A7A5E';
    ctx.beginPath();
    ctx.arc(tx + m.dot / 2, mid, m.dot * 0.42, 0, Math.PI * 2);
    ctx.fill();
    tx += m.dot + m.g;
    ctx.font = '400 ' + m.sEn + 'px ' + F_BODY;
    ctx.fillStyle = PAPER_INK;
    ctx.fillText(food.en, tx, mid);
    ctx.restore();
  }

  /* ------------------------------------------------------- drawing: header */
  function drawHeader(ctx, frame, W, H) {
    var pal = frame.palette;
    var lay = frame.layout[state.ratio];
    var bandH = lay.headerBand * H;
    var cy = bandH * 0.5;

    var subS = 40, titleS = 66, moariH = 102, heeH = 86, gap = 18;
    var blockH0 = 40 + 10 + 66;
    var scale = Math.min(frame.headerCap, Math.max(0.6, (bandH * 0.66) / blockH0));

    var aMoari = assets.brand.moari, aHee = assets.brand.heeheemon;
    var moariAspect = aMoari ? aMoari.naturalWidth / aMoari.naturalHeight : 1.104;
    var heeAspect = aHee ? aHee.naturalWidth / aHee.naturalHeight : 1.2375;

    // fit the whole block inside 86% of the width
    var tries = 0;
    while (tries < 12) {
      var sSub = subS * scale, sTitle = titleS * scale, sMoariH = moariH * scale, sHeeH = heeH * scale, sGap = gap * scale;
      ctx.font = '700 ' + sTitle + 'px ' + F_FRED;
      var titleW = ctx.measureText('KOREA SNACK TIME').width;
      var total = sMoariH * moariAspect + sGap + titleW + sGap + sHeeH * heeAspect;
      if (total <= W * 0.86 || tries === 11) break;
      scale *= Math.min(0.94, (W * 0.86) / total);
      tries++;
    }

    var blockH = sSub + 10 * scale + sTitle;
    var ySub = cy - blockH / 2 + sSub / 2;
    var yTitle = cy + blockH / 2 - sTitle / 2 + 4 * scale;
    var left = W / 2 - total / 2;

    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // side lines
    var lineY = yTitle + 2 * scale;
    var lineW = Math.max(4, 5 * scale);
    if (pal.line && left - 26 - 44 > 30) {
      ctx.strokeStyle = pal.line;
      ctx.lineWidth = lineW;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(46, lineY); ctx.lineTo(left - 20, lineY);
      ctx.moveTo(left + total + 20, lineY); ctx.lineTo(W - 46, lineY);
      ctx.stroke();
    }

    // subtitle
    if (pal.textShadow) {
      ctx.shadowColor = pal.textShadow;
      ctx.shadowBlur = 9 * scale;
      ctx.shadowOffsetY = 3 * scale;
    }
    ctx.font = '700 ' + sSub + 'px ' + F_FRED;
    ctx.fillStyle = pal.sub;
    ctx.fillText('Share Your Snack!', W / 2, ySub);

    // title
    ctx.font = '700 ' + sTitle + 'px ' + F_FRED;
    ctx.fillStyle = pal.title;
    if (pal.textShadow) {
      ctx.shadowBlur = 12 * scale;
      ctx.shadowOffsetY = 4 * scale;
    }
    ctx.fillText('KOREA SNACK TIME', W / 2, yTitle);
    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;

    // approved faces (transparent PNG silhouettes, no white circle)
    if (aMoari) {
      var mw = sMoariH * moariAspect;
      if (pal.textShadow) { ctx.shadowColor = 'rgba(255, 220, 160, 0.35)'; ctx.shadowBlur = 16; }
      ctx.drawImage(aMoari, left, yTitle - sMoariH * 0.56, mw, sMoariH);
      ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0;
    }
    if (aHee) {
      var hw = sHeeH * heeAspect;
      if (pal.textShadow) { ctx.shadowColor = 'rgba(255, 220, 160, 0.35)'; ctx.shadowBlur = 16; }
      ctx.drawImage(aHee, left + total - hw, yTitle - sHeeH * 0.52, hw, sHeeH);
      ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0;
    }
    ctx.restore();
  }

  /* ------------------------------------------------------- drawing: footer */
  function drawFooter(ctx, frame, W, H) {
    var pal = frame.palette;
    var lay = frame.layout[state.ratio];
    var top = lay.footerTop * H;
    var bandH = H - top;
    var centerY = top + bandH * 0.5;

    var artist = artistDisplay();
    var showTags = state.stampOn;

    var baseArtist = 34, baseTags = 50, baseHandles = 28, gapA = 14, gapH = 12;
    var baseH = 0;
    if (artist) baseH += baseArtist;
    if (artist && showTags) baseH += gapA;
    if (showTags) baseH += baseTags;
    if (artist || showTags) baseH += gapH;
    baseH += baseHandles;

    var scale = clamp((bandH * 0.60) / Math.max(baseH, 1), 0.66, 1.05);
    // keep the lines comfortably inside the width
    var maxW = W * 0.88;
    ctx.save();
    if (showTags) {
      var sT = baseTags * scale;
      ctx.font = '700 ' + sT + 'px ' + F_FRED;
      var tw = ctx.measureText(CARD_HASHTAGS).width;
      if (tw > maxW) { var k = maxW / tw; scale *= k; }
    }
    var sA = baseArtist * scale, sT2 = baseTags * scale, sH = baseHandles * scale, gA = gapA * scale, gH = gapH * scale;
    ctx.font = '700 ' + sH + 'px ' + F_FRED;
    var hw = ctx.measureText(HANDLES_TEXT).width;
    if (hw > maxW) { var k2 = maxW / hw; sH *= k2; }
    if (artist) {
      ctx.font = '700 ' + sA + 'px ' + F_FRED;
      var aw = ctx.measureText('Colored by ' + artist).width;
      if (aw > maxW) { var k3 = maxW / aw; sA *= k3; }
    }

    var total = 0;
    if (artist) total += sA;
    if (artist && showTags) total += gA;
    if (showTags) total += sT2;
    if (artist || showTags) total += gH;
    total += sH;

    var y = centerY - total / 2;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    if (artist) {
      ctx.save();
      if (pal.textShadow) { ctx.shadowColor = pal.textShadow; ctx.shadowBlur = 8; ctx.shadowOffsetY = 3; }
      ctx.font = '700 ' + sA + 'px ' + F_FRED;
      ctx.fillStyle = pal.artist;
      ctx.fillText('Colored by ' + artist, W / 2, y + sA / 2);
      ctx.restore();
      y += sA + gA;
    }

    if (showTags) {
      ctx.save();
      if (pal.textShadow) { ctx.shadowColor = pal.textShadow; ctx.shadowBlur = 10; ctx.shadowOffsetY = 4; }
      ctx.font = '700 ' + sT2 + 'px ' + F_FRED;
      ctx.fillStyle = pal.hashtag;
      ctx.fillText(CARD_HASHTAGS, W / 2, y + sT2 / 2 + 2);
      ctx.restore();
      y += sT2 + gH;
    }

    ctx.save();
    if (pal.textShadow) { ctx.shadowColor = pal.textShadow; ctx.shadowBlur = 6; ctx.shadowOffsetY = 2; }
    ctx.font = '700 ' + sH + 'px ' + F_FRED;
    ctx.fillStyle = pal.handles;
    ctx.fillText(HANDLES_TEXT, W / 2, y + sH / 2 + 1);
    ctx.restore();

    ctx.restore();
  }

  /* ------------------------------------------------------ drawing: stickers */
  function drawStickers(ctx, W, H) {
    state.stickers.forEach(function (st) {
      var a = assets.stickers[st.id];
      if (!a || !a.img) return;
      var sw = st.scale * W, sh = sw * (a.h / a.w);
      ctx.save();
      ctx.translate(st.x * W, st.y * H);
      ctx.rotate(st.rot * Math.PI / 180);
      ctx.shadowColor = 'rgba(40, 18, 10, 0.18)';
      ctx.shadowBlur = 10;
      ctx.shadowOffsetY = 4;
      ctx.drawImage(a.img, -sw / 2, -sh / 2, sw, sh);
      ctx.restore();
    });
  }

  function stickerGeometry(st, W, H) {
    var a = assets.stickers[st.id];
    var aspect = a ? a.h / a.w : 1;
    var sw = st.scale * W, sh = sw * aspect;
    var cx = st.x * W, cy = st.y * H;
    return { cx: cx, cy: cy, sw: sw, sh: sh, rot: st.rot * Math.PI / 180 };
  }

  function localToWorld(g, lx, ly) {
    var c = Math.cos(g.rot), s = Math.sin(g.rot);
    return { x: g.cx + lx * c - ly * s, y: g.cy + lx * s + ly * c };
  }
  function worldToLocal(g, px, py) {
    var c = Math.cos(-g.rot), s = Math.sin(-g.rot);
    var dx = px - g.cx, dy = py - g.cy;
    return { x: dx * c - dy * s, y: dx * s + dy * c };
  }

  function handleGeometry(W, H) {
    var st = selectedSticker();
    if (!st) return null;
    var g = stickerGeometry(st, W, H);
    var R = Math.max(26, W * 0.032);
    var del = localToWorld(g, g.sw / 2, -g.sh / 2);
    var res = localToWorld(g, g.sw / 2, g.sh / 2);
    return { g: g, del: del, res: res, R: R };
  }

  function drawSelectionOverlay(ctx, W, H) {
    var hg = handleGeometry(W, H);
    if (!hg) return;
    var g = hg.g;
    var corners = [
      localToWorld(g, -g.sw / 2, -g.sh / 2), localToWorld(g, g.sw / 2, -g.sh / 2),
      localToWorld(g, g.sw / 2, g.sh / 2), localToWorld(g, -g.sw / 2, g.sh / 2)
    ];
    var lw = Math.max(4, W * 0.0045);
    ctx.save();
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(corners[0].x, corners[0].y);
    for (var i = 1; i < 4; i++) ctx.lineTo(corners[i].x, corners[i].y);
    ctx.closePath();
    ctx.lineWidth = lw + 3;
    ctx.strokeStyle = 'rgba(255,255,255,0.92)';
    ctx.stroke();
    ctx.setLineDash([lw * 3, lw * 2.4]);
    ctx.lineWidth = lw;
    ctx.strokeStyle = '#3F2A1E';
    ctx.stroke();
    ctx.setLineDash([]);

    // corner dots
    corners.forEach(function (c) {
      ctx.beginPath();
      ctx.arc(c.x, c.y, lw * 2.2, 0, Math.PI * 2);
      ctx.fillStyle = '#FFFDF7';
      ctx.fill();
      ctx.lineWidth = lw;
      ctx.strokeStyle = '#3F2A1E';
      ctx.stroke();
    });

    // delete handle (top-right)
    ctx.beginPath();
    ctx.arc(hg.del.x, hg.del.y, hg.R, 0, Math.PI * 2);
    ctx.fillStyle = '#E4553A';
    ctx.fill();
    ctx.lineWidth = lw;
    ctx.strokeStyle = '#FFF8EC';
    ctx.stroke();
    ctx.lineWidth = lw * 1.15;
    ctx.strokeStyle = '#FFF8EC';
    ctx.lineCap = 'round';
    var d = hg.R * 0.36;
    ctx.beginPath();
    ctx.moveTo(hg.del.x - d, hg.del.y - d); ctx.lineTo(hg.del.x + d, hg.del.y + d);
    ctx.moveTo(hg.del.x + d, hg.del.y - d); ctx.lineTo(hg.del.x - d, hg.del.y + d);
    ctx.stroke();

    // resize handle (bottom-right)
    ctx.beginPath();
    ctx.arc(hg.res.x, hg.res.y, hg.R, 0, Math.PI * 2);
    ctx.fillStyle = '#F7C63F';
    ctx.fill();
    ctx.lineWidth = lw;
    ctx.strokeStyle = '#3F2A1E';
    ctx.stroke();
    ctx.strokeStyle = '#3F2A1E';
    ctx.lineWidth = lw * 1.05;
    var e = hg.R * 0.4;
    ctx.beginPath();
    ctx.moveTo(hg.res.x - e, hg.res.y - e * 0.2); ctx.lineTo(hg.res.x - e, hg.res.y - e); ctx.lineTo(hg.res.x - e * 0.2, hg.res.y - e);
    ctx.moveTo(hg.res.x + e, hg.res.y + e * 0.2); ctx.lineTo(hg.res.x + e, hg.res.y + e); ctx.lineTo(hg.res.x + e * 0.2, hg.res.y + e);
    ctx.stroke();
    ctx.restore();
  }

  /* ------------------------------------------------------ draw whole card */
  function drawCard(ctx, W, H, exportMode) {
    var frame = currentFrame();
    var lay = frame.layout[state.ratio];

    ctx.save();
    ctx.clearRect(0, 0, W, H);

    // 1. background illustration
    var bg = assets.frames[lay.bg];
    if (bg) {
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(bg, 0, 0, W, H);
    } else {
      ctx.fillStyle = '#F6EAD4';
      ctx.fillRect(0, 0, W, H);
    }

    // 2. user photo inside the frame's photo window
    var win = currentWindow(state.ratio);
    drawPhoto(ctx, win, exportMode);
    drawCornerTabs(ctx, win, W);

    // 3. optional food badge
    drawFoodBadge(ctx, win, foodItem(), frame);

    // 4. brand header + footer
    drawHeader(ctx, frame, W, H);
    drawFooter(ctx, frame, W, H);

    // 5. user stickers
    drawStickers(ctx, W, H);

    // 6. editing overlay (never exported)
    if (!exportMode) drawSelectionOverlay(ctx, W, H);

    ctx.restore();
  }

  function scheduleRender() {
    if (rafId) return;
    rafId = window.requestAnimationFrame(function () {
      rafId = 0;
      renderNow();
    });
  }
  function renderNow() {
    var R = RATIOS[state.ratio];
    if (els.canvas.width !== R.w) els.canvas.width = R.w;
    if (els.canvas.height !== R.h) els.canvas.height = R.h;
    drawCard(els.canvas.getContext('2d'), R.w, R.h, false);
    window.__shareCardRenderCount = (window.__shareCardRenderCount || 0) + 1;
  }

  function renderExportCanvas() {
    var R = RATIOS[state.ratio];
    var c = document.createElement('canvas');
    c.width = R.w; c.height = R.h;
    var ctx = c.getContext('2d');
    drawCard(ctx, R.w, R.h, true);
    return c;
  }

  /* -------------------------------------------------------------- UI sync */
  function hasPhoto() { return !!(state.photo.img); }

  function refreshPhotoControls() {
    var on = hasPhoto();
    [els.zoomRange, els.zoomIn, els.zoomOut, els.tiltRange, els.modeFill, els.modeFit,
     els.rotLeft, els.rotRight, els.panUp, els.panDown, els.panLeft, els.panRight,
     els.panCenter, els.photoReset].forEach(function (el) {
      if (el) el.disabled = !on;
    });
    var p = state.photo;
    els.zoomRange.value = Math.round(p.zoom * 100);
    els.zoomValue.textContent = Math.round(p.zoom * 100) + '%';
    els.tiltRange.value = p.tilt;
    els.tiltValue.textContent = (p.tilt > 0 ? '+' : '') + p.tilt + '°';
    els.modeFill.setAttribute('aria-pressed', String(p.mode === 'fill'));
    els.modeFit.setAttribute('aria-pressed', String(p.mode === 'fit'));
    els.photoState.textContent = on ? ('Editing · ' + (p.mode === 'fill' ? 'Fill (crop)' : 'Fit (whole photo)')) : 'Add a photo to start editing';
  }

  function refreshStickerToolbar() {
    var st = selectedSticker();
    if (!st) {
      els.stickerToolbar.hidden = true;
      return;
    }
    var meta = stickerById[st.id];
    els.stickerToolbar.hidden = false;
    els.selStickerThumb.src = meta.src;
    els.selStickerThumb.alt = meta.label;
    els.selStickerName.textContent = meta.label;
    els.stickerSize.value = Math.round(st.scale * 100);
    els.stickerSizeValue.textContent = Math.round(st.scale * 100) + '%';
    els.stickerRotate.value = Math.round(st.rot);
    els.stickerRotateValue.textContent = Math.round(st.rot) + '°';
    var idx = stickerIndex(st.uid);
    els.stickerBack.disabled = idx <= 0;
    els.stickerFront.disabled = idx >= state.stickers.length - 1;
  }

  function refreshUI() {
    // frame buttons
    Array.prototype.forEach.call(document.querySelectorAll('.frame-btn'), function (b) {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-frame') === state.frame));
    });
    // ratio buttons
    Array.prototype.forEach.call(document.querySelectorAll('.ratio-btn'), function (b) {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-ratio') === state.ratio));
    });
    // canvas attributes
    var R = RATIOS[state.ratio];
    if (els.canvas.width !== R.w) els.canvas.width = R.w;
    if (els.canvas.height !== R.h) els.canvas.height = R.h;
    els.canvas.setAttribute('aria-label', 'Share card preview — ' + currentFrame().name + ' frame, ' + R.short + ' ' + R.name);
    els.downloadSub.textContent = R.w + ' × ' + R.h + ' · PNG';

    // upload state
    var on = hasPhoto();
    els.dropzoneEmpty.hidden = on;
    els.dropzoneFile.hidden = !on;
    els.previewBadge.textContent = on ? 'Live preview' : 'Frame preview';
    els.previewNote.textContent = on
      ? 'Preview matches your download exactly — ' + R.w + ' × ' + R.h + ' PNG.'
      : 'Preview matches your download exactly — ' + R.w + ' × ' + R.h + ' PNG.';
    if (on) {
      els.uploadFilename.textContent = state.photo.name;
      els.uploadFilename.title = state.photo.name;
      if (els.uploadThumb.getAttribute('data-src') !== state.uploadUrl) {
        els.uploadThumb.src = state.uploadUrl;
        els.uploadThumb.setAttribute('data-src', state.uploadUrl);
      }
    }
    els.uploadThumb.alt = on ? ('Uploaded photo: ' + state.photo.name) : '';

    // actions
    [els.btnDownload, els.btnCopy, els.btnShare].forEach(function (b) { b.disabled = !on; });
    els.actionsHint.textContent = on
      ? 'Your card is ready — download the PNG, copy the caption, or share it.'
      : 'Add a photo to unlock these buttons — the frame preview is just a preview until then.';

    // edit controls
    els.editPanel.classList.toggle('is-disabled', !on);
    refreshPhotoControls();
    refreshStickerToolbar();

    // sticker count + tabs
    var n = state.stickers.length;
    els.stickerCount.textContent = n + ' on card';
    Array.prototype.forEach.call(document.querySelectorAll('.sticker-tab'), function (t) {
      t.setAttribute('aria-selected', String(t.getAttribute('data-cat') === state.activeCat));
    });
    Array.prototype.forEach.call(document.querySelectorAll('.sticker-btn'), function (b) {
      b.hidden = b.getAttribute('data-cat') !== state.activeCat;
    });

    // caption
    els.captionPreview.value = buildCaption();
    autosizeCaption();
  }

  function autosizeCaption() {
    var ta = els.captionPreview;
    if (!ta) return;
    ta.style.height = 'auto';
    ta.style.height = Math.min(420, Math.max(110, ta.scrollHeight + 6)) + 'px';
  }

  function refresh() {
    refreshUI();
    renderNow();
  }

  /* ------------------------------------------------------------- captions */
  function buildCaption() {
    var frame = currentFrame();
    var food = foodItem();
    var artist = artistDisplay();
    var lines = [];
    var lead = 'Share Your Snack! 🍙 ';
    if (food) {
      lead += 'My Korea Snack Time page #' + food.id + ' ' + food.ko + ' (' + food.en + ') is dressed up in the ' + frame.name + ' frame — freshly colored!';
    } else {
      lead += 'I just dressed up my colored Korea Snack Time page in the ' + frame.name + ' frame!';
    }
    lines.push(lead);
    lines.push((artist ? 'Colored by ' + artist + ' ' : 'Colored ') + 'with moari & heeheemon — coloring is my favorite snack break. What\'s your favorite Korean snack? 🖍️✨');
    lines.push(HASHTAG_LINE);
    return lines.join('\n');
  }

  /* ---------------------------------------------------------- UI builders */
  function buildFrameButtons() {
    var grid = els.frameGrid;
    grid.innerHTML = '';
    FRAME_REGISTRY.forEach(function (f) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'frame-btn';
      btn.setAttribute('data-frame', f.id);
      btn.setAttribute('aria-pressed', String(f.id === state.frame));
      btn.setAttribute('aria-label', f.name + ' photo frame — ' + f.tagline);
      btn.innerHTML =
        '<span class="frame-thumb-wrap">' +
          '<img src="' + f.thumb + '" alt="" width="360" height="450" loading="lazy">' +
          '<span class="frame-check" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5"></path></svg></span>' +
        '</span>' +
        '<span class="frame-name">' + f.name + '</span>' +
        '<span class="frame-sub">' + f.tagline + '</span>';
      btn.addEventListener('click', function () {
        if (state.frame === f.id) return;
        state.frame = f.id;
        if (hasPhoto() && !state.photo.modeTouched) {
          state.photo.mode = f.defaultMode || 'fill';
          state.photo.panX = 0;
          state.photo.panY = 0;
        }
        clampPan();
        refresh();
        showToast(f.name + ' frame selected.');
      });
      grid.appendChild(btn);
    });
    // seasonal roadmap note
    var pills = SEASONAL_ROADMAP.map(function (s) { return '<span class="season-pill">' + s.name + '</span>'; }).join('');
    els.seasonalNote.innerHTML = '<strong>More seasonal frames on the way:</strong><span class="seasonal-list">' + pills + '</span>';
  }

  function buildStickerGrid() {
    var grid = els.stickerGrid;
    grid.innerHTML = '';
    STICKERS.forEach(function (s) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'sticker-btn';
      btn.setAttribute('data-sticker', s.id);
      btn.setAttribute('data-cat', s.cat);
      btn.setAttribute('aria-label', 'Add ' + s.label + ' sticker');
      btn.hidden = s.cat !== state.activeCat;
      btn.innerHTML = '<img src="' + s.src + '" alt="" loading="lazy"><span>' + s.label + '</span>';
      btn.addEventListener('click', function () { addSticker(s.id); });
      grid.appendChild(btn);
    });
  }

  function populateFoodOptions() {
    DATA.forEach(function (it) {
      var opt = document.createElement('option');
      opt.value = it.id;
      opt.textContent = '#' + it.id + ' ' + it.ko + ' — ' + it.en;
      els.foodSelect.appendChild(opt);
    });
  }

  /* ------------------------------------------------------------- stickers */
  function addSticker(id) {
    var meta = stickerById[id];
    if (!meta) return;
    var n = state.stickers.length;
    var off = ((n % 4) - 1.5) * 0.05;
    var st = { uid: ++uidSeq, id: id, x: clamp(0.5 + off, 0.12, 0.88), y: clamp(0.5 + off * 0.8, 0.12, 0.88), scale: meta.defaultScale, rot: 0 };
    state.stickers.push(st);
    state.selected = st.uid;
    refreshUI();
    renderNow();
    showToast(meta.label + ' added — drag it to move, pull the yellow corner to resize.');
  }

  function deleteSticker(uid) {
    var idx = stickerIndex(uid);
    if (idx < 0) return;
    var meta = stickerById[state.stickers[idx].id];
    state.stickers.splice(idx, 1);
    if (state.selected === uid) state.selected = null;
    refreshUI();
    renderNow();
    showToast((meta ? meta.label : 'Sticker') + ' removed.');
  }

  function selectSticker(uid) {
    state.selected = uid;
    refreshStickerToolbar();
    renderNow();
  }

  /* ------------------------------------------------------------ toast / err */
  function showToast(msg, ms) {
    els.toast.textContent = msg;
    els.toast.classList.add('is-on');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () { els.toast.classList.remove('is-on'); }, ms || 2600);
  }
  function showUploadError(msg) {
    els.uploadError.textContent = msg;
    els.uploadError.hidden = false;
  }
  function hideUploadError() {
    els.uploadError.hidden = true;
    els.uploadError.textContent = '';
  }

  /* ----------------------------------------------------------- file upload */
  function handleFile(file) {
    if (!file) return;
    if (!/^image\//.test(file.type || '')) {
      showUploadError('That file is not an image. Please choose a JPG, PNG or WEBP photo.');
      return;
    }
    var url = URL.createObjectURL(file);
    var img = new Image();
    img.onload = function () {
      if (state.uploadUrl) URL.revokeObjectURL(state.uploadUrl);
      state.uploadUrl = url;
      state.photo.img = img;
      state.photo.name = file.name || 'my-photo.png';
      state.photo.zoom = 1;
      state.photo.rot = 0;
      state.photo.tilt = 0;
      state.photo.panX = 0;
      state.photo.panY = 0;
      state.photo.mode = currentFrame().defaultMode || 'fill';
      state.photo.modeTouched = false;
      hideUploadError();
      state.selected = null;
      refreshUI();
      renderNow();
      if (window.innerWidth < 980) {
        els.previewCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      showToast('Photo ready — drag on the card to move it.');
    };
    img.onerror = function () {
      URL.revokeObjectURL(url);
      showUploadError('We could not open that image. Please try a different JPG, PNG or WEBP file.');
    };
    img.src = url;
  }

  /* --------------------------------------------------------------- export */
  function exportFilename() {
    var food = foodItem();
    return 'korea-snack-time-' + state.frame + (food ? '-' + food.id : '') + '.png';
  }

  function downloadBlob(blob, filename) {
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.rel = 'noopener';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(function () { URL.revokeObjectURL(url); }, 5000);
  }

  /* ------------------------------------------- in-app browser detection
     KakaoTalk, Instagram, Facebook, NAVER, LINE, Threads, Daum and Snapchat
     in-app WebViews reject <a download href="blob:..."> (KakaoTalk Android
     answers with its native toast "지원하지 않는 파일 형식입니다.").
     Normal browsers (Chrome, Safari, Firefox, Edge, desktop) keep the exact
     same blob download + "Snack Captured!" flow as before. */
  var IN_APP_BROWSERS = [
    { test: /KAKAOTALK/i, name: 'KakaoTalk', kakao: true },
    { test: /Instagram/i, name: 'Instagram' },
    { test: /Threads/i, name: 'Threads' },
    { test: /FBAN|FBAV/i, name: 'Facebook' },
    { test: /NAVER/i, name: 'NAVER' },
    { test: /Line\//i, name: 'LINE' },
    { test: /DaumApps/i, name: 'Daum' },
    { test: /Snapchat/i, name: 'Snapchat' }
  ];
  function detectInAppBrowser() {
    var ua = '';
    try { ua = navigator.userAgent || ''; } catch (e) { ua = ''; }
    for (var i = 0; i < IN_APP_BROWSERS.length; i++) {
      if (IN_APP_BROWSERS[i].test.test(ua)) {
        return { isInApp: true, isKakao: !!IN_APP_BROWSERS[i].kakao, name: IN_APP_BROWSERS[i].name };
      }
    }
    return { isInApp: false, isKakao: false, name: '' };
  }

  function dataUrlToBlob(dataUrl) {
    var parts = String(dataUrl).split(',');
    var mime = (parts[0].match(/:(.*?);/) || [])[1] || 'image/png';
    var bin = window.atob(parts[1] || '');
    var bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new Blob([bytes], { type: mime });
  }

  /* In-app fallback ("Save Your Snack Card"): NO blob: download is attempted.
     The exact exported canvas is shown as a PNG data URL so the user can press
     and hold the image to save it to their photos. KakaoTalk also gets
     "Open in Browser"; browsers that can share files get "Share / Save Image". */
  function openSaveFallback(canvas, filename) {
    if (!hasPhoto() || !canvas || !els.saveimgModal) return false;
    var dataUrl;
    try {
      dataUrl = canvas.toDataURL('image/png');
    } catch (e) {
      showToast('Could not create the image. Please try again.');
      return false;
    }
    if (!dataUrl || dataUrl.indexOf('data:image/png') !== 0) {
      showToast('Could not create the image. Please try again.');
      return false;
    }
    var info = detectInAppBrowser();
    lastExport = { canvas: canvas, filename: filename };
    saveFallbackFile = null;
    if (els.completionModal && !els.completionModal.hidden) els.completionModal.hidden = true;
    els.saveimgImg.src = dataUrl;
    els.saveimgImg.setAttribute('width', String(canvas.width));
    els.saveimgImg.setAttribute('height', String(canvas.height));
    els.saveimgImg.alt = 'Your Share Your Snack card (' + canvas.width + ' × ' + canvas.height + ') — press and hold to save';
    if (els.saveimgOpen) {
      if (info.isKakao) {
        els.saveimgOpen.href = 'kakaotalk://web/openExternal?url=' + encodeURIComponent(window.location.href);
        els.saveimgOpen.hidden = false;
      } else {
        els.saveimgOpen.hidden = true;
        els.saveimgOpen.removeAttribute('href');
      }
    }
    if (els.saveimgShare) {
      var file = null;
      try {
        if (typeof File === 'function') file = new File([dataUrlToBlob(dataUrl)], filename, { type: 'image/png' });
      } catch (e) { file = null; }
      var canShareFile = false;
      if (file && typeof navigator.share === 'function' && typeof navigator.canShare === 'function') {
        try { canShareFile = !!navigator.canShare({ files: [file] }); } catch (e) { canShareFile = false; }
      }
      saveFallbackFile = canShareFile ? file : null;
      els.saveimgShare.hidden = !canShareFile;
    }
    els.saveimgModal.hidden = false;
    document.body.classList.add('modal-open');
    document.body.style.overflow = 'hidden';
    try {
      var focusEl = (els.saveimgOpen && !els.saveimgOpen.hidden) ? els.saveimgOpen
        : ((els.saveimgShare && !els.saveimgShare.hidden) ? els.saveimgShare : els.saveimgX);
      focusEl.focus({ preventScroll: true });
    } catch (e) {}
    return true;
  }

  function closeSaveFallback(skipFocus) {
    if (!els.saveimgModal || els.saveimgModal.hidden) return;
    els.saveimgModal.hidden = true;
    saveFallbackFile = null;
    if (els.saveimgImg) els.saveimgImg.removeAttribute('src');
    if (els.completionModal && !els.completionModal.hidden) return;
    document.body.classList.remove('modal-open');
    document.body.style.overflow = '';
    if (skipFocus) return;
    if (hasPhoto()) {
      els.btnDownload.focus();
    } else if (els.dropzone) {
      try { els.dropzone.focus({ preventScroll: true }); } catch (e) {}
    }
  }

  function onSaveFallbackShare() {
    if (!saveFallbackFile) return;
    try {
      var p = navigator.share({ files: [saveFallbackFile], title: SHARE_TITLE, text: buildCaption() });
      if (p && typeof p.then === 'function') {
        p.then(function () {
          showToast('Shared!');
        }, function (err) {
          if (err && err.name === 'AbortError') return;
          showToast('Sharing is not available — press and hold the image to save it.');
        });
      }
    } catch (e) {
      if (e && e.name === 'AbortError') return;
      showToast('Sharing is not available — press and hold the image to save it.');
    }
  }

  function legacyCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    ta.setSelectionRange(0, ta.value.length);
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    document.body.removeChild(ta);
    return ok;
  }

  function copyText(text) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      return navigator.clipboard.writeText(text).then(function () { return true; }, function () { return legacyCopy(text); });
    }
    return Promise.resolve(legacyCopy(text));
  }

  function selectCaptionPreview() {
    var ta = els.captionPreview;
    ta.focus();
    ta.select();
    ta.classList.add('is-selected');
    window.setTimeout(function () { ta.classList.remove('is-selected'); }, 2800);
  }

  function flashCopied() {
    var label = els.btnCopyLabel;
    label.textContent = 'Copied!';
    window.clearTimeout(copyResetTimer);
    copyResetTimer = window.setTimeout(function () { label.textContent = 'Copy Caption & Hashtags'; }, 1900);
  }

  /* ------------------------------------------- completion screen (6 themes) */
  function readLastCompletionTheme() {
    if (lastCompletionThemeId && completionThemeMap[lastCompletionThemeId]) return lastCompletionThemeId;
    try {
      var v = window.localStorage.getItem(COMPLETION_STORAGE_KEY);
      if (v && completionThemeMap[v]) lastCompletionThemeId = v;
    } catch (e) { /* storage blocked — memory copy still prevents repeats */ }
    return lastCompletionThemeId;
  }
  function pickCompletionTheme() {
    var last = readLastCompletionTheme();
    var pool = COMPLETION_THEMES.filter(function (t) { return t.id !== last; });
    if (!pool.length) pool = COMPLETION_THEMES.slice();
    var theme = pool[Math.floor(Math.random() * pool.length)];
    if (!theme) theme = COMPLETION_THEMES[0];
    lastCompletionThemeId = theme.id;
    try { window.localStorage.setItem(COMPLETION_STORAGE_KEY, theme.id); } catch (e) { /* memory copy still holds */ }
    return theme;
  }
  function applyCompletionTheme(theme) {
    var c = theme.colors;
    var card = els.completionCard;
    if (!card || !theme) return;
    card.setAttribute('data-theme', theme.id);
    var vars = {
      '--c-bg': c.bg, '--c-border': c.border, '--c-accent': c.accent, '--c-title': c.title,
      '--c-label': c.label, '--c-ink': c.ink, '--c-slogan': c.slogan,
      '--c-btn-bg': c.btnBg, '--c-btn-border': c.btnBorder, '--c-btn-text': c.btnText,
      '--c-btn-rim': c.btnRim || c.btnBg, '--c-btn-inline': c.btnInline || c.btnBorder,
      '--c-btn-shelf': c.btnShelf || c.btnBorder,
      '--c-sec-bg': c.secondaryBg, '--c-sec-border': c.secondaryBorder, '--c-sec-text': c.secondaryText
    };
    Object.keys(vars).forEach(function (k) { card.style.setProperty(k, vars[k]); });
    if (c.btnWell) card.style.setProperty('--c-btn-well', c.btnWell); else card.style.removeProperty('--c-btn-well');
    var art = els.completionArt;
    if (art) {
      if (art.getAttribute('src') !== theme.src) art.src = theme.src;
      art.alt = theme.alt;
      art.width = theme.w;
      art.height = theme.h;
    }
    /* left icons of the two buttons, cut out from the design sheet (transparent WebP) */
    var bs = theme.buttons && theme.buttons.save;
    var bm = theme.buttons && theme.buttons.make;
    if (bs) {
      if (els.completionSaveIcon) {
        if (els.completionSaveIcon.getAttribute('src') !== bs.src) els.completionSaveIcon.src = bs.src;
        els.completionSaveIcon.width = bs.w; els.completionSaveIcon.height = bs.h;
      }
      card.style.setProperty('--save-iw', bs.w);
      card.style.setProperty('--save-ih', bs.h);
    }
    if (bm) {
      if (els.completionMakeIcon) {
        if (els.completionMakeIcon.getAttribute('src') !== bm.src) els.completionMakeIcon.src = bm.src;
        els.completionMakeIcon.width = bm.w; els.completionMakeIcon.height = bm.h;
      }
      card.style.setProperty('--make-iw', bm.w);
      card.style.setProperty('--make-ih', bm.h);
    }
    state.completionTheme = theme.id;
  }
  /* Opens the "Snack Captured!" screen. Only ever called after the PNG export
     really succeeded (blob created + download triggered) with a loaded photo. */
  function openCompletion(canvas, filename) {
    if (!hasPhoto() || !canvas) return false;
    lastExport = { canvas: canvas, filename: filename };
    applyCompletionTheme(pickCompletionTheme());
    els.completionModal.hidden = false;
    document.body.classList.add('modal-open');
    document.body.style.overflow = 'hidden';
    try { els.completionSave.focus({ preventScroll: true }); } catch (e) { els.completionSave.focus(); }
    return true;
  }
  function closeCompletion(skipFocus) {
    els.completionModal.hidden = true;
    document.body.classList.remove('modal-open');
    document.body.style.overflow = '';
    if (skipFocus) return;
    if (hasPhoto()) {
      els.btnDownload.focus();
    } else if (els.dropzone) {
      try { els.dropzone.focus({ preventScroll: true }); } catch (e) {}
    }
  }
  function onCompletionSave() {
    if (!hasPhoto()) { closeCompletion(true); return; }
    var canvas;
    try {
      canvas = renderExportCanvas();
    } catch (e) {
      showToast('Could not create the image. Please try again.');
      return;
    }
    var filename = (lastExport && lastExport.filename) || exportFilename();
    if (detectInAppBrowser().isInApp) {
      openSaveFallback(canvas, filename);
      return;
    }
    canvas.toBlob(function (blob) {
      if (!blob) {
        showToast('Could not create the image. Please try again.');
        return;
      }
      downloadBlob(blob, filename);
      lastExport = { canvas: canvas, filename: filename };
      showToast('Card saved as ' + filename);
    }, 'image/png');
  }
  /* "Make another": close the completion screen, clear the finished card's
     photo + stickers + edits (frame, size, name and page stay) and guide the
     user straight to the upload box for the next photo. */
  function resetForNewPhoto() {
    if (state.uploadUrl) { try { URL.revokeObjectURL(state.uploadUrl); } catch (e) {} }
    state.uploadUrl = null;
    state.photo = { img: null, name: '', zoom: 1, rot: 0, tilt: 0, panX: 0, panY: 0, mode: currentFrame().defaultMode || 'fill', modeTouched: false };
    state.stickers = [];
    state.selected = null;
    lastExport = null;
    hideUploadError();
    els.fileInput.value = '';
    els.dropzone.classList.remove('is-dragover');
    refresh();
    var card = els.uploadCard;
    if (card) {
      card.classList.remove('is-prompt');
      void card.offsetWidth;
      card.classList.add('is-prompt');
      window.setTimeout(function () { card.classList.remove('is-prompt'); }, 2400);
      try { card.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (e) { try { card.scrollIntoView(); } catch (e2) {} }
    }
    try { els.dropzone.focus({ preventScroll: true }); } catch (e) {}
  }
  function onCompletionMakeAnother() {
    closeCompletion(true);
    resetForNewPhoto();
    showToast('Ready for a new photo — choose an image to make another card.');
  }

  function onDownloadClick() {
    if (!hasPhoto()) return;
    var canvas;
    try {
      canvas = renderExportCanvas();
    } catch (e) {
      showToast('Could not create the image. Please try again.');
      return;
    }
    var filename = exportFilename();
    if (detectInAppBrowser().isInApp) {
      /* In-app WebViews reject blob: downloads — show the press-and-hold modal
         directly instead of "Snack Captured!" (whose Save button would fail). */
      openSaveFallback(canvas, filename);
      return;
    }
    try {
      canvas.toBlob(function (blob) {
        if (!blob) {
          showToast('Could not create the image. Please try again.');
          return;
        }
        try {
          downloadBlob(blob, filename);
        } catch (e) {
          showToast('Could not save the file. Please try again.');
          return;
        }
        openCompletion(canvas, filename);
      }, 'image/png');
    } catch (e) {
      showToast('Could not create the image. Please try again.');
    }
  }

  function onCopyClick() {
    var text = buildCaption();
    copyText(text).then(function (ok) {
      if (ok) {
        flashCopied();
        showToast('Caption & hashtags copied!');
      } else {
        selectCaptionPreview();
        showToast('Press and hold the caption box to copy it.');
      }
    });
  }

  function desktopFallback(canvas, filename, text) {
    var hint = 'Sharing is not available in this browser — your PNG was downloaded and the caption copied. Paste both into Instagram, TikTok or X.';
    canvas.toBlob(function (blob) {
      if (blob) downloadBlob(blob, filename);
      els.shareTip.hidden = false;
      els.shareTip.textContent = hint;
      copyText(text).then(function (ok) {
        if (ok) flashCopied(); else selectCaptionPreview();
        showToast('PNG downloaded & caption copied.');
      });
    }, 'image/png');
  }

  /* In-app browsers cannot fall back to a blob download — open the save modal
     and copy the caption instead. */
  function inAppShareFallback(canvas, filename, text) {
    openSaveFallback(canvas, filename);
    copyText(text).then(function (ok) {
      if (ok) flashCopied(); else selectCaptionPreview();
      showToast('Press and hold the image to save it — caption copied.');
    });
  }

  function onShareClick() {
    if (!hasPhoto()) return;
    var canvas = renderExportCanvas();
    var filename = exportFilename();
    var text = buildCaption();
    var inApp = detectInAppBrowser().isInApp;
    var noFileShare = function () {
      if (inApp) inAppShareFallback(canvas, filename, text);
      else desktopFallback(canvas, filename, text);
    };
    els.shareTip.hidden = true;
    var canFileShare = typeof navigator.canShare === 'function' && typeof File === 'function' && typeof navigator.share === 'function';
    if (canFileShare) {
      canvas.toBlob(function (blob) {
        if (!blob) { noFileShare(); return; }
        var file;
        try { file = new File([blob], filename, { type: 'image/png' }); } catch (e) { file = null; }
        if (!file || !navigator.canShare({ files: [file] })) {
          noFileShare();
          return;
        }
        navigator.share({ files: [file], title: SHARE_TITLE, text: text }).then(function () {
          showToast('Shared!');
        }, function (err) {
          if (err && err.name === 'AbortError') return;
          noFileShare();
        });
      }, 'image/png');
    } else {
      noFileShare();
    }
  }

  /* ------------------------------------------------------------ canvas ptr */
  function canvasPoint(e) {
    var rect = els.canvas.getBoundingClientRect();
    var R = RATIOS[state.ratio];
    return {
      x: (e.clientX - rect.left) / rect.width * R.w,
      y: (e.clientY - rect.top) / rect.height * R.h
    };
  }

  function hitTestSticker(pt) {
    var R = RATIOS[state.ratio];
    for (var i = state.stickers.length - 1; i >= 0; i--) {
      var st = state.stickers[i];
      var g = stickerGeometry(st, R.w, R.h);
      var l = worldToLocal(g, pt.x, pt.y);
      var pad = Math.max(10, R.w * 0.012);
      if (Math.abs(l.x) <= g.sw / 2 + pad && Math.abs(l.y) <= g.sh / 2 + pad) return st;
    }
    return null;
  }

  function onPointerDown(e) {
    if (e.button !== undefined && e.button !== 0) return;
    var R = RATIOS[state.ratio];
    var pt = canvasPoint(e);

    // selected sticker handles first
    var hg = handleGeometry(R.w, R.h);
    if (hg) {
      var dd = Math.hypot(pt.x - hg.del.x, pt.y - hg.del.y);
      if (dd <= hg.R * 1.25) { deleteSticker(state.selected); return; }
      var dr = Math.hypot(pt.x - hg.res.x, pt.y - hg.res.y);
      if (dr <= hg.R * 1.25) {
        var st0 = selectedSticker();
        var centerDist = Math.max(12, Math.hypot(pt.x - hg.g.cx, pt.y - hg.g.cy));
        drag = { type: 'resize', uid: st0.uid, startDist: centerDist, startScale: st0.scale };
        elCap(e);
        els.canvas.classList.add('is-dragging');
        return;
      }
    }

    var hit = hitTestSticker(pt);
    if (hit) {
      selectSticker(hit.uid);
      var g = stickerGeometry(hit, R.w, R.h);
      drag = { type: 'move', uid: hit.uid, dx: pt.x - g.cx, dy: pt.y - g.cy };
      elCap(e);
      els.canvas.classList.add('is-dragging');
      return;
    }

    if (state.selected != null) {
      state.selected = null;
      refreshStickerToolbar();
      renderNow();
    }
    if (hasPhoto()) {
      drag = { type: 'pan', startX: pt.x, startY: pt.y, panX: state.photo.panX, panY: state.photo.panY };
      elCap(e);
      els.canvas.classList.add('is-dragging');
    }
  }

  function elCap(e) {
    try { els.canvas.setPointerCapture(e.pointerId); } catch (err) {}
  }

  function onPointerMove(e) {
    var R = RATIOS[state.ratio];
    if (!drag) {
      // hover affordance
      var pt0 = canvasPoint(e);
      var hg = handleGeometry(R.w, R.h);
      var overHandle = false;
      if (hg) {
        overHandle = Math.hypot(pt0.x - hg.del.x, pt0.y - hg.del.y) <= hg.R * 1.25 ||
                     Math.hypot(pt0.x - hg.res.x, pt0.y - hg.res.y) <= hg.R * 1.25;
      }
      els.canvas.classList.toggle('can-hover-sticker', overHandle || !!hitTestSticker(pt0));
      return;
    }
    e.preventDefault();
    var pt = canvasPoint(e);
    if (drag.type === 'pan') {
      state.photo.panX = drag.panX + (pt.x - drag.startX);
      state.photo.panY = drag.panY + (pt.y - drag.startY);
      clampPan();
      scheduleRender();
    } else if (drag.type === 'move') {
      var st = state.stickers[stickerIndex(drag.uid)];
      if (!st) return;
      st.x = clamp((pt.x - drag.dx) / R.w, -0.05, 1.05);
      st.y = clamp((pt.y - drag.dy) / R.h, -0.05, 1.05);
      scheduleRender();
    } else if (drag.type === 'resize') {
      var st2 = state.stickers[stickerIndex(drag.uid)];
      if (!st2) return;
      var g = stickerGeometry(st2, R.w, R.h);
      var dist = Math.max(8, Math.hypot(pt.x - g.cx, pt.y - g.cy));
      st2.scale = clamp(drag.startScale * dist / drag.startDist, 0.05, 0.75);
      els.stickerSize.value = Math.round(st2.scale * 100);
      els.stickerSizeValue.textContent = Math.round(st2.scale * 100) + '%';
      scheduleRender();
    }
  }

  function onPointerUp(e) {
    if (!drag) return;
    drag = null;
    els.canvas.classList.remove('is-dragging');
    try { els.canvas.releasePointerCapture(e.pointerId); } catch (err) {}
    refreshStickerToolbar();
    scheduleRender();
  }

  /* --------------------------------------------------------------- events */
  function cacheEls() {
    [
      'card-canvas', 'preview-card', 'preview-badge', 'preview-note', 'canvas-hint', 'edit-panel', 'photo-state',
      'zoom-range', 'zoom-in', 'zoom-out', 'zoom-value', 'tilt-range', 'tilt-value', 'mode-fill', 'mode-fit',
      'rot-left', 'rot-right', 'pan-up', 'pan-down', 'pan-left', 'pan-right', 'pan-center', 'photo-reset',
      'sticker-toolbar', 'sel-sticker-thumb', 'sel-sticker-name', 'sticker-delete', 'sticker-size', 'sticker-size-value',
      'sticker-rotate', 'sticker-rotate-value', 'sticker-back', 'sticker-front', 'sticker-deselect', 'sticker-count',
      'frames-card', 'frame-grid', 'seasonal-note', 'upload-card', 'dropzone', 'dropzone-empty', 'dropzone-file',
      'upload-thumb', 'upload-filename', 'file-input', 'upload-error', 'artist-input', 'food-select', 'hashtag-toggle',
      'stickers-card', 'sticker-grid', 'caption-preview', 'btn-download', 'btn-copy', 'btn-share', 'btn-copy-label',
      'download-sub', 'actions-hint', 'share-tip', 'toast', 'completion-modal', 'completion-backdrop', 'completion-card',
      'completion-x', 'completion-art', 'completion-title', 'completion-sub', 'completion-save', 'completion-make',
      'completion-save-icon', 'completion-make-icon',
      'saveimg-modal', 'saveimg-backdrop', 'saveimg-x', 'saveimg-img', 'saveimg-open', 'saveimg-share'
    ].forEach(function (id) {
      els[id.replace(/-([a-z])/g, function (m, c) { return c.toUpperCase(); })] = $(id);
    });
    els.canvas = els.cardCanvas;
    els.completionModal = els.completionModal || $('completion-modal');
  }

  function bindEvents() {
    // ratio
    Array.prototype.forEach.call(document.querySelectorAll('.ratio-btn'), function (btn) {
      btn.addEventListener('click', function () {
        var r = btn.getAttribute('data-ratio');
        if (state.ratio === r) return;
        state.ratio = r;
        clampPan();
        refresh();
      });
    });

    // photo editor
    els.zoomRange.addEventListener('input', function () {
      state.photo.zoom = clamp(parseInt(els.zoomRange.value, 10) / 100, 1, 3);
      clampPan();
      els.zoomValue.textContent = Math.round(state.photo.zoom * 100) + '%';
      scheduleRender();
    });
    els.zoomIn.addEventListener('click', function () {
      state.photo.zoom = clamp(Math.round((state.photo.zoom + 0.1) * 100) / 100, 1, 3);
      clampPan(); refreshPhotoControls(); renderNow();
    });
    els.zoomOut.addEventListener('click', function () {
      state.photo.zoom = clamp(Math.round((state.photo.zoom - 0.1) * 100) / 100, 1, 3);
      clampPan(); refreshPhotoControls(); renderNow();
    });
    els.tiltRange.addEventListener('input', function () {
      state.photo.tilt = clamp(parseInt(els.tiltRange.value, 10) || 0, -20, 20);
      clampPan();
      els.tiltValue.textContent = (state.photo.tilt > 0 ? '+' : '') + state.photo.tilt + '°';
      scheduleRender();
    });
    [els.modeFill, els.modeFit].forEach(function (b) {
      b.addEventListener('click', function () {
        var m = b.getAttribute('data-mode');
        if (state.photo.mode === m) return;
        state.photo.mode = m;
        state.photo.modeTouched = true;
        clampPan();
        refreshPhotoControls();
        renderNow();
      });
    });
    els.rotLeft.addEventListener('click', function () { state.photo.rot -= 90; clampPan(); refreshPhotoControls(); renderNow(); });
    els.rotRight.addEventListener('click', function () { state.photo.rot += 90; clampPan(); refreshPhotoControls(); renderNow(); });
    els.panUp.addEventListener('click', function () { nudgePan(0, -1); });
    els.panDown.addEventListener('click', function () { nudgePan(0, 1); });
    els.panLeft.addEventListener('click', function () { nudgePan(-1, 0); });
    els.panRight.addEventListener('click', function () { nudgePan(1, 0); });
    els.panCenter.addEventListener('click', function () { state.photo.panX = 0; state.photo.panY = 0; renderNow(); });
    els.photoReset.addEventListener('click', function () {
      state.photo.zoom = 1; state.photo.rot = 0; state.photo.tilt = 0; state.photo.panX = 0; state.photo.panY = 0;
      state.photo.mode = currentFrame().defaultMode || 'fill'; state.photo.modeTouched = false;
      refreshPhotoControls(); renderNow(); showToast('Photo edits reset.');
    });

    // sticker toolbar
    els.stickerSize.addEventListener('input', function () {
      var st = selectedSticker(); if (!st) return;
      st.scale = clamp(parseInt(els.stickerSize.value, 10) / 100, 0.05, 0.75);
      els.stickerSizeValue.textContent = Math.round(st.scale * 100) + '%';
      scheduleRender();
    });
    els.stickerRotate.addEventListener('input', function () {
      var st = selectedSticker(); if (!st) return;
      st.rot = parseInt(els.stickerRotate.value, 10) || 0;
      els.stickerRotateValue.textContent = Math.round(st.rot) + '°';
      scheduleRender();
    });
    els.stickerDelete.addEventListener('click', function () { if (state.selected != null) deleteSticker(state.selected); });
    els.stickerDeselect.addEventListener('click', function () { selectSticker(null); });
    els.stickerBack.addEventListener('click', function () {
      var i = stickerIndex(state.selected); if (i <= 0) return;
      var st = state.stickers.splice(i, 1)[0];
      state.stickers.unshift(st);
      refreshStickerToolbar(); renderNow();
    });
    els.stickerFront.addEventListener('click', function () {
      var i = stickerIndex(state.selected); if (i < 0 || i >= state.stickers.length - 1) return;
      var st = state.stickers.splice(i, 1)[0];
      state.stickers.push(st);
      refreshStickerToolbar(); renderNow();
    });

    // sticker tabs
    Array.prototype.forEach.call(document.querySelectorAll('.sticker-tab'), function (tab) {
      tab.addEventListener('click', function () {
        state.activeCat = tab.getAttribute('data-cat');
        refreshUI();
      });
    });

    // details
    els.foodSelect.addEventListener('change', function () { state.foodId = els.foodSelect.value; refresh(); });
    els.artistInput.addEventListener('input', function () { state.artist = els.artistInput.value; refresh(); });
    els.hashtagToggle.addEventListener('change', function () { state.stampOn = els.hashtagToggle.checked; refresh(); });

    // upload
    els.fileInput.addEventListener('change', function () {
      var f = els.fileInput.files && els.fileInput.files[0];
      handleFile(f);
      els.fileInput.value = '';
    });
    els.dropzone.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); els.fileInput.click(); }
    });
    ['dragenter', 'dragover'].forEach(function (evt) {
      els.dropzone.addEventListener(evt, function (e) { e.preventDefault(); els.dropzone.classList.add('is-dragover'); });
    });
    els.dropzone.addEventListener('dragleave', function () { els.dropzone.classList.remove('is-dragover'); });
    els.dropzone.addEventListener('drop', function (e) {
      e.preventDefault();
      els.dropzone.classList.remove('is-dragover');
      var f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
      handleFile(f);
    });
    window.addEventListener('dragover', function (e) { e.preventDefault(); });
    window.addEventListener('drop', function (e) { e.preventDefault(); });

    // canvas pointer
    els.canvas.addEventListener('pointerdown', onPointerDown);
    els.canvas.addEventListener('pointermove', onPointerMove);
    els.canvas.addEventListener('pointerup', onPointerUp);
    els.canvas.addEventListener('pointercancel', onPointerUp);
    els.canvas.addEventListener('pointerleave', function () { els.canvas.classList.remove('can-hover-sticker'); });

    // keyboard shortcuts on canvas / page
    document.addEventListener('keydown', function (e) {
      var tag = (e.target && e.target.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
      if (e.key === 'Escape') {
        if (els.saveimgModal && !els.saveimgModal.hidden) { closeSaveFallback(); return; }
        if (!els.completionModal.hidden) { closeCompletion(); return; }
        if (state.selected != null) selectSticker(null);
      } else if ((e.key === 'Delete' || e.key === 'Backspace') && state.selected != null) {
        e.preventDefault();
        deleteSticker(state.selected);
      }
    });

    // actions
    els.btnDownload.addEventListener('click', onDownloadClick);
    els.btnCopy.addEventListener('click', onCopyClick);
    els.btnShare.addEventListener('click', onShareClick);

    // completion screen
    els.completionX.addEventListener('click', function () { closeCompletion(); });
    els.completionBackdrop.addEventListener('click', function () { closeCompletion(); });
    els.completionSave.addEventListener('click', onCompletionSave);
    els.completionMake.addEventListener('click', onCompletionMakeAnother);

    // in-app browser save fallback
    if (els.saveimgModal) {
      els.saveimgX.addEventListener('click', function () { closeSaveFallback(); });
      els.saveimgBackdrop.addEventListener('click', function () { closeSaveFallback(); });
      els.saveimgShare.addEventListener('click', onSaveFallbackShare);
    }
  }

  function nudgePan(dx, dy) {
    if (!hasPhoto()) return;
    var step = 42;
    state.photo.panX += dx * step;
    state.photo.panY += dy * step;
    clampPan();
    renderNow();
  }

  /* ------------------------------------------------------------ asset load */
  function loadImage(src) {
    return new Promise(function (resolve) {
      var img = new Image();
      img.onload = function () { resolve(img); };
      img.onerror = function () { resolve(null); };
      img.src = src;
    });
  }

  function loadFonts() {
    if (!document.fonts || typeof document.fonts.load !== 'function') return Promise.resolve();
    var loads = [];
    try {
      loads.push(document.fonts.load('400 40px "Jua"', '떡볶이 김밥 모아리 희희몬'));
      loads.push(document.fonts.load('400 24px "Gowun Dodum"', 'Colored by moari heeheemon Tteokbokki'));
      loads.push(document.fonts.load('700 30px "Fredoka"', '#KoreaSnackTime #moari #heeheemon KOREA SNACK TIME Share Your Snack! @moaristory · @heeheemonstory 0123456789'));
    } catch (e) { /* ignore */ }
    return Promise.all(loads.map(function (p) { return p.catch(function () {}); }))
      .then(function () { return document.fonts.ready; })
      .catch(function () {});
  }

  function loadAssets() {
    var frameJobs = [];
    FRAME_REGISTRY.forEach(function (f) {
      RATIO_ORDER.forEach(function (rk) {
        var src = f.layout[rk].bg;
        frameJobs.push(loadImage(src).then(function (img) { if (img) assets.frames[src] = img; }));
      });
    });
    var stickerJobs = STICKERS.map(function (s) {
      return loadImage(s.src).then(function (img) {
        if (img) assets.stickers[s.id] = { img: img, w: img.naturalWidth, h: img.naturalHeight };
      });
    });
    var completionJobs = COMPLETION_THEMES.map(function (t) {
      return loadImage(t.src).then(function (img) { if (img) assets.completion[t.id] = img; });
    });
    COMPLETION_THEMES.forEach(function (t) {
      if (t.buttons && t.buttons.save) completionJobs.push(loadImage(t.buttons.save.src));
      if (t.buttons && t.buttons.make) completionJobs.push(loadImage(t.buttons.make.src));
    });
    return Promise.all(frameJobs.concat(stickerJobs, completionJobs, [
      loadImage('./assets/brand/moari-face.png').then(function (img) { assets.brand.moari = img; }),
      loadImage('./assets/brand/heeheemon-face.png').then(function (img) { assets.brand.heeheemon = img; })
    ]));
  }

  /* ------------------------------------------------------------------ init */
  function init() {
    cacheEls();
    buildFrameButtons();
    buildStickerGrid();
    populateFoodOptions();
    bindEvents();
    refreshUI();
    renderNow();

    Promise.all([loadFonts(), loadAssets()]).then(function () {
      fontsReady = true;
      refreshUI();
      renderNow();
      window.__shareCardMaker.ready = true;
      document.body.setAttribute('data-share-card-ready', 'true');
    });
  }

  // small debug / verification surface (read-only helpers)
  window.__shareCardMaker = {
    ready: false,
    state: state,
    frames: FRAME_REGISTRY,
    stickers: STICKERS,
    seasonal: SEASONAL_ROADMAP,
    ratios: RATIOS,
    render: function () { renderNow(); },
    exportCanvas: renderExportCanvas,
    exportDataURL: function () { return renderExportCanvas().toDataURL('image/png'); },
    windowRect: function (rk) { return currentWindow(rk || state.ratio); },
    completionThemes: COMPLETION_THEMES,
    completionTheme: function () { return state.completionTheme; },
    lastCompletionThemeId: function () { return lastCompletionThemeId; },
    showCompletionTheme: function (themeId) {
      // verification / preview helper: shows the completion screen in a chosen theme (needs a loaded photo)
      if (!hasPhoto() || !completionThemeMap[themeId]) return false;
      applyCompletionTheme(completionThemeMap[themeId]);
      els.completionModal.hidden = false;
      document.body.classList.add('modal-open');
      document.body.style.overflow = 'hidden';
      return true;
    }
  };

  document.addEventListener('DOMContentLoaded', init);
})();
