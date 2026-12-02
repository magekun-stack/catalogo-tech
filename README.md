# TECHSTORE — Catálogo Web + Carrito WhatsApp

Catálogo web de equipos y accesorios tecnológicos con carrito de compras directo a WhatsApp, panel de administración privado y respaldo en Supabase. Diseñado sin frameworks ni pasarelas con comisión, desplegado de forma gratuita en GitHub Pages.

- **Tienda pública:** `https://magekun-stack.github.io/catalogo-tech/`
- **Panel administrativo:** `https://magekun-stack.github.io/catalogo-tech/admin.html`
- **Repositorio:** `https://github.com/magekun-stack/catalogo-tech`
- **WhatsApp Business:** `+51 952 852 798` (`S/`)

---

## 1. Stack técnico

| Capa | Tecnología | Notas |
| --- | --- | --- |
| Frontend público | HTML5 + CSS3 + ES Modules (Vanilla JS) | Sin build step, sin dependencias externas en el storefront |
| Panel Admin | `admin.html` + `@supabase/supabase-js@2.49.4` (ESM CDN) | Login con Supabase Auth + validación `app_metadata.role === 'admin'` |
| Base de datos y Storage | Supabase (PostgreSQL + RLS + Storage `catalogo-imagenes`) | Lectura REST pública con `anon/publishable key` + fallback local automático |
| Hosting | GitHub Pages (rama `main`) | Evita bloqueos de antivirus por reputación heredada en dominios compartidos |
| Optimización de imágenes | Python + Pillow (`scripts/optimize_images.py`) y Canvas `.webp` en `admin.html` | Salida ligera `.webp` (calidad 84) |
| Mantenimiento | GitHub Actions (`supabase-keepalive.yml`, `sync-og-pages.yml`) | Ping REST cada 5 días y sincronización de páginas OG por producto |

---

## 2. Estructura del proyecto

```text
CATALOGO FRANK/
├── index.html                          # Tienda pública (header, hero, catálogo, modal 2 columnas, carrito)
├── admin.html                          # Panel privado para gestionar productos, fotos y videos
├── 404.html                            # Fallback limpio de GitHub Pages: redirige /p/<slug>/ nuevos hacia /?producto=<slug>
├── p/
│   └── <slug>/index.html               # Páginas ligeras Open Graph por producto (título, precio y foto propia para WhatsApp/Messenger)
├── css/
│   ├── styles.css                      # Estilos del storefront, header panal 3D, temas de hero y modal responsivo
│   └── admin.css                       # Estilos del panel administrativo
├── js/
│   ├── config.js                       # Configuración central (nombre, WhatsApp, moneda, URL y publishable key de Supabase)
│   ├── catalog-data.js                 # Categorías, subfiltros, slides del hero y catálogo fallback local
│   ├── app.js                          # Lógica del storefront (fetch Supabase + fallback, filtros, modal, zoom, carrito WhatsApp)
│   ├── admin.js                        # CRUD de productos, login admin, compresión .webp y subida a Supabase Storage
│   └── media-utils.js                  # Parser de videos (Google Drive, YouTube/Shorts, MP4) y compresión .webp en navegador
├── assets/
│   ├── og/                             # Miniaturas 1200×630 .jpg por producto para Open Graph (WhatsApp, Messenger, Instagram)
│   └── productos/
│       ├── sopladores/                 # 12 imágenes .webp (800×800) de sopladores turbo
│       ├── gimbals/
│       │   ├── portada.webp            # Portada fotográfica panorámica (hasta 1600 px) del Hero de Gimbals
│       │   ├── aochuan-smart-x3/       # 9 imágenes .webp (hasta 1000 px) del Gimbal AOCHUAN Smart X3
│       │   └── aochuan-smart-v3/       # 6 imágenes .webp (hasta 1000 px) del Gimbal AOCHUAN Smart V3
│       └── consolas/
│           └── retroid-pocket-5/       # 10 imágenes .webp (hasta 1000 px) + portada.webp (1600 px) Retroid Pocket 5
├── supabase/
│   ├── schema.sql                      # Tabla public.productos, índice parcial, trigger, RLS y bucket catalogo-imagenes
│   ├── add_hero_fields.sql             # Migración idempotente: columnas de portada Hero y precarga de slides actuales
│   ├── seed_sopladores.sql             # Carga idempotente (UPSERT) de los 11 sopladores
│   ├── seed_gimbals.sql                # Carga idempotente (UPSERT) de los gimbals AOCHUAN Smart X3 y Smart V3
│   └── seed_consolas.sql               # Carga idempotente (UPSERT) de Retroid Pocket 5 Edición 16-Bit 2026 + Kit
├── scripts/
│   ├── optimize_images.py              # Convierte imágenes fuente (SOPLADORES/, GIMBALS/, CONSOLAS/) a assets/productos/**/*.webp
│   └── generate_og_pages.py            # Genera p/<slug>/index.html y assets/og/<slug>.jpg (1200×630) desde Supabase
├── .github/
│   └── workflows/
│       ├── supabase-keepalive.yml      # Cron cada 5 días contra /rest/v1/productos?select=id&limit=1
│       └── sync-og-pages.yml           # Cron diario + manual: regenera p/ y assets/og/ desde Supabase y hace commit
├── .gitignore                          # Excluye carpetas pesadas locales (/SOPLADORES/, /GIMBALS/, /CONSOLAS/, desktop.ini, etc.)
├── AGENTS.md                           # Reglas del proyecto (sincronización obligatoria de README.md y cache-busting)
└── README.md                           # Este documento
```

