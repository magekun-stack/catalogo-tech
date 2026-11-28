# Reglas del Proyecto — Catálogo Web TECHSTORE

## 1. Sincronización obligatoria de documentación (`README.md`)
- Todo cambio funcional, visual, estructural, de esquema SQL, de catálogo o de despliegue **debe actualizar `README.md` en el mismo commit** antes de dar por completada la tarea.
- Al realizar cambios, actualizar siempre:
  1. Las secciones técnicas correspondientes de `README.md` (estructura de archivos, interfaz/componentes, medios, Supabase o inventario de productos).
  2. La sección **`## 7. Historial de cambios e implementaciones`** en `README.md`, agregando al inicio una entrada breve con fecha (`YYYY-MM-DD`), descripción del cambio y archivos afectados.

## 2. Cache-busting en despliegue estático (`index.html` y `js/app.js`)
- Cada vez que se modifique `css/styles.css` o `js/app.js`, incrementar el parámetro de versión `?v=YYYYMMDD-N` en las etiquetas `<link>` y `<script>` de `index.html` para evitar que los navegadores mezclen HTML nuevo con CSS o JS en caché.
- Cuando se modifiquen `js/catalog-data.js`, `js/config.js` o `js/media-utils.js`, incrementar también `?v=YYYYMMDD-N` en los `import` locales de `js/app.js`.

## 3. Seguridad y repositorio
- Nunca guardar ni subir a Git llaves privadas (`service_role` / `sb_secret_*`). En `js/config.js` solo va la llave pública (`sb_publishable_*`).
- Mantener las exclusiones de fotos originales en `.gitignore` ancladas en raíz (`/SOPLADORES/`, `/GIMBALS/`) para no ocultar `assets/productos/`.
- No hacer `git push` automático salvo indicación directa; hacer commit local validado e indicar el comando de publicación al usuario.
