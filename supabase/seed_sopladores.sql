-- Seed inicial con los 11 modelos de sopladores usando las rutas .webp locales del proyecto.
-- Cuando subas fotos nuevas al bucket 'catalogo-imagenes' desde /admin o Storage, puedes actualizar solo imagen_url/imagenes.

insert into public.productos (
  slug, sku, marca, nombre, categoria, condicion, descripcion,
  precio, precio_anterior, stock, destacado, badge,
  imagen_url, imagenes, specs, variantes, contenido_caja, tags, activo
)
values
  (
    'x3m-black', 'SOP-X3M-BLK', 'Turbo Fan', 'Soplador Turbo X3M BLACK', 'sopladores', 'Nuevo sellado',
    'Soplador compacto de 110,000 RPM con pantalla LCD para monitorear velocidad y batería en tiempo real, 3 niveles más modo Turbo y linterna LED.',
    70.00, null, 4, false, 'LCD + 8,000 mAh',
    'assets/productos/sopladores/x3m-black.webp',
    '["assets/productos/sopladores/x3m-black.webp"]'::jsonb,
    '{"Motor":"110,000 RPM","Tamaño":"15.3 cm × 6.9 cm","Autonomía":"20 minutos en alta potencia","Velocidades":"3 velocidades + 1 Turbo","Pantalla":"LCD (velocidad y batería)","Iluminación":"Linterna LED integrada","Batería":"8,000 mAh (2×4,000 mAh)"}'::jsonb,
    '[]'::jsonb,
    '["Soplador Turbo X3M BLACK","Boquilla concentradora de aire","Cable de carga USB-C"]'::jsonb,
    '["lcd","led","8000mah"]'::jsonb,
    true
  ),
  (
    'x6pro', 'SOP-X6PRO', 'Turbo Jet', 'Soplador Turbo X6PRO', 'sopladores', 'Nuevo sellado',
    'Soplador de 130,000 RPM con regulador único de encendido y potencia progresiva. Disponible en versión estándar o con kit para aspirar y estuche.',
    80.00, null, 5, false, '2 versiones',
    'assets/productos/sopladores/x6pro.webp',
    '["assets/productos/sopladores/x6pro.webp"]'::jsonb,
    '{"Motor":"130,000 RPM","Tamaño":"16 cm × 9.5 cm","Control":"Regulador único para encendido y potencia","Batería":"8,000 mAh (2×4,000 mAh)"}'::jsonb,
    '[{"id":"base","label":"Versión Estándar","precio":80,"imagen":"assets/productos/sopladores/x6pro.webp"},{"id":"kit","label":"Con kit aspirar + estuche","precio":100,"imagen":"assets/productos/sopladores/x6pro.webp"}]'::jsonb,
    '["Soplador Turbo X6PRO","2 boquillas (tuyere)","Cable de datos / carga USB","Kit para aspirar y estuche (en versión Kit)"]'::jsonb,
    '["aspirador","8000mah"]'::jsonb,
    true
  ),
  (
    'tf-02', 'SOP-TF02', 'Turbo Fan', 'Soplador Turbo TF-02', 'sopladores', 'Nuevo sellado',
    'Modelo ergonómico de 130,000 RPM con 3 velocidades reguladas, linterna LED frontal y set completo de boquillas para limpieza de PC y electrónica.',
    80.00, null, 4, false, '3 velocidades',
    'assets/productos/sopladores/tf-02.webp',
    '["assets/productos/sopladores/tf-02.webp"]'::jsonb,
    '{"Motor":"130,000 RPM","Tamaño":"14.5 cm × 9.7 cm","Velocidades":"3 velocidades","Iluminación":"Linterna LED integrada","Accesorios":"Set de boquillas incluido","Batería":"5,000 mAh (2×2,500 mAh)"}'::jsonb,
    '[]'::jsonb,
    '["Soplador Turbo TF-02","Set de 3 boquillas (incluye cepillo)","Cable de carga USB-C"]'::jsonb,
    '["led"]'::jsonb,
    true
  ),
  (
    'x3s', 'SOP-X3S', 'Mini Jet', 'Soplador Mini X3S', 'sopladores', 'Nuevo sellado',
    'Formato ultracompacto de 12.2 cm con motor de 130,000 RPM, 3 velocidades + modo Turbo, linterna LED y set completo para soplado y aspirado.',
    90.00, null, 4, false, 'Mini + Aspirador',
    'assets/productos/sopladores/x3s.webp',
    '["assets/productos/sopladores/x3s.webp"]'::jsonb,
    '{"Motor":"130,000 RPM","Tamaño":"12.2 cm × 7 cm","Velocidades":"3 velocidades + 1 (Potencia turbo)","Función":"Soplado y set para aspirar","Iluminación":"Linterna LED integrada","Batería":"4,000 mAh (2×2,000 mAh)"}'::jsonb,
    '[]'::jsonb,
    '["Soplador Mini X3S","Set para aspirar con depósito y filtro","5 boquillas intercambiables","Cable de carga USB-C"]'::jsonb,
    '["aspirador","led"]'::jsonb,
    true
  ),
  (
    'airduster', 'SOP-AIRDUSTER', 'Air Duster', 'Soplador AIRDUSTER Cabezal Movible', 'sopladores', 'Nuevo sellado',
    'Diseño plegable con cabezal movible para ángulos difíciles, pantalla digital de batería, linterna LED y batería de 8,000 mAh.',
    100.00, null, 3, false, 'Cabezal movible',
    'assets/productos/sopladores/airduster.webp',
    '["assets/productos/sopladores/airduster.webp"]'::jsonb,
    '{"Motor":"130,000 RPM","Tamaño":"16.5 cm × 10 cm","Diseño":"Cabezal movible articulado","Control":"1 botón de maniobra + botón de velocidad","Pantalla":"Indicador digital de nivel de batería","Iluminación":"Linterna LED integrada","Batería":"8,000 mAh (2×4,000 mAh)"}'::jsonb,
    '[]'::jsonb,
    '["Soplador AIRDUSTER Cabezal Movible","Boquilla con cepillo","Cable de carga USB-C"]'::jsonb,
    '["lcd","led","8000mah"]'::jsonb,
    true
  ),
  (
    'x11', 'SOP-X11-BLK', 'Mr Pulsar', 'Soplador Mr Pulsar X11', 'sopladores', 'Nuevo sellado',
    'Equilibrio entre potencia y control: 130,000 RPM con regulador continuo de múltiples velocidades, pantalla LED de batería y kit de aspirado.',
    100.00, null, 4, false, 'Set Aspirar + 4 Boquillas',
    'assets/productos/sopladores/x11.webp',
    '["assets/productos/sopladores/x11.webp"]'::jsonb,
    '{"Motor":"130,000 RPM","Tamaño":"15 cm × 8 cm","Control":"1 botón encendido/apagado + regulador multivelocidad","Pantalla":"Indicador de nivel de batería LED","Accesorios":"Set para aspirar + 4 boquillas","Batería":"8,000 mAh (2×4,000 mAh)"}'::jsonb,
    '[]'::jsonb,
    '["Soplador Mr Pulsar X11","4 boquillas de soplado","Depósito y boquilla para aspirar","Cepillo de limpieza"]'::jsonb,
    '["aspirador","lcd","8000mah"]'::jsonb,
    true
  ),
  (
    'x11-silverred', 'SOP-X11-SR', 'Mr Pulsar', 'Soplador Mr Pulsar X11 Silverred', 'sopladores', 'Nuevo sellado',
    'Acabado gráfico Silverred de 130,000 RPM con regulador continuo, indicador LED de batería y 8,000 mAh. Elige entre el set de 4 boquillas o el kit completo con caja y módulo de aspirado.',
    100.00, null, 4, true, 'Edición Silverred',
    'assets/productos/sopladores/x11-silverred.webp',
    '["assets/productos/sopladores/x11-silverred.webp","assets/productos/sopladores/x11-silverred-kit.webp"]'::jsonb,
    '{"Motor":"130,000 RPM","Tamaño":"15 cm × 8 cm","Control":"1 botón encendido/apagado + regulador multivelocidad","Pantalla":"Indicador de nivel de batería LED","Batería":"8,000 mAh (2×4,000 mAh)"}'::jsonb,
    '[{"id":"base","label":"Set 4 boquillas","precio":100,"imagen":"assets/productos/sopladores/x11-silverred.webp"},{"id":"kit-caja","label":"Kit Completo (Caja + Set aspirar)","precio":110,"imagen":"assets/productos/sopladores/x11-silverred-kit.webp"}]'::jsonb,
    '["Soplador Mr Pulsar X11 Silverred","Set de 4 boquillas a juego","Caja rígida + Set para aspirar (en versión Kit Completo)"]'::jsonb,
    '["aspirador","lcd","8000mah"]'::jsonb,
    true
  ),
  (
    'x11-gold', 'SOP-X11-GLD', 'Mr Pulsar', 'Soplador Mr Pulsar X11 Gold', 'sopladores', 'Nuevo sellado',
    'Edición metálica Gold de la serie X11 con motor de 130,000 RPM, regulador de múltiples velocidades, indicador LED de batería y 4 boquillas doradas.',
    100.00, null, 3, false, 'Edición Gold',
    'assets/productos/sopladores/x11-gold.webp',
    '["assets/productos/sopladores/x11-gold.webp"]'::jsonb,
    '{"Motor":"130,000 RPM","Tamaño":"15 cm × 8 cm","Control":"1 botón encendido/apagado + regulador multivelocidad","Pantalla":"Indicador de nivel de batería LED","Accesorios":"Set de 4 boquillas Gold","Batería":"8,000 mAh (2×4,000 mAh)"}'::jsonb,
    '[]'::jsonb,
    '["Soplador Mr Pulsar X11 Gold","4 boquillas acabado Gold","Cable de carga USB-C"]'::jsonb,
    '["lcd","8000mah"]'::jsonb,
    true
  ),
  (
    'x3pro-sr', 'SOP-X3PRO-SR', 'Turbo Jet', 'Soplador Turbo X3PRO SR', 'sopladores', 'Nuevo sellado',
    'El motor más veloz del catálogo con 140,000 RPM reales, regulador de múltiples velocidades, kit completo para aspirar y batería de 8,000 mAh.',
    100.00, null, 4, true, '140,000 RPM',
    'assets/productos/sopladores/x3pro-sr.webp',
    '["assets/productos/sopladores/x3pro-sr.webp"]'::jsonb,
    '{"Motor":"140,000 RPM","Tamaño":"16 cm × 9.7 cm","Control":"1 botón encendido/apagado + regulador multivelocidad","Accesorios":"Kit para aspirar con filtro y boquillas","Batería":"8,000 mAh (2×4,000 mAh)"}'::jsonb,
    '[]'::jsonb,
    '["Soplador Turbo X3PRO SR","Depósito aspirador con filtro HEPA","Boquillas de soplado y cepillo"]'::jsonb,
    '["aspirador","140k","8000mah"]'::jsonb,
    true
  ),
  (
    'x5pro', 'SOP-X5PRO', 'Mr Pulsar', 'Soplador Mr Pulsar X5PRO', 'sopladores', 'Nuevo sellado',
    'Máxima autonomía con batería de 10,000 mAh (2×5,000 mAh), motor de 130,000 RPM, indicador LED de batería, linterna LED y kit completo de soplado + aspirado.',
    110.00, null, 5, true, '10,000 mAh',
    'assets/productos/sopladores/x5pro.webp',
    '["assets/productos/sopladores/x5pro.webp"]'::jsonb,
    '{"Motor":"130,000 RPM","Tamaño":"16 cm × 8 cm","Control":"1 botón encendido/apagado + regulador multivelocidad","Pantalla":"Indicador de nivel de batería LED","Accesorios":"Set para aspirado + 4 boquillas","Iluminación":"Linterna LED integrada","Batería":"10,000 mAh (2×5,000 mAh)"}'::jsonb,
    '[]'::jsonb,
    '["Soplador Mr Pulsar X5PRO","Set de aspirado con filtro y depósito","4 boquillas + cepillo + cable USB-C"]'::jsonb,
    '["aspirador","lcd","led","10000mah"]'::jsonb,
    true
  ),
  (
    'l6-silverred', 'SOP-L6-SR', 'Turbo Jet', 'Soplador Turbo L6 Silverred', 'sopladores', 'Nuevo sellado',
    'Pack premium en edición Silverred con batería de 10,000 mAh, motor de 130,000 RPM, set de 4 boquillas, módulo aspirador y caja rígida de transporte.',
    110.00, null, 3, true, 'Caja + 10,000 mAh',
    'assets/productos/sopladores/l6-silverred.webp',
    '["assets/productos/sopladores/l6-silverred.webp"]'::jsonb,
    '{"Motor":"130,000 RPM","Tamaño":"15.5 cm × 8 cm","Control":"1 botón encendido/apagado + regulador multivelocidad","Accesorios":"Set de 4 boquillas + Set para aspirado + Caja rígida","Batería":"10,000 mAh (2×5,000 mAh)"}'::jsonb,
    '[]'::jsonb,
    '["Soplador Turbo L6 Silverred","Caja rígida de transporte","4 boquillas + kit de aspirado + cepillo + cable USB-C"]'::jsonb,
    '["aspirador","10000mah"]'::jsonb,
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
  specs = excluded.specs,
  variantes = excluded.variantes,
  contenido_caja = excluded.contenido_caja,
  tags = excluded.tags,
  activo = excluded.activo;