> **Nota sobre `.gitignore`:** las carpetas de fotos originales `/SOPLADORES/`, `/GIMBALS/` y `/CONSOLAS/` están ignoradas con `/` inicial (solo en raíz) para no excluir `assets/productos/sopladores/`, `assets/productos/gimbals/` ni `assets/productos/consolas/` en sistemas Windows insensibles a mayúsculas.

---

## 3. Arquitectura y flujo de datos

### 3.1 Carga de catálogo (Supabase con fallback local)
1. Al abrir `index.html`, `js/app.js` lee `STORE_CONFIG.supabase` desde `js/config.js`.
2. Consulta `GET {url}/rest/v1/productos?activo=eq.true&order=destacado.desc,creado_en.desc` usando `apikey` y `Authorization: Bearer <publishableKey>`.
3. Si Supabase responde con registros válidos, renderiza esos datos en vivo; si hay error de red o la tabla está vacía, cae automáticamente a `FALLBACK_PRODUCTS` en `js/catalog-data.js` para que la tienda nunca quede en blanco.

### 3.2 Interfaz pública (`index.html` + `css/styles.css` + `js/app.js`)
- **Encabezado:** textura metálica de panal 3D oscura, buscador con borde rojo, acceso directo a WhatsApp y botón de carrito con subtotal en tiempo real.
- **Barra de navegación:** fondo blanco con menú de categorías (`Sopladores`, `Gimbals` y `Consolas Portátiles` activas; `SSD SATA` y `SSD NVMe` marcadas como `Próximamente`) y píldora verde de estado (`Stock inmediato · Pedido WhatsApp`).
- **Hero / Portada rotativa:** lee dinámicamente los productos activos de Supabase marcados con `hero_activo = true` ordenados por `hero_orden` (con soporte de `portada_url`, `hero_tema`, `hero_etiqueta` y `hero_subtitulo` editables desde `admin.html`), y cae automáticamente a los 6 slides de `HERO_SLIDES` (`js/catalog-data.js`) cuando no hay portadas configuradas en BD. Acorta títulos dinámicos con `formatHeroTitle()`, limita el subtítulo en escritorio a 2 líneas y renderiza siempre la tarjeta `.hero-media` con la foto del producto (`slide.image`) en todos los slides —incluyendo los que usan portada fotográfica `theme-photo` como fondo— (2 columnas en escritorio; tarjeta de producto arriba + bloque compacto en móvil `<= 860px` con flechas centradas sobre la imagen). Incluye tema fotográfico full-bleed `theme-photo` y 4 fondos de estudio (`theme-electric`, `theme-studio`, `theme-crimson`, `theme-silver`).
- **Catálogo:** sección de destacados en carrusel + grilla filtrable por categoría, subfiltros dinámicos adaptados por categoría (`SUBFILTERS_BY_CATEGORY` en `js/catalog-data.js`: solo muestra chips que apliquen a los productos activos de la categoría actual), búsqueda predictiva de texto y ordenamiento (destacados, menor/mayor precio, nombre).
- **Enlaces directos compartibles y Open Graph:** soporte de `?producto=<slug>` y `?categoria=<id>` en la URL (abre la ficha o filtra al cargar), botón **Copiar enlace** en `#product-dialog` (`#pd-share-btn`) que genera la URL limpia `/p/<slug>/` con metadatos estáticos propios (`og:title` con nombre y precio, `og:description` y miniatura 1200×630 JPEG en `assets/og/<slug>.jpg`) y redirige por JavaScript a `../../?producto=<slug>`, más fallback `404.html` para redirigir productos nuevos antes de regenerar sus páginas estáticas.
- **Ficha de producto (`#product-dialog`):**
  - Modal amplio (`min(1360px, calc(100vw - 24px))`, alto fijo en escritorio `min(92dvh, 840px)`) en **2 columnas** (`1.38fr` galería / `0.92fr` información) hasta `920px`.
  - `.pd-grid` y `.pd-gallery` usan `grid-template-rows: minmax(0, 1fr)` + `overflow: hidden` para acotar la altura en escritorio, manteniendo el encabezado y la caja de compra `.pd-buy` 100% fijos mientras únicamente `.pd-scroll-body` (descripción, especificaciones y contenido de la caja) hace scroll interno. En pantallas `<= 920px`, `.pd-buy` pasa a `position: sticky; top: 0`.
  - Columna izquierda: columna vertical de miniaturas a la izquierda (con scroll propio) + visor principal amplio sin recorte (`object-fit: contain`), botones laterales de transición (`#pd-media-prev` / `#pd-media-next`) y navegación con teclas `ArrowLeft` / `ArrowRight` aislados del clic-para-zoom sobre `#pd-main-img` y `#pd-zoom-btn` (en móvil `<= 920px` se oculta `#pd-zoom-btn` para evitar colisión con la `×` de cierre, bastando tocar la imagen), además de reproducción de videos.
  - Columna derecha: marca/SKU, título, entrega y caja de compra compacta fija (precio, estado/stock, cantidad, variantes y botones **Agregar al carrito** / **Ordenar vía WhatsApp** lado a lado); debajo, `.pd-scroll-body` con scroll independiente.
