import { STORE_CONFIG } from './config.js?v=20261128-1';
import { CATEGORIES, HERO_SLIDES, LOCAL_PRODUCTS, SUBFILTERS_BY_CATEGORY } from './catalog-data.js?v=20261128-1';
import { normalizeVideosList } from './media-utils.js?v=20261128-1';

if (!Object.hasOwn(HTMLElement.prototype, 'popover')) {
  import('https://unpkg.com/@oddbird/popover-polyfill@latest/dist/popover.min.js').catch(() => {});
}

const state = {
  products: [],
  heroSlides: [],
  dataOrigin: 'LOCAL',
  activeCategory: 'sopladores',
  activeTag: 'all',
  sortBy: 'featured',
  searchQuery: '',
  heroIndex: 0,
  heroTimer: null,
  cart: [],
  modalProduct: null,
  modalVariant: null,
  modalQty: 1,
  modalMedia: [],
  modalMediaIndex: 0,
  toastTimer: null,
  shareFeedbackTimer: null,
};

const els = {
  topBar: document.getElementById('top-bar'),
  announcementList: document.getElementById('announcement-list'),
  dataOriginBadge: document.getElementById('data-origin-badge'),
  siteHeader: document.getElementById('site-header'),
  brandName: document.getElementById('brand-name'),
  brandTagline: document.getElementById('brand-tagline'),
  headerWaLink: document.getElementById('header-wa-link'),
  headerWaNumber: document.getElementById('header-wa-number'),
  bannerWaLink: document.getElementById('banner-wa-link'),
  footerBrand: document.getElementById('footer-brand'),
  footerWaLink: document.getElementById('footer-wa-link'),
  footerWaNum: document.getElementById('footer-wa-num'),
  desktopSearchInput: document.getElementById('desktop-search-input'),
  desktopSearchForm: document.getElementById('desktop-search-form'),
  searchDropdown: document.getElementById('search-dropdown'),
  mobileSearchTrigger: document.getElementById('mobile-search-trigger'),
  mobileSearchDialog: document.getElementById('mobile-search-dialog'),
  mobileSearchClose: document.getElementById('mobile-search-close'),
  mobileSearchInput: document.getElementById('mobile-search-input'),
  mobileSearchResults: document.getElementById('mobile-search-results'),
  megaWrap: document.getElementById('mega-wrap'),
  megaTrigger: document.getElementById('mega-trigger'),
  megaPanel: document.getElementById('mega-panel'),
  megaGrid: document.getElementById('mega-grid'),
  navLinks: document.getElementById('nav-links'),
  heroSlider: document.getElementById('hero-slider'),
  heroTrack: document.getElementById('hero-track'),
  heroPrev: document.getElementById('hero-prev'),
  heroNext: document.getElementById('hero-next'),
  heroDots: document.getElementById('hero-dots'),
  quickCats: document.getElementById('quick-cats'),
  featuredCarousel: document.getElementById('featured-carousel'),
  featuredPrev: document.getElementById('featured-prev'),
  featuredNext: document.getElementById('featured-next'),
  subfilterPills: document.getElementById('subfilter-pills'),
  sortSelect: document.getElementById('sort-select'),
  resultsCount: document.getElementById('results-count'),
  catalogGrid: document.getElementById('catalog-grid'),
  backToTop: document.getElementById('back-to-top'),
  headerCartTotal: document.getElementById('header-cart-total'),
  headerCartCount: document.getElementById('header-cart-count'),
  cartOpenBtn: document.getElementById('cart-open-btn'),
  cartDialog: document.getElementById('cart-dialog'),
  cartCloseBtn: document.getElementById('cart-close-btn'),
  cartCountText: document.getElementById('cart-count-text'),
  cartItems: document.getElementById('cart-items'),
  cartUpsell: document.getElementById('cart-upsell'),
  cartCustomerNote: document.getElementById('cart-customer-note'),
  cartSubtotal: document.getElementById('cart-subtotal'),
  cartWaSubmit: document.getElementById('cart-wa-submit'),
  cartClearBtn: document.getElementById('cart-clear-btn'),
  mobileCartBar: document.getElementById('mobile-cart-bar'),
  mobileCartSummary: document.getElementById('mobile-cart-summary'),
  mobileCartTotal: document.getElementById('mobile-cart-total'),
  mobileCartOpen: document.getElementById('mobile-cart-open'),
  productDialog: document.getElementById('product-dialog'),
  pdClose: document.getElementById('pd-close'),
  pdThumbs: document.getElementById('pd-thumbs'),
  pdMainImg: document.getElementById('pd-main-img'),
  pdVideoStage: document.getElementById('pd-video-stage'),
  pdMediaPrev: document.getElementById('pd-media-prev'),
  pdMediaNext: document.getElementById('pd-media-next'),
  pdZoomBtn: document.getElementById('pd-zoom-btn'),
  catalogHeading: document.getElementById('catalog-heading'),
  catalogSubtitle: document.getElementById('catalog-subtitle'),
  pdBrand: document.getElementById('pd-brand'),
  pdSku: document.getElementById('pd-sku'),
  pdTitle: document.getElementById('pd-title'),
  pdDeliveryText: document.getElementById('pd-delivery-text'),
  pdShareBtn: document.getElementById('pd-share-btn'),
  pdShareLabel: document.getElementById('pd-share-label'),
  pdDesc: document.getElementById('pd-desc'),
  pdSpecs: document.getElementById('pd-specs'),
  pdBoxList: document.getElementById('pd-box-list'),
  pdPrice: document.getElementById('pd-price'),
  pdOldPrice: document.getElementById('pd-old-price'),
  pdCondition: document.getElementById('pd-condition'),
  pdStock: document.getElementById('pd-stock'),
  pdVariantsWrap: document.getElementById('pd-variants-wrap'),
  pdVariants: document.getElementById('pd-variants'),
  pdQtyMinus: document.getElementById('pd-qty-minus'),
  pdQtyVal: document.getElementById('pd-qty-val'),
  pdQtyPlus: document.getElementById('pd-qty-plus'),
  pdAddCart: document.getElementById('pd-add-cart'),
  pdWaDirect: document.getElementById('pd-wa-direct'),
  lightboxDialog: document.getElementById('lightbox-dialog'),
  lightboxClose: document.getElementById('lightbox-close'),
  lightboxImg: document.getElementById('lightbox-img'),
  lightboxVideoStage: document.getElementById('lightbox-video-stage'),
  lightboxPrev: document.getElementById('lightbox-prev'),
  lightboxNext: document.getElementById('lightbox-next'),
  lightboxCounter: document.getElementById('lightbox-counter'),
  cartToast: document.getElementById('cart-toast'),
  toastImg: document.getElementById('toast-img'),
  toastTitle: document.getElementById('toast-title'),
  toastSubtitle: document.getElementById('toast-subtitle'),
  toastOpenCart: document.getElementById('toast-open-cart'),
  srAnnouncements: document.getElementById('sr-announcements'),
};

function formatPrice(value) {
  const num = Number(value) || 0;
  return `${STORE_CONFIG.currency} ${num.toFixed(2)}`;
}

