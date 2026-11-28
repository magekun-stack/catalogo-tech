-- Esquema Supabase para Catálogo Tech + Carrito WhatsApp
-- Endurecido con search_path fijo, grants explícitos, RLS por operación con app_metadata y Storage upsert-safe

create extension if not exists pgcrypto;

create table if not exists public.productos (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  sku text,
  marca text,
  nombre text not null,
  categoria text not null,
  condicion text not null default 'Nuevo sellado'
    check (condicion in ('Nuevo sellado', 'Open box', 'Seminuevo')),
  descripcion text not null,
  precio numeric(10, 2) not null check (precio >= 0),
  precio_anterior numeric(10, 2) check (precio_anterior is null or precio_anterior >= 0),
  stock integer not null default 0 check (stock >= 0),
  destacado boolean not null default false,
  badge text,
  hero_activo boolean not null default false,
  hero_orden integer not null default 100 check (hero_orden >= 0),
  hero_tema text not null default 'theme-studio'
    check (hero_tema in ('theme-photo', 'theme-electric', 'theme-studio', 'theme-crimson', 'theme-silver')),
  portada_url text,
  hero_etiqueta text,
  hero_subtitulo text,
  imagen_url text not null,
  imagenes jsonb not null default '[]'::jsonb,
  videos jsonb not null default '[]'::jsonb,
  specs jsonb not null default '{}'::jsonb,
  variantes jsonb not null default '[]'::jsonb,
  contenido_caja jsonb not null default '[]'::jsonb,
  tags jsonb not null default '[]'::jsonb,
  activo boolean not null default true,
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now()
);

-- Índice parcial para lecturas públicas del catálogo activo
create index if not exists productos_activos_cat_idx
  on public.productos (categoria, destacado desc, creado_en desc)
  where activo = true;

-- Índice parcial para portadas activas del Hero
create index if not exists productos_hero_activos_idx
  on public.productos (hero_orden asc, actualizado_en desc)
  where activo = true and hero_activo = true;

-- Trigger para mantener actualizado_en al día (con search_path vacío)
create or replace function public.set_actualizado_en()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.actualizado_en = now();
  return new;
end;
$$;

drop trigger if exists trg_productos_actualizado_en on public.productos;
create trigger trg_productos_actualizado_en
  before update on public.productos
  for each row
  execute function public.set_actualizado_en();

-- Grants explícitos para Data API
grant usage on schema public to anon, authenticated;
grant select on public.productos to anon, authenticated;
grant insert, update, delete on public.productos to authenticated;
grant select, insert, update, delete on public.productos to service_role;

-- Row Level Security (RLS)
alter table public.productos enable row level security;

drop policy if exists "Lectura pública de productos activos" on public.productos;
drop policy if exists "Gestión autenticada de productos" on public.productos;
drop policy if exists "Lectura admin de todos los productos" on public.productos;
drop policy if exists "Inserción admin de productos" on public.productos;
drop policy if exists "Actualización admin de productos" on public.productos;
drop policy if exists "Eliminación admin de productos" on public.productos;

create policy "Lectura pública de productos activos"
  on public.productos
  for select
  to anon
  using (activo = true);

create policy "Lectura admin de todos los productos"
  on public.productos
  for select
  to authenticated
  using (activo = true or (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'));

create policy "Inserción admin de productos"
  on public.productos
  for insert
  to authenticated
  with check ((((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'));

create policy "Actualización admin de productos"
  on public.productos
  for update
  to authenticated
  using ((((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'))
  with check ((((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'));

create policy "Eliminación admin de productos"
  on public.productos
  for delete
  to authenticated
  using ((((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'));

-- Bucket público para imágenes .webp optimizadas
insert into storage.buckets (id, name, public)
values ('catalogo-imagenes', 'catalogo-imagenes', true)
on conflict (id) do update set public = true;

drop policy if exists "Lectura pública de imágenes del catálogo" on storage.objects;
drop policy if exists "Subida autenticada de imágenes del catálogo" on storage.objects;
drop policy if exists "Inserción admin de imágenes del catálogo" on storage.objects;
drop policy if exists "Actualización admin de imágenes del catálogo" on storage.objects;
drop policy if exists "Eliminación admin de imágenes del catálogo" on storage.objects;

create policy "Lectura pública de imágenes del catálogo"
  on storage.objects
  for select
  to public
  using (bucket_id = 'catalogo-imagenes');

create policy "Inserción admin de imágenes del catálogo"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'catalogo-imagenes'
    and (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin')
  );

create policy "Actualización admin de imágenes del catálogo"
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'catalogo-imagenes'
    and (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin')
  )
  with check (
    bucket_id = 'catalogo-imagenes'
    and (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin')
  );

create policy "Eliminación admin de imágenes del catálogo"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'catalogo-imagenes'
    and (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin')
  );