- **Lightbox de zoom (`#lightbox-dialog`):** modo pantalla completa con fondo negro puro (`100vw × 100dvh`), imagen o video centrado sin marco blanco, controles translúcidos oscuros (`prev` / `next`, contador y botón cerrar), cierre al tocar el fondo negro, navegación por teclado (`ArrowLeft` / `ArrowRight`) y gesto swipe táctil en móvil. Tanto la galería de la ficha como el lightbox bloquean selección/arrastre (`user-select: none`, `draggable="false"`) para evitar resaltado azul al hacer clic rápido en las flechas.
- **Cache-busting:** `index.html` carga `css/styles.css?v=20261129-2` y `js/app.js?v=20261201-1` (`admin.html` en `?v=20261128-1`), y tanto `js/app.js` como `js/admin.js` versionan sus `import` locales (`config.js`, `catalog-data.js`, `media-utils.js`) para evitar caché obsoleta en el navegador.
- **Carrito y pedido por WhatsApp:** persistido en `localStorage` (`techstore_cart_v1`), permite editar cantidades, quitar ítems y enviar un mensaje preformateado con desglose y total a `https://wa.me/51952852798`.

### 3.3 Soporte de medios (`js/media-utils.js`)
- **Imágenes:** múltiples fotos por producto (`imagen_url` principal + array `imagenes`), compresión a `.webp` en cliente (`maxSize: 1000`, `quality: 0.84`) al subir desde `admin.html`.
- **Videos (`videos` JSONB):** normalización automática para:
  - **YouTube / YouTube Shorts / `youtu.be`** → `https://www.youtube-nocookie.com/embed/<id>?rel=0` (con miniatura automática `hqdefault.jpg`).
  - **Google Drive** (`/file/d/<id>/view`, `?id=<id>`) → `https://drive.google.com/file/d/<id>/preview`.
  - **MP4 / WebM / OGG directo (HTTPS)** → `<video>` nativo.

---

## 4. Base de datos y seguridad en Supabase

