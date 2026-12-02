"""Genera paginas Open Graph estaticas (`p/<slug>/index.html`) y miniaturas
1200x630 JPEG (`assets/og/<slug>.jpg`) a partir de los productos activos en Supabase.
"""

from __future__ import annotations

import hashlib
import html
from io import BytesIO
import json
import os
from pathlib import Path
import re
import shutil
import sys
import urllib.error
import urllib.parse
import urllib.request

from PIL import Image, ImageDraw, ImageOps

ROOT = Path(__file__).resolve().parent.parent
SITE_URL = os.environ.get(
    "SITE_URL", "https://magekun-stack.github.io/catalogo-tech"
).rstrip("/")
OG_DIR = ROOT / "assets" / "og"
PAGES_DIR = ROOT / "p"
SLUG_RE = re.compile(r"^[a-z0-9][a-z0-9-]*$")
CANVAS_W = 1200
CANVAS_H = 630
BAR_H = 8
MAX_BYTES = 280_000


def load_supabase_config() -> tuple[str, str]:
    """Obtiene URL y anonKey desde variables de entorno o `js/config.js`."""
    url = os.environ.get("SUPABASE_URL", "").strip().rstrip("/")
    key = os.environ.get("SUPABASE_ANON_KEY", "").strip()
    if url and key:
        return url, key

    config_text = (ROOT / "js" / "config.js").read_text(encoding="utf-8")
    if not url:
        m_url = re.search(r"url\s*:\s*['\"]([^'\"]+)['\"]", config_text)
        if m_url:
            url = m_url.group(1).strip().rstrip("/")
    if not key:
        m_key = re.search(r"anonKey\s*:\s*['\"]([^'\"]+)['\"]", config_text)
        if m_key:
            key = m_key.group(1).strip()

    if not url or not key:
        raise RuntimeError("No se encontro SUPABASE_URL o SUPABASE_ANON_KEY.")
    return url, key


def fetch_active_products(url: str, key: str) -> list[dict]:
    """Consulta productos activos en Supabase y valida la respuesta."""
    endpoint = (
        f"{url}/rest/v1/productos"
        "?activo=eq.true"
        "&select=slug,nombre,precio,descripcion,imagen_url,marca,categoria,stock"
        "&order=destacado.desc,creado_en.desc"
    )
    req = urllib.request.Request(
        endpoint,
        headers={
            "apikey": key,
            "Authorization": f"Bearer {key}",
            "Accept": "application/json",
            "User-Agent": "TECHSTORE-OG-Generator/1.0",
        },
    )
    with urllib.request.urlopen(req, timeout=20) as resp:
        if resp.status < 200 or resp.status >= 300:
            raise RuntimeError(f"HTTP {resp.status} al consultar Supabase.")
        raw = resp.read().decode("utf-8")

    data = json.loads(raw)
    if not isinstance(data, list) or not data:
        raise RuntimeError("Supabase devolvio una lista vacia o invalida.")
    return data


def load_source_image(image_url: str) -> Image.Image:
    """Carga imagen desde URL HTTPS o ruta local relativa al repo."""
    ref = str(image_url or "").strip()
    if ref.startswith("http://") or ref.startswith("https://"):
        req = urllib.request.Request(
            ref, headers={"User-Agent": "TECHSTORE-OG-Generator/1.0"}
        )
        with urllib.request.urlopen(req, timeout=20) as resp:
            raw = resp.read()
        return Image.open(BytesIO(raw))

    local_path = (ROOT / ref.lstrip("/")).resolve()
    if not local_path.is_file():
        raise FileNotFoundError(f"Imagen local no encontrada: {ref}")
    return Image.open(local_path)


def render_og_jpeg(image_url: str) -> tuple[bytes, str]:
    """Genera JPEG 1200x630 centrado sobre fondo blanco y devuelve bytes + hash8."""
    with load_source_image(image_url) as src:
        img = ImageOps.exif_transpose(src)
        if img.mode in ("RGBA", "LA") or (
            img.mode == "P" and "transparency" in img.info
        ):
            rgba = img.convert("RGBA")
            white_bg = Image.new("RGBA", rgba.size, (255, 255, 255, 255))
            white_bg.paste(rgba, mask=rgba.getchannel("A"))
            rgb = white_bg.convert("RGB")
        else:
            rgb = img.convert("RGB")

    canvas = Image.new("RGB", (CANVAS_W, CANVAS_H), (255, 255, 255))
    draw = ImageDraw.Draw(canvas)
    draw.rectangle(
        [(0, CANVAS_H - BAR_H), (CANVAS_W, CANVAS_H)], fill=(204, 4, 60)
    )

    fitted = ImageOps.contain(rgb, (1080, 560), Image.Resampling.LANCZOS)
    x = (CANVAS_W - fitted.width) // 2
    y = ((CANVAS_H - BAR_H) - fitted.height) // 2
    canvas.paste(fitted, (x, y))

    for quality in (84, 74):
        buf = BytesIO()
        canvas.save(
            buf, format="JPEG", quality=quality, optimize=True, progressive=True
        )
        jpg_bytes = buf.getvalue()
        if len(jpg_bytes) <= MAX_BYTES or quality == 74:
            hash8 = hashlib.sha256(jpg_bytes).hexdigest()[:8]
            return jpg_bytes, hash8

    raise RuntimeError("No se pudo codificar JPEG.")


