/* ==========================================================================
   Korea Snack Time — Share Your Snack! share card maker
   100% client-side: the uploaded photo never leaves the browser.
   Canvas renders the share card at 1080px wide (1:1, 4:5, 9:16).
   ========================================================================== */
(function () {
  'use strict';

  /* ---------- Data & constants ---------- */
  var DATA = (window.KOREA_SNACK_TIME_DATA && window.KOREA_SNACK_TIME_DATA.items) || [];
  var itemById = {};
  DATA.forEach(function (it) { itemById[it.id] = it; });

  var STAMP_TEXT = '#KoreaSnackTime  #moari  #heeheemon';
  var HASHTAG_LINE = '#KoreaSnackTime #moari #heeheemon #KoreanFoodColoring #MyKoreaTime @moaristory @heeheemonstory';
  var HANDLES_TEXT = '@moaristory  ·  @heeheemonstory';
  var SERIES_TEXT = 'My Korea Time · Bold & Easy Coloring Series';
  var COPYRIGHT_TEXT = '© HANNA SONG · 2026 ART IP STUDIO';
  var SHARE_TITLE = 'Korea Snack Time — Share Your Snack!';

  var SAMPLE_SRC = './assets/illustrations/01.webp';
  var BRAND_SRC = {
    moari: './assets/brand/moari-face.png',
    heeheemon: './assets/brand/heeheemon-face.png'
  };

  var RATIOS = {
    '1:1': { w: 1080, h: 1080, short: '1:1', name: 'Square', sub: 'Feed', label: '1:1 Square' },
    '4:5': { w: 1080, h: 1350, short: '4:5', name: 'Portrait', sub: 'Recommended', label: '4:5 Portrait' },
    '9:16': { w: 1080, h: 1920, short: '9:16', name: 'Story', sub: 'Story & TikTok', label: '9:16 Story' }
  };

  var THEMES = {
    cream: {
      key: 'cream', name: 'Cream Polaroid',
      bg: '#FBF3E4', bgDot: 'rgba(63,42,30,0.055)',
      kicker: '#C4432A', sparkle: '#F4B942',
      titleA: '#D94F35', titleB: '#F4B942', titleStroke: '#3F2A1E', titleShadow: 'rgba(63,42,30,0.42)',
      sub: '#5A4131', faceDisc: null,
      frameFill: '#FFFDF7', frameLine: '#D2B592', frameBorderW: 4, frameShadow: 'rgba(63,42,30,0.24)',
      paperFill: '#FFFFFF', paperLine: '#EADBC6',
      tapeA: 'rgba(244,185,66,0.72)', tapeB: 'rgba(222,109,139,0.55)', tapeStripe: 'rgba(255,253,247,0.6)',
      lipInk: '#5A4131', lipEmpty: '#8A6A52',
      pillBg: '#FBE3A8', pillLine: '#E3B45A', pillInk: '#3F2A1E', pillNum: '#C4432A', pillDot: '#8A6A52',
      stampBg: '#D94F35', stampInk: '#FFF8EC', stampDash: 'rgba(255,248,236,0.78)', stampShadow: 'rgba(63,42,30,0.22)',
      footInk: '#3F2A1E', footMid: '#5A4131', footSoft: '#7A5C46'
    },
    coral: {
      key: 'coral', name: 'Coral Picnic',
      bg: '#D94F35', bgCheck: 'rgba(255,247,232,0.065)',
      kicker: '#FFE3A6', sparkle: '#FFE3A6',
      titleA: '#FFF7E8', titleB: '#FAD15C', titleStroke: '#3F1F14', titleShadow: 'rgba(40,18,10,0.5)',
      sub: '#FFEBD3', faceDisc: null,
      frameFill: '#FFFDF7', frameLine: '#3F1F14', frameBorderW: 5, frameShadow: 'rgba(40,18,10,0.34)',
      paperFill: '#FFFFFF', paperLine: '#EFE2D0',
      tapeA: 'rgba(255,247,232,0.8)', tapeB: 'rgba(250,209,92,0.86)', tapeStripe: 'rgba(217,79,53,0.35)',
      lipInk: '#5A4131', lipEmpty: '#8A6A52',
      pillBg: '#FFFDF7', pillLine: '#F4B942', pillInk: '#3F2A1E', pillNum: '#C4432A', pillDot: '#8A6A52',
      stampBg: '#F4B942', stampInk: '#2F1E14', stampDash: 'rgba(47,30,20,0.5)', stampShadow: 'rgba(40,18,10,0.3)',
      footInk: '#FFF7E8', footMid: '#FFE9D2', footSoft: '#F9D5BD'
    },
    night: {
      key: 'night', name: 'Cozy Night Market',
      bgTop: '#24150E', bgMid: '#33200F', bgBottom: '#3F2A1E',
      kicker: '#F4B942', sparkle: '#F4B942',
      titleA: '#F4B942', titleB: '#FFF3DC', titleStroke: '#170D08', titleShadow: 'rgba(0,0,0,0.55)',
      sub: '#F6E3C8', faceDisc: '#FFF6E6',
      frameFill: '#FFFDF7', frameLine: '#F4B942', frameBorderW: 5, frameShadow: 'rgba(0,0,0,0.5)',
      paperFill: '#FFFFFF', paperLine: '#EFE2D0',
      tapeA: 'rgba(244,185,66,0.82)', tapeB: 'rgba(244,185,66,0.82)', tapeStripe: 'rgba(47,30,20,0.3)',
      lipInk: '#5A4131', lipEmpty: '#8A6A52',
      pillBg: '#F4B942', pillLine: null, pillInk: '#2B1B12', pillNum: '#8F2A17', pillDot: '#5A3A12',
      stampBg: '#F4B942', stampInk: '#2B1B12', stampDash: 'rgba(43,27,18,0.5)', stampShadow: 'rgba(0,0,0,0.45)',
      footInk: '#FFF3DC', footMid: '#E8CDAE', footSoft: '#C9AB8C'
    }
  };

  var F_JUA = '"Jua", "Gowun Dodum", sans-serif';
  var F_BODY = '"Gowun Dodum", "Noto Sans KR", sans-serif';
  var F_FRED = '"Fredoka", "Jua", sans-serif';

  var SIDE_M = 60;
  var FRAME_PAD = 22;
  var IMG_PAD = 24;

  /* ---------- State ---------- */
  var state = {
    image: null,       // { source, w, h } uploaded artwork
    hasUpload: false,
    uploadUrl: null,
    uploadName: '',
    theme: 'cream',
    ratio: '1:1',
    foodId: '',
    artist: '',
    stampOn: true
  };

  var assets = { moari: null, heeheemon: null, sample: null };
  var els = {};
  var renderQueued = false;
  var rafId = 0;
  var toastTimer = 0;
  var copyResetTimer = 0;
  var fontsReady = false;

  /* ---------- Small utilities ---------- */
  function $(id) { return document.getElementById(id); }
  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function foodItem() {
    return state.foodId && itemById[state.foodId] ? itemById[state.foodId] : null;
  }

  function normalizeArtist(raw) {
    var s = String(raw || '').replace(/\s+/g, ' ').trim();
    if (!s) return '';
    if (!/\s/.test(s) && s.charAt(0) !== '@' && /^[A-Za-z0-9._]+$/.test(s)) s = '@' + s;
    s = s.replace(/@@+/g, '@');
    if (s.length > 28) s = s.slice(0, 28);
    return s;
  }

  function artistDisplay() {
    return normalizeArtist(state.artist);
  }

  function buildCaption() {
    var food = foodItem();
    var artist = artistDisplay();
    var lines = [];
    if (food) {
      lines.push('Share Your Snack! 🍙 Today\'s Korea Snack Time page: #' + food.id + ' ' + food.ko + ' (' + food.en + ') — freshly colored!');
    } else {
      lines.push('Share Your Snack! 🍙 I just colored a page from Korea Snack Time!');
    }
    lines.push('Colored' + (artist ? ' by ' + artist : '') + ' with moari & heeheemon — coloring is my favorite snack break. What\'s your favorite Korean snack? 🖍️✨');
    lines.push(HASHTAG_LINE);
    return lines.join('\n');
  }

  /* ======================================================================
     Canvas helpers
     ====================================================================== */
  function roundRectPath(ctx, x, y, w, h, r) {
    var rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  }

  function seededRandom(seed) {
    var s = seed >>> 0;
    return function () {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  function sparkle(ctx, cx, cy, r, color) {
    ctx.save();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(cx, cy - r);
    ctx.quadraticCurveTo(cx + r * 0.2, cy - r * 0.2, cx + r, cy);
    ctx.quadraticCurveTo(cx + r * 0.2, cy + r * 0.2, cx, cy + r);
    ctx.quadraticCurveTo(cx - r * 0.2, cy + r * 0.2, cx - r, cy);
    ctx.quadraticCurveTo(cx - r * 0.2, cy - r * 0.2, cx, cy - r);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function glow(ctx, cx, cy, r0, r1, color, W, H) {
    var rg = ctx.createRadialGradient(cx, cy, r0, cx, cy, r1);
    rg.addColorStop(0, color);
    rg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = rg;
    ctx.fillRect(0, 0, W, H);
  }

  function drawStringLights(ctx, W, y0, sag, count) {
    var x0 = -12, x1 = W + 12;
    var cy = y0 + sag * 2.2;
    ctx.save();
    ctx.strokeStyle = 'rgba(16,9,6,0.9)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo(W / 2, cy, x1, y0);
    ctx.stroke();
    var colors = ['#F4B942', '#FFE7A8', '#F4B942', '#F08A4B'];
    for (var i = 0; i < count; i++) {
      var t = (i + 0.5) / count;
      var mt = 1 - t;
      var bx = mt * mt * x0 + 2 * mt * t * (W / 2) + t * t * x1;
      var by = mt * mt * y0 + 2 * mt * t * cy + t * t * y0;
      var rg = ctx.createRadialGradient(bx, by + 10, 1, bx, by + 10, 32);
      rg.addColorStop(0, 'rgba(250,210,110,0.55)');
      rg.addColorStop(1, 'rgba(250,210,110,0)');
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(bx, by + 10, 32, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#1C100B';
      ctx.fillRect(bx - 4, by + 1, 8, 7);
      ctx.fillStyle = colors[i % colors.length];
      ctx.beginPath();
      ctx.ellipse(bx, by + 12, 6.5, 8.5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawBackground(ctx, theme, W, H, big) {
    if (theme.key === 'cream') {
      ctx.fillStyle = theme.bg;
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = theme.bgDot;
      var step = 38;
      var row = 0;
      for (var yy = 22; yy < H; yy += step, row++) {
        for (var xx = (row % 2 ? 22 + step / 2 : 22); xx < W; xx += step) {
          ctx.beginPath();
          ctx.arc(xx, yy, 2.1, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      var g = ctx.createLinearGradient(0, 0, 0, H * 0.5);
      g.addColorStop(0, 'rgba(255,255,255,0.4)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H * 0.5);
    } else if (theme.key === 'coral') {
      ctx.fillStyle = theme.bg;
      ctx.fillRect(0, 0, W, H);
      var gc = ctx.createLinearGradient(0, 0, W, H);
      gc.addColorStop(0, 'rgba(238,106,40,0.5)');
      gc.addColorStop(0.45, 'rgba(217,79,53,0)');
      gc.addColorStop(1, 'rgba(130,34,20,0.5)');
      ctx.fillStyle = gc;
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = theme.bgCheck;
      var s = 64;
      for (var x = 0; x < W; x += s * 2) ctx.fillRect(x, 0, s, H);
      for (var y = 0; y < H; y += s * 2) ctx.fillRect(0, y, W, s);
    } else {
      var gn = ctx.createLinearGradient(0, 0, 0, H);
      gn.addColorStop(0, theme.bgTop);
      gn.addColorStop(0.55, theme.bgMid);
      gn.addColorStop(1, theme.bgBottom);
      ctx.fillStyle = gn;
      ctx.fillRect(0, 0, W, H);
      glow(ctx, W, 90, 30, 720, 'rgba(244,185,66,0.30)', W, H);
      glow(ctx, W - 40, H * 0.34, 20, 640, 'rgba(217,79,53,0.26)', W, H);
      glow(ctx, W * 0.22, H * 0.94, 10, 700, 'rgba(244,185,66,0.16)', W, H);
      var rnd = seededRandom(H * 7 + 13);
      var count = big ? 46 : 30;
      var headerLimit = big ? 350 : 250;
      ctx.save();
      for (var i = 0; i < count; i++) {
        var sx = rnd() * W;
        var sy = 40 + rnd() * (H - 80);
        var sr = 1.2 + rnd() * 1.9;
        var alpha = 0.3 + rnd() * 0.5;
        if (sy < headerLimit && sx > 80 && sx < W - 80) continue;
        if (sy > H - 170 && sx > 120 && sx < W - 120) continue;
        ctx.globalAlpha = alpha;
        ctx.fillStyle = '#FFF3DC';
        ctx.beginPath();
        ctx.arc(sx, sy, sr, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      drawStringLights(ctx, W, big ? 24 : 18, big ? 26 : 22, big ? 12 : 10);
    }
  }

  /* ---------- Header: Share Your Snack! / KOREA SNACK TIME / faces ---------- */
  function drawHeader(ctx, theme, W, big) {
    var top = big ? (theme.key === 'night' ? 112 : 78) : (theme.key === 'night' ? 62 : 42);
    var kSize = big ? 32 : 26;
    var tSize = big ? 86 : 68;
    var sSize = big ? 32 : 27;
    var moariH = big ? 92 : 74;
    var heeH = Math.round(moariH * 0.84);

    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // Kicker
    ctx.font = '400 ' + kSize + 'px ' + F_JUA;
    ctx.fillStyle = theme.kicker;
    var kText = 'Share Your Snack!';
    var kY = top + kSize * 0.6;
    ctx.fillText(kText, W / 2, kY);
    var kW = ctx.measureText(kText).width;
    sparkle(ctx, W / 2 - kW / 2 - kSize * 0.95, kY, kSize * 0.42, theme.sparkle);
    sparkle(ctx, W / 2 + kW / 2 + kSize * 0.95, kY, kSize * 0.42, theme.sparkle);
    var y = kY + kSize * 0.6 + (big ? 10 : 6);

    // Title: KOREA SNACK TIME (two-tone, brown stroke + offset shadow)
    var ts = tSize;
    function measureTitle(size) {
      ctx.font = '400 ' + size + 'px ' + F_JUA;
      var gap = Math.round(size * 0.24);
      return { w1: ctx.measureText('KOREA').width, w2: ctx.measureText('SNACK TIME').width, gap: gap };
    }
    var mt = measureTitle(ts);
    var maxTW = W - 140;
    if (mt.w1 + mt.gap + mt.w2 > maxTW) {
      ts = Math.floor(ts * maxTW / (mt.w1 + mt.gap + mt.w2));
      mt = measureTitle(ts);
    }
    var strokeW = Math.round(ts * 0.19);
    var totalW = mt.w1 + mt.gap + mt.w2;
    var tx = Math.round((W - totalW) / 2);
    var ty = Math.round(y + ts * 0.86);
    ctx.save();
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.lineWidth = strokeW;
    ctx.strokeStyle = theme.titleStroke;
    ctx.shadowColor = theme.titleShadow;
    ctx.shadowOffsetY = Math.round(ts * 0.085);
    ctx.shadowBlur = 0;
    ctx.strokeText('KOREA', tx, ty);
    ctx.strokeText('SNACK TIME', tx + mt.w1 + mt.gap, ty);
    ctx.shadowColor = 'transparent';
    ctx.shadowOffsetY = 0;
    ctx.strokeText('KOREA', tx, ty);
    ctx.strokeText('SNACK TIME', tx + mt.w1 + mt.gap, ty);
    ctx.fillStyle = theme.titleA;
    ctx.fillText('KOREA', tx, ty);
    ctx.fillStyle = theme.titleB;
    ctx.fillText('SNACK TIME', tx + mt.w1 + mt.gap, ty);
    ctx.restore();
    y += ts * 1.0 + (big ? 14 : 8);

    // Faces row: [moari] with moari & heeheemon [heeheemon]
    var subText = 'with moari & heeheemon';
    ctx.font = '400 ' + sSize + 'px ' + F_BODY;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    var subW = ctx.measureText(subText).width;
    var moariW = Math.round(moariH * (1656 / 1500));
    var heeW = Math.round(heeH * (1485 / 1200));
    var gapF = big ? 20 : 14;
    var rowW = moariW + gapF + subW + gapF + heeW;
    var rx = Math.round((W - rowW) / 2);
    var rowCy = Math.round(y + moariH / 2);
    if (theme.faceDisc) {
      ctx.fillStyle = theme.faceDisc;
      ctx.beginPath();
      ctx.arc(rx + moariW / 2, rowCy, moariH * 0.68, 0, Math.PI * 2);
      ctx.fill();
    }
    if (assets.moari) ctx.drawImage(assets.moari.source, rx, rowCy - moariH / 2, moariW, moariH);
    rx += moariW + gapF;
    ctx.fillStyle = theme.sub;
    ctx.fillText(subText, rx, rowCy + 2);
    rx += subW + gapF;
    if (theme.faceDisc) {
      ctx.fillStyle = theme.faceDisc;
      ctx.beginPath();
      ctx.arc(rx + heeW / 2, rowCy, heeH * 0.72, 0, Math.PI * 2);
      ctx.fill();
    }
    if (assets.heeheemon) ctx.drawImage(assets.heeheemon.source, rx, rowCy - heeH / 2, heeW, heeH);
    y = rowCy + moariH / 2;
    ctx.restore();
    return y;
  }

  /* ---------- Food pill badge ---------- */
  function foodPillMetrics(ctx, theme, food, big) {
    var sNum = big ? 29 : 25, sKo = big ? 35 : 30, sEn = big ? 28 : 24;
    ctx.save();
    ctx.font = '700 ' + sNum + 'px ' + F_FRED;
    var wNum = ctx.measureText('#' + food.id).width;
    ctx.font = '400 ' + sKo + 'px ' + F_JUA;
    var wKo = ctx.measureText(food.ko).width;
    ctx.font = '400 ' + sEn + 'px ' + F_BODY;
    var wEn = ctx.measureText(food.en).width;
    ctx.restore();
    var g = big ? 12 : 10;
    var dotW = big ? 9 : 8;
    var padX = big ? 24 : 19;
    var h = big ? 62 : 52;
    return {
      sNum: sNum, sKo: sKo, sEn: sEn, wNum: wNum, wKo: wKo, wEn: wEn,
      g: g, dotW: dotW, padX: padX, h: h,
      w: Math.ceil(wNum + g + wKo + g + dotW + g + wEn + padX * 2)
    };
  }

  function drawFoodPill(ctx, theme, food, big, anchorX, cy, align) {
    var m = foodPillMetrics(ctx, theme, food, big);
    var x = align === 'right' ? anchorX - m.w : (align === 'center' ? anchorX - m.w / 2 : anchorX);
    var y = cy - m.h / 2;
    ctx.save();
    if (theme.pillLine) {
      ctx.fillStyle = theme.pillBg;
      roundRectPath(ctx, x, y, m.w, m.h, m.h / 2);
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = theme.pillLine;
      roundRectPath(ctx, x + 1.25, y + 1.25, m.w - 2.5, m.h - 2.5, (m.h - 2.5) / 2);
      ctx.stroke();
    } else {
      ctx.shadowColor = 'rgba(0,0,0,0.18)';
      ctx.shadowBlur = 8;
      ctx.shadowOffsetY = 3;
      ctx.fillStyle = theme.pillBg;
      roundRectPath(ctx, x, y, m.w, m.h, m.h / 2);
      ctx.fill();
      ctx.shadowColor = 'transparent';
      ctx.shadowBlur = 0;
      ctx.shadowOffsetY = 0;
    }
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    var cx = x + m.padX;
    var mid = cy + 1;
    ctx.font = '700 ' + m.sNum + 'px ' + F_FRED;
    ctx.fillStyle = theme.pillNum;
    ctx.fillText('#' + food.id, cx, mid);
    cx += m.wNum + m.g;
    ctx.font = '400 ' + m.sKo + 'px ' + F_JUA;
    ctx.fillStyle = theme.pillInk;
    ctx.fillText(food.ko, cx, mid + 1);
    cx += m.wKo + m.g;
    ctx.fillStyle = theme.pillDot;
    ctx.beginPath();
    ctx.arc(cx + m.dotW / 2, mid, m.dotW * 0.4, 0, Math.PI * 2);
    ctx.fill();
    cx += m.dotW + m.g;
    ctx.font = '400 ' + m.sEn + 'px ' + F_BODY;
    ctx.fillStyle = theme.pillInk;
    ctx.fillText(food.en, cx, mid);
    ctx.restore();
    return m;
  }

  /* ---------- Polaroid frame lip (artist + food badge) ---------- */
  function computeLip(ctx, innerW, big) {
    var lh = big ? 54 : 46;
    var fontArt = big ? 33 : 29;
    var artist = artistDisplay();
    var food = foodItem();
    var artistW = 0, badgeW = 0;
    if (artist) {
      ctx.save();
      ctx.font = '400 ' + fontArt + 'px ' + F_BODY;
      artistW = ctx.measureText('Colored by ' + artist).width;
      ctx.restore();
    }
    if (food) badgeW = foodPillMetrics(ctx, THEMES.cream, food, big).w;
    var gap = 24;
    var rows = 0, mode = 'empty';
    if (artist && food) {
      if (artistW + gap + badgeW <= innerW - 8) { rows = 1; mode = 'split'; }
      else { rows = 2; mode = 'stack'; }
    } else if (artist) { rows = 1; mode = 'artist'; }
    else if (food) { rows = 1; mode = 'food'; }

    var padTop = rows === 0 ? 0 : (big ? 26 : 18);
    var padBottom = rows === 0 ? 0 : (big ? 26 : 18);
    var lipH = rows === 0 ? (big ? 64 : 46) : (padTop + rows * lh + padBottom);
    return { rows: rows, mode: mode, lipH: lipH, lh: lh, fontArt: fontArt, padTop: padTop, padBottom: padBottom, artistW: artistW, badgeW: badgeW };
  }

  function drawLip(ctx, theme, box, big) {
    var lip = box.lip;
    var centerX = box.x + box.w / 2;
    var artist = artistDisplay();
    var food = foodItem();
    ctx.save();
    ctx.textBaseline = 'middle';
    if (lip.mode === 'empty') {
      ctx.font = '400 ' + (big ? 28 : 22) + 'px ' + F_BODY;
      ctx.fillStyle = theme.lipEmpty;
      ctx.textAlign = 'center';
      ctx.fillText('Share Your Snack!  ·  Korea Snack Time', centerX, box.paperBottom + lip.lipH / 2 + 1);
    } else if (lip.mode === 'split') {
      var cy = box.paperBottom + lip.padTop + lip.lh / 2;
      ctx.font = '400 ' + lip.fontArt + 'px ' + F_BODY;
      ctx.fillStyle = theme.lipInk;
      ctx.textAlign = 'left';
      ctx.fillText('Colored by ' + artist, box.px + 4, cy + 1);
      drawFoodPill(ctx, theme, food, big, box.px + box.pw - 4, cy, 'right');
    } else if (lip.mode === 'artist') {
      var cy2 = box.paperBottom + lip.padTop + lip.lh / 2;
      ctx.font = '400 ' + lip.fontArt + 'px ' + F_BODY;
      ctx.fillStyle = theme.lipInk;
      ctx.textAlign = 'center';
      ctx.fillText('Colored by ' + artist, box.px + box.pw / 2, cy2 + 1);
    } else if (lip.mode === 'food') {
      var cy3 = box.paperBottom + lip.padTop + lip.lh / 2;
      drawFoodPill(ctx, theme, food, big, box.px + box.pw / 2, cy3, 'center');
    } else if (lip.mode === 'stack') {
      var row1 = box.paperBottom + lip.padTop + lip.lh / 2;
      var row2 = row1 + lip.lh;
      ctx.font = '400 ' + lip.fontArt + 'px ' + F_BODY;
      ctx.fillStyle = theme.lipInk;
      ctx.textAlign = 'center';
      ctx.fillText('Colored by ' + artist, box.px + box.pw / 2, row1 + 1);
      drawFoodPill(ctx, theme, food, big, box.px + box.pw / 2, row2, 'center');
    }
    ctx.restore();
  }

  /* ---------- Washi tape + frame ---------- */
  function drawTape(ctx, cx, cy, angle, w, h, fill, stripe) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);
    ctx.shadowColor = 'rgba(63,42,30,0.18)';
    ctx.shadowBlur = 8;
    ctx.shadowOffsetY = 3;
    ctx.fillStyle = fill;
    roundRectPath(ctx, -w / 2, -h / 2, w, h, 6);
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.shadowOffsetY = 0;
    ctx.shadowBlur = 0;
    ctx.save();
    roundRectPath(ctx, -w / 2, -h / 2, w, h, 6);
    ctx.clip();
    ctx.strokeStyle = stripe;
    ctx.lineWidth = 7;
    for (var i = -h; i < w + h; i += 26) {
      ctx.beginPath();
      ctx.moveTo(-w / 2 + i, -h / 2);
      ctx.lineTo(-w / 2 + i + h, h / 2);
      ctx.stroke();
    }
    ctx.restore();
    ctx.restore();
  }

  function drawArtwork(ctx, box) {
    var img = state.image || assets.sample;
    if (!img) return;
    var pad = box.imgPad;
    var availW = box.pw - pad * 2;
    var availH = box.ph - pad * 2;
    if (availW <= 10 || availH <= 10) return;
    var scale = Math.min(availW / img.w, availH / img.h);
    var dw = img.w * scale;
    var dh = img.h * scale;
    var dx = box.px + (box.pw - dw) / 2;
    var dy = box.py + (box.ph - dh) / 2;
    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img.source, dx, dy, dw, dh);
    ctx.restore();
  }

  function drawFrame(ctx, theme, box, big) {
    var x = box.x, y = box.y, w = box.w, h = box.h;
    var rad = big ? 46 : 40;
    // frame fill + shadow
    ctx.save();
    ctx.shadowColor = theme.frameShadow;
    ctx.shadowBlur = big ? 44 : 36;
    ctx.shadowOffsetY = big ? 18 : 14;
    ctx.fillStyle = theme.frameFill;
    roundRectPath(ctx, x, y, w, h, rad);
    ctx.fill();
    ctx.restore();
    // frame border
    var bw = theme.frameBorderW;
    ctx.save();
    ctx.lineWidth = bw;
    ctx.strokeStyle = theme.frameLine;
    roundRectPath(ctx, x + bw / 2, y + bw / 2, w - bw, h - bw, rad - bw / 2);
    ctx.stroke();
    ctx.restore();
    // paper
    var prad = big ? 28 : 24;
    ctx.save();
    ctx.shadowColor = 'rgba(63,42,30,0.12)';
    ctx.shadowBlur = 12;
    ctx.shadowOffsetY = 4;
    ctx.fillStyle = theme.paperFill;
    roundRectPath(ctx, box.px, box.py, box.pw, box.ph, prad);
    ctx.fill();
    ctx.restore();
    // artwork clipped to paper
    ctx.save();
    roundRectPath(ctx, box.px, box.py, box.pw, box.ph, prad);
    ctx.clip();
    ctx.fillStyle = theme.paperFill;
    ctx.fillRect(box.px, box.py, box.pw, box.ph);
    drawArtwork(ctx, box);
    ctx.restore();
    // paper border
    ctx.save();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = theme.paperLine;
    roundRectPath(ctx, box.px + 1.25, box.py + 1.25, box.pw - 2.5, box.ph - 2.5, prad - 1.25);
    ctx.stroke();
    ctx.restore();
    // washi tape on top corners
    var tapeW = big ? 168 : 150, tapeH = big ? 48 : 44;
    var inset = big ? 62 : 54;
    drawTape(ctx, x + inset, y + 4, -0.52, tapeW, tapeH, theme.tapeA, theme.tapeStripe);
    drawTape(ctx, x + w - inset, y + 4, 0.52, tapeW, tapeH, theme.tapeB, theme.tapeStripe);
    // lip
    drawLip(ctx, theme, box, big);
  }

  /* ---------- Hashtag stamp ---------- */
  function drawStamp(ctx, theme, cx, cy, big) {
    var text = STAMP_TEXT;
    var maxTextW = 1080 - SIDE_M * 2 - 84;
    var fs = big ? 44 : 38;
    ctx.save();
    ctx.font = '700 ' + fs + 'px ' + F_FRED;
    var tw = ctx.measureText(text).width;
    if (tw > maxTextW) {
      fs = Math.floor(fs * maxTextW / tw);
      ctx.font = '700 ' + fs + 'px ' + F_FRED;
      tw = ctx.measureText(text).width;
    }
    var padX = big ? 44 : 36;
    var w = Math.ceil(tw + padX * 2);
    var h = big ? 92 : 76;
    ctx.translate(cx, cy);
    ctx.rotate(-2 * Math.PI / 180);
    ctx.save();
    ctx.shadowColor = theme.stampShadow;
    ctx.shadowBlur = 16;
    ctx.shadowOffsetY = 6;
    ctx.fillStyle = theme.stampBg;
    roundRectPath(ctx, -w / 2, -h / 2, w, h, h * 0.32);
    ctx.fill();
    ctx.restore();
    ctx.save();
    ctx.strokeStyle = theme.stampDash;
    ctx.lineWidth = 3;
    ctx.setLineDash([13, 9]);
    ctx.lineCap = 'round';
    roundRectPath(ctx, -w / 2 + 9, -h / 2 + 9, w - 18, h - 18, h * 0.32 - 8);
    ctx.stroke();
    ctx.restore();
    ctx.fillStyle = theme.stampInk;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '700 ' + fs + 'px ' + F_FRED;
    ctx.fillText(text, 0, 2);
    ctx.restore();
  }

  /* ---------- Footer ---------- */
  function drawFooterBlock(ctx, theme, W, top, m) {
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '700 ' + m.s1 + 'px ' + F_FRED;
    ctx.fillStyle = theme.footInk;
    ctx.fillText(HANDLES_TEXT, W / 2, top + m.h1 / 2 + 1);
    var y2 = top + m.h1 + m.g12;
    ctx.font = '400 ' + m.s2 + 'px ' + F_BODY;
    ctx.fillStyle = theme.footMid;
    ctx.fillText(SERIES_TEXT, W / 2, y2 + m.h2 / 2);
    var y3 = y2 + m.h2 + m.g23;
    ctx.font = '400 ' + m.s3 + 'px ' + F_BODY;
    ctx.fillStyle = theme.footSoft;
    try { ctx.letterSpacing = '2.5px'; } catch (e) {}
    ctx.fillText(COPYRIGHT_TEXT, W / 2, y3 + m.h3 / 2);
    try { ctx.letterSpacing = '0px'; } catch (e) {}
    ctx.restore();
  }

  function computeFooterMetrics(big) {
    var s1 = big ? 36 : 30, s2 = big ? 26 : 22, s3 = big ? 23 : 20;
    var h1 = s1 * 1.3, h2 = s2 * 1.3, h3 = s3 * 1.3;
    var g12 = big ? 20 : 16, g23 = big ? 14 : 10;
    return { s1: s1, s2: s2, s3: s3, h1: h1, h2: h2, h3: h3, g12: g12, g23: g23, blockH: h1 + g12 + h2 + g23 + h3 };
  }

  /* ---------- Main render ---------- */
  function renderCard() {
    var canvas = els.canvas;
    if (!canvas) return;
    var ratio = RATIOS[state.ratio];
    var W = ratio.w, H = ratio.h;
    var big = state.ratio === '9:16';
    if (canvas.width !== W) canvas.width = W;
    if (canvas.height !== H) canvas.height = H;
    var ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, W, H);

    var theme = THEMES[state.theme];
    drawBackground(ctx, theme, W, H, big);

    var headerBottom = drawHeader(ctx, theme, W, big);

    // Bottom stack: footer, hashtag stamp
    var fm = computeFooterMetrics(big);
    var bottomPad = big ? 58 : 38;
    var footerTop = H - bottomPad - fm.blockH;
    var stampOn = state.stampOn;
    var stampH = big ? 92 : 76;
    var gapStampFoot = big ? 28 : 18;
    var gapFrameStamp = big ? 36 : 22;
    var blockBottom = footerTop - gapStampFoot;
    var stampTop = stampOn ? blockBottom - stampH : blockBottom;

    var frameGapTop = big ? 36 : 22;
    var frameY = headerBottom + frameGapTop;
    var frameBottom = stampOn ? stampTop - gapFrameStamp : blockBottom;
    var frameH = Math.floor(frameBottom - frameY);

    var maxFrameW = W - SIDE_M * 2;
    var framePad = big ? 30 : FRAME_PAD;
    var imgPad = big ? 34 : IMG_PAD;
    var artRef = state.image || assets.sample;

    // Solve frame width: portrait artwork in 1:1 / 4:5 gets a snugger polaroid
    var frameW = maxFrameW;
    var lip = computeLip(ctx, frameW - framePad * 2, big);
    if (!big && artRef && (artRef.w / artRef.h) < 0.98) {
      for (var pass = 0; pass < 2; pass++) {
        var paperHGuess = frameH - framePad - lip.lipH;
        var artHGuess = paperHGuess - imgPad * 2;
        var targetPaperW = Math.min(maxFrameW - framePad * 2, Math.max(600, artHGuess * (artRef.w / artRef.h) + imgPad * 2));
        frameW = Math.round(targetPaperW + framePad * 2);
        lip = computeLip(ctx, frameW - framePad * 2, big);
      }
    }

    var frameX = Math.round((W - frameW) / 2);
    var paperX = frameX + framePad;
    var paperW = frameW - framePad * 2;
    var paperY = frameY + framePad;
    var paperH = Math.max(120, frameH - framePad - lip.lipH);
    var box = {
      x: frameX, y: frameY, w: frameW, h: frameH,
      pad: framePad, imgPad: imgPad, lipH: lip.lipH, lip: lip,
      px: paperX, py: paperY, pw: paperW, ph: paperH,
      paperBottom: paperY + paperH
    };
    drawFrame(ctx, theme, box, big);

    if (stampOn) drawStamp(ctx, theme, W / 2, stampTop + stampH / 2, big);

    drawFooterBlock(ctx, theme, W, footerTop, fm);

    // Accessibility label
    var food = foodItem();
    var parts = [theme.name + ' frame', ratio.label + ' (' + W + ' by ' + H + ')'];
    if (food) parts.push('#' + food.id + ' ' + food.ko + ' ' + food.en + ' badge');
    parts.push(stampOn ? 'hashtag stamp on' : 'hashtag stamp off');
    canvas.setAttribute('aria-label', (state.hasUpload ? 'Your share card: ' : 'Sample share card: ') + parts.join(', '));
    canvas.dataset.theme = state.theme;
    canvas.dataset.ratio = state.ratio;
  }

  function scheduleRender() {
    if (renderQueued) return;
    renderQueued = true;
    rafId = window.requestAnimationFrame(function () {
      renderQueued = false;
      renderCard();
    });
  }

  function flushRender() {
    if (renderQueued) {
      window.cancelAnimationFrame(rafId);
      renderQueued = false;
    }
    renderCard();
  }

  /* ======================================================================
     UI state
     ====================================================================== */
  function updateUi() {
    var ratio = RATIOS[state.ratio];
    var theme = THEMES[state.theme];
    var uploaded = state.hasUpload;

    els.previewBadge.textContent = uploaded ? 'Ready to share' : 'Sample preview';
    els.previewBadge.classList.toggle('is-ready', uploaded);
    els.previewNote.textContent = uploaded
      ? ratio.w + ' × ' + ratio.h + 'px PNG · ' + theme.name + ' · ' + ratio.label + (state.stampOn ? ' · hashtag stamp on' : ' · hashtag stamp off')
      : 'Sample preview · Upload your colored page to make it yours.';
    els.downloadSub.textContent = ratio.w + ' × ' + ratio.h + ' · PNG';

    [els.btnDownload, els.btnCopy, els.btnShare].forEach(function (b) { b.disabled = !uploaded; });
    els.actionsHint.hidden = uploaded;

    var cap = buildCaption();
    if (els.captionPreview.value !== cap) els.captionPreview.value = cap;
    autosizeCaption();

    els.themeBtns.forEach(function (b) {
      b.setAttribute('aria-pressed', b.dataset.theme === state.theme ? 'true' : 'false');
    });
    els.ratioBtns.forEach(function (b) {
      b.setAttribute('aria-pressed', b.dataset.ratio === state.ratio ? 'true' : 'false');
    });

    els.previewCard.dataset.theme = state.theme;
    els.previewCard.dataset.ratio = state.ratio;
    els.previewCard.classList.toggle('is-ready', uploaded);
  }

  function refresh() {
    updateUi();
    scheduleRender();
  }

  function autosizeCaption() {
    var ta = els.captionPreview;
    if (!ta) return;
    ta.style.height = 'auto';
    var h = Math.max(148, ta.scrollHeight + 4);
    ta.style.height = h + 'px';
  }

  /* ======================================================================
     Toast / status
     ====================================================================== */
  function showToast(msg, ms) {
    if (!els.toast) return;
    els.toast.textContent = msg;
    els.toast.classList.add('is-visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      els.toast.classList.remove('is-visible');
    }, ms || 2800);
  }

  /* ======================================================================
     Upload handling (local only — nothing is sent anywhere)
     ====================================================================== */
  function showUploadError(msg) {
    els.uploadError.textContent = msg;
    els.uploadError.hidden = false;
  }
  function hideUploadError() {
    els.uploadError.hidden = true;
    els.uploadError.textContent = '';
  }

  function handleFile(file) {
    hideUploadError();
    if (!file) return;
    if (!file.type || file.type.indexOf('image/') !== 0) {
      showUploadError('That file isn’t an image. Please choose a JPG, PNG, or WEBP photo of your colored page.');
      return;
    }
    var url = URL.createObjectURL(file);
    var img = new Image();
    img.decoding = 'async';
    img.onload = function () {
      if (!img.naturalWidth || !img.naturalHeight) {
        URL.revokeObjectURL(url);
        showUploadError('We couldn’t open that image. Please try a different JPG, PNG, or WEBP photo.');
        return;
      }
      if (state.uploadUrl) URL.revokeObjectURL(state.uploadUrl);
      state.uploadUrl = url;
      state.image = { source: img, w: img.naturalWidth, h: img.naturalHeight };
      state.hasUpload = true;
      state.uploadName = file.name || 'colored-page.png';

      els.thumb.src = url;
      els.thumb.hidden = false;
      els.uploadFilename.textContent = state.uploadName;
      els.dropzone.classList.add('has-file');
      els.dropzoneEmpty.hidden = true;
      els.dropzoneFile.hidden = false;
      els.shareTip.hidden = true;

      refresh();
      showToast('Your colored page is ready! Pick a frame and share your snack.');
    };
    img.onerror = function () {
      URL.revokeObjectURL(url);
      showUploadError('We couldn’t open that image. Please try a different JPG, PNG, or WEBP photo (on iPhone, export HEIC photos as JPG first).');
    };
    img.src = url;
  }

  /* ======================================================================
     Export / copy / share
     ====================================================================== */
  function exportFilename() {
    return state.foodId ? 'korea-snack-time-share-' + state.foodId + '.png' : 'korea-snack-time-share.png';
  }

  function canvasToBlob() {
    return new Promise(function (resolve, reject) {
      try {
        els.canvas.toBlob(function (blob) {
          if (blob) resolve(blob);
          else reject(new Error('export failed'));
        }, 'image/png');
      } catch (e) {
        reject(e);
      }
    });
  }

  function downloadBlob(blob, filename) {
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.rel = 'noopener';
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
  }

  function legacyCopy(text) {
    try {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.top = '0';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      ta.setSelectionRange(0, text.length);
      var ok = false;
      try { ok = document.execCommand && document.execCommand('copy'); } catch (e2) { ok = false; }
      document.body.removeChild(ta);
      return !!ok;
    } catch (e) {
      return false;
    }
  }

  function copyText(text) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      return navigator.clipboard.writeText(text).then(
        function () { return true; },
        function () { return legacyCopy(text); }
      );
    }
    return Promise.resolve(legacyCopy(text));
  }

  function selectCaptionPreview() {
    var ta = els.captionPreview;
    ta.classList.add('is-selected');
    try { ta.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (e) { ta.scrollIntoView(); }
    try { ta.focus({ preventScroll: true }); } catch (e2) { ta.focus(); }
    ta.select();
    try { ta.setSelectionRange(0, ta.value.length); } catch (e3) {}
    window.setTimeout(function () { ta.classList.remove('is-selected'); }, 3200);
  }

  function flashCopied() {
    els.copyLabel.textContent = 'Copied!';
    els.btnCopy.classList.add('is-copied');
    window.clearTimeout(copyResetTimer);
    copyResetTimer = window.setTimeout(function () {
      els.copyLabel.textContent = 'Copy Caption & Hashtags';
      els.btnCopy.classList.remove('is-copied');
    }, 1900);
  }

  function onDownloadClick() {
    if (!state.hasUpload) return;
    flushRender();
    var name = exportFilename();
    canvasToBlob().then(function (blob) {
      downloadBlob(blob, name);
      showToast('Saved ' + name + ' — ready to post!');
    }).catch(function () {
      showToast('Sorry, the PNG couldn’t be created. Please try again.');
    });
  }

  function onCopyClick() {
    if (!state.hasUpload) return;
    var text = els.captionPreview.value || buildCaption();
    copyText(text).then(function (ok) {
      if (ok) {
        flashCopied();
        showToast('Caption & hashtags copied! Paste it with your PNG.');
      } else {
        selectCaptionPreview();
        showToast('Copy isn’t available here — we selected the caption for you. Press Ctrl+C or long-press to copy.');
      }
    });
  }

  function desktopFallback(blob, filename, text) {
    return copyText(text).then(function (copied) {
      downloadBlob(blob, filename);
      if (copied) flashCopied();
      els.shareTip.hidden = false;
      if (copied) {
        els.shareTip.innerHTML = '<strong>This browser can’t open a share sheet, so we got you ready to post:</strong> your PNG (<code>' + escapeHtml(filename) + '</code>) is saved and the caption + hashtags are copied. Open Instagram, TikTok, or X and paste it in!';
        showToast('PNG saved + caption copied — paste into your favorite app!');
      } else {
        els.shareTip.innerHTML = '<strong>This browser can’t open a share sheet, so your PNG (<code>' + escapeHtml(filename) + '</code>) is saved.</strong> We couldn’t copy the caption automatically, so it’s selected below — press Ctrl+C (or long-press → Copy) and paste it into Instagram, TikTok, or X.';
        selectCaptionPreview();
        showToast('PNG saved — your caption is selected to copy.');
      }
    });
  }

  function onShareClick() {
    if (!state.hasUpload) return;
    flushRender();
    els.shareTip.hidden = true;
    canvasToBlob().then(function (blob) {
      var filename = exportFilename();
      var text = els.captionPreview.value || buildCaption();
      var file;
      try {
        file = new File([blob], filename, { type: 'image/png' });
      } catch (e) {
        return desktopFallback(blob, filename, text);
      }
      var canNative = false;
      try {
        canNative = typeof navigator.share === 'function' &&
          typeof navigator.canShare === 'function' &&
          navigator.canShare({ files: [file] }) === true;
      } catch (e2) {
        canNative = false;
      }
      if (canNative) {
        navigator.share({ files: [file], title: SHARE_TITLE, text: text }).then(function () {
          showToast('Thanks for sharing your snack!');
        }, function (err) {
          if (err && err.name === 'AbortError') {
            showToast('Sharing cancelled — your card is still here when you’re ready.');
          } else {
            desktopFallback(blob, filename, text);
          }
        });
      } else {
        desktopFallback(blob, filename, text);
      }
    }).catch(function () {
      showToast('Sorry, the card couldn’t be created. Please try again.');
    });
  }

  /* ======================================================================
     Init
     ====================================================================== */
  function cacheEls() {
    els = {
      canvas: $('card-canvas'),
      previewCard: $('preview-card'),
      previewBadge: $('preview-badge'),
      previewNote: $('preview-note'),
      dropzone: $('dropzone'),
      dropzoneEmpty: $('dropzone-empty'),
      dropzoneFile: $('dropzone-file'),
      fileInput: $('file-input'),
      uploadThumb: $('upload-thumb'),
      uploadFilename: $('upload-filename'),
      uploadError: $('upload-error'),
      foodSelect: $('food-select'),
      artistInput: $('artist-input'),
      hashtagToggle: $('hashtag-toggle'),
      btnDownload: $('btn-download'),
      btnCopy: $('btn-copy'),
      btnCopyLabel: $('btn-copy-label'),
      btnShare: $('btn-share'),
      downloadSub: $('download-sub'),
      actionsHint: $('actions-hint'),
      shareTip: $('share-tip'),
      captionPreview: $('caption-preview'),
      toast: $('toast'),
      themeBtns: Array.prototype.slice.call(document.querySelectorAll('.theme-btn')),
      ratioBtns: Array.prototype.slice.call(document.querySelectorAll('.ratio-btn'))
    };
    els.copyLabel = els.btnCopyLabel;
    els.thumb = els.uploadThumb;
    els.captionPreview.style.overflow = 'hidden';
    els.captionPreview.style.resize = 'none';
  }

  function populateFoodOptions() {
    var sel = els.foodSelect;
    DATA.forEach(function (it) {
      var opt = document.createElement('option');
      opt.value = it.id;
      opt.textContent = '#' + it.id + ' ' + it.ko + ' · ' + it.en;
      sel.appendChild(opt);
    });
  }

  function loadImage(src) {
    return new Promise(function (resolve) {
      var img = new Image();
      img.onload = function () {
        resolve({ source: img, w: img.naturalWidth, h: img.naturalHeight });
      };
      img.onerror = function () { resolve(null); };
      img.src = src;
    });
  }

  function bindEvents() {
    // Theme buttons
    els.themeBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (state.theme === btn.dataset.theme) return;
        state.theme = btn.dataset.theme;
        els.shareTip.hidden = true;
        refresh();
      });
    });

    // Ratio buttons
    els.ratioBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (state.ratio === btn.dataset.ratio) return;
        state.ratio = btn.dataset.ratio;
        refresh();
      });
    });

    // Food select
    els.foodSelect.addEventListener('change', function () {
      state.foodId = els.foodSelect.value || '';
      refresh();
    });

    // Artist input
    els.artistInput.addEventListener('input', function () {
      state.artist = els.artistInput.value;
      refresh();
    });

    // Hashtag stamp toggle
    els.hashtagToggle.addEventListener('change', function () {
      state.stampOn = !!els.hashtagToggle.checked;
      refresh();
    });

    // Upload: file input
    els.fileInput.addEventListener('change', function () {
      var files = els.fileInput.files;
      if (files && files.length) handleFile(files[0]);
      els.fileInput.value = '';
    });

    // Upload: keyboard access on the dropzone label
    els.dropzone.addEventListener('keydown', function (e) {
      if (e.target !== els.dropzone) return;
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') {
        e.preventDefault();
        els.fileInput.click();
      }
    });

    // Upload: drag & drop
    var dz = els.dropzone;
    ['dragenter', 'dragover'].forEach(function (evt) {
      dz.addEventListener(evt, function (e) {
        e.preventDefault();
        e.stopPropagation();
        dz.classList.add('is-dragover');
      });
    });
    dz.addEventListener('dragleave', function (e) {
      e.preventDefault();
      if (!dz.contains(e.relatedTarget)) dz.classList.remove('is-dragover');
    });
    dz.addEventListener('drop', function (e) {
      e.preventDefault();
      e.stopPropagation();
      dz.classList.remove('is-dragover');
      var dt = e.dataTransfer;
      if (dt && dt.files && dt.files.length) handleFile(dt.files[0]);
    });
    // Prevent the browser from opening a dropped file elsewhere on the page
    window.addEventListener('dragover', function (e) { e.preventDefault(); });
    window.addEventListener('drop', function (e) { e.preventDefault(); });

    // Actions
    els.btnDownload.addEventListener('click', onDownloadClick);
    els.btnCopy.addEventListener('click', onCopyClick);
    els.btnShare.addEventListener('click', onShareClick);
  }

  function loadFonts() {
    if (!document.fonts || typeof document.fonts.load !== 'function') return Promise.resolve();
    var loads = [];
    try {
      loads.push(document.fonts.load('400 40px "Jua"', 'KOREA SNACK TIME Share Your Snack! with moari & heeheemon 떡볶이'));
      loads.push(document.fonts.load('400 24px "Gowun Dodum"', 'with moari & heeheemon Colored by @hanna_test © HANNA SONG 2026'));
      loads.push(document.fonts.load('700 30px "Fredoka"', '#KoreaSnackTime #moari #heeheemon @moaristory @heeheemonstory 0123456789'));
    } catch (e) {}
    return Promise.all(loads.map(function (p) { return p.catch(function () {}); }))
      .then(function () { return document.fonts.ready; })
      .catch(function () {});
  }

  function init() {
    cacheEls();
    populateFoodOptions();
    bindEvents();
    // Draw the sample card as soon as fonts + assets are ready.
    Promise.all([
      loadFonts(),
      loadImage(BRAND_SRC.moari),
      loadImage(BRAND_SRC.heeheemon),
      loadImage(SAMPLE_SRC)
    ]).then(function (res) {
      assets.moari = res[1];
      assets.heeheemon = res[2];
      assets.sample = res[3];
      fontsReady = true;
      refresh();
      document.documentElement.classList.add('is-ready');
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