- **Proyecto activo:** `https://qnonrjwvidyprijojmym.supabase.co`
- **Tabla:** `public.productos` (definida en `supabase/schema.sql`; migración de portada en `supabase/add_hero_fields.sql`)
  - Campos principales: `id (uuid)`, `slug (unique)`, `sku`, `marca`, `nombre`, `categoria`, `condicion` (`Nuevo sellado` | `Open box` | `Seminuevo`), `descripcion`, `precio`, `precio_anterior`, `stock`, `destacado`, `badge`, `hero_activo`, `hero_orden`, `hero_tema` (`theme-photo` | `theme-electric` | `theme-studio` | `theme-crimson` | `theme-silver`), `portada_url`, `hero_etiqueta`, `hero_subtitulo`, `imagen_url`, `imagenes (jsonb)`, `videos (jsonb)`, `specs (jsonb)`, `variantes (jsonb)`, `contenido_caja (jsonb)`, `tags (jsonb)`, `activo`, `creado_en`, `actualizado_en`.
  - Índices parciales: `productos_activos_cat_idx` sobre `(categoria, destacado desc, creado_en desc) where activo = true` y `productos_hero_activos_idx` sobre `(hero_orden asc, actualizado_en desc) where activo = true and hero_activo = true`.
  - Trigger: `trg_productos_actualizado_en` (`set_actualizado_en()` con `search_path = ''`).
- **Row Level Security (RLS):**
  - `anon`: solo `SELECT` donde `activo = true`.
  - `authenticated` con `auth.jwt() -> 'app_metadata' ->> 'role' = 'admin'`: `SELECT` total, `INSERT`, `UPDATE` y `DELETE`.
- **Storage:** bucket público `catalogo-imagenes`, lectura abierta al público y escritura/eliminación restringida a usuarios con rol `admin` en `app_metadata`.
- **Seguridad de llaves:** en `js/config.js` solo se incluye la llave pública (`sb_publishable_*`). Nunca guardar ni subir a Git la `service_role` / `sb_secret_*`.

### Promover un usuario a administrador (SQL Editor de Supabase)
```sql
update auth.users
set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role": "admin"}'::jsonb
where email = 'tu-correo@ejemplo.com';
```

---

## 5. Flujo operativo

### 5.1 Gestionar productos desde el panel web (recomendado)
1. Abrir `https://magekun-stack.github.io/catalogo-tech/admin.html`.
2. Iniciar sesión con la cuenta configurada como `admin`.
3. Crear o editar productos: subir fotos de galería (`.webp` hasta 1000 px), gestionar la **Portada principal (Carrusel Hero)** (activar/desactivar en portada, elegir orden, tema visual, textos opcionales y subir foto panorámica `.webp` de hasta 1600 px con vista previa 16:9), pegar enlaces de video (YouTube/Shorts, Drive o MP4), ajustar precio, stock, variantes y estado `activo`/`destacado`.
4. Los cambios se reflejan de inmediato en la tienda pública sin necesidad de hacer `git push`.

### 5.2 Agregar productos/imágenes desde local (batch + SQL)
1. Colocar fotos originales en `SOPLADORES/` o `GIMBALS/<modelo>/`.
2. Actualizar el mapeo en `scripts/optimize_images.py` y ejecutar:
   ```powershell
   python scripts/optimize_images.py
   ```
3. Crear o actualizar el archivo SQL en `supabase/` (ej. `seed_gimbals.sql`) y ejecutarlo en el SQL Editor de Supabase.
4. Opcionalmente sincronizar `js/catalog-data.js` si el producto va destacado en `HERO_SLIDES` o se requiere en el fallback local.

### 5.3 Probar localmente y publicar en GitHub Pages
- **Servidor local rápido:**
  ```powershell
  python -m http.server 8000
  ```
  Abrir `http://localhost:8000/`.
- **Publicar cambios de código o assets estáticos:**
  ```powershell
  $env:Path += ";C:\Program Files\Git\cmd"
  git status
  git add <archivos>
  git commit -m "Descripción breve del cambio"
  git push
  ```
  GitHub Pages reconstruye automáticamente desde la rama `main` en ~1–2 minutos.

### 5.4 Keep-Alive de Supabase (GitHub Actions)
El workflow `.github/workflows/supabase-keepalive.yml` requiere dos secrets configurados en **GitHub → Settings → Secrets and variables → Actions**:
- `SUPABASE_URL`: `https://qnonrjwvidyprijojmym.supabase.co`
- `SUPABASE_ANON_KEY`: llave pública `sb_publishable_*` de `js/config.js`

### 5.5 Sincronización de miniaturas Open Graph (`sync-og-pages.yml`)
- El workflow `.github/workflows/sync-og-pages.yml` ejecuta `scripts/generate_og_pages.py` todos los días (`08:00 UTC`) o manualmente con **Run workflow** desde la pestaña **Actions** en GitHub cuando agregues/edites productos desde `admin.html`.
- También puede ejecutarse localmente en cualquier momento con:
  ```powershell
  python scripts/generate_og_pages.py
  ```