function escapeHtml(text) {
  return String(text ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function buildWaLink(message) {
  return `https://wa.me/${STORE_CONFIG.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

let supportsDisplayTransition;
function canTransitionDisplay() {
  if (supportsDisplayTransition !== undefined) return supportsDisplayTransition;
  if (!window.CSS?.supports?.('transition-behavior', 'allow-discrete') || !document.body) {
    return false;
  }
  const probe = document.createElement('div');
  probe.style.cssText = 'transition: display 1s allow-discrete !important; display: block;';
  document.body.appendChild(probe);
  getComputedStyle(probe).display;
  probe.style.display = 'none';
  supportsDisplayTransition = getComputedStyle(probe).display === 'block';
  probe.remove();
  return supportsDisplayTransition;
}

function supportsTopLayerExit() {
  return Boolean(window.CSS?.supports?.('overlay', 'auto')) && canTransitionDisplay();
}

async function closeTopLayer(dialogEl) {
  if (!dialogEl.open) return;
  if (!supportsTopLayerExit()) {
    dialogEl.setAttribute('data-closing', '');
    const animations = dialogEl.getAnimations({ subtree: true });
    if (animations.length > 0) {
      await Promise.race([
        Promise.allSettled(animations.map((a) => a.finished)),
        new Promise((r) => setTimeout(r, 800)),
      ]);
    }
    if (!dialogEl.hasAttribute('data-closing')) return;
    dialogEl.removeAttribute('data-closing');
  }
  dialogEl.close();
}

function wireDialogDismissal(dialogEl) {
  dialogEl.addEventListener('cancel', (event) => {
    if (event.cancelable) {
      event.preventDefault();
      closeTopLayer(dialogEl);
    }
  });

  if (!('closedBy' in HTMLDialogElement.prototype) && dialogEl.getAttribute('closedby') === 'any') {
    const isOutside = (e) => {
      const r = dialogEl.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    let pressedOutside = false;
    dialogEl.addEventListener('pointerdown', (e) => {
      pressedOutside = isOutside(e);
    });
    dialogEl.addEventListener('pointerup', (e) => {
      if (pressedOutside && isOutside(e)) closeTopLayer(dialogEl);
    });
  }
}

function hasOpenModalDialog() {
  return Boolean(document.querySelector('dialog[open]'));
}

function announceScreenReader(text) {
  if (typeof document.ariaNotify === 'function') {
    document.ariaNotify(text);
    return;
  }
  els.srAnnouncements.textContent = '';
  requestAnimationFrame(() => {
    els.srAnnouncements.textContent = text;
  });
}

/* Carga de productos con validación defensiva (Supabase opcional -> fallback local) */
function isValidProductRow(row) {
  return (
    row &&
    typeof row.nombre === 'string' &&
    row.nombre.trim().length > 0 &&
    Number.isFinite(Number(row.precio)) &&
    typeof row.imagen_url === 'string' &&
    row.imagen_url.trim().length > 0
  );
}

async function loadProducts() {
  const { url, anonKey, table } = STORE_CONFIG.supabase;
  if (url && anonKey) {
    try {
      const endpoint = `${url.replace(/\/+$/, '')}/rest/v1/${table}?activo=eq.true&order=destacado.desc,creado_en.desc`;
      const res = await fetch(endpoint, {
        headers: {
          apikey: anonKey,
          Authorization: `Bearer ${anonKey}`,
        },
      });
      if (res.ok) {
        const rows = await res.json();
        if (Array.isArray(rows)) {
          const validRows = rows.filter(isValidProductRow);
          if (validRows.length > 0) {
            state.products = validRows;
            state.dataOrigin = 'SUPABASE';
            els.dataOriginBadge.textContent = 'Supabase en vivo';
            return;
          }
        }
      }
    } catch {
      // Fallback silencioso a catálogo local validado
    }
  }
  state.products = LOCAL_PRODUCTS.filter(isValidProductRow);
  state.dataOrigin = 'LOCAL';
  els.dataOriginBadge.textContent = 'Catálogo local · WebP';
}

/* Inicialización de marca y enlaces base */
function hydrateStoreBranding() {
  document.title = `${STORE_CONFIG.name} — Catálogo de Equipos Tech`;
  els.brandName.textContent = STORE_CONFIG.name;
  els.brandTagline.textContent = STORE_CONFIG.tagline;
  els.footerBrand.textContent = STORE_CONFIG.name;
  els.headerWaNumber.textContent = STORE_CONFIG.whatsappDisplay;
  els.footerWaNum.textContent = STORE_CONFIG.whatsappDisplay;

  const generalWa = buildWaLink(`Hola ${STORE_CONFIG.name}, quisiera consultar por los equipos disponibles en el catálogo.`);
  els.headerWaLink.href = generalWa;
  els.bannerWaLink.href = buildWaLink(`Hola ${STORE_CONFIG.name}, quisiera consultar disponibilidad de próximos equipos (SSD SATA / NVMe).`);
  els.footerWaLink.href = generalWa;

  els.announcementList.innerHTML = STORE_CONFIG.announcements
    .map((text) => `<li>${escapeHtml(text)}</li>`)
    .join('');
}

/* Navegación, Mega-menú y Categorías rápidas (activación dinámica según productos activos) */
function getResolvedCategories() {
  return CATEGORIES.map((cat) => {
    const items = state.products.filter((p) => p.categoria === cat.id);
    const hasItems = items.length > 0;
    return {
      ...cat,
      active: hasItems,
      count: items.length,
      image: cat.image || items[0]?.imagen_url || '',
    };
  });
}

function renderNavigation() {
  const resolved = getResolvedCategories();

  els.megaGrid.innerHTML = resolved.map((cat) => {
    const status = cat.active ? `${cat.count} disponibles` : (cat.badge || 'Próximamente');
    return `
      <a class="mega-card" href="#catalogo" data-category-pick="${escapeHtml(cat.id)}">
        <strong>${escapeHtml(cat.label)}</strong>
        <span>${escapeHtml(cat.description)}</span>
        <span class="mega-tag">${escapeHtml(status)}</span>
      </a>
    `;
  }).join('');

  els.navLinks.innerHTML = resolved.map((cat) => `
    <li>
      <button type="button" class="${cat.id === state.activeCategory ? 'is-active' : ''}" data-category-pick="${escapeHtml(cat.id)}">
        ${escapeHtml(cat.shortLabel)}${cat.active ? '' : `<span class="soon-chip">Pronto</span>`}
      </button>
    </li>
  `).join('');

  els.quickCats.innerHTML = resolved.map((cat) => `
    <button type="button" class="quick-cat-item ${cat.id === state.activeCategory ? 'is-active' : ''}" data-category-pick="${escapeHtml(cat.id)}">
      <span class="quick-cat-circle">
        ${cat.image
          ? `<img src="${escapeHtml(cat.image)}" alt="${escapeHtml(cat.label)}" width="56" height="56">`
          : `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="4"/><path d="M9 12h6M12 9v6"/></svg>`}
      </span>
      <span class="quick-cat-label">${escapeHtml(cat.shortLabel)}</span>
      ${cat.active ? '' : `<span class="quick-cat-soon">${escapeHtml(cat.badge || 'Próximamente')}</span>`}
    </button>
  `).join('');
}

function handleCategoryPick(catId) {
  const resolved = getResolvedCategories();
  const cat = resolved.find((c) => c.id === catId);
  if (!cat) return;
  closeMegaMenu();
  if (!cat.active) {
    showSimpleToast(
      cat.label,
      'Ingresará pronto al catálogo. Consúltanos por WhatsApp si deseas reservar.',
      'assets/productos/sopladores/x5pro.webp'
    );
    return;
  }
  state.activeCategory = cat.id;
  state.activeTag = 'all';
  renderNavigation();
  renderSubfilters();
  renderCatalogGrid();
  document.getElementById('catalogo')?.scrollIntoView({ behavior: 'smooth' });
}

function toggleMegaMenu(forceOpen) {
  const isOpen = forceOpen ?? els.megaPanel.hidden;
  els.megaPanel.hidden = !isOpen;
  els.megaTrigger.setAttribute('aria-expanded', String(isOpen));
}

function closeMegaMenu() {
  els.megaPanel.hidden = true;
  els.megaTrigger.setAttribute('aria-expanded', 'false');
}

/* Hero Slider (dinámico desde Supabase si hay hero_activo, con fallback a HERO_SLIDES) */
function truncateText(text, maxLen = 155) {
  const clean = String(text || '').trim();
  if (clean.length <= maxLen) return clean;
  return `${clean.slice(0, maxLen).trimEnd()}...`;
}

function formatHeroTitle(name) {
  let clean = String(name || '').trim();
  if (!clean) return 'Equipo destacado';
  if (clean.length > 34) {
    clean = clean.replace(/^(Consola\s+Port[aá]til|Gimbal|Soplador)\s+/i, '');
  }
  if (clean.length > 36) {
    const withoutExtras = clean
      .replace(/\s*\([^)]*\)/g, '')
      .replace(/\s*\+\s*Kit\s+Protecci[oó]n\b/i, '')
      .replace(/\s{2,}/g, ' ')
      .trim();
    if (withoutExtras.length >= 12) clean = withoutExtras;
  }
  return clean;
}

function getResolvedHeroSlides() {
  const dbSlides = state.products
    .filter((p) => Boolean(p.hero_activo))
    .sort((a, b) => (Number(a.hero_orden) || 100) - (Number(b.hero_orden) || 100))
    .map((p) => {
      const bgPhoto = String(p.portada_url || '').trim();
      const rawTheme = p.hero_tema || (bgPhoto ? 'theme-photo' : 'theme-studio');
      const theme = rawTheme === 'theme-photo' && !bgPhoto ? 'theme-studio' : rawTheme;
      return {
        id: `hero-${p.slug}`,
        eyebrow: p.hero_etiqueta || p.badge || p.marca || 'Destacado',
        title: formatHeroTitle(p.nombre),
        subtitle: truncateText(p.hero_subtitulo || p.descripcion, 105),
        price: Number(p.precio) || 0,
        ctaLabel: 'Ver equipo',
        productSlug: p.slug,
        image: p.imagen_url,
        backgroundImage: bgPhoto,
        theme,
      };
    });

  return dbSlides.length > 0 ? dbSlides : HERO_SLIDES;
}

function renderHero() {
  const slides = getResolvedHeroSlides();
  state.heroSlides = slides;
  state.heroIndex = 0;

  els.heroTrack.innerHTML = slides.map((slide, idx) => {
    const isLcp = idx === 0;
    const priorityAttrs = isLcp
      ? 'fetchpriority="high"'
      : 'fetchpriority="low" loading="lazy"';
    const headingTag = isLcp ? 'h1' : 'h2';
    const hasBgPhoto = Boolean(slide.backgroundImage);
    const hasProductImg = Boolean(slide.image);
    return `
      <article class="hero-slide ${escapeHtml(slide.theme || 'theme-studio')}">
        ${hasBgPhoto ? `<img class="hero-bg-img" src="${escapeHtml(slide.backgroundImage)}" alt="" width="1600" height="900" ${priorityAttrs} draggable="false">` : ''}
        <div class="hero-slide-grid">
          <div class="hero-copy">
            <span class="hero-eyebrow">${escapeHtml(slide.eyebrow)}</span>
            <${headingTag}>${escapeHtml(slide.title)}</${headingTag}>
            <p>${escapeHtml(slide.subtitle)}</p>
            <div class="hero-cta-row">
              <span class="hero-price">${formatPrice(slide.price)}</span>
              <button type="button" class="hero-btn" data-open-slug="${escapeHtml(slide.productSlug)}">
                ${escapeHtml(slide.ctaLabel)}
              </button>
            </div>
          </div>
          ${hasProductImg ? `<div class="hero-media">
            <img src="${escapeHtml(slide.image)}" alt="${escapeHtml(slide.title)}" width="400" height="400" ${priorityAttrs} draggable="false">
          </div>` : ''}
        </div>
      </article>
    `;
  }).join('');

  const multiSlide = slides.length > 1;
  els.heroPrev.hidden = !multiSlide;
  els.heroNext.hidden = !multiSlide;
  els.heroDots.hidden = !multiSlide;

  els.heroDots.innerHTML = slides.map((slide, idx) => `
    <button
      type="button"
      class="hero-dot"
      role="tab"
      aria-selected="${idx === 0 ? 'true' : 'false'}"
      aria-label="Ir a ${escapeHtml(slide.title)}"
      data-hero-dot="${idx}"
    ></button>
  `).join('');
  els.heroTrack.style.transform = 'translateX(0%)';
}

function goToHeroSlide(index) {
  const total = state.heroSlides.length;
  if (total === 0) return;
  state.heroIndex = ((index % total) + total) % total;
  els.heroTrack.style.transform = `translateX(-${state.heroIndex * 100}%)`;
  els.heroDots.querySelectorAll('.hero-dot').forEach((dot, idx) => {
    dot.setAttribute('aria-selected', String(idx === state.heroIndex));
  });
}

function startHeroAutoplay() {
  stopHeroAutoplay();
  if (state.heroSlides.length <= 1 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  state.heroTimer = setInterval(() => goToHeroSlide(state.heroIndex + 1), 7000);
}

function stopHeroAutoplay() {
  if (state.heroTimer) {
    clearInterval(state.heroTimer);
    state.heroTimer = null;
  }
}

/* Tarjetas de producto */
function createProductCardHtml(product) {
  const rpmSpec = product.specs?.Motor || '';
  const batSpec = product.specs?.Batería ? product.specs.Batería.split(' ')[0] : '';
  const specsLine = [rpmSpec, batSpec].filter(Boolean).join(' · ') || product.condicion;
  const hasVariants = Array.isArray(product.variantes) && product.variantes.length > 0;
  const hasVideos = normalizeVideosList(product.videos).length > 0;
  const priceNote = hasVariants ? 'Desde' : 'En stock';
  const ctaText = hasVariants ? 'Elegir versión' : 'Agregar';

  return `
    <article class="product-card" data-product-id="${escapeHtml(product.id)}">
      ${product.badge ? `<span class="card-badge">${escapeHtml(product.badge)}</span>` : ''}
      <div class="card-media" data-open-id="${escapeHtml(product.id)}">
        ${hasVideos ? `<span class="card-video-pill">&#9654; Video</span>` : ''}
        <img src="${escapeHtml(product.imagen_url)}" alt="${escapeHtml(product.nombre)}" loading="lazy" width="400" height="400">
      </div>
      <span class="card-brand">${escapeHtml(product.marca || 'Tech')}</span>
      <h3 class="card-title" data-open-id="${escapeHtml(product.id)}">${escapeHtml(product.nombre)}</h3>
      <span class="card-specs-line">${escapeHtml(specsLine)}</span>
      <span class="card-delivery">${escapeHtml(product.condicion)} · ${product.stock} disp.</span>
      <div class="card-price-row">
        <span class="card-price">${formatPrice(product.precio)}</span>
        <span class="card-price-note">${priceNote}</span>
      </div>
      <div class="card-actions">
        <button type="button" class="card-cta-btn" data-quick-action="${escapeHtml(product.id)}">${ctaText}</button>
        <button type="button" class="card-detail-btn" data-open-id="${escapeHtml(product.id)}">Ver</button>
      </div>
    </article>
  `;
}

function renderFeaturedCarousel() {
  const featured = state.products.filter((p) => p.destacado);
  const list = featured.length > 0 ? featured : state.products.slice(0, 6);
  els.featuredCarousel.innerHTML = list.map(createProductCardHtml).join('');
  updateCarouselArrows();
}

function updateCarouselArrows() {
  const el = els.featuredCarousel;
  const maxScroll = el.scrollWidth - el.clientWidth;
  els.featuredPrev.hidden = el.scrollLeft <= 6;
  els.featuredNext.hidden = maxScroll <= 6 || el.scrollLeft >= maxScroll - 6;
}

function renderSubfilters() {
  const categoryItems = state.products.filter((p) => p.categoria === state.activeCategory);
  const categoryFilters = SUBFILTERS_BY_CATEGORY[state.activeCategory] || [];
  if (categoryItems.length <= 1 || categoryFilters.length === 0) {
    els.subfilterPills.innerHTML = '';
    return;
  }

  const availableFilters = categoryFilters.filter(
    (f) => f.id === 'all' || categoryItems.some((p) => Array.isArray(p.tags) && p.tags.includes(f.id))
  );
  if (availableFilters.length <= 1) {
    els.subfilterPills.innerHTML = '';
    return;
  }

  els.subfilterPills.innerHTML = availableFilters.map((f) => `
    <button
      type="button"
      class="filter-pill ${state.activeTag === f.id ? 'is-active' : ''}"
      data-filter-tag="${escapeHtml(f.id)}"
    >
      ${escapeHtml(f.label)}
    </button>
  `).join('');
}

function getFilteredProducts() {
  let list = state.products.filter((p) => !state.activeCategory || p.categoria === state.activeCategory);

  if (state.activeTag !== 'all') {
    list = list.filter((p) => Array.isArray(p.tags) && p.tags.includes(state.activeTag));
  }

  if (state.searchQuery.trim()) {
    const q = state.searchQuery.trim().toLowerCase();
    list = list.filter((p) => {
      const specsText = Object.values(p.specs || {}).join(' ').toLowerCase();
      return (
        p.nombre.toLowerCase().includes(q) ||
        (p.marca || '').toLowerCase().includes(q) ||
        p.descripcion.toLowerCase().includes(q) ||
        specsText.includes(q)
      );
    });
  }

  switch (state.sortBy) {
    case 'price-asc':
      list.sort((a, b) => Number(a.precio) - Number(b.precio));
      break;
    case 'price-desc':
      list.sort((a, b) => Number(b.precio) - Number(a.precio));
      break;
    case 'name-asc':
      list.sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
      break;
    default:
      list.sort((a, b) => Number(Boolean(b.destacado)) - Number(Boolean(a.destacado)));
      break;
  }

  return list;
}

function renderCatalogGrid() {
  const activeCatObj = CATEGORIES.find((c) => c.id === state.activeCategory);
  if (activeCatObj) {
    els.catalogHeading.textContent = `Catálogo de ${activeCatObj.label}`;
    els.catalogSubtitle.textContent = `${activeCatObj.description} Elige especificaciones, compara y arma tu pedido.`;
  }

  const list = getFilteredProducts();
  els.resultsCount.textContent = `${list.length} ${list.length === 1 ? 'equipo' : 'equipos'}`;

  if (list.length === 0) {
    els.catalogGrid.innerHTML = `
      <div style="grid-column: 1 / -1; text-align: center; padding: 36px 16px; background: var(--bg-gray); border-radius: 16px;">
        <strong>No encontramos equipos con ese filtro.</strong>
        <p style="margin: 6px 0 14px; color: var(--ink-muted);">Prueba seleccionando "Todos" o limpiando la búsqueda.</p>
        <button type="button" class="filter-pill is-active" id="reset-filters-btn">Mostrar todos</button>
      </div>
    `;
    document.getElementById('reset-filters-btn')?.addEventListener('click', () => {
      state.activeTag = 'all';
      state.searchQuery = '';
      els.desktopSearchInput.value = '';
      renderSubfilters();
      renderCatalogGrid();
    });
    return;
  }

  els.catalogGrid.innerHTML = list.map(createProductCardHtml).join('');
}

/* Buscador predictivo */
function findSearchMatches(query) {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  return state.products
    .filter((p) => {
      const specsText = Object.values(p.specs || {}).join(' ').toLowerCase();
      return (
        p.nombre.toLowerCase().includes(q) ||
        (p.marca || '').toLowerCase().includes(q) ||
        specsText.includes(q)
      );
    })
    .slice(0, 6);
}

function renderSearchItems(matches, targetEl) {
  if (matches.length === 0) {
    targetEl.innerHTML = `<div class="search-dropdown-head">Sin resultados exactos</div>`;
    return;
  }
  targetEl.innerHTML = `
    <div class="search-dropdown-head">Resultados (${matches.length})</div>
    ${matches
      .map((p) => {
        const metaMain =
          p.specs?.Motor ||
          p.specs?.['Procesador (SoC)'] ||
          p.specs?.Estabilización ||
          p.condicion ||
          '';
        const metaExtra = p.specs?.Batería || p.marca || '';
        const metaLine = [metaMain, metaExtra].filter(Boolean).join(' · ');
        return `
      <button type="button" class="search-item" data-search-open="${escapeHtml(p.id)}">
        <img src="${escapeHtml(p.imagen_url)}" alt="" width="48" height="48">
        <span>
          <span class="search-item-title">${escapeHtml(p.nombre)}</span>
          <span class="search-item-meta">${escapeHtml(metaLine)}</span>
        </span>
        <span class="search-item-price">${formatPrice(p.precio)}</span>
      </button>
    `;
      })
      .join('')}
  `;
}

function buildProductShareUrl(slug) {
  const url = new URL(window.location.href);
  url.search = '';
  url.hash = '';
  const basePath = url.pathname.replace(/\/index\.html$/i, '').replace(/\/+$/, '');
  if (slug) {
    url.pathname = `${basePath}/p/${encodeURIComponent(slug)}/`;
  } else {
    url.pathname = `${basePath}/`;
  }
  return url.toString();
}

function syncUrlProductParam(slug) {
  try {
    const url = new URL(window.location.href);
    if (slug) {
      url.searchParams.set('producto', slug);
    } else {
      url.searchParams.delete('producto');
    }
    window.history.replaceState(null, '', `${url.pathname}${url.search}${url.hash}`);
  } catch {
    // Ignorar en entornos donde history.replaceState esté restringido
  }
}

async function copyCurrentProductLink() {
  const product = state.modalProduct;
  if (!product?.slug) return;
  const shareUrl = buildProductShareUrl(product.slug);

  let copied = false;
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(shareUrl);
      copied = true;
    } catch {
      copied = false;
    }
  }
  if (!copied) {
    const temp = document.createElement('textarea');
    temp.value = shareUrl;
    temp.setAttribute('readonly', '');
    temp.style.cssText = 'position:fixed;opacity:0;pointer-events:none;';
    document.body.appendChild(temp);
    temp.select();
    try {
      copied = document.execCommand('copy');
    } catch {
      copied = false;
    }
    temp.remove();
  }

  clearTimeout(state.shareFeedbackTimer);
  els.pdShareBtn.classList.toggle('is-copied', copied);
  els.pdShareLabel.textContent = copied ? 'Enlace copiado' : 'Copia la URL arriba';
  announceScreenReader(copied ? 'Enlace del producto copiado' : 'Enlace listo en la barra de direcciones');
  state.shareFeedbackTimer = setTimeout(() => {
    els.pdShareBtn.classList.remove('is-copied');
    els.pdShareLabel.textContent = 'Copiar enlace';
  }, 2200);
}

/* Ficha de detalle de producto */
function openProductDialogById(productId) {
  const product = state.products.find((p) => p.id === productId);
  if (!product) return;

  state.modalProduct = product;
  state.modalVariant = Array.isArray(product.variantes) && product.variantes.length > 0
    ? product.variantes[0]
    : null;
  state.modalQty = 1;

  clearTimeout(state.shareFeedbackTimer);
  els.pdShareBtn.classList.remove('is-copied');
  els.pdShareLabel.textContent = 'Copiar enlace';

  hydrateProductDialog();
  syncUrlProductParam(product.slug);
  els.pdThumbs.scrollTop = 0;
  els.productDialog.querySelector('.pd-scroll-body')?.scrollTo(0, 0);
  els.productDialog.showModal();
}

function openProductDialogBySlug(slug) {
  const product = state.products.find((p) => p.slug === slug) || LOCAL_PRODUCTS.find((p) => p.slug === slug);
  if (!product) return;
  if (!state.products.some((p) => p.id === product.id)) {
    state.products.unshift(product);
  }
  openProductDialogById(product.id);
}

function buildVideoMarkup(videoEntry) {
  if (videoEntry.type === 'video') {
    return `
      <video controls playsinline preload="metadata" width="800" height="800">
        <source src="${escapeHtml(videoEntry.embedUrl)}">
      </video>
      <a class="pd-video-fallback-link" href="${escapeHtml(videoEntry.originalUrl)}" target="_blank" rel="noopener noreferrer">Abrir video en nueva pestaña</a>
    `;
  }

  return `
    <iframe
      src="${escapeHtml(videoEntry.embedUrl)}"
      title="${escapeHtml(videoEntry.titulo || 'Video del producto')}"
      loading="lazy"
      allow="autoplay; fullscreen; picture-in-picture"
      allowfullscreen
      referrerpolicy="strict-origin-when-cross-origin"
    ></iframe>
    <a class="pd-video-fallback-link" href="${escapeHtml(videoEntry.originalUrl)}" target="_blank" rel="noopener noreferrer">Abrir en ${escapeHtml(videoEntry.provider)}</a>
  `;
}

function resetProductVideoStage() {
  els.pdVideoStage.hidden = true;
  els.pdVideoStage.innerHTML = '';
  els.pdMainImg.hidden = false;
  els.pdZoomBtn.hidden = false;
}

function resetLightboxVideoStage() {
  els.lightboxVideoStage.hidden = true;
  els.lightboxVideoStage.innerHTML = '';
  els.lightboxImg.hidden = false;
}

function syncActiveThumb(index) {
  const buttons = els.pdThumbs.querySelectorAll('.pd-thumb-btn');
  buttons.forEach((btn, idx) => {
    const active = idx === index;
    btn.classList.toggle('is-active', active);
    if (active) {
      btn.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }
  });
}

function selectModalMedia(index) {
  if (!state.modalMedia.length) return;
  const total = state.modalMedia.length;
  const safeIdx = ((index % total) + total) % total;
  state.modalMediaIndex = safeIdx;
  const item = state.modalMedia[safeIdx];

  if (item.kind === 'video') {
    els.pdMainImg.hidden = true;
    els.pdVideoStage.hidden = false;
    els.pdVideoStage.innerHTML = buildVideoMarkup(item.video);
    els.pdZoomBtn.hidden = false;
  } else {
    resetProductVideoStage();
    els.pdMainImg.src = item.src;
    els.pdMainImg.alt = item.alt;
  }

  const showNav = total > 1;
  els.pdMediaPrev.hidden = !showNav;
  els.pdMediaNext.hidden = !showNav;
  syncActiveThumb(safeIdx);
}

function renderLightboxMedia(index) {
  if (!state.modalMedia.length) return;
  const total = state.modalMedia.length;
  const safeIdx = ((index % total) + total) % total;
  state.modalMediaIndex = safeIdx;
  const item = state.modalMedia[safeIdx];

  if (item.kind === 'video') {
    els.lightboxImg.hidden = true;
    els.lightboxVideoStage.hidden = false;
    els.lightboxVideoStage.innerHTML = buildVideoMarkup(item.video);
    els.lightboxCounter.textContent = `Video · ${safeIdx + 1} / ${total}`;
  } else {
    resetLightboxVideoStage();
    els.lightboxImg.src = item.src;
    els.lightboxImg.alt = item.alt;
    els.lightboxCounter.textContent = `${safeIdx + 1} / ${total}`;
  }

  const showNav = total > 1;
  els.lightboxPrev.hidden = !showNav;
  els.lightboxNext.hidden = !showNav;
  syncActiveThumb(safeIdx);
}

function openLightboxAt(index = state.modalMediaIndex) {
  if (!state.modalMedia.length) return;
  // Detiene cualquier video en segundo plano dentro de la ficha antes de abrir el zoom
  els.pdVideoStage.innerHTML = '';
  renderLightboxMedia(index);
  if (!els.lightboxDialog.open) {
    els.lightboxDialog.showModal();
  }
}

function hydrateProductDialog() {
  const p = state.modalProduct;
  const v = state.modalVariant;
  const activeImage = v?.imagen || p.imagen_url;
  const activePrice = v?.precio ?? p.precio;

  const galleryImages = Array.from(new Set([activeImage, ...(p.imagenes || [p.imagen_url])].filter(Boolean)));
  const productVideos = normalizeVideosList(p.videos);

  state.modalMedia = [
    ...galleryImages.map((imgUrl, idx) => ({
      kind: 'image',
      src: imgUrl,
      alt: `${p.nombre} — vista ${idx + 1}`,
    })),
    ...productVideos.map((vid) => ({
      kind: 'video',
      video: vid,
    })),
  ];
  state.modalMediaIndex = 0;

  els.pdThumbs.innerHTML = state.modalMedia
    .map((item, idx) => {
      if (item.kind === 'video') {
        return `
    <button type="button" class="pd-thumb-btn is-video" data-pd-media-idx="${idx}" aria-label="Reproducir ${escapeHtml(item.video.titulo)}">
      ${item.video.thumbUrl ? `<img src="${escapeHtml(item.video.thumbUrl)}" alt="" width="72" height="72">` : ''}
      <span class="pd-thumb-play">
        <span aria-hidden="true">&#9654;</span>
        <span>Video</span>
      </span>
    </button>
  `;
      }
      return `
    <button type="button" class="pd-thumb-btn ${idx === 0 ? 'is-active' : ''}" data-pd-media-idx="${idx}" aria-label="Ver imagen ${idx + 1}">
      <img src="${escapeHtml(item.src)}" alt="" width="72" height="72">
    </button>
  `;
    })
    .join('');

  selectModalMedia(0);
  els.pdBrand.textContent = p.marca || 'Tech';
  els.pdSku.textContent = p.sku ? `SKU: ${p.sku}` : '';
  els.pdTitle.textContent = p.nombre;
  els.pdDeliveryText.textContent = STORE_CONFIG.deliveryHint;
  els.pdDesc.textContent = p.descripcion;

  els.pdSpecs.innerHTML = Object.entries(p.specs || {})
    .map(
      ([k, val]) => `
    <div class="pd-spec-row">
      <dt>${escapeHtml(k)}</dt>
      <dd>${escapeHtml(val)}</dd>
    </div>
  `
    )
    .join('');

  els.pdBoxList.innerHTML = (p.contenido_caja || [])
    .map((item) => `<li>${escapeHtml(item)}</li>`)
    .join('');

  els.pdPrice.textContent = formatPrice(activePrice);
  if (p.precio_anterior) {
    els.pdOldPrice.hidden = false;
    els.pdOldPrice.textContent = formatPrice(p.precio_anterior);
  } else {
    els.pdOldPrice.hidden = true;
  }

  els.pdCondition.textContent = p.condicion;
  els.pdStock.textContent = `${p.stock} ${p.stock === 1 ? 'unidad disponible' : 'unidades disponibles'}`;

  if (Array.isArray(p.variantes) && p.variantes.length > 0) {
    els.pdVariantsWrap.hidden = false;
    els.pdVariants.innerHTML = p.variantes
      .map(
        (variant) => `
      <button
        type="button"
        class="variant-pill ${variant.id === v?.id ? 'is-selected' : ''}"
        data-variant-id="${escapeHtml(variant.id)}"
      >
        ${escapeHtml(variant.label)} · ${formatPrice(variant.precio)}
      </button>
    `
      )
      .join('');
  } else {
    els.pdVariantsWrap.hidden = true;
    els.pdVariants.innerHTML = '';
  }

  updateModalQtyControls();
  updateModalDirectWaLink();
}

function updateModalQtyControls() {
  const maxStock = Math.max(1, Number(state.modalProduct?.stock || 1));
  state.modalQty = Math.min(Math.max(1, state.modalQty), maxStock);
  els.pdQtyVal.textContent = String(state.modalQty);
  els.pdQtyMinus.disabled = state.modalQty <= 1;
  els.pdQtyPlus.disabled = state.modalQty >= maxStock;
}

function updateModalDirectWaLink() {
  const p = state.modalProduct;
  if (!p) return;
  const v = state.modalVariant;
  const unitPrice = v?.precio ?? p.precio;
  const variantLine = v ? `\n• Versión: ${v.label}` : '';
  const msg = `Hola ${STORE_CONFIG.name}, me interesa consultar/ordenar este equipo:\n• Producto: ${p.nombre}${variantLine}\n• Cantidad: ${state.modalQty}\n• Precio unitario: ${formatPrice(unitPrice)}\n• Total estimado: ${formatPrice(unitPrice * state.modalQty)}\n\n¿Me confirmas disponibilidad y entrega?`;
  els.pdWaDirect.href = buildWaLink(msg);
}

/* Carrito persistente en localStorage */
function loadCart() {
  try {
    const raw = localStorage.getItem(STORE_CONFIG.cartStorageKey);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return;

    state.cart = parsed
      .map((entry) => {
        const product = state.products.find((p) => p.id === entry.productId);
        if (!product || product.stock <= 0) return null;
        const variant = entry.variantId
          ? (product.variantes || []).find((v) => v.id === entry.variantId) || null
          : null;
        const qty = Math.min(Math.max(1, Number(entry.qty) || 1), product.stock);
        return {
          key: `${product.id}::${variant?.id || 'default'}`,
          productId: product.id,
          variantId: variant?.id || null,
          variantLabel: variant?.label || '',
          nombre: product.nombre,
          precio: Number(variant?.precio ?? product.precio),
          imagen: variant?.imagen || product.imagen_url,
          stock: product.stock,
          qty,
        };
      })
      .filter(Boolean);
  } catch {
    state.cart = [];
  }
}

function saveCart() {
  const compact = state.cart.map((item) => ({
    productId: item.productId,
    variantId: item.variantId,
    qty: item.qty,
  }));
  localStorage.setItem(STORE_CONFIG.cartStorageKey, JSON.stringify(compact));
}

function addToCart(product, variant = null, qty = 1, { openDrawer = false } = {}) {
  const key = `${product.id}::${variant?.id || 'default'}`;
  const existing = state.cart.find((item) => item.key === key);
  const unitPrice = Number(variant?.precio ?? product.precio);
  const image = variant?.imagen || product.imagen_url;
  const maxStock = Math.max(1, Number(product.stock || 1));

  if (existing) {
    existing.qty = Math.min(maxStock, existing.qty + qty);
  } else {
    state.cart.push({
      key,
      productId: product.id,
      variantId: variant?.id || null,
      variantLabel: variant?.label || '',
      nombre: product.nombre,
      precio: unitPrice,
      imagen: image,
      stock: maxStock,
      qty: Math.min(maxStock, Math.max(1, qty)),
    });
  }

  saveCart();
  renderCart();

  if (openDrawer) {
    els.cartDialog.showModal();
  } else if (!hasOpenModalDialog()) {
    const label = variant ? `${product.nombre} (${variant.label})` : product.nombre;
    showSimpleToast('Agregaste al carrito', label, image);
  }
}

function updateCartItemQty(key, delta) {
  const item = state.cart.find((i) => i.key === key);
  if (!item) return;
  const nextQty = item.qty + delta;
  if (nextQty <= 0) {
    state.cart = state.cart.filter((i) => i.key !== key);
  } else {
    item.qty = Math.min(item.stock, nextQty);
  }
  saveCart();
  renderCart();
}

function removeCartItem(key) {
  state.cart = state.cart.filter((i) => i.key !== key);
  saveCart();
  renderCart();
}

function clearCart() {
  state.cart = [];
  saveCart();
  renderCart();
}

function getCartTotals() {
  return state.cart.reduce(
    (acc, item) => {
      acc.count += item.qty;
      acc.subtotal += item.precio * item.qty;
      return acc;
    },
    { count: 0, subtotal: 0 }
  );
}

function buildCartWhatsappMessage() {
  const { count, subtotal } = getCartTotals();
  if (count === 0) return '';
  const lines = state.cart.map((item, idx) => {
    const variantStr = item.variantLabel ? ` (${item.variantLabel})` : '';
    const lineSub = formatPrice(item.precio * item.qty);
    return `${idx + 1}. ${item.nombre}${variantStr} × ${item.qty} = ${lineSub}`;
  });
  const note = els.cartCustomerNote.value.trim();
  const noteBlock = note ? `\n\n*Cliente / Entrega:* ${note}` : '';
  return `Hola ${STORE_CONFIG.name}, quiero realizar el siguiente pedido:\n\n${lines.join('\n')}\n\n*Total (${count} ${count === 1 ? 'producto' : 'productos'}):* ${formatPrice(subtotal)}${noteBlock}\n\nQuedo atento para coordinar el pago y envío.`;
}

function renderCart() {
  const { count, subtotal } = getCartTotals();
  const countLabel = `${count} ${count === 1 ? 'producto' : 'productos'}`;
  const formattedTotal = formatPrice(subtotal);

  els.headerCartCount.textContent = String(count);
  els.headerCartTotal.textContent = formattedTotal;
  els.cartCountText.textContent = countLabel;
  els.cartSubtotal.textContent = formattedTotal;

  els.mobileCartBar.hidden = count === 0;
  els.mobileCartSummary.textContent = countLabel;
  els.mobileCartTotal.textContent = formattedTotal;

  if (state.cart.length === 0) {
    els.cartItems.innerHTML = `
      <div class="cart-empty">
        <strong>Tu carrito está vacío</strong>
        <span>Explora los sopladores turbo y arma tu pedido directo por WhatsApp.</span>
      </div>
    `;
    els.cartUpsell.hidden = true;
    els.cartWaSubmit.setAttribute('aria-disabled', 'true');
    els.cartWaSubmit.href = '#';
    els.cartClearBtn.hidden = true;
    return;
  }

  els.cartClearBtn.hidden = false;
  els.cartWaSubmit.removeAttribute('aria-disabled');
  els.cartWaSubmit.href = buildWaLink(buildCartWhatsappMessage());

  els.cartItems.innerHTML = state.cart
    .map(
      (item) => `
    <article class="cart-item">
      <img src="${escapeHtml(item.imagen)}" alt="${escapeHtml(item.nombre)}" width="72" height="72">
      <div>
        <div class="cart-item-top">
          <div>
            <div class="cart-item-title">${escapeHtml(item.nombre)}</div>
            ${item.variantLabel ? `<div class="cart-item-variant">${escapeHtml(item.variantLabel)}</div>` : ''}
          </div>
          <button type="button" class="cart-remove-btn" data-cart-remove="${escapeHtml(item.key)}" aria-label="Quitar ${escapeHtml(item.nombre)}">&times;</button>
        </div>
        <div class="cart-item-bottom">
          <div class="stepper">
            <button type="button" data-cart-dec="${escapeHtml(item.key)}" aria-label="Disminuir cantidad">&minus;</button>
            <span>${item.qty}</span>
            <button type="button" data-cart-inc="${escapeHtml(item.key)}" ${item.qty >= item.stock ? 'disabled' : ''} aria-label="Aumentar cantidad">+</button>
          </div>
          <strong class="cart-item-subtotal">${formatPrice(item.precio * item.qty)}</strong>
        </div>
      </div>
    </article>
  `
    )
    .join('');

  // Bloque "Completa tu compra" con 1 producto que no esté en el carrito
  const inCartIds = new Set(state.cart.map((i) => i.productId));
  const suggestion = state.products.find((p) => !inCartIds.has(p.id) && p.destacado) ||
    state.products.find((p) => !inCartIds.has(p.id));

  if (suggestion) {
    els.cartUpsell.hidden = false;
    els.cartUpsell.innerHTML = `
      <span class="cart-upsell-label">Completa tu pedido</span>
      <div class="cart-upsell-row">
        <img src="${escapeHtml(suggestion.imagen_url)}" alt="" width="48" height="48">
        <div>
          <span class="cart-upsell-title">${escapeHtml(suggestion.nombre)}</span>
          <span class="cart-upsell-price">${formatPrice(suggestion.precio)}</span>
        </div>
        <button type="button" class="cart-upsell-add" data-upsell-add="${escapeHtml(suggestion.id)}">Agregar</button>
      </div>
    `;
  } else {
    els.cartUpsell.hidden = true;
  }
}

/* Toast popover="manual" (modern-web-guidance: persistent-toast-notifications) */
function showSimpleToast(title, subtitle, imgSrc) {
  if (hasOpenModalDialog()) return;
  els.toastImg.src = imgSrc;
  els.toastTitle.textContent = title;
  els.toastSubtitle.textContent = subtitle;

  try {
    if (!els.cartToast.matches(':popover-open')) {
      els.cartToast.showPopover();
    }
  } catch {
    els.cartToast.classList.add(':popover-open');
  }

  announceScreenReader(`${title}. ${subtitle}. Acciones disponibles.`);
  scheduleToastAutoHide();
}

function hideToast() {
  clearTimeout(state.toastTimer);
  try {
    if (els.cartToast.matches(':popover-open')) {
      els.cartToast.hidePopover();
    }
  } catch {
    els.cartToast.classList.remove(':popover-open');
  }
}

function scheduleToastAutoHide() {
  clearTimeout(state.toastTimer);
  state.toastTimer = setTimeout(() => {
    if (els.cartToast.matches(':hover') || els.cartToast.contains(document.activeElement)) {
      scheduleToastAutoHide();
      return;
    }
    hideToast();
  }, 4200);
}

/* Eventos globales y scroll sticky con histéresis */
function bindEvents() {
  // Histéresis en scroll (>140px compacta, <20px restaura)
  let isScrolled = false;
  window.addEventListener(
    'scroll',
    () => {
      const y = window.scrollY;
      if (!isScrolled && y > 140) {
        isScrolled = true;
        els.siteHeader.classList.add('is-scrolled');
        els.topBar.classList.add('is-hidden');
        els.backToTop.hidden = false;
      } else if (isScrolled && y < 20) {
        isScrolled = false;
        els.siteHeader.classList.remove('is-scrolled');
        els.topBar.classList.remove('is-hidden');
        els.backToTop.hidden = true;
      }
    },
    { passive: true }
  );

  els.backToTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  // Mega-menú y selector de categorías
  els.megaTrigger.addEventListener('click', () => toggleMegaMenu());
  document.addEventListener('click', (e) => {
    if (!els.megaWrap.contains(e.target)) closeMegaMenu();
    if (!document.getElementById('desktop-search-wrap').contains(e.target)) {
      els.searchDropdown.hidden = true;
    }
  });

  document.addEventListener('click', (e) => {
    const catBtn = e.target.closest('[data-category-pick]');
    if (catBtn) {
      e.preventDefault();
      handleCategoryPick(catBtn.getAttribute('data-category-pick'));
      return;
    }

    const openSlugBtn = e.target.closest('[data-open-slug]');
    if (openSlugBtn) {
      openProductDialogBySlug(openSlugBtn.getAttribute('data-open-slug'));
      return;
    }

    const openIdBtn = e.target.closest('[data-open-id]');
    if (openIdBtn) {
      openProductDialogById(openIdBtn.getAttribute('data-open-id'));
      return;
    }

    const quickBtn = e.target.closest('[data-quick-action]');
    if (quickBtn) {
      const product = state.products.find((p) => p.id === quickBtn.getAttribute('data-quick-action'));
      if (!product) return;
      if (Array.isArray(product.variantes) && product.variantes.length > 0) {
        openProductDialogById(product.id);
      } else {
        addToCart(product, null, 1);
      }
      return;
    }

    const filterBtn = e.target.closest('[data-filter-tag]');
    if (filterBtn) {
      state.activeTag = filterBtn.getAttribute('data-filter-tag');
      renderSubfilters();
      renderCatalogGrid();
      return;
    }

    const searchOpenBtn = e.target.closest('[data-search-open]');
    if (searchOpenBtn) {
      const id = searchOpenBtn.getAttribute('data-search-open');
      els.searchDropdown.hidden = true;
      if (els.mobileSearchDialog.open) closeTopLayer(els.mobileSearchDialog);
      openProductDialogById(id);
    }
  });

  // Hero slider
  els.heroPrev.addEventListener('click', () => {
    goToHeroSlide(state.heroIndex - 1);
    startHeroAutoplay();
  });
  els.heroNext.addEventListener('click', () => {
    goToHeroSlide(state.heroIndex + 1);
    startHeroAutoplay();
  });
  els.heroDots.addEventListener('click', (e) => {
    const dot = e.target.closest('[data-hero-dot]');
    if (!dot) return;
    goToHeroSlide(Number(dot.getAttribute('data-hero-dot')));
    startHeroAutoplay();
  });
  els.heroSlider.addEventListener('mouseenter', stopHeroAutoplay);
  els.heroSlider.addEventListener('mouseleave', startHeroAutoplay);

  // Carrusel destacados
  els.featuredCarousel.addEventListener('scroll', updateCarouselArrows, { passive: true });
  els.featuredPrev.addEventListener('click', () => {
    els.featuredCarousel.scrollBy({ left: -els.featuredCarousel.clientWidth * 0.75, behavior: 'smooth' });
  });
  els.featuredNext.addEventListener('click', () => {
    els.featuredCarousel.scrollBy({ left: els.featuredCarousel.clientWidth * 0.75, behavior: 'smooth' });
  });

  // Ordenamiento y búsqueda
  els.sortSelect.addEventListener('change', (e) => {
    state.sortBy = e.target.value;
    renderCatalogGrid();
  });

  els.desktopSearchInput.addEventListener('input', (e) => {
    const val = e.target.value;
    state.searchQuery = val;
    renderCatalogGrid();
    if (!val.trim()) {
      els.searchDropdown.hidden = true;
      return;
    }
    renderSearchItems(findSearchMatches(val), els.searchDropdown);
    els.searchDropdown.hidden = false;
  });

  els.desktopSearchForm.addEventListener('submit', (e) => {
    e.preventDefault();
    els.searchDropdown.hidden = true;
    document.getElementById('catalogo')?.scrollIntoView({ behavior: 'smooth' });
  });

  els.mobileSearchTrigger.addEventListener('click', () => {
    els.mobileSearchInput.value = state.searchQuery;
    renderSearchItems(
      state.searchQuery.trim() ? findSearchMatches(state.searchQuery) : state.products.slice(0, 5),
      els.mobileSearchResults
    );
    els.mobileSearchDialog.showModal();
  });

  els.mobileSearchInput.addEventListener('input', (e) => {
    const val = e.target.value;
    state.searchQuery = val;
    renderCatalogGrid();
    renderSearchItems(
      val.trim() ? findSearchMatches(val) : state.products.slice(0, 5),
      els.mobileSearchResults
    );
  });

  els.mobileSearchClose.addEventListener('click', () => closeTopLayer(els.mobileSearchDialog));

  // Ficha de producto
  [els.productDialog, els.lightboxDialog, els.cartDialog, els.mobileSearchDialog].forEach(wireDialogDismissal);

  els.pdClose.addEventListener('click', () => closeTopLayer(els.productDialog));
  els.pdShareBtn.addEventListener('click', copyCurrentProductLink);
  els.productDialog.addEventListener('close', () => {
    resetProductVideoStage();
    syncUrlProductParam(null);
  });

  els.pdThumbs.addEventListener('click', (e) => {
    const mediaBtn = e.target.closest('[data-pd-media-idx]');
    if (!mediaBtn) return;
    const idx = Number(mediaBtn.getAttribute('data-pd-media-idx'));
    const alreadyActive = idx === state.modalMediaIndex;
    selectModalMedia(idx);
    if (alreadyActive && state.modalMedia[idx]?.kind === 'image') {
      openLightboxAt(idx);
    }
  });

  els.pdMainImg.addEventListener('click', () => {
    openLightboxAt(state.modalMediaIndex);
  });

  els.pdMediaPrev.addEventListener('click', (e) => {
    e.stopPropagation();
    selectModalMedia(state.modalMediaIndex - 1);
  });

  els.pdMediaNext.addEventListener('click', (e) => {
    e.stopPropagation();
    selectModalMedia(state.modalMediaIndex + 1);
  });

  els.productDialog.addEventListener('keydown', (e) => {
    if (!els.productDialog.open || els.lightboxDialog.open || state.modalMedia.length <= 1) return;
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      selectModalMedia(state.modalMediaIndex - 1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      selectModalMedia(state.modalMediaIndex + 1);
    }
  });

  els.pdZoomBtn.addEventListener('click', () => {
    openLightboxAt(state.modalMediaIndex);
  });

  els.lightboxPrev.addEventListener('click', () => {
    renderLightboxMedia(state.modalMediaIndex - 1);
  });

  els.lightboxNext.addEventListener('click', () => {
    renderLightboxMedia(state.modalMediaIndex + 1);
  });

  els.lightboxDialog.addEventListener('keydown', (e) => {
    if (!els.lightboxDialog.open || state.modalMedia.length <= 1) return;
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      renderLightboxMedia(state.modalMediaIndex - 1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      renderLightboxMedia(state.modalMediaIndex + 1);
    }
  });

  els.lightboxDialog.addEventListener('close', () => {
    resetLightboxVideoStage();
    if (els.productDialog.open && state.modalMedia.length > 0) {
      selectModalMedia(state.modalMediaIndex);
    }
  });

  els.lightboxClose.addEventListener('click', () => closeTopLayer(els.lightboxDialog));

  els.lightboxDialog.addEventListener('click', (e) => {
    if (
      e.target === els.lightboxDialog ||
      e.target.classList.contains('lightbox-shell') ||
      e.target.classList.contains('lightbox-stage')
    ) {
      closeTopLayer(els.lightboxDialog);
    }
  });

  let lightboxTouchStartX = 0;
  let lightboxTouchStartY = 0;
  els.lightboxDialog.addEventListener(
    'touchstart',
    (e) => {
      if (e.touches.length !== 1) return;
      lightboxTouchStartX = e.touches[0].clientX;
      lightboxTouchStartY = e.touches[0].clientY;
    },
    { passive: true }
  );
  els.lightboxDialog.addEventListener(
    'touchend',
    (e) => {
      if (state.modalMedia.length <= 1 || e.changedTouches.length !== 1) return;
      const dx = e.changedTouches[0].clientX - lightboxTouchStartX;
      const dy = e.changedTouches[0].clientY - lightboxTouchStartY;
      if (Math.abs(dx) >= 45 && Math.abs(dx) > Math.abs(dy)) {
        renderLightboxMedia(state.modalMediaIndex + (dx < 0 ? 1 : -1));
      }
    },
    { passive: true }
  );

  els.pdVariants.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-variant-id]');
    if (!btn || !state.modalProduct) return;
    const found = state.modalProduct.variantes.find((v) => v.id === btn.getAttribute('data-variant-id'));
    if (!found) return;
    state.modalVariant = found;
    hydrateProductDialog();
  });

  els.pdQtyMinus.addEventListener('click', () => {
    state.modalQty -= 1;
    updateModalQtyControls();
    updateModalDirectWaLink();
  });
  els.pdQtyPlus.addEventListener('click', () => {
    state.modalQty += 1;
    updateModalQtyControls();
    updateModalDirectWaLink();
  });

  els.pdAddCart.addEventListener('click', async () => {
    if (!state.modalProduct) return;
    const product = state.modalProduct;
    const variant = state.modalVariant;
    const qty = state.modalQty;
    await closeTopLayer(els.productDialog);
    addToCart(product, variant, qty, { openDrawer: true });
  });

  // Carrito drawer
  els.cartOpenBtn.addEventListener('click', () => {
    hideToast();
    els.cartDialog.showModal();
  });
  els.mobileCartOpen.addEventListener('click', () => {
    hideToast();
    els.cartDialog.showModal();
  });
  els.cartCloseBtn.addEventListener('click', () => closeTopLayer(els.cartDialog));
  els.cartClearBtn.addEventListener('click', clearCart);
  els.cartCustomerNote.addEventListener('input', () => {
    if (state.cart.length > 0) {
      els.cartWaSubmit.href = buildWaLink(buildCartWhatsappMessage());
    }
  });

  els.cartDialog.addEventListener('click', (e) => {
    const incBtn = e.target.closest('[data-cart-inc]');
    if (incBtn) {
      updateCartItemQty(incBtn.getAttribute('data-cart-inc'), 1);
      return;
    }
    const decBtn = e.target.closest('[data-cart-dec]');
    if (decBtn) {
      updateCartItemQty(decBtn.getAttribute('data-cart-dec'), -1);
      return;
    }
    const rmBtn = e.target.closest('[data-cart-remove]');
    if (rmBtn) {
      removeCartItem(rmBtn.getAttribute('data-cart-remove'));
      return;
    }
    const upsellBtn = e.target.closest('[data-upsell-add]');
    if (upsellBtn) {
      const prod = state.products.find((p) => p.id === upsellBtn.getAttribute('data-upsell-add'));
      if (prod) addToCart(prod, prod.variantes?.[0] || null, 1, { openDrawer: false });
    }
  });

  // Toast actions
  els.toastOpenCart.addEventListener('click', () => {
    hideToast();
    els.cartDialog.showModal();
  });
  els.cartToast.addEventListener('mouseenter', () => clearTimeout(state.toastTimer));
  els.cartToast.addEventListener('mouseleave', scheduleToastAutoHide);
  els.cartToast.addEventListener('focusin', () => clearTimeout(state.toastTimer));
  els.cartToast.addEventListener('focusout', scheduleToastAutoHide);
}

function applyInitialUrlParams() {
  const params = new URLSearchParams(window.location.search);
  const categoryParam = params.get('categoria')?.trim();
  const productSlug = params.get('producto')?.trim();

  if (categoryParam) {
    const resolved = getResolvedCategories();
    const matchedCat = resolved.find((c) => c.id === categoryParam && c.active);
    if (matchedCat) {
      state.activeCategory = matchedCat.id;
      state.activeTag = 'all';
      renderNavigation();
      renderSubfilters();
      renderCatalogGrid();
    }
  }

  if (productSlug) {
    const product =
      state.products.find((p) => p.slug === productSlug) ||
      LOCAL_PRODUCTS.find((p) => p.slug === productSlug);
    if (product) {
      if (product.categoria && state.activeCategory !== product.categoria) {
        state.activeCategory = product.categoria;
        state.activeTag = 'all';
        renderNavigation();
        renderSubfilters();
        renderCatalogGrid();
      }
      openProductDialogBySlug(productSlug);
    }
  }
}

async function init() {
  hydrateStoreBranding();
  await loadProducts();
  loadCart();
  renderNavigation();
  renderHero();
  renderFeaturedCarousel();
  renderSubfilters();
  renderCatalogGrid();
  renderCart();
  bindEvents();
  startHeroAutoplay();
  applyInitialUrlParams();
}

init();