def clean_description(text: str | None) -> str:
    """Compacta la descripcion a una sola linea de hasta 155 caracteres."""
    fallback = (
        "Disponible en TECHSTORE con pedido directo por WhatsApp "
        "y envíos a todo el Perú."
    )
    single = re.sub(r"\s+", " ", str(text or "")).strip()
    if not single:
        return fallback
    if len(single) <= 155:
        return single
    return f"{single[:152].rstrip()}..."


def build_product_html(product: dict, hash8: str) -> str:
    """Construye el HTML ligero Open Graph con redireccion JS instantanea."""
    slug = str(product["slug"]).strip()
    nombre = str(product["nombre"]).strip()
    price_num = float(product.get("precio") or 0)
    price_str = f"S/ {price_num:,.2f}"
    og_title = f"{nombre} — {price_str}"
    page_title = f"{og_title} | TECHSTORE"
    desc = clean_description(product.get("descripcion"))
    canonical_url = f"{SITE_URL}/p/{slug}/"
    og_image_url = f"{SITE_URL}/assets/og/{slug}.jpg?v={hash8}"
    target_rel = f"../../?producto={urllib.parse.quote(slug, safe='')}"
    slug_js = json.dumps(slug)

    esc = lambda s: html.escape(str(s), quote=True)
    return f"""<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>{esc(page_title)}</title>
  <meta name="description" content="{esc(desc)}">
  <link rel="canonical" href="{esc(canonical_url)}">
  <meta property="og:type" content="product">
  <meta property="og:locale" content="es_PE">
  <meta property="og:site_name" content="TECHSTORE">
  <meta property="og:title" content="{esc(og_title)}">
  <meta property="og:description" content="{esc(desc)}">
  <meta property="og:url" content="{esc(canonical_url)}">
  <meta property="og:image" content="{esc(og_image_url)}">
  <meta property="og:image:type" content="image/jpeg">
  <meta property="og:image:width" content="{CANVAS_W}">
  <meta property="og:image:height" content="{CANVAS_H}">
  <meta property="og:image:alt" content="{esc(nombre)}">
  <meta property="product:price:amount" content="{price_num:.2f}">
  <meta property="product:price:currency" content="PEN">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="{esc(og_title)}">
  <meta name="twitter:description" content="{esc(desc)}">
  <meta name="twitter:image" content="{esc(og_image_url)}">
  <script>window.location.replace('../../?producto=' + encodeURIComponent({slug_js}));</script>
</head>
<body>
  <p>Redirigiendo a <a href="{esc(target_rel)}">Abrir {esc(nombre)} en TECHSTORE</a>...</p>
</body>
</html>
"""


def write_if_changed(path: Path, data: bytes) -> bool:
    """Escribe el archivo solo si su contenido cambio."""
    if path.is_file() and path.read_bytes() == data:
        return False
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes(data)
    return True


def main() -> int:
    supa_url, supa_key = load_supabase_config()
    products = fetch_active_products(supa_url, supa_key)

    valid_products: list[dict] = []
    for item in products:
        slug = str(item.get("slug") or "").strip()
        nombre = str(item.get("nombre") or "").strip()
        imagen_url = str(item.get("imagen_url") or "").strip()
        if not SLUG_RE.match(slug) or not nombre or not imagen_url:
            raise RuntimeError(f"Producto con campos obligatorios invalidos: {item}")
        valid_products.append(item)

    OG_DIR.mkdir(parents=True, exist_ok=True)
    PAGES_DIR.mkdir(parents=True, exist_ok=True)

    active_slugs: set[str] = set()
    updated_count = 0

    for product in valid_products:
        slug = str(product["slug"]).strip()
        active_slugs.add(slug)

        jpg_bytes, hash8 = render_og_jpeg(product["imagen_url"])
        jpg_changed = write_if_changed(OG_DIR / f"{slug}.jpg", jpg_bytes)

        html_bytes = build_product_html(product, hash8).encode("utf-8")
        html_changed = write_if_changed(PAGES_DIR / slug / "index.html", html_bytes)

        if jpg_changed or html_changed:
            updated_count += 1

    removed = 0
    for child in list(PAGES_DIR.iterdir()):
        if child.is_dir() and child.name not in active_slugs:
            shutil.rmtree(child)
            removed += 1

    for jpg in list(OG_DIR.glob("*.jpg")):
        if jpg.stem not in active_slugs:
            jpg.unlink()
            removed += 1

    print(
        f"OG sync listo: total={len(valid_products)}, "
        f"actualizados={updated_count}, eliminados={removed}"
    )
    return 0


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except Exception as exc:
        print(f"ERROR generando paginas OG: {exc}", file=sys.stderr)
        raise SystemExit(1)
