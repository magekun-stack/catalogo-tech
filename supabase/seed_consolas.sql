-- Carga de Consola Portátil Retroid Pocket 5 (Edición 16-Bit 2026) en Supabase (proyecto qnonrjwvidyprijojmym)
-- Ejecutar en SQL Editor: https://supabase.com/dashboard/project/qnonrjwvidyprijojmym/sql/new

insert into public.productos (
  slug, sku, marca, nombre, categoria, condicion, descripcion,
  precio, precio_anterior, stock, destacado, badge,
  imagen_url, imagenes, videos, specs, variantes, contenido_caja, tags, activo
)
values (
  'retroid-pocket-5-16bit',
  'CON-RP5-16B-12G',
  'Retroid',
  'Consola Portátil Retroid Pocket 5 · Edición 16-Bit (12 GB RAM / 128 GB · 2026) + Kit Protección',
  'consolas',
  'Nuevo sellado',
  'Consola portátil retro y Android de alto rendimiento en diseño clásico 16-Bit, edición 2026 con 12 GB de RAM y 128 GB de almacenamiento UFS 3.1 (expandible vía MicroSD). Equipada con procesador Qualcomm Snapdragon 865, GPU Adreno 650, pantalla táctil AMOLED Full HD de 5.5" (1080p a 60 Hz) con vidrio frontal 2.5D, joysticks 3D Hall-Effect con anillos RGB, gatillos analógicos L2/R2 y refrigeración activa interna para sesiones largas de PS2, GameCube, Wii, PSP, Switch, Android y cloud gaming. Se entrega en pack completo con estuche rígido de transporte, protector TPU ante caídas y 2 tapas de joystick.',
  1100.00,
  null,
  3,
  true,
  '16-Bit · 12GB/128GB + Kit',
  'assets/productos/consolas/retroid-pocket-5/01-principal.webp',
  '[
    "assets/productos/consolas/retroid-pocket-5/01-principal.webp",
    "assets/productos/consolas/retroid-pocket-5/02-edicion-16bit.webp",
    "assets/productos/consolas/retroid-pocket-5/03-kit-en-uso.webp",
    "assets/productos/consolas/retroid-pocket-5/04-pantalla-y-refrigeracion.webp",
    "assets/productos/consolas/retroid-pocket-5/05-juegos-en-accion.webp",
    "assets/productos/consolas/retroid-pocket-5/06-estuche-y-tapas.webp",
    "assets/productos/consolas/retroid-pocket-5/07-estuche-cerrado.webp",
    "assets/productos/consolas/retroid-pocket-5/08-estuche-interior.webp",
    "assets/productos/consolas/retroid-pocket-5/09-protector-caidas.webp",
    "assets/productos/consolas/retroid-pocket-5/10-protector-detalle.webp"
  ]'::jsonb,
  '[
    {
      "url": "https://www.youtube.com/shorts/OsbSWehUHLc",
      "titulo": "Unboxing Retroid Pocket 5 — La consola Android definitiva"
    }
  ]'::jsonb,
  '{
    "Diseño y edición": "16-Bit clásico · Edición 2026 (12 GB RAM / 128 GB ROM)",
    "Procesador (SoC)": "Qualcomm Snapdragon 865 (Octa-core 7 nm hasta 2.84 GHz)",
    "Gráficos (GPU)": "Qualcomm Adreno 650 · Refrigeración activa con ventilador",
    "Memoria y almacenamiento": "12 GB RAM · 128 GB UFS 3.1 + ranura MicroSD (hasta 2 TB)",
    "Pantalla": "5.5\" AMOLED táctil · Full HD 1920 × 1080 (16:9, 60 Hz, 500 nits)",
    "Controles": "Joysticks 3D Hall-Effect con iluminación RGB · Gatillos analógicos L2/R2",
    "Sistema operativo": "Android 13 (Google Play, emuladores y juegos nativos)",
    "Conectividad": "Wi-Fi 6 · Bluetooth 5.1 · Jack de audio 3.5 mm · Altavoces estéreo",
    "Salida de video": "USB-C con DisplayPort Alt-Mode (salida a TV/monitor 1080p 60 Hz)",
    "Batería y peso": "5,000 mAh (carga rápida USB-C hasta 27 W) · 280 g · 199.2 × 78.5 × 15.6 mm"
  }'::jsonb,
  '[]'::jsonb,
  '[
    "Consola portátil Retroid Pocket 5 — Diseño 16-Bit (Edición 2026, 12 GB RAM / 128 GB)",
    "Estuche rígido de nailon con cierre amarillo, bolsillo de malla y correa de mano",
    "Protector TPU ante caídas con aberturas para refrigeración y gatillos",
    "2 tapas protectoras de joystick (2 PCS)",
    "Cable de carga USB-C",
    "Manual y empaque original"
  ]'::jsonb,
  '["consola","retroid","oled","16-bit","snapdragon"]'::jsonb,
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
