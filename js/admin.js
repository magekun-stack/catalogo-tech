import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.49.4/+esm';
import { STORE_CONFIG } from './config.js?v=20261127-15';
import { CATEGORIES } from './catalog-data.js?v=20261127-15';
import { compressImageToWebp, parseVideoUrl } from './media-utils.js?v=20261127-15';

const STORAGE_BUCKET = 'catalogo-imagenes';

const supabase = createClient(STORE_CONFIG.supabase.url, STORE_CONFIG.supabase.anonKey);

const adminState = {
  user: null,
  products: [],
  filterText: '',
  filterCategory: 'all',
  editingId: null,
  photos: [],
  videos: [],
  specs: [],
  variants: [],
};

const els = {
  adminBrandName: document.getElementById('admin-brand-name'),
  adminUserEmail: document.getElementById('admin-user-email'),
  logoutBtn: document.getElementById('logout-btn'),
  authSection: document.getElementById('auth-section'),
  noAdminSection: document.getElementById('no-admin-section'),
  nonAdminEmail: document.getElementById('non-admin-email'),
  dashboardSection: document.getElementById('dashboard-section'),
  loginForm: document.getElementById('login-form'),
  loginEmail: document.getElementById('login-email'),
  loginPassword: document.getElementById('login-password'),
  togglePasswordBtn: document.getElementById('toggle-password-btn'),
  loginStatus: document.getElementById('login-status'),
  loginSubmitBtn: document.getElementById('login-submit-btn'),
  dashSummary: document.getElementById('dash-summary'),
  dashStatus: document.getElementById('dash-status'),
  newProductBtn: document.getElementById('new-product-btn'),
  filterSearch: document.getElementById('filter-search'),
  filterCategory: document.getElementById('filter-category'),
  adminProductList: document.getElementById('admin-product-list'),
  editorDialog: document.getElementById('editor-dialog'),
  editorHeading: document.getElementById('editor-heading'),
  editorCloseBtn: document.getElementById('editor-close-btn'),
  cancelEditorBtn: document.getElementById('cancel-editor-btn'),
  deleteProductBtn: document.getElementById('delete-product-btn'),
  saveProductBtn: document.getElementById('save-product-btn'),
  productForm: document.getElementById('product-form'),
  prodNombre: document.getElementById('prod-nombre'),
  prodSlug: document.getElementById('prod-slug'),
  prodCategoria: document.getElementById('prod-categoria'),
  prodMarca: document.getElementById('prod-marca'),
  prodSku: document.getElementById('prod-sku'),
  prodBadge: document.getElementById('prod-badge'),
  prodDescripcion: document.getElementById('prod-descripcion'),
  prodPrecio: document.getElementById('prod-precio'),
  prodPrecioAnterior: document.getElementById('prod-precio-anterior'),
  prodStock: document.getElementById('prod-stock'),
  prodActivo: document.getElementById('prod-activo'),
  prodDestacado: document.getElementById('prod-destacado'),
  photoUploadInput: document.getElementById('photo-upload-input'),
  uploadStatusHint: document.getElementById('upload-status-hint'),
  manualPhotoUrl: document.getElementById('manual-photo-url'),
  addManualPhotoBtn: document.getElementById('add-manual-photo-btn'),
  adminPhotoList: document.getElementById('admin-photo-list'),
  prodHeroActivo: document.getElementById('prod-hero-activo'),
  heroFieldsWrap: document.getElementById('hero-fields-wrap'),
  prodHeroOrden: document.getElementById('prod-hero-orden'),
  prodHeroTema: document.getElementById('prod-hero-tema'),
  prodHeroEtiqueta: document.getElementById('prod-hero-etiqueta'),
  prodHeroSubtitulo: document.getElementById('prod-hero-subtitulo'),
  heroUploadInput: document.getElementById('hero-upload-input'),
  heroUploadHint: document.getElementById('hero-upload-hint'),
  prodPortadaUrl: document.getElementById('prod-portada-url'),
  clearHeroPhotoBtn: document.getElementById('clear-hero-photo-btn'),
  heroPreviewBox: document.getElementById('hero-preview-box'),
  heroPreviewImg: document.getElementById('hero-preview-img'),
  videoUrlInput: document.getElementById('video-url-input'),
  videoTitleInput: document.getElementById('video-title-input'),
  addVideoBtn: document.getElementById('add-video-btn'),
  adminVideoList: document.getElementById('admin-video-list'),
  addSpecBtn: document.getElementById('add-spec-btn'),
  adminSpecsList: document.getElementById('admin-specs-list'),
  prodCaja: document.getElementById('prod-caja'),
  prodTags: document.getElementById('prod-tags'),
  addVariantBtn: document.getElementById('add-variant-btn'),
  adminVariantsList: document.getElementById('admin-variants-list'),
  editorStatus: document.getElementById('editor-status'),
};