---

## 6. Catálogo actual cargado

- **Sopladores (`sopladores`):** 11 modelos (`x3m-black`, `x6pro`, `tf-02`, `x3s`, `airduster`, `x11`, `x11-silverred`, `x11-gold`, `x3pro-sr`, `x5pro`, `l6-silverred`) — `supabase/seed_sopladores.sql`.
- **Gimbals (`gimbals`):** 2 kits destacados en portada (`supabase/seed_gimbals.sql`):
  - **AOCHUAN Smart X3 Kit Completo** (`aochuan-smart-x3`, `S/ 350.00`, stock `5`, 9 fotos `.webp`, video YouTube Shorts).
  - **AOCHUAN Smart V3 Kit Completo** (`aochuan-smart-v3`, `S/ 400.00`, stock `2`, barra extensible 1.8 m + módulo AI + luz LED + espejo selfie, 6 fotos `.webp`, video YouTube Shorts).
- **Consolas Portátiles (`consolas`):** 1 kit destacado en portada (`supabase/seed_consolas.sql`):
  - **Retroid Pocket 5 · Edición 16-Bit (12 GB RAM / 128 GB · 2026) + Kit Protección** (`retroid-pocket-5-16bit`, `S/ 1,100.00`, stock `3`, Snapdragon 865 + AMOLED 5.5" 1080p + estuche rígido + protector ante caídas + 2 tapas de joystick, 10 fotos `.webp` + portada `portada.webp`, video YouTube Shorts).
- **Próximamente:** `ssd-sata`, `ssd-nvme`.

---

## 7. Historial de cambios e implementaciones

- **2026-12-01:** Páginas estáticas Open Graph por producto (`p/<slug>/index.html`) y miniaturas 1200×630 JPEG (`assets/og/<slug>.jpg`) generadas desde Supabase con `scripts/generate_og_pages.py`, flujo automático `.github/workflows/sync-og-pages.yml`, fallback `404.html` para productos nuevos y botón **Copiar enlace** apuntando a `/p/<slug>/` (`scripts/generate_og_pages.py`, `.github/workflows/sync-og-pages.yml`, `404.html`, `p/`, `assets/og/`, `js/app.js`, `index.html`, `README.md`).
- **2026-11-29:** Tarjeta de producto `.hero-media` visible siempre en el Hero (incluyendo slides `theme-photo` con `portada_url` de fondo), unificando la composición de 2 columnas en escritorio y tarjeta arriba en móvil (`<= 860px`), más cache-busting `?v=20261129-2` (`js/app.js`, `css/styles.css`, `index.html`, `README.md`).
- **2026-11-29:** Rediseño visual del Hero en móvil y escritorio: títulos compactos (`formatHeroTitle`), límite de 2 líneas y velo izquierdo acotado en escritorio, separación limpia de foto arriba + título/precio/CTA abajo sin velo ni texto largo en móvil (`<= 860px`) con flechas sobre la zona de imagen y cache-busting `?v=20261129-1` (`css/styles.css`, `js/app.js`, `index.html`, `README.md`).
- **2026-11-28:** Enlaces directos por producto/categoría (`?producto=<slug>`) con botón Copiar enlace, metaetiquetas Open Graph para WhatsApp/redes y subfiltros dinámicos por categoría (`index.html`, `css/styles.css`, `js/catalog-data.js`, `js/app.js`, `admin.html`, `js/admin.js`, `README.md`).
- **2026-11-28:** Gestión completa de portadas del Hero desde `admin.html` (subida WebP 1600 px, vista previa 16:9, orden, tema y textos), columnas Hero en Supabase (`supabase/add_hero_fields.sql`) y render dinámico con fallback en `js/app.js` (`supabase/schema.sql`, `supabase/add_hero_fields.sql`, `admin.html`, `css/admin.css`, `js/admin.js`, `js/app.js`, `index.html`, `README.md`).
- **2026-11-27:** Activación de categoría Consolas Portátiles e incorporación de **Retroid Pocket 5 Edición 16-Bit (12 GB RAM / 128 GB · 2026) + Kit Protección** (`S/ 1,100.00`, stock `3`, 10 fotos `.webp`, portada panorámica en Hero y YouTube Shorts) (`.gitignore`, `scripts/optimize_images.py`, `assets/productos/consolas/retroid-pocket-5/`, `supabase/seed_consolas.sql`, `js/catalog-data.js`, `js/app.js`, `index.html`, `README.md`).
- **2026-11-27:** Versionado de imports ES Modules en `js/app.js` (`?v=20261127-13`) para evitar caché obsoleta de `js/catalog-data.js` y mostrar de inmediato la portada de Gimbals (`js/app.js`, `index.html`, `AGENTS.md`, `README.md`).
- **2026-11-27:** Integración de portada panorámica para Gimbals (`assets/productos/gimbals/portada.webp`) con nuevo tema Hero `theme-photo` a ancho completo (`scripts/optimize_images.py`, `js/catalog-data.js`, `js/app.js`, `css/styles.css`, `index.html`, `README.md`).
- **2026-11-27:** Incorporación del **Gimbal AOCHUAN Smart V3 Kit Completo** (`S/ 400.00`, stock `2`, 6 fotos `.webp`, video YouTube Shorts y ficha técnica desde `MANUAL.pdf`) (`scripts/optimize_images.py`, `assets/productos/gimbals/aochuan-smart-v3/`, `supabase/seed_gimbals.sql`, `js/catalog-data.js`, `index.html`, `README.md`).
- **2026-11-27:** Retiro de "Gimbals" del banner de próximos ingresos y fallback defensivo de etiqueta en navegación (`index.html`, `js/app.js`, `README.md`).
- **2026-11-27:** Cambio de color de la píldora "Stock inmediato · Pedido WhatsApp" (`.nav-pill-cta`) a paleta verde de disponibilidad (`css/styles.css`, `index.html`, `README.md`).
- **2026-11-27:** Bloqueo de selección azul y arrastre accidental de imágenes (`user-select: none` y `draggable="false"`) en galería de ficha y lightbox (`css/styles.css`, `index.html`, `README.md`).
- **2026-11-27:** Lightbox en modo pantalla completa con fondo negro puro, soporte táctil swipe y eliminación del botón lupa en móvil (`<= 920px`) para evitar colisión con la X (`css/styles.css`, `js/app.js`, `index.html`, `README.md`).
- **2026-11-27:** Botones laterales de transición (`prev`/`next`) y navegación por teclado en el visor principal de la ficha de producto, aislados del zoom (`index.html`, `css/styles.css`, `js/app.js`, `README.md`).
- **2026-11-27:** Reglas de proyecto en `AGENTS.md` para sincronizar `README.md` y cache-busting en cada cambio (`AGENTS.md`, `README.md`).
- **2026-11-27:** Lightbox compacto ajustado al tamaño de la imagen (`fit-content`, `max-width: 760px`) con flechas laterales translúcidas en bordes y soporte de videos (`css/styles.css`, `index.html`).
- **2026-11-27:** Ficha de producto con fila CSS Grid acotada (`minmax(0, 1fr)`) para mantener inamovibles título y caja de compra mientras solo scrollea la descripción/especificaciones (`css/styles.css`, `index.html`).
- **2026-11-27:** Galería con miniaturas verticales a la izquierda, visor principal sin recorte, clic directo sobre imagen para zoom y navegación entre fotos y videos en lightbox (`index.html`, `css/styles.css`, `js/app.js`).
- **2026-11-27:** Rediseño inicial de ficha de producto de 3 a 2 columnas con compra compacta y documentación inicial `README.md` (`index.html`, `css/styles.css`, `README.md`).
- **2026-11-27:** Incorporación de categoría Gimbals y producto destacado **AOCHUAN Smart X3 Kit Completo** con 9 fotos `.webp` y YouTube Shorts (`scripts/optimize_images.py`, `supabase/seed_gimbals.sql`, `js/catalog-data.js`).
- **2026-11-27:** Encabezado metálico panal 3D oscuro, barra de menús blanca y 4 temas iluminados de estudio para el hero (`css/styles.css`, `js/catalog-data.js`).
- **2026-11-27:** Migración a GitHub Pages (`magekun-stack.github.io/catalogo-tech`), conexión a Supabase activo (`qnonrjwvidyprijojmym`), panel `admin.html` y keep-alive en GitHub Actions (`js/config.js`, `admin.html`, `js/admin.js`, `.github/workflows/supabase-keepalive.yml`).
