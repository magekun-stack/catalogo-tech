-- Carga de Gimbal AOCHUAN Smart X3 (Kit Completo) en Supabase (proyecto qnonrjwvidyprijojmym)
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