function escapeHtml(text) {
  return String(text ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function slugify(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function showBanner(el, message, isError = false) {
  el.textContent = message;
  el.classList.toggle('is-error', isError);
  el.hidden = !message;
}

function populateCategoryOptions() {
  const optionsHtml = CATEGORIES.map(
    (c) => `<option value="${escapeHtml(c.id)}">${escapeHtml(c.label)}</option>`
  ).join('');
  els.prodCategoria.innerHTML = optionsHtml;
  els.filterCategory.innerHTML = `<option value="all">Todas las categorías</option>${optionsHtml}`;
}

async function syncAuthState(session) {
  adminState.user = session?.user || null;

  if (!adminState.user) {
    els.authSection.hidden = false;
    els.noAdminSection.hidden = true;
    els.dashboardSection.hidden = true;
    els.adminUserEmail.hidden = true;
    els.logoutBtn.hidden = true;
    return;
  }

  els.adminUserEmail.textContent = adminState.user.email || '';
  els.adminUserEmail.hidden = false;
  els.logoutBtn.hidden = false;

  const isAdmin = adminState.user.app_metadata?.role === 'admin';
  if (!isAdmin) {
    els.authSection.hidden = true;
    els.noAdminSection.hidden = false;
    els.dashboardSection.hidden = true;
    els.nonAdminEmail.textContent = adminState.user.email || '';
    return;
  }

  els.authSection.hidden = true;
  els.noAdminSection.hidden = true;
  els.dashboardSection.hidden = false;
  await loadAdminProducts();
}

async function loadAdminProducts() {
  const { data, error } = await supabase
    .from(STORE_CONFIG.supabase.table)
    .select('*')
    .order('destacado', { ascending: false })
    .order('creado_en', { ascending: false });

  if (error) {
    showBanner(els.dashStatus, `Error al cargar productos: ${error.message}`, true);
    return;
  }

  adminState.products = Array.isArray(data) ? data : [];
  renderProductList();
}

function renderProductList() {
  const q = adminState.filterText.trim().toLowerCase();
  const filtered = adminState.products.filter((p) => {
    if (adminState.filterCategory !== 'all' && p.categoria !== adminState.filterCategory) return false;
    if (!q) return true;
    return (
      p.nombre.toLowerCase().includes(q) ||
      p.slug.toLowerCase().includes(q) ||
      (p.sku || '').toLowerCase().includes(q) ||
      (p.marca || '').toLowerCase().includes(q)
    );
  });

  const activeCount = adminState.products.filter((p) => p.activo).length;
  els.dashSummary.textContent = `${adminState.products.length} equipos en total · ${activeCount} visibles en la tienda`;

  if (filtered.length === 0) {
    els.adminProductList.innerHTML = `<div class="toolbar-card"><strong>No hay productos con ese filtro.</strong></div>`;
    return;
  }

  els.adminProductList.innerHTML = filtered
    .map((p) => {
      const photosCount = Array.isArray(p.imagenes) ? p.imagenes.length : 1;
      const videosCount = Array.isArray(p.videos) ? p.videos.length : 0;
      const catLabel = CATEGORIES.find((c) => c.id === p.categoria)?.shortLabel || p.categoria;
      return `
        <article class="admin-row ${p.activo ? '' : 'is-hidden-prod'}">
          <img class="admin-row-img" src="${escapeHtml(p.imagen_url)}" alt="${escapeHtml(p.nombre)}" loading="lazy">
          <div>
            <h2 class="admin-row-title">${escapeHtml(p.nombre)}</h2>
            <div class="admin-row-meta">
              <span class="pill-tag">${escapeHtml(catLabel)}</span>
              <span class="pill-tag ${p.activo ? 'is-green' : 'is-red'}">${p.activo ? 'Visible' : 'Oculto'}</span>
              ${p.hero_activo ? `<span class="pill-tag is-hero">Portada #${Number(p.hero_orden) || 1}</span>` : ''}
              <span>${STORE_CONFIG.currency} ${Number(p.precio).toFixed(2)}</span>
              <span>${photosCount} fotos · ${videosCount} videos</span>
            </div>
          </div>
          <div class="admin-row-controls">
            <div class="stock-stepper">
              <button type="button" data-stock-delta="-1" data-id="${escapeHtml(p.id)}" aria-label="Reducir stock">&minus;</button>
              <span>Stock: ${p.stock}</span>
              <button type="button" data-stock-delta="1" data-id="${escapeHtml(p.id)}" aria-label="Aumentar stock">+</button>
            </div>
            <button type="button" class="btn-outline btn-sm" data-toggle-active="${escapeHtml(p.id)}">
              ${p.activo ? 'Ocultar' : 'Activar'}
            </button>
            <button type="button" class="btn-dark btn-sm" data-edit-id="${escapeHtml(p.id)}">Editar</button>
          </div>
        </article>
      `;
    })
    .join('');
}

async function quickAdjustStock(productId, delta) {
  const prod = adminState.products.find((p) => p.id === productId);
  if (!prod) return;
  const nextStock = Math.max(0, Number(prod.stock || 0) + delta);
  const { error } = await supabase
    .from(STORE_CONFIG.supabase.table)
    .update({ stock: nextStock })
    .eq('id', productId);

  if (error) {
    showBanner(els.dashStatus, `No se pudo actualizar el stock: ${error.message}`, true);
    return;
  }
  prod.stock = nextStock;
  renderProductList();
}

async function quickToggleActive(productId) {
  const prod = adminState.products.find((p) => p.id === productId);
  if (!prod) return;
  const nextActive = !prod.activo;
  const { error } = await supabase
    .from(STORE_CONFIG.supabase.table)
    .update({ activo: nextActive })
    .eq('id', productId);

  if (error) {
    showBanner(els.dashStatus, `No se pudo cambiar visibilidad: ${error.message}`, true);
    return;
  }
  prod.activo = nextActive;
  renderProductList();
}

/* Editor modal */
function openEditor(product = null) {
  showBanner(els.editorStatus, '');
  adminState.editingId = product?.id || null;
  els.editorHeading.textContent = product ? `Editar: ${product.nombre}` : 'Nuevo equipo';
  els.deleteProductBtn.hidden = !product;

  els.prodNombre.value = product?.nombre || '';
  els.prodSlug.value = product?.slug || '';
  els.prodCategoria.value = product?.categoria || 'sopladores';
  els.prodMarca.value = product?.marca || '';
  els.prodSku.value = product?.sku || '';
  els.prodBadge.value = product?.badge || '';
  els.prodDescripcion.value = product?.descripcion || '';
  els.prodPrecio.value = product?.precio ?? '';
  els.prodPrecioAnterior.value = product?.precio_anterior ?? '';
  els.prodStock.value = product?.stock ?? 1;
  els.prodActivo.checked = product ? Boolean(product.activo) : true;
  els.prodDestacado.checked = Boolean(product?.destacado);

  const condValue = product?.condicion || 'Nuevo sellado';
  const radio = els.productForm.querySelector(`input[name="condicion"][value="${CSS.escape(condValue)}"]`);
  if (radio) radio.checked = true;

  const imgs = Array.isArray(product?.imagenes) ? product.imagenes : [];
  adminState.photos = Array.from(new Set([product?.imagen_url, ...imgs].filter(Boolean)));
  adminState.videos = Array.isArray(product?.videos)
    ? product.videos.map((v) => ({
        url: typeof v === 'string' ? v : v.url || '',
        titulo: typeof v === 'object' ? v.titulo || '' : '',
      }))
    : [];
  adminState.specs = Object.entries(product?.specs || {}).map(([key, value]) => ({ key, value }));
  adminState.variants = Array.isArray(product?.variantes)
    ? product.variantes.map((v) => ({ ...v }))
    : [];

  els.prodCaja.value = Array.isArray(product?.contenido_caja) ? product.contenido_caja.join('\n') : '';
  els.prodTags.value = Array.isArray(product?.tags) ? product.tags.join(', ') : '';

  els.prodHeroActivo.checked = Boolean(product?.hero_activo);
  els.prodHeroOrden.value = product?.hero_orden ?? 10;
  els.prodHeroTema.value = product?.hero_tema || (product?.portada_url ? 'theme-photo' : 'theme-studio');
  els.prodHeroEtiqueta.value = product?.hero_etiqueta || '';
  els.prodHeroSubtitulo.value = product?.hero_subtitulo || '';
  els.prodPortadaUrl.value = product?.portada_url || '';
  els.heroUploadHint.textContent = 'Se comprime automáticamente a WebP panorámico (máx. 1600 px) en catalogo-imagenes.';
  syncHeroPreview();

  renderEditorPhotos();
  renderEditorVideos();
  renderEditorSpecs();
  renderEditorVariants();
  els.editorDialog.showModal();
}

function syncHeroPreview() {
  els.heroFieldsWrap.classList.toggle('is-dimmed', !els.prodHeroActivo.checked);
  const coverUrl = els.prodPortadaUrl.value.trim();
  if (coverUrl) {
    els.heroPreviewImg.src = coverUrl;
    els.heroPreviewBox.hidden = false;
  } else {
    els.heroPreviewImg.removeAttribute('src');
    els.heroPreviewBox.hidden = true;
  }
}

async function handleHeroCoverUpload(file) {
  if (!file) return;
  const slugBase = slugify(els.prodSlug.value || els.prodNombre.value) || 'equipo';
  const category = els.prodCategoria.value || 'general';
  els.heroUploadHint.textContent = 'Comprimiendo y subiendo portada panorámica a WebP...';

  try {
    const webpBlob = await compressImageToWebp(file, { maxSize: 1600, quality: 0.85 });
    const filePath = `portadas/${category}-${slugBase}-${Date.now()}.webp`;
    const { error } = await supabase.storage
      .from(STORAGE_BUCKET)
      .upload(filePath, webpBlob, {
        contentType: 'image/webp',
        cacheControl: '31536000',
        upsert: true,
      });

    if (error) throw error;
    const { data } = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(filePath);
    if (data?.publicUrl) {
      els.prodPortadaUrl.value = data.publicUrl;
      els.prodHeroActivo.checked = true;
      els.prodHeroTema.value = 'theme-photo';
      syncHeroPreview();
    }
    els.heroUploadHint.textContent = 'Portada WebP panorámica subida correctamente.';
  } catch (err) {
    showBanner(els.editorStatus, `Error al subir portada: ${err.message}`, true);
    els.heroUploadHint.textContent = 'Ocurrió un problema al subir la portada.';
  } finally {
    els.heroUploadInput.value = '';
  }
}

function renderEditorPhotos() {
  if (adminState.photos.length === 0) {
    els.adminPhotoList.innerHTML = `<p class="hint">Sube al menos una foto o pega una URL.</p>`;
    return;
  }
  els.adminPhotoList.innerHTML = adminState.photos
    .map(
      (url, idx) => `
    <div class="photo-tile ${idx === 0 ? 'is-primary' : ''}">
      <img src="${escapeHtml(url)}" alt="Foto ${idx + 1}">
      <span class="hint">${idx === 0 ? 'Principal' : `Foto #${idx + 1}`}</span>
      <div class="photo-tile-actions">
        ${idx > 0 ? `<button type="button" data-photo-primary="${idx}">Principal</button>` : ''}
        <button type="button" data-photo-remove="${idx}">Quitar</button>
      </div>
    </div>
  `
    )
    .join('');
}

function renderEditorVideos() {
  if (adminState.videos.length === 0) {
    els.adminVideoList.innerHTML = `<span class="hint">Sin videos agregados.</span>`;
    return;
  }
  els.adminVideoList.innerHTML = adminState.videos
    .map((vid, idx) => {
      const parsed = parseVideoUrl(vid.url);
      const badge = parsed ? parsed.provider : 'Enlace inválido';
      return `
        <div class="video-chip">
          <div>
            <strong>${escapeHtml(vid.titulo || badge)}</strong>
            <div class="hint">${escapeHtml(badge)} · ${escapeHtml(vid.url)}</div>
          </div>
          <button type="button" class="btn-outline btn-sm" data-video-remove="${idx}">Quitar</button>
        </div>
      `;
    })
    .join('');
}

function renderEditorSpecs() {
  els.adminSpecsList.innerHTML = adminState.specs
    .map(
      (row, idx) => `
    <div class="dyn-row spec">
      <input type="text" placeholder="Ej. Motor" value="${escapeHtml(row.key)}" data-spec-key="${idx}" aria-label="Nombre de especificación">
      <input type="text" placeholder="Ej. 130,000 RPM" value="${escapeHtml(row.value)}" data-spec-val="${idx}" aria-label="Valor de especificación">
      <button type="button" class="btn-outline btn-sm" data-spec-remove="${idx}">Quitar</button>
    </div>
  `
    )
    .join('');
}

function renderEditorVariants() {
  els.adminVariantsList.innerHTML = adminState.variants
    .map(
      (v, idx) => `
    <div class="dyn-row variant">
      <input type="text" placeholder="Ej. Kit Completo" value="${escapeHtml(v.label || '')}" data-var-label="${idx}" aria-label="Nombre de variante">
      <input type="number" step="0.01" min="0" placeholder="Precio" value="${escapeHtml(v.precio ?? '')}" data-var-price="${idx}" aria-label="Precio de variante">
      <input type="text" placeholder="URL foto opcional" value="${escapeHtml(v.imagen || '')}" data-var-img="${idx}" aria-label="Imagen de variante">
      <button type="button" class="btn-outline btn-sm" data-var-remove="${idx}">Quitar</button>
    </div>
  `
    )
    .join('');
}

async function handlePhotoUpload(files) {
  if (!files || files.length === 0) return;
  const slugBase = slugify(els.prodSlug.value || els.prodNombre.value) || 'equipo';
  const category = els.prodCategoria.value || 'general';
  els.uploadStatusHint.textContent = `Comprimiendo y subiendo ${files.length} foto(s) a WebP...`;

  try {
    for (let i = 0; i < files.length; i++) {
      const webpBlob = await compressImageToWebp(files[i]);
      const filePath = `${category}/${slugBase}-${Date.now()}-${i + 1}.webp`;
      const { error } = await supabase.storage
        .from(STORAGE_BUCKET)
        .upload(filePath, webpBlob, {
          contentType: 'image/webp',
          cacheControl: '31536000',
          upsert: true,
        });

      if (error) throw error;
      const { data } = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(filePath);
      if (data?.publicUrl) {
        adminState.photos.push(data.publicUrl);
      }
    }
    renderEditorPhotos();
    els.uploadStatusHint.textContent = 'Fotos optimizadas en WebP y subidas correctamente.';
  } catch (err) {
    showBanner(els.editorStatus, `Error al subir foto: ${err.message}`, true);
    els.uploadStatusHint.textContent = 'Ocurrió un problema al subir la imagen.';
  } finally {
    els.photoUploadInput.value = '';
  }
}

async function handleSaveProduct(event) {
  event.preventDefault();
  showBanner(els.editorStatus, '');

  if (!els.productForm.checkValidity()) {
    const firstInvalid = els.productForm.querySelector(':invalid');
    firstInvalid?.focus();
    els.productForm.reportValidity();
    return;
  }

  if (adminState.photos.length === 0) {
    showBanner(els.editorStatus, 'Agrega al menos una foto del producto antes de guardar.', true);
    els.photoUploadInput.focus();
    return;
  }

  const specsObj = {};
  for (const row of adminState.specs) {
    const k = row.key.trim();
    const val = row.value.trim();
    if (k && val) specsObj[k] = val;
  }

  const cleanVariants = adminState.variants
    .map((v, idx) => ({
      id: v.id || slugify(v.label) || `var-${idx + 1}`,
      label: String(v.label || '').trim(),
      precio: Number(v.precio),
      imagen: String(v.imagen || adminState.photos[0]).trim(),
    }))
    .filter((v) => v.label && Number.isFinite(v.precio));

  const cleanVideos = adminState.videos
    .map((v) => {
      const parsed = parseVideoUrl(v.url);
      if (!parsed) return null;
      return {
        url: parsed.originalUrl,
        titulo: String(v.titulo || '').trim() || `Video (${parsed.provider})`,
      };
    })
    .filter(Boolean);

  const cajaList = els.prodCaja.value
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

  const tagsList = els.prodTags.value
    .split(',')
    .map((t) => t.trim().toLowerCase())
    .filter(Boolean);

  const condicionChecked = els.productForm.querySelector('input[name="condicion"]:checked')?.value || 'Nuevo sellado';
  const payload = {
    nombre: els.prodNombre.value.trim(),
    slug: slugify(els.prodSlug.value),
    categoria: els.prodCategoria.value,
    marca: els.prodMarca.value.trim() || null,
    sku: els.prodSku.value.trim() || null,
    badge: els.prodBadge.value.trim() || null,
    condicion: condicionChecked,
    descripcion: els.prodDescripcion.value.trim(),
    precio: Number(els.prodPrecio.value),
    precio_anterior: els.prodPrecioAnterior.value ? Number(els.prodPrecioAnterior.value) : null,
    stock: Math.max(0, Math.floor(Number(els.prodStock.value))),
    activo: els.prodActivo.checked,
    destacado: els.prodDestacado.checked,
    hero_activo: els.prodHeroActivo.checked,
    hero_orden: Math.max(0, Math.floor(Number(els.prodHeroOrden.value || 100))),
    hero_tema: els.prodHeroTema.value || 'theme-studio',
    portada_url: els.prodPortadaUrl.value.trim() || null,
    hero_etiqueta: els.prodHeroEtiqueta.value.trim() || null,
    hero_subtitulo: els.prodHeroSubtitulo.value.trim() || null,
    imagen_url: adminState.photos[0],
    imagenes: adminState.photos,
    videos: cleanVideos,
    specs: specsObj,
    variantes: cleanVariants,
    contenido_caja: cajaList,
    tags: tagsList,
  };

  els.saveProductBtn.disabled = true;
  try {
    const query = adminState.editingId
      ? supabase.from(STORE_CONFIG.supabase.table).update(payload).eq('id', adminState.editingId)
      : supabase.from(STORE_CONFIG.supabase.table).insert(payload);

    const { error } = await query;
    if (error) throw error;

    els.editorDialog.close();
    await loadAdminProducts();
    showBanner(els.dashStatus, `Guardado: ${payload.nombre}`);
  } catch (err) {
    const msg = String(err?.message || '');
    if (/hero_|portada_url|PGRST204|column/i.test(msg)) {
      showBanner(
        els.editorStatus,
        'Faltan las columnas de portada en Supabase. Ejecuta supabase/add_hero_fields.sql en el SQL Editor y vuelve a guardar.',
        true
      );
    } else {
      showBanner(els.editorStatus, `No se pudo guardar: ${msg}`, true);
    }
  } finally {
    els.saveProductBtn.disabled = false;
  }
}

async function handleDeleteProduct() {
  if (!adminState.editingId) return;
  const prod = adminState.products.find((p) => p.id === adminState.editingId);
  if (!window.confirm(`¿Eliminar "${prod?.nombre || 'este producto'}" de Supabase?`)) return;

  const { error } = await supabase
    .from(STORE_CONFIG.supabase.table)
    .delete()
    .eq('id', adminState.editingId);

  if (error) {
    showBanner(els.editorStatus, `No se pudo eliminar: ${error.message}`, true);
    return;
  }

  els.editorDialog.close();
  await loadAdminProducts();
  showBanner(els.dashStatus, `Producto eliminado.`);
}

function bindEvents() {
  els.togglePasswordBtn.addEventListener('click', () => {
    const isHidden = els.loginPassword.type === 'password';
    els.loginPassword.type = isHidden ? 'text' : 'password';
    els.togglePasswordBtn.setAttribute('aria-pressed', String(isHidden));
    els.togglePasswordBtn.textContent = isHidden ? 'Ocultar' : 'Mostrar';
  });

  els.loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    showBanner(els.loginStatus, '');
    if (!els.loginForm.checkValidity()) {
      els.loginForm.querySelector(':invalid')?.focus();
      els.loginForm.reportValidity();
      return;
    }
    els.loginSubmitBtn.disabled = true;
    const { data, error } = await supabase.auth.signInWithPassword({
      email: els.loginEmail.value.trim(),
      password: els.loginPassword.value,
    });
    els.loginSubmitBtn.disabled = false;

    if (error) {
      showBanner(els.loginStatus, `Acceso denegado: ${error.message}`, true);
      return;
    }
    await syncAuthState(data.session);
  });

  els.logoutBtn.addEventListener('click', async () => {
    await supabase.auth.signOut();
    await syncAuthState(null);
  });

  els.filterSearch.addEventListener('input', (e) => {
    adminState.filterText = e.target.value;
    renderProductList();
  });

  els.filterCategory.addEventListener('change', (e) => {
    adminState.filterCategory = e.target.value;
    renderProductList();
  });

  els.newProductBtn.addEventListener('click', () => openEditor(null));
  els.editorCloseBtn.addEventListener('click', () => els.editorDialog.close());
  els.cancelEditorBtn.addEventListener('click', () => els.editorDialog.close());

  els.adminProductList.addEventListener('click', (e) => {
    const stockBtn = e.target.closest('[data-stock-delta]');
    if (stockBtn) {
      quickAdjustStock(stockBtn.getAttribute('data-id'), Number(stockBtn.getAttribute('data-stock-delta')));
      return;
    }
    const toggleBtn = e.target.closest('[data-toggle-active]');
    if (toggleBtn) {
      quickToggleActive(toggleBtn.getAttribute('data-toggle-active'));
      return;
    }
    const editBtn = e.target.closest('[data-edit-id]');
    if (editBtn) {
      const prod = adminState.products.find((p) => p.id === editBtn.getAttribute('data-edit-id'));
      if (prod) openEditor(prod);
    }
  });

  els.prodNombre.addEventListener('blur', () => {
    if (!adminState.editingId && !els.prodSlug.value.trim()) {
      els.prodSlug.value = slugify(els.prodNombre.value);
    }
  });

  els.photoUploadInput.addEventListener('change', (e) => handlePhotoUpload(e.target.files));

  els.prodHeroActivo.addEventListener('change', syncHeroPreview);
  els.prodPortadaUrl.addEventListener('input', syncHeroPreview);
  els.heroUploadInput.addEventListener('change', (e) => handleHeroCoverUpload(e.target.files?.[0]));
  els.clearHeroPhotoBtn.addEventListener('click', () => {
    els.prodPortadaUrl.value = '';
    if (els.prodHeroTema.value === 'theme-photo') {
      els.prodHeroTema.value = 'theme-studio';
    }
    syncHeroPreview();
  });

  els.addManualPhotoBtn.addEventListener('click', () => {
    const url = els.manualPhotoUrl.value.trim();
    if (!url) return;
    adminState.photos.push(url);
    els.manualPhotoUrl.value = '';
    renderEditorPhotos();
  });

  els.adminPhotoList.addEventListener('click', (e) => {
    const primaryBtn = e.target.closest('[data-photo-primary]');
    if (primaryBtn) {
      const idx = Number(primaryBtn.getAttribute('data-photo-primary'));
      const [chosen] = adminState.photos.splice(idx, 1);
      adminState.photos.unshift(chosen);
      renderEditorPhotos();
      return;
    }
    const removeBtn = e.target.closest('[data-photo-remove]');
    if (removeBtn) {
      const idx = Number(removeBtn.getAttribute('data-photo-remove'));
      adminState.photos.splice(idx, 1);
      renderEditorPhotos();
    }
  });

  els.addVideoBtn.addEventListener('click', () => {
    const url = els.videoUrlInput.value.trim();
    const parsed = parseVideoUrl(url);
    if (!parsed) {
      showBanner(els.editorStatus, 'Enlace de video inválido. Usa Google Drive, YouTube/Shorts o un .mp4 HTTPS.', true);
      els.videoUrlInput.focus();
      return;
    }
    showBanner(els.editorStatus, '');
    adminState.videos.push({
      url: parsed.originalUrl,
      titulo: els.videoTitleInput.value.trim() || `Video (${parsed.provider})`,
    });
    els.videoUrlInput.value = '';
    els.videoTitleInput.value = '';
    renderEditorVideos();
  });

  els.adminVideoList.addEventListener('click', (e) => {
    const rm = e.target.closest('[data-video-remove]');
    if (!rm) return;
    adminState.videos.splice(Number(rm.getAttribute('data-video-remove')), 1);
    renderEditorVideos();
  });

  els.addSpecBtn.addEventListener('click', () => {
    adminState.specs.push({ key: '', value: '' });
    renderEditorSpecs();
  });

  els.adminSpecsList.addEventListener('input', (e) => {
    if (e.target.hasAttribute('data-spec-key')) {
      adminState.specs[Number(e.target.getAttribute('data-spec-key'))].key = e.target.value;
    } else if (e.target.hasAttribute('data-spec-val')) {
      adminState.specs[Number(e.target.getAttribute('data-spec-val'))].value = e.target.value;
    }
  });

  els.adminSpecsList.addEventListener('click', (e) => {
    const rm = e.target.closest('[data-spec-remove]');
    if (!rm) return;
    adminState.specs.splice(Number(rm.getAttribute('data-spec-remove')), 1);
    renderEditorSpecs();
  });

  els.addVariantBtn.addEventListener('click', () => {
    adminState.variants.push({ id: '', label: '', precio: '', imagen: '' });
    renderEditorVariants();
  });

  els.adminVariantsList.addEventListener('input', (e) => {
    if (e.target.hasAttribute('data-var-label')) {
      adminState.variants[Number(e.target.getAttribute('data-var-label'))].label = e.target.value;
    } else if (e.target.hasAttribute('data-var-price')) {
      adminState.variants[Number(e.target.getAttribute('data-var-price'))].precio = e.target.value;
    } else if (e.target.hasAttribute('data-var-img')) {
      adminState.variants[Number(e.target.getAttribute('data-var-img'))].imagen = e.target.value;
    }
  });

  els.adminVariantsList.addEventListener('click', (e) => {
    const rm = e.target.closest('[data-var-remove]');
    if (!rm) return;
    adminState.variants.splice(Number(rm.getAttribute('data-var-remove')), 1);
    renderEditorVariants();
  });

  els.productForm.addEventListener('submit', handleSaveProduct);
  els.deleteProductBtn.addEventListener('click', handleDeleteProduct);
}

async function init() {
  els.adminBrandName.textContent = STORE_CONFIG.name;
  populateCategoryOptions();
  bindEvents();

  const { data } = await supabase.auth.getSession();
  await syncAuthState(data.session);
}

init();
