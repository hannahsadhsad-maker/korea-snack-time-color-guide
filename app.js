(() => {
  'use strict';

  const DATA = window.KOREA_SNACK_TIME_GUIDE;
  if (!DATA || !Array.isArray(DATA.items)) return;

  const ITEMS = DATA.items;
  const CATEGORIES = (Array.isArray(DATA.categories) && DATA.categories.length)
    ? DATA.categories
    : [{ id: 'all', label: 'All' }];
  const CATEGORY_LABEL = new Map(CATEGORIES.map((c) => [c.id, c.label]));

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));

  // Download filename base: 01_Tteokbokki_illustration.webp / 01_Tteokbokki_photo.webp
  const fileSlug = (it) => String(it.en).replace(/[^A-Za-z0-9-]+/g, '_').replace(/^_+|_+$/g, '');
  const fileName = (it, kind) => `${it.id}_${fileSlug(it)}_${kind === 'photo' ? 'photo' : 'illustration'}.webp`;

  const DL_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12"></path><path d="m7 11 5 5 5-5"></path><path d="M5 20h14"></path></svg>';

  // ---------- PDF info (pdf_info.js) ----------
  const pdfInfo = window.KOREA_SNACK_TIME_GUIDE_PDF;
  const pdfMeta = $('#pdf-meta');
  if (pdfMeta && pdfInfo) {
    pdfMeta.textContent = `${pdfInfo.pages} pages · ${pdfInfo.size_mb} MB · ${pdfInfo.paper || 'US Letter'}`;
    const btn = $('.download-btn');
    if (btn && pdfInfo.href) btn.setAttribute('href', pdfInfo.href);
  }
  const lbPdfLink = $('#lb-pdf-link');
  const lbPdfMeta = $('#lb-pdf-meta');
  if (lbPdfLink && pdfInfo) {
    if (pdfInfo.href) lbPdfLink.setAttribute('href', pdfInfo.href);
    if (lbPdfMeta) lbPdfMeta.textContent = `${pdfInfo.pages} pages · ${pdfInfo.size_mb} MB · ${pdfInfo.paper || 'US Letter'}`;
  }

  // ---------- state ----------
  const state = {
    view: 'side',
    category: 'all',
    query: '',
    filtered: ITEMS.slice(),
    current: 0,
  };
  const categoryLabel = (id) => CATEGORY_LABEL.get(id) || id;

  // ---------- render cards ----------
  const grid = $('#card-grid');
  const cardById = new Map();

  ITEMS.forEach((it, index) => {
    const card = document.createElement('article');
    card.className = 'dish-card';
    card.dataset.id = it.id;
    card.dataset.category = it.category || '';
    const loading = index < 4 ? 'eager' : 'lazy';
    card.innerHTML = `
      <div class="card-head">
        <span class="dish-no">#${it.id}</span>
        <span class="dish-page">Book p. ${it.page}</span>
      </div>
      <h3 class="dish-name">
        <button type="button" class="title-btn" data-id="${it.id}" data-mode="both" aria-label="View #${it.id} ${esc(it.ko)}, ${esc(it.en)} — illustration and photo together">
          <span class="dish-ko">${esc(it.ko)}</span>
          <span class="dish-en">${esc(it.en)}</span>
        </button>
      </h3>
      <div class="dish-media">
        <figure class="media-tile media-ill">
          <button type="button" class="media-btn" data-id="${it.id}" data-mode="ill" aria-label="#${it.id} ${esc(it.ko)} ${esc(it.en)} color illustration — enlarge and download">
            <span class="media-frame">
              <img src="${esc(it.ill)}" alt="${esc(it.ko)} ${esc(it.en)} color illustration" width="800" height="510" loading="${loading}" decoding="async">
            </span>
          </button>
          <figcaption><span class="cap-title">Illustration</span><span class="cap-dl" aria-hidden="true">${DL_ICON}</span></figcaption>
        </figure>
        <figure class="media-tile media-photo">
          <button type="button" class="media-btn" data-id="${it.id}" data-mode="photo" aria-label="#${it.id} ${esc(it.ko)} ${esc(it.en)} real photo — enlarge and download">
            <span class="media-frame">
              <img src="${esc(it.photo)}" alt="${esc(it.ko)} ${esc(it.en)} real photo" width="800" height="800" loading="${loading}" decoding="async">
            </span>
          </button>
          <figcaption><span class="cap-title">Real Photo</span><span class="cap-dl" aria-hidden="true">${DL_ICON}</span></figcaption>
        </figure>
      </div>`;
    grid.appendChild(card);
    cardById.set(it.id, card);

    // simple loading state: skeleton shimmer until each image arrives
    $$('.media-frame img', card).forEach((img) => {
      const frame = img.closest('.media-frame');
      const done = () => frame.classList.remove('is-loading');
      if (img.complete && img.naturalWidth > 0) {
        done();
      } else {
        frame.classList.add('is-loading');
        img.addEventListener('load', done, { once: true });
        img.addEventListener('error', done, { once: true });
      }
    });
  });

  // ---------- view toggle ----------
  const viewButtons = $$('.view-btn');
  function setView(view) {
    state.view = view;
    grid.dataset.view = view;
    viewButtons.forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.view === view));
    });
  }
  viewButtons.forEach((btn) => {
    btn.addEventListener('click', () => setView(btn.dataset.view));
  });

  // ---------- category filter ----------
  const catWrap = $('#category-filter');
  CATEGORIES.forEach((cat) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'cat-btn';
    btn.dataset.cat = cat.id;
    btn.textContent = cat.label;
    btn.setAttribute('aria-pressed', String(cat.id === state.category));
    btn.addEventListener('click', () => {
      state.category = cat.id;
      $$('.cat-btn', catWrap).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.cat === state.category)));
      applyFilters();
    });
    catWrap.appendChild(btn);
  });

  // ---------- search + filter ----------
  const searchInput = $('#search');
  const countEl = $('#result-count');
  const tipEl = $('#result-tip');
  const emptyState = $('#empty-state');
  const clearBtn = $('#clear-filters');

  function normalize(s) {
    return String(s)
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function matches(it, q) {
    if (!q) return true;
    // explicit book page: "book p. 11", "p. 11", "p.11", "p11", "page 11"
    const pageMatch = q.match(/^(?:book\s+)?p\.?\s*(\d{1,3})$/);
    if (pageMatch) return it.page === parseInt(pageMatch[1], 10);
    const pageWord = q.match(/^page\s*(\d{1,3})$/);
    if (pageWord) return it.page === parseInt(pageWord[1], 10);
    // explicit dish number: "#11"
    const hashMatch = q.match(/^#\s*(\d{1,3})$/);
    if (hashMatch) return it.no === parseInt(hashMatch[1], 10);
    // bare number: dish number or book page
    const bareMatch = q.match(/^(\d{1,3})$/);
    if (bareMatch) {
      const n = parseInt(bareMatch[1], 10);
      return it.no === n || it.page === n;
    }
    const hay = normalize(`#${it.id} book p. ${it.page} p.${it.page} p${it.page} page ${it.page} ${it.ko} ${it.en} ${categoryLabel(it.category)}`);
    return q.split(' ').every((token) => hay.includes(token));
  }

  function applyFilters() {
    const raw = searchInput.value.trim();
    state.query = raw;
    const q = normalize(raw);
    state.filtered = ITEMS.filter((it) => {
      if (state.category !== 'all' && it.category !== state.category) return false;
      return matches(it, q);
    });

    const visible = new Set(state.filtered.map((it) => it.id));
    ITEMS.forEach((it) => {
      const el = cardById.get(it.id);
      if (el) el.hidden = !visible.has(it.id);
    });

    const n = state.filtered.length;
    const none = n === 0;

    if (none) {
      // show the empty message once (inside the empty state) — no duplicate
      countEl.hidden = true;
      tipEl.hidden = true;
    } else {
      countEl.hidden = false;
      tipEl.hidden = false;
      countEl.textContent = `Showing ${n} references`;
    }

    emptyState.hidden = !none;
    grid.hidden = none;

    if (lightbox.open) {
      if (state.filtered.length === 0) {
        lightbox.close();
      } else {
        const curId = state.filtered[Math.min(state.current, state.filtered.length - 1)]?.id;
        const idx = state.filtered.findIndex((it) => it.id === curId);
        state.current = idx >= 0 ? idx : 0;
        updateLightbox();
      }
    }
  }

  searchInput.addEventListener('input', () => applyFilters());
  clearBtn.addEventListener('click', () => {
    searchInput.value = '';
    state.category = 'all';
    $$('.cat-btn', catWrap).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.cat === 'all')));
    applyFilters();
    searchInput.focus();
  });

  // ---------- lightbox ----------
  const lightbox = $('#lightbox');
  const lightboxPanel = $('#lightbox-panel');
  const lbNo = $('#lb-no');
  const lbPage = $('#lb-page');
  const lbKo = $('#lb-ko');
  const lbEn = $('#lb-en');
  const lbIll = $('#lb-ill');
  const lbPhoto = $('#lb-photo');
  const lbCounter = $('#lb-counter');
  const lbCredit = $('#lb-credit');
  const lbCreditBy = $('#lb-credit-by');
  const lbCreditSource = $('#lb-credit-source');
  const lbCreditLicense = $('#lb-credit-license');
  const lbCreditLink = $('#lb-credit-link');
  const lbMedia = $('#lb-media');
  const lbClose = $('#lb-close');
  const lbPrev = $('#lb-prev');
  const lbNext = $('#lb-next');
  const lbTabs = $$('.lb-tab');
  const lbDlIll = $('#lb-dl-ill');
  const lbDlPhoto = $('#lb-dl-photo');
  const paletteChips = $('#palette-chips');
  const paletteReadout = $('#palette-readout');
  const paletteReadoutDot = $('#palette-readout-dot');
  const paletteReadoutHex = $('#palette-readout-hex');
  const paletteReadoutMsg = $('#palette-readout-msg');
  const lbZoom = $('#lb-zoom');
  const lbZoomImg = $('#lb-zoom-img');
  const lbZoomClose = $('#lb-zoom-close');

  let lastTrigger = null;
  let lastZoomTrigger = null;
  let lbView = 'both';
  let scrollLockY = 0;
  let copyTimer = null;

  function setLightboxView(view) {
    lbView = (view === 'ill' || view === 'photo' || view === 'both') ? view : 'both';
    lbMedia.dataset.view = lbView;
    lbTabs.forEach((tab) => {
      tab.setAttribute('aria-pressed', String(tab.dataset.lbView === lbView));
    });
    const showIll = lbView === 'ill' || lbView === 'both';
    const showPhoto = lbView === 'photo' || lbView === 'both';
    lbDlIll.hidden = !showIll;
    lbDlPhoto.hidden = !showPhoto;
    // The photo credit is shown only in Photos / Side by Side view.
    lbCredit.hidden = !showPhoto;
  }

  lbTabs.forEach((tab) => {
    tab.addEventListener('click', () => setLightboxView(tab.dataset.lbView));
  });

  // ---------- palindrome palette: tap a chip to show + copy its HEX ----------
  function resetPaletteReadout() {
    if (copyTimer) { clearTimeout(copyTimer); copyTimer = null; }
    paletteReadout.hidden = true;
    paletteReadoutMsg.textContent = '';
    $$('.palette-chip', paletteChips).forEach((b) => b.setAttribute('aria-pressed', 'false'));
  }

  async function copyText(text) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch (e) { /* fall through to legacy copy */ }
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.top = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch (e) {
      return false;
    }
  }

  function selectPaletteChip(hex, btn) {
    $$('.palette-chip', paletteChips).forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
    paletteReadoutDot.style.backgroundColor = hex;
    paletteReadoutHex.textContent = hex;
    paletteReadout.hidden = false;
    copyText(hex).then((ok) => {
      paletteReadoutMsg.textContent = ok ? 'Copied!' : 'Selected';
      if (copyTimer) clearTimeout(copyTimer);
      copyTimer = setTimeout(() => { paletteReadoutMsg.textContent = ''; copyTimer = null; }, 2000);
    });
  }

  function renderPalette(it) {
    paletteChips.innerHTML = '';
    resetPaletteReadout();
    (it.palette || []).forEach((hex) => {
      const li = document.createElement('li');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'palette-chip';
      btn.style.backgroundColor = hex;
      btn.title = hex;
      btn.setAttribute('aria-label', `Suggested color ${hex} — tap to copy the HEX code`);
      btn.setAttribute('aria-pressed', 'false');
      btn.addEventListener('click', () => selectPaletteChip(hex, btn));
      li.appendChild(btn);
      paletteChips.appendChild(li);
    });
  }

  function commonsUrl(file) {
    return 'https://commons.wikimedia.org/wiki/File:' + encodeURIComponent(String(file).replace(/ /g, '_'));
  }

  function updateLightbox() {
    const list = state.filtered;
    if (!list.length) return;
    state.current = Math.max(0, Math.min(state.current, list.length - 1));
    const it = list[state.current];

    lbNo.textContent = `#${it.id}`;
    lbPage.textContent = `Book p. ${it.page}`;
    lbKo.textContent = it.ko;
    lbEn.textContent = it.en;
    lbIll.src = it.ill;
    lbIll.alt = `${it.ko} ${it.en} color illustration`;
    lbPhoto.src = it.photo;
    lbPhoto.alt = `${it.ko} ${it.en} real photo`;

    lbCounter.textContent = `${state.current + 1} / ${list.length}`;
    lbPrev.disabled = state.current === 0;
    lbNext.disabled = state.current === list.length - 1;

    renderPalette(it);

    lbCreditBy.textContent = it.credit.by;
    lbCreditSource.textContent = it.credit.source || 'Wikimedia Commons';
    lbCreditLicense.textContent = it.credit.license;
    lbCreditLink.href = commonsUrl(it.credit.file);
    lbCreditLink.textContent = `${it.credit.file} (Wikimedia Commons)`;

    // individual image downloads keep the dish number + English name in the filename
    lbDlIll.setAttribute('href', it.ill);
    lbDlIll.setAttribute('download', fileName(it, 'ill'));
    lbDlPhoto.setAttribute('href', it.photo);
    lbDlPhoto.setAttribute('download', fileName(it, 'photo'));

    setLightboxView(lbView);

    // preload the next/previous images for smoother browsing
    [1, -1].forEach((step) => {
      const neighbor = list[state.current + step];
      if (neighbor) {
        const pre = new Image();
        pre.src = step > 0 ? neighbor.photo : neighbor.ill;
      }
    });
  }

  function openLightbox(id, trigger, mode) {
    const idx = state.filtered.findIndex((it) => it.id === id);
    if (idx < 0) return;
    state.current = idx;
    lastTrigger = trigger || document.activeElement;
    lbView = (mode === 'ill' || mode === 'photo' || mode === 'both') ? mode : 'both';
    updateLightbox();
    scrollLockY = window.scrollY || document.documentElement.scrollTop || 0;
    if (!lightbox.open) lightbox.showModal();
    document.body.classList.add('modal-open');
    lightboxPanel.scrollTop = 0;
    lbClose.focus({ preventScroll: true });
  }

  function closeLightbox() {
    if (lightbox.open) lightbox.close();
  }

  function showPrev() {
    if (state.current <= 0) return;
    state.current -= 1;
    updateLightbox();
  }
  function showNext() {
    if (state.current >= state.filtered.length - 1) return;
    state.current += 1;
    updateLightbox();
  }

  // enlarge the image (original aspect ratio, up to its native 800 px resolution)
  function openZoom(kind, trigger) {
    const it = state.filtered[state.current];
    if (!it) return;
    if (kind === 'photo') {
      lbZoomImg.src = it.photo;
      lbZoomImg.alt = `${it.ko} ${it.en} real photo enlarged`;
    } else {
      lbZoomImg.src = it.ill;
      lbZoomImg.alt = `${it.ko} ${it.en} color illustration enlarged`;
    }
    lastZoomTrigger = trigger || document.activeElement;
    lbZoom.hidden = false;
    lbZoomClose.focus({ preventScroll: true });
  }

  function closeZoom() {
    if (lbZoom.hidden) return;
    lbZoom.hidden = true;
    lbZoomImg.removeAttribute('src');
    if (lastZoomTrigger && typeof lastZoomTrigger.focus === 'function') {
      lastZoomTrigger.focus({ preventScroll: true });
    }
  }

  grid.addEventListener('click', (e) => {
    const hit = e.target.closest('[data-id][data-mode]');
    if (!hit) return;
    openLightbox(hit.dataset.id, hit, hit.dataset.mode);
  });

  $$('.zoom-trigger').forEach((btn) => {
    btn.addEventListener('click', () => openZoom(btn.dataset.zoom, btn));
  });
  lbZoom.addEventListener('click', (e) => {
    if (e.target === lbZoom) closeZoom();
  });
  lbZoomClose.addEventListener('click', closeZoom);

  lbPrev.addEventListener('click', showPrev);
  lbNext.addEventListener('click', showNext);
  lbClose.addEventListener('click', closeLightbox);

  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  lightbox.addEventListener('keydown', (e) => {
    if (!lbZoom.hidden) return;
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      showPrev();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      showNext();
    }
  });

  // Escape: close the enlarged image first, then the popup
  lightbox.addEventListener('cancel', (e) => {
    if (!lbZoom.hidden) {
      e.preventDefault();
      closeZoom();
    }
  });

  // swipe left / right on touch screens to move between references
  let touchStart = null;
  lightboxPanel.addEventListener('touchstart', (e) => {
    if (!lbZoom.hidden) return;
    if (e.touches.length !== 1) {
      touchStart = null;
      return;
    }
    const t = e.touches[0];
    touchStart = { x: t.clientX, y: t.clientY };
  }, { passive: true });
  lightboxPanel.addEventListener('touchend', (e) => {
    if (!touchStart) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - touchStart.x;
    const dy = t.clientY - touchStart.y;
    touchStart = null;
    if (Math.abs(dx) < 45 || Math.abs(dx) < Math.abs(dy) * 1.2) return;
    if (dx < 0) showNext();
    else showPrev();
  }, { passive: true });
  lightboxPanel.addEventListener('touchcancel', () => { touchStart = null; }, { passive: true });

  lightbox.addEventListener('close', () => {
    lbZoom.hidden = true;
    lbZoomImg.removeAttribute('src');
    document.body.classList.remove('modal-open');
    window.scrollTo(0, scrollLockY);
    if (lastTrigger && typeof lastTrigger.focus === 'function') {
      lastTrigger.focus({ preventScroll: true });
    }
  });

  // ---------- credits table ----------
  const creditsBody = $('#credits-body');
  if (creditsBody) {
    const frag = document.createDocumentFragment();
    ITEMS.forEach((it) => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${it.id}</td>
        <td>${esc(it.ko)}<span class="credit-en">${esc(it.en)}</span></td>
        <td>${esc(it.credit.by)}</td>
        <td>${esc(it.credit.license)}</td>
        <td><a href="${esc(commonsUrl(it.credit.file))}" target="_blank" rel="noopener noreferrer">${esc(it.credit.file)}</a></td>`;
      frag.appendChild(tr);
    });
    creditsBody.appendChild(frag);
  }

  // ---------- back to top ----------
  const backTop = $('#back-to-top');
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let ticking = false;
  function updateBackTop() {
    backTop.hidden = !(window.scrollY > 420);
  }
  window.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(() => {
      updateBackTop();
      ticking = false;
    });
  }, { passive: true });
  backTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: prefersReduced.matches ? 'auto' : 'smooth' });
  });

  // initialize
  applyFilters();
  updateBackTop();
})();
