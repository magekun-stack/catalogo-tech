-- Carga de Gimbals AOCHUAN Smart X3 y Smart V3 en Supabase (proyecto qnonrjwvidyprijojmym)
-- Ejecutar en SQL Editor: https://supabase.com/dashboard/project/qnonrjwvidyprijojmym/sql/new

insert into public.productos (
  slug, sku, marca, nombre, categoria, condicion, descripcion,
  precio, precio_anterior, stock, destacado, badge,
  imagen_url, imagenes, videos, specs, variantes, contenido_caja, tags, activo
)
values (
  'aochuan-smart-x3',
  'GMB-AOCHUAN-X3',
  'AOCHUAN',
  'Gimbal AOCHUAN Smart X3 Kit Completo (Módulo AI + Luz LED)',
  'gimbals',
  'Nuevo sellado',
  'Estabilizador mecánico de 3 ejes (10.ª generación) todo-en-uno para smartphone, ideal para reels, TikTok, vlogs, eventos y transmisiones en vivo. Incluye módulo magnético de seguimiento facial/corporal AI sin necesidad de app, luz de relleno LED regulable, control remoto Bluetooth desmontable, trípode de despliegue automático y barra extensible integrada.',
  350.00,
  null,
  5,
  true,
  'Kit Completo + AI',
  'assets/productos/gimbals/aochuan-smart-x3/01-principal.webp',
  '[
    "assets/productos/gimbals/aochuan-smart-x3/01-principal.webp",
    "assets/productos/gimbals/aochuan-smart-x3/02-extension-360.webp",
    "assets/productos/gimbals/aochuan-smart-x3/03-control-gestos.webp",
    "assets/productos/gimbals/aochuan-smart-x3/04-estabilizacion-3-ejes.webp",
    "assets/productos/gimbals/aochuan-smart-x3/05-modos-grabacion.webp",
    "assets/productos/gimbals/aochuan-smart-x3/06-usos-creadores.webp",
    "assets/productos/gimbals/aochuan-smart-x3/07-kit-real.webp",
    "assets/productos/gimbals/aochuan-smart-x3/08-equipo-armado.webp",
    "assets/productos/gimbals/aochuan-smart-x3/09-detalle-control.webp"
  ]'::jsonb,
  '[
    {
      "url": "https://youtube.com/shorts/Ean62_MxRok",
      "titulo": "Demo AOCHUAN Smart X3"
    }
  ]'::jsonb,
  '{
    "Estabilización": "3 ejes (10.ª gen) · Paneo 360° infinito",
    "Seguimiento AI": "Módulo magnético sin app + control por gestos",
    "Iluminación": "Luz LED de relleno regulable (0–100%)",
    "Extensión": "Barra telescópica integrada (hasta 51 cm / 385 mm)",
    "Trípode": "Integrado de apertura automática al apoyar",
    "Control remoto": "Bluetooth magnético desmontable (hasta 10 m)",
    "Modos": "PF, F, L, POV, DM (Inception) y Sport (S)",
    "Compatibilidad": "Smartphones de 55–85 mm · Carga hasta 330 g",
    "Batería": "Hasta 7.5 h gimbal / 12 h control remoto",
    "Peso y diseño": "410 g · Plegable (175 × 112 × 44 mm)"
  }'::jsonb,
  '[]'::jsonb,
  '[
    "Gimbal estabilizador AOCHUAN Smart X3 con trípode y barra extensible integrados",
    "Módulo magnético de seguimiento AI con luz LED regulable",
    "Control remoto Bluetooth magnético desmontable",
    "Bolsa de almacenamiento oficial AOCHUAN",
    "Cable de carga USB-C",
    "Manual de usuario y guía rápida"
  ]'::jsonb,
  '["gimbal","ai","3-ejes","led"]'::jsonb,
  true
)
on conflict (slug) do update set
  sku = excluded.sku,
  marca = excluded.marca,
  nombre = excluded.nombre,
  categoria = excluded.categoria,
  condicion = excluded.condicion,
  descripcion = excluded.descripcion,
  precio = excluded.precio,
  precio_anterior = excluded.precio_anterior,
  stock = excluded.stock,
  destacado = excluded.destacado,
  badge = excluded.badge,
  imagen_url = excluded.imagen_url,
  imagenes = excluded.imagenes,
  videos = excluded.videos,
  specs = excluded.specs,
  variantes = excluded.variantes,
  contenido_caja = excluded.contenido_caja,
  tags = excluded.tags,
  activo = excluded.activo;

