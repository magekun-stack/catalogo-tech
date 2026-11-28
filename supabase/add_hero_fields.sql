-- Migración idempotente: habilita la gestión de portadas del Hero desde admin.html
-- Ejecutar en SQL Editor: https://supabase.com/dashboard/project/qnonrjwvidyprijojmym/sql/new

alter table public.productos
  add column if not exists hero_activo boolean not null default false,
  add column if not exists hero_orden integer not null default 100 check (hero_orden >= 0),
  add column if not exists hero_tema text not null default 'theme-studio'
    check (hero_tema in ('theme-photo', 'theme-electric', 'theme-studio', 'theme-crimson', 'theme-silver')),
  add column if not exists portada_url text,
  add column if not exists hero_etiqueta text,
  add column if not exists hero_subtitulo text;

create index if not exists productos_hero_activos_idx
  on public.productos (hero_orden asc, actualizado_en desc)
  where activo = true and hero_activo = true;

-- Precarga inicial de las 6 portadas actuales para mantener paridad al instante y editarlas desde admin.html
update public.productos
set
  hero_activo = true,
  hero_orden = 1,
  hero_tema = 'theme-photo',
  portada_url = coalesce(nullif(portada_url, ''), 'assets/productos/consolas/retroid-pocket-5/portada.webp'),
  hero_etiqueta = coalesce(nullif(hero_etiqueta, ''), 'Edición 2026 · 16-Bit · 12 GB RAM / 128 GB'),
  hero_subtitulo = coalesce(nullif(hero_subtitulo, ''), 'Snapdragon 865, pantalla 5.5" AMOLED 1080p, joysticks Hall-Effect RGB. Incluye estuche rígido, protector ante caídas y 2 tapas de joystick.')
where slug = 'retroid-pocket-5-16bit';

update public.productos
set
  hero_activo = true,
  hero_orden = 2,
  hero_tema = 'theme-photo',
  portada_url = coalesce(nullif(portada_url, ''), 'assets/productos/gimbals/portada.webp'),
  hero_etiqueta = coalesce(nullif(hero_etiqueta, ''), 'Edición 2026 · Altura 1.8 m + Seguimiento AI'),
  hero_subtitulo = coalesce(nullif(hero_subtitulo, ''), 'Estabilizador 3 ejes con barra telescópica de 1.8 m, módulo magnético AI con luz LED, trípode automático, control con pantalla y espejo selfie.')
where slug = 'aochuan-smart-v3';

update public.productos
set
  hero_activo = true,
  hero_orden = 3,
  hero_tema = 'theme-electric',
  hero_etiqueta = coalesce(nullif(hero_etiqueta, ''), 'Nuevo ingreso · Estabilizador 3 ejes + Módulo AI'),
  hero_subtitulo = coalesce(nullif(hero_subtitulo, ''), 'Seguimiento facial AI sin app, luz LED regulable, trípode automático, barra telescópica y control remoto magnético.')
where slug = 'aochuan-smart-x3';

update public.productos
set
  hero_activo = true,
  hero_orden = 4,
  hero_tema = 'theme-studio',
  hero_etiqueta = coalesce(nullif(hero_etiqueta, ''), 'Batería extrema 10,000 mAh'),
  hero_subtitulo = coalesce(nullif(hero_subtitulo, ''), '130,000 RPM, kit dual de soplado + aspirado, 4 boquillas y linterna LED integrada.')
where slug = 'x5pro';

update public.productos
set
  hero_activo = true,
  hero_orden = 5,
  hero_tema = 'theme-crimson',
  hero_etiqueta = coalesce(nullif(hero_etiqueta, ''), 'Máxima potencia de aire'),
  hero_subtitulo = coalesce(nullif(hero_subtitulo, ''), 'Motor de 140,000 RPM con regulador multivelocidad, kit para aspirar y batería 8,000 mAh.')
where slug = 'x3pro-sr';

update public.productos
set
  hero_activo = true,
  hero_orden = 6,
  hero_tema = 'theme-silver',
  hero_etiqueta = coalesce(nullif(hero_etiqueta, ''), 'Edición especial con kit'),
  hero_subtitulo = coalesce(nullif(hero_subtitulo, ''), 'Disponible con set de 4 boquillas o kit completo con caja rígida y módulo aspirador.')
where slug = 'x11-silverred';