insert into public.productos (
  slug, sku, marca, nombre, categoria, condicion, descripcion,
  precio, precio_anterior, stock, destacado, badge,
  imagen_url, imagenes, videos, specs, variantes, contenido_caja, tags, activo
)
values (
  'aochuan-smart-v3',
  'GMB-AOCHUAN-V3',
  'AOCHUAN',
  'Gimbal AOCHUAN Smart V3 Kit Completo (1.8 m + Módulo AI + Luz LED)',
  'gimbals',
  'Nuevo sellado',
  'Estabilizador mecánico de 3 ejes (10.ª generación) todo-en-uno con barra telescópica de 6 secciones en aleación de aluminio extensible hasta 1.8 m (130 cm de barra + trípode de apertura automática en un clic). Incluye módulo magnético de seguimiento inteligente AI con luz de relleno LED regulable (compatible con cámara nativa y app AOCHUAN), control remoto Bluetooth desmontable con pantalla de estado (PF/F/L/POV/DM/S/Órbita 360°), espejo trasero para selfies y rosca universal de 1/4". Ideal para conciertos, eventos, transmisiones en vivo, vlogs, reels y tomas en ángulos altos o bajos.',
  400.00,
  null,
  2,
  true,
  '1.8 m + Módulo AI',
  'assets/productos/gimbals/aochuan-smart-v3/01-principal.webp',
  '[
    "assets/productos/gimbals/aochuan-smart-v3/01-principal.webp",
    "assets/productos/gimbals/aochuan-smart-v3/02-presentacion-2026.webp",
    "assets/productos/gimbals/aochuan-smart-v3/03-seguimiento-ai-360.webp",
    "assets/productos/gimbals/aochuan-smart-v3/04-caracteristicas-control.webp",
    "assets/productos/gimbals/aochuan-smart-v3/05-motores-3-ejes.webp",
    "assets/productos/gimbals/aochuan-smart-v3/06-altura-180cm.webp"
  ]'::jsonb,
  '[
    {
      "url": "https://www.youtube.com/shorts/PcudmYnIvoU",
      "titulo": "AOCHUAN Smart V3 — Features Overview"
    }
  ]'::jsonb,
  '{
    "Estabilización": "3 ejes (10.ª gen) · Pan 360° infinito · Tilt 63°±5° · Roll 260°±5°",
    "Altura y extensión": "Hasta 1.8 m con trípode (barra telescópica 6 secciones de 130 cm)",
    "Seguimiento AI": "Módulo magnético sin app + luz de relleno LED regulable",
    "Trípode y base": "Trípode integrado de despliegue automático + rosca universal 1/4\"",
    "Control remoto": "Bluetooth desmontable con pantalla · Alcance 10 m · Batería 12 h (150 mAh)",
    "Modos de disparo": "PF, F, L, POV, DM (Inception), Sport (S) y Rotación 360° (Órbita)",
    "Extras integrados": "Espejo trasero para selfies · Cambio rápido horizontal/vertical",
    "Compatibilidad": "Smartphones de 55–85 mm · Grosor < 10.5 mm · Carga < 330 g",
    "Batería gimbal": "7.4 V / 800 mAh · Hasta 7.5 h · Carga USB-C (~2 h)",
    "Peso y dimensiones": "597.3 g (sin módulo AI) · Plegado 330 × 112 × 44 mm"
  }'::jsonb,
  '[]'::jsonb,
  '[
    "Gimbal estabilizador AOCHUAN Smart V3 con barra extensible 1.8 m, trípode automático y espejo selfie integrados",
    "Módulo magnético de seguimiento inteligente AI con luz de relleno LED regulable",
    "Control remoto Bluetooth desmontable con pantalla de modos",
    "Bolsa de almacenamiento oficial AOCHUAN",
    "Cable de carga USB-C",
    "Manual de usuario multilingüe (incluye español)"
  ]'::jsonb,
  '["gimbal","ai","3-ejes","led","1.8m"]'::jsonb,
  true
)
on conflict (slug) do update set
  sku = excluded.sku,
  marca = excluded.marca,
  nombre = excluded.nombre,
  categoria = excluded.categoria,
  condicion = excluded.condicion,
  descripcion = excluded.descripcion,
  precio = excluded.precio,
  precio_anterior = excluded.precio_anterior,
  stock = excluded.stock,
  destacado = excluded.destacado,
  badge = excluded.badge,
  imagen_url = excluded.imagen_url,
  imagenes = excluded.imagenes,
  videos = excluded.videos,
  specs = excluded.specs,
  variantes = excluded.variantes,
  contenido_caja = excluded.contenido_caja,
  tags = excluded.tags,
  activo = excluded.activo;
